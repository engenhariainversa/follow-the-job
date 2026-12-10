import type { Metadata } from "next";
import { authedGql } from "@/lib/session";
import { Q_RESUMES, type Resume } from "@/lib/queries";
import { ResumeForm } from "@/components/ResumeForm";
import { ResumeRow } from "@/components/ResumeRow";

export const metadata: Metadata = { title: "Currículos" };

export default async function ResumesPage() {
  const { resumes } = await authedGql<{ resumes: Resume[] }>(Q_RESUMES);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Currículos</h1>
        <p className="text-sm text-slate-500">
          As versões que você envia. Aparecem no formulário de candidatura do
          painel.
        </p>
      </div>
      <section className="card">
        <h2 className="mb-3 font-semibold">Novo currículo</h2>
        <ResumeForm />
      </section>
      <section className="card">
        {resumes.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhum currículo cadastrado.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {resumes.map((r) => (
              <ResumeRow key={r.id} resume={r} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
