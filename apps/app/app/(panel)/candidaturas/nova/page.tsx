import type { Metadata } from "next";
import { authedGql } from "@/lib/session";
import { Q_RESUMES, type Resume } from "@/lib/queries";
import { todayIso } from "@/lib/format";
import { ApplicationForm } from "@/components/ApplicationForm";

export const metadata: Metadata = { title: "Nova candidatura" };

export default async function NewApplicationPage() {
  const { resumes } = await authedGql<{ resumes: Resume[] }>(Q_RESUMES);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Nova candidatura</h1>
      <ApplicationForm
        resumes={resumes}
        today={todayIso()}
        cmsUrl={process.env.CMS_PUBLIC_URL}
      />
    </div>
  );
}
