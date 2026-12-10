import { BadRequestException } from "@nestjs/common";
import { validateLanding } from "./site-content.service";

const valid = {
  hero: {
    eyebrow: "",
    title: "T",
    subtitle: "",
    ctaLabel: "Abrir",
    ctaUrl: "https://exemplo.dev",
  },
  features: [{ title: "A", description: "" }],
  footer: { text: "" },
};

describe("validateLanding", () => {
  it("aceita conteúdo válido", () => {
    expect(validateLanding(valid).hero.title).toBe("T");
  });
  it("recusa com o caminho do campo", () => {
    expect(() => validateLanding({ ...valid, hero: { ...valid.hero, ctaUrl: "nada" } })).toThrow(
      BadRequestException,
    );
    expect(() => validateLanding({ ...valid, hero: { ...valid.hero, ctaUrl: "nada" } })).toThrow(
      /hero.ctaUrl/,
    );
  });
});
