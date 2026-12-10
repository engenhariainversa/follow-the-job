import type { Metadata } from "next";
import type { ReactNode } from "react";
import { fontClassName } from "@repo/ui/fonts";
import { LOCALE, siteUrl } from "@/lib/seo";
import "./globals.css";

// Renderiza a cada visita: o conteúdo vem do CMS e o build não alcança a API (ver docs/decisions.md).
export const dynamic = "force-dynamic";

/** Título e descrição são da página (app/page.tsx); aqui só a base das URLs absolutas. */
export function generateMetadata(): Metadata {
  return { metadataBase: new URL(siteUrl()) };
}

/**
 * Site público sem seletor de tema: segue o sistema (sem `data-theme`, a media query do theme.css
 * decide). Nenhum cookie é lido nem gravado aqui.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={LOCALE} className={fontClassName}>
      <body>{children}</body>
    </html>
  );
}
