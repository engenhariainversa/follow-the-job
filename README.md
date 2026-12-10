# Follow the Job

Painel para acompanhar candidaturas a vagas: para cada uma, empresa e vaga, data, o que foi respondido, qual
currículo foi enviado, por qual canal (formulário, e-mail, LinkedIn…), a origem do contato (**ativo**: eu
procurei a vaga; **passivo**: recrutador ou LinkedIn vieram até mim), os follow-ups e se/quando houve resposta.

| Parte | O que é | Produção |
| --- | --- | --- |
| `apps/app` | Painel: indicadores, lista com filtros, cadastro, follow-ups | https://follow-the-job-app.soupedrogoiano.dev |
| `apps/cms` | CMS: conteúdo da landing (rascunho/publicar) e catálogo de currículos | https://follow-the-job-cms.soupedrogoiano.dev |
| `apps/landing` | Landing pública, conteúdo vindo do CMS | https://follow-the-job-landing.soupedrogoiano.dev |
| `apps/backend` | API GraphQL (NestJS + Prisma + Postgres) | https://follow-the-job.soupedrogoiano.dev/graphql |

## Arquitetura

```
navegador ─► Cloudflare (TLS) ─► túnel "jarvis" ─► proxy-nginx:80 ─► follow-the-job-{app,cms,landing,backend}
                                                                       │
app / cms / landing (Next.js, só server side) ──── API_INTERNAL_URL ──►  backend:4110 ──► db (Postgres)
```

- Monorepo pnpm + Turborepo (skill `deploy-kit:monorepo-setup`): `apps/*` e `packages/*`.
- `packages/database` (`@repo/database`): schema Prisma, migrations e seed. Compilado (`dist/`).
- `packages/types` (`@repo/types`): enums com rótulos pt-BR, regra de follow-up e schema zod da landing. Compilado.
- `packages/api-client` (`@repo/api-client`): cliente GraphQL mínimo usado **só no servidor** dos apps Next.
- O navegador nunca fala com a API: login guarda o JWT num cookie httpOnly do próprio app e as páginas e
  server actions chamam o backend pela rede interna do compose. Nenhuma `NEXT_PUBLIC_*`.
- Usuário único (o dono), criado pelo seed a partir de `ADMIN_EMAIL`/`ADMIN_PASSWORD`.

## Desenvolvimento

Pré-requisito: Docker. Detalhes em [CLAUDE.md](CLAUDE.md).

```bash
docker compose -f docker-compose.dev.yml up --build
# app http://localhost:4111 · cms :4112 · landing :4113 · API :4110/graphql
# login: dev@follow-the-job.local / dev12345
```

Testes e tipos (no host, com pnpm 10):

```bash
pnpm install
pnpm --filter @repo/database build && pnpm --filter @repo/types build
pnpm typecheck && pnpm test
```

## Deploy

Push na `main` → `.github/workflows/deploy.yml` no runner self-hosted do jarvis (`jarvis-follow-the-job`):
gera o `.env` no servidor na primeira vez (`/mnt/hd2tb/follow-the-job/.env`, nunca no GitHub), builda,
sobe com `--wait`, instala `deploy/nginx/follow-the-job.conf` no proxy, confere drift do schema e faz
health check e smoke test pelo proxy. PRs rodam só o `ci.yml`, em runner do GitHub.

Hostnames no túnel e DNS: `deploy/cloudflare-hostnames.sh` (uma vez).

## Documentos

- [docs/plan.md](docs/plan.md): escopo do MVP e backlog.
- [docs/decisions/](docs/decisions/): decisões e o motivo de cada uma, um arquivo por card.
- [docs/lessons/](docs/lessons/README.md): erros não óbvios e como foram resolvidos.
