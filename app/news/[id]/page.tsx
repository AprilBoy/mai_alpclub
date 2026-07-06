import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NewsDetailClient from "@/components/NewsPage/NewsDetailClient";
import { news, getNews } from "@/lib/news";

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
