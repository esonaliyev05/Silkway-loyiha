#!/usr/bin/env bash
# Baza va yuklangan rasmlarning kunlik nusxasi. Cron: 0 3 * * * /var/www/silkway/deploy/backup.sh
set -euo pipefail
umask 077
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${BACKUP_DIR:-$HOME/silkway-backups}"
KEEP_DAYS="${KEEP_DAYS:-14}"
value() { sed -nE "s/^$1=[\"']?([^\"']*)[\"']?\$/\1/p" "$ROOT/backend/.env" | tail -1; }

URL="$(value DATABASE_URL)"
UPLOADS="$(value UPLOAD_DIR)"
[ -n "$URL" ] || { echo "backend/.env da DATABASE_URL yo'q" >&2; exit 1; }
UPLOADS="${UPLOADS:-uploads}"
[[ "$UPLOADS" = /* ]] || UPLOADS="$ROOT/backend/$UPLOADS"

mkdir -p "$OUT"
STAMP="$(date +%F-%H%M)"
# pg_dump Prisma'ning ?schema=... qismini tushunmaydi
pg_dump "${URL%%\?*}" --format=custom --file="$OUT/db-$STAMP.dump"
[ ! -d "$UPLOADS" ] || tar -czf "$OUT/uploads-$STAMP.tar.gz" -C "$UPLOADS" .
find "$OUT" -maxdepth 1 -type f \( -name 'db-*.dump' -o -name 'uploads-*.tar.gz' \) -mtime "+$KEEP_DAYS" -delete
echo "Tayyor: $OUT ($STAMP)"
