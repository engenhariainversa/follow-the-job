# Landing estática ganha 82 kB de JavaScript só por usar o `Button` do `@repo/ui`

**Sintoma:** `next build` da landing (página só de servidor) passou de ~0 para `82.1 kB` em "Size" da rota `/`
depois de trocar o `<a>` por `<Button asChild>`. O `page_client-reference-manifest.js` listava todos os
pacotes `@radix-ui/react-*` (toast, slider, one-time-password-field...), nenhum usado.

**Causa:** os componentes do shadcn (estilo novo) importam do barril `radix-ui`
(`import { Slot } from "radix-ui"`). Cada módulo reexportado tem `"use client"`, e o Next não otimiza esse
barril por padrão (`radix-ui` não está na lista de `optimizePackageImports`): todas as referências de cliente
entram no bundle da página.

**Correção:** em `packages/ui/src/components/*.tsx`, importar do pacote de cada primitivo
(`import * as Slot from "@radix-ui/react-slot"`, `import * as SelectPrimitive from "@radix-ui/react-select"`) e
declarar esses pacotes no `package.json` do `@repo/ui` no lugar de `radix-ui`. Rota `/` voltou a `130 B`.
Componente novo trazido pelo CLI do shadcn: refazer o import antes do commit (docs/brand.md, seção 7).
Alternativa equivalente: `experimental.optimizePackageImports: ["radix-ui"]` no `next.config.ts` de cada app.

**Evidência:** corrigido · card FTJ-22
