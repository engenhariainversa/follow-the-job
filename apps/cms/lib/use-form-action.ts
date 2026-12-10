"use client";

import { useState, useTransition, type FormEvent } from "react";

/**
 * Envia o form para uma server action SEM o reset automático do React 19 (`<form action={fn}>` limpa
 * os campos depois de todo envio, inclusive quando a action devolve erro de validação: o usuário perderia
 * o que digitou). Redirects da action continuam funcionando. Ver docs/lessons/2026-12-10-react19-form-action-reseta-campos.md.
 */
export function useFormAction<S extends { error?: string }>(
  action: (prev: S, fd: FormData) => Promise<S>,
  initial: S,
  opts: { resetOnSuccess?: boolean } = {},
) {
  const [state, setState] = useState<S>(initial);
  const [pending, startTransition] = useTransition();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const submitter = (e.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    if (submitter?.name) fd.set(submitter.name, submitter.value);
    startTransition(async () => {
      const next = await action(state, fd);
      setState(next);
      if (opts.resetOnSuccess && !next.error) form.reset();
    });
  };
  return [state, onSubmit, pending] as const;
}
