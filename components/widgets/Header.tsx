import { getHomeSections } from "@/lib/entities/server/homeSections";
import SiteHeader from "./SiteHeader";

export default function Header() {
  return <SiteHeader sections={getHomeSections()} />;
}
