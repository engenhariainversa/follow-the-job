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

export interface JwtPayload {
  sub: string;
  email: string;
}
