import { afterEach, describe, expect, it, vi } from "vitest";
import { homeGraph } from "@/lib/home-graph";
import { validateJsonLdGraph } from "@/lib/jsonld";
import { lastModified, pageMetadata, PAGES, siteUrl } from "@/lib/seo";
import robots, { CRAWLERS } from "@/app/robots";
import sitemap from "@/app/sitemap";
import { FALLBACK } from "@/app/content";

describe("SEO da landing", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("canonical absoluto, sem barra final na raiz", () => {
    const meta = pageMetadata("home", "Título", "Descrição");
    expect(meta.alternates?.canonical).toBe(siteUrl());
    expect(String(meta.alternates?.canonical)).toMatch(/^https?:\/\/[^/]+$/);
  });

  it("siteUrl segue a env de runtime e tira a barra final", () => {
    expect(siteUrl({ LANDING_PUBLIC_URL: "http://localhost:4113/" })).toBe(
      "http://localhost:4113",
    );
  });

  it("JSON-LD num @graph válido (Organization, WebSite, WebPage)", () => {
    const data = homeGraph(FALLBACK);
    expect(validateJsonLdGraph(data)).toEqual([]);
    expect(data["@graph"].map((n) => n["@type"])).toEqual([
      "Organization",
      "WebSite",
      "WebPage",
    ]);
  });

  it("robots: disallow repetido em todo grupo e sitemap absoluto", () => {
    const r = robots();
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    expect(rules).toHaveLength(2);
    for (const rule of rules) expect(rule.disallow).toEqual(["/api/"]);
    expect(rules[0]!.userAgent).toEqual(CRAWLERS);
    expect(r.sitemap).toBe(`${siteUrl()}/sitemap.xml`);
  });

  it("sitemap: toda página com lastmod real (a data da página, não a do build)", () => {
    const entries = sitemap();
    expect(entries).toHaveLength(Object.keys(PAGES).length);
    expect(entries[0]).toEqual({
      url: siteUrl(),
      lastModified: PAGES.home.updated,
    });
  });

  it("lastmod usa a publicação do conteúdo quando ela é mais recente", () => {
    expect(lastModified("home", "2099-01-02T10:00:00.000Z")).toBe("2099-01-02");
    expect(lastModified("home", "2000-01-01T00:00:00.000Z")).toBe(
      PAGES.home.updated,
    );
  });
});
