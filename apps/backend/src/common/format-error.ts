import type { GraphQLFormattedError } from "graphql";

const CODE_BY_STATUS: Record<number, string> = {
  400: "BAD_REQUEST",
  401: "UNAUTHENTICATED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  429: "TOO_MANY_REQUESTS",
};

/**
 * O Nest entrega HttpException com `extensions.status` mas, para 404/429, `code: INTERNAL_SERVER_ERROR`.
 * Aqui o código passa a refletir o status (os apps decidem por ele) e o `originalError` e o stacktrace
 * saem da resposta.
 */
export function formatGqlError(
  formatted: GraphQLFormattedError,
): GraphQLFormattedError {
  const ext = (formatted.extensions ?? {}) as Record<string, unknown>;
  const status = typeof ext.status === "number" ? ext.status : undefined;
  const code =
    (status && CODE_BY_STATUS[status]) ||
    (typeof ext.code === "string" ? ext.code : "INTERNAL_SERVER_ERROR");
  const internal = code === "INTERNAL_SERVER_ERROR" && !status;
  return {
    message:
      internal && process.env.NODE_ENV === "production"
        ? "Erro interno"
        : formatted.message,
    ...(formatted.path ? { path: formatted.path } : {}),
    extensions: { code, ...(status ? { status } : {}) },
  };
}
