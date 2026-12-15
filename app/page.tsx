import SiteHeader from "@/components/widgets/SiteHeader";
import HomeSections from "@/components/HomeSections";
import Footer from "@/components/widgets/Footer";
import { getAllNews } from "@/lib/entities/server/news";
import { getAllEvents } from "@/lib/entities/server/events";
import { getCalendarEntries } from "@/lib/entities/server/calendar";
import { getAllTeam } from "@/lib/entities/server/team";
import { getAllTrainings } from "@/lib/entities/server/trainings";
import { getAllStories } from "@/lib/entities/server/stories";

import { getHomeSections } from "@/lib/entities/server/homeSections";

// content comes from the DB and can change any time via /admin — render per
// request rather than baking it into the build (see ADMIN-ARCHITECTURE.html)
export const dynamic = "force-dynamic";

export default function Home() {
  const sections = getHomeSections();
  const data = {
    get news() {
      return getAllNews(sections);
    },
    get calendar() {
      return getCalendarEntries(sections);
    },
    get events() {
      return getAllEvents();
    },
    get team() {
      return getAllTeam();
    },
    get trainings() {
      return getAllTrainings();
    },
    get stories() {
      return getAllStories();
    },
  };
  return (
    <>
      <SiteHeader sections={sections} />
      <main>
        <HomeSections sections={sections} data={data} />
      </main>
      <Footer />
    </>
  );
}
