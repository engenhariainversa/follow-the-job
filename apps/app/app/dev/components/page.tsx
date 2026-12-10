import { notFound } from "next/navigation";
import { Toaster } from "@repo/ui/components/sonner";
import { Catalog } from "./catalog";

export const metadata = { title: "Catálogo de componentes" };

/**
 * Catálogo do design system: todo componente do @repo/ui nos seus estados, nos dois temas.
 * Sem backend (dados fixos), sem Storybook: a rota usa o mesmo CSS, fontes e providers do app.
 *
 *   /dev/components                 claro e escuro lado a lado
 *   /dev/components?theme=dark      um tema só (screenshot, revisão de contraste)
 *   /dev/components?role=painel     dentro da moldura do painel (sidebar/topbar com o nav real)
 *
 * Só fora de produção: `notFound()` no build de produção.
 */
export default async function DevComponentsPage({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string; role?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const { theme, role } = await searchParams;
  const themes =
    theme === "light" || theme === "dark"
      ? [theme]
      : (["light", "dark"] as const);
  // Usuário único: um papel só. A moldura usa o nav real do painel.
  const framed = role === "painel";

  return (
    <div className="flex w-full flex-col lg:flex-row">
      {themes.map((t) => (
        // `data-theme` vale em qualquer elemento: cada metade resolve as variáveis do seu tema.
        <section
          key={t}
          data-theme={t}
          className="min-w-0 flex-1 bg-background p-6 text-foreground"
        >
          <h2 className="mb-6 text-sm font-semibold text-muted-foreground">
            {t === "light" ? "Tema claro" : "Tema escuro"}
            {framed ? " · moldura do painel" : ""}
          </h2>
          <Catalog framed={framed} />
        </section>
      ))}
      <Toaster />
    </div>
  );
}
