"use client";

import { useFormAction } from "@/lib/use-form-action";
import { useState, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { LandingContent } from "@repo/types";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Notice } from "@repo/ui/components/notice";
import { Textarea } from "@repo/ui/components/textarea";
import { PageActions } from "@repo/ui/shell";
import { saveLanding, type FormState } from "@/app/actions";

const MAX_FEATURES = 6;
const FORM_ID = "landing-form";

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
    <>
      {/* Ações na topbar; `name="intent"` segue no FormData pelo botão que enviou (useFormAction).
          "Publicar" vem primeiro: é o botão padrão do form (Enter publica, como antes). */}
      <PageActions>
        <Button
          type="submit"
          form={FORM_ID}
          name="intent"
          value="publish"
          disabled={pending}
        >
          {pending ? "Salvando…" : "Publicar"}
        </Button>
        <Button
          type="submit"
          form={FORM_ID}
          variant="outline"
          name="intent"
          value="draft"
          disabled={pending}
        >
          Salvar rascunho
        </Button>
      </PageActions>
      <form id={FORM_ID} onSubmit={onSubmit} className="space-y-6">
        {state.error && <Notice tone="danger">{state.error}</Notice>}
        {state.ok && <Notice tone="success">{state.ok}</Notice>}

        <Section legend="Topo (hero)">
          <Field
            label="Chamada pequena"
            name="hero_eyebrow"
            value={content.hero.eyebrow}
          />
          <Field
            label="Título *"
            name="hero_title"
            value={content.hero.title}
          />
          <div className="grid gap-1.5">
            <Label htmlFor="hero_subtitle">Subtítulo</Label>
            <Textarea
              className="min-h-24 bg-card"
              id="hero_subtitle"
              name="hero_subtitle"
              defaultValue={content.hero.subtitle}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field
              label="Texto do botão *"
              name="hero_ctaLabel"
              value={content.hero.ctaLabel}
            />
            <Field
              label="Link do botão *"
              name="hero_ctaUrl"
              value={content.hero.ctaUrl}
              type="url"
            />
          </div>
        </Section>

        <Section legend="Destaques">
          {features.map((f, i) => (
            <div
              key={f.id}
              className="grid grid-cols-1 gap-3 rounded-md border p-3 md:grid-cols-[1fr_2fr_auto]"
            >
              <Input
                className="bg-card"
                name={`feature_title_${i}`}
                defaultValue={f.title}
                placeholder="Título"
                aria-label={`Título do destaque ${i + 1}`}
              />
              <Textarea
                className="bg-card"
                name={`feature_description_${i}`}
                defaultValue={f.description}
                placeholder="Descrição"
                aria-label={`Descrição do destaque ${i + 1}`}
              />
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  setFeatures((fs) => fs.filter((_, j) => j !== i))
                }
              >
                <Trash2 aria-hidden="true" /> Remover
              </Button>
            </div>
          ))}
          {features.length < MAX_FEATURES && (
            <Button
              type="button"
              variant="outline"
              className="justify-self-start"
              onClick={() => {
                setFeatures((fs) => [
                  ...fs,
                  { title: "", description: "", id: nextId },
                ]);
                setNextId((n) => n + 1);
              }}
            >
              <Plus aria-hidden="true" /> Adicionar destaque
            </Button>
          )}
        </Section>

        <Section legend="Rodapé">
          <Field
            label="Texto do rodapé"
            name="footer_text"
            value={content.footer.text}
          />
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
    <fieldset className="grid grid-cols-1 gap-4 rounded-lg border bg-card p-5">
      <legend className="px-1 font-heading font-semibold">{legend}</legend>
      {children}
    </fieldset>
  );
}

function Field({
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
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input
        className="bg-card"
        id={name}
        name={name}
        type={type}
        defaultValue={value}
      />
    </div>
  );
}
