import Link from "next/link";
import { redirect } from "next/navigation";
import { getToken } from "@/lib/session";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await getToken())) redirect("/login");
  const cmsUrl = process.env.CMS_PUBLIC_URL;
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/" className="font-semibold text-brand-700">
            Follow the Job
          </Link>
          <Link
            href="/"
            className="text-sm text-slate-600 hover:text-slate-900"
          >
            Painel
          </Link>
          <Link
            href="/candidaturas"
            className="text-sm text-slate-600 hover:text-slate-900"
          >
            Candidaturas
          </Link>
          {cmsUrl && (
            <a
              href={`${cmsUrl}/curriculos`}
              className="text-sm text-slate-600 hover:text-slate-900"
            >
              Currículos
            </a>
          )}
          <div className="ml-auto flex items-center gap-3">
            <Link href="/candidaturas/nova" className="btn">
              + Nova candidatura
            </Link>
            <Link
              href="/conta"
              className="text-sm text-slate-500 hover:text-slate-900"
            >
              Conta
            </Link>
            <form action={logout}>
              <button className="text-sm text-slate-500 hover:text-slate-900">
                Sair
              </button>
            </form>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
