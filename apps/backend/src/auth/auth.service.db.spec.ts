/**
 * Fluxos de login por código, troca de e-mail e sessões contra um Postgres de verdade.
 * Só roda com TEST_DATABASE_URL (banco desta worktree, nome terminando em _test, migrations aplicadas):
 *   TEST_DATABASE_URL=postgresql://ftj:ftj@127.0.0.1:<porta>/ftj_test pnpm --filter backend test
 */
import { JwtService } from "@nestjs/jwt";
import { PrismaClient } from "@repo/database";
import { AuthService } from "./auth.service";
import type { MailMessage, MailerService } from "./mailer.service";
import type { PrismaService } from "../prisma/prisma.service";

const url = process.env.TEST_DATABASE_URL;
const run = url && /_test(\?|$)/.test(url) ? describe : describe.skip;

run("AuthService (banco)", () => {
  // Criado no beforeAll: describe.skip ainda executa este corpo, e sem URL o PrismaClient quebra.
  let prisma: PrismaClient;
  const jwt = new JwtService({
    secret: "test",
    signOptions: { expiresIn: "30d" },
  });
  let sent: MailMessage[];
  let auth: AuthService;
  let ipSeq = 0;
  const client = () => ({
    ip: `10.0.0.${++ipSeq}`,
    userAgent: "jest",
    client: "app",
  });
  const lastCode = () => /(\d{6})/.exec(sent[sent.length - 1]!.subject)![1]!;

  beforeAll(() => {
    prisma = new PrismaClient({ datasources: { db: { url } } });
  });

  beforeEach(async () => {
    await prisma.emailCode.deleteMany();
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();
    await prisma.user.create({
      data: { email: "dono@example.test", passwordHash: "x" },
    });
    sent = [];
    const mailer = { send: async (m: MailMessage) => void sent.push(m) };
    auth = new AuthService(
      prisma as unknown as PrismaService,
      jwt,
      mailer as unknown as MailerService,
    );
  });

  afterAll(() => prisma.$disconnect());

  it("envia o código, guarda só o hash e entra com ele uma única vez", async () => {
    await auth.requestLoginCode(" Dono@Example.test ", client());
    expect(sent).toHaveLength(1);
    expect(sent[0]!.to).toBe("dono@example.test");
    const code = lastCode();
    const row = await prisma.emailCode.findFirstOrThrow();
    expect(row.codeHash).not.toContain(code);

    const res = await auth.loginWithCode("dono@example.test", code, client());
    const payload = await auth.verify(res.token);
    expect(payload.sid).toBeTruthy();
    expect(payload.email).toBe("dono@example.test");

    await expect(
      auth.loginWithCode("dono@example.test", code, client()),
    ).rejects.toThrow("Código inválido");
  });

  it("não revela e-mail sem conta e não envia nada", async () => {
    await expect(
      auth.requestLoginCode("ninguem@example.test", client()),
    ).resolves.toBeUndefined();
    expect(sent).toHaveLength(0);
  });

  it("bloqueia o código depois de 5 tentativas erradas", async () => {
    await auth.requestLoginCode("dono@example.test", client());
    const code = lastCode();
    const wrong = code === "000000" ? "111111" : "000000";
    for (let i = 0; i < 5; i++)
      await expect(
        auth.loginWithCode("dono@example.test", wrong, client()),
      ).rejects.toThrow();
    await expect(
      auth.loginWithCode("dono@example.test", code, client()),
    ).rejects.toThrow("Código inválido");
  });

  it("recusa código expirado", async () => {
    await auth.requestLoginCode("dono@example.test", client());
    await prisma.emailCode.updateMany({
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    await expect(
      auth.loginWithCode("dono@example.test", lastCode(), client()),
    ).rejects.toThrow("Código inválido");
  });

  it("um código novo invalida o anterior", async () => {
    await auth.requestLoginCode("dono@example.test", client());
    const first = lastCode();
    await auth.requestLoginCode("dono@example.test", client());
    const second = lastCode();
    if (first !== second)
      await expect(
        auth.loginWithCode("dono@example.test", first, client()),
      ).rejects.toThrow();
    await expect(
      auth.loginWithCode("dono@example.test", second, client()),
    ).resolves.toBeTruthy();
  });

  it("limita a 5 envios por hora para o mesmo e-mail", async () => {
    for (let i = 0; i < 5; i++)
      await auth.requestLoginCode("dono@example.test", client());
    await expect(
      auth.requestLoginCode("dono@example.test", client()),
    ).rejects.toThrow("Muitas tentativas");
  });

  it("troca o e-mail só depois do código enviado ao endereço novo, e avisa o antigo", async () => {
    const user = await prisma.user.findFirstOrThrow();
    await auth.requestEmailChange(user.id, "novo@example.test", client());
    expect(sent[0]!.to).toBe("novo@example.test");
    expect((await prisma.user.findFirstOrThrow()).email).toBe(
      "dono@example.test",
    );

    const updated = await auth.confirmEmailChange(user.id, lastCode());
    expect(updated.email).toBe("novo@example.test");
    expect(sent[1]!.to).toBe("dono@example.test");

    await auth.requestLoginCode("novo@example.test", client());
    await expect(
      auth.loginWithCode("novo@example.test", lastCode(), client()),
    ).resolves.toBeTruthy();
  });

  it("encerra as outras sessões e mantém a atual; token antigo sem sessão também cai", async () => {
    const user = await prisma.user.findFirstOrThrow();
    const legacy = await jwt.signAsync({ sub: user.id, email: user.email });
    await auth.requestLoginCode("dono@example.test", client());
    const a = await auth.loginWithCode(
      "dono@example.test",
      lastCode(),
      client(),
    );
    await auth.requestLoginCode("dono@example.test", client());
    const b = await auth.loginWithCode(
      "dono@example.test",
      lastCode(),
      client(),
    );

    expect(await auth.verify(legacy)).toMatchObject({ sub: user.id });
    const current = await auth.verify(a.token);
    expect((await auth.sessions(current)).map((s) => s.current).sort()).toEqual(
      [false, true],
    );

    // iat tem resolução de segundos: o token antigo precisa ser anterior ao corte.
    await new Promise((r) => setTimeout(r, 1100));
    expect(await auth.revokeOtherSessions(current)).toBe(1);
    await expect(auth.verify(a.token)).resolves.toBeTruthy();
    await expect(auth.verify(b.token)).rejects.toThrow("Sessão encerrada");
    await expect(auth.verify(legacy)).rejects.toThrow("Sessão encerrada");
  });
});
