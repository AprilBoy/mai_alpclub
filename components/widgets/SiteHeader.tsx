import { homeSectionLabels, type HomeSection } from "@/lib/entities/homeSections";
import HeaderClient from "./HeaderClient";

const menuSections = new Set(["events", "news", "team", "about", "training", "contacts"]);

export default function SiteHeader({ sections }: { sections: HomeSection[] }) {
  const navLinks = sections
    .filter(({ id, enabled }) => enabled && menuSections.has(id))
    .map(({ id }) => ({ label: homeSectionLabels[id], href: `#${id}` }));

  return <HeaderClient navLinks={navLinks} />;
}
