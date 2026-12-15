import { requirePublicSection } from "@/lib/entities/server/homeSections";
import { notFound } from "next/navigation";
import Header from "@/components/widgets/Header";
import Footer from "@/components/widgets/Footer";
import StoryDetailClient from "@/components/pages/StoryDetailClient";
import { getStory } from "@/lib/entities/server/stories";

// content comes from the DB and can change any time via /admin — render per
// request rather than baking it into the build (see ADMIN-ARCHITECTURE.html)
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  requirePublicSection("stories");
  const { id } = await params;
  const story = getStory(Number(id));
  if (!story) return {};
  return {
    title: `${story.title} — Альпклуб МАИ`,
    description: story.excerpt,
  };
}

export default async function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  requirePublicSection("stories");
  const { id } = await params;
  const story = getStory(Number(id));
  if (!story) notFound();

  return (
    <>
      <Header />
      <main>
        <StoryDetailClient story={story} />
      </main>
      <Footer />
    </>
  );
}
