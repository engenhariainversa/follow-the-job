import { cookies } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@repo/ui/components/logo";
import { parseTheme, THEME_COOKIE } from "@repo/ui/lib/theme";
import { AppShell, type ShellUser } from "@repo/ui/shell";
import {
  SIDEBAR_COOKIE,
  sidebarDefaultOpen,
} from "@repo/ui/shell/sidebar-state";
import { authedGql, getToken } from "@/lib/session";
import { Q_ME } from "@/lib/queries";
import { logout } from "../actions";
import { setThemeAction } from "../theme-actions";
import { panelNav } from "./nav";

export const dynamic = "force-dynamic";

async function currentUser(): Promise<ShellUser> {
  try {
    const { me } = await authedGql<{
      me: { email: string; name: string | null } | null;
    }>(Q_ME);
    if (me) return { name: me.name, email: me.email };
  } catch (e) {
    unstable_rethrow(e); // redirect para o login continua valendo
  }
  return { name: null, email: "Conta" };
}

/**
 * Toda rota logada mora no grupo `(panel)`. O layout lê os cookies da sidebar e do tema NO
 * SERVIDOR: o primeiro HTML já sai com a largura e as cores certas, sem pulo nem flash.
 */
export default async function PanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!(await getToken())) redirect("/login");
  const [jar, user] = await Promise.all([cookies(), currentUser()]);
  return (
    <AppShell
      nav={panelNav(process.env.CMS_PUBLIC_URL)}
      homeHref="/"
      appName="Follow the Job"
      logo={<Logo />}
      user={user}
      sidebarDefaultOpen={sidebarDefaultOpen(jar.get(SIDEBAR_COOKIE)?.value)}
      theme={parseTheme(jar.get(THEME_COOKIE)?.value)}
      onThemeChange={setThemeAction}
      logout={logout}
    >
      {children}
    </AppShell>
  );
}
