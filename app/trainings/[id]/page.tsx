import { requirePublicSection } from "@/lib/entities/server/homeSections";
import { notFound } from "next/navigation";
import Header from "@/components/widgets/Header";
import Footer from "@/components/widgets/Footer";
import TrainingDetailClient from "@/components/pages/TrainingDetailClient";
import { getTraining } from "@/lib/entities/server/trainings";

// content comes from the DB and can change any time via /admin — render per
// request rather than baking it into the build (see ADMIN-ARCHITECTURE.html)
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  requirePublicSection("training");
  const { id } = await params;
  const training = getTraining(Number(id));
  if (!training) return {};
  return {
    title: `${training.title} — Альпклуб МАИ`,
    description: training.description,
  };
}

export default async function TrainingPage({ params }: { params: Promise<{ id: string }> }) {
  requirePublicSection("training");
  const { id } = await params;
  const training = getTraining(Number(id));
  if (!training) notFound();

  return (
    <>
      <Header />
      <main>
        <TrainingDetailClient training={training} />
      </main>
      <Footer />
    </>
  );
}
