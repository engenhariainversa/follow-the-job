import type { Metadata } from "next";
import { Button } from "@repo/ui/components/button";
import { Logo } from "@repo/ui/components/logo";
import { JsonLd } from "@/components/json-ld";
import { homeDescription, homeGraph, homeTitle } from "@/lib/home-graph";
import { pageMetadata } from "@/lib/seo";
import { getLandingContent } from "./content";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getLandingContent();
  return pageMetadata("home", homeTitle(c), homeDescription(c));
}

export default async function Home() {
  const c = await getLandingContent();
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd data={homeGraph(c)} />
      <main className="flex-1">
        <section className="border-b bg-card px-4 py-24">
          <div className="mx-auto max-w-3xl text-center">
            {c.hero.eyebrow && (
              <p className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Logo className="size-4" />
                {c.hero.eyebrow}
              </p>
            )}
            <h1 className="text-4xl leading-tight font-bold md:text-5xl">
              {c.hero.title}
            </h1>
            {c.hero.subtitle && (
              <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
                {c.hero.subtitle}
              </p>
            )}
            <Button asChild size="lg" className="mt-10">
              <a href={c.hero.ctaUrl}>{c.hero.ctaLabel}</a>
            </Button>
          </div>
        </section>
        {c.features.length > 0 && (
          <section className="px-4 py-20">
            <dl className="mx-auto grid max-w-5xl grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
              {c.features.map((f) => (
                <div key={f.title} className="border-t pt-4">
                  <dt className="font-heading text-lg font-semibold">
                    {f.title}
                  </dt>
                  {f.description && (
                    <dd className="mt-2 text-muted-foreground">
                      {f.description}
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          </section>
        )}
      </main>
      <footer className="border-t px-4 py-6 text-center text-sm text-muted-foreground">
        {c.footer.text}
      </footer>
    </div>
  );
}
