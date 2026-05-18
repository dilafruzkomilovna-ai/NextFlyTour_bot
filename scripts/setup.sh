#!/usr/bin/env bash
set -euo pipefail

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

info()  { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

echo ""
echo "  🚀 NextFly Setup Script"
echo "  ========================"
echo ""

# Check Node.js
NODE_VERSION=$(node -v 2>/dev/null | cut -d'v' -f2 | cut -d'.' -f1 || echo "0")
if [ "$NODE_VERSION" -lt 20 ]; then
  error "Node.js 20+ required. Got: $(node -v 2>/dev/null || echo 'not found')"
fi
info "Node.js: $(node -v) ✓"

# Check npm
info "npm: $(npm -v) ✓"

# Check Docker
if ! command -v docker &>/dev/null; then
  error "Docker not found. Install from https://docker.com"
fi
info "Docker: $(docker -v) ✓"

# Check Docker Compose
if ! command -v docker-compose &>/dev/null && ! docker compose version &>/dev/null 2>&1; then
  error "Docker Compose not found"
fi
info "Docker Compose ✓"

# Copy .env
if [ ! -f .env ]; then
  cp .env.example .env
  warn ".env created from .env.example — Please fill in your values!"
else
  info ".env already exists"
fi

# Install dependencies
info "Installing npm dependencies..."
npm install

# Generate Prisma client
info "Generating Prisma client..."
npx prisma generate

# Start infrastructure
info "Starting PostgreSQL and Redis..."
docker-compose up -d postgres redis

# Wait for postgres
info "Waiting for PostgreSQL to be ready..."
timeout=60
counter=0
until docker-compose exec -T postgres pg_isready -U nextfly -d nextfly &>/dev/null; do
  counter=$((counter + 1))
  if [ $counter -ge $timeout ]; then
    error "PostgreSQL did not start in time"
  fi
  sleep 1
done
info "PostgreSQL ready ✓"

# Run migrations
info "Running database migrations..."
npx prisma migrate dev --name init

# Seed database
info "Seeding database..."
npx tsx prisma/seed.ts

echo ""
echo "  ✅ Setup complete!"
echo ""
echo "  Available services:"
echo "  • API:   http://localhost:4000"
echo "  • Admin: http://localhost:3001"
echo "  • Bot:   polling mode (start separately)"
echo ""
echo "  Next steps:"
echo "  1. Edit .env with your Telegram bot token and API keys"
echo "  2. npm run dev (to start all apps)"
echo "  3. npm run docker:up (to use Docker)"
echo ""
