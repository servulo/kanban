# Cloudflare Tunnel — kanban.servulo.dev.br

Com o túnel, o servidor Ubuntu **não precisa** de IP público nem portas 80/443 abertas no roteador. A Cloudflare faz o HTTPS e encaminha o tráfego até o container `web` na rede Docker.

## Pré-requisitos

1. O domínio `servulo.dev.br` gerenciado na **Cloudflare DNS**
2. Conta com **Zero Trust** (plano Free serve)
3. App Kanban já clonado em `/srv/kanban`

## 1. Criar o túnel no painel

1. Acesse [Cloudflare Zero Trust](https://one.dash.cloudflare.com/)
2. **Networks → Tunnels → Create a tunnel**
3. Tipo: **Cloudflared**
4. Nome: `kanban` (ou outro)
5. Em **Install connector**, escolha **Docker** e **copie o token**  
   (`eyJhIjoi....` — cole depois no `.env`)

## 2. Hostname público

Ainda na configuração do túnel:

| Campo | Valor |
|-------|--------|
| Public hostname | `kanban.servulo.dev.br` |
| Service type | `HTTP` |
| URL | `http://web:80` |

> Use `http://web:80` porque o `cloudflared` roda **dentro** do Docker Compose, na mesma rede do serviço `web`.

Salve. A Cloudflare cria/atualiza o DNS (CNAME) automaticamente.

## 3. Configurar o servidor

```bash
cd /srv/kanban
cp -n .env.example .env
nano .env
```

Garanta:

```env
DOMAIN=kanban.servulo.dev.br
CLIENT_ORIGIN=https://kanban.servulo.dev.br
POSTGRES_PASSWORD=sua-senha-forte
COMPOSE_PROFILES=tunnel
CLOUDFLARE_TUNNEL_TOKEN=eyJhIjoi....cole-o-token-aqui
```

## 4. Publicar

```bash
bash scripts/deploy.sh
```

Teste: https://kanban.servulo.dev.br

## 5. Conferir se está ok

```bash
docker compose ps
docker compose logs -f cloudflared
```

No log do `cloudflared` deve aparecer conexão registrada (`Registered tunnel connection`).

## Notas importantes

- **Não** use o perfil `direct` (Caddy) ao mesmo tempo que o túnel, a menos que saiba o que está fazendo.
- SSL/TLS na Cloudflare: deixe em **Full** (o origem é HTTP interno; a borda já é HTTPS).
- Se o hostname no painel apontar para `localhost:8080`, isso **não** funciona com o connector em Docker — use `http://web:80`.
- Para atualizar o app: `git pull && bash scripts/deploy.sh`

## Alternativa sem Docker para o connector

Se preferir instalar `cloudflared` no host Ubuntu:

1. Publique o `web` só em localhost (ex.: `127.0.0.1:8080`)
2. No painel, service URL: `http://127.0.0.1:8080`
3. Remova o serviço `cloudflared` do Compose (`COMPOSE_PROFILES=` vazio e suba só db/api/web)

O fluxo recomendado deste projeto é o connector **no Compose** (`COMPOSE_PROFILES=tunnel`).
