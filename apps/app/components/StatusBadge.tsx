import {
  Ban,
  CircleCheck,
  CircleDashed,
  Clock,
  Handshake,
  MessagesSquare,
  Send,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { STATUS_LABELS, type ApplicationStatus } from "@repo/types";
import { cn } from "@repo/ui/lib/utils";

/**
 * Estado = cor + ícone + texto, nunca só a cor. Vermelho é só erro/destruição (docs/brand.md):
 * "Recusada" é um desfecho, não um erro, e fica neutra com ícone próprio.
 */
const STYLE: Record<ApplicationStatus, { tone: string; icon: LucideIcon }> = {
  APPLIED: { tone: "bg-info-soft text-info", icon: Send },
  IN_PROCESS: { tone: "bg-primary-soft text-primary-ink", icon: Clock },
  INTERVIEW: { tone: "bg-primary-soft text-primary-ink", icon: MessagesSquare },
  OFFER: { tone: "bg-success-soft text-success", icon: Handshake },
  HIRED: { tone: "bg-success-soft text-success", icon: CircleCheck },
  REJECTED: { tone: "bg-muted text-muted-foreground", icon: Ban },
  NO_RESPONSE: { tone: "bg-muted text-muted-foreground", icon: CircleDashed },
  WITHDRAWN: { tone: "bg-muted text-muted-foreground", icon: Undo2 },
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const { tone, icon: Icon } = STYLE[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs font-medium whitespace-nowrap",
        tone,
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {STATUS_LABELS[status]}
    </span>
  );
}
