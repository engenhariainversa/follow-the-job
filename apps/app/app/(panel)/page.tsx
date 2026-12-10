import Link from "next/link";
import {
  CHANNEL_LABELS,
  ORIGIN_LABELS,
  STATUS_LABELS,
  type ApplicationChannel,
  type ApplicationStatus,
  type ContactOrigin,
} from "@repo/types";
import { authedGql } from "@/lib/session";
import {
  Q_APPLICATIONS,
  Q_STATS,
  type Application,
  type Stats,
} from "@/lib/queries";
import { fmtDate, pct } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export default async function Dashboard() {
  const [{ applicationStats: s }, { applications: pending }] =
    await Promise.all([
      authedGql<{ applicationStats: Stats }>(Q_STATS),
      authedGql<{ applications: Application[] }>(Q_APPLICATIONS, {
        filter: { needsFollowUp: true },
      }),
    ]);
  const respondedBy = (k: string) =>
    s.respondedByOrigin.find((r) => r.key === k)?.count ?? 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Painel</h1>
      <section className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <Kpi label="Candidaturas" value={s.total} />
        <Kpi label="Em aberto" value={s.open} />
        <Kpi label="Com resposta" value={s.responded} />
        <Kpi label="Taxa de resposta" value={pct(s.responseRate)} />
        <Kpi
          label="Pedem follow-up"
          value={s.needsFollowUp}
          highlight={s.needsFollowUp > 0}
        />
      </section>

      <section className="card">
        <h2 className="mb-3 font-semibold">Precisam de follow-up</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-slate-500">
            Nada parado há mais de uma semana.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {pending.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 py-2">
                <Link
                  href={`/candidaturas/${a.id}`}
                  className="font-medium hover:underline"
                >
                  {a.company} — {a.role}
                </Link>
                <StatusBadge status={a.status} />
                <span className="ml-auto text-sm text-slate-500">
                  candidatura em {fmtDate(a.appliedAt)} ·{" "}
                  {a.daysSinceLastContact} dias sem contato
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Breakdown
          title="Por status"
          rows={s.byStatus.map((r) => ({
            label: STATUS_LABELS[r.key as ApplicationStatus],
            count: r.count,
          }))}
        />
        <Breakdown
          title="Por origem"
          rows={s.byOrigin.map((r) => ({
            label: `${ORIGIN_LABELS[r.key as ContactOrigin]} · ${pct(r.count ? respondedBy(r.key) / r.count : 0)} responderam`,
            count: r.count,
          }))}
        />
        <Breakdown
          title="Por canal"
          rows={s.byChannel.map((r) => ({
            label: CHANNEL_LABELS[r.key as ApplicationChannel],
            count: r.count,
          }))}
        />
      </section>
    </div>
  );
}

function Kpi({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number | string;
  highlight?: boolean;
}) {
  return (
    <div className={`card ${highlight ? "border-amber-300 bg-amber-50" : ""}`}>
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function Breakdown({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; count: number }[];
}) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="card">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">Sem dados ainda.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.label}>
              <div className="flex justify-between text-sm">
                <span>{r.label}</span>
                <span className="tabular-nums text-slate-600">{r.count}</span>
              </div>
              <div className="mt-1 h-1.5 rounded bg-slate-100">
                <div
                  className="h-1.5 rounded bg-brand-500"
                  style={{ width: `${(r.count / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
