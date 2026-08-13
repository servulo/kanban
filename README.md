# Kanban

Aplicação web pessoal para organizar tarefas em estilo Kanban.

- Domínio de produção: **https://kanban.servulo.dev.br**
- Pasta no servidor: `/srv/kanban`

## Stack

- Frontend: React + Vite + TypeScript
- Backend: Node.js + Express + Prisma
- Banco: PostgreSQL
- Proxy HTTPS: Caddy (Let's Encrypt)

## Deploy no Ubuntu (`/srv/kanban`)

### 1. DNS

Crie um registro **A** (e/ou **AAAA**) para:

```text
kanban.servulo.dev.br -> IP_PUBLICO_DO_SERVIDOR
```

As portas **80** e **443** precisam estar abertas no firewall.

### 2. Clonar o repositório

```bash
sudo mkdir -p /srv/kanban
sudo chown "$USER:$USER" /srv/kanban
git clone https://github.com/servulo/kanban.git /srv/kanban
cd /srv/kanban
```

### 3. Instalar Docker

```bash
sudo bash scripts/install-docker.sh
sudo usermod -aG docker "$USER"
# saia e entre na sessão SSH para aplicar o grupo docker
```

### 4. Configurar ambiente

```bash
cp .env.example .env
nano .env
```

Altere pelo menos `POSTGRES_PASSWORD`.

### 5. Publicar

```bash
bash scripts/deploy.sh
```

Acesse: https://kanban.servulo.dev.br

### Atualizar depois de um push

```bash
cd /srv/kanban
git pull
bash scripts/deploy.sh
```

### Logs úteis

```bash
docker compose logs -f caddy
docker compose logs -f api
docker compose ps
```

## Desenvolvimento local

```bash
docker compose up -d db
cd server && cp .env.example .env && npm install && npx prisma db push && npm run db:seed && npm run dev
cd client && cp .env.example .env && npm install && npm run dev
```

- API: http://localhost:3001
- App: http://localhost:5173

> Em desenvolvimento local o `docker-compose.yml` de produção sobe Caddy na 80/443.
> Para só o banco, use: `docker compose up -d db`
