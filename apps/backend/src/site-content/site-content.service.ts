import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { landingContentSchema, type LandingContent } from "@repo/types";
import { PrismaService } from "../prisma/prisma.service";

const KEY = "landing";

export function validateLanding(content: unknown): LandingContent {
  const parsed = landingContentSchema.safeParse(content);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    throw new BadRequestException(
      first ? `${first.path.join(".")}: ${first.message}` : "Conteúdo inválido",
    );
  }
  return parsed.data;
}

@Injectable()
export class SiteContentService {
  constructor(private readonly prisma: PrismaService) {}

  async get() {
    const row = await this.prisma.siteContent.findUnique({
      where: { key: KEY },
    });
    if (!row)
      throw new NotFoundException(
        "Conteúdo da landing ainda não existe (rode o seed)",
      );
    return row;
  }

  /** Público: o que a landing mostra. */
  async published(): Promise<LandingContent | null> {
    const row = await this.prisma.siteContent.findUnique({
      where: { key: KEY },
    });
    return row?.published ? (row.published as LandingContent) : null;
  }

  async saveDraft(content: unknown) {
    const draft = validateLanding(content);
    return this.prisma.siteContent.upsert({
      where: { key: KEY },
      update: { draft },
      create: { key: KEY, draft },
    });
  }

  async publish(content: unknown) {
    const data = validateLanding(content);
    return this.prisma.siteContent.upsert({
      where: { key: KEY },
      update: { draft: data, published: data, publishedAt: new Date() },
      create: {
        key: KEY,
        draft: data,
        published: data,
        publishedAt: new Date(),
      },
    });
  }
}
