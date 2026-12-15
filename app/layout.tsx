import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import "./globals.css";

const onest = Onest({
  subsets: ["latin", "cyrillic"],
  variable: "--font-main",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const viewport: Viewport = { viewportFit: "cover" };

export const metadata: Metadata = {
  title: "Альпклуб МАИ — Секция альпинизма Московского авиационного института",
  description:
    "Альпинистская секция МАИ. Восхождения, скалолазание, ледолазание, походы. Присоединяйся к команде!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${onest.variable} h-full`}>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
