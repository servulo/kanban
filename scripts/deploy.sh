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

# shellcheck disable=SC1091
source .env

if [[ -z "${POSTGRES_PASSWORD:-}" || "${POSTGRES_PASSWORD}" == "troque-esta-senha-forte" ]]; then
  echo "Defina uma POSTGRES_PASSWORD forte em .env antes do deploy."
  exit 1
fi

if [[ -z "${DOMAIN:-}" ]]; then
  echo "Defina DOMAIN em .env"
  exit 1
fi

echo "Subindo Kanban para https://${DOMAIN} ..."
docker compose pull db caddy
docker compose up --build -d

echo
echo "Status:"
docker compose ps

echo
echo "Quando o DNS de ${DOMAIN} apontar para este servidor,"
echo "o Caddy emitirá o certificado Let's Encrypt automaticamente."
echo "Acesse: https://${DOMAIN}"
