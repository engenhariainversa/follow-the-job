import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, gql } from "@repo/api-client";

const COOKIE = "ftj_app_token";
const MAX_AGE = 30 * 24 * 60 * 60;

export async function getToken(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE)?.value;
}

export async function setToken(token: string) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearToken() {
  (await cookies()).delete(COOKIE);
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

/** IP, navegador e app de origem do visitante, para a API registrar na sessão e aplicar limites por IP. */
export async function clientHeaders(): Promise<Record<string, string>> {
  const h = await headers();
  return {
    "x-client-ip": await clientIp(),
    "x-client-ua": (h.get("user-agent") ?? "").slice(0, 300),
    "x-client-app": "app",
  };
}

/** Chama a API com o token da sessão; sem sessão ou sessão expirada, manda para o login. */
export async function authedGql<T>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const token = await getToken();
  if (!token) redirect("/login");
  try {
    return await gql<T>(query, variables, token);
  } catch (e) {
    if (e instanceof ApiError && e.code === "UNAUTHENTICATED")
      redirect("/login?expirada=1");
    throw e;
  }
}
