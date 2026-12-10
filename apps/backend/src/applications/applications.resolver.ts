import { UseGuards } from "@nestjs/common";
import { Args, ID, Mutation, Query, Resolver } from "@nestjs/graphql";
import { GqlAuthGuard } from "../auth/gql-auth.guard";
import { ApplicationsService } from "./applications.service";
import {
  ApplicationFilter,
  ApplicationInput,
  ApplicationModel,
  ApplicationStats,
  FollowUpInput,
} from "./applications.types";

@Resolver(() => ApplicationModel)
@UseGuards(GqlAuthGuard)
export class ApplicationsResolver {
  constructor(private readonly service: ApplicationsService) {}

  @Query(() => [ApplicationModel])
  applications(
    @Args("filter", { type: () => ApplicationFilter, nullable: true })
    filter?: ApplicationFilter,
  ) {
    return this.service.list(filter ?? {});
  }

  @Query(() => ApplicationModel)
  application(@Args("id", { type: () => ID }) id: string) {
    return this.service.get(id);
  }

  @Query(() => ApplicationStats)
  applicationStats() {
    return this.service.stats();
  }

  @Mutation(() => ApplicationModel)
  createApplication(@Args("input") input: ApplicationInput) {
    return this.service.create(input);
  }

  @Mutation(() => ApplicationModel)
  updateApplication(
    @Args("id", { type: () => ID }) id: string,
    @Args("input") input: ApplicationInput,
  ) {
    return this.service.update(id, input);
  }

  @Mutation(() => Boolean)
  deleteApplication(@Args("id", { type: () => ID }) id: string) {
    return this.service.remove(id);
  }

  @Mutation(() => ApplicationModel)
  addFollowUp(
    @Args("applicationId", { type: () => ID }) applicationId: string,
    @Args("input") input: FollowUpInput,
  ) {
    return this.service.addFollowUp(applicationId, input);
  }

  @Mutation(() => ApplicationModel)
  deleteFollowUp(@Args("id", { type: () => ID }) id: string) {
    return this.service.removeFollowUp(id);
  }
}
