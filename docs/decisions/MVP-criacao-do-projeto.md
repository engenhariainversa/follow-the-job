# Decisões — MVP (criação do projeto)

## 2026-12-10 — Criação do projeto

Arquivo único de antes da adoção do formato por card (FTJ-22); mantido como estava, só renomeado de
`docs/decisions.md`.

1. **Hostnames**: `follow-the-job` = API; `-app` = painel; `-cms` = CMS; `-landing` = landing. O pedido listou
   quatro subdomínios para três partes; a quarta peça que precisa de endereço público é a API, que é a porta das
   integrações do backlog (termhub, automações).
2. **Stack**: a da skill `deploy-kit:monorepo-setup` (pnpm + Turborepo, NestJS GraphQL, Prisma, Next.js 15,
   Tailwind 4), com as versões que já rodam no fullgym no mesmo servidor.
3. **App do painel** é um quarto app Next (`apps/app`), separado do CMS: o CMS cuida de conteúdo (landing e
   catálogo de currículos), o app cuida das candidaturas.
4. **Browser não fala com a API**: os apps Next chamam o backend só no servidor (`API_INTERNAL_URL`), com o JWT
   num cookie httpOnly. Sem `NEXT_PUBLIC_*` (a mesma imagem serve qualquer domínio), sem CORS, sem token no
   JavaScript do navegador.
5. **Usuário único** criado pelo seed (`ADMIN_EMAIL`/`ADMIN_PASSWORD` do `.env` do servidor). O seed nunca troca
   a senha de um usuário existente.
6. **Segredos só no servidor**: o deploy gera `/mnt/hd2tb/follow-the-job/.env` (chmod 600) na primeira execução,
   como no fullgym. Nenhum secret no GitHub. O e-mail de login de produção é `pedro@follow-the-job.local`
   (não o e-mail pessoal, porque o workflow é público).
7. **Repositório público + runner self-hosted**: o `deploy.yml` só dispara em push na `main` e
   `workflow_dispatch`, e checa `github.repository`; PRs rodam no `ci.yml` em `ubuntu-latest`. Workflows de
   forks exigem aprovação para todos os colaboradores externos.
8. **Datas de calendário** (candidatura, resposta, follow-up) trafegam como `AAAA-MM-DD` e são gravadas como
   `@db.Date`: sem fuso, "09 dez" é sempre "09 dez".
9. **Landing renderiza a cada visita** (`force-dynamic`): o conteúdo vem do CMS e o build da imagem não alcança
   a API; com a API fora do ar, mostra um conteúdo padrão em vez de quebrar.
10. **Portas** 4110–4113 (backend, app, cms, landing), fora das faixas dos outros projetos do jarvis.
11. **Volume do Postgres de produção** chama `postgres` (ver lição 2026-12-10-teste-local-com-nomes-de-producao).
