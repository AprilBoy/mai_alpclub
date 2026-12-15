import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { getSession } from "@/lib/admin/session";
import { getHomeSections } from "@/lib/entities/server/homeSections";
import { getAllEvents } from "@/lib/entities/server/events";
import { getAllNews } from "@/lib/entities/server/news";
import { getAllStories } from "@/lib/entities/server/stories";
import { getAllTeam } from "@/lib/entities/server/team";
import { getAllTrainings } from "@/lib/entities/server/trainings";

const types: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
};

function published(path: string) {
  if (path === "/images/file.svg" || path === "/images/main.jpg") return true;
  const sections = getHomeSections();
  return sections.some(({ id, enabled }) => {
    if (!enabled) return false;
    switch (id) {
      case "about":
        return path === "/images/about_1.jpg";
      case "join":
        return path === "/images/join-bg.jpg";
      case "news":
        return getAllNews(sections).some((item) => item.gallery?.includes(path));
      case "events":
        return getAllEvents().some((item) => item.image === path || item.gallery?.includes(path));
      case "training":
        return getAllTrainings().some((item) => item.image === path);
      case "team":
        return getAllTeam().some(
          (item) => item.image === path || item.gallery?.some((photo) => photo.src === path),
        );
      case "stories":
        return getAllStories().some(
          (item) =>
            item.image === path ||
            item.gallery?.some((photo) => photo.src === path) ||
            item.body?.some((block) => block.type === "image" && block.content === path),
        );
      default:
        return false;
    }
  });
}

export async function GET(_req: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  const type = types[extname(filename).toLowerCase()];
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
  };
  if (
    !type ||
    /[/\\\0]/.test(filename) ||
    (!published("/images/" + filename) && !(await getSession()))
  ) {
    return new Response(null, { status: 404, headers });
  }
  try {
    const bytes = await readFile(join(process.cwd(), "public", "images", filename));
    return new Response(new Uint8Array(bytes), { headers: { ...headers, "Content-Type": type } });
  } catch {
    return new Response(null, { status: 404, headers });
  }
}
