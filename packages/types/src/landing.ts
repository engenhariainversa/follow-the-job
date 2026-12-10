import { z } from "zod";

// Mensagens de validação padrão em português (tipo errado, campo faltando...).
z.config(z.locales.ptBR());

/** Conteúdo da landing editado no CMS. Validado no backend ao salvar e na landing ao ler. */
export const landingContentSchema = z.object({
  hero: z.object({
    eyebrow: z.string().max(60),
    title: z.string().min(1, "Informe o título").max(120),
    subtitle: z.string().max(400),
    ctaLabel: z.string().min(1, "Informe o texto do botão").max(40),
    ctaUrl: z.string().url("URL inválida"),
  }),
  features: z
    .array(
      z.object({
        title: z.string().min(1, "Informe o título do destaque").max(80),
        description: z.string().max(300),
      }),
    )
    .max(6, "No máximo 6 destaques"),
  footer: z.object({ text: z.string().max(200) }),
});

export type LandingContent = z.infer<typeof landingContentSchema>;
