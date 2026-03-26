# 🐳 Docker - Sistema de Provas

Infraestrutura Docker completa para o sistema de provas com Node.js, Express, React e Nginx.

## 📋 Pré-requisitos

- **Docker** (v20.10+) - [Instalar](https://docker.com)
- **Docker Compose** (v2.0+) - Geralmente instalado com Docker Desktop

## ✅ Verificar Instalação

```bash
docker --version
docker-compose --version
```

## 🚀 Inicio Rápido

### Opção 1: Comando Único (Recomendado)

```bash
npm run docker:up
```

Isso vai:
- ✅ Build das imagens (se necessário)
- ✅ Iniciar API no porto 3000
- ✅ Iniciar Web no porto 80
- ✅ Configurar comunicação entre containers
- ✅ Executar health checks

### Opção 2: Script Interativo

```bash
bash docker-start.sh
```

Menu com opções de:
- Iniciar/Parar containers
- Build/Rebuild
- Ver logs

### Opção 3: Docker Compose Direto

```bash
docker-compose up -d
```

## 🌐 Acessar o Sistema

Após iniciar:

- **Frontend**: http://localhost
- **API**: http://localhost:3000
- **API Health**: http://localhost:3000/api/health

## 📊 Comandos Úteis

### Iniciar/Parar

```bash
npm run docker:up       # Iniciar em background
npm run docker:down     # Parar e remover containers
```

### Build

```bash
npm run docker:build      # Build das imagens
npm run docker:rebuild    # Rebuild limpo (sem cache)
```

### Logs

```bash
npm run docker:logs       # Todos os logs (tail -f)
npm run docker:logs:api   # Apenas API
npm run docker:logs:web   # Apenas Web
```

### Manutenção

```bash
npm run docker:restart    # Reiniciar containers
npm run docker:clean      # Parar e remover volumes
```

## 📁 Estrutura Docker

```
projeto/
├── docker-compose.yml        # Orquestração de containers
├── server/
│   ├── Dockerfile            # Build da API
│   ├── .dockerignore         # Arquivos a ignorar
│   └── src/                  # Código fonte TypeScript
├── client/
│   ├── Dockerfile            # Build do frontend
│   ├── nginx.conf            # Configuração Nginx
│   ├── .dockerignore         # Arquivos a ignorar
│   └── src/                  # Código fonte React
└── .env.docker.example       # Variáveis de ambiente
```

## 🏗️ Arquitetura

```
┌─────────────────────────────────────────────┐
│           Docker Compose Network            │
├─────────────────────────────────────────────┤
│                                             │
│   ┌────────────────┐   ┌────────────────┐  │
│   │   Web (Nginx)  │   │  API Backend   │  │
│   │   Docker Port  │   │  Docker Port   │  │
│   │      80        │   │     3000       │  │
│   │                │   │                │  │
│   │  React Build   │   │  Node.js +     │  │
│   │  + SPA Routing │   │  Express       │  │
│   │  + API Proxy   │   │  TypeScript    │  │
│   └────────────────┘   └────────────────┘  │
│         ↓ :80                ↓ :3000        │
└─────────────────────────────────────────────┘
         ↓                         ↓
    Localhost:80            Localhost:3000
```

## 🔧 Configuração

### Variáveis de Ambiente

Docker usa `.env` ou variáveis inline. Arquivo de exemplo:

```bash
# .env.docker.example
NODE_ENV=production
PORT=3000
VITE_API_URL=http://localhost/api
```

### Nginx Configuration

Frontend proxy para API:

```nginx
location /api/ {
    proxy_pass http://api:3000;
    # Headers automáticos configurados
}
```

A URL `http://api:3000` funciona porque:
- Containers estão na mesma network Docker
- Nginx resolve `api` para o IP do container da API

## 📊 Health Checks

Todos os containers têm health checks:

```bash
docker ps  # Ver status HEALTHY/UNHEALTHY
```

### API Health

```bash
curl http://localhost:3000/api/health
```

Resposta esperada:

```json
{
  "status": "Server is running",
  "timestamp": "2026-03-25T10:30:00.000Z"
}
```

### Nginx Health

```bash
curl http://localhost/health
```

Resposta: `healthy`

## 🐛 Troubleshooting

### Container não inicia

```bash
npm run docker:logs    # Ver mensagens de erro
```

### Porta já em uso

Se porta 80 ou 3000 estiverem em uso:

```bash
# Livre a porta
lsof -i :80      # Ver processo na porta 80
kill -9 <PID>    # Matar processo

# Ou use porta diferente no docker-compose.yml
# ports:
#   - "8080:80"
```

### API não responde do frontend

- Verificar arquivo `client/nginx.conf`
- Garantir que proxy_pass aponta para `http://api:3000`
- Verificar logs do Nginx: `npm run docker:logs:web`

### Rebuild necessário

Se alterar código:

```bash
npm run docker:rebuild     # Build completo
npm run docker:up          # Reiniciar
```

## 📦 Tamanhos das Imagens

Depois de build:

```bash
docker images | grep sistema-provas
```

Esperado:
- API: ~300MB (Node.js + TypeScript compiled)
- Web: ~50MB (Nginx + React dist)

## 🔒 Segurança em Produção

### Checklist

- [ ] Alterar `CORS_ORIGIN` se necessário
- [ ] Usar secrets em vez de .env
- [ ] Ativar HTTPS
- [ ] Usar reverse proxy (Traefik, Caddy)
- [ ] Limitar recursos (memoria, CPU)
- [ ] Usar registry privado
- [ ] Scan de vulnerabilidades

### Exemplo com limites de recursos

```yaml
services:
  api:
    # ...
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 512M
        reservations:
          cpus: '0.5'
          memory: 256M
```

## 📚 Referências

- [Docker Docs](https://docs.docker.com)
- [Docker Compose Docs](https://docs.docker.com/compose)
- [Nginx Docs](https://nginx.org/en/docs/)
- [Node.js Docker Best Practices](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)

## ❓ FAQ

**P: Como acessar via HTTPS?**
R: Use um reverse proxy como Nginx, Traefik ou Caddy na frente.

**P: Como usar banco de dados?**
R: Adicione serviço no `docker-compose.yml` e conecte via network.

**P: Como fazer deploy?**
R: Use serviço como Heroku, DigitalOcean, AWS ECS, ou Kubernetes.

**P: Posso editar código em tempo real?**
R: Adicione volumes no `docker-compose.yml` para hot reload.

**P: Como resetar dados?**
R: `npm run docker:clean` remove tudo incluindo volumes.

## 📞 Suporte

Para problemas:
1. Verificar logs: `npm run docker:logs`
2. Ler troubleshooting acima
3. Verificar documentação oficial Docker
4. Abrir issue no repositório
