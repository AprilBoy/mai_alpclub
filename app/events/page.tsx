import { requirePublicSection } from "@/lib/entities/server/homeSections";
import Header from "@/components/widgets/Header";
import Footer from "@/components/widgets/Footer";
import EventsClient from "@/components/pages/EventsClient";
import { getAllEvents } from "@/lib/entities/server/events";
import { getCalendarEntries } from "@/lib/entities/server/calendar";

export const metadata = {
  title: "Все мероприятия — Альпклуб МАИ",
  description: "Восхождения, скальные лагеря, ледолазание и треккинг. Выберите своё мероприятие.",
};

// content comes from the DB and can change any time via /admin — render per
// request rather than baking it into the build (see ADMIN-ARCHITECTURE.html)
export const dynamic = "force-dynamic";

export default function EventsPage() {
  const sections = requirePublicSection("events");
  const calendarEnabled = sections.some(({ id, enabled }) => id === "calendar" && enabled);
  return (
    <>
      <Header />
      <main>
        <EventsClient
          events={getAllEvents()}
          calendarEntries={calendarEnabled ? getCalendarEntries(sections) : undefined}
        />
      </main>
      <Footer />
    </>
  );
}
