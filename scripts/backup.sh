#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
KEEP_DAYS=7
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/nextfly_$TIMESTAMP.sql.gz"

mkdir -p "$BACKUP_DIR"

echo "Creating database backup: $BACKUP_FILE"

docker-compose exec -T postgres pg_dump \
  -U nextfly \
  -d nextfly \
  --no-owner \
  --no-acl \
  | gzip > "$BACKUP_FILE"

echo "Backup created: $(du -h "$BACKUP_FILE" | cut -f1)"

# Upload to S3 (optional)
if [ -n "${S3_BUCKET:-}" ]; then
  aws s3 cp "$BACKUP_FILE" "s3://$S3_BUCKET/backups/$(basename "$BACKUP_FILE")"
  echo "Uploaded to S3: s3://$S3_BUCKET/backups/$(basename "$BACKUP_FILE")"
fi

# Remove old backups
find "$BACKUP_DIR" -name "nextfly_*.sql.gz" -mtime +$KEEP_DAYS -delete
echo "Cleaned up backups older than $KEEP_DAYS days"

echo "✅ Backup complete"
