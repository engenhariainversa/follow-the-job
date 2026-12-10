import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Application, FollowUp, Prisma, Resume } from "@repo/database";
import {
  daysSinceLastContact,
  needsFollowUp,
  OPEN_STATUSES,
} from "@repo/types";
import { PrismaService } from "../prisma/prisma.service";
import { formatDate, parseDate } from "../common/dates";
import type {
  ApplicationFilter,
  ApplicationInput,
  ApplicationModel,
  ApplicationStats,
  CountByKey,
  FollowUpInput,
} from "./applications.types";

type ApplicationRow = Application & {
  followUps: FollowUp[];
  resume: Resume | null;
};

const include = {
  followUps: { orderBy: { date: "desc" } },
  resume: true,
} satisfies Prisma.ApplicationInclude;

function clean(v: string | null | undefined): string | null {
  const t = v?.trim();
  return t ? t : null;
}

export function toModel(
  row: ApplicationRow,
  now: Date = new Date(),
): ApplicationModel {
  const followUpDates = row.followUps.map((f) => f.date);
  return {
    ...row,
    appliedAt: formatDate(row.appliedAt),
    respondedAt: row.respondedAt ? formatDate(row.respondedAt) : null,
    followUps: row.followUps.map((f) => ({ ...f, date: formatDate(f.date) })),
    needsFollowUp: needsFollowUp(
      { status: row.status, appliedAt: row.appliedAt, followUpDates },
      now,
    ),
    daysSinceLastContact: daysSinceLastContact(
      { appliedAt: row.appliedAt, followUpDates },
      now,
    ),
  };
}

function count<T extends string>(rows: T[]): CountByKey[] {
  const m = new Map<string, number>();
  for (const r of rows) m.set(r, (m.get(r) ?? 0) + 1);
  return [...m]
    .map(([key, n]) => ({ key, count: n }))
    .sort((a, b) => b.count - a.count);
}

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  private data(input: ApplicationInput) {
    const company = input.company.trim();
    const role = input.role.trim();
    if (!company) throw new BadRequestException("Informe a empresa");
    if (!role) throw new BadRequestException("Informe a vaga");
    try {
      return {
        company,
        role,
        jobUrl: clean(input.jobUrl),
        location: clean(input.location),
        salary: clean(input.salary),
        appliedAt: parseDate(input.appliedAt, "Data da candidatura"),
        ...(input.status ? { status: input.status } : {}),
        origin: input.origin,
        originDetail: clean(input.originDetail),
        channel: input.channel,
        channelDetail: clean(input.channelDetail),
        resumeId: input.resumeId || null,
        answers: clean(input.answers),
        contactName: clean(input.contactName),
        contactEmail: clean(input.contactEmail),
        respondedAt: input.respondedAt
          ? parseDate(input.respondedAt, "Data da resposta")
          : null,
        responseSummary: clean(input.responseSummary),
        notes: clean(input.notes),
      };
    } catch (e) {
      throw new BadRequestException((e as Error).message);
    }
  }

  async list(filter: ApplicationFilter = {}): Promise<ApplicationModel[]> {
    const search = filter.search?.trim();
    const rows = await this.prisma.application.findMany({
      where: {
        ...(filter.status ? { status: filter.status } : {}),
        ...(filter.origin ? { origin: filter.origin } : {}),
        ...(filter.channel ? { channel: filter.channel } : {}),
        ...(search
          ? {
              OR: [
                { company: { contains: search, mode: "insensitive" } },
                { role: { contains: search, mode: "insensitive" } },
                { contactName: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include,
      orderBy: [{ appliedAt: "desc" }, { createdAt: "desc" }],
    });
    const models = rows.map((r) => toModel(r));
    return filter.needsFollowUp === undefined
      ? models
      : models.filter((m) => m.needsFollowUp === filter.needsFollowUp);
  }

  async get(id: string): Promise<ApplicationModel> {
    const row = await this.prisma.application.findUnique({
      where: { id },
      include,
    });
    if (!row) throw new NotFoundException("Candidatura não encontrada");
    return toModel(row);
  }

  async create(input: ApplicationInput): Promise<ApplicationModel> {
    const row = await this.prisma.application.create({
      data: this.data(input),
      include,
    });
    return toModel(row);
  }

  async update(id: string, input: ApplicationInput): Promise<ApplicationModel> {
    await this.get(id);
    const row = await this.prisma.application.update({
      where: { id },
      data: this.data(input),
      include,
    });
    return toModel(row);
  }

  async remove(id: string): Promise<boolean> {
    await this.get(id);
    await this.prisma.application.delete({ where: { id } });
    return true;
  }

  /** Registra um contato. Um contato RECEBIDO marca a primeira resposta se ela ainda não existe. */
  async addFollowUp(
    applicationId: string,
    input: FollowUpInput,
  ): Promise<ApplicationModel> {
    const app = await this.get(applicationId);
    let date: Date;
    try {
      date = parseDate(input.date, "Data do contato");
    } catch (e) {
      throw new BadRequestException((e as Error).message);
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.followUp.create({
        data: {
          applicationId,
          date,
          direction: input.direction,
          channel: input.channel,
          note: clean(input.note),
        },
      });
      if (input.direction === "RECEIVED" && !app.respondedAt) {
        await tx.application.update({
          where: { id: applicationId },
          data: {
            respondedAt: date,
            ...(app.status === "APPLIED" || app.status === "NO_RESPONSE"
              ? { status: "IN_PROCESS" }
              : {}),
          },
        });
      }
    });
    return this.get(applicationId);
  }

  async removeFollowUp(id: string): Promise<ApplicationModel> {
    const fu = await this.prisma.followUp.findUnique({ where: { id } });
    if (!fu) throw new NotFoundException("Follow-up não encontrado");
    await this.prisma.followUp.delete({ where: { id } });
    return this.get(fu.applicationId);
  }

  async stats(): Promise<ApplicationStats> {
    const all = await this.list();
    const responded = all.filter((a) => a.respondedAt);
    return {
      total: all.length,
      open: all.filter((a) => OPEN_STATUSES.includes(a.status)).length,
      responded: responded.length,
      responseRate: all.length ? responded.length / all.length : 0,
      needsFollowUp: all.filter((a) => a.needsFollowUp).length,
      byStatus: count(all.map((a) => a.status)),
      byOrigin: count(all.map((a) => a.origin)),
      byChannel: count(all.map((a) => a.channel)),
      respondedByOrigin: count(responded.map((a) => a.origin)),
    };
  }
}
