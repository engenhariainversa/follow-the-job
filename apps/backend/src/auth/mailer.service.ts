import { Injectable, Logger } from "@nestjs/common";
import nodemailer, { type Transporter } from "nodemailer";

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
}

/**
 * Envio de e-mail por SMTP (as mesmas variáveis do termhub: SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER,
 * SMTP_PASS, EMAIL_FROM). Em produção o SMTP é obrigatório. Em dev/teste sem SMTP_HOST, a mensagem vai para
 * o log do backend (só fora de produção: o log nunca recebe um código de verdade).
 */
@Injectable()
export class MailerService {
  private readonly logger = new Logger("Mailer");
  private readonly transport: Transporter | null;
  private readonly from: string;

  constructor() {
    const host = process.env.SMTP_HOST;
    const isProd = process.env.NODE_ENV === "production";
    if (!host && isProd)
      throw new Error(
        "SMTP_HOST é obrigatório em produção (envio do código de login)",
      );
    this.from =
      process.env.EMAIL_FROM ||
      "Follow the Job <no-reply@follow-the-job.local>";
    this.transport = host
      ? nodemailer.createTransport({
          host,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: process.env.SMTP_SECURE === "true",
          auth: process.env.SMTP_USER
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? "" }
            : undefined,
        })
      : null;
  }

  async send(msg: MailMessage): Promise<void> {
    if (!this.transport) {
      this.logger.log(
        `[dev, sem SMTP] para ${msg.to}: ${msg.subject}\n${msg.text}`,
      );
      return;
    }
    await this.transport.sendMail({ from: this.from, ...msg });
  }
}
