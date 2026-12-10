"use client";

import { useState } from "react";
import { Archive, Pencil, Trash2 } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { ConfirmButton } from "@repo/ui/components/confirm-button";
import { cn } from "@repo/ui/lib/utils";
import { deleteResume } from "@/app/actions";
import type { Resume } from "@/lib/queries";
import { ResumeForm } from "./ResumeForm";

export function ResumeRow({ resume: r }: { resume: Resume }) {
  const [editing, setEditing] = useState(false);
  if (editing) {
    return (
      <li className="py-3">
        <ResumeForm resume={r} onDone={() => setEditing(false)} />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-2 text-muted-foreground"
          onClick={() => setEditing(false)}
        >
          Cancelar
        </Button>
      </li>
    );
  }
  return (
    <li
      className={cn(
        "flex flex-wrap items-start gap-3 py-3",
        r.archived && "text-muted-foreground",
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="font-medium">
          {r.title}
          {r.version && (
            <span className="ml-2 text-sm text-muted-foreground">
              {r.version}
            </span>
          )}
          {r.language && (
            <span className="ml-2 rounded-sm bg-muted px-1.5 text-xs text-muted-foreground">
              {r.language}
            </span>
          )}
          {r.archived && (
            <span className="ml-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Archive aria-hidden="true" className="size-3" />
              arquivado
            </span>
          )}
        </div>
        {r.notes && (
          <div className="text-sm text-muted-foreground">{r.notes}</div>
        )}
        <div className="text-xs text-muted-foreground">
          Usado em {r.usageCount ?? 0} candidatura(s)
          {r.url && (
            <>
              {" "}
              ·{" "}
              <a
                className="text-primary-ink hover:underline"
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
      <Button type="button" variant="outline" onClick={() => setEditing(true)}>
        <Pencil aria-hidden="true" /> Editar
      </Button>
      <form action={deleteResume}>
        <input type="hidden" name="id" value={r.id} />
        <ConfirmButton
          title="Excluir este currículo?"
          description="As candidaturas que o usaram ficam sem currículo. Arquivar mantém o histórico."
        >
          <Trash2 aria-hidden="true" /> Excluir
        </ConfirmButton>
      </form>
    </li>
  );
}
