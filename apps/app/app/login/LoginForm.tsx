"use client";

import { useFormAction } from "@/lib/use-form-action";

import { login, type FormState } from "../actions";

export function LoginForm({ expired }: { expired: boolean }) {
  const [state, onSubmit, pending] = useFormAction<FormState>(login, {});
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {expired && !state.error && (
        <p className="rounded bg-amber-50 p-2 text-sm text-amber-800">
          Sua sessão expirou. Entre de novo.
        </p>
      )}
      {state.error && (
        <p className="rounded bg-red-50 p-2 text-sm text-red-700" role="alert">
          {state.error}
        </p>
      )}
      <div>
        <label className="label" htmlFor="email">
          E-mail
        </label>
        <input
          className="input"
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
        />
      </div>
      <div>
        <label className="label" htmlFor="password">
          Senha
        </label>
        <input
          className="input"
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      <button className="btn w-full" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
