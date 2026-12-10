/** Valores e rótulos em pt-BR dos enums do schema Prisma. A ordem aqui é a ordem dos selects e filtros. */

export const APPLICATION_STATUSES = [
  "APPLIED",
  "IN_PROCESS",
  "INTERVIEW",
  "OFFER",
  "HIRED",
  "REJECTED",
  "NO_RESPONSE",
  "WITHDRAWN",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  APPLIED: "Candidatado",
  IN_PROCESS: "Em processo",
  INTERVIEW: "Entrevista",
  OFFER: "Proposta",
  HIRED: "Contratado",
  REJECTED: "Recusado",
  NO_RESPONSE: "Sem resposta",
  WITHDRAWN: "Desisti",
};

/** Status em que a candidatura ainda está viva e pode pedir follow-up. */
export const OPEN_STATUSES: readonly ApplicationStatus[] = [
  "APPLIED",
  "IN_PROCESS",
  "INTERVIEW",
  "OFFER",
];

export const CONTACT_ORIGINS = ["ACTIVE", "PASSIVE"] as const;
export type ContactOrigin = (typeof CONTACT_ORIGINS)[number];

export const ORIGIN_LABELS: Record<ContactOrigin, string> = {
  ACTIVE: "Ativo (eu procurei)",
  PASSIVE: "Passivo (vieram até mim)",
};

export const APPLICATION_CHANNELS = [
  "FORM",
  "EMAIL",
  "LINKEDIN_EASY_APPLY",
  "LINKEDIN_MESSAGE",
  "REFERRAL",
  "WHATSAPP",
  "OTHER",
] as const;
export type ApplicationChannel = (typeof APPLICATION_CHANNELS)[number];

export const CHANNEL_LABELS: Record<ApplicationChannel, string> = {
  FORM: "Formulário",
  EMAIL: "E-mail",
  LINKEDIN_EASY_APPLY: "LinkedIn (candidatura simplificada)",
  LINKEDIN_MESSAGE: "LinkedIn (mensagem)",
  REFERRAL: "Indicação",
  WHATSAPP: "WhatsApp",
  OTHER: "Outro",
};

export const FOLLOW_UP_DIRECTIONS = ["SENT", "RECEIVED"] as const;
export type FollowUpDirection = (typeof FOLLOW_UP_DIRECTIONS)[number];

export const DIRECTION_LABELS: Record<FollowUpDirection, string> = {
  SENT: "Enviei",
  RECEIVED: "Recebi",
};
