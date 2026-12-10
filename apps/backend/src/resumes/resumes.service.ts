import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type { ResumeInput, ResumeModel } from "./resumes.types";

const clean = (v?: string | null) => v?.trim() || null;

@Injectable()
export class ResumesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(includeArchived: boolean): Promise<ResumeModel[]> {
    const rows = await this.prisma.resume.findMany({
      where: includeArchived ? {} : { archived: false },
      include: { _count: { select: { applications: true } } },
      orderBy: [{ archived: "asc" }, { createdAt: "desc" }],
    });
    return rows.map(({ _count, ...r }) => ({
      ...r,
      usageCount: _count.applications,
    }));
  }

  private data(input: ResumeInput) {
    const title = input.title.trim();
    if (!title) throw new BadRequestException("Informe o nome do currículo");
    const url = clean(input.url);
    if (url && !/^https?:\/\//i.test(url))
      throw new BadRequestException(
        "O link precisa começar com http:// ou https://",
      );
    return {
      title,
      version: clean(input.version),
      language: clean(input.language),
      url,
      notes: clean(input.notes),
      ...(input.archived !== undefined ? { archived: input.archived } : {}),
    };
  }

  create(input: ResumeInput) {
    return this.prisma.resume.create({ data: this.data(input) });
  }

  async update(id: string, input: ResumeInput) {
    if (!(await this.prisma.resume.findUnique({ where: { id } })))
      throw new NotFoundException("Currículo não encontrado");
    return this.prisma.resume.update({ where: { id }, data: this.data(input) });
  }

  /** Apaga; as candidaturas que o usaram ficam sem currículo (onDelete: SetNull). Prefira arquivar. */
  async remove(id: string) {
    if (!(await this.prisma.resume.findUnique({ where: { id } })))
      throw new NotFoundException("Currículo não encontrado");
    await this.prisma.resume.delete({ where: { id } });
    return true;
  }
}
