"use client";

import { useFormAction } from "@/lib/use-form-action";

import {
  APPLICATION_CHANNELS,
  APPLICATION_STATUSES,
  CHANNEL_LABELS,
  CONTACT_ORIGINS,
  ORIGIN_LABELS,
  STATUS_LABELS,
} from "@repo/types";
import { saveApplication, type FormState } from "@/app/actions";
import type { Application, Resume } from "@/lib/queries";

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
    <form onSubmit={onSubmit} className="space-y-6">
      {a && <input type="hidden" name="id" value={a.id} />}
      {state.error && (
        <p className="rounded bg-red-50 p-3 text-sm text-red-700" role="alert">
          {state.error}
        </p>
      )}

      <fieldset className="card grid gap-4 md:grid-cols-2">
        <legend className="px-1 font-semibold">Vaga</legend>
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
        <Field label="Faixa salarial" name="salary" defaultValue={a?.salary} />
        <Field
          label="Data da candidatura *"
          name="appliedAt"
          type="date"
          defaultValue={a?.appliedAt ?? today}
          required
        />
      </fieldset>

      <fieldset className="card grid gap-4 md:grid-cols-2">
        <legend className="px-1 font-semibold">
          Como chegou e como enviei
        </legend>
        <Select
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
        <Select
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
        <div>
          <label className="label" htmlFor="resumeId">
            Currículo enviado
          </label>
          <select
            className="input"
            id="resumeId"
            name="resumeId"
            defaultValue={a?.resume?.id ?? ""}
          >
            <option value="">— nenhum / não lembro —</option>
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
                {r.version ? ` (${r.version})` : ""}
                {r.language ? ` · ${r.language}` : ""}
              </option>
            ))}
          </select>
          {cmsUrl && (
            <a
              className="mt-1 inline-block text-xs text-brand-600 hover:underline"
              href={`${cmsUrl}/curriculos`}
            >
              Cadastrar currículos no CMS
            </a>
          )}
        </div>
        <Select
          label="Status"
          name="status"
          defaultValue={a?.status ?? "APPLIED"}
          options={APPLICATION_STATUSES.map((v) => [v, STATUS_LABELS[v]])}
        />
        <div className="md:col-span-2">
          <label className="label" htmlFor="answers">
            O que respondi
          </label>
          <textarea
            className="input min-h-32"
            id="answers"
            name="answers"
            defaultValue={a?.answers ?? ""}
            placeholder="Respostas do formulário, carta de apresentação, pretensão informada…"
          />
        </div>
      </fieldset>

      <fieldset className="card grid gap-4 md:grid-cols-2">
        <legend className="px-1 font-semibold">Contato e resposta</legend>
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
        <div className="md:col-span-2">
          <label className="label" htmlFor="notes">
            Anotações
          </label>
          <textarea
            className="input min-h-20"
            id="notes"
            name="notes"
            defaultValue={a?.notes ?? ""}
          />
        </div>
      </fieldset>

      <div className="flex gap-3">
        <button className="btn" disabled={pending}>
          {pending
            ? "Salvando…"
            : a
              ? "Salvar alterações"
              : "Registrar candidatura"}
        </button>
      </div>
    </form>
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
    <div>
      <label className="label" htmlFor={props.name}>
        {props.label}
      </label>
      <input
        className="input"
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

function Select(props: {
  label: string;
  name: string;
  defaultValue: string;
  options: [string, string][];
}) {
  return (
    <div>
      <label className="label" htmlFor={props.name}>
        {props.label}
      </label>
      <select
        className="input"
        id={props.name}
        name={props.name}
        defaultValue={props.defaultValue}
      >
        {props.options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );
}
