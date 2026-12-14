import { createHmac, randomInt, timingSafeEqual } from "crypto";

/** Validade do código enviado por e-mail. */
export const CODE_TTL_MS = 10 * 60 * 1000;
/** Tentativas erradas aceitas por código; depois disso é preciso pedir outro. */
export const CODE_MAX_ATTEMPTS = 5;
/** Códigos enviados para o mesmo endereço por hora. */
export const CODE_MAX_SENDS_PER_HOUR = 5;

/** Código numérico de 6 dígitos (com zeros à esquerda). */
export function generateCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

/** Só aceita 6 dígitos; tolera espaços e hífen colados pelo usuário ("123 456"). */
export function normalizeCode(input: string): string | null {
  const digits = input.replace(/[\s-]/g, "");
  return /^\d{6}$/.test(digits) ? digits : null;
}

/**
 * HMAC com o segredo do servidor, não um hash simples: com só 10^6 códigos possíveis, um SHA-256 vazado
 * do banco seria revertido na hora. O id do código entra na mensagem para o mesmo código ter hashes diferentes.
 */
export function hashCode(secret: string, codeId: string, code: string): string {
  return createHmac("sha256", secret).update(`${codeId}:${code}`).digest("hex");
}

export function codeMatches(
  secret: string,
  codeId: string,
  code: string,
  expectedHash: string,
): boolean {
  const a = Buffer.from(hashCode(secret, codeId, code), "hex");
  const b = Buffer.from(expectedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function normalizeEmail(input: string): string | null {
  const email = input.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? email
    : null;
}
