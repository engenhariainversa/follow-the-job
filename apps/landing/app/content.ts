import "server-only";
import { cache } from "react";
import { gql } from "@repo/api-client";
import { landingContentSchema, type LandingContent } from "@repo/types";
import { withLastGood } from "@/lib/last-good";

/** Usado se a API nunca respondeu neste processo (ou nunca publicou): a landing nunca quebra. */
export const FALLBACK: LandingContent = {
  hero: {
    eyebrow: "Follow the Job",
    title: "Cada candidatura, do envio à resposta.",
    subtitle:
      "Registre onde se candidatou, o que respondeu, qual currículo mandou e quando fazer follow-up.",
    ctaLabel: "Abrir o painel",
    ctaUrl:
      process.env.APP_PUBLIC_URL ??
      "https://follow-the-job-app.soupedrogoiano.dev",
  },
  features: [],
  footer: { text: "Follow the Job" },
};

/**
 * Conteúdo publicado pelo CMS. API fora do ar ou conteúdo inválido: a última resposta boa deste
 * processo; sem ela, o `FALLBACK`. O erro nunca sobe no render (a página não vira 500).
 * `cache()`: a página e o `generateMetadata` fazem uma chamada só por requisição.
 */
export const getLandingContent = cache(
  (): Promise<LandingContent> =>
    withLastGood(
      "landing:published",
      async () => {
        const data = await gql<{ publishedLandingContent: unknown }>(
          "{ publishedLandingContent }",
        );
        // Nada publicado ainda (null) é resposta válida: mostra o padrão.
        if (data.publishedLandingContent == null) return FALLBACK;
        // Inválido lança: não vira "última resposta boa".
        return landingContentSchema.parse(data.publishedLandingContent);
      },
      FALLBACK,
    ),
);
