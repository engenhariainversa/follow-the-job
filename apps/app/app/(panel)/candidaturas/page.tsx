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
import { Button } from "@repo/ui/components/button";
import { Checkbox } from "@repo/ui/components/checkbox";
import { FormSelect } from "@repo/ui/components/form-select";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Panel } from "@repo/ui/components/panel";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";
import { PageBar } from "@repo/ui/shell";
import { authedGql } from "@/lib/session";
import { Q_APPLICATIONS, type Application } from "@/lib/queries";
import { fmtDate } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { NewApplicationButton } from "@/components/NewApplicationButton";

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
    <>
      <PageBar crumbs={[{ label: "Candidaturas" }]}>
        <NewApplicationButton />
      </PageBar>
      <div className="space-y-4">
        {/* `key`: depois de filtrar, os campos voltam com o que está na URL. */}
        <form
          key={JSON.stringify(sp)}
          className="grid grid-cols-1 gap-3 rounded-lg border bg-card p-4 md:grid-cols-6"
          method="get"
        >
          <Input
            className="bg-card md:col-span-2"
            name="q"
            placeholder="Empresa, vaga ou contato"
            aria-label="Buscar"
            defaultValue={sp.q}
          />
          <FormSelect
            name="status"
            aria-label="Status"
            defaultValue={sp.status ?? ""}
            emptyLabel="Todos os status"
            options={APPLICATION_STATUSES.map((s) => ({
              value: s,
              label: STATUS_LABELS[s],
            }))}
          />
          <FormSelect
            name="origin"
            aria-label="Origem"
            defaultValue={sp.origin ?? ""}
            emptyLabel="Todas as origens"
            options={CONTACT_ORIGINS.map((s) => ({
              value: s,
              label: ORIGIN_LABELS[s],
            }))}
          />
          <FormSelect
            name="channel"
            aria-label="Canal"
            defaultValue={sp.channel ?? ""}
            emptyLabel="Todos os canais"
            options={APPLICATION_CHANNELS.map((s) => ({
              value: s,
              label: CHANNEL_LABELS[s],
            }))}
          />
          <div className="flex items-center gap-2">
            <Checkbox
              id="followup"
              name="followup"
              value="1"
              defaultChecked={sp.followup === "1"}
            />
            <Label htmlFor="followup">Follow-up</Label>
            <Button type="submit" variant="outline" className="ml-auto">
              Filtrar
            </Button>
          </div>
        </form>

        {applications.length === 0 ? (
          <Panel className="text-center text-sm text-muted-foreground">
            Nenhuma candidatura{" "}
            {Object.keys(filter).length ? "com esses filtros" : "ainda"}.{" "}
            <Link
              className="text-primary-ink hover:underline"
              href="/candidaturas/nova"
            >
              Registrar uma
            </Link>
          </Panel>
        ) : (
          <div className="rounded-lg border bg-card">
            <Table className="min-w-[720px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4">Data</TableHead>
                  <TableHead className="px-4">Empresa / vaga</TableHead>
                  <TableHead className="px-4">Status</TableHead>
                  <TableHead className="px-4">Origem</TableHead>
                  <TableHead className="px-4">Canal</TableHead>
                  <TableHead className="px-4">Currículo</TableHead>
                  <TableHead className="px-4">Resposta</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="px-4 tabular-nums">
                      {fmtDate(a.appliedAt)}
                    </TableCell>
                    <TableCell className="px-4 whitespace-normal">
                      <Link
                        href={`/candidaturas/${a.id}`}
                        className="font-medium hover:underline"
                      >
                        {a.company}
                      </Link>
                      <div className="text-muted-foreground">{a.role}</div>
                      {a.needsFollowUp && (
                        <div className="text-xs text-warning">
                          {a.daysSinceLastContact} dias sem contato
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="px-4">
                      <StatusBadge status={a.status} />
                    </TableCell>
                    <TableCell className="px-4">
                      {a.origin === "ACTIVE" ? "Ativo" : "Passivo"}
                    </TableCell>
                    <TableCell className="px-4">
                      {CHANNEL_LABELS[a.channel]}
                    </TableCell>
                    <TableCell className="px-4 whitespace-normal">
                      {a.resume
                        ? `${a.resume.title}${a.resume.version ? ` ${a.resume.version}` : ""}`
                        : "—"}
                    </TableCell>
                    <TableCell className="px-4">
                      {a.respondedAt ? fmtDate(a.respondedAt) : "Não"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </>
  );
}
