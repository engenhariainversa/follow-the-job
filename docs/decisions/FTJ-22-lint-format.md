# Decisões — FTJ-22 (formatação e lint)

## 2026-12-10 — Prettier e ESLint no CI

- **`.prettierrc.json` com aspas duplas, `printWidth: 100` e `trailingComma: "all"`.** O código não tinha config
  e não estava formatado; de 100, 110 e 120 colunas, 100 deu o menor diff. A formatação do repo inteiro
  entra num PR só, o último do FTJ-22, para não conflitar com os outros blocos.
- **Markdown, YAML e o `theme.css` gerado fora do Prettier.** Os docs são quebrados à mão; os workflows têm
  scripts shell embutidos; o `theme.css` sai do `tokens.ts` e tem teste de igualdade byte a byte.
- **`@repo/eslint-config` com `next` e `nest`.** O modelo da skill usa os imports flat do
  `eslint-config-next` 16; o repo está no Next 15, então a config do Next entra pelo `FlatCompat`. O backend
  usa `typescript-eslint` recomendado. `pnpm lint` e `pnpm format:check` rodam no job de checks do CI.
