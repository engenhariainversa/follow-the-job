"use client";

import { useFormAction } from "@/lib/use-form-action";
import { useState } from "react";
import type { LandingContent } from "@repo/types";
import { saveLanding, type FormState } from "@/app/actions";

const MAX_FEATURES = 6;

export function LandingEditor({ content }: { content: LandingContent }) {
  const [state, onSubmit, pending] = useFormAction<FormState>(saveLanding, {});
  // id estável por destaque: com o índice como key, remover um item faria os inputs (não controlados) mostrarem o texto do vizinho.
  const [features, setFeatures] = useState(() =>
    (content.features.length
      ? content.features
      : [{ title: "", description: "" }]
    ).map((f, i) => ({ ...f, id: i })),
  );
  const [nextId, setNextId] = useState(content.features.length + 1);

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {state.error && (
        <p className="rounded bg-red-50 p-3 text-sm text-red-700" role="alert">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p
          className="rounded bg-emerald-50 p-3 text-sm text-emerald-800"
          role="status"
        >
          {state.ok}
        </p>
      )}

      <fieldset className="card grid gap-4">
        <legend className="px-1 font-semibold">Topo (hero)</legend>
        <Input
          label="Chamada pequena"
          name="hero_eyebrow"
          value={content.hero.eyebrow}
        />
        <Input label="Título *" name="hero_title" value={content.hero.title} />
        <div>
          <label className="label" htmlFor="hero_subtitle">
            Subtítulo
          </label>
          <textarea
            className="input min-h-24"
            id="hero_subtitle"
            name="hero_subtitle"
            defaultValue={content.hero.subtitle}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Texto do botão *"
            name="hero_ctaLabel"
            value={content.hero.ctaLabel}
          />
          <Input
            label="Link do botão *"
            name="hero_ctaUrl"
            value={content.hero.ctaUrl}
            type="url"
          />
        </div>
      </fieldset>

      <fieldset className="card space-y-4">
        <legend className="px-1 font-semibold">Destaques</legend>
        {features.map((f, i) => (
          <div
            key={f.id}
            className="grid gap-3 rounded-md border border-slate-200 p-3 md:grid-cols-[1fr_2fr_auto]"
          >
            <input
              className="input"
              name={`feature_title_${i}`}
              defaultValue={f.title}
              placeholder="Título"
              aria-label={`Título do destaque ${i + 1}`}
            />
            <textarea
              className="input"
              name={`feature_description_${i}`}
              defaultValue={f.description}
              placeholder="Descrição"
              aria-label={`Descrição do destaque ${i + 1}`}
            />
            <button
              type="button"
              className="btn-danger"
              onClick={() => setFeatures((fs) => fs.filter((_, j) => j !== i))}
            >
              Remover
            </button>
          </div>
        ))}
        {features.length < MAX_FEATURES && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setFeatures((fs) => [
                ...fs,
                { title: "", description: "", id: nextId },
              ]);
              setNextId((n) => n + 1);
            }}
          >
            + Adicionar destaque
          </button>
        )}
      </fieldset>

      <fieldset className="card">
        <legend className="px-1 font-semibold">Rodapé</legend>
        <Input
          label="Texto do rodapé"
          name="footer_text"
          value={content.footer.text}
        />
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <button
          className="btn"
          name="intent"
          value="publish"
          disabled={pending}
        >
          {pending ? "Salvando…" : "Publicar"}
        </button>
        <button
          className="btn-secondary"
          name="intent"
          value="draft"
          disabled={pending}
        >
          Salvar rascunho
        </button>
      </div>
    </form>
  );
}

function Input({
  label,
  name,
  value,
  type = "text",
}: {
  label: string;
  name: string;
  value: string;
  type?: string;
}) {
  return (
    <div>
      <label className="label" htmlFor={name}>
        {label}
      </label>
      <input
        className="input"
        id={name}
        name={name}
        type={type}
        defaultValue={value}
      />
    </div>
  );
}
