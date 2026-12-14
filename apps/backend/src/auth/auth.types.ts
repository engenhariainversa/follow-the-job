import { Field, ID, ObjectType } from "@nestjs/graphql";

@ObjectType()
export class UserModel {
  @Field(() => ID) id!: string;
  @Field() email!: string;
  @Field(() => String, { nullable: true }) name!: string | null;
}

@ObjectType()
export class AuthPayload {
  @Field() token!: string;
  @Field(() => UserModel) user!: UserModel;
}

@ObjectType()
export class SessionModel {
  @Field(() => ID) id!: string;
  @Field(() => String, { nullable: true }) client!: string | null;
  @Field(() => String, { nullable: true }) userAgent!: string | null;
  @Field(() => String, { nullable: true }) ip!: string | null;
  /** "password" ou "email_code". */
  @Field() method!: string;
  @Field() createdAt!: Date;
  @Field() lastSeenAt!: Date;
  @Field() current!: boolean;
}

export interface JwtPayload {
  sub: string;
  email: string;
  /** Id da sessão. Tokens emitidos antes do FTJ-18 não têm. */
  sid?: string;
  iat?: number;
}

/** Dados do cliente que os apps Next repassam em cabeçalhos (a chamada deles sai da rede interna). */
export interface ClientInfo {
  ip: string;
  userAgent: string | null;
  client: string | null;
}
