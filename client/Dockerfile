# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

# Copiar package files
COPY package.json ./

# Instalar dependências
RUN npm install

# Copiar código fonte
COPY src ./src
COPY index.html vite.config.ts tsconfig.json \
    tailwind.config.js postcss.config.js ./

# Definir variável de ambiente para build
# Em Docker, o Nginx faz proxy de /api para http://api:3000
ENV VITE_API_URL=/api

# Build com Vite
RUN npm run build

# Stage 2: Serve com Nginx
FROM nginx:alpine

# Copiar build do stage anterior
COPY --from=builder /app/dist /usr/share/nginx/html

# Copiar configuração do Nginx customizada
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expor porta
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost/api/health || exit 1

# Iniciar Nginx
CMD ["nginx", "-g", "daemon off;"]
