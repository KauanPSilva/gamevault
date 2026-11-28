#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$ROOT_DIR"

echo "========================================"
echo " GameVault - Backend Test Suite"
echo "========================================"

export NODE_ENV=test

export DATABASE_URL="postgresql://gamevault_test:gamevault_test@127.0.0.1:5433/gamevault_test"

export JWT_SECRET="$(printf 'a%.0s' {1..64})"
export JWT_EXPIRES_IN_SECONDS=3600

export FRONTEND_URL="http://localhost:5173"

export JUNTOS_SE_FAZ_API_TOKEN="gamevault-test-token"
export JUNTOS_SE_FAZ_BASE_URL="http://127.0.0.1:1"
export JUNTOS_SE_FAZ_TIMEOUT_MS=1000

compose=(
  docker compose
  -p gamevault-test
  -f "$ROOT_DIR/docker-compose.test.yml"
)

cleanup() {
  echo ""
  echo "Removing temporary test database..."
  "${compose[@]}" down
}

trap cleanup EXIT

echo ""
echo "[1/5] Starting isolated PostgreSQL database..."

"${compose[@]}" up -d --wait

cd "$ROOT_DIR/backend"

echo ""
echo "[2/5] Generating Prisma Client..."

npm run db:generate

echo ""
echo "[3/5] Applying database migrations..."

npm run db:deploy

echo ""
echo "[4/5] Seeding test database..."

npm run db:seed

echo ""
echo "[5/5] Running automated tests..."

npm test

npm run typecheck

echo ""
echo "========================================"
echo " Backend validation completed!"
echo "========================================"