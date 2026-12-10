import type { Metadata } from "next";
import { Logo } from "@repo/ui/components/logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ expirada?: string }>;
}) {
  const { expirada } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-lg border bg-card p-6">
        <h1 className="mb-1 flex items-center gap-2 text-xl font-semibold">
          <Logo className="size-6" />
          Follow the Job · CMS
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Entre para editar a landing e os currículos.
        </p>
        <LoginForm expired={expirada === "1"} />
      </div>
    </main>
  );
}
