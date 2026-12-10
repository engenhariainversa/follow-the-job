import type { Metadata } from "next";

/**
 * Site de um idioma só (pt-BR): sem rotas `[locale]`, sem hreflang (um idioma não tem alternativa)
 * e sem teste de paridade de catálogos. Ver docs/decisions/FTJ-22-design-system-shell.md.
 */
export const LOCALE = "pt-BR";

/**
 * Endereço público do site. A landing renderiza a cada visita (`force-dynamic`), então a env de
 * runtime vale; sem ela, o domínio de produção.
 */
export function siteUrl(env: Record<string, string | undefined> = process.env): string {
  return (env.LANDING_PUBLIC_URL ?? "https://follow-the-job-landing.soupedrogoiano.dev").replace(
    /\/+$/,
    "",
  );
}

/** Nome da marca, igual em metadata, JSON-LD e rodapé. */
export const SITE_NAME = "Follow the Job";

/**
 * Toda página pública: caminho e o dia da última mudança do texto/estrutura da página (vira o
 * `lastmod` do sitemap; nunca a data do build). Mudou a página? Atualize `updated`.
 */
export const PAGES = {
  home: { path: "/", updated: "2026-12-10" },
} as const satisfies Record<string, { path: string; updated: string }>;

export type PageKey = keyof typeof PAGES;

/** A raiz sai sem barra final, do jeito que o Next imprime o canonical. */
export function absoluteUrl(path: string, base = siteUrl()): string {
  return path === "/" ? base : `${base}${path}`;
}

/**
 * `lastmod` real: o mais recente entre a mudança da página (código) e a última publicação do
 * conteúdo no CMS, quando a API informa essa data.
 */
export function lastModified(page: PageKey, contentUpdatedAt?: string | null): string {
  const updated = PAGES[page].updated;
  if (!contentUpdatedAt) return updated;
  const content = contentUpdatedAt.slice(0, 10);
  return content > updated ? content : updated;
}

export function pageMetadata(page: PageKey, title: string, description: string): Metadata {
  const url = absoluteUrl(PAGES[page].path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      title,
      description,
      locale: "pt_BR",
    },
    twitter: { card: "summary", title, description },
  };
}
