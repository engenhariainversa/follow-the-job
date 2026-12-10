import type { LandingContent } from "@repo/types";
import {
  graph,
  organizationNode,
  webPageNode,
  websiteNode,
  type JsonLdGraph,
} from "./jsonld";
import { absoluteUrl, LOCALE, PAGES } from "./seo";

/** Título da home: o mesmo no `<title>`, no OG e no WebPage do JSON-LD. */
export function homeTitle(c: LandingContent): string {
  return `${c.hero.eyebrow || "Follow the Job"} — ${c.hero.title}`;
}

export function homeDescription(c: LandingContent): string {
  return (c.hero.subtitle || c.hero.title).slice(0, 160);
}

/** Organization + WebSite + WebPage num único `@graph` (home: sem BreadcrumbList). */
export function homeGraph(c: LandingContent): JsonLdGraph {
  const description = homeDescription(c);
  const url = absoluteUrl(PAGES.home.path);
  return graph(
    organizationNode(description),
    websiteNode(description, [LOCALE]),
    webPageNode(url, homeTitle(c), description, LOCALE),
  );
}
