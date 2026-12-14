import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { GqlExecutionContext } from "@nestjs/graphql";
import type { AuthedRequest } from "./gql-auth.guard";
import type { ClientInfo } from "./auth.types";

export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext) => {
    return GqlExecutionContext.create(context).getContext<{
      req: AuthedRequest;
    }>().req.user;
  },
);

const header = (req: AuthedRequest, name: string): string | null => {
  const v = req.headers[name];
  return typeof v === "string" && v ? v.slice(0, 300) : null;
};

/** IP, user agent e app de origem, repassados pelos apps Next em x-client-ip / x-client-ua / x-client-app. */
export const Client = createParamDecorator(
  (_: unknown, context: ExecutionContext): ClientInfo => {
    const req = GqlExecutionContext.create(context).getContext<{
      req: AuthedRequest;
    }>().req;
    return {
      ip: header(req, "x-client-ip") || req.ip || "unknown",
      userAgent: header(req, "x-client-ua"),
      client: header(req, "x-client-app"),
    };
  },
);
