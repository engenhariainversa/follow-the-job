import { UseGuards } from "@nestjs/common";
import { Args, ID, Mutation, Query, Resolver } from "@nestjs/graphql";
import { GqlAuthGuard } from "../auth/gql-auth.guard";
import { ResumesService } from "./resumes.service";
import { ResumeInput, ResumeModel } from "./resumes.types";

@Resolver(() => ResumeModel)
@UseGuards(GqlAuthGuard)
export class ResumesResolver {
  constructor(private readonly service: ResumesService) {}

  @Query(() => [ResumeModel])
  resumes(
    @Args("includeArchived", { defaultValue: false }) includeArchived: boolean,
  ) {
    return this.service.list(includeArchived);
  }

  @Mutation(() => ResumeModel)
  createResume(@Args("input") input: ResumeInput) {
    return this.service.create(input);
  }

  @Mutation(() => ResumeModel)
  updateResume(
    @Args("id", { type: () => ID }) id: string,
    @Args("input") input: ResumeInput,
  ) {
    return this.service.update(id, input);
  }

  @Mutation(() => Boolean)
  deleteResume(@Args("id", { type: () => ID }) id: string) {
    return this.service.remove(id);
  }
}
