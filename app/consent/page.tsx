import { LegalDocument, titles } from "@/components/pages/LegalDocument";

export const metadata = { title: titles.consent, robots: { index: false } };

export default function Page() {
  return <LegalDocument kind="consent" />;
}
