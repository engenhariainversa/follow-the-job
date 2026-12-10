import { Field, ID, InputType, Int, ObjectType } from "@nestjs/graphql";

@ObjectType()
export class ResumeModel {
  @Field(() => ID) id!: string;
  @Field() title!: string;
  @Field(() => String, { nullable: true }) version!: string | null;
  @Field(() => String, { nullable: true }) language!: string | null;
  @Field(() => String, {
    nullable: true,
    description: "Link do arquivo (Drive, site, PDF público)",
  })
  url!: string | null;
  @Field(() => String, { nullable: true }) notes!: string | null;
  @Field() archived!: boolean;
  @Field(() => Int, {
    nullable: true,
    description: "Candidaturas que usaram este currículo",
  })
  usageCount?: number;
}

@InputType()
export class ResumeInput {
  @Field() title!: string;
  @Field(() => String, { nullable: true }) version?: string | null;
  @Field(() => String, { nullable: true }) language?: string | null;
  @Field(() => String, { nullable: true }) url?: string | null;
  @Field(() => String, { nullable: true }) notes?: string | null;
  @Field({ nullable: true }) archived?: boolean;
}
