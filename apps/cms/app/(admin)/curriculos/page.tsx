import type { Metadata } from "next";
import { Panel } from "@repo/ui/components/panel";
import { PageBar } from "@repo/ui/shell";
import { authedGql } from "@/lib/session";
import { Q_RESUMES, type Resume } from "@/lib/queries";
import { ResumeForm } from "@/components/ResumeForm";
import { ResumeRow } from "@/components/ResumeRow";

export const metadata: Metadata = { title: "Currículos" };

export default async function ResumesPage() {
  const { resumes } = await authedGql<{ resumes: Resume[] }>(Q_RESUMES);
  return (
    <>
      <PageBar crumbs={[{ label: "Currículos" }]} />
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground">
          As versões que você envia. Aparecem no formulário de candidatura do
          painel.
        </p>
        <Panel title="Novo currículo">
          <ResumeForm />
        </Panel>
        <Panel>
          {resumes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum currículo cadastrado.
            </p>
          ) : (
            <ul className="divide-y">
              {resumes.map((r) => (
                <ResumeRow key={r.id} resume={r} />
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
