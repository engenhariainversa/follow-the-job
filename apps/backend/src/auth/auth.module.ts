import { Global, Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AuthService } from "./auth.service";
import { AuthResolver } from "./auth.resolver";
import { GqlAuthGuard } from "./gql-auth.guard";
import { MailerService } from "./mailer.service";
import { jwtSecret } from "./secret";

@Global()
@Module({
  imports: [
    JwtModule.register({
      secret: jwtSecret(),
      signOptions: { expiresIn: "30d" },
    }),
  ],
  providers: [AuthService, AuthResolver, GqlAuthGuard, MailerService],
  exports: [AuthService, GqlAuthGuard],
})
export class AuthModule {}
