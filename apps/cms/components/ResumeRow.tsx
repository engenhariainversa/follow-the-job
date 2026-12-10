"use client";

import { useState } from "react";
import { deleteResume } from "@/app/actions";
import type { Resume } from "@/lib/queries";
import { ResumeForm } from "./ResumeForm";
import { ConfirmButton } from "./ConfirmButton";

export function ResumeRow({ resume: r }: { resume: Resume }) {
  const [editing, setEditing] = useState(false);
  if (editing) {
    return (
      <li className="py-3">
        <ResumeForm resume={r} onDone={() => setEditing(false)} />
        <button
          className="mt-2 text-sm text-slate-500 hover:text-slate-900"
          onClick={() => setEditing(false)}
        >
          Cancelar
        </button>
      </li>
    );
  }
  return (
    <li
      className={`flex flex-wrap items-start gap-3 py-3 ${r.archived ? "opacity-60" : ""}`}
    >
      <div className="flex-1">
        <div className="font-medium">
          {r.title}
          {r.version && (
            <span className="ml-2 text-sm text-slate-500">{r.version}</span>
          )}
          {r.language && (
            <span className="ml-2 rounded bg-slate-100 px-1.5 text-xs text-slate-600">
              {r.language}
            </span>
          )}
          {r.archived && (
            <span className="ml-2 text-xs text-slate-500">arquivado</span>
          )}
        </div>
        {r.notes && <div className="text-sm text-slate-600">{r.notes}</div>}
        <div className="text-xs text-slate-500">
          Usado em {r.usageCount ?? 0} candidatura(s)
          {r.url && (
            <>
              {" "}
              ·{" "}
              <a
                className="text-brand-600 hover:underline"
                href={r.url}
                target="_blank"
                rel="noreferrer"
              >
                abrir arquivo
              </a>
            </>
          )}
        </div>
      </div>
      <button className="btn-secondary" onClick={() => setEditing(true)}>
        Editar
      </button>
      <form action={deleteResume}>
        <input type="hidden" name="id" value={r.id} />
        <ConfirmButton
          className="btn-danger"
          message="Excluir este currículo? As candidaturas que o usaram ficam sem currículo. Arquivar mantém o histórico."
        >
          Excluir
        </ConfirmButton>
      </form>
    </li>
  );
}
