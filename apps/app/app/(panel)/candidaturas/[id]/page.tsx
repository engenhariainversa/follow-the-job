import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@repo/api-client";
import { CHANNEL_LABELS, DIRECTION_LABELS, ORIGIN_LABELS } from "@repo/types";
import { authedGql } from "@/lib/session";
import { Q_APPLICATION, type Application } from "@/lib/queries";
import { fmtDate, todayIso } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { FollowUpForm } from "@/components/FollowUpForm";
import { ConfirmButton } from "@/components/ConfirmButton";
import { deleteApplication, deleteFollowUp } from "@/app/actions";

export const metadata: Metadata = { title: "Candidatura" };

async function load(id: string): Promise<Application> {
  try {
    return (
      await authedGql<{ application: Application }>(Q_APPLICATION, { id })
    ).application;
  } catch (e) {
    if (e instanceof ApiError && e.code === "NOT_FOUND") notFound();
    throw e;
  }
}

export default async function ApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const a = await load(id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{a.company}</h1>
          <p className="text-slate-600">{a.role}</p>
        </div>
        <StatusBadge status={a.status} />
        <div className="ml-auto flex gap-2">
          <Link className="btn-secondary" href={`/candidaturas/${a.id}/editar`}>
            Editar
          </Link>
          <form action={deleteApplication}>
            <input type="hidden" name="id" value={a.id} />
            <ConfirmButton
              className="btn-danger"
              message="Excluir esta candidatura e todos os follow-ups?"
            >
              Excluir
            </ConfirmButton>
          </form>
        </div>
      </div>

      {a.needsFollowUp && (
        <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          {a.daysSinceLastContact} dias sem nenhum contato. Hora de um
          follow-up?
        </p>
      )}

      <section className="card grid gap-x-6 gap-y-3 text-sm md:grid-cols-3">
        <Info label="Data da candidatura" value={fmtDate(a.appliedAt)} />
        <Info
          label="Origem"
          value={`${ORIGIN_LABELS[a.origin]}${a.originDetail ? ` — ${a.originDetail}` : ""}`}
        />
        <Info
          label="Como enviei"
          value={`${CHANNEL_LABELS[a.channel]}${a.channelDetail ? ` — ${a.channelDetail}` : ""}`}
        />
        <Info
          label="Currículo"
          value={
            a.resume
              ? `${a.resume.title}${a.resume.version ? ` (${a.resume.version})` : ""}`
              : "—"
          }
          href={a.resume?.url ?? undefined}
        />
        <Info label="Local" value={a.location ?? "—"} />
        <Info label="Faixa salarial" value={a.salary ?? "—"} />
        <Info
          label="Contato"
          value={
            [a.contactName, a.contactEmail].filter(Boolean).join(" · ") || "—"
          }
        />
        <Info
          label="Resposta"
          value={
            a.respondedAt
              ? `${fmtDate(a.respondedAt)}${a.responseSummary ? ` — ${a.responseSummary}` : ""}`
              : "Ainda não"
          }
        />
        <Info
          label="Vaga"
          value={a.jobUrl ? "Abrir anúncio" : "—"}
          href={a.jobUrl ?? undefined}
        />
      </section>

      <section className="card">
        <h2 className="mb-2 font-semibold">O que respondi</h2>
        <p className="whitespace-pre-wrap text-sm text-slate-700">
          {a.answers || "Nada registrado."}
        </p>
        {a.notes && (
          <>
            <h2 className="mb-2 mt-4 font-semibold">Anotações</h2>
            <p className="whitespace-pre-wrap text-sm text-slate-700">
              {a.notes}
            </p>
          </>
        )}
      </section>

      <section className="card space-y-4">
        <h2 className="font-semibold">Follow-ups e contatos</h2>
        <FollowUpForm
          applicationId={a.id}
          today={todayIso()}
          defaultChannel={a.channel}
        />
        {a.followUps.length === 0 ? (
          <p className="text-sm text-slate-500">
            Nenhum contato registrado depois da candidatura.
          </p>
        ) : (
          <ol className="divide-y divide-slate-100">
            {a.followUps.map((f) => (
              <li
                key={f.id}
                className="flex flex-wrap items-start gap-3 py-2 text-sm"
              >
                <span className="w-24 tabular-nums text-slate-500">
                  {fmtDate(f.date)}
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-xs font-medium ${f.direction === "RECEIVED" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}
                >
                  {DIRECTION_LABELS[f.direction]}
                </span>
                <span className="text-slate-600">
                  {CHANNEL_LABELS[f.channel]}
                </span>
                <span className="flex-1 whitespace-pre-wrap">{f.note}</span>
                <form action={deleteFollowUp}>
                  <input type="hidden" name="id" value={f.id} />
                  <input type="hidden" name="applicationId" value={a.id} />
                  <button className="text-xs text-slate-400 hover:text-red-600">
                    remover
                  </button>
                </form>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

function Info({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div>
      <div className="text-slate-500">{label}</div>
      {href ? (
        <a
          className="text-brand-600 hover:underline"
          href={href}
          target="_blank"
          rel="noreferrer"
        >
          {value}
        </a>
      ) : (
        <div>{value}</div>
      )}
    </div>
  );
}
