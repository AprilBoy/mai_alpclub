import { requirePublicSection } from "@/lib/entities/server/homeSections";
import { notFound } from "next/navigation";
import Header from "@/components/widgets/Header";
import Footer from "@/components/widgets/Footer";
import EventDetailClient from "@/components/pages/EventDetailClient";
import { getEvent } from "@/lib/entities/server/events";
import { getEventDetail } from "@/lib/entities/server/eventDetails";

// content comes from the DB and can change any time via /admin — render per
// request rather than baking it into the build (see ADMIN-ARCHITECTURE.html)
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  requirePublicSection("events");
  const { id } = await params;
  const event = getEvent(Number(id));
  if (!event) return {};
  return {
    title: `${event.title} — Альпклуб МАИ`,
    description: event.description,
  };
}

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  requirePublicSection("events");
  const { id } = await params;
  const event = getEvent(Number(id));
  if (!event) notFound();
  const detail = getEventDetail(event.id);

  return (
    <>
      <Header />
      <main>
        <EventDetailClient event={event} detail={detail} />
      </main>
      <Footer />
    </>
  );
}
