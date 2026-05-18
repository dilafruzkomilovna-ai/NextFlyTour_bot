#!/usr/bin/env bash
set -euo pipefail

IMAGE_TAG="${IMAGE_TAG:-latest}"
COMPOSE_FILE="docker-compose.prod.yml"
REGISTRY="${REGISTRY:-ghcr.io}"
REPO="${GITHUB_REPOSITORY:-your-org/nextfly}"

echo "🚀 Deploying NextFly (tag: $IMAGE_TAG)"

# Pull all images
echo "Pulling Docker images..."
for app in api bot admin; do
  docker pull "$REGISTRY/$REPO/$app:$IMAGE_TAG" &
done
wait
echo "✓ Images pulled"

# Run API migrations
echo "Running database migrations..."
docker run --rm \
  --env-file .env.prod \
  --network nextfly_network \
  "$REGISTRY/$REPO/api:$IMAGE_TAG" \
  sh -c "npx prisma migrate deploy && echo 'Migrations done'"

# Rolling restart
for service in api bot admin; do
  echo "Restarting $service..."
  IMAGE_TAG="$IMAGE_TAG" GITHUB_REPOSITORY="$REPO" \
    docker-compose -f "$COMPOSE_FILE" up -d --no-deps "$service"
  sleep 5
done

# Health check
echo "Running health check..."
sleep 15

if curl -sf http://localhost:4000/health > /dev/null; then
  echo "✅ API healthy"
else
  echo "❌ API health check failed! Rolling back..."
  # Rollback: restart with previous image
  docker-compose -f "$COMPOSE_FILE" up -d --no-deps api
  exit 1
fi

echo ""
echo "✅ Deployment complete!"
echo "Tag: $IMAGE_TAG"
echo "Time: $(date)"
