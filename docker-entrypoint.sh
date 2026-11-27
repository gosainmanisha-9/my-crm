#!/bin/sh
set -e

echo "==> Waiting for database to be ready..."
until nc -z -v -w30 db 3306 2>/dev/null; do
  echo "Database is unavailable - sleeping 2 seconds"
  sleep 2
done

echo "==> Database is reachable! Syncing schema with Prisma..."
npx prisma db push --skip-generate

echo "==> Seeding initial data (if empty)..."
node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function check() {
  const count = await prisma.user.count();
  if (count === 0) {
    console.log('Database empty. Running seed...');
    const { seedDatabase } = require('./src/lib/seed.js');
    await seedDatabase();
  } else {
    console.log('Database already has ' + count + ' users. Skipping seed.');
  }
  await prisma.\$disconnect();
}
check().catch(console.error);
" || true

echo "==> Starting MyCRM Application on port 3000..."
exec "$@"
