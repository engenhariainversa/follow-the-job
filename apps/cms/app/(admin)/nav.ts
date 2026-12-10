import { ExternalLink, FileText, LayoutDashboard, PanelsTopLeft } from "lucide-react";
import type { NavGroup, NavItem } from "@repo/ui/shell/nav";

/**
 * Menu do CMS como dado. Os outros apps do produto (painel e landing publicada) entram como links
 * externos, só quando o endereço deles está configurado.
 */
export function adminNav(env: {
  appUrl?: string;
  landingUrl?: string;
}): NavGroup[] {
  const shortcuts: NavItem[] = [
    ...(env.appUrl
      ? [
          {
            href: env.appUrl,
            label: "Ir ao painel",
            icon: LayoutDashboard,
            external: true,
          },
        ]
      : []),
    ...(env.landingUrl
      ? [
          {
            href: env.landingUrl,
            label: "Ver landing",
            icon: ExternalLink,
            external: true,
            newTab: true,
          },
        ]
      : []),
  ];
  return [
    {
      items: [
        { href: "/", label: "Landing", icon: PanelsTopLeft },
        { href: "/curriculos", label: "Currículos", icon: FileText },
      ],
    },
    ...(shortcuts.length ? [{ label: "Atalhos", items: shortcuts }] : []),
  ];
}
