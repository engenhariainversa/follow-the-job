import type { ThemePreference } from "@repo/ui/lib/theme";

/**
 * Textos do shell (padrão pt-BR). Mora fora de `app-sidebar.tsx` de propósito: um valor (não
 * componente) exportado de um módulo "use client" chega ao componente de servidor como uma
 * referência de cliente, e `{ ...defaultShellLabels }` no `AppShell` vira um objeto vazio.
 */
export interface ShellLabels {
  collapse: string;
  expand: string;
  close: string;
  theme: string;
  themes: Record<ThemePreference, string>;
  logout: string;
  /** Rótulo acessível do aviso "abre em outra aba". */
  newTab: string;
}

export const defaultShellLabels: ShellLabels = {
  collapse: "Recolher menu",
  expand: "Abrir menu",
  close: "Fechar menu",
  theme: "Tema",
  themes: { system: "Sistema", light: "Claro", dark: "Escuro" },
  logout: "Sair",
  newTab: "abre em outra aba",
};
