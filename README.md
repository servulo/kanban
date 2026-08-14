# Kanban

Aplicação web pessoal para organizar tarefas em estilo Kanban.

- Domínio: **https://kanban.servulo.dev.br**
- Servidor: `/srv/kanban`
- Acesso externo recomendado: **Cloudflare Tunnel** (sem abrir portas no roteador)

## Stack

- Frontend: React + Vite + TypeScript
- Backend: Node.js + Express + Prisma
- Banco: PostgreSQL
- Túnel: Cloudflare (`cloudflared`)
- Opcional: Caddy (HTTPS direto nas portas 80/443)

## Deploy no Ubuntu com Cloudflare Tunnel

Guia completo: [docs/CLOUDFLARE-TUNNEL.md](docs/CLOUDFLARE-TUNNEL.md)

Resumo:

```bash
sudo mkdir -p /srv/kanban
sudo chown "$USER:$USER" /srv/kanban
git clone https://github.com/servulo/kanban.git /srv/kanban
cd /srv/kanban

sudo bash scripts/install-docker.sh
sudo usermod -aG docker "$USER"
# reconecte o SSH

cp .env.example .env
nano .env   # POSTGRES_PASSWORD + CLOUDFLARE_TUNNEL_TOKEN
bash scripts/deploy.sh
```

No painel Zero Trust, o hostname `kanban.servulo.dev.br` deve apontar para **`http://web:80`**.

### Atualizar

```bash
cd /srv/kanban
git pull
bash scripts/deploy.sh
```

### Logs

```bash
docker compose logs -f cloudflared
docker compose logs -f api
docker compose ps
```

## Modo alternativo: Caddy (portas abertas)

Se preferir expor 80/443 no roteador em vez do túnel:

```env
COMPOSE_PROFILES=direct
```

(e remova/ignore `CLOUDFLARE_TUNNEL_TOKEN`)

## Desenvolvimento local

```bash
docker compose up -d db
cd server && cp .env.example .env && npm install && npx prisma db push && npm run db:seed && npm run dev
cd client && cp .env.example .env && npm install && npm run dev
```

- API: http://localhost:3001
- App: http://localhost:5173
