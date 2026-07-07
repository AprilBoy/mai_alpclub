import Header from "@/components/widgets/Header";
import Footer from "@/components/widgets/Footer";
import EventsClient from "@/components/pages/EventsClient";

export const metadata = {
  title: "Все мероприятия — Альпклуб МАИ",
  description: "Восхождения, скальные лагеря, ледолазание и треккинг. Выберите своё мероприятие.",
};

export default function EventsPage() {
  return (
    <>
      <Header />
      <main>
        <EventsClient />
      </main>
      <Footer />
    </>
  );
}
