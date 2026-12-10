import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { GqlExecutionContext } from "@nestjs/graphql";
import type { Request } from "express";
import { AuthService } from "./auth.service";
import type { JwtPayload } from "./auth.types";

export type AuthedRequest = Request & { user?: JwtPayload };

@Injectable()
export class GqlAuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = GqlExecutionContext.create(context).getContext<{
      req: AuthedRequest;
    }>().req;
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) throw new UnauthorizedException("Faça login");
    try {
      req.user = await this.auth.verify(token);
      return true;
    } catch {
      throw new UnauthorizedException("Sessão expirada. Faça login de novo.");
    }
  }
}
