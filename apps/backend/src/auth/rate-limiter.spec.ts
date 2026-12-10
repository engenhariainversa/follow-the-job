import { RateLimiter } from "./rate-limiter";

describe("RateLimiter", () => {
  it("libera até o máximo e bloqueia depois, dentro da janela", () => {
    const rl = new RateLimiter(2, 1000);
    expect(rl.take("ip", 0)).toBe(true);
    expect(rl.take("ip", 10)).toBe(true);
    expect(rl.take("ip", 20)).toBe(false);
  });

  it("reabre quando a janela passa", () => {
    const rl = new RateLimiter(1, 1000);
    expect(rl.take("ip", 0)).toBe(true);
    expect(rl.take("ip", 500)).toBe(false);
    expect(rl.take("ip", 1000)).toBe(true);
  });
});
