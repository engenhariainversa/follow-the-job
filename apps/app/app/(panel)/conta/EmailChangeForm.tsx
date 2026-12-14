"use client";

import { useFormAction } from "@/lib/use-form-action";
import {
  confirmEmailChange,
  requestEmailChange,
  type EmailChangeState,
} from "./actions";

/** Troca de e-mail em dois passos: código enviado ao e-mail novo, troca só depois de confirmar. */
export function EmailChangeForm() {
  const [reqState, onRequest, requesting] = useFormAction<EmailChangeState>(
    requestEmailChange,
    {},
  );
  const [confState, onConfirm, confirming] = useFormAction<EmailChangeState>(
    async (_prev, fd) => confirmEmailChange(reqState, fd),
    {},
  );

  if (confState.ok)
    return (
      <p
        className="rounded bg-green-50 p-2 text-sm text-green-800"
        role="status"
      >
        {confState.ok} Use o endereço novo no próximo login.
      </p>
    );

  if (reqState.pendingEmail)
    return (
      <form onSubmit={onConfirm} className="space-y-3">
        <p className="text-sm text-slate-600">
          Enviamos um código para <strong>{reqState.pendingEmail}</strong>. O
          e-mail só muda depois que você informar o código.
        </p>
        {confState.error && (
          <p
            className="rounded bg-red-50 p-2 text-sm text-red-700"
            role="alert"
          >
            {confState.error}
          </p>
        )}
        <div>
          <label className="label" htmlFor="code">
            Código
          </label>
          <input
            className="input max-w-40 tracking-widest"
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
            autoFocus
            required
          />
        </div>
        <button className="btn" disabled={confirming}>
          {confirming ? "Confirmando…" : "Confirmar troca"}
        </button>
      </form>
    );

  return (
    <form onSubmit={onRequest} className="space-y-3">
      {reqState.error && (
        <p className="rounded bg-red-50 p-2 text-sm text-red-700" role="alert">
          {reqState.error}
        </p>
      )}
      <div>
        <label className="label" htmlFor="new-email">
          E-mail novo
        </label>
        <input
          className="input max-w-sm"
          id="new-email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </div>
      <button className="btn" disabled={requesting}>
        {requesting ? "Enviando…" : "Enviar código para o e-mail novo"}
      </button>
    </form>
  );
}
