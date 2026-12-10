import type { Metadata } from "next";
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
      <div className="card w-full max-w-sm">
        <h1 className="mb-1 text-xl font-semibold">Follow the Job · CMS</h1>
        <p className="mb-6 text-sm text-slate-500">
          Entre para editar a landing e os currículos.
        </p>
        <LoginForm expired={expirada === "1"} />
      </div>
    </main>
  );
}
