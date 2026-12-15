import { LegalDocument, titles } from "@/components/pages/LegalDocument";

export const metadata = { title: titles.privacy, robots: { index: false } };

export default function Page() {
  return <LegalDocument kind="privacy" />;
}
