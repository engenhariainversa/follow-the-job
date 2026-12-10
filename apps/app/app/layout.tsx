import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { fontClassName } from "@repo/ui/fonts";
import { parseTheme, THEME_COOKIE, themeAttribute } from "@repo/ui/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Follow the Job", template: "%s · Follow the Job" },
  description: "Painel de candidaturas",
  robots: { index: false, follow: false },
};

/**
 * O tema sai do cookie, lido aqui no servidor: o HTML chega com `data-theme` certo, sem flash e
 * sem script inline. Sem cookie = "sistema" (sem atributo; a media query do theme.css decide).
 */
export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  return (
    <html
      lang="pt-BR"
      data-theme={themeAttribute(theme)}
      className={fontClassName}
    >
      <body>{children}</body>
    </html>
  );
}
