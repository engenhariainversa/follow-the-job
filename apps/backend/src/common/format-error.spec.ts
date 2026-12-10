import { formatGqlError } from "./format-error";

describe("formatGqlError", () => {
  it("usa o status HTTP para o código e remove originalError", () => {
    const out = formatGqlError({
      message: "Candidatura não encontrada",
      extensions: {
        code: "INTERNAL_SERVER_ERROR",
        status: 404,
        originalError: { statusCode: 404 },
      },
    });
    expect(out.extensions).toEqual({ code: "NOT_FOUND", status: 404 });
    expect(out.message).toBe("Candidatura não encontrada");
  });

  it("mantém códigos do GraphQL sem status (ex.: validação)", () => {
    expect(
      formatGqlError({
        message: "x",
        extensions: { code: "GRAPHQL_VALIDATION_FAILED" },
      }).extensions?.code,
    ).toBe("GRAPHQL_VALIDATION_FAILED");
  });
});
