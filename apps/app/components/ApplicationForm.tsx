"use client";

import type { ReactNode } from "react";
import { useFormAction } from "@/lib/use-form-action";

import {
  APPLICATION_CHANNELS,
  APPLICATION_STATUSES,
  CHANNEL_LABELS,
  CONTACT_ORIGINS,
  ORIGIN_LABELS,
  STATUS_LABELS,
} from "@repo/types";
import { Button } from "@repo/ui/components/button";
import { FormSelect } from "@repo/ui/components/form-select";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Notice } from "@repo/ui/components/notice";
import { Textarea } from "@repo/ui/components/textarea";
import { PageActions } from "@repo/ui/shell";
import { saveApplication, type FormState } from "@/app/actions";
import type { Application, Resume } from "@/lib/queries";

const FORM_ID = "application-form";

interface Props {
  application?: Application;
  resumes: Resume[];
  today: string;
  cmsUrl?: string;
}

export function ApplicationForm({
  application: a,
  resumes,
  today,
  cmsUrl,
}: Props) {
  const [state, onSubmit, pending] = useFormAction<FormState>(
    saveApplication,
    {},
  );
  return (
    <>
      {/* O submit mora na topbar (sticky) e aponta para o form por `form=`. */}
      <PageActions>
        <Button type="submit" form={FORM_ID} disabled={pending}>
          {pending
            ? "Salvando…"
            : a
              ? "Salvar alterações"
              : "Registrar candidatura"}
        </Button>
      </PageActions>
      <form id={FORM_ID} onSubmit={onSubmit} className="space-y-6">
        {a && <input type="hidden" name="id" value={a.id} />}
        {state.error && <Notice tone="danger">{state.error}</Notice>}

        <Section legend="Vaga">
          <Field
            label="Empresa *"
            name="company"
            defaultValue={a?.company}
            required
          />
          <Field label="Vaga *" name="role" defaultValue={a?.role} required />
          <Field
            label="Link da vaga"
            name="jobUrl"
            type="url"
            defaultValue={a?.jobUrl}
            placeholder="https://"
          />
          <Field
            label="Local / modelo"
            name="location"
            defaultValue={a?.location}
            placeholder="Remoto, São Paulo híbrido…"
          />
          <Field
            label="Faixa salarial"
            name="salary"
            defaultValue={a?.salary}
          />
          <Field
            label="Data da candidatura *"
            name="appliedAt"
            type="date"
            defaultValue={a?.appliedAt ?? today}
            required
          />
        </Section>

        <Section legend="Como chegou e como enviei">
          <SelectField
            label="Origem do contato *"
            name="origin"
            defaultValue={a?.origin ?? "ACTIVE"}
            options={CONTACT_ORIGINS.map((v) => [v, ORIGIN_LABELS[v]])}
          />
          <Field
            label="Detalhe da origem"
            name="originDetail"
            defaultValue={a?.originDetail}
            placeholder="Recrutadora Ana via LinkedIn, vaga no Gupy…"
          />
          <SelectField
            label="Como enviei *"
            name="channel"
            defaultValue={a?.channel ?? "FORM"}
            options={APPLICATION_CHANNELS.map((v) => [v, CHANNEL_LABELS[v]])}
          />
          <Field
            label="Detalhe do envio"
            name="channelDetail"
            defaultValue={a?.channelDetail}
            placeholder="E-mail para vagas@empresa.com, formulário Greenhouse…"
          />
          <div className="grid gap-1.5">
            <Label htmlFor="resumeId">Currículo enviado</Label>
            <FormSelect
              id="resumeId"
              name="resumeId"
              defaultValue={a?.resume?.id ?? ""}
              emptyLabel="— nenhum / não lembro —"
              options={resumes.map((r) => ({
                value: r.id,
                label: `${r.title}${r.version ? ` (${r.version})` : ""}${r.language ? ` · ${r.language}` : ""}`,
              }))}
            />
            {cmsUrl && (
              <a
                className="text-xs text-primary-ink hover:underline"
                href={`${cmsUrl}/curriculos`}
              >
                Cadastrar currículos no CMS
              </a>
            )}
          </div>
          <SelectField
            label="Status"
            name="status"
            defaultValue={a?.status ?? "APPLIED"}
            options={APPLICATION_STATUSES.map((v) => [v, STATUS_LABELS[v]])}
          />
          <div className="grid gap-1.5 md:col-span-2">
            <Label htmlFor="answers">O que respondi</Label>
            <Textarea
              className="min-h-32 bg-card"
              id="answers"
              name="answers"
              defaultValue={a?.answers ?? ""}
              placeholder="Respostas do formulário, carta de apresentação, pretensão informada…"
            />
          </div>
        </Section>

        <Section legend="Contato e resposta">
          <Field
            label="Nome do contato"
            name="contactName"
            defaultValue={a?.contactName}
          />
          <Field
            label="E-mail do contato"
            name="contactEmail"
            type="email"
            defaultValue={a?.contactEmail}
          />
          <Field
            label="Data da primeira resposta"
            name="respondedAt"
            type="date"
            defaultValue={a?.respondedAt}
          />
          <Field
            label="Resumo da resposta"
            name="responseSummary"
            defaultValue={a?.responseSummary}
            placeholder="Chamaram para entrevista, recusa padrão…"
          />
          <div className="grid gap-1.5 md:col-span-2">
            <Label htmlFor="notes">Anotações</Label>
            <Textarea
              className="min-h-20 bg-card"
              id="notes"
              name="notes"
              defaultValue={a?.notes ?? ""}
            />
          </div>
        </Section>
      </form>
    </>
  );
}

function Section({
  legend,
  children,
}: {
  legend: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="grid grid-cols-1 gap-4 rounded-lg border bg-card p-5 md:grid-cols-2">
      <legend className="px-1 font-heading font-semibold">{legend}</legend>
      {children}
    </fieldset>
  );
}

function Field(props: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | null;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={props.name}>{props.label}</Label>
      <Input
        className="bg-card"
        id={props.name}
        name={props.name}
        type={props.type ?? "text"}
        defaultValue={props.defaultValue ?? ""}
        placeholder={props.placeholder}
        required={props.required}
      />
    </div>
  );
}

function SelectField(props: {
  label: string;
  name: string;
  defaultValue: string;
  options: [string, string][];
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={props.name}>{props.label}</Label>
      <FormSelect
        id={props.name}
        name={props.name}
        defaultValue={props.defaultValue}
        options={props.options.map(([value, label]) => ({ value, label }))}
      />
    </div>
  );
}
