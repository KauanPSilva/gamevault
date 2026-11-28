# ==========================================
# Stage 1: Base
# ==========================================
FROM node:24-bookworm-slim AS base

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        openssl \
    && rm -rf /var/lib/apt/lists/*


# ==========================================
# Stage 2: Dependencies
# ==========================================
FROM base AS dependencies

COPY package.json package-lock.json ./

RUN npm ci


# ==========================================
# Stage 3: Build
# ==========================================
FROM dependencies AS build

COPY prisma ./prisma
COPY prisma.config.ts ./
COPY tsconfig.json ./
COPY src ./src
COPY scripts ./scripts

# Placeholder used exclusively during Prisma generation.
# No database connection is required at build time.
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" \
    npm run db:generate

RUN npm run build


# ==========================================
# Stage 4: Database administration
# ==========================================
FROM build AS migration

ENV NODE_ENV=production

RUN chown -R node:node /app

USER node

CMD ["npm", "run", "db:deploy"]


# ==========================================
# Stage 5: Production dependencies
# ==========================================
FROM build AS production-dependencies

RUN npm prune --omit=dev \
    && npm cache clean --force


# ==========================================
# Stage 6: Production runtime
# ==========================================
FROM base AS runtime

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=production-dependencies --chown=node:node \
    /app/node_modules ./node_modules

COPY --from=build --chown=node:node \
    /app/dist ./dist

COPY --from=build --chown=node:node \
    /app/package.json ./package.json

# Prepare persistent image storage for the non-root user.
RUN mkdir -p /app/uploads/games \
    && chown -R node:node /app/uploads

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:' + process.env.PORT + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/server.js"]