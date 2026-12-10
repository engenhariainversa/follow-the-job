# CLAUDE.md

Instruções para agentes neste repositório. **O repositório é público**: nada de segredo, token, senha,
e-mail pessoal ou dado de candidatura real em código, docs, commits ou PRs.

## Git

- Mensagens de commit e títulos/corpos de PR em inglês, mesmo com a conversa em português.
- Nunca adicione `pull_request`, `pull_request_target` ou `issue_comment` ao `deploy.yml`: ele roda no runner
  self-hosted do jarvis. Checagens de PR ficam no `ci.yml` (runner do GitHub).

## Antes de depurar um erro

Procure em `docs/lessons/` (`grep -ril "<trecho do erro>" docs/lessons`) e no `search_memory` do termhub.
Ao resolver um erro que não era óbvio, registre uma lição (formato em `docs/lessons/README.md`).

## Desenvolvimento local

- Antes de qualquer `docker`/`docker compose`, rode `docker info > /dev/null 2>&1`. Se o daemon estiver parado, avise e pare.
- Suba o ambiente com o compose de dev (`name: follow-the-job-dev`):

  ```bash
  docker compose -f docker-compose.dev.yml up --build
  ```

  Backend `:4110`, app `:4111`, CMS `:4112`, landing `:4113`, Postgres `:5439`. O backend roda
  `db:migrate:deploy` e `db:seed` ao subir. Login de dev: `dev@follow-the-job.local` / `dev12345`.
- `docker compose up` sem `-f` é a stack de **produção** (`name: follow-the-job`, containers `follow-the-job-*`):
  recusa subir sem o `.env` do servidor. Nunca suba nem derrube essa stack à mão; testes locais usam o compose
  de dev ou um project name `tmp-*` (ver docs/lessons/2026-12-10-teste-local-com-nomes-de-producao.md).
- Comandos por pacote sempre com `pnpm --filter <nome> <script>`.
- Nunca `prisma db push`: toda alteração de schema vira migration. Sem acesso ao banco a partir do agente,
  gere o SQL por `prisma migrate diff` (ver docs/lessons/2026-12-10-prisma-p1001-sandbox.md).
- Formulários dos apps Next usam `useFormAction` (`lib/use-form-action.ts`), não `<form action={fn}>`:
  o React 19 limpa os campos depois de todo envio, inclusive com erro.
