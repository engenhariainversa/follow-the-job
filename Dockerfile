# syntax=docker/dockerfile:1
# Um Dockerfile, um target por app: docker build --target <app> .
# O docker-compose.yml escolhe o target de cada serviço.

# ============================================================
# Base — Node 22 + pnpm (openssl: o Prisma exige no alpine)
# pnpm via npm -g, não corepack: o binário fica em /usr/local e roda como qualquer usuário, sem download
# em runtime (o corepack guarda o pnpm no HOME de quem buildou, e os runtimes rodam como `node`).
# ============================================================
FROM node:22-alpine AS base
RUN apk add --no-cache openssl \
  && npm install -g pnpm@10.33.0 \
  && npm cache clean --force
ENV NEXT_TELEMETRY_DISABLED=1 TURBO_TELEMETRY_DISABLED=1
WORKDIR /app

# ============================================================
# Dependencies — só manifests + packages/, para a camada de install invalidar apenas quando dependências
# mudam. TODO apps/*/package.json entra aqui (a CI confere no job dockerfile-manifests).
# ============================================================
FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY packages/ ./packages/
COPY apps/backend/package.json ./apps/backend/package.json
COPY apps/app/package.json ./apps/app/package.json
COPY apps/cms/package.json ./apps/cms/package.json
COPY apps/landing/package.json ./apps/landing/package.json
RUN pnpm install --frozen-lockfile

# ============================================================
# Source + packages compilados (@repo/database: prisma generate + tsc; @repo/types: tsc)
# ============================================================
FROM deps AS source
COPY . .

FROM source AS packages-build
RUN pnpm --filter @repo/database build && pnpm --filter @repo/types build

# ============================================================
# Backend (NestJS — porta 4110)
# Migrations e seed NÃO rodam no boot. O deploy roda, num container avulso da imagem nova e antes de
# recriar os serviços:
#   docker compose run --rm --no-deps backend sh -c "pnpm --filter @repo/database db:migrate:deploy && pnpm --filter @repo/database db:seed"
# Se falhar, a versão antiga segue no ar (.github/workflows/deploy.yml).
# ============================================================
FROM packages-build AS backend-build
RUN pnpm --filter backend build

FROM base AS backend
ENV NODE_ENV=production PORT=4110
COPY --from=backend-build /app/node_modules ./node_modules
COPY --from=backend-build /app/packages ./packages
COPY --from=backend-build /app/apps/backend/node_modules ./apps/backend/node_modules
COPY --from=backend-build /app/apps/backend/dist ./apps/backend/dist
COPY apps/backend/package.json ./apps/backend/package.json
COPY package.json pnpm-workspace.yaml ./
# Versão da imagem: o deploy passa o SHA do commit e a hora do build (no fim: não invalida o cache).
ARG GIT_SHA=dev
ARG BUILD_TIME=
ENV GIT_SHA=$GIT_SHA BUILD_TIME=$BUILD_TIME
LABEL org.opencontainers.image.revision=$GIT_SHA org.opencontainers.image.created=$BUILD_TIME
USER node
EXPOSE 4110
CMD ["node", "apps/backend/dist/main.js"]

# ============================================================
# Apps Next. Nenhuma NEXT_PUBLIC_*: os apps só falam com a API pelo servidor (API_INTERNAL_URL em runtime),
# então a mesma imagem serve qualquer domínio.
# NODE_ENV=production explícito: herdar `development` quebra o pré-render do /404.
# Runtime = .next/standalone (next.config: output 'standalone' + outputFileTracingRoot na raiz). O standalone
# não leva public/ nem .next/static: os dois são copiados à mão (public/ tem um .gitkeep versionado).
# ============================================================
FROM packages-build AS next-build-base
ENV NODE_ENV=production

# ---- App / painel (4111)
FROM next-build-base AS app-build
RUN pnpm --filter app build

FROM node:22-alpine AS app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=4111
WORKDIR /app
COPY --from=app-build --chown=node:node /app/apps/app/.next/standalone ./
COPY --from=app-build --chown=node:node /app/apps/app/.next/static ./apps/app/.next/static
COPY --from=app-build --chown=node:node /app/apps/app/public ./apps/app/public
ARG GIT_SHA=dev
ARG BUILD_TIME=
ENV GIT_SHA=$GIT_SHA BUILD_TIME=$BUILD_TIME
LABEL org.opencontainers.image.revision=$GIT_SHA org.opencontainers.image.created=$BUILD_TIME
USER node
EXPOSE 4111
CMD ["node", "apps/app/server.js"]

# ---- CMS (4112)
FROM next-build-base AS cms-build
RUN pnpm --filter cms build

FROM node:22-alpine AS cms
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=4112
WORKDIR /app
COPY --from=cms-build --chown=node:node /app/apps/cms/.next/standalone ./
COPY --from=cms-build --chown=node:node /app/apps/cms/.next/static ./apps/cms/.next/static
COPY --from=cms-build --chown=node:node /app/apps/cms/public ./apps/cms/public
ARG GIT_SHA=dev
ARG BUILD_TIME=
ENV GIT_SHA=$GIT_SHA BUILD_TIME=$BUILD_TIME
LABEL org.opencontainers.image.revision=$GIT_SHA org.opencontainers.image.created=$BUILD_TIME
USER node
EXPOSE 4112
CMD ["node", "apps/cms/server.js"]

# ---- Landing (4113)
FROM next-build-base AS landing-build
RUN pnpm --filter landing build

FROM node:22-alpine AS landing
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=4113
WORKDIR /app
COPY --from=landing-build --chown=node:node /app/apps/landing/.next/standalone ./
COPY --from=landing-build --chown=node:node /app/apps/landing/.next/static ./apps/landing/.next/static
COPY --from=landing-build --chown=node:node /app/apps/landing/public ./apps/landing/public
ARG GIT_SHA=dev
ARG BUILD_TIME=
ENV GIT_SHA=$GIT_SHA BUILD_TIME=$BUILD_TIME
LABEL org.opencontainers.image.revision=$GIT_SHA org.opencontainers.image.created=$BUILD_TIME
USER node
EXPOSE 4113
CMD ["node", "apps/landing/server.js"]
