import { UseGuards } from "@nestjs/common";
import { Args, ID, Int, Mutation, Query, Resolver } from "@nestjs/graphql";
import { AuthService } from "./auth.service";
import {
  AuthPayload,
  SessionModel,
  UserModel,
  type ClientInfo,
  type JwtPayload,
} from "./auth.types";
import { GqlAuthGuard } from "./gql-auth.guard";
import { Client, CurrentUser } from "./current-user.decorator";

@Resolver()
export class AuthResolver {
  constructor(private readonly auth: AuthService) {}

  @Mutation(() => AuthPayload)
  login(
    @Args("email") email: string,
    @Args("password") password: string,
    @Client() client: ClientInfo,
  ): Promise<AuthPayload> {
    return this.auth.login(email, password, client);
  }

  @Mutation(() => Boolean, {
    description:
      "Envia um código de 6 dígitos para o e-mail. Responde true também para e-mail sem conta.",
  })
  async requestLoginCode(
    @Args("email") email: string,
    @Client() client: ClientInfo,
  ): Promise<boolean> {
    await this.auth.requestLoginCode(email, client);
    return true;
  }

  @Mutation(() => AuthPayload)
  loginWithCode(
    @Args("email") email: string,
    @Args("code") code: string,
    @Client() client: ClientInfo,
  ): Promise<AuthPayload> {
    return this.auth.loginWithCode(email, code, client);
  }

  @Query(() => UserModel, { nullable: true })
  @UseGuards(GqlAuthGuard)
  me(@CurrentUser() user: JwtPayload) {
    return this.auth.me(user.sub);
  }

  @Mutation(() => Boolean, {
    description:
      "Envia um código para o e-mail novo; a troca acontece em confirmEmailChange.",
  })
  @UseGuards(GqlAuthGuard)
  async requestEmailChange(
    @Args("email") email: string,
    @CurrentUser() user: JwtPayload,
    @Client() client: ClientInfo,
  ): Promise<boolean> {
    await this.auth.requestEmailChange(user.sub, email, client);
    return true;
  }

  @Mutation(() => UserModel)
  @UseGuards(GqlAuthGuard)
  confirmEmailChange(
    @Args("code") code: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.auth.confirmEmailChange(user.sub, code);
  }

  @Query(() => [SessionModel])
  @UseGuards(GqlAuthGuard)
  sessions(@CurrentUser() user: JwtPayload) {
    return this.auth.sessions(user);
  }

  @Mutation(() => Int, {
    description: "Encerra todas as sessões menos a atual.",
  })
  @UseGuards(GqlAuthGuard)
  revokeOtherSessions(@CurrentUser() user: JwtPayload) {
    return this.auth.revokeOtherSessions(user);
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  revokeSession(
    @Args("id", { type: () => ID }) id: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.auth.revokeSession(user, id);
  }

  @Mutation(() => Boolean, { description: "Encerra a sessão atual (sair)." })
  @UseGuards(GqlAuthGuard)
  async logout(@CurrentUser() user: JwtPayload): Promise<boolean> {
    if (user.sid) await this.auth.revokeSession(user, user.sid);
    return true;
  }
}
