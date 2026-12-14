import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcryptjs";
import { GraphQLError } from "graphql";
import type { EmailCodePurpose, User } from "@repo/database";
import { PrismaService } from "../prisma/prisma.service";
import { RateLimiter } from "./rate-limiter";
import { MailerService } from "./mailer.service";
import { jwtSecret } from "./secret";
import {
  CODE_MAX_ATTEMPTS,
  CODE_MAX_SENDS_PER_HOUR,
  CODE_TTL_MS,
  codeMatches,
  generateCode,
  hashCode,
  normalizeCode,
  normalizeEmail,
} from "./email-code";
import type {
  AuthPayload,
  ClientInfo,
  JwtPayload,
  SessionModel,
} from "./auth.types";

/** Atualiza last_seen_at no máximo a cada 5 minutos por sessão. */
const TOUCH_EVERY_MS = 5 * 60 * 1000;
/** Mesmo prazo do JWT (auth.module.ts): sessão mais velha que isso já não tem token válido. */
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const tooMany = () =>
  new GraphQLError("Muitas tentativas. Tente de novo em alguns minutos.", {
    extensions: { code: "TOO_MANY_REQUESTS" },
  });

const invalidCode = () =>
  new UnauthorizedException("Código inválido ou expirado. Peça um novo.");

@Injectable()
export class AuthService {
  private readonly logger = new Logger("Auth");
  /** 10 tentativas de login (senha ou código) por IP a cada 15 minutos. */
  private readonly loginLimiter = new RateLimiter(10, 15 * 60 * 1000);
  /** 10 pedidos de código por IP a cada 15 minutos (além do limite por e-mail, no banco). */
  private readonly sendLimiter = new RateLimiter(10, 15 * 60 * 1000);
  private readonly secret = jwtSecret();

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly mailer: MailerService,
  ) {}

  // ---------------------------------------------------------------- login por senha

  async login(
    email: string,
    password: string,
    client: ClientInfo,
  ): Promise<AuthPayload> {
    if (!this.loginLimiter.take(client.ip)) throw tooMany();
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException("E-mail ou senha inválidos");
    }
    return this.startSession(user, "password", client);
  }

  // ---------------------------------------------------------------- login por código

  /**
   * Envia o código de login. Responde igual para e-mail cadastrado ou não (não revela quem tem conta);
   * só o limite por IP e por endereço aparecem como erro.
   */
  async requestLoginCode(rawEmail: string, client: ClientInfo): Promise<void> {
    if (!this.sendLimiter.take(client.ip)) throw tooMany();
    const email = normalizeEmail(rawEmail);
    if (!email) throw new BadRequestException("Informe um e-mail válido.");
    await this.assertSendQuota(email);
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      this.logger.log("pedido de código para e-mail sem conta (ignorado)");
      return;
    }
    const code = await this.issueCode(user.id, "LOGIN", email);
    await this.mailer.send({
      to: email,
      subject: `Seu código de acesso: ${code}`,
      text:
        `Seu código para entrar no Follow the Job é ${code}.\n\n` +
        `Ele vale por ${CODE_TTL_MS / 60000} minutos e só pode ser usado uma vez.\n` +
        `Se não foi você que pediu, ignore este e-mail.`,
    });
  }

  async loginWithCode(
    rawEmail: string,
    rawCode: string,
    client: ClientInfo,
  ): Promise<AuthPayload> {
    if (!this.loginLimiter.take(client.ip)) throw tooMany();
    const email = normalizeEmail(rawEmail);
    const code = normalizeCode(rawCode);
    if (!email || !code) throw invalidCode();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw invalidCode();
    await this.consumeCode(user.id, "LOGIN", email, code);
    return this.startSession(user, "email_code", client);
  }

  // ---------------------------------------------------------------- troca de e-mail

  /** Envia um código para o e-mail novo; a troca só acontece quando o código volta (confirmEmailChange). */
  async requestEmailChange(
    userId: string,
    rawEmail: string,
    client: ClientInfo,
  ): Promise<void> {
    if (!this.sendLimiter.take(client.ip)) throw tooMany();
    const email = normalizeEmail(rawEmail);
    if (!email) throw new BadRequestException("Informe um e-mail válido.");
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });
    if (user.email === email)
      throw new BadRequestException("Esse já é o seu e-mail.");
    if (await this.prisma.user.findUnique({ where: { email } }))
      throw new BadRequestException("Esse e-mail já está em uso.");
    await this.assertSendQuota(email);
    const code = await this.issueCode(userId, "CHANGE_EMAIL", email);
    await this.mailer.send({
      to: email,
      subject: `Confirme seu novo e-mail: ${code}`,
      text:
        `Para usar este endereço no Follow the Job, informe o código ${code} no painel.\n\n` +
        `Ele vale por ${CODE_TTL_MS / 60000} minutos. Se não foi você que pediu, ignore este e-mail.`,
    });
  }

  async confirmEmailChange(userId: string, rawCode: string) {
    const code = normalizeCode(rawCode);
    if (!code) throw invalidCode();
    const pending = await this.prisma.emailCode.findFirst({
      where: { userId, purpose: "CHANGE_EMAIL", consumedAt: null },
      orderBy: { createdAt: "desc" },
    });
    if (!pending) throw invalidCode();
    await this.consumeCode(userId, "CHANGE_EMAIL", pending.email, code);
    if (await this.prisma.user.findUnique({ where: { email: pending.email } }))
      throw new BadRequestException("Esse e-mail já está em uso.");
    const before = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { email: pending.email },
      select: { id: true, email: true, name: true },
    });
    // Aviso no endereço antigo: se a troca não foi do dono, ele fica sabendo.
    await this.mailer
      .send({
        to: before.email,
        subject: "O e-mail da sua conta foi trocado",
        text:
          `O e-mail de acesso ao Follow the Job foi trocado para ${user.email}.\n` +
          `Se não foi você, entre em contato com o administrador.`,
      })
      .catch((e: Error) =>
        this.logger.warn(`aviso de troca de e-mail não enviado: ${e.message}`),
      );
    return user;
  }

  // ---------------------------------------------------------------- sessões

  /** Valida o token e a sessão dele; devolve o payload com o e-mail atual do usuário. */
  async verify(token: string): Promise<JwtPayload> {
    const payload = await this.jwt.verifyAsync<JwtPayload>(token);
    if (payload.sid) {
      const session = await this.prisma.session.findUnique({
        where: { id: payload.sid },
        include: { user: { select: { email: true } } },
      });
      if (!session || session.revokedAt || session.userId !== payload.sub)
        throw new UnauthorizedException("Sessão encerrada");
      if (Date.now() - session.lastSeenAt.getTime() > TOUCH_EVERY_MS) {
        await this.prisma.session.update({
          where: { id: session.id },
          data: { lastSeenAt: new Date() },
        });
      }
      return { ...payload, email: session.user.email };
    }
    // Token anterior ao FTJ-18 (sem sessão): vale até "encerrar as outras sessões".
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { email: true, sessionsRevokedAt: true },
    });
    if (!user) throw new UnauthorizedException("Sessão encerrada");
    if (
      user.sessionsRevokedAt &&
      (payload.iat ?? 0) * 1000 <= user.sessionsRevokedAt.getTime()
    )
      throw new UnauthorizedException("Sessão encerrada");
    return { ...payload, email: user.email };
  }

  me(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true },
    });
  }

  async sessions(user: JwtPayload): Promise<SessionModel[]> {
    const rows = await this.prisma.session.findMany({
      where: {
        userId: user.sub,
        revokedAt: null,
        createdAt: { gt: new Date(Date.now() - SESSION_TTL_MS) },
      },
      orderBy: { lastSeenAt: "desc" },
    });
    return rows.map((s) => ({
      id: s.id,
      client: s.client,
      userAgent: s.userAgent,
      ip: s.ip,
      method: s.method,
      createdAt: s.createdAt,
      lastSeenAt: s.lastSeenAt,
      current: s.id === user.sid,
    }));
  }

  /** Encerra todas as sessões menos a atual, inclusive os tokens antigos sem sessão. Devolve quantas. */
  async revokeOtherSessions(user: JwtPayload): Promise<number> {
    const now = new Date();
    const [res] = await this.prisma.$transaction([
      this.prisma.session.updateMany({
        where: {
          userId: user.sub,
          revokedAt: null,
          ...(user.sid ? { id: { not: user.sid } } : {}),
        },
        data: { revokedAt: now },
      }),
      this.prisma.user.update({
        where: { id: user.sub },
        data: { sessionsRevokedAt: now },
      }),
    ]);
    return res.count;
  }

  async revokeSession(user: JwtPayload, sessionId: string): Promise<boolean> {
    const res = await this.prisma.session.updateMany({
      where: { id: sessionId, userId: user.sub, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return res.count > 0;
  }

  // ---------------------------------------------------------------- internos

  private async startSession(
    user: User,
    method: "password" | "email_code",
    client: ClientInfo,
  ): Promise<AuthPayload> {
    const session = await this.prisma.session.create({
      data: {
        userId: user.id,
        method,
        ip: client.ip,
        userAgent: client.userAgent,
        client: client.client,
      },
    });
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      sid: session.id,
    };
    return {
      token: await this.jwt.signAsync(payload),
      user: { id: user.id, email: user.email, name: user.name },
    };
  }

  private async assertSendQuota(email: string) {
    const sent = await this.prisma.emailCode.count({
      where: { email, createdAt: { gt: new Date(Date.now() - 3600_000) } },
    });
    if (sent >= CODE_MAX_SENDS_PER_HOUR) throw tooMany();
  }

  /** Cria um código novo e invalida os anteriores do mesmo propósito. Devolve o código em claro. */
  private async issueCode(
    userId: string,
    purpose: EmailCodePurpose,
    email: string,
  ): Promise<string> {
    const code = generateCode();
    await this.prisma.$transaction(async (tx) => {
      await tx.emailCode.updateMany({
        where: { userId, purpose, consumedAt: null },
        data: { consumedAt: new Date() },
      });
      const row = await tx.emailCode.create({
        data: {
          userId,
          purpose,
          email,
          codeHash: "pending",
          expiresAt: new Date(Date.now() + CODE_TTL_MS),
        },
      });
      await tx.emailCode.update({
        where: { id: row.id },
        data: { codeHash: hashCode(this.secret, row.id, code) },
      });
    });
    return code;
  }

  /** Confere o código mais recente; conta a tentativa antes de comparar e marca como usado ao acertar. */
  private async consumeCode(
    userId: string,
    purpose: EmailCodePurpose,
    email: string,
    code: string,
  ): Promise<void> {
    const row = await this.prisma.emailCode.findFirst({
      where: { userId, purpose, email, consumedAt: null },
      orderBy: { createdAt: "desc" },
    });
    if (!row || row.expiresAt.getTime() <= Date.now()) throw invalidCode();
    const counted = await this.prisma.emailCode.updateMany({
      where: {
        id: row.id,
        consumedAt: null,
        attempts: { lt: CODE_MAX_ATTEMPTS },
      },
      data: { attempts: { increment: 1 } },
    });
    if (counted.count === 0) throw invalidCode();
    if (!codeMatches(this.secret, row.id, code, row.codeHash))
      throw invalidCode();
    // updateMany condicional: dois envios simultâneos do mesmo código não abrem duas sessões.
    const used = await this.prisma.emailCode.updateMany({
      where: { id: row.id, consumedAt: null },
      data: { consumedAt: new Date() },
    });
    if (used.count === 0) throw invalidCode();
  }
}
