"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, gql } from "@repo/api-client";
import { authedGql, clearToken, getToken } from "@/lib/session";
import {
  M_ADD_FOLLOW_UP,
  M_CREATE,
  M_DELETE,
  M_DELETE_FOLLOW_UP,
  M_LOGOUT,
  M_UPDATE,
} from "@/lib/queries";

export interface FormState {
  error?: string;
}

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};

/** Encerra a sessão na API (o token deixa de valer) e apaga o cookie. */
export async function logout() {
  const token = await getToken();
  if (token) await gql(M_LOGOUT, {}, token).catch(() => undefined);
  await clearToken();
  redirect("/login");
}

function applicationInput(fd: FormData) {
  return {
    company: str(fd, "company") ?? "",
    role: str(fd, "role") ?? "",
    jobUrl: str(fd, "jobUrl"),
    location: str(fd, "location"),
    salary: str(fd, "salary"),
    appliedAt: str(fd, "appliedAt") ?? "",
    status: str(fd, "status") ?? undefined,
    origin: str(fd, "origin"),
    originDetail: str(fd, "originDetail"),
    channel: str(fd, "channel"),
    channelDetail: str(fd, "channelDetail"),
    resumeId: str(fd, "resumeId"),
    answers: str(fd, "answers"),
    contactName: str(fd, "contactName"),
    contactEmail: str(fd, "contactEmail"),
    respondedAt: str(fd, "respondedAt"),
    responseSummary: str(fd, "responseSummary"),
    notes: str(fd, "notes"),
  };
}

export async function saveApplication(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const id = str(fd, "id");
  const input = applicationInput(fd);
  if (!input.company || !input.role)
    return { error: "Empresa e vaga são obrigatórias." };
  if (!input.appliedAt) return { error: "Informe a data da candidatura." };
  if (!input.origin || !input.channel)
    return { error: "Informe a origem e o canal." };
  let savedId: string;
  try {
    if (id) {
      await authedGql(M_UPDATE, { id, input });
      savedId = id;
    } else {
      const data = await authedGql<{ createApplication: { id: string } }>(
        M_CREATE,
        { input },
      );
      savedId = data.createApplication.id;
    }
  } catch (e) {
    if (e instanceof ApiError) return { error: e.message };
    throw e;
  }
  revalidatePath("/", "layout");
  redirect(`/candidaturas/${savedId}`);
}

export async function deleteApplication(fd: FormData) {
  const id = str(fd, "id");
  if (!id) return;
  await authedGql(M_DELETE, { id });
  revalidatePath("/", "layout");
  redirect("/candidaturas");
}

export async function addFollowUp(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const applicationId = str(fd, "applicationId");
  const input = {
    date: str(fd, "date"),
    direction: str(fd, "direction"),
    channel: str(fd, "channel"),
    note: str(fd, "note"),
  };
  if (!applicationId || !input.date || !input.direction || !input.channel)
    return { error: "Preencha data, tipo e canal." };
  try {
    await authedGql(M_ADD_FOLLOW_UP, { applicationId, input });
  } catch (e) {
    if (e instanceof ApiError) return { error: e.message };
    throw e;
  }
  revalidatePath(`/candidaturas/${applicationId}`);
  return {};
}

export async function deleteFollowUp(fd: FormData) {
  const id = str(fd, "id");
  const applicationId = str(fd, "applicationId");
  if (!id) return;
  await authedGql(M_DELETE_FOLLOW_UP, { id });
  revalidatePath(`/candidaturas/${applicationId}`);
}
