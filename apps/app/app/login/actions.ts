"use server";

import { redirect } from "next/navigation";
import { ApiError, gql } from "@repo/api-client";
import { clientHeaders, setToken } from "@/lib/session";
import {
  M_LOGIN,
  M_LOGIN_WITH_CODE,
  M_REQUEST_LOGIN_CODE,
} from "@/lib/queries";

export interface LoginState {
  error?: string;
  /** E-mail para o qual o código foi pedido (passo 2 do login por código). */
  codeSentTo?: string;
}

const field = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

const message = (e: unknown, fallback: string) =>
  e instanceof ApiError ? e.message : fallback;

/** Passo 1: pede o código. "Reenviar" usa a mesma action. */
export async function requestCode(
  _: LoginState,
  fd: FormData,
): Promise<LoginState> {
  const email = field(fd, "email");
  if (!email) return { error: "Informe o seu e-mail." };
  try {
    await gql(
      M_REQUEST_LOGIN_CODE,
      { email },
      undefined,
      await clientHeaders(),
    );
  } catch (e) {
    return { error: message(e, "Não foi possível enviar o código.") };
  }
  return { codeSentTo: email };
}

/** Passo 2: entra com o código recebido. */
export async function loginWithCode(
  prev: LoginState,
  fd: FormData,
): Promise<LoginState> {
  const email = field(fd, "email");
  const code = field(fd, "code");
  if (!code) return { ...prev, error: "Informe o código recebido." };
  try {
    const data = await gql<{ loginWithCode: { token: string } }>(
      M_LOGIN_WITH_CODE,
      { email, code },
      undefined,
      await clientHeaders(),
    );
    await setToken(data.loginWithCode.token);
  } catch (e) {
    return { codeSentTo: email, error: message(e, "Não foi possível entrar.") };
  }
  redirect("/");
}

export async function loginWithPassword(
  _: LoginState,
  fd: FormData,
): Promise<LoginState> {
  const email = field(fd, "email");
  const password =
    typeof fd.get("password") === "string"
      ? (fd.get("password") as string)
      : "";
  if (!email || !password) return { error: "Informe e-mail e senha." };
  try {
    const data = await gql<{ login: { token: string } }>(
      M_LOGIN,
      { email, password },
      undefined,
      await clientHeaders(),
    );
    await setToken(data.login.token);
  } catch (e) {
    return { error: message(e, "Não foi possível entrar.") };
  }
  redirect("/");
}
