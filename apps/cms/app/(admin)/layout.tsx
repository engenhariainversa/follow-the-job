import Link from "next/link";
import { redirect } from "next/navigation";
import { getToken } from "@/lib/session";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await getToken())) redirect("/login");
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <span className="font-semibold text-brand-700">
            Follow the Job · CMS
          </span>
          <Link
            href="/"
            className="text-sm text-slate-600 hover:text-slate-900"
          >
            Landing
          </Link>
          <Link
            href="/curriculos"
            className="text-sm text-slate-600 hover:text-slate-900"
          >
            Currículos
          </Link>
          <div className="ml-auto flex items-center gap-4 text-sm">
            {process.env.APP_PUBLIC_URL && (
              <a
                className="text-slate-600 hover:text-slate-900"
                href={process.env.APP_PUBLIC_URL}
              >
                Ir ao painel
              </a>
            )}
            {process.env.LANDING_PUBLIC_URL && (
              <a
                className="text-slate-600 hover:text-slate-900"
                href={process.env.LANDING_PUBLIC_URL}
                target="_blank"
                rel="noreferrer"
              >
                Ver landing
              </a>
            )}
            <form action={logout}>
              <button className="text-slate-500 hover:text-slate-900">
                Sair
              </button>
            </form>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
