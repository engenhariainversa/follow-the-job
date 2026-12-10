import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { fontClassName } from "@repo/ui/fonts";
import { parseTheme, THEME_COOKIE, themeAttribute } from "@repo/ui/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CMS · Follow the Job",
    template: "%s · CMS Follow the Job",
  },
  robots: { index: false, follow: false },
};

/** Tema pelo cookie lido no servidor: o HTML já sai com `data-theme` certo, sem flash. */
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
