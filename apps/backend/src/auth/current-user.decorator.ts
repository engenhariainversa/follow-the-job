import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { GqlExecutionContext } from "@nestjs/graphql";
import type { AuthedRequest } from "./gql-auth.guard";

export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext) => {
    return GqlExecutionContext.create(context).getContext<{
      req: AuthedRequest;
    }>().req.user;
  },
);
