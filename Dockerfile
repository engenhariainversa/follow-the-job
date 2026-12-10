# ============================================================
# Base — Node 22 + pnpm (openssl: o Prisma exige no alpine)
# ============================================================
FROM node:22-alpine AS base
RUN apk add --no-cache openssl
RUN corepack enable && corepack prepare pnpm@10.33.0 --activate
WORKDIR /app

# ============================================================
# Dependencies — só manifests + packages/, para a camada de install
# invalidar apenas quando dependências mudam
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
# ============================================================
FROM packages-build AS backend-build
RUN pnpm --filter backend build

FROM base AS backend
ENV NODE_ENV=production PORT=4110
COPY --from=packages-build /app/node_modules ./node_modules
COPY --from=packages-build /app/packages ./packages
COPY --from=packages-build /app/apps/backend/node_modules ./apps/backend/node_modules
COPY --from=backend-build /app/apps/backend/dist ./apps/backend/dist
COPY apps/backend/package.json ./apps/backend/package.json
COPY package.json pnpm-workspace.yaml ./
EXPOSE 4110
CMD ["sh", "-c", "pnpm --filter @repo/database db:migrate:deploy && pnpm --filter @repo/database db:seed && node apps/backend/dist/main.js"]

# ============================================================
# Apps Next. Nenhuma NEXT_PUBLIC_*: os apps só falam com a API pelo servidor
# (API_INTERNAL_URL em runtime), então a mesma imagem serve qualquer domínio.
# ============================================================
FROM packages-build AS next-build-base
ENV NEXT_TELEMETRY_DISABLED=1

# ---- App / painel (4111)
FROM next-build-base AS app-build
RUN pnpm --filter app build

FROM base AS app
ENV NEXT_TELEMETRY_DISABLED=1 NODE_ENV=production PORT=4111
COPY --from=app-build /app/apps/app/.next ./apps/app/.next
COPY --from=app-build /app/apps/app/public ./apps/app/public
COPY --from=app-build /app/apps/app/package.json ./apps/app/package.json
COPY --from=app-build /app/apps/app/next.config.* ./apps/app/
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/app/node_modules ./apps/app/node_modules
COPY --from=packages-build /app/packages ./packages
COPY package.json pnpm-workspace.yaml ./
EXPOSE 4111
WORKDIR /app/apps/app
CMD ["npx", "next", "start", "--port", "4111"]

# ---- CMS (4112)
FROM next-build-base AS cms-build
RUN pnpm --filter cms build

FROM base AS cms
ENV NEXT_TELEMETRY_DISABLED=1 NODE_ENV=production PORT=4112
COPY --from=cms-build /app/apps/cms/.next ./apps/cms/.next
COPY --from=cms-build /app/apps/cms/public ./apps/cms/public
COPY --from=cms-build /app/apps/cms/package.json ./apps/cms/package.json
COPY --from=cms-build /app/apps/cms/next.config.* ./apps/cms/
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/cms/node_modules ./apps/cms/node_modules
COPY --from=packages-build /app/packages ./packages
COPY package.json pnpm-workspace.yaml ./
EXPOSE 4112
WORKDIR /app/apps/cms
CMD ["npx", "next", "start", "--port", "4112"]

# ---- Landing (4113)
FROM next-build-base AS landing-build
RUN pnpm --filter landing build

FROM base AS landing
ENV NEXT_TELEMETRY_DISABLED=1 NODE_ENV=production PORT=4113
COPY --from=landing-build /app/apps/landing/.next ./apps/landing/.next
COPY --from=landing-build /app/apps/landing/public ./apps/landing/public
COPY --from=landing-build /app/apps/landing/package.json ./apps/landing/package.json
COPY --from=landing-build /app/apps/landing/next.config.* ./apps/landing/
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/landing/node_modules ./apps/landing/node_modules
COPY --from=packages-build /app/packages ./packages
COPY package.json pnpm-workspace.yaml ./
EXPOSE 4113
WORKDIR /app/apps/landing
CMD ["npx", "next", "start", "--port", "4113"]
