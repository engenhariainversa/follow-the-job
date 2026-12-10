import { formatDate, parseDate } from "./dates";

describe("dates", () => {
  it("ida e volta sem fuso", () => {
    expect(formatDate(parseDate("2026-12-09", "x"))).toBe("2026-12-09");
  });
  it("recusa formato e data inexistente", () => {
    expect(() => parseDate("09/12/2026", "appliedAt")).toThrow("AAAA-MM-DD");
    expect(() => parseDate("2026-02-30", "appliedAt")).toThrow("inválida");
  });
});
