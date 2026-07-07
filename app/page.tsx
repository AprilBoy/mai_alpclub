import Header from "@/components/widgets/Header";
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
import Footer from "@/components/widgets/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <News />
        <EventsCalendar />
        <Events />
        <About />
        <Team />
        <Training />
        <Stories />
        <JoinBanner />
        <Contacts />
      </main>
      <Footer />
    </>
  );
}
