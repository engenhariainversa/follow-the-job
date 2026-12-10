import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

/**
 * Idempotente: roda a cada boot do backend.
 * - Cria o usuário dono a partir de ADMIN_EMAIL/ADMIN_PASSWORD se ainda não existir (nunca troca a senha
 *   de um usuário existente: mudar a senha é ação explícita).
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
  if (email && password) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (!existing) {
      await prisma.user.create({
        data: {
          email,
          name: process.env.ADMIN_NAME ?? "Dono",
          passwordHash: await bcrypt.hash(password, 12),
        },
      });
      console.log(`seed: usuário ${email} criado`);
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
