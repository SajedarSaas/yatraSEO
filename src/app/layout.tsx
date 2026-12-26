import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YatraSEO — AI SEO Blog Agent",
  description:
    "Enter your URL. YatraSEO researches keywords, plans articles, writes source-checked drafts, adds internal links, and publishes to WordPress on schedule.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900 font-sans">{children}</body>
    </html>
  );
}
