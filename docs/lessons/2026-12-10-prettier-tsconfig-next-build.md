# Prettier acusa o tsconfig.json dos apps Next no CI, mas passa localmente

- **Sintoma:** `pnpm format:check` falha no CI com `[warn] apps/app/tsconfig.json` (e cms, landing),
  `Code style issues found in 3 files`, logo depois de um `prettier --write .` que passou local.
- **Causa:** `next build` reescreve o `tsconfig.json` do app no formato dele (arrays um item por linha) toda vez
  que roda. Formatar e depois buildar localmente deixa a versão do Next na árvore, e é ela que vai no commit.
- **Correção:** os `apps/*/tsconfig.json` dos apps Next entraram no `.prettierignore`; o dono do formato é o Next.
- **Como evitar:** arquivo que uma ferramenta regenera (tsconfig do Next, `theme.css` do brand, `schema.gql`)
  fica fora do Prettier. Depois de formatar, rode `pnpm format:check` de novo **depois** dos builds.
- **Evidência:** corrigido · FTJ-22 · PR #4.
