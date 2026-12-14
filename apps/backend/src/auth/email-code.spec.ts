import {
  codeMatches,
  generateCode,
  hashCode,
  normalizeCode,
  normalizeEmail,
} from "./email-code";

describe("email-code", () => {
  it("gera sempre 6 dígitos", () => {
    for (let i = 0; i < 200; i++) expect(generateCode()).toMatch(/^\d{6}$/);
  });

  it("normaliza o código digitado", () => {
    expect(normalizeCode(" 123 456 ")).toBe("123456");
    expect(normalizeCode("123-456")).toBe("123456");
    expect(normalizeCode("12345")).toBeNull();
    expect(normalizeCode("12a456")).toBeNull();
  });

  it("confere o código pelo HMAC, amarrado ao id e ao segredo", () => {
    const h = hashCode("s", "id1", "123456");
    expect(h).not.toContain("123456");
    expect(codeMatches("s", "id1", "123456", h)).toBe(true);
    expect(codeMatches("s", "id1", "123457", h)).toBe(false);
    expect(codeMatches("s", "id2", "123456", h)).toBe(false);
    expect(codeMatches("outro", "id1", "123456", h)).toBe(false);
  });

  it("normaliza e valida e-mail", () => {
    expect(normalizeEmail("  Fulano@Exemplo.COM ")).toBe("fulano@exemplo.com");
    expect(normalizeEmail("sem-arroba")).toBeNull();
    expect(normalizeEmail("a@b")).toBeNull();
  });
});
