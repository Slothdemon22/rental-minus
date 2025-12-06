#!/bin/sh
set -e

echo "🚀 Starting Rental Property Management System..."

# Wait for database to be ready
echo "⏳ Waiting for database connection..."
max_retries=30
counter=0

until node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.\$connect().then(() => {
  console.log('Database connected!');
  prisma.\$disconnect();
  process.exit(0);
}).catch((e) => {
  console.log('Waiting for database...');
  process.exit(1);
});
" 2>/dev/null; do
  counter=$((counter + 1))
  if [ $counter -ge $max_retries ]; then
    echo "❌ Failed to connect to database after $max_retries attempts"
    exit 1
  fi
  echo "⏳ Attempt $counter/$max_retries - Database not ready, waiting..."
  sleep 2
done

echo "✅ Database connection established!"

# Run Prisma migrations
echo "📦 Running database migrations..."
npx prisma migrate deploy

# Run seed script (init-admin)
echo "🌱 Seeding database..."
npx prisma db seed || echo "⚠️ Seeding skipped or already done"

echo "✅ Database setup complete!"

# Start the application
echo "🎉 Starting Next.js application..."
exec node server.js

