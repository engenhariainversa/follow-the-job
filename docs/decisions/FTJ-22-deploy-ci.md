# Decisões — FTJ-22

## 2026-12-10 — Deploy, CI e Docker no padrão do project-baseline

- **Migrations e seed saem do `CMD` do backend e viram um passo do deploy**, num container avulso da imagem
  nova (`docker compose run --rm backend sh -c "db:migrate:deploy && db:seed"`) antes de recriar os
  serviços. Se a migration falha, a versão antiga segue no ar; boot que migra transformaria uma migration
  quebrada em container reiniciando em loop. O seed continua no mesmo passo porque é idempotente (a CI roda
  o passo duas vezes para provar). No dev a migration continua no boot do backend, por conveniência.
- **Backup `pg_dump -Fc` antes da migration** em `/mnt/hd2tb/follow-the-job/backups` (fora do checkout, que o
  `actions/checkout` limpa), últimos 10. É ponto de volta para migration ruim, não backup de verdade (mesmo
  disco); backup periódico fora da máquina é outro card.
- **Rollback automático para `:previous`** quando `up --wait`, o health (de dentro dos containers e por `Host:`
  no nginx local) ou o smoke falham. A imagem `:previous` é lida do container no ar (o build já moveu a
  `:latest`). Testável por *Run workflow → force_healthcheck_failure*. Falha de build/backup/migration não
  dispara rollback (a versão antiga nunca saiu do ar); drift check também não (voltar o código não corrige o
  banco). Como o rollback não volta o banco, migrations continuam só aditivas.
- **CI continua em runner hospedado do GitHub** (`ubuntu-latest`), com base no `pr-check.yml` da skill
  `monorepo-setup`: `checks`, `migrations`, `dockerfile-manifests`, `production-images`, `actionlint` e o
  agregador `ci` (único check a exigir na proteção da main). Repositório público + runner self-hosted
  executaria código de PR de fork no jarvis. Por isso ficam **N/A** os itens do checklist de runners de CI
  separados com systemd slice/`--cgroup-parent`, Postgres de serviço em porta aleatória e store do pnpm/cache
  do turbo no disco do runner: todos supõem CI self-hosted.
- **`production-images` usa o compose de produção com um overlay** (`deploy/docker-compose.ci.yml`) que zera
  `container_name`, a rede externa `proxy` e troca as tags das imagens (`CI_IMAGE_PREFIX`). Alternativa
  descartada: dividir o compose de produção em base + overlay de produção (padrão da skill); mudaria o que
  `docker compose` sem `-f` faz, que o `CLAUDE.md` documenta como "é a produção". O overlay também é o jeito
  seguro de testar a stack de produção no jarvis sem tocar nas imagens `follow-the-job-*`.
- **Check de migrations em `scripts/check-migrations.mjs`** (o da skill, apontando para
  `packages/database`): migration da main editada/removida, nome fora do padrão do Prisma, timestamp repetido,
  redondo, no futuro ou antes da última da main. A migration inicial `20261210000000_init` tem horário
  redondo mas já está na main, e o check só julga as novas.
- **Next em `output: "standalone"`** com `outputFileTracingRoot` na raiz; o runtime copia `.next/static` e
  `public/` (cada `public/` tem `.gitkeep`). Runtimes como `USER node`; pnpm via `npm install -g` para o
  usuário `node` conseguir rodar o passo de migration. `GIT_SHA`/`BUILD_TIME` entram como build args no fim
  de cada stage de runtime (ENV + labels OCI), sem invalidar o cache das camadas anteriores.
- **Postgres em UTC** (`-c timezone=UTC`) em produção e dev; porta do dev por `POSTGRES_DEV_PORT` (padrão 5439).
  Em produção a imagem oficial já roda em UTC; o flag só deixa isso explícito (o primeiro deploy recria o
  container do banco por causa da mudança de `command`).
- **`turbo.json` sem `passThroughEnv`**: os testes atuais (jest no backend, testes de `@repo/types`) não leem
  variável de ambiente. Entra quando houver teste com banco.
- **`.env` continua gerado pelo passo inline do deploy** (já idempotente e fora do checkout); extrair para
  `deploy/ensure-env.sh` com inclusão de chaves novas fica para quando surgir variável nova obrigatória.
