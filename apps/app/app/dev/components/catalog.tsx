"use client";

import { Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { APPLICATION_STATUSES, STATUS_LABELS } from "@repo/types";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import { Checkbox } from "@repo/ui/components/checkbox";
import { ConfirmButton } from "@repo/ui/components/confirm-button";
import { FormSelect } from "@repo/ui/components/form-select";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Logo } from "@repo/ui/components/logo";
import { Notice } from "@repo/ui/components/notice";
import { Panel } from "@repo/ui/components/panel";
import { Skeleton } from "@repo/ui/components/skeleton";
import { toast } from "@repo/ui/components/sonner";
import { Switch } from "@repo/ui/components/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@repo/ui/components/tabs";
import { Textarea } from "@repo/ui/components/textarea";
import { StatusBadge } from "@/components/StatusBadge";

/** Rótulos do nav real (app/(panel)/nav.ts), só para a moldura. */
const NAV = ["Painel", "Candidaturas", "Currículos"];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-base font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function Components() {
  return (
    <div className="space-y-10">
      <Section title="Botões">
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            <Plus aria-hidden="true" /> Nova candidatura
          </Button>
          <Button variant="outline">Secundário</Button>
          <Button variant="ghost">Discreto</Button>
          <Button variant="destructive">
            <Trash2 aria-hidden="true" /> Excluir
          </Button>
          <Button disabled>Desabilitado</Button>
          <form onSubmit={(e) => e.preventDefault()}>
            <ConfirmButton
              title="Excluir esta candidatura?"
              description="Não dá para desfazer."
            >
              <Trash2 aria-hidden="true" /> Excluir com confirmação
            </ConfirmButton>
          </form>
        </div>
        <p className="text-sm text-muted-foreground">
          Um primário por tela. Vermelho só na confirmação de algo destrutivo.
        </p>
      </Section>

      <Section title="Campos">
        <div className="grid max-w-md gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="cat-empresa">Empresa *</Label>
            <Input id="cat-empresa" className="bg-card" placeholder="Acme" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="cat-link">Link da vaga</Label>
            <Input
              id="cat-link"
              className="bg-card"
              defaultValue="sem-protocolo"
              aria-invalid="true"
              aria-describedby="cat-link-erro"
            />
            <p id="cat-link-erro" className="text-sm text-danger">
              Use um endereço que comece com https://.
            </p>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="cat-status">Status</Label>
            <FormSelect
              id="cat-status"
              name="status"
              emptyLabel="Todos os status"
              options={APPLICATION_STATUSES.map((s) => ({
                value: s,
                label: STATUS_LABELS[s],
              }))}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="cat-notas">Anotações</Label>
            <Textarea id="cat-notas" className="bg-card" />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="cat-follow" defaultChecked />
            <Label htmlFor="cat-follow">Follow-up</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="cat-aviso" defaultChecked />
            <Label htmlFor="cat-aviso">Receber avisos</Label>
          </div>
        </div>
      </Section>

      <Section title="Estados">
        <div className="flex flex-wrap gap-2">
          {APPLICATION_STATUSES.map((s) => (
            <StatusBadge key={s} status={s} />
          ))}
          <Badge variant="outline">Rascunho</Badge>
        </div>
        <div className="grid max-w-xl gap-2">
          <Notice tone="danger">Empresa e vaga são obrigatórias.</Notice>
          <Notice tone="success">Publicado.</Notice>
          <Notice tone="warning">Sua sessão expirou. Entre de novo.</Notice>
          <Notice tone="info">O rascunho tem alterações não publicadas.</Notice>
        </div>
      </Section>

      <Section title="Painel, tabela e carregando">
        <Panel title="Precisam de follow-up">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Empresa</TableHead>
                <TableHead className="text-right">Dias sem contato</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Acme</TableCell>
                <TableCell className="text-right tabular-nums">9</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Initech</TableCell>
                <TableCell className="text-right tabular-nums">14</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div className="mt-4 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </Panel>
      </Section>

      <Section title="Sobreposições">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => toast.success("Salvo.")}>
            Mostrar aviso
          </Button>
        </div>
        <Tabs defaultValue="a" className="max-w-md">
          <TabsList>
            <TabsTrigger value="a">Geral</TabsTrigger>
            <TabsTrigger value="b">Avançado</TabsTrigger>
          </TabsList>
          <TabsContent value="a" className="text-sm text-muted-foreground">
            Conteúdo da aba geral.
          </TabsContent>
          <TabsContent value="b" className="text-sm text-muted-foreground">
            Conteúdo da aba avançada.
          </TabsContent>
        </Tabs>
      </Section>
    </div>
  );
}

/** Com `framed`, o catálogo aparece dentro de uma moldura de painel (sidebar + topbar h-14). */
export function Catalog({ framed }: { framed: boolean }) {
  if (!framed) return <Components />;
  return (
    <div className="flex min-h-[32rem] overflow-hidden rounded-lg border">
      <aside className="w-56 shrink-0 border-r bg-sidebar p-2 text-sidebar-foreground">
        <div className="flex h-12 items-center gap-2 px-2 font-semibold">
          <Logo /> Follow the Job
        </div>
        <ul className="space-y-1 text-sm">
          {NAV.map((label, i) => (
            <li
              key={label}
              className={`rounded-md px-2 py-1.5 ${i === 0 ? "bg-sidebar-accent font-medium" : "text-muted-foreground"}`}
            >
              {label}
            </li>
          ))}
        </ul>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex h-14 items-center border-b px-6 text-sm font-semibold">
          Catálogo
        </div>
        <div className="p-6">
          <Components />
        </div>
      </div>
    </div>
  );
}
