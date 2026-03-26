#!/bin/bash

# Script de inicialização via Docker
# Uso: bash docker-start.sh

set -e

echo "================================"
echo "🐳 Sistema de Provas - Docker"
echo "================================"
echo ""

# Verificar Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker não está instalado. Por favor, instale em: https://docker.com"
    exit 1
fi

# Verificar Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose não está instalado. Por favor, instale em: https://docker.com"
    exit 1
fi

echo "✓ Docker e Docker Compose detectados"
echo ""

# Menu
echo "Escolha uma opção:"
echo "1) Iniciar (docker-compose up -d)"
echo "2) Parar (docker-compose down)"
echo "3) Rebuild (docker-compose build)"
echo "4) Logs (docker-compose logs -f)"
echo "5) Logs da API (docker-compose logs -f api)"
echo "6) Logs do Web (docker-compose logs -f web)"
echo "7) Sair"
echo ""

read -p "Opção [1-7]: " opcao

case $opcao in
    1)
        echo "🚀 Iniciando containers..."
        npm run docker:up
        echo ""
        echo "✓ Containers iniciados!"
        echo ""
        echo "🌐 Acessar em:"
        echo "   - Frontend: http://localhost"
        echo "   - API: http://localhost:3000"
        echo ""
        echo "Para ver logs: npm run docker:logs"
        ;;
    2)
        echo "🛑 Parando containers..."
        npm run docker:down
        echo "✓ Containers parados"
        ;;
    3)
        echo "🔨 Rebuilding images..."
        npm run docker:rebuild
        echo "✓ Build completo!"
        ;;
    4)
        echo "📋 Mostrando logs..."
        npm run docker:logs
        ;;
    5)
        echo "📋 Mostrando logs da API..."
        npm run docker:logs:api
        ;;
    6)
        echo "📋 Mostrando logs do Web..."
        npm run docker:logs:web
        ;;
    7)
        echo "👋 Saindo..."
        exit 0
        ;;
    *)
        echo "❌ Opção inválida"
        exit 1
        ;;
esac
