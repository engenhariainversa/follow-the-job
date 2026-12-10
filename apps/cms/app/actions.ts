"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, gql } from "@repo/api-client";
import type { LandingContent } from "@repo/types";
import { authedGql, clearToken, clientIp, setToken } from "@/lib/session";
import {
  M_CREATE_RESUME,
  M_DELETE_RESUME,
  M_LOGIN,
  M_PUBLISH,
  M_SAVE_DRAFT,
  M_UPDATE_RESUME,
} from "@/lib/queries";

export interface FormState {
  error?: string;
  ok?: string;
}

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email");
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
      { "x-client-ip": await clientIp() },
    );
    await setToken(data.login.token);
  } catch (e) {
    return {
      error: e instanceof ApiError ? e.message : "Não foi possível entrar.",
    };
  }
  redirect("/");
}

export async function logout() {
  await clearToken();
  redirect("/login");
}

/** Monta o conteúdo da landing a partir do form (features vêm como feature_title_N / feature_description_N). */
function landingFromForm(fd: FormData): LandingContent {
  const features: LandingContent["features"] = [];
  for (let i = 0; i < 6; i++) {
    const title = str(fd, `feature_title_${i}`);
    const description = str(fd, `feature_description_${i}`);
    if (title || description) features.push({ title, description });
  }
  return {
    hero: {
      eyebrow: str(fd, "hero_eyebrow"),
      title: str(fd, "hero_title"),
      subtitle: str(fd, "hero_subtitle"),
      ctaLabel: str(fd, "hero_ctaLabel"),
      ctaUrl: str(fd, "hero_ctaUrl"),
    },
    features,
    footer: { text: str(fd, "footer_text") },
  };
}

export async function saveLanding(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const content = landingFromForm(fd);
  const publish = fd.get("intent") === "publish";
  try {
    await authedGql(publish ? M_PUBLISH : M_SAVE_DRAFT, { content });
  } catch (e) {
    if (e instanceof ApiError) return { error: e.message };
    throw e;
  }
  revalidatePath("/");
  return {
    ok: publish
      ? "Publicado. A landing mostra o conteúdo novo na próxima visita."
      : "Rascunho salvo.",
  };
}

export async function saveResume(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const id = str(fd, "id");
  const input = {
    title: str(fd, "title"),
    version: str(fd, "version") || null,
    language: str(fd, "language") || null,
    url: str(fd, "url") || null,
    notes: str(fd, "notes") || null,
    archived: fd.get("archived") === "on",
  };
  if (!input.title) return { error: "Informe o nome do currículo." };
  try {
    await authedGql(
      id ? M_UPDATE_RESUME : M_CREATE_RESUME,
      id ? { id, input } : { input },
    );
  } catch (e) {
    if (e instanceof ApiError) return { error: e.message };
    throw e;
  }
  revalidatePath("/curriculos");
  return { ok: id ? "Currículo atualizado." : "Currículo cadastrado." };
}

export async function deleteResume(fd: FormData) {
  const id = str(fd, "id");
  if (!id) return;
  await authedGql(M_DELETE_RESUME, { id });
  revalidatePath("/curriculos");
}
