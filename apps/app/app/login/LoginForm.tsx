"use client";

import { useState } from "react";
import { useFormAction } from "@/lib/use-form-action";
import {
  loginWithCode,
  loginWithPassword,
  requestCode,
  type LoginState,
} from "./actions";

function Alert({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p className="rounded bg-red-50 p-2 text-sm text-red-700" role="alert">
      {error}
    </p>
  );
}

function EmailField({ defaultValue }: { defaultValue?: string }) {
  return (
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
        defaultValue={defaultValue}
        required
      />
    </div>
  );
}

/** Login por código no e-mail (padrão) em dois passos, com a senha como alternativa. */
export function LoginForm({ expired }: { expired: boolean }) {
  const [mode, setMode] = useState<"code" | "password">("code");
  const [email, setEmail] = useState<string>();
  const [codeState, onRequest, requesting] = useFormAction<LoginState>(
    async (prev, fd) => {
      const next = await requestCode(prev, fd);
      if (next.codeSentTo) setEmail(next.codeSentTo);
      return next;
    },
    {},
  );
  const [verifyState, onVerify, verifying] = useFormAction<LoginState>(
    loginWithCode,
    {},
  );
  const [pwState, onPassword, signingIn] = useFormAction<LoginState>(
    loginWithPassword,
    {},
  );

  const expiredNote = expired && (
    <p className="rounded bg-amber-50 p-2 text-sm text-amber-800">
      Sua sessão expirou. Entre de novo.
    </p>
  );

  if (mode === "password") {
    return (
      <div className="space-y-4">
        {!pwState.error && expiredNote}
        <form onSubmit={onPassword} className="space-y-4">
          <Alert error={pwState.error} />
          <EmailField defaultValue={email} />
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
          <button className="btn w-full" disabled={signingIn}>
            {signingIn ? "Entrando…" : "Entrar"}
          </button>
        </form>
        <button
          type="button"
          className="w-full text-sm text-slate-500 hover:text-slate-900"
          onClick={() => setMode("code")}
        >
          Entrar com código no e-mail
        </button>
      </div>
    );
  }

  if (email) {
    return (
      <div className="space-y-4">
        <form onSubmit={onVerify} className="space-y-4">
          <p className="text-sm text-slate-600">
            Se <strong>{email}</strong> tiver conta, enviamos um código de 6
            dígitos. Ele vale por 10 minutos.
          </p>
          <Alert error={verifyState.error} />
          <input type="hidden" name="email" value={email} />
          <div>
            <label className="label" htmlFor="code">
              Código
            </label>
            <input
              className="input tracking-widest"
              id="code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 \-]{6,7}"
              maxLength={7}
              autoFocus
              required
            />
          </div>
          <button className="btn w-full" disabled={verifying}>
            {verifying ? "Entrando…" : "Entrar"}
          </button>
        </form>
        <form onSubmit={onRequest} className="flex justify-between text-sm">
          <input type="hidden" name="email" value={email} />
          <button
            type="button"
            className="text-slate-500 hover:text-slate-900"
            onClick={() => setEmail(undefined)}
          >
            Usar outro e-mail
          </button>
          <button
            className="text-slate-500 hover:text-slate-900"
            disabled={requesting}
          >
            {requesting ? "Enviando…" : "Reenviar código"}
          </button>
        </form>
        <Alert error={codeState.error} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!codeState.error && expiredNote}
      <form onSubmit={onRequest} className="space-y-4">
        <Alert error={codeState.error} />
        <EmailField />
        <button className="btn w-full" disabled={requesting}>
          {requesting ? "Enviando…" : "Receber código por e-mail"}
        </button>
      </form>
      <button
        type="button"
        className="w-full text-sm text-slate-500 hover:text-slate-900"
        onClick={() => setMode("password")}
      >
        Entrar com senha
      </button>
    </div>
  );
}
