/** Segredo do JWT; também é a chave do HMAC dos códigos enviados por e-mail. */
export function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret && process.env.NODE_ENV === "production")
    throw new Error("JWT_SECRET é obrigatório em produção");
  return secret ?? "dev-secret-change-in-production";
}
