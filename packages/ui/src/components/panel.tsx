import type { ReactNode } from "react";
import { cn } from "@repo/ui/lib/utils";

/**
 * Bloco de conteúdo do painel: superfície com borda fina, sem sombra. O título é `<h2>` (o `<h1>`
 * da tela é o último crumb da `PageBar`).
 */
export function Panel({
  title,
  actions,
  className,
  children,
}: {
  title?: ReactNode;
  /** Ações do bloco, à direita do título (secundárias; a primária da tela fica na topbar). */
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("rounded-lg border bg-card p-5 text-card-foreground", className)}>
      {(title || actions) && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {title && <h2 className="text-base font-semibold">{title}</h2>}
          {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
