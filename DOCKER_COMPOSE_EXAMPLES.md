# docker-compose.yml - Exemplos Avançados

## 1. Produção Otimizada com Nginx Reverse Proxy

```yaml
version: '3.8'

services:
  api:
    image: sistema-provas-api:latest
    container_name: sistema-provas-api
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - PORT=3000
    networks:
      - sistema-provas
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  web:
    image: sistema-provas-web:latest
    container_name: sistema-provas-web
    depends_on:
      - api
    restart: unless-stopped
    networks:
      - sistema-provas
    healthcheck:
      test: ["CMD", "wget", "--quiet", "--spider", "http://localhost/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  nginx:
    image: nginx:alpine
    container_name: sistema-provas-proxy
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.prod.conf:/etc/nginx/nginx.conf:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro
    depends_on:
      - web
    networks:
      - sistema-provas
    restart: unless-stopped

networks:
  sistema-provas:
    driver: bridge
```

## 2. Desenvolvimento com Hot Reload

```yaml
version: '3.8'

services:
  api:
    build:
      context: ./server
    volumes:
      - ./server/src:/app/src
      - /app/node_modules
    ports:
      - "3000:3000"
    command: npm run dev
    environment:
      - NODE_ENV=development

  web:
    build:
      context: ./client
    volumes:
      - ./client/src:/app/src
      - ./client/public:/app/public
      - /app/node_modules
    ports:
      - "5173:5173"
    depends_on:
      - api
    environment:
      - VITE_API_URL=http://localhost:3000/api
```

## 3. Com Banco de Dados PostgreSQL

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    container_name: sistema-provas-db
    environment:
      POSTGRES_USER: provas
      POSTGRES_PASSWORD: senha_segura_aqui
      POSTGRES_DB: sistema_provas
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - sistema-provas
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U provas"]
      interval: 10s
      timeout: 5s
      retries: 5

  api:
    build:
      context: ./server
    depends_on:
      db:
        condition: service_healthy
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://provas:senha_segura_aqui@db:5432/sistema_provas
    networks:
      - sistema-provas

  web:
    # ... mesmo que anterior
```

## 4. Monitoramento com Prometheus e Grafana

```yaml
version: '3.8'

services:
  api:
    # ... mesma config anterior
    ports:
      - "3000:3000"
      - "9090:9090"  # Prometheus

  prometheus:
    image: prom/prometheus:latest
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - prometheus_data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
    ports:
      - "9091:9090"
    networks:
      - sistema-provas

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3001:3000"
    volumes:
      - grafana_data:/var/lib/grafana
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    networks:
      - sistema-provas

volumes:
  prometheus_data:
  grafana_data:
```

## 5. Escalabilidade com múltiplas instâncias

```yaml
version: '3.8'

services:
  api_1:
    build:
      context: ./server
    environment:
      - PORT=3001
    networks:
      - sistema-provas

  api_2:
    build:
      context: ./server
    environment:
      - PORT=3002
    networks:
      - sistema-provas

  api_3:
    build:
      context: ./server
    environment:
      - PORT=3003
    networks:
      - sistema-provas

  load_balancer:
    image: nginx:alpine
    ports:
      - "3000:3000"
    volumes:
      - ./nginx.load-balance.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - api_1
      - api_2
      - api_3
    networks:
      - sistema-provas
```

## 6. Com Redis para Cache

```yaml
version: '3.8'

services:
  redis:
    image: redis:7-alpine
    container_name: sistema-provas-redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - sistema-provas
    command: redis-server --appendonly yes

  api:
    build:
      context: ./server
    environment:
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis
    networks:
      - sistema-provas

volumes:
  redis_data:
```

## Comandos para Usar Essas Configurações

```bash
# Produção com proxy
docker-compose -f docker-compose.prod.yml up -d

# Desenvolvimento com hot reload
docker-compose -f docker-compose.dev.yml up

# Com banco de dados
docker-compose -f docker-compose.db.yml up -d

# Escalabilidade
docker-compose -f docker-compose.scale.yml up -d

# Stack completo (monitoramento + db + cache)
docker-compose -f docker-compose.yml \
               -f docker-compose.db.yml \
               -f docker-compose.monitor.yml \
               up -d
```

## Boas Práticas

1. **Use .env files** para secrets
2. **Nomeie volumes** para facilitar backup
3. **Configure health checks** para todos os serviços
4. **Use redes separadas** para segurança
5. **Defina restart policies** adequadas
6. **Configure limites de recursos**
7. **Use multi-stage builds** para otimizar imagens

## Referências

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
