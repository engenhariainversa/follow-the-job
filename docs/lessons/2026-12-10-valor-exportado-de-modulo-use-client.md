# `TypeError: Cannot read properties of undefined (reading 'system')` no layout do painel

**Sintoma:** toda página logada respondia 500 em `next start`; no log do servidor,
`TypeError: Cannot read properties of undefined (reading 'system')` dentro de um `Array.map` em
`.next/server/chunks/*.js`. Typecheck e build passavam.

**Causa:** o `AppShell` (componente de servidor) fazia `{ ...defaultShellLabels, ...labels }` com
`defaultShellLabels` importado de `app-sidebar.tsx`, um módulo `"use client"`. Do lado do servidor, todo export
de um módulo de cliente é uma *referência de cliente*, não o valor: o spread virava um objeto sem
`themes`, e `labels.themes[t]` quebrava ao renderizar o menu de tema.

**Correção:** valores (objetos, constantes, funções puras) usados por componentes de servidor moram em módulos
sem `"use client"`. Aqui: `packages/ui/src/shell/labels.ts`, importado pelo `app-shell.tsx` e pelo
`app-sidebar.tsx`. Um módulo `"use client"` só exporta componentes (e tipos).

**Evidência:** corrigido · card FTJ-22
