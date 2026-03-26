# 🚀 Sistema de Provas - Guia Completo

## 📋 Visão Geral

Sistema monorepo para criação, gestão e correção de provas online com suporte a:
- ✅ Modo **Potências de 2** (alternativas com valores 1, 2, 4, 8, 16)
- ✅ Correção **Proporcional** (pontos parciais)
- ✅ Geração de **PDF** dinâmica
- ✅ Embaralhamento de questões and alternativas
- ✅ API RESTful robusta

## 📁 Estrutura do Projeto

```
sistema/
├── server/                     # Backend Node.js + Express + TypeScript
│   ├── src/
│   │   ├── types/              # Interfaces TypeScript
│   │   ├── services/           # Lógica de negócio
│   │   ├── controllers/        # Handlers HTTP
│   │   ├── routes/             # Rotas Express
│   │   ├── utils/              # Utilitários (binário, shuffle)
│   │   ├── index.ts            # Servidor
│   │   └── examples.ts         # Exemplos de uso
│   ├── package.json
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   └── README.md
│
├── client/                     # Frontend React + Vite + Tailwind
│   ├── src/
│   │   ├── types/              # Interfaces compartilhadas
│   │   ├── services/           # Serviços de API
│   │   ├── hooks/              # Custom hooks
│   │   ├── components/         # Componentes React
│   │   ├── pages/              # Páginas principais
│   │   ├── utils/              # Gerador de PDF
│   │   ├── App.tsx             # App principal
│   │   └── main.tsx            # Entry point
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── README.md
│
├── tests/
│   └── features/               # Arquivos Gherkin (BDD)
│       ├── exemplo.feature
│       └── provas.feature
│
├── package.json                # Root workspace
└── README.md
```

## 🚀 Quick Start

### 1. Instalação

```bash
# Clonar/navegar para o projeto
cd /home/rapha/Documentos/projects/ATV1/sistema

# Instalar dependências de todas as workspaces
npm install
```

### 2. Iniciar Backend

```bash
cd server

# Dev com hot reload
npm run dev

# Ou em um novo terminal com tsx
npx tsx watch src/index.ts
```

Servidor roda em: **http://localhost:3000**

Endpoints:
- Health Check: http://localhost:3000/api/health
- Questões: http://localhost:3000/api/questoes
- Provas: http://localhost:3000/api/provas

### 3. Iniciar Frontend

```bash
cd ../client

# Development
npm run dev
```

Aplicação roda em: **http://localhost:5173**

### 4. Executar Exemplos (Opcional)

```bash
cd server

# Roda exemplos de uso do sistema
npm run examples
```

## 🔧 Configuração

### Backend (.env)

```bash
# server/.env
PORT=3000
NODE_ENV=development
```

### Frontend (.env)

```bash
# client/.env
VITE_API_URL=http://localhost:3000/api
```

## 📊 Sistema de Potências de 2

### Conceito

Cada alternativa possui um valor de potência de 2:

```
A = 2^0 = 1
B = 2^1 = 2
C = 2^2 = 4
D = 2^3 = 8
E = 2^4 = 16
```

### Exemplo Prático

**Questão:** "Selecione as respostas corretas"
- Respostas corretas: B e D = 2 + 8 = **10**
- Respondido pelo aluno: B, C, D = 2 + 4 + 8 = **14**
- Acertos: 2 de 2 alternativas = **100%**
- Pontos ganhos: 100% × 10 = **10 pontos**

## 📄 Geração de PDF

### Formato do PDF

O PDF gerado inclui:
1. **Cabeçalho** - Título, descrição, modo e ID da prova
2. **Questões** - Com alternativas formatadas dinamicamente
3. **Campo de Soma** - Apenas para modo Potências de 2
4. **Rodapé Fixo** - ID da prova e número da página

### Modo Potências de 2

```
Questão 1: Qual é 2^5?
   1. 16           ☐
   2. 32           ☐
   4. 64           ☐
   8. 128          ☐
  16. 256          ☐

Soma esperada: ____
```

### Modo Sequencial

```
Questão 1: Qual é 2^5?
   A. 16           ☐
   B. 32           ☐
   C. 64           ☐
   D. 128          ☐
   E. 256          ☐
```

## 🔄 Fluxo Completo de Uso

### 1. Cadastro de Questão

```
[Frontend] → [Formulário] → POST /api/questoes → [Backend]
                              ↓
                         Valida & Salva
                              ↓
                    Retorna Questão com ID
```

### 2. Criação de Prova

```
[Frontend] → [Seleção de Questões] → POST /api/provas → [Backend]
                                        ↓
                                   Prepara:
                                   - Calcula gabarito (soma binária)
                                   - Embaralha questões
                                   - Embaralha alternativas
                                        ↓
                                   Retorna Prova
```

### 3. Geração de PDF

```
[Frontend] → [Componente BotaoPDF] → gerarPDFProva()
                                        ↓
                                   Usa jsPDF para:
                                   - Renderizar questões
                                   - Formatar alternativas (1,2,4... ou A,B,C...)
                                   - Adicionar cabeçalho/rodapé
                                   - Gerar Blob
                                        ↓
                                   Download PDF
```

### 4. Correção de Prova

```
[Frontend] → [Respostas do Aluno] → POST /api/provas/:id/corrigir → [Backend]
                                        ↓
                                   Calcula para cada questão:
                                   - Taxa de acerto
                                   - Pontos ganhos
                                   - Status (Aprovado/Reprovado)
                                        ↓
                                   Retorna ResultadoProva
```

## 📚 Exemplos de API

### Criar Questão

```bash
curl -X POST http://localhost:3000/api/questoes \
  -H "Content-Type: application/json" \
  -d '{
    "disciplina": "Matemática",
    "assunto": "Exponencial",
    "enunciado": "Qual é 2^5?",
    "alternativas": [
      { "texto": "16", "ehCorreta": false },
      { "texto": "32", "ehCorreta": true },
      { "texto": "64", "ehCorreta": false }
    ],
    "pontuacaoMaxima": 10
  }'
```

### Criar Prova

```bash
curl -X POST http://localhost:3000/api/provas \
  -H "Content-Type: application/json" \
  -d '{
    "titulo": "Avaliação Exponencial",
    "descricao": "Prova de Matemática",
    "dataInicio": "2026-03-25T09:00:00Z",
    "dataFim": "2026-03-25T11:00:00Z",
    "modoAlternativas": "POTENCIA_2",
    "modoAvaliacao": "PROPORCIONAL",
    "questoesIds": ["Q123", "Q456"],
    "embaralharQuestoes": true,
    "embaralharAlternativas": true
  }'
```

### Gerar CSV Gabarito

```bash
curl http://localhost:3000/api/provas/PROVA123/gabarito/csv \
  -o gabarito.csv
```

### Corrigir Prova

```bash
curl -X POST http://localhost:3000/api/provas/PROVA123/corrigir \
  -H "Content-Type: application/json" \
  -d '{
    "alunoId": "aluno123",
    "respostas": [
      { "questaoId": "Q123", "valorResposta": 2 },
      { "questaoId": "Q456", "valorResposta": 5 }
    ]
  }'
```

## 🧪 Testes

### Backend

```bash
cd server

# Executar testes
npm run test

# Testes com observação
npm run test -- --watch
```

### Testes Gherkin (BDD)

Arquivos de teste em português em `tests/features/`:
- `exemplo.feature` - Exemplos básicos
- `provas.feature` - Cenários completos

## 🏗️ Arquitetura

### Backend

- **Services** - Lógica de negócio isolada
- **Controllers** - Handlers HTTP
- **Routes** - Endpoints Express
- **Types** - Interfaces TypeScript
- **Utils** - Funções auxiliares (binário, shuffle)

### Frontend

- **Pages** - Componentes de página
- **Components** - Componentes reutilizáveis
- **Hooks** - Lógica de estado e side effects
- **Services** - Chamadas de API
- **Utils** - Geradores (PDF)
- **Types** - Interfaces compartilhadas

## 🔐 Segurança

- ✅ Validação de entrada no backend
- ✅ Tipos TypeScript em ambos os lados
- ✅ Tratamento de erros robusto
- ✅ CORS configurado
- ⚠️ Autenticação não implementada (próxima versão)

## 📈 Performance

- ✅ Shuffle eficiente (Fisher-Yates)
- ✅ Lazy loading de questões
- ✅ Armazenamento em memória (cache)
- ✅ PDF gerado no cliente (sem servidor)
- 🔜 Paginação de questões

## 🚀 Deploy

### Heroku (Backend)

```bash
cd server
heroku create app-name
git push heroku main
```

### Vercel (Frontend)

```bash
cd client
npm run build
vercel deploy --prod
```

## 📖 Documentação Adicional

- [Backend README](./server/README.md)
- [Frontend README](./client/README.md)
- [Testes Gherkin](./tests/features/provas.feature)

## 🔧 Troubleshooting

### Porta 3000 já em uso

```bash
# Matar processo na porta 3000
lsof -i :3000
kill -9 <PID>

# Ou usar porta diferente
PORT=3001 npm run dev
```

### Erro de CORS

Verificar se `Access-Control-Allow-Origin` está configurado no servidor.

### PDF não gera

Verificar console de erro do navegador e logs do backend.

## 📝 Checklist de Desenvolvimento

- [x] Interfaces TypeScript
- [x] Serviços de API (backend)
- [x] Controladores HTTP
- [x] Geração de PDF
- [x] Componentes React
- [x] Hooks customizados
- [x] Páginas principais
- [ ] Autenticação
- [ ] Banco de dados (agora em memória)
- [ ] Testes E2E
- [ ] Dark mode

## 💡 Ideias Futuras

- Suporte a múltiplos idiomas
- Análise de desempenho do aluno
- Sistema de pontuação customizável
- Prova ao vivo com tempo limite
- Integração com plataformas de LMS
- App mobile nativa
- Editor visual de questões
- Template de provas

## 👥 Contribuição

Este é um projeto de demonstração. Para contribuições:
1. Fork do repositório
2. Criar branch (`git checkout -b feature/AmazingFeature`)
3. Commit (`git commit -m 'Add feature'`)
4. Push (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📄 Licença

MIT License

## 📧 Suporte

Para dúvidas ou problemas, abra uma issue ou entre em contato.

---

**Desenvolvido em 25 de março de 2026**
**Sistema de Provas - Agente de Desenvolvimento** 🚀
