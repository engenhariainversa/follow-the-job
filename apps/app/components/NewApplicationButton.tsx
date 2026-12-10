import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@repo/ui/components/button";

/** Ação primária do painel, na topbar das telas de visão geral. */
export function NewApplicationButton() {
  return (
    <Button asChild>
      <Link href="/candidaturas/nova">
        <Plus aria-hidden="true" /> Nova candidatura
      </Link>
    </Button>
  );
}
