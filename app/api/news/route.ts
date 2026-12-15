import { requirePublicSection } from "@/lib/entities/server/homeSections";
import { getNewsFeed } from "@/lib/entities/server/news";

export function GET(request: Request) {
  requirePublicSection("news");
  const params = new URL(request.url).searchParams;
  const date = params.get("date");
  const id = Number(params.get("id"));
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isSafeInteger(id) || id < 1) {
    return new Response(null, { status: 400 });
  }
  return Response.json(getNewsFeed({ date, id }), { headers: { "Cache-Control": "no-store" } });
}
