import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import { ApiError } from "@repo/api-client";
import { CHANNEL_LABELS, DIRECTION_LABELS, ORIGIN_LABELS } from "@repo/types";
import { Button } from "@repo/ui/components/button";
import { ConfirmButton } from "@repo/ui/components/confirm-button";
import { Panel } from "@repo/ui/components/panel";
import { cn } from "@repo/ui/lib/utils";
import { PageBar } from "@repo/ui/shell";
import { authedGql } from "@/lib/session";
import { Q_APPLICATION, type Application } from "@/lib/queries";
import { fmtDate, todayIso } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { FollowUpForm } from "@/components/FollowUpForm";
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
    <>
      <PageBar
        crumbs={[
          { label: "Candidaturas", href: "/candidaturas" },
          { label: a.company },
        ]}
      >
        <form action={deleteApplication}>
          <input type="hidden" name="id" value={a.id} />
          <ConfirmButton
            title="Excluir esta candidatura?"
            description="A candidatura e todos os follow-ups serão excluídos. Não dá para desfazer."
          >
            <Trash2 aria-hidden="true" /> Excluir
          </ConfirmButton>
        </form>
        <Button asChild>
          <Link href={`/candidaturas/${a.id}/editar`}>
            <Pencil aria-hidden="true" /> Editar
          </Link>
        </Button>
      </PageBar>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-lg text-muted-foreground">{a.role}</p>
          <StatusBadge status={a.status} />
        </div>

        {a.needsFollowUp && (
          <p className="flex items-center gap-2 rounded-md border border-warning bg-warning-soft p-3 text-sm text-warning">
            <AlertTriangle aria-hidden="true" className="size-4 shrink-0" />
            {a.daysSinceLastContact} dias sem nenhum contato. Hora de um
            follow-up?
          </p>
        )}

        <Panel className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm md:grid-cols-3">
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
              [a.contactName, a.contactEmail].filter(Boolean).join(" · ") ||
              "—"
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
        </Panel>

        <Panel title="O que respondi">
          <p className="text-sm whitespace-pre-wrap">
            {a.answers || "Nada registrado."}
          </p>
          {a.notes && (
            <>
              <h2 className="mt-4 mb-2 text-base font-semibold">Anotações</h2>
              <p className="text-sm whitespace-pre-wrap">{a.notes}</p>
            </>
          )}
        </Panel>

        <Panel title="Follow-ups e contatos">
          <div className="space-y-4">
            <FollowUpForm
              applicationId={a.id}
              today={todayIso()}
              defaultChannel={a.channel}
            />
            {a.followUps.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum contato registrado depois da candidatura.
              </p>
            ) : (
              <ol className="divide-y">
                {a.followUps.map((f) => {
                  const received = f.direction === "RECEIVED";
                  const Icon = received ? ArrowDownLeft : ArrowUpRight;
                  return (
                    <li
                      key={f.id}
                      className="flex flex-wrap items-start gap-3 py-2 text-sm"
                    >
                      <span className="w-24 text-muted-foreground tabular-nums">
                        {fmtDate(f.date)}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs font-medium",
                          received
                            ? "bg-success-soft text-success"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        <Icon aria-hidden="true" className="size-3.5" />
                        {DIRECTION_LABELS[f.direction]}
                      </span>
                      <span className="text-muted-foreground">
                        {CHANNEL_LABELS[f.channel]}
                      </span>
                      <span className="min-w-0 flex-1 whitespace-pre-wrap">
                        {f.note}
                      </span>
                      <form action={deleteFollowUp}>
                        <input type="hidden" name="id" value={f.id} />
                        <input
                          type="hidden"
                          name="applicationId"
                          value={a.id}
                        />
                        <Button
                          type="submit"
                          variant="ghost"
                          size="xs"
                          className="text-muted-foreground"
                        >
                          remover
                        </Button>
                      </form>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </Panel>
      </div>
    </>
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
    <div className="min-w-0">
      <div className="text-muted-foreground">{label}</div>
      {href ? (
        <a
          className="break-words text-primary-ink hover:underline"
          href={href}
          target="_blank"
          rel="noreferrer"
        >
          {value}
        </a>
      ) : (
        <div className="break-words">{value}</div>
      )}
    </div>
  );
}
