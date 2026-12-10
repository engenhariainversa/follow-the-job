import { Field, ObjectType } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";

@ObjectType()
export class SiteContentModel {
  @Field() key!: string;
  @Field(() => GraphQLJSON) draft!: unknown;
  @Field(() => GraphQLJSON, { nullable: true }) published!: unknown;
  @Field(() => Date, { nullable: true }) publishedAt!: Date | null;
  @Field() updatedAt!: Date;
}
