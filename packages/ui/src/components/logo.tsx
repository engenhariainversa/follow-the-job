import { BriefcaseBusiness } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";

/** Símbolo do Follow the Job: uma pasta de trabalho na cor da marca (texto), `currentColor`. */
export function Logo({ className }: { className?: string }) {
  return (
    <BriefcaseBusiness
      aria-hidden="true"
      strokeWidth={1.75}
      className={cn("size-5 text-primary-ink", className)}
    />
  );
}
