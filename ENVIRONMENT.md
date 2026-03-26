# 🔧 Configuração de Ambiente

Guia completo para configurar variáveis de ambiente em diferentes cenários.

## 📋 Variáveis de Ambiente

### Backend (server)

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `NODE_ENV` | `development` | `development`, `production` |
| `PORT` | `3000` | Porta do servidor |
| `CORS_ORIGIN` | `*` | Origem CORS permitida |
| `LOG_LEVEL` | `info` | Nível de logging |

### Frontend (client)

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `VITE_API_URL` | `http://localhost:3000/api` | URL base da API |
| `PORT` | `5173` | Porta do dev server |

## 🔀 Ambientes

### 1. Desenvolvimento Local

**Usar no seu PC/Mac sem Docker**

```bash
# Não precisa fazer nada, os valores padrão funcionam

# Terminal 1
cd server
npm run dev

# Terminal 2
cd client
npm run dev
```

Acessar:
- Frontend: http://localhost:5173
- API: http://localhost:3000

### 2. Desenvolvimento com Docker

**Usar Docker, mas para desenvolvimento**

```bash
# docker-compose.yml com volumes para hot reload
npm run docker:up
```

Acessar:
- Frontend: http://localhost
- API: http://localhost:3000

### 3. Produção com Docker

**Build e deploy em produção**

```bash
npm run docker:build
npm run docker:up
```

Arquivos de configuração:
- `VITE_API_URL=/api` (proxy do Nginx)
- `NODE_ENV=production`

## 📝 Arquivos de Ambiente

### Desenvolvimento Local

**server/.env.example**
```
NODE_ENV=development
PORT=3000
CORS_ORIGIN=*
```

**client/.env.example**
```
PORT=5173
VITE_API_URL=http://localhost:3000/api
```

### Docker

**server/.env** (não compromicar)
```
NODE_ENV=production
PORT=3000
```

**client/.env.docker** (para Docker)
```
VITE_API_URL=/api
```

## 🐳 Docker-Específico

### Via Variáveis de Ambiente

```bash
# Iniciar com variáveis específicas
docker-compose up -e NODE_ENV=production
```

### Via .env File

Crie `.env` na raiz:

```bash
# Backend
API_NODE_ENV=production
API_PORT=3000

# Frontend
FRONTEND_VITE_API_URL=/api
```

## 🚀 Deploy

### Heroku

```bash
# Heroku usa automaticamente NODE_ENV=production
heroku config:set VITE_API_URL=https://seu-api.heroku.com/api
```

### DigitalOcean / AWS

```bash
# Criar arquivo .env na raiz
NODE_ENV=production
PORT=3000
VITE_API_URL=/api
```

### Kubernetes

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: sistema-provas-config
data:
  NODE_ENV: production
  VITE_API_URL: /api
```

## ✅ Checklist de Configuração

- [ ] Verificar `.env` files não estão em git (adicionar a `.gitignore`)
- [ ] DockerImageTag em produção
- [ ] CORS configurado para domínio correto
- [ ] URL da API aponta para backend correto
- [ ] Variáveis sensíveis em secrets, não em `.env`
- [ ] Health checks funcionando
- [ ] Logs configurados

## 🔒 Segurança

### NÃO FAÇA

```bash
# ❌ Errado: Secrets em .env
DATABASE_PASSWORD=senha123
API_KEY=chave-secreta
```

### FAÇA

```bash
# ✅ Correto: Usar Docker Secrets ou variáveis de ambiente
# Em Kubernetes: use Secrets
# Em Docker Swarm: use docker secret
# Em CI/CD: use GitHub Secrets, GitLab CI/CD variables, etc
```

## 🔍 Verificar Configuração

```bash
# Local
curl http://localhost:3000/api/health

# Docker
docker-compose exec api curl http://localhost:3000/api/health

# Verificar variáveis
docker-compose exec web env | grep VITE
```

## 📚 Referências

- [Vite - Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [Node.js - Environment Variables](https://nodejs.org/en/knowledge/file-system/how-to-use-the-path-module/)
- [Docker - .env file](https://docs.docker.com/compose/env-file/)
- [12 Factor App - Config](https://12factor.net/config)
