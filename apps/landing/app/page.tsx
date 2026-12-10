import { getLandingContent } from "./content";

export default async function Home() {
  const c = await getLandingContent();
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="bg-gradient-to-b from-slate-900 to-slate-800 px-4 py-24 text-white">
          <div className="mx-auto max-w-3xl text-center">
            {c.hero.eyebrow && (
              <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-sky-300">
                {c.hero.eyebrow}
              </p>
            )}
            <h1 className="text-4xl font-bold leading-tight md:text-5xl">
              {c.hero.title}
            </h1>
            {c.hero.subtitle && (
              <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
                {c.hero.subtitle}
              </p>
            )}
            <a
              href={c.hero.ctaUrl}
              className="mt-10 inline-block rounded-md bg-sky-500 px-6 py-3 font-semibold text-slate-900 hover:bg-sky-400"
            >
              {c.hero.ctaLabel}
            </a>
          </div>
        </section>
        {c.features.length > 0 && (
          <section className="px-4 py-20">
            <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
              {c.features.map((f) => (
                <div
                  key={f.title}
                  className="rounded-lg border border-slate-200 p-6"
                >
                  <h2 className="text-lg font-semibold">{f.title}</h2>
                  {f.description && (
                    <p className="mt-2 text-slate-600">{f.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
      <footer className="border-t border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
        {c.footer.text}
      </footer>
    </div>
  );
}
