import { requirePublicSection } from "@/lib/entities/server/homeSections";
import { notFound } from "next/navigation";
import Header from "@/components/widgets/Header";
import Footer from "@/components/widgets/Footer";
import TeamDetailClient from "@/components/pages/TeamDetailClient";
import { getMember } from "@/lib/entities/server/team";

// content comes from the DB and can change any time via /admin — render per
// request rather than baking it into the build (see ADMIN-ARCHITECTURE.html)
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  requirePublicSection("team");
  const { id } = await params;
  const member = getMember(Number(id));
  if (!member) return {};
  return {
    title: `${member.name} — Альпклуб МАИ`,
    description: member.bio,
  };
}

export default async function TeamMemberPage({ params }: { params: Promise<{ id: string }> }) {
  requirePublicSection("team");
  const { id } = await params;
  const member = getMember(Number(id));
  if (!member) notFound();

  return (
    <>
      <Header />
      <main>
        <TeamDetailClient member={member} />
      </main>
      <Footer />
    </>
  );
}
