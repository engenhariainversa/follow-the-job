import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcryptjs";
import { GraphQLError } from "graphql";
import { PrismaService } from "../prisma/prisma.service";
import { RateLimiter } from "./rate-limiter";
import type { AuthPayload, JwtPayload } from "./auth.types";

@Injectable()
export class AuthService {
  /** 10 tentativas de login por IP a cada 15 minutos. */
  private readonly limiter = new RateLimiter(10, 15 * 60 * 1000);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(
    email: string,
    password: string,
    ip: string,
  ): Promise<AuthPayload> {
    if (!this.limiter.take(ip)) {
      throw new GraphQLError(
        "Muitas tentativas. Tente de novo em alguns minutos.",
        {
          extensions: { code: "TOO_MANY_REQUESTS" },
        },
      );
    }
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException("E-mail ou senha inválidos");
    }
    const payload: JwtPayload = { sub: user.id, email: user.email };
    return {
      token: await this.jwt.signAsync(payload),
      user: { id: user.id, email: user.email, name: user.name },
    };
  }

  async verify(token: string): Promise<JwtPayload> {
    return this.jwt.verifyAsync<JwtPayload>(token);
  }

  me(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true },
    });
  }
}
