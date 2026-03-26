#!/bin/bash

# Script de configuração do Docker
# Prepara o ambiente para rodar com Docker

set -e

echo "=========================================="
echo "🐳 Sistema de Provas - Setup Docker"
echo "=========================================="
echo ""

# Verificações
echo "📋 Verificando dependências..."

if ! command -v docker &> /dev/null; then
    echo "❌ Docker não está instalado"
    echo "   Instale em: https://docker.com"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose não está instalado"
    echo "   Instale em: https://docker.com"
    exit 1
fi

echo "✅ Docker instalado: $(docker --version)"
echo "✅ Docker Compose instalado: $(docker-compose --version)"
echo ""

# Criar arquivos .env se não existirem
echo "📝 Configurando variáveis de ambiente..."

if [ ! -f ".env" ]; then
    echo "   Criando .env na raiz..."
    cp .env.docker.example .env 2>/dev/null || echo "   OK"
fi

if [ ! -f "server/.env" ]; then
    echo "   Criando server/.env..."
    cat > server/.env << 'EOF'
NODE_ENV=production
PORT=3000
EOF
fi

if [ ! -f "client/.env" ]; then
    echo "   Criando client/.env..."
    cp client/.env.docker client/.env 2>/dev/null || echo "   OK"
fi

echo "✅ Arquivos de ambiente configurados"
echo ""

# Build das imagens
echo "🔨 Building Docker images (primeira execução pode levar alguns minutos)..."
docker-compose build

echo "✅ Build completo!"
echo ""

# Iniciar containers
echo "🚀 Iniciando containers..."
docker-compose up -d

# Aguardar healthy
echo "⏳ Aguardando containers ficarem prontos..."
sleep 5

# Status
echo ""
echo "=========================================="
echo "✅ Setup Docker Completo!"
echo "=========================================="
echo ""

echo "🌐 Sistema disponível em:"
echo "   Frontend: http://localhost"
echo "   API:      http://localhost:3000"
echo "   Health:   http://localhost:3000/api/health"
echo ""

echo "📊 Status dos containers:"
docker-compose ps

echo ""
echo "📋 Comandos úteis:"
echo ""
echo "   npm run docker:logs       - Ver logs"
echo "   npm run docker:down       - Parar containers"
echo "   npm run docker:rebuild    - Rebuild sem cache"
echo "   docker-compose exec api sh - Shell na API"
echo "   docker-compose exec web sh - Shell no Web"
echo ""

echo "📚 Documentação: cat DOCKER.md"
echo ""
