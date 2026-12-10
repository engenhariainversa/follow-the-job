import "server-only";
import { gql } from "@repo/api-client";
import { landingContentSchema, type LandingContent } from "@repo/types";

/** Usado se a API estiver fora do ar ou o conteúdo publicado for inválido: a landing nunca quebra. */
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

export async function getLandingContent(): Promise<LandingContent> {
  try {
    const data = await gql<{ publishedLandingContent: unknown }>(
      "{ publishedLandingContent }",
    );
    const parsed = landingContentSchema.safeParse(data.publishedLandingContent);
    return parsed.success ? parsed.data : FALLBACK;
  } catch (e) {
    console.error("landing: conteúdo indisponível, usando o padrão", e);
    return FALLBACK;
  }
}
