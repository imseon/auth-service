#!/bin/sh
set -e

# Run database migrations
npx prisma db push --accept-data-loss

# Start the application
exec node dist/main
