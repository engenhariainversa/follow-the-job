import { AlertTriangle, CircleCheck, Info, OctagonX, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@repo/ui/lib/utils";

type Tone = "danger" | "success" | "warning" | "info";

const TONES: Record<Tone, { className: string; icon: LucideIcon; role: "alert" | "status" }> = {
  danger: { className: "bg-danger-soft text-danger", icon: OctagonX, role: "alert" },
  success: { className: "bg-success-soft text-success", icon: CircleCheck, role: "status" },
  warning: { className: "bg-warning-soft text-warning", icon: AlertTriangle, role: "status" },
  info: { className: "bg-info-soft text-info", icon: Info, role: "status" },
};

/** Aviso em linha (erro do formulário, "salvo", sessão expirada). Cor + ícone + texto. */
export function Notice({
  tone,
  className,
  role,
  children,
}: {
  tone: Tone;
  className?: string;
  /** Padrão: `alert` para erro, `status` para o resto. `null` tira o papel. */
  role?: "alert" | "status" | null;
  children: ReactNode;
}) {
  const t = TONES[tone];
  const Icon = t.icon;
  return (
    <p
      role={role === null ? undefined : (role ?? t.role)}
      className={cn("flex items-start gap-2 rounded-md p-3 text-sm", t.className, className)}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
