"use client";

import { useFormAction } from "@/lib/use-form-action";
import { useEffect, useRef } from "react";
import { saveResume, type FormState } from "@/app/actions";
import type { Resume } from "@/lib/queries";

export function ResumeForm({
  resume,
  onDone,
}: {
  resume?: Resume;
  onDone?: () => void;
}) {
  const [state, onSubmit, pending] = useFormAction<FormState>(
    saveResume,
    {},
    { resetOnSuccess: !resume },
  );
  const prev = useRef(false);
  useEffect(() => {
    if (prev.current && !pending && state.ok) onDone?.();
    prev.current = pending;
  }, [pending, state.ok, onDone]);

  return (
    <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-2">
      {resume && <input type="hidden" name="id" value={resume.id} />}
      {state.error && (
        <p className="rounded bg-red-50 p-2 text-sm text-red-700 md:col-span-2">
          {state.error}
        </p>
      )}
      {state.ok && !resume && (
        <p className="rounded bg-emerald-50 p-2 text-sm text-emerald-800 md:col-span-2">
          {state.ok}
        </p>
      )}
      <div>
        <label className="label">Nome *</label>
        <input
          className="input"
          name="title"
          defaultValue={resume?.title}
          placeholder="CV Tech Lead"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Versão</label>
          <input
            className="input"
            name="version"
            defaultValue={resume?.version ?? ""}
            placeholder="v3 · dez/2026"
          />
        </div>
        <div>
          <label className="label">Idioma</label>
          <input
            className="input"
            name="language"
            defaultValue={resume?.language ?? ""}
            placeholder="PT, EN"
          />
        </div>
      </div>
      <div className="md:col-span-2">
        <label className="label">Link do arquivo</label>
        <input
          className="input"
          name="url"
          type="url"
          defaultValue={resume?.url ?? ""}
          placeholder="https://drive.google.com/…"
        />
      </div>
      <div className="md:col-span-2">
        <label className="label">Observações</label>
        <textarea
          className="input"
          name="notes"
          defaultValue={resume?.notes ?? ""}
          placeholder="Foco em liderança, versão sem foto…"
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="archived"
          defaultChecked={resume?.archived}
        />{" "}
        Arquivado (não aparece para novas candidaturas)
      </label>
      <div className="md:text-right">
        <button className="btn" disabled={pending}>
          {pending ? "Salvando…" : resume ? "Salvar" : "Cadastrar currículo"}
        </button>
      </div>
    </form>
  );
}
