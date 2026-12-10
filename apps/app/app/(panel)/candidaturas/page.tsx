import type { Metadata } from "next";
import Link from "next/link";
import {
  APPLICATION_CHANNELS,
  APPLICATION_STATUSES,
  CHANNEL_LABELS,
  CONTACT_ORIGINS,
  ORIGIN_LABELS,
  STATUS_LABELS,
} from "@repo/types";
import { authedGql } from "@/lib/session";
import { Q_APPLICATIONS, type Application } from "@/lib/queries";
import { fmtDate } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = { title: "Candidaturas" };

type SP = {
  q?: string;
  status?: string;
  origin?: string;
  channel?: string;
  followup?: string;
};

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const filter = {
    ...(sp.q ? { search: sp.q } : {}),
    ...(sp.status ? { status: sp.status } : {}),
    ...(sp.origin ? { origin: sp.origin } : {}),
    ...(sp.channel ? { channel: sp.channel } : {}),
    ...(sp.followup === "1" ? { needsFollowUp: true } : {}),
  };
  const { applications } = await authedGql<{ applications: Application[] }>(
    Q_APPLICATIONS,
    { filter },
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Candidaturas</h1>
      <form className="card grid gap-3 md:grid-cols-6" method="get">
        <input
          className="input md:col-span-2"
          name="q"
          placeholder="Empresa, vaga ou contato"
          defaultValue={sp.q}
        />
        <select
          className="input"
          name="status"
          defaultValue={sp.status ?? ""}
          aria-label="Status"
        >
          <option value="">Todos os status</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          className="input"
          name="origin"
          defaultValue={sp.origin ?? ""}
          aria-label="Origem"
        >
          <option value="">Todas as origens</option>
          {CONTACT_ORIGINS.map((s) => (
            <option key={s} value={s}>
              {ORIGIN_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          className="input"
          name="channel"
          defaultValue={sp.channel ?? ""}
          aria-label="Canal"
        >
          <option value="">Todos os canais</option>
          {APPLICATION_CHANNELS.map((s) => (
            <option key={s} value={s}>
              {CHANNEL_LABELS[s]}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1 text-sm">
            <input
              type="checkbox"
              name="followup"
              value="1"
              defaultChecked={sp.followup === "1"}
            />{" "}
            Follow-up
          </label>
          <button className="btn-secondary ml-auto">Filtrar</button>
        </div>
      </form>

      {applications.length === 0 ? (
        <div className="card text-center text-sm text-slate-500">
          Nenhuma candidatura{" "}
          {Object.keys(filter).length ? "com esses filtros" : "ainda"}.{" "}
          <Link
            className="text-brand-600 hover:underline"
            href="/candidaturas/nova"
          >
            Registrar uma
          </Link>
        </div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">Data</th>
                <th className="px-4 py-2 font-medium">Empresa / vaga</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Origem</th>
                <th className="px-4 py-2 font-medium">Canal</th>
                <th className="px-4 py-2 font-medium">Currículo</th>
                <th className="px-4 py-2 font-medium">Resposta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-2 tabular-nums">
                    {fmtDate(a.appliedAt)}
                  </td>
                  <td className="px-4 py-2">
                    <Link
                      href={`/candidaturas/${a.id}`}
                      className="font-medium hover:underline"
                    >
                      {a.company}
                    </Link>
                    <div className="text-slate-500">{a.role}</div>
                    {a.needsFollowUp && (
                      <div className="text-xs text-amber-700">
                        {a.daysSinceLastContact} dias sem contato
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="px-4 py-2">
                    {a.origin === "ACTIVE" ? "Ativo" : "Passivo"}
                  </td>
                  <td className="px-4 py-2">{CHANNEL_LABELS[a.channel]}</td>
                  <td className="px-4 py-2">
                    {a.resume
                      ? `${a.resume.title}${a.resume.version ? ` ${a.resume.version}` : ""}`
                      : "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2">
                    {a.respondedAt ? fmtDate(a.respondedAt) : "Não"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
