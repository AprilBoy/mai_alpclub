import { requirePublicSection } from "@/lib/entities/server/homeSections";
import { notFound } from "next/navigation";
import Header from "@/components/widgets/Header";
import Footer from "@/components/widgets/Footer";
import NewsDetailClient from "@/components/pages/NewsDetailClient";
import { getNews, getAllNews } from "@/lib/entities/server/news";

// content comes from the DB and can change any time via /admin — render per
// request rather than baking it into the build (see ADMIN-ARCHITECTURE.html)
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const sections = requirePublicSection("news");
  const { id } = await params;
  const item = getNews(Number(id), sections);
  if (!item) return {};
  return {
    title: `${item.title} — Альпклуб МАИ`,
    description: item.text,
  };
}

export default async function NewsPage({ params }: { params: Promise<{ id: string }> }) {
  const sections = requirePublicSection("news");
  const { id } = await params;
  const item = getNews(Number(id), sections);
  if (!item) notFound();

  return (
    <>
      <Header />
      <main>
        <NewsDetailClient item={item} allNews={getAllNews(sections)} />
      </main>
      <Footer />
    </>
  );
}
