#!/bin/sh
set -eu

: "${BACKUP_DIRECTORY:=/backups}"
mkdir -p "$BACKUP_DIRECTORY"
wp db export "$BACKUP_DIRECTORY/database.sql" --allow-root --path=/var/www/html
tar -C /var/www/html/wp-content -czf "$BACKUP_DIRECTORY/uploads.tar.gz" uploads
cd "$BACKUP_DIRECTORY"
sha256sum database.sql uploads.tar.gz > manifest.txt
cat manifest.txt
