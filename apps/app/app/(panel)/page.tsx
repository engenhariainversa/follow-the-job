import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import {
  CHANNEL_LABELS,
  ORIGIN_LABELS,
  STATUS_LABELS,
  type ApplicationChannel,
  type ApplicationStatus,
  type ContactOrigin,
} from "@repo/types";
import { PageBar } from "@repo/ui/shell";
import { cn } from "@repo/ui/lib/utils";
import { authedGql } from "@/lib/session";
import {
  Q_APPLICATIONS,
  Q_STATS,
  type Application,
  type Stats,
} from "@/lib/queries";
import { fmtDate, pct } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { NewApplicationButton } from "@/components/NewApplicationButton";
import { Panel } from "@repo/ui/components/panel";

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
    <>
      <PageBar crumbs={[{ label: "Painel" }]}>
        <NewApplicationButton />
      </PageBar>
      <div className="space-y-6">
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

        <Panel title="Precisam de follow-up">
          {pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nada parado há mais de uma semana.
            </p>
          ) : (
            <ul className="divide-y">
              {pending.map((a) => (
                <li
                  key={a.id}
                  className="flex flex-wrap items-center gap-3 py-2"
                >
                  <Link
                    href={`/candidaturas/${a.id}`}
                    className="min-w-0 font-medium hover:underline"
                  >
                    {a.company} — {a.role}
                  </Link>
                  <StatusBadge status={a.status} />
                  <span className="ml-auto text-sm text-muted-foreground">
                    candidatura em {fmtDate(a.appliedAt)} ·{" "}
                    {a.daysSinceLastContact} dias sem contato
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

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
    </>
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
    <div
      className={cn(
        "rounded-lg border bg-card p-5",
        highlight && "border-warning bg-warning-soft",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-1.5 text-sm text-muted-foreground",
          highlight && "text-warning",
        )}
      >
        {highlight && (
          <AlertTriangle aria-hidden="true" className="size-3.5" />
        )}
        {label}
      </div>
      <div className="mt-1 font-heading text-2xl font-semibold tabular-nums">
        {value}
      </div>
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
    <Panel title={title}>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Sem dados ainda.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.label}>
              <div className="flex justify-between gap-2 text-sm">
                <span className="min-w-0">{r.label}</span>
                <span className="tabular-nums text-muted-foreground">
                  {r.count}
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded bg-muted">
                <div
                  className="h-1.5 rounded bg-primary-ink"
                  style={{ width: `${(r.count / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
