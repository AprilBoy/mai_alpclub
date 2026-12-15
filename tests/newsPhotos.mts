import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import Database from "better-sqlite3";
import { collections } from "../lib/db/collections";
import { deleteNews } from "../lib/db/deleteNews";

for (const php of [false, true]) {
  test(php ? "Timeweb: DELETE news" : "Next: deleteNews", (t) => {
    const dir = mkdtempSync(join(tmpdir(), "club-news-"));
    const db = new Database(join(dir, "test.db"));
    t.after(() => {
      db.close();
      rmSync(dir, { recursive: true, force: true });
    });
    const unique = "/images/1700000000000-one.jpg";
    const shared = php ? "/uploads/" + "a".repeat(32) + ".jpg" : "/images/1700000000000-two.jpg";
    const nested = "/images/1700000000000-three.png";
    const linked = "/images/1700000000000-four.jpg";
    const asset = "/images/main.jpg";
    const files = [unique, shared, nested, linked, asset];
    for (const folder of ["images", "uploads"]) mkdirSync(join(dir, folder));
    for (const path of files) writeFileSync(join(dir, path), "test");

    for (const { table } of Object.values(collections)) {
      db.exec(
        `CREATE TABLE ${php ? "club_" : ""}${table} (id INTEGER PRIMARY KEY, payload TEXT, gallery TEXT, content TEXT)`,
      );
    }
    function insert(table: string, id: number, gallery: unknown[], content = "") {
      db.prepare(`INSERT INTO ${php ? "club_" : ""}${table} VALUES (?,?,?,?)`).run(
        id,
        JSON.stringify({ gallery, content }).replaceAll("/", "\\/"),
        JSON.stringify(gallery),
        content,
      );
    }
    insert("news", 1, [...files, unique, "/images/../main.jpg", "https://example.org/a.jpg"]);
    insert("news", 2, [shared]);
    insert("team", 1, [{ src: nested }]);
    insert("news", 3, [], `<a href="${linked}">photo</a>`);
    copyFileSync("timeweb/private/api.php", join(dir, "api.php"));
    function remove(id: string) {
      if (!php) return assert.equal(deleteNews(db, id, dir), true);
      const result = execFileSync(
        process.env.PHP_BIN ?? "php",
        [
          "-r",
          `
        function decode($v) { return json_decode($v,true,512,JSON_THROW_ON_ERROR); }
        function fail($code=404) { exit(1); }
        $db=new PDO("sqlite:test.db");
        $schema=array_flip(${JSON.stringify(Object.keys(collections))});
        $_SERVER=["REQUEST_METHOD"=>"DELETE","HTTP_ORIGIN"=>"https://new.alpclb.ru"];
        $_SESSION=["username"=>"test"];
        $page="news"; $id=$argv[1];
        require "api.php";
      `,
          id,
        ],
        { cwd: dir },
      );
      assert.deepEqual(JSON.parse(result.toString()), { ok: true });
    }
    const remaining = () => files.filter((path) => existsSync(join(dir, path)));
    remove("1");
    assert.deepEqual(remaining(), [shared, nested, linked, asset]);
    remove("2");
    assert.deepEqual(remaining(), [nested, linked, asset]);
  });
}
