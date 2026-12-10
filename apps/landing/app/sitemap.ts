import type { MetadataRoute } from "next";
import { absoluteUrl, lastModified, PAGES, type PageKey } from "@/lib/seo";

// Lê a env de runtime (LANDING_PUBLIC_URL), como a página.
export const dynamic = "force-dynamic";

/**
 * Um idioma e uma página: `app/sitemap.ts` simples, sem índice nem hreflang. `lastmod` real vem de
 * `PAGES[*].updated` (nunca a data do build); sem `changefreq`/`priority`, que o Google ignora.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(PAGES) as PageKey[]).map((key) => ({
    url: absoluteUrl(PAGES[key].path),
    lastModified: lastModified(key),
  }));
}
