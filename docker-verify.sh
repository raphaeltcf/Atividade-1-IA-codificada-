#!/bin/bash

# Verificação de Arquivos Docker
# Execute: bash docker-verify.sh

echo "🔍 Verificando arquivo Docker..."
echo ""

errors=0
warnings=0

check_file() {
    if [ -f "$1" ]; then
        echo "✅ $1"
    else
        echo "❌ $1 - NÃO ENCONTRADO"
        ((errors++))
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo "✅ $1/"
    else
        echo "❌ $1/ - NÃO ENCONTRADO"
        ((errors++))
    fi
}

echo "📦 Dockerfiles"
echo "─────────────────────────────────────"
check_file "server/Dockerfile"
check_file "client/Dockerfile"
check_file "client/nginx.conf"
echo ""

echo "📝 Configuração"
echo "─────────────────────────────────────"
check_file "docker-compose.yml"
check_file ".dockerignore"
check_file "server/.dockerignore"
check_file "client/.dockerignore"
check_file ".env.docker.example"
check_file "client/.env.docker"
echo ""

echo "🔧 Scripts"
echo "─────────────────────────────────────"
check_file "docker-setup.sh"
check_file "docker-start.sh"
check_file "Makefile"
echo ""

echo "📚 Documentação"
echo "─────────────────────────────────────"
check_file "DOCKER.md"
check_file "QUICK_START_DOCKER.md"
check_file "ENVIRONMENT.md"
check_file "DOCKER_COMPOSE_EXAMPLES.md"
check_file "DOCKER_IMPLEMENTADO.md"
check_file "DOCKER_RESUMO_VISUAL.md"
echo ""

echo "🔐 Verificações de Segurança"
echo "─────────────────────────────────────"

# Verificar se .env está em .gitignore
if grep -q "^\.env$" .gitignore; then
    echo "✅ .env em .gitignore"
else
    echo "⚠️  .env NOT em .gitignore"
    ((warnings++))
fi

# Verificar se Dockerfiles têm health checks
if grep -q "HEALTHCHECK" server/Dockerfile; then
    echo "✅ Health check no server/Dockerfile"
else
    echo "❌ Sem health check em server/Dockerfile"
    ((errors++))
fi

if grep -q "HEALTHCHECK" client/Dockerfile; then
    echo "✅ Health check no client/Dockerfile"
else
    echo "❌ Sem health check em client/Dockerfile"
    ((errors++))
fi

echo ""
echo "📍 Verificações do Package.json"
echo "─────────────────────────────────────"

# Verificar se scripts Docker existem
if grep -q '"docker:up"' package.json; then
    echo "✅ Script docker:up definido"
else
    echo "❌ Script docker:up NÃO definido"
    ((errors++))
fi

if grep -q '"docker:down"' package.json; then
    echo "✅ Script docker:down definido"
else
    echo "❌ Script docker:down NÃO definido"
    ((errors++))
fi

echo ""
echo "🔧 Tecnologias Detectadas"
echo "─────────────────────────────────────"

if [ -f "server/package.json" ]; then
    if grep -q '"express"' server/package.json; then
        echo "✅ Express detectado"
    fi
    if grep -q '"typescript"' server/package.json; then
        echo "✅ TypeScript detectado"
    fi
fi

if [ -f "client/package.json" ]; then
    if grep -q '"react"' client/package.json; then
        echo "✅ React detectado"
    fi
    if grep -q '"vite"' client/package.json; then
        echo "✅ Vite detectado"
    fi
fi

echo ""
echo "📊 Resumo"
echo "─────────────────────────────────────"
echo "✅ Arquivos corretos: $(find . -name Dockerfile -o -name 'docker-*.yml' | wc -l)"
echo "❌ Erros: $errors"
echo "⚠️  Avisos: $warnings"
echo ""

if [ $errors -eq 0 ]; then
    echo "🎉 Tudo pronto para rodar Docker!"
    echo ""
    echo "Próximo passo: npm run docker:up"
    exit 0
else
    echo "❌ Existem erros a corrigir"
    exit 1
fi
