import { UseGuards } from "@nestjs/common";
import { Args, Context, Mutation, Query, Resolver } from "@nestjs/graphql";
import type { Request } from "express";
import { AuthService } from "./auth.service";
import { AuthPayload, UserModel, type JwtPayload } from "./auth.types";
import { GqlAuthGuard } from "./gql-auth.guard";
import { CurrentUser } from "./current-user.decorator";

@Resolver()
export class AuthResolver {
  constructor(private readonly auth: AuthService) {}

  @Mutation(() => AuthPayload)
  login(
    @Args("email") email: string,
    @Args("password") password: string,
    @Context("req") req: Request,
  ): Promise<AuthPayload> {
    // Os apps Next repassam o IP do visitante em x-client-ip (a chamada deles sai da rede interna).
    const forwarded = req.headers["x-client-ip"];
    const ip =
      (typeof forwarded === "string" && forwarded) || req.ip || "unknown";
    return this.auth.login(email, password, ip);
  }

  @Query(() => UserModel, { nullable: true })
  @UseGuards(GqlAuthGuard)
  me(@CurrentUser() user: JwtPayload) {
    return this.auth.me(user.sub);
  }
}
