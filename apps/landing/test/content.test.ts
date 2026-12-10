import { beforeEach, describe, expect, it, vi } from "vitest";

const gql = vi.fn();
vi.mock("@repo/api-client", () => ({ gql: (...args: unknown[]) => gql(...args) }));
// `cache()` do React só deduplica dentro de uma requisição do servidor; aqui cada chamada é nova.
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  cache: <T>(fn: T) => fn,
}));

const { FALLBACK, getLandingContent } = await import("@/app/content");
const { resetLastGood } = await import("@/lib/last-good");

const published = {
  hero: {
    eyebrow: "Chamada",
    title: "Publicado",
    subtitle: "",
    ctaLabel: "Abrir",
    ctaUrl: "https://example.com",
  },
  features: [],
  footer: { text: "Rodapé" },
};

describe("conteúdo da landing com a API fora", () => {
  beforeEach(() => {
    resetLastGood();
    gql.mockReset();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("sem resposta anterior: o padrão, nunca erro (a página não vira 500)", async () => {
    gql.mockRejectedValue(new Error("API indisponível"));
    await expect(getLandingContent()).resolves.toEqual(FALLBACK);
  });

  it("depois de uma resposta boa, a API cair serve a última resposta boa", async () => {
    gql.mockResolvedValueOnce({ publishedLandingContent: published });
    await expect(getLandingContent()).resolves.toEqual(published);
    gql.mockRejectedValueOnce(new Error("API indisponível"));
    await expect(getLandingContent()).resolves.toEqual(published);
  });

  it("conteúdo inválido não substitui a última resposta boa", async () => {
    gql.mockResolvedValueOnce({ publishedLandingContent: published });
    await getLandingContent();
    gql.mockResolvedValueOnce({ publishedLandingContent: { hero: {} } });
    await expect(getLandingContent()).resolves.toEqual(published);
  });

  it("nada publicado ainda: o padrão", async () => {
    gql.mockResolvedValueOnce({ publishedLandingContent: null });
    await expect(getLandingContent()).resolves.toEqual(FALLBACK);
  });
});
