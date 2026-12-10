/**
 * Cliente GraphQL mínimo, usado SÓ no servidor dos apps Next (server components e server actions).
 * O navegador nunca fala com a API: o token fica num cookie httpOnly do próprio app e a chamada sai
 * do container do Next para o backend pela rede interna (API_INTERNAL_URL), sem passar pelo túnel.
 */

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function apiUrl(): string {
  const base = process.env.API_INTERNAL_URL ?? "http://localhost:4110";
  return `${base.replace(/\/$/, "")}/graphql`;
}

export async function gql<T>(
  query: string,
  variables: Record<string, unknown> = {},
  token?: string,
  extraHeaders: Record<string, string> = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(apiUrl(), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...extraHeaders,
      },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    });
  } catch (e) {
    throw new ApiError(
      `API indisponível (${(e as Error).message})`,
      "UNAVAILABLE",
    );
  }
  const json = (await res.json().catch(() => null)) as {
    data?: T;
    errors?: { message: string; extensions?: { code?: string } }[];
  } | null;
  if (!json)
    throw new ApiError(
      `Resposta inválida da API (HTTP ${res.status})`,
      "BAD_RESPONSE",
    );
  if (json.errors?.length) {
    const first = json.errors[0]!;
    throw new ApiError(first.message, first.extensions?.code);
  }
  return json.data as T;
}
