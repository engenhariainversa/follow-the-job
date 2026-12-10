import { FileText, LayoutDashboard, ListChecks } from "lucide-react";
import type { NavGroup } from "@repo/ui/shell/nav";

/**
 * Menu do painel como dado. Ativo por prefixo (o item mais específico vence); a raiz só na rota
 * exata. Currículos moram no CMS (outro app): link externo, só quando o endereço do CMS existe.
 */
export function panelNav(cmsUrl: string | undefined): NavGroup[] {
  return [
    {
      items: [
        { href: "/", label: "Painel", icon: LayoutDashboard },
        { href: "/candidaturas", label: "Candidaturas", icon: ListChecks },
      ],
    },
    ...(cmsUrl
      ? [
          {
            label: "CMS",
            items: [
              {
                href: `${cmsUrl}/curriculos`,
                label: "Currículos",
                icon: FileText,
                external: true,
              },
            ],
          },
        ]
      : []),
  ];
}
