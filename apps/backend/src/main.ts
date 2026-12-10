import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Atrás do nginx + Cloudflare Tunnel: o IP do visitante chega em X-Real-IP / X-Forwarded-For.
  app.set("trust proxy", 1);
  const corsOrigins =
    process.env.CORS_ORIGINS?.split(",")
      .map((o) => o.trim())
      .filter(Boolean) ?? [];
  // Os apps Next falam com a API pelo servidor; CORS só para integrações explícitas.
  app.enableCors({ origin: corsOrigins.length ? corsOrigins : false });
  const port = Number(process.env.PORT) || 4110;
  await app.listen(port);
  console.log(`Follow the Job API em http://localhost:${port}/graphql`);
}
void bootstrap();
