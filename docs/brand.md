# Marca Follow the Job

Os tokens vivem em `packages/brand/src/tokens.ts` (fonte única). `packages/brand/src/theme.css` é gerado
(`pnpm --filter @repo/brand gen:css`) e o teste do pacote reprova se estiver desatualizado. Componentes em
`packages/ui` (shadcn/ui tematizado). Catálogo: `/dev/components` no app do painel (fora de produção).

## 1. Conceito

Um caderno de candidaturas para uma pessoa só: registrar rápido, achar depois, saber quando cobrar resposta.
Três palavras: **direto, calmo, legível**.

- **Direto**: um botão primário por tela, na topbar; o resto é `outline` ou `ghost`.
- **Calmo**: superfícies neutras, sem sombra, sem gradiente; cor só onde há ação ou estado.
- **Legível**: tabela e formulário em 100% da largura; números com `tabular-nums`.

## 2. Logo

Por enquanto o símbolo é o ícone `BriefcaseBusiness` (lucide, traço 1,75) em `primary-ink`, ao lado do nome
"Follow the Job" em Bricolage Grotesque: `@repo/ui/components/logo`. Sem arquivo SVG próprio nem ícones de loja
ainda (não há app mobile).

## 3. Cores

| Token | Claro | Escuro | Para quê |
|---|---|---|---|
| `bg` | `#F6F7F9` | `#0D1014` | fundo da página |
| `surface` | `#FFFFFF` | `#151A20` | cards, painéis, inputs, sidebar |
| `surface-raised` | `#FFFFFF` | `#1C232B` | menus, modais, popovers |
| `subtle` | `#EEF0F3` | `#222A33` | hover de item, item ativo da sidebar, trilho de barra |
| `border` / `border-strong` | `#E1E4E8` / `#878F99` | `#29313B` / `#66717D` | filete / borda de input e botão secundário (3:1) |
| `text` / `text-muted` | `#101418` / `#58626D` | `#EEF1F4` / `#9BA6B2` | texto / texto secundário |
| `primary` / `on-primary` | `#1D4ED8` / `#FFFFFF` | `#7EA2FF` / `#0D1014` | botão primário (o azul que o produto já usava) |
| `primary-ink` / `primary-soft` | `#1D4ED8` / `#E7EEFE` | `#9AB6FF` / `#1A2540` | link, ícone da marca, barra de gráfico / status "em andamento" |
| `success` / `success-soft` | `#17703F` / `#E1F4E8` | `#3ECF8E` / `#10291D` | proposta, contratado, contato recebido, "salvo" |
| `warning` / `warning-soft` | `#8A5A00` / `#FFF1D6` | `#FFB020` / `#2E2210` | pede follow-up, sessão expirada |
| `danger` / `danger-soft` | `#C62828` / `#FDE4E4` | `#FF6B6B` / `#361518` | erro e exclusão, e nada mais |
| `info` / `info-soft` | `#0B6E80` / `#DDF4F8` | `#46D2EE` / `#0E2A33` | candidatado, aviso neutro |

### Regras de cor

1. Tela usa token semântico, nunca paleta crua. O teste `packages/ui/src/no-loose-colors.test.ts` reprova
   hex/rgb/oklch e `bg-blue-500`/`bg-white` em `apps/` e `packages/` (menos o brand).
2. **Destaque só em ação**: botão primário, link, item ativo, foco.
3. **Vermelho só para erro e destruição.** "Recusado" é um desfecho, não um erro: fica neutro, com ícone.
4. **Um primário por tela**, na topbar.
5. **Estado = cor + ícone + texto** (status da candidatura, avisos, "Enviei/Recebi").
6. Gráfico (barras do painel): série em `primary-ink`, trilho em `subtle`, rótulo em `text-muted`.
7. Painel e CMS: claro, escuro ou sistema (menu de perfil, cookie `ftj_theme`). Landing: segue o sistema.

### Contraste conferido (WCAG AA)

Saída de `pnpm --filter @repo/brand contrast` (o mesmo cálculo roda no teste do pacote). Texto ≥ 4,5:1,
não-texto (borda de input, anel de foco) ≥ 3:1, nos dois temas.

| Uso | Tema | Cores | Contraste | AA |
|---|---|---|---|---|
| Texto sobre fundo | claro | `#101418` sobre `#F6F7F9` | 17.3:1 | ok (mín. 4.5) |
| Texto sobre superfície | claro | `#101418` sobre `#FFFFFF` | 18.5:1 | ok (mín. 4.5) |
| Texto sobre superfície elevada | claro | `#101418` sobre `#FFFFFF` | 18.5:1 | ok (mín. 4.5) |
| Texto secundário sobre fundo | claro | `#58626D` sobre `#F6F7F9` | 5.8:1 | ok (mín. 4.5) |
| Texto secundário sobre superfície | claro | `#58626D` sobre `#FFFFFF` | 6.2:1 | ok (mín. 4.5) |
| Texto secundário sobre subtle | claro | `#58626D` sobre `#EEF0F3` | 5.4:1 | ok (mín. 4.5) |
| Texto do botão primário | claro | `#FFFFFF` sobre `#1D4ED8` | 6.7:1 | ok (mín. 4.5) |
| Texto do botão primário (hover) | claro | `#FFFFFF` sobre `#1E40AF` | 8.7:1 | ok (mín. 4.5) |
| Link sobre fundo | claro | `#1D4ED8` sobre `#F6F7F9` | 6.3:1 | ok (mín. 4.5) |
| Link sobre superfície | claro | `#1D4ED8` sobre `#FFFFFF` | 6.7:1 | ok (mín. 4.5) |
| Texto da marca sobre primary-soft | claro | `#1D4ED8` sobre `#E7EEFE` | 5.8:1 | ok (mín. 4.5) |
| Sucesso sobre superfície | claro | `#17703F` sobre `#FFFFFF` | 6.1:1 | ok (mín. 4.5) |
| Sucesso sobre success-soft | claro | `#17703F` sobre `#E1F4E8` | 5.3:1 | ok (mín. 4.5) |
| Alerta sobre superfície | claro | `#8A5A00` sobre `#FFFFFF` | 5.9:1 | ok (mín. 4.5) |
| Alerta sobre warning-soft | claro | `#8A5A00` sobre `#FFF1D6` | 5.3:1 | ok (mín. 4.5) |
| Erro sobre superfície | claro | `#C62828` sobre `#FFFFFF` | 5.6:1 | ok (mín. 4.5) |
| Erro sobre danger-soft | claro | `#C62828` sobre `#FDE4E4` | 4.7:1 | ok (mín. 4.5) |
| Texto do botão destrutivo | claro | `#FFFFFF` sobre `#C62828` | 5.6:1 | ok (mín. 4.5) |
| Info sobre superfície | claro | `#0B6E80` sobre `#FFFFFF` | 5.9:1 | ok (mín. 4.5) |
| Info sobre info-soft | claro | `#0B6E80` sobre `#DDF4F8` | 5.2:1 | ok (mín. 4.5) |
| Borda de input sobre superfície (não-texto) | claro | `#878F99` sobre `#FFFFFF` | 3.3:1 | ok (mín. 3) |
| Anel de foco sobre fundo (não-texto) | claro | `#1D4ED8` sobre `#F6F7F9` | 6.3:1 | ok (mín. 3) |
| Anel de foco sobre superfície (não-texto) | claro | `#1D4ED8` sobre `#FFFFFF` | 6.7:1 | ok (mín. 3) |
| Texto sobre fundo | escuro | `#EEF1F4` sobre `#0D1014` | 16.8:1 | ok (mín. 4.5) |
| Texto sobre superfície | escuro | `#EEF1F4` sobre `#151A20` | 15.4:1 | ok (mín. 4.5) |
| Texto sobre superfície elevada | escuro | `#EEF1F4` sobre `#1C232B` | 14.0:1 | ok (mín. 4.5) |
| Texto secundário sobre fundo | escuro | `#9BA6B2` sobre `#0D1014` | 7.7:1 | ok (mín. 4.5) |
| Texto secundário sobre superfície | escuro | `#9BA6B2` sobre `#151A20` | 7.1:1 | ok (mín. 4.5) |
| Texto secundário sobre subtle | escuro | `#9BA6B2` sobre `#222A33` | 5.9:1 | ok (mín. 4.5) |
| Texto do botão primário | escuro | `#0D1014` sobre `#7EA2FF` | 7.7:1 | ok (mín. 4.5) |
| Texto do botão primário (hover) | escuro | `#0D1014` sobre `#9AB6FF` | 9.5:1 | ok (mín. 4.5) |
| Link sobre fundo | escuro | `#9AB6FF` sobre `#0D1014` | 9.5:1 | ok (mín. 4.5) |
| Link sobre superfície | escuro | `#9AB6FF` sobre `#151A20` | 8.8:1 | ok (mín. 4.5) |
| Texto da marca sobre primary-soft | escuro | `#9AB6FF` sobre `#1A2540` | 7.6:1 | ok (mín. 4.5) |
| Sucesso sobre superfície | escuro | `#3ECF8E` sobre `#151A20` | 8.8:1 | ok (mín. 4.5) |
| Sucesso sobre success-soft | escuro | `#3ECF8E` sobre `#10291D` | 7.8:1 | ok (mín. 4.5) |
| Alerta sobre superfície | escuro | `#FFB020` sobre `#151A20` | 9.6:1 | ok (mín. 4.5) |
| Alerta sobre warning-soft | escuro | `#FFB020` sobre `#2E2210` | 8.5:1 | ok (mín. 4.5) |
| Erro sobre superfície | escuro | `#FF6B6B` sobre `#151A20` | 6.3:1 | ok (mín. 4.5) |
| Erro sobre danger-soft | escuro | `#FF6B6B` sobre `#361518` | 5.9:1 | ok (mín. 4.5) |
| Texto do botão destrutivo | escuro | `#0D1014` sobre `#FF6B6B` | 6.9:1 | ok (mín. 4.5) |
| Info sobre superfície | escuro | `#46D2EE` sobre `#151A20` | 9.8:1 | ok (mín. 4.5) |
| Info sobre info-soft | escuro | `#46D2EE` sobre `#0E2A33` | 8.4:1 | ok (mín. 4.5) |
| Borda de input sobre superfície (não-texto) | escuro | `#66717D` sobre `#151A20` | 3.5:1 | ok (mín. 3) |
| Anel de foco sobre fundo (não-texto) | escuro | `#7EA2FF` sobre `#0D1014` | 7.7:1 | ok (mín. 3) |
| Anel de foco sobre superfície (não-texto) | escuro | `#7EA2FF` sobre `#151A20` | 7.1:1 | ok (mín. 3) |

## 4. Tipografia

| Papel | Fonte | Pesos | Onde |
|---|---|---|---|
| Título | Bricolage Grotesque (OFL) | 500-700 | `h1`-`h3`, legendas de seção, números grandes |
| Texto | Public Sans (OFL) | 400-700 | todo o resto |
| Mono | pilha do sistema | 400 | códigos, IDs |

- `next/font/local` em `@repo/ui/fonts`, woff2 no repo (`packages/ui/assets/fonts/`, subconjunto latino,
  eixo de peso variável, licenças OFL ao lado). Nunca `next/font/google`: baixa no build e quebra o build em Docker.
- Números em tabela e KPI: `tabular-nums`.

## 5. Forma

Raios `sm` 4 (status), `md` 6 (input, botão), `lg` 8 (painel), `xl` 12. **Sem sombra**: profundidade por borda
fina (`border`) e `surface-raised`. Exceção registrada: menus suspensos (dropdown e select) mantêm `shadow-md`,
porque só a borda não os separa do formulário embaixo. Status com `rounded-sm`, nunca pílula. Ícones lucide,
`currentColor`. `prefers-reduced-motion` zera animação (`packages/ui/src/styles.css`).

## 6. Tom de voz

Trate por "você". Botão = verbo + objeto ("Registrar candidatura", "Registrar contato", "Salvar rascunho").
Título de tela = substantivo ("Candidaturas", "Currículos"). Vazio diz o que fazer ("Registrar uma"). Erro diz
como consertar, em uma linha. Sem emoji na interface.

## 7. No código

- `globals.css` de cada app: `tailwindcss` → `@repo/brand/theme.css` → `@repo/ui/styles.css` →
  `@source '../../../packages/ui/src'`. Nenhuma cor no app.
- Classes: `bg-background text-foreground`, `bg-card`, `bg-primary text-primary-foreground`, `text-primary-ink`,
  `text-muted-foreground`, `bg-muted`, `border-border`, `border-input`, `text-danger bg-danger-soft`,
  `text-success bg-success-soft`, `text-warning bg-warning-soft`, `text-info bg-info-soft`.
- Componentes: `@repo/ui/components/<nome>`. Além dos do shadcn: `form-select` (Select num form comum, valor em
  input hidden), `confirm-button` (AlertDialog no lugar do confirm nativo), `notice` (aviso em linha),
  `panel` (bloco com `<h2>`), `logo`.
- Componente novo do shadcn: `cd packages/ui && pnpm dlx shadcn@latest add <nome>`, depois o porte: import do
  `cn` de `@repo/ui/lib/utils` (o CLI escreve `from "cn"`), **import do pacote `@radix-ui/react-<nome>` e não do
  barril `radix-ui`** (ver docs/lessons/2026-12-10-radix-ui-barril-infla-bundle.md), sem `dark:`, sem sombra,
  sem cor solta, sem `next-themes`; e remova `cn`/`next-themes` que o CLI acrescenta ao `package.json`.
- Shell dos painéis: `@repo/ui/shell` (`AppShell`, `PageBar`, `PageActions`); toda página do grupo de rotas
  logado começa com `<PageBar crumbs>` e o teste `apps/*/test/page-bar.test.ts` reprova `<h1>` solto.
