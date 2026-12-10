# CLAUDE.md

Instruções para agentes neste repositório. Lições em `docs/lessons/`, decisões em `docs/decisions/`.
**O repositório é público**: nada de segredo, token, senha, e-mail pessoal ou dado de candidatura real em
código, docs, commits ou PRs.

## Antes de tudo

- Antes de depurar um erro, procure em `docs/lessons/` (`grep -ril "<trecho do erro>" docs/lessons`) e no
  `search_memory` do termhub. Resolveu um erro que não era óbvio: registre uma lição, um arquivo por lição,
  formato em `docs/lessons/README.md` (Sintoma / Causa / Correção / Como evitar / Evidência).
- Decisão técnica ou de produto tomada no caminho: registre em `docs/decisions/<CARD>-<slug>.md` (formato em
  `docs/decisions/README.md`), um arquivo por card, sem numeração global.

## Processo

- Siga sozinho de spec → plano → histórias → PR → produção. Pare só por **decisão de produto nova** (algo que
  a spec não cobre e que muda o que o usuário vê ou paga) ou **bloqueio real** (credencial que só a pessoa
  tem, ação irreversível fora do combinado, mudança que mexe em dado de produção ou derruba sessões).
  Dúvida técnica: decida pelo mais simples alinhado ao repo, registre em `docs/decisions/` e siga.
- Deploy quebrado é trabalho seu: leia os logs, ache a causa, corrija, registre a lição e confira que
  produção voltou. Não reporte "o deploy falhou" e pare.
- Use o que a máquina já tem (`gh` autenticado, CLIs instalados) antes de pedir algo à pessoa. Só peça o que
  de fato não existe aqui.
- PR com CI verde: **não mescle**. A política do projeto é "pr": o Pedro autoriza cada merge (o chat do
  termhub conta). Merge na `main` dispara deploy de produção.

## Git e CI

- Mensagens de commit e títulos/corpos de PR em inglês, mesmo com a conversa em português.
- Nunca adicione `pull_request`, `pull_request_target` ou `issue_comment` ao `deploy.yml`: ele roda no runner
  self-hosted do jarvis. Checagens de PR ficam no `ci.yml`, em runner hospedado pelo GitHub (repo público: PR
  de fork nunca executa no jarvis).

## Desenvolvimento local

- Antes de qualquer `docker`/`docker compose`, rode `docker info > /dev/null 2>&1`. Daemon parado: avise e pare;
  não improvise um setup só no host.
- Suba o ambiente com o compose de dev (`name: follow-the-job-dev`):

  ```bash
  docker compose -f docker-compose.dev.yml up --build
  ```

  Backend `:4110`, app `:4111`, CMS `:4112`, landing `:4113`, Postgres `:5439`. O backend roda
  `db:migrate:deploy` e `db:seed` ao subir. Login de dev: `dev@follow-the-job.local` / `dev12345`.
- `docker compose up` sem `-f` é a stack de **produção** (`name: follow-the-job`, containers `follow-the-job-*`):
  recusa subir sem o `.env` do servidor. Nunca suba nem derrube essa stack à mão; testes locais usam o compose
  de dev ou um project name `tmp-*` (ver docs/lessons/2026-12-10-teste-local-com-nomes-de-producao.md).
- Comandos por pacote sempre com `pnpm --filter <nome> <script>`. Nunca `cd apps/x && pnpm ...` em script,
  Dockerfile ou CI.
- Variável de ambiente nova: entra no `.env.example` com comentário no mesmo PR. Se é obrigatória em produção,
  também no `docker-compose.yml` com `${VAR:?VAR is required}` e no passo que gera o `.env` no `deploy.yml`.
- O `.env` da raiz não chega sozinho a `apps/<x>` (Next e Prisma leem a pasta do próprio pacote). Rode pelo
  compose de dev ou exporte as variáveis.
- Formulários dos apps Next usam `useFormAction` (`lib/use-form-action.ts`), não `<form action={fn}>`:
  o React 19 limpa os campos depois de todo envio, inclusive com erro.

## Banco e migrations

- Nunca `prisma db push`: o script está desabilitado de propósito. Toda mudança de schema vira migration.
  Sem acesso ao banco a partir do agente, gere o SQL por `prisma migrate diff`
  (ver docs/lessons/2026-12-10-prisma-p1001-sandbox.md).
- Nunca edite nem renomeie migration que já está na `main`. A `main` ganhou migration no meio da história:
  apague a **sua** pasta e gere de novo. O CI confere migrations editadas, apagadas e fora de ordem.
- Migrations são aditivas (expand/contract): coluna nova nasce opcional ou com default; remover/renomear é
  um segundo PR depois que nenhum código usa o antigo. Em produção elas rodam num passo do deploy, antes de
  trocar os containers, e o rollback volta só as imagens: o código anterior precisa funcionar com o schema novo.

## Build e testes

- Packages consumidos via `dist/` (`@repo/database`, `@repo/types`): depois de mexer neles ou de um merge que
  os toque, `pnpm --filter <package> build` antes de testar/typecheckar quem consome.
- Mexeu num package compartilhado: rode o typecheck de **todos** os consumidores
  (`pnpm turbo run typecheck --filter=...<package>`), não só do app da história.
- Dependência importada em runtime vai em `dependencies` do pacote que importa. Só `@types/x` passa no
  typecheck e quebra a imagem (pnpm estrito). O CI sobe as imagens de produção para pegar isso.
- Testes com banco: Postgres **desta worktree**, numa porta própria, em UTC, com nome terminando em `_test`.
  Porta ocupada por outra cópia do repo = o teste cai no banco de outro agente; troque a porta.
- `turbo run test` não repassa variáveis fora de `passThroughEnv`. Falta variável só via turbo: rode
  `pnpm --filter <pacote> test` ou acrescente a variável no `turbo.json`.
- Teste intermitente: `await` em toda interação, `findBy*` depois de ação assíncrona (não `getBy*`). Não
  reduza timeouts.

## Trabalho em paralelo (vários agentes)

- A história sai da `main` atual e volta para a `main` num PR pequeno. Sem branch de épico; precisou de código
  de outra história, espere ela entrar na `main` e faça rebase, nunca copie.
- Cada agente numa worktree própria, com Postgres e portas próprias; containers de teste com project name
  `tmp-*`, removidos ao terminar.
- Escreva em arquivos do seu domínio, não em arquivos centrais: decisão em `docs/decisions/<CARD>-<slug>.md`,
  lição em `docs/lessons/AAAA-MM-DD-<slug>.md`; no backend, o módulo do domínio registra os próprios providers.
- Conflito no `pnpm-lock.yaml`: aceite o da `main` e rode `pnpm install` de novo; nunca edite o lockfile à mão.
