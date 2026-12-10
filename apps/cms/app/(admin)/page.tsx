import { landingContentSchema } from "@repo/types";
import { authedGql } from "@/lib/session";
import { Q_LANDING, type SiteContent } from "@/lib/queries";
import { LandingEditor } from "@/components/LandingEditor";

export default async function LandingPage() {
  const { landingContent } = await authedGql<{ landingContent: SiteContent }>(
    Q_LANDING,
  );
  const parsed = landingContentSchema.safeParse(landingContent.draft);
  const content = parsed.success
    ? parsed.data
    : {
        hero: {
          eyebrow: "",
          title: "",
          subtitle: "",
          ctaLabel: "",
          ctaUrl: "",
        },
        features: [],
        footer: { text: "" },
      };
  const hasUnpublished =
    JSON.stringify(landingContent.draft) !==
    JSON.stringify(landingContent.published);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Landing page</h1>
        <p className="text-sm text-slate-500">
          {landingContent.publishedAt
            ? `Publicada em ${new Date(landingContent.publishedAt).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}.`
            : "Ainda não publicada."}
          {hasUnpublished && " O rascunho tem alterações não publicadas."}
        </p>
      </div>
      <LandingEditor content={content} />
    </div>
  );
}
