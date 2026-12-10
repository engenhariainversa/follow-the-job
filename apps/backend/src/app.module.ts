import { Module } from "@nestjs/common";
import { GraphQLModule } from "@nestjs/graphql";
import { ApolloDriver, ApolloDriverConfig } from "@nestjs/apollo";
import { join } from "path";
import { formatGqlError } from "./common/format-error";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { HealthController } from "./health/health.controller";
import { HealthResolver } from "./health/health.resolver";
import { ApplicationsModule } from "./applications/applications.module";
import { ResumesModule } from "./resumes/resumes.module";
import { SiteContentModule } from "./site-content/site-content.module";

const isProd = process.env.NODE_ENV === "production";

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      // Em produção o schema é gerado em memória (a imagem não tem src/).
      autoSchemaFile: isProd ? true : join(process.cwd(), "src/schema.gql"),
      sortSchema: true,
      playground: false,
      introspection: !isProd,
      formatError: formatGqlError,
      context: ({ req }: { req: unknown }) => ({ req }),
    }),
    PrismaModule,
    AuthModule,
    ApplicationsModule,
    ResumesModule,
    SiteContentModule,
  ],
  controllers: [HealthController],
  providers: [HealthResolver],
})
export class AppModule {}
