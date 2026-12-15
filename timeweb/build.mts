import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LegalDocument, titles } from "../components/pages/LegalDocument";
import { build } from "esbuild";
import { DatabaseSync } from "node:sqlite";
import {
  cpSync,
  readdirSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  mkdtempSync,
  renameSync,
  rmSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import { collections, isJsonFieldKind } from "../lib/db/collections";
import { deserializeRecord } from "../lib/db/serialize";
import { defaultHomeSections, parseHomeSections } from "../lib/entities/homeSections";

mkdirSync("build", { recursive: true });
const staging = mkdtempSync("build/timeweb-");
const root = join(staging, "public_html");
const privateDir = join(staging, "private");
for (const name of [
  "public_html/.htaccess",
  "private/api.php",
  "private/media.php",
  "private/admin.php",
  "private/config.example.php",
]) {
  cpSync(join("timeweb", name), join(staging, name));
}
mkdirSync(join(privateDir, "uploads"));
const assets = join(root, "assets");
await build({
  entryPoints: ["timeweb/site.tsx", "timeweb/admin.tsx"],
  outdir: assets,
  bundle: true,
  splitting: true,
  format: "esm",
  minify: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_BASE_PATH": '""' },
  plugins: [
    {
      name: "browser-navigation",
      setup(builder) {
        builder.onResolve({ filter: /^next\/(link|image|navigation)$/ }, ({ path }) => ({
          path,
          namespace: "browser",
        }));
        builder.onLoad({ filter: /.*/, namespace: "browser" }, ({ path }) => {
          const name = {
            "next/link": "Link as default",
            "next/image": "Image as default",
            "next/navigation": "useRouter",
          }[path];
          return {
            contents: `export { ${name} } from "./browser";`,
            resolveDir: resolve("timeweb"),
          };
        });
      },
    },
  ],
});
const css = await postcss([tailwind({ optimize: true })]).process(
  readFileSync("app/globals.css", "utf8"),
  { from: "app/globals.css" },
);
writeFileSync(join(assets, "site.css"), css.css);
cpSync("app/admin/admin.css", join(assets, "admin.css"));
// Only regular files that the PHP media route can serve are eligible for export.
const availableImages = new Set(
  readdirSync("public/images", { withFileTypes: true })
    .filter((file) => file.isFile() && /\.(jpe?g|png|gif|webp|svg|avif|ico)$/i.test(file.name))
    .map((file) => "/images/" + file.name),
);
const usedImages = new Set<string>();
function includeImage(path: unknown) {
  if (typeof path !== "string" || !path.startsWith("/images/")) return true;
  if (!availableImages.has(path)) return false;
  usedImages.add(path);
  return true;
}

// Collect literal image URLs from the bundled widgets and styles, including admin CSS.
for (const file of readdirSync(assets)) {
  if (!/\.(js|css)$/.test(file)) continue;
  const source = readFileSync(join(assets, file), "utf8");
  for (const [path] of source.matchAll(
    /\/images\/[^/"'`?#()\r\n]+?\.(?:jpe?g|png|gif|webp|svg|avif|ico)\b/gi,
  )) {
    if (!includeImage(path)) throw new Error(`В ${file} отсутствует ресурс: ${path}`);
  }
}

const icons = [
  ["favicon.ico", "icon", "image/x-icon"],
  ["apple-icon.png", "apple-touch-icon", "image/png"],
]
  .map(([file, rel, type]) => {
    const bytes = readFileSync(join("app", file));
    writeFileSync(join(root, file), bytes);
    const version = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
    return `<link rel="${rel}" type="${type}" href="/${file}?v=${version}">`;
  })
  .join("\n");

const index = readFileSync("timeweb/public_html/index.php", "utf8");
writeFileSync(join(root, "index.php"), index.replace("<!-- site-icons -->", icons));

for (const kind of ["privacy", "consent"] as const) {
  const body = renderToStaticMarkup(createElement(LegalDocument, { kind }));
  writeFileSync(
    join(root, kind + ".html"),
    `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${titles[kind]}</title>
${icons}
<link rel="stylesheet" href="/assets/site.css">
</head><body>${body}</body></html>`,
  );
}

const schema = Object.fromEntries(
  Object.values(collections).map((c) => [
    c.slug,
    c.fields.map((f) => ({ ...f, array: isJsonFieldKind(f.kind) })),
  ]),
);
writeFileSync(
  join(privateDir, "schema.json"),
  JSON.stringify({ schema, defaults: defaultHomeSections }),
);
const db = new DatabaseSync(process.env.DATABASE_PATH ?? "data/app.db", { readOnly: true });
db.exec("BEGIN");
const sql = [
  "SET NAMES utf8mb4;",
  "CREATE TABLE club_admins (username VARCHAR(64) PRIMARY KEY, password_hash VARCHAR(255) NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;",
  "CREATE TABLE club_settings (id INT PRIMARY KEY, payload LONGTEXT NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;",
];
const inserts: string[] = [];
const hex = (value: unknown) => "0x" + Buffer.from(JSON.stringify(value)).toString("hex");
for (const config of Object.values(collections)) {
  const integer = config.idKind === "integer";
  const key = integer ? "BIGINT UNSIGNED AUTO_INCREMENT" : "VARCHAR(191) COLLATE utf8mb4_bin";
  const table = "club_" + config.slug;
  sql.push(
    `CREATE TABLE ${table} (id ${key} PRIMARY KEY, payload LONGTEXT NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
  );
  const rows = db.prepare(`SELECT * FROM ${config.table}`).all();
  for (const row of rows) {
    const { id, ...record } = deserializeRecord(config, row);
    function collect(path: unknown) {
      if (includeImage(path)) return true;
      console.warn(config.slug, id, "Пропущено отсутствующее фото:", path);
      return false;
    }
    for (const field of config.fields) {
      const value = record[field.key];
      if (field.kind === "image") collect(value);
      if (!Array.isArray(value)) continue;
      if (field.kind === "image-list") record[field.key] = value.filter(collect);
      if (field.kind === "gallery") {
        record[field.key] = value.filter((photo) => collect(photo?.src));
      }
      if (field.key === "body") {
        record[field.key] = value.filter(
          (block) => block?.type !== "image" || collect(block.content),
        );
      }
    }
    const keyValue = integer ? Number(id) : "0x" + Buffer.from(String(id)).toString("hex");
    inserts.push(`INSERT INTO ${table} (id,payload) VALUES (${keyValue},${hex(record)});`);
  }
  console.log(config.slug, rows.length);
}
const settings = db.prepare("SELECT value FROM site_settings WHERE key='home_sections'").get();
const sections = settings ? parseHomeSections(settings.value) : defaultHomeSections;
if (!sections) throw new Error("Проверьте настройки главной страницы");
db.close();
mkdirSync(join(privateDir, "images"));
for (const path of usedImages) {
  cpSync(join("public", path), join(privateDir, path));
}
console.log("Изображений в архиве:", usedImages.size);
writeFileSync(
  join(privateDir, "install.sql"),
  [
    ...sql,
    "START TRANSACTION;",
    ...inserts,
    `INSERT INTO club_settings VALUES (1,${hex(sections)});`,
    "COMMIT;",
  ].join("\n"),
);
const archive = resolve("build/new.alpclb.ru.zip");
execFileSync("zip", ["-qr", resolve(staging, "release.zip"), "public_html", "private"], {
  cwd: staging,
});
renameSync(join(staging, "release.zip"), archive);
rmSync(staging, { recursive: true });
console.log(archive);
