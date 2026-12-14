import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

/**
 * Idempotente: roda a cada boot do backend.
 * - Cria o usuário dono a partir de ADMIN_EMAIL/ADMIN_PASSWORD se o banco não tem usuário nenhum (nunca troca
 *   a senha de um usuário existente: mudar a senha é ação explícita).
 * - Com ADMIN_NEW_EMAIL, troca o e-mail do usuário ADMIN_EMAIL para ele (uma vez; depois é no-op).
 * - Cria o conteúdo inicial da landing se ainda não existir (o CMS edita depois).
 */
const prisma = new PrismaClient();

const defaultLanding = {
  hero: {
    eyebrow: "Follow the Job",
    title: "Cada candidatura, do envio à resposta.",
    subtitle:
      "Registre para onde você se candidatou, o que respondeu, qual currículo mandou e por qual canal. Saiba quem respondeu, quem sumiu e quando fazer follow-up.",
    ctaLabel: "Abrir o painel",
    ctaUrl: "https://follow-the-job-app.soupedrogoiano.dev",
  },
  features: [
    {
      title: "Tudo da candidatura num lugar",
      description:
        "Empresa, vaga, data, respostas do formulário, currículo enviado e canal (formulário, e-mail, LinkedIn).",
    },
    {
      title: "Ativo ou passivo",
      description:
        "Separe o que você foi buscar do que chegou por recrutador ou LinkedIn, e veja qual origem dá mais retorno.",
    },
    {
      title: "Follow-ups no tempo certo",
      description:
        "Histórico de cada contato enviado e recebido, com alerta das candidaturas paradas há mais de uma semana.",
    },
  ],
  footer: { text: "Follow the Job — um projeto engenhariainversa." },
};

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const newEmail = process.env.ADMIN_NEW_EMAIL?.trim().toLowerCase();
  if (email && newEmail && newEmail !== email) {
    // Troca o e-mail do dono pelo .env do servidor (o e-mail real não entra no repositório público).
    // Só age enquanto existir o usuário ADMIN_EMAIL e o e-mail novo estiver livre: depois é no-op.
    const owner = await prisma.user.findUnique({ where: { email } });
    const taken = await prisma.user.findUnique({ where: { email: newEmail } });
    if (owner && !taken) {
      await prisma.user.update({
        where: { id: owner.id },
        data: { email: newEmail },
      });
      console.log(
        "seed: e-mail do dono trocado (ADMIN_EMAIL -> ADMIN_NEW_EMAIL)",
      );
    }
  }
  if (email && password) {
    // Só cria o dono num banco sem usuários: depois disso o e-mail é trocado pelo painel (/conta) e o
    // ADMIN_EMAIL do .env deixa de ser a fonte da verdade (não pode recriar um segundo usuário).
    if ((await prisma.user.count()) === 0) {
      await prisma.user.create({
        data: {
          email,
          name: process.env.ADMIN_NAME ?? "Dono",
          passwordHash: await bcrypt.hash(password, 12),
        },
      });
      console.log("seed: usuário dono criado");
    }
  } else {
    console.log(
      "seed: ADMIN_EMAIL/ADMIN_PASSWORD ausentes, nenhum usuário criado",
    );
  }

  await prisma.siteContent.upsert({
    where: { key: "landing" },
    update: {},
    create: {
      key: "landing",
      draft: defaultLanding,
      published: defaultLanding,
      publishedAt: new Date(),
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
