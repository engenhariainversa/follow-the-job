# Decisões — FTJ-22

## 2026-12-10 — Design system, shell dos painéis e SEO da landing (project-baseline §3, §4, §14)

- **Tokens em `packages/brand` como fonte única, pacote só de código-fonte.** `tokens.ts` gera `theme.css`
  (versionado; o teste compara byte a byte) e alimenta o teste de contraste AA. Sem `tsup`/`dist` e sem o preset
  do NativeWind da skill: não há app mobile, e os apps Next consomem o pacote por `transpilePackages`, então o
  Dockerfile e a CI não ganham passo de build. Volta a ter build quando existir um consumidor fora do Next.
- **Paleta: o azul que o produto já usava, sobre neutros frios.** `primary` `#1D4ED8` (o antigo `brand-600`)
  no claro; no escuro os valores da skill. Todos os pares AA passam (`docs/brand.md`).
- **Fontes locais Public Sans (texto) e Bricolage Grotesque (títulos), OFL.** woff2 latino de peso variável,
  tirados dos pacotes `@fontsource-variable/*`, em `packages/ui/assets/fonts/` com as licenças. Fogem do trio
  Inter/Geist/Roboto e não dependem de rede no build.
- **`packages/ui` com shadcn/ui portado** (sem `dark:`, sem sombra, sem cor solta, sem `next-themes`). Exceção
  de sombra: dropdown e select mantêm `shadow-md`. Primitivos importados de `@radix-ui/react-*`, não do barril
  `radix-ui` (82 kB de JS na landing; lição 2026-12-10-radix-ui-barril-infla-bundle).
- **Select nativo vira `FormSelect`; confirm nativo vira `ConfirmButton` (AlertDialog).** O `FormSelect`
  grava o valor num `<input type="hidden" name>`: as server actions e o filtro por GET recebem exatamente o que
  recebiam (inclusive `""` na opção vazia, que o Radix não aceita como item) e `form.reset()` volta ao padrão.
  O `ConfirmButton` envia o form com `requestSubmit()` depois de confirmado.
- **`<input type="date">` continua nativo.** A skill prefere DatePicker; aqui a data é digitada mais do que
  escolhida, o campo já segue o tema (`color-scheme`) e trocar exigiria Calendar + Popover + input hidden para
  três campos. O item P1 do checklist cobre select e confirm. Fica para quando houver outro motivo.
- **Um shell para app e CMS (`@repo/ui/shell`), o da skill `spa-app-shell`.** Sidebar recolhível em ícones com
  cookie `sidebar_state` lido no layout (1 ano), Ctrl/Cmd+B, Sheet abaixo de `lg` (1024), topbar h-14 com
  breadcrumb e ações, conteúdo sem `max-w`, perfil no rodapé com tema e sair. Sem seletor de idioma e sem link
  de versão mobile (site de um idioma, sem m.). Nav como dado em `app/(panel)/nav.ts` e `app/(admin)/nav.ts`;
  links para o outro app do produto entram como item `external`.
- **Ações de página na topbar.** "Nova candidatura" (antes no cabeçalho de todas as telas) fica no painel e na
  lista; "Editar"/"Excluir" no detalhe; o submit do formulário de candidatura e "Publicar"/"Salvar rascunho" do
  CMS por `form=`. "Publicar" continua o primeiro botão do form, então Enter publica como antes. Formulários
  secundários (follow-up, currículo) mantêm o botão no lugar.
- **Título da tela = último crumb (`<h1>` na topbar).** No detalhe, o `<h1>` é a empresa e a vaga vem logo abaixo,
  com o status. Testes `apps/app/test/page-bar.test.ts` e `apps/cms/test/page-bar.test.ts` (`auditPageBars`).
- **Usuário do rodapé pela query `me`.** O CMS ganhou `Q_ME` (o backend já tinha). Falha da query mostra
  "Conta" no lugar do nome; o redirect de sessão expirada continua valendo (`unstable_rethrow`). A lógica de
  sessão e das actions de login/logout não mudou (é do card de segurança).
- **Tema por cookie `ftj_theme` lido no layout raiz** (app e CMS; HttpOnly, 1 ano, server action
  `setThemeAction`), aplicado na hora no cliente. A landing não lê cookie: segue o sistema.
- **Landing: um idioma, uma página.** `app/robots.ts` (crawlers de busca e de IA nomeados, `disallow /api/` em
  todo grupo), `app/sitemap.ts` com `lastmod` de `PAGES.home.updated` (nunca a data do build), canonical
  absoluto e JSON-LD num `@graph` (Organization + WebSite + WebPage) validado em teste. `LANDING_PUBLIC_URL`
  define o domínio; sem ela, o de produção. hreflang e paridade de catálogos: N/A (site só em pt-BR).
  Analytics e consentimento: N/A (a landing não mede nada nem grava cookie).
- **`lastmod` do conteúdo do CMS fica para depois.** A data de publicação da landing (`publishedAt`) só existe na
  query autenticada `landingContent`; `lastModified(page, contentUpdatedAt)` já aceita a data e usa a mais
  recente. Falta o backend expor `publishedAt` na leitura pública (card do backend).
- **Landing com a API fora: última resposta boa.** `withLastGood` (skill `nextjs-seo-i18n`) em volta da leitura
  publicada; conteúdo inválido lança dentro dele e não substitui a última resposta boa; sem nenhuma, o padrão.
  Substitui o `try/catch` que caía sempre no padrão.
- **Catálogo `/dev/components` só no app do painel**, `notFound()` em produção; `?theme=dark` e `?role=painel`.
  O CMS usa os mesmos componentes do `@repo/ui`, um catálogo basta.
- **Ficaram de fora:** teste do HTML pré-renderizado (a landing é `force-dynamic`, não gera `.html` no build),
  `llms.txt`, imagem OG gerada, `htmlLimitedBots` (é no `next.config.ts`, que este card não altera), alvo de
  toque de 44 px nos botões no celular.
