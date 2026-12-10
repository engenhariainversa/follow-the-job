import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

// Lê a env de runtime (LANDING_PUBLIC_URL), como a página.
export const dynamic = "force-dynamic";

/**
 * Buscadores e crawlers de IA nomeados um a um. Tudo já está aberto para `*`, mas a regra
 * explícita documenta que queremos ser lidos e citados. Atenção: quem casa com um grupo nomeado
 * IGNORA o grupo `*`, então o `disallow` se repete em todos os grupos.
 * Bloqueio de bot, se houver, mora no CDN; confira que "Block AI bots"/Bot Fight Mode está desligado.
 */
export const CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "Applebot",
  "DuckAssistBot",
  // IA: treino, busca e a busca feita a pedido de um usuário.
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "meta-externalagent",
  "Amazonbot",
];

/** Rotas internas: nenhum crawler entra. */
export const DISALLOW = ["/api/"];

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: [
      { userAgent: CRAWLERS, allow: "/", disallow: DISALLOW },
      { userAgent: "*", allow: "/", disallow: DISALLOW },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
