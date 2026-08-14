#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${ROOT_DIR}"

if [[ ! -f .env ]]; then
  echo "Arquivo .env não encontrado."
  echo "Copie o exemplo e ajuste a senha:"
  echo "  cp .env.example .env"
  exit 1
fi

set -a
# shellcheck disable=SC1091
source .env
set +a

if [[ -z "${POSTGRES_PASSWORD:-}" || "${POSTGRES_PASSWORD}" == "troque-esta-senha-forte" ]]; then
  echo "Defina uma POSTGRES_PASSWORD forte em .env antes do deploy."
  exit 1
fi

if [[ -z "${DOMAIN:-}" ]]; then
  echo "Defina DOMAIN em .env"
  exit 1
fi

PROFILE="${COMPOSE_PROFILES:-tunnel}"

if [[ "${PROFILE}" == *"tunnel"* ]]; then
  if [[ -z "${CLOUDFLARE_TUNNEL_TOKEN:-}" ]]; then
    echo "COMPOSE_PROFILES=tunnel exige CLOUDFLARE_TUNNEL_TOKEN no .env"
    echo "Veja docs/CLOUDFLARE-TUNNEL.md"
    exit 1
  fi
  echo "Subindo Kanban com Cloudflare Tunnel → https://${DOMAIN}"
  docker compose pull db cloudflared
elif [[ "${PROFILE}" == *"direct"* ]]; then
  echo "Subindo Kanban com Caddy (portas 80/443) → https://${DOMAIN}"
  docker compose pull db caddy
else
  echo "Defina COMPOSE_PROFILES=tunnel ou COMPOSE_PROFILES=direct no .env"
  exit 1
fi

docker compose up --build -d

echo
echo "Status:"
docker compose ps

echo
echo "Acesse: https://${DOMAIN}"
if [[ "${PROFILE}" == *"tunnel"* ]]; then
  echo "DNS e HTTPS ficam a cargo da Cloudflare (túnel)."
fi
