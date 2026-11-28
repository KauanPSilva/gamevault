# ==========================================
# Stage 1: Build
# ==========================================
FROM node:24-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

ARG VITE_API_URL=/api

ENV VITE_API_URL=${VITE_API_URL}

RUN npm run build


# ==========================================
# Stage 2: Production runtime
# ==========================================
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

COPY --chown=101:101 nginx.conf \
    /etc/nginx/conf.d/default.conf

COPY --from=build --chown=101:101 \
    /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/health || exit 1