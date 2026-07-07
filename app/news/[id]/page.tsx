import { notFound } from "next/navigation";
import Header from "@/components/widgets/Header";
import Footer from "@/components/widgets/Footer";
import NewsDetailClient from "@/components/pages/NewsDetailClient";
import { news, getNews } from "@/lib/entities/news";

export function generateStaticParams() {
  return news.map((n) => ({ id: String(n.id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = getNews(Number(id));
  if (!item) return {};
  return {
    title: `${item.title} — Альпклуб МАИ`,
    description: item.text,
  };
}

export default async function NewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = getNews(Number(id));
  if (!item) notFound();

  return (
    <>
      <Header />
      <main>
        <NewsDetailClient item={item} />
      </main>
      <Footer />
    </>
  );
}
