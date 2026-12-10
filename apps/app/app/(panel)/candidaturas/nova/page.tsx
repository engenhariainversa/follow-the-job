import type { Metadata } from "next";
import { PageBar } from "@repo/ui/shell";
import { authedGql } from "@/lib/session";
import { Q_RESUMES, type Resume } from "@/lib/queries";
import { todayIso } from "@/lib/format";
import { ApplicationForm } from "@/components/ApplicationForm";

export const metadata: Metadata = { title: "Nova candidatura" };

export default async function NewApplicationPage() {
  const { resumes } = await authedGql<{ resumes: Resume[] }>(Q_RESUMES);
  return (
    <>
      <PageBar
        crumbs={[
          { label: "Candidaturas", href: "/candidaturas" },
          { label: "Nova candidatura" },
        ]}
      />
      <ApplicationForm
        resumes={resumes}
        today={todayIso()}
        cmsUrl={process.env.CMS_PUBLIC_URL}
      />
    </>
  );
}
