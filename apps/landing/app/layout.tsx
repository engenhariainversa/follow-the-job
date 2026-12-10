import type { Metadata } from "next";
import "./globals.css";
import { getLandingContent } from "./content";

// Renderiza a cada visita: o conteúdo vem do CMS e o build não alcança a API (ver docs/decisions.md).
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getLandingContent();
  return {
    title: `${c.hero.eyebrow || "Follow the Job"} — ${c.hero.title}`,
    description: c.hero.subtitle.slice(0, 160),
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
