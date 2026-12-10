import type { Metadata } from "next";
import { authedGql } from "@/lib/session";
import {
  Q_APPLICATION,
  Q_RESUMES,
  type Application,
  type Resume,
} from "@/lib/queries";
import { todayIso } from "@/lib/format";
import { ApplicationForm } from "@/components/ApplicationForm";

export const metadata: Metadata = { title: "Editar candidatura" };

export default async function EditApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [{ application }, { resumes }] = await Promise.all([
    authedGql<{ application: Application }>(Q_APPLICATION, { id }),
    authedGql<{ resumes: Resume[] }>(Q_RESUMES),
  ]);
  // Um currículo arquivado que esta candidatura usou continua aparecendo no select.
  const options =
    application.resume && !resumes.some((r) => r.id === application.resume!.id)
      ? [application.resume, ...resumes]
      : resumes;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">
        Editar: {application.company} — {application.role}
      </h1>
      <ApplicationForm
        application={application}
        resumes={options}
        today={todayIso()}
        cmsUrl={process.env.CMS_PUBLIC_URL}
      />
    </div>
  );
}
