import { UseGuards } from "@nestjs/common";
import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { GqlAuthGuard } from "../auth/gql-auth.guard";
import { SiteContentService } from "./site-content.service";
import { SiteContentModel } from "./site-content.types";

@Resolver()
export class SiteContentResolver {
  constructor(private readonly service: SiteContentService) {}

  /** Público: a landing lê daqui. */
  @Query(() => GraphQLJSON, { nullable: true })
  publishedLandingContent() {
    return this.service.published();
  }

  @Query(() => SiteContentModel)
  @UseGuards(GqlAuthGuard)
  landingContent() {
    return this.service.get();
  }

  @Mutation(() => SiteContentModel)
  @UseGuards(GqlAuthGuard)
  saveLandingDraft(
    @Args("content", { type: () => GraphQLJSON }) content: unknown,
  ) {
    return this.service.saveDraft(content);
  }

  @Mutation(() => SiteContentModel)
  @UseGuards(GqlAuthGuard)
  publishLanding(
    @Args("content", { type: () => GraphQLJSON }) content: unknown,
  ) {
    return this.service.publish(content);
  }
}
