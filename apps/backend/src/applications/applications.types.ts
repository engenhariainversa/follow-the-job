import { Field, ID, InputType, Int, ObjectType } from "@nestjs/graphql";
import {
  ApplicationChannel,
  ApplicationStatus,
  ContactOrigin,
  FollowUpDirection,
} from "../common/enums";
import { ResumeModel } from "../resumes/resumes.types";

@ObjectType()
export class FollowUpModel {
  @Field(() => ID) id!: string;
  @Field({ description: "AAAA-MM-DD" }) date!: string;
  @Field(() => FollowUpDirection) direction!: FollowUpDirection;
  @Field(() => ApplicationChannel) channel!: ApplicationChannel;
  @Field(() => String, { nullable: true }) note!: string | null;
}

@ObjectType()
export class ApplicationModel {
  @Field(() => ID) id!: string;
  @Field() company!: string;
  @Field() role!: string;
  @Field(() => String, { nullable: true }) jobUrl!: string | null;
  @Field(() => String, { nullable: true }) location!: string | null;
  @Field(() => String, { nullable: true }) salary!: string | null;
  @Field({ description: "AAAA-MM-DD" }) appliedAt!: string;
  @Field(() => ApplicationStatus) status!: ApplicationStatus;
  @Field(() => ContactOrigin) origin!: ContactOrigin;
  @Field(() => String, { nullable: true }) originDetail!: string | null;
  @Field(() => ApplicationChannel) channel!: ApplicationChannel;
  @Field(() => String, { nullable: true }) channelDetail!: string | null;
  @Field(() => ResumeModel, { nullable: true }) resume!: ResumeModel | null;
  @Field(() => String, { nullable: true }) answers!: string | null;
  @Field(() => String, { nullable: true }) contactName!: string | null;
  @Field(() => String, { nullable: true }) contactEmail!: string | null;
  @Field(() => String, {
    nullable: true,
    description: "AAAA-MM-DD da primeira resposta",
  })
  respondedAt!: string | null;
  @Field(() => String, { nullable: true }) responseSummary!: string | null;
  @Field(() => String, { nullable: true }) notes!: string | null;
  @Field(() => [FollowUpModel]) followUps!: FollowUpModel[];
  @Field() needsFollowUp!: boolean;
  @Field(() => Int) daysSinceLastContact!: number;
  @Field() createdAt!: Date;
  @Field() updatedAt!: Date;
}

@InputType()
export class ApplicationInput {
  @Field() company!: string;
  @Field() role!: string;
  @Field(() => String, { nullable: true }) jobUrl?: string | null;
  @Field(() => String, { nullable: true }) location?: string | null;
  @Field(() => String, { nullable: true }) salary?: string | null;
  @Field({ description: "AAAA-MM-DD" }) appliedAt!: string;
  @Field(() => ApplicationStatus, { nullable: true })
  status?: ApplicationStatus;
  @Field(() => ContactOrigin) origin!: ContactOrigin;
  @Field(() => String, { nullable: true }) originDetail?: string | null;
  @Field(() => ApplicationChannel) channel!: ApplicationChannel;
  @Field(() => String, { nullable: true }) channelDetail?: string | null;
  @Field(() => ID, { nullable: true }) resumeId?: string | null;
  @Field(() => String, { nullable: true }) answers?: string | null;
  @Field(() => String, { nullable: true }) contactName?: string | null;
  @Field(() => String, { nullable: true }) contactEmail?: string | null;
  @Field(() => String, { nullable: true, description: "AAAA-MM-DD" })
  respondedAt?: string | null;
  @Field(() => String, { nullable: true }) responseSummary?: string | null;
  @Field(() => String, { nullable: true }) notes?: string | null;
}

@InputType()
export class ApplicationFilter {
  @Field(() => ApplicationStatus, { nullable: true })
  status?: ApplicationStatus;
  @Field(() => ContactOrigin, { nullable: true }) origin?: ContactOrigin;
  @Field(() => ApplicationChannel, { nullable: true })
  channel?: ApplicationChannel;
  @Field({ nullable: true, description: "Busca em empresa, vaga e contato" })
  search?: string;
  @Field({ nullable: true }) needsFollowUp?: boolean;
}

@InputType()
export class FollowUpInput {
  @Field({ description: "AAAA-MM-DD" }) date!: string;
  @Field(() => FollowUpDirection) direction!: FollowUpDirection;
  @Field(() => ApplicationChannel) channel!: ApplicationChannel;
  @Field(() => String, { nullable: true }) note?: string | null;
}

@ObjectType()
export class CountByKey {
  @Field() key!: string;
  @Field(() => Int) count!: number;
}

@ObjectType()
export class ApplicationStats {
  @Field(() => Int) total!: number;
  @Field(() => Int) open!: number;
  @Field(() => Int) responded!: number;
  @Field({ description: "Respondidas / total, de 0 a 1" })
  responseRate!: number;
  @Field(() => Int) needsFollowUp!: number;
  @Field(() => [CountByKey]) byStatus!: CountByKey[];
  @Field(() => [CountByKey]) byOrigin!: CountByKey[];
  @Field(() => [CountByKey]) byChannel!: CountByKey[];
  @Field(() => [CountByKey], {
    description: "Taxa de resposta por origem: count = respondidas",
  })
  respondedByOrigin!: CountByKey[];
}
