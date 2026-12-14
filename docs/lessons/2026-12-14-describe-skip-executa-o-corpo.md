# describe.skip ainda executa o corpo do describe

- **Sintoma:** `Test suite failed to run` no `pnpm test` do CI (sem `TEST_DATABASE_URL`), num spec que deveria ser
  pulado: `const run = url ? describe : describe.skip; run("...", () => { const prisma = new PrismaClient({ datasources: { db: { url } } }) ... })`.
- **Causa:** o Jest chama a função do `describe` (inclusive do `describe.skip`) para coletar os testes; só os
  `it`/hooks deixam de rodar. Código no corpo, como criar o PrismaClient com URL `undefined`, roda e quebra.
- **Correção:** criar o cliente no `beforeAll` (que é pulado), não no corpo do `describe`
  (`apps/backend/src/auth/auth.service.db.spec.ts`).
- **Como evitar:** em spec condicional, nada com efeito no corpo do `describe`; rode `pnpm test` também sem as
  variáveis de banco antes do PR.
- **Evidência:** corrigido e confirmado (`pnpm test`: 8 skipped, 14 passed) · FTJ-18.
