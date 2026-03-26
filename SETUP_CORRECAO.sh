#!/bin/bash

# Script de configuração e teste do Motor de Correção
# Execute com: bash setup-correcao.sh

echo "================================"
echo "MOTOR DE CORREÇÃO - Setup"
echo "================================"
echo ""

# Verificar se estamos no diretório correto
if [ ! -d "server" ] || [ ! -d "client" ]; then
    echo "❌ Erro: Execute este script da raiz do projeto"
    exit 1
fi

echo "📋 Passos para testar o motor de correção:"
echo ""

echo "1️⃣  CRIAR UMA PROVA"
echo "   - Acesse: Início → Questões"
echo "   - Crie questões com alternativas"
echo "   - Configure: Modo de Alternativas = POTENCIA_2"
echo "   - Configure: Modo de Avaliação = PROPORCIONAL ou RIGOROSO"
echo ""

echo "2️⃣  ALIMENTAR DADOS DE RESPOSTAS"
echo "   - Crie um arquivo CSV com as respostas dos alunos"
echo "   - Formato: cpf,nome,matricula,q0,q1,q2,..."
echo "   - Exemplo:"
echo "     cpf,nome,matricula,q0,q1,q2"
echo "     11111111111,João Silva,M001,5,10,3"
echo "     22222222222,Maria Santos,M002,10,10,3"
echo ""

echo "3️⃣  PROCESSAR NO FRONTEND"
echo "   - Acesse: Menu → Correção"
echo "   - Selecione a prova criada"
echo "   - Carregue o arquivo CSV"
echo "   - Clique em 'Processar'"
echo ""

echo "4️⃣  VISUALIZAR RESULTADOS"
echo "   - Veja a tabela com notas de cada aluno"
echo "   - Analise: Média, Nota Menor, Nota Maior"
echo "   - Veja distribuição por faixas"
echo ""

echo "5️⃣  BAIXAR RELATÓRIO"
echo "   - Clique em 'Baixar Relatório em CSV'"
echo "   - Arquivo terá resumo da turma"
echo "   - Pronto para importar em planilhas"
echo ""

echo "📚 Referências:"
echo "   - Documentação: ver MOTOR_CORRECAO.md"
echo "   - Exemplos: ver EXEMPLOS_CSV.md"
echo "   - API Backend: http://localhost:3000/api/correcao"
echo ""

echo "🚀 Para iniciar:"
echo "   Terminal 1: cd server && npm run dev"
echo "   Terminal 2: cd client && npm run dev"
echo ""

echo "================================"
echo "Pronto para começar! 🎉"
echo "================================"
