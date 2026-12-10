# Decisões — FTJ-22

## 2026-12-10 — Base de segurança do backend (checklist `project-baseline` §12 e §6 "nunca 502/504")

Status: **pausado na análise**. O dono decidiu juntar este bloco ao FTJ-23 (usuários separados para CMS e app,
login por código de e-mail / MFA ou Google), feito depois num único PR sobre esta branch. Nada de código foi
alterado ainda; as decisões abaixo são o ponto de partida para o FTJ-23.

### Estado encontrado

- Login por senha (bcrypt) emite um JWT de 30 dias (`{ sub, email }`, sem `kind`), assinado por `JWT_SECRET`
  (gerado no deploy com `openssl rand -hex 64`, então já passa de 32 caracteres).
- Os apps Next guardam esse JWT no cookie `ftj_app_token` / `ftj_cms_token` (httpOnly, 30 dias) e chamam a API
  só pelo servidor (`API_INTERNAL_URL`).
- Rate limit próprio (`auth/rate-limiter.ts`): 10 logins por IP a cada 15 min. O IP vem de `x-client-ip`, que
  o nginx do host da API sempre sobrescreve com `CF-Connecting-IP` e que os apps Next preenchem a partir de
  `x-real-ip` (também posto pelo nginx). A porta 4110 não é publicada em produção.
- Erros: `HttpException` do Nest com frase em português, convertida em código por status em
  `common/format-error.ts`. A frase chega à tela (`e.message` nas server actions).
- Sem env validado, sem refresh token, sem smoke de DI ou de schema, sem auditoria.

### Decisões

- **Sessões atuais não caem.** O access token novo leva `kind: 'session'` e vale 15 min; o guard continua
  aceitando JWT sem `kind` (os de 30 dias já emitidos) até o `exp` deles. Nada emite token sem `kind` depois do
  deploy, então a aceitação legada se encerra sozinha em até 30 dias (remover o ramo depois disso). Sem troca
  "JWT legado → refresh": um JWT legado roubado não deve virar uma família que se renova para sempre.
- **Cookie legado lido como access token.** No Next, sem `<prefixo>_access`, o `ftj_*_token` antigo vale como
  access até vencer; login e logout o apagam. Quando vence, a pessoa entra de novo (expiração natural, não logout
  forçado).
- **Refresh opaco com família**, como na skill `nestjs-api-baseline`: 32 bytes base64url, só o sha256 no banco
  (tabela nova `refresh_tokens`, migration aditiva), rotação por `updateMany` com `revokedAt: null` e
  `count === 1`, reuso (ou corrida) revoga a família e grava auditoria. Logout revoga a família.
- **`login` mantém o campo `token`** (= access token, marcado `deprecated`) e ganha `accessToken` e
  `refreshToken`, para não quebrar cliente que lê `token`. Atenção: integração que faz login e guarda o token por
  dias passa a ter 15 min; integrações do backlog devem usar chave de API (fora deste card).
- **Login por senha continua.** Código por e-mail (padrão da skill) é mudança de produto e precisa de SMTP: vira
  o FTJ-23.
- **Sessão no Next sem pacote novo.** Peças puras (`safeNext`, single-flight, `isAccessTokenExpiring`, nomes de
  cookie) em `@repo/api-client`; a cola com `next/headers` em `apps/*/lib/session.ts`; rotação só na rota
  `app/api/session/refresh/route.ts` (Location relativo) e em server action; `middleware.ts` só manda para a rota
  de refresh quando o access falta ou está vencendo e repassa o caminho para o `?next=`. Os nomes
  `authedGql`/`getToken` ficam, para não mexer nas páginas.
- **`?next=` sem mexer na tela de login.** A action de login lê o campo `next` do formulário e, na falta dele,
  o `next` do `Referer`; os dois passam por `safeNext`.
- **IP real.** Com `INTERNAL_PROXY_SECRET` definido (≥ 16 chars, o mesmo no backend e nos apps Next), a API só
  aceita `x-client-ip` acompanhado do segredo (`timingSafeEqual`); sem ele, usa `req.ip` (`trust proxy` = 1, o
  nginx). Sem a variável, mantém o comportamento atual (confiar em `x-client-ip`, seguro porque o nginx a
  sobrescreve e a porta da API não é publicada), com aviso no boot em produção. Assim o compose atual sobe sem
  mudança.
- **Rate limit próprio, reforçado** (sem `@nestjs/throttler`): login por IP e por e-mail, refresh por IP, e um
  balde geral por IP (anônimo) e por usuário (logado) com teto folgado, porque o SSR da landing chega de um IP só.
  Erro `RATE_LIMITED` com `retryInSeconds`.
- **Permissões: dono único.** Todo usuário autenticado tem papel `owner` (sem coluna nova). Matriz única
  `PERMISSIONS`, `@Can()` (que já inclui o guard de auth, para a ordem dos guards não importar) em toda mutation,
  teste estático que reprova mutation sem `@Can` fora de `OPEN` (`login`, `refreshSession`, `logout`) e query sem
  guard fora de uma lista pública (`health`, conteúdo publicado da landing). O FTJ-23 troca os papéis.
- **Catálogo de erros em `@repo/types`** (backend e apps já dependem dele): `ERROR_CODES`, status por código
  (teste proíbe 502/504) e mensagens pt-BR com teste de cobertura. Códigos do projeto além dos da skill:
  `INVALID_CREDENTIALS` (senha errada, distinto de `UNAUTHENTICATED`, que derruba a sessão no front),
  `REQUIRED_FIELD`/`INVALID_DATE`/`INVALID_URL`/`INVALID_CONTENT` com `field`/`path` em `extensions`, no lugar
  das frases de hoje. `formatError` manda o inesperado como `UNKNOWN` sem mensagem e erro de conexão do Prisma
  como `SERVICE_UNAVAILABLE` (503). `/health` com banco fora responde 503, nunca 500/502.
- **`X-Request-Id`** validado (`^[A-Za-z0-9._-]{1,64}$`, senão UUID) em toda rota, e no log do erro inesperado.
- **Env por zod** em `src/config/env.ts`, com default seguro em dev e exigência em produção (`JWT_SECRET` ≥ 32).
- **Testes de base**: `app.module.spec.ts` (DI sem banco, módulo órfão), `schema.spec.ts` (schema sem banco) e
  guarda `_test` para qualquer e2e.
- **Auditoria (P2)**: tabela `audit_logs` aditiva, ações de um catálogo (`LOGIN_SUCCEEDED`, `LOGIN_FAILED`,
  `REFRESH_TOKEN_REUSED`, `LOGOUT`, exclusões e publicação da landing), metadata por `sanitizeMetadata`.
- **N/A neste projeto hoje**: chaves de API, segredos de terceiros cifrados, e-mail/SMTP, upload, códigos e links
  de uso único (não há fluxo de e-mail). Entram quando a feature existir (FTJ-23 traz o código por e-mail).
