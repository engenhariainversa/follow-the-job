"use client";

import { useFormAction } from "@/lib/use-form-action";
import { useEffect, useId, useRef } from "react";
import { Button } from "@repo/ui/components/button";
import { Checkbox } from "@repo/ui/components/checkbox";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Notice } from "@repo/ui/components/notice";
import { Textarea } from "@repo/ui/components/textarea";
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
  // Vários formulários na mesma tela (novo + edição em linha): ids únicos para os rótulos.
  const id = useId();

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {resume && <input type="hidden" name="id" value={resume.id} />}
      {state.error && (
        <Notice tone="danger" className="md:col-span-2">
          {state.error}
        </Notice>
      )}
      {state.ok && !resume && (
        <Notice tone="success" className="md:col-span-2">
          {state.ok}
        </Notice>
      )}
      <div className="grid gap-1.5">
        <Label htmlFor={`${id}-title`}>Nome *</Label>
        <Input
          className="bg-card"
          id={`${id}-title`}
          name="title"
          defaultValue={resume?.title}
          placeholder="CV Tech Lead"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor={`${id}-version`}>Versão</Label>
          <Input
            className="bg-card"
            id={`${id}-version`}
            name="version"
            defaultValue={resume?.version ?? ""}
            placeholder="v3 · dez/2026"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={`${id}-language`}>Idioma</Label>
          <Input
            className="bg-card"
            id={`${id}-language`}
            name="language"
            defaultValue={resume?.language ?? ""}
            placeholder="PT, EN"
          />
        </div>
      </div>
      <div className="grid gap-1.5 md:col-span-2">
        <Label htmlFor={`${id}-url`}>Link do arquivo</Label>
        <Input
          className="bg-card"
          id={`${id}-url`}
          name="url"
          type="url"
          defaultValue={resume?.url ?? ""}
          placeholder="https://drive.google.com/…"
        />
      </div>
      <div className="grid gap-1.5 md:col-span-2">
        <Label htmlFor={`${id}-notes`}>Observações</Label>
        <Textarea
          className="bg-card"
          id={`${id}-notes`}
          name="notes"
          defaultValue={resume?.notes ?? ""}
          placeholder="Foco em liderança, versão sem foto…"
        />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id={`${id}-archived`}
          name="archived"
          defaultChecked={resume?.archived}
        />
        <Label htmlFor={`${id}-archived`} className="font-normal">
          Arquivado (não aparece para novas candidaturas)
        </Label>
      </div>
      <div className="md:text-right">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : resume ? "Salvar" : "Cadastrar currículo"}
        </Button>
      </div>
    </form>
  );
}
