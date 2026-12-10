import { STATUS_LABELS, type ApplicationStatus } from "@repo/types";

const COLORS: Record<ApplicationStatus, string> = {
  APPLIED: "bg-sky-100 text-sky-800",
  IN_PROCESS: "bg-indigo-100 text-indigo-800",
  INTERVIEW: "bg-violet-100 text-violet-800",
  OFFER: "bg-emerald-100 text-emerald-800",
  HIRED: "bg-emerald-600 text-white",
  REJECTED: "bg-rose-100 text-rose-800",
  NO_RESPONSE: "bg-slate-200 text-slate-700",
  WITHDRAWN: "bg-slate-100 text-slate-500",
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${COLORS[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
