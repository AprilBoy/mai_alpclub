import Hero from "@/components/widgets/Hero";
import Events from "@/components/widgets/Events";
import EventsCalendar from "@/components/widgets/EventsCalendar";
import News from "@/components/widgets/News";
import About from "@/components/widgets/About";
import Team from "@/components/widgets/Team";
import Training from "@/components/widgets/Training";
import Stories from "@/components/widgets/Stories";
import JoinBanner from "@/components/widgets/JoinBanner";
import Contacts from "@/components/widgets/Contacts";
import { Fragment } from "react";
import type { HomeSection } from "@/lib/entities/homeSections";
import type { NewsFeed } from "@/lib/entities/news";
import type { CalendarEntry } from "@/lib/entities/calendar";
import type { Event } from "@/lib/entities/events";
import type { TeamMember } from "@/lib/entities/team";
import type { TrainingDetail } from "@/lib/entities/trainings";
import type { Story } from "@/lib/entities/stories";

export interface HomeData {
  newsFeed: NewsFeed;
  calendar: CalendarEntry[];
  events: Event[];
  team: TeamMember[];
  trainings: TrainingDetail[];
  stories: Story[];
}

export default function HomeSections({
  sections,
  data,
}: {
  sections: HomeSection[];
  data: HomeData;
}) {
  const renderSection = {
    hero: () => <Hero />,
    news: () => <News initial={data.newsFeed} />,
    calendar: () => <EventsCalendar entries={data.calendar} />,
    events: () => <Events events={data.events} />,
    about: () => <About />,
    team: () => <Team team={data.team} />,
    training: () => <Training trainings={data.trainings} />,
    stories: () => <Stories stories={data.stories} />,
    join: () => <JoinBanner />,
    contacts: ({ showForm }: HomeSection) => <Contacts showForm={showForm === true} />,
  };

  return sections
    .filter(({ enabled }) => enabled)
    .map((section) => <Fragment key={section.id}>{renderSection[section.id](section)}</Fragment>);
}
