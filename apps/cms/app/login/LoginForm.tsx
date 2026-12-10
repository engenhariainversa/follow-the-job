"use client";

import { useFormAction } from "@/lib/use-form-action";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Notice } from "@repo/ui/components/notice";

import { login, type FormState } from "../actions";

export function LoginForm({ expired }: { expired: boolean }) {
  const [state, onSubmit, pending] = useFormAction<FormState>(login, {});
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {expired && !state.error && (
        <Notice tone="warning" role={null}>
          Sua sessão expirou. Entre de novo.
        </Notice>
      )}
      {state.error && <Notice tone="danger">{state.error}</Notice>}
      <div className="grid gap-1.5">
        <Label htmlFor="email">E-mail</Label>
        <Input
          className="bg-card"
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="password">Senha</Label>
        <Input
          className="bg-card"
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}
