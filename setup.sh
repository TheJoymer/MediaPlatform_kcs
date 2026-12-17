#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker CLI не найден. Установите Docker Desktop / Docker Engine и повторите запуск." >&2
  exit 1
fi
if ! docker compose version >/dev/null 2>&1; then
  echo "Не найден плагин Docker Compose v2 (команда docker compose)." >&2
  exit 1
fi

if [[ ! -f .env ]]; then
  APP_KEY="base64:$(openssl rand -base64 32 | tr -d '\n')"
  DB_PASSWORD="$(openssl rand -hex 24)"
  DB_ROOT_PASSWORD="$(openssl rand -hex 24)"
  cat > .env <<EOF
APP_URL=http://localhost:6875
BOOKSTACK_PORT=6875
TZ=Europe/Moscow
PUID=1000
PGID=1000
APP_KEY=${APP_KEY}
DB_DATABASE=bookstackapp
DB_USERNAME=bookstack
DB_PASSWORD=${DB_PASSWORD}
DB_ROOT_PASSWORD=${DB_ROOT_PASSWORD}
EOF
  chmod 600 .env 2>/dev/null || true
  echo "Создан .env со случайными секретами. Не добавляйте его в Git."
else
  echo ".env уже существует — он не перезаписывался."
fi

docker compose -f compose.yaml up -d

echo
echo "BookStack запущен. Откройте: http://localhost:6875"
echo "Проверка состояния: docker compose -f compose.yaml ps"
echo "Логи: docker compose -f compose.yaml logs -f bookstack"
echo "После первого входа немедленно смените пароль администратора."
