"use server";

import { revalidatePath } from "next/cache";
import { ApiError } from "@repo/api-client";
import { authedGql } from "@/lib/session";
import {
  M_CONFIRM_EMAIL_CHANGE,
  M_REQUEST_EMAIL_CHANGE,
  M_REVOKE_OTHER_SESSIONS,
  M_REVOKE_SESSION,
} from "@/lib/queries";

export interface EmailChangeState {
  error?: string;
  ok?: string;
  /** E-mail novo que recebeu o código (passo 2). */
  pendingEmail?: string;
}

const field = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

export async function requestEmailChange(
  _: EmailChangeState,
  fd: FormData,
): Promise<EmailChangeState> {
  const email = field(fd, "email");
  if (!email) return { error: "Informe o e-mail novo." };
  try {
    await authedGql(M_REQUEST_EMAIL_CHANGE, { email });
  } catch (e) {
    if (e instanceof ApiError) return { error: e.message };
    throw e;
  }
  return { pendingEmail: email };
}

export async function confirmEmailChange(
  prev: EmailChangeState,
  fd: FormData,
): Promise<EmailChangeState> {
  const code = field(fd, "code");
  if (!code) return { ...prev, error: "Informe o código recebido." };
  try {
    const data = await authedGql<{ confirmEmailChange: { email: string } }>(
      M_CONFIRM_EMAIL_CHANGE,
      { code },
    );
    revalidatePath("/conta");
    return { ok: `E-mail trocado para ${data.confirmEmailChange.email}.` };
  } catch (e) {
    if (e instanceof ApiError) return { ...prev, error: e.message };
    throw e;
  }
}

export async function revokeOtherSessions() {
  await authedGql(M_REVOKE_OTHER_SESSIONS);
  revalidatePath("/conta");
}

export async function revokeSession(fd: FormData) {
  const id = field(fd, "id");
  if (!id) return;
  await authedGql(M_REVOKE_SESSION, { id });
  revalidatePath("/conta");
}
