import { OPEN_STATUSES, type ApplicationStatus } from "./labels";

/** Dias sem nenhum contato (envio, follow-up ou resposta) até a candidatura pedir follow-up. */
export const FOLLOW_UP_AFTER_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface FollowUpInput {
  status: ApplicationStatus;
  appliedAt: Date;
  /** Datas de todos os follow-ups (enviados e recebidos). */
  followUpDates: Date[];
}

/** Data do último contato registrado: a candidatura ou o follow-up mais recente. */
export function lastContactAt(
  input: Pick<FollowUpInput, "appliedAt" | "followUpDates">,
): Date {
  return input.followUpDates.reduce(
    (latest, d) => (d > latest ? d : latest),
    input.appliedAt,
  );
}

/** Candidatura aberta e sem contato há FOLLOW_UP_AFTER_DAYS dias ou mais. */
export function needsFollowUp(
  input: FollowUpInput,
  now: Date = new Date(),
): boolean {
  if (!OPEN_STATUSES.includes(input.status)) return false;
  return (
    now.getTime() - lastContactAt(input).getTime() >=
    FOLLOW_UP_AFTER_DAYS * DAY_MS
  );
}

/** Dias inteiros desde o último contato (0 no mesmo dia). */
export function daysSinceLastContact(
  input: Pick<FollowUpInput, "appliedAt" | "followUpDates">,
  now: Date = new Date(),
): number {
  return Math.max(
    0,
    Math.floor((now.getTime() - lastContactAt(input).getTime()) / DAY_MS),
  );
}
