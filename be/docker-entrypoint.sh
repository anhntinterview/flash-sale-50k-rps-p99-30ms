#!/bin/sh
set -e

echo "⏳ Waiting for Postgres..."

until nc -z postgres 5432; do
  sleep 1
done

echo "✅ Postgres ready"

echo "⏳ Waiting for Redis..."

until nc -z redis-node-1 6379; do
  sleep 1
done

echo "✅ Redis ready"

echo "📦 Running Prisma migration"
# npx prisma db push
npx prisma migrate deploy


echo "🚀 Init Redis stock"
npm run init:stock || true # idempotent

echo "🔥 Starting application"
exec "$@"