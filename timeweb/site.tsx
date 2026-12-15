import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import HomeSections, { type HomeData } from "@/components/HomeSections";
import SiteHeader from "@/components/widgets/SiteHeader";
import Footer from "@/components/widgets/Footer";
import EventsClient from "@/components/pages/EventsClient";
import EventDetailClient from "@/components/pages/EventDetailClient";
import NewsDetailClient from "@/components/pages/NewsDetailClient";
import StoryDetailClient from "@/components/pages/StoryDetailClient";
import TrainingDetailClient from "@/components/pages/TrainingDetailClient";
import TeamDetailClient from "@/components/pages/TeamDetailClient";
import type { NewsItem } from "@/lib/entities/news";
import type { EventDetail } from "@/lib/entities/eventDetails";
import type { HomeSection } from "@/lib/entities/homeSections";

const {
  sections,
  data,
  page,
  id,
}: {
  sections: HomeSection[];
  data: HomeData & { news: NewsItem[] };
  page: string;
  id: number | null;
} = JSON.parse(document.getElementById("page-data")!.textContent!);

function Page() {
  useEffect(() => {
    const target = location.hash.slice(1);
    if (target) document.getElementById(target)?.scrollIntoView();
  }, []);

  switch (page) {
    case "events": {
      if (id === null) return <EventsClient events={data.events} calendarEntries={data.calendar} />;
      const event = data.events[0];
      return <EventDetailClient event={event} detail={event as typeof event & EventDetail} />;
    }
    case "news":
      return (
        <NewsDetailClient item={data.news.find((item) => item.id === id)!} allNews={data.news} />
      );
    case "stories":
      return <StoryDetailClient story={data.stories[0]} />;
    case "trainings":
      return <TrainingDetailClient training={data.trainings[0]} />;
    case "team":
      return <TeamDetailClient member={data.team[0]} />;
    default:
      return <HomeSections data={data} sections={sections} />;
  }
}

createRoot(document.getElementById("root")!).render(
  <>
    <SiteHeader sections={sections} />
    <main>
      <Page />
    </main>
    <Footer />
  </>,
);
