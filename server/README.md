# 📚 Sistema de Provas - Backend API

API backend para gestão, correção e geração de provas com suporte a alternativas em potências de 2.

## 🎯 Features

- ✅ **Gestão de Questões**: CRUD completo com suporte a múltiplas disciplinas
- ✅ **Modo Potência de 2**: Alternativas identificadas como 2^0=1, 2^1=2, 2^2=4, etc.
- ✅ **Cálculo de Gabarito Binário**: Soma das alternativas corretas
- ✅ **Embaralhamento** (Shuffle): Questões e alternativas sem perder referência do gabarito
- ✅ **Correção Proporcional**: Aluno ganha pontos parciais por acertos
- ✅ **Exportação CSV**: Gabarito em arquivo CSV
- ✅ **API RESTful**: Endpoints bem documentados

## 📁 Estrutura do Projeto

```
server/
├── src/
│   ├── types/              # Interfaces TypeScript
│   │   └── index.ts        # Todas as interfaces
│   ├── services/           # Lógica de negócio
│   │   ├── questaoService.ts
│   │   ├── provaService.ts
│   │   └── gabaritoService.ts
│   ├── utils/              # Utilitários
│   │   ├── binaryUtils.ts  # Cálculos de potência de 2
│   │   └── shuffleUtil.ts  # Embaralhamento Fisher-Yates
│   ├── controllers/        # Handlers HTTP
│   │   ├── questaoController.ts
│   │   └── provaController.ts
│   ├── routes/             # Rotas Express
│   │   ├── questoes.ts
│   │   └── provas.ts
│   ├── index.ts            # Servidor principal
│   └── examples.ts         # Exemplos de uso
├── dist/                   # Output compilado
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 Setup e Instalação

### Pré-requisitos
- Node.js 18+
- npm 9+

### Instalação

```bash
cd server
npm install
```

## 🔧 Comandos

```bash
# Desenvolvimento (com hot reload)
npm run dev

# Build para produção
npm run build

# Iniciar servidor built
npm start

# Rodar exemplos de uso
npm run examples

# Testes
npm run test
```

## 📚 API Endpoints

### Questões

#### Criar Questão
```http
POST /api/questoes
Content-Type: application/json

{
  "disciplina": "Matemática",
  "assunto": "Exponencial",
  "enunciado": "Qual é 2^5?",
  "alternativas": [
    { "texto": "16", "ehCorreta": false },
    { "texto": "32", "ehCorreta": true },
    { "texto": "64", "ehCorreta": false },
    { "texto": "128", "ehCorreta": false },
    { "texto": "256", "ehCorreta": false }
  ],
  "pontuacaoMaxima": 10
}
```

#### Listar Questões
```http
GET /api/questoes
GET /api/questoes?disciplina=Matemática
GET /api/questoes?assunto=Exponencial
```

#### Obter Questão
```http
GET /api/questoes/Q1234567890
```

#### Atualizar Questão
```http
PUT /api/questoes/Q1234567890
Content-Type: application/json

{
  "enunciado": "Novo enunciado"
}
```

#### Deletar Questão
```http
DELETE /api/questoes/Q1234567890
```

#### Obter Gabarito Questão
```http
GET /api/questoes/Q1234567890/gabarito
```

### Provas

#### Criar Prova
```http
POST /api/provas
Content-Type: application/json

{
  "titulo": "Avaliação Exponencial",
  "descricao": "Prova de Matemática",
  "dataInicio": "2026-03-25T09:00:00Z",
  "dataFim": "2026-03-25T11:00:00Z",
  "modoAlternativas": "POTENCIA_2",
  "modoAvaliacao": "PROPORCIONAL",
  "questoesIds": ["Q1", "Q2", "Q3"],
  "embaralharQuestoes": true,
  "embaralharAlternativas": true
}
```

#### Listar Provas
```http
GET /api/provas
GET /api/provas?ativas=true
```

#### Obter Prova
```http
GET /api/provas/PROVA1234567890
```

#### Adicionar Questão à Prova
```http
POST /api/provas/PROVA1234567890/questoes
Content-Type: application/json

{
  "questaoId": "Q9876543210"
}
```

#### Remover Questão da Prova
```http
DELETE /api/provas/PROVA1234567890/questoes/Q9876543210
```

#### Obter Gabarito Prova
```http
GET /api/provas/PROVA1234567890/gabarito
```

#### Gerar CSV Gabarito
```http
GET /api/provas/PROVA1234567890/gabarito/csv
```

#### Corrigir Prova
```http
POST /api/provas/PROVA1234567890/corrigir
Content-Type: application/json

{
  "alunoId": "aluno123",
  "respostas": [
    {
      "questaoId": "Q1",
      "valorResposta": 2
    },
    {
      "questaoId": "Q2",
      "valorResposta": 5
    }
  ]
}
```

#### Atualizar Prova
```http
PUT /api/provas/PROVA1234567890
Content-Type: application/json

{
  "titulo": "Novo Título"
}
```

#### Deletar Prova
```http
DELETE /api/provas/PROVA1234567890
```

## 🧮 Sistema de Potências de 2

### Conceito

No modo **POTENCIA_2**, cada alternativa tem um valor de potência:

| Alternativa | Índice | Valor |
|---|---|---|
| A | 0 | 2^0 = 1 |
| B | 1 | 2^1 = 2 |
| C | 2 | 2^2 = 4 |
| D | 3 | 2^3 = 8 |
| E | 4 | 2^4 = 16 |

### Exemplo

Se uma questão tem respostas corretas **B e D**:
- B = 2^1 = 2
- D = 2^3 = 8
- **Soma Esperada = 2 + 8 = 10**

Se o aluno seleciona **A, B e D**:
- A = 2^0 = 1
- B = 2^1 = 2
- D = 2^3 = 8
- **Soma Respondida = 1 + 2 + 8 = 11**

Taxa de acerto = 2 alternativas corretas / 2 esperadas = 100%

## 📊 Modo de Avaliação Proporcional

No modo **PROPORCIONAL**, o aluno ganha pontos proporcionais ao acerto:

### Fórmula
```
Taxa de Acerto = Alternativas Corretas / Total de Alternativas Esperadas
Pontos Ganhos = Taxa de Acerto × Pontuação Máxima
```

### Exemplo
- Questão com 10 pontos
- Esperado: B, C (2 alternativas = 100%)
- Respondido: B (1 alternativa = 50%)
- Pontos Ganhos: 0.5 × 10 = 5 pontos

## 🔀 Sistema de Shuffle (Embaralhamento)

### Fisher-Yates Shuffle

Algoritmo para embaralhar questões e alternativas mantendo integridade do gabarito:

```typescript
// Antes do shuffle
Questões: [Q1, Q2, Q3, Q4]
Alternativas de Q1: [A, B, C, D, E]

// Depois do shuffle
Questões: [Q3, Q1, Q4, Q2]  // Ordem aleatória
Alternativas de Q1: [C, E, A, D, B]  // Ordem aleatória

// Gabarito permanece intacto
Gabarito original Q1: B (índice 1) = 2
```

### Mapeamento de Integridade

```typescript
interface MapeamentoShuffle {
  indiceOriginal: number;   // Posição antes do shuffle
  indiceNovaPos: number;    // Posição depois do shuffle
}
```

## 📋 Geração de CSV

### Exemplo de Arquivo Gerado

```csv
# Gabarito da Prova - Avaliação Exponencial
# ID da Prova: PROVA1234567890
# Data de Criação: 2026-03-25T10:00:00.000Z
# Modo de Alternativas: POTENCIA_2
# Modo de Avaliação: PROPORCIONAL
# Soma Total Esperada: 25

ID_Questao,Respostas_Corretas,Soma_Esperada,Pontuacao_Maxima
"Q1","B",2,10
"Q2","A, C",5,10
"Q3","D",8,10
"Q4","B, D",10,10

# Total de Questões: 4
# Soma Total Esperada: 25
```

## 🧪 Exemplos de Uso

### Executar exemplos
```bash
npm run examples
```

### Exemplo de Código

```typescript
import * as questaoService from './services/questaoService.js';
import * as provaService from './services/provaService.js';
import * as gabaritoService from './services/gabaritoService.js';
import { ModoAlternativas, ModoAvaliacao } from './types/index.js';

// 1. Criar questão
const questao = questaoService.criarQuestao({
  disciplina: 'Matemática',
  assunto: 'Exponencial',
  enunciado: 'Qual é 2^5?',
  alternativas: [
    { texto: '16', ehCorreta: false },
    { texto: '32', ehCorreta: true },
    { texto: '64', ehCorreta: false },
    { texto: '128', ehCorreta: false },
    { texto: '256', ehCorreta: false }
  ],
  pontuacaoMaxima: 10
});

// 2. Criar prova com modo potência de 2
const prova = provaService.criarProva({
  titulo: 'Avaliação Exponencial',
  descricao: 'Prova de Matemática',
  dataInicio: new Date(),
  dataFim: new Date(Date.now() + 2 * 60 * 60 * 1000),
  modoAlternativas: ModoAlternativas.POTENCIA_2,
  modoAvaliacao: ModoAvaliacao.PROPORCIONAL,
  questoesIds: [questao.id],
  embaralharQuestoes: true,
  embaralharAlternativas: true
});

// 3. Gerar gabarito CSV
const dados = gabaritoService.prepararDadosGabaritoCSV(prova.id);
const { conteudo, nomeArquivo } = gabaritoService.exportarCSVGabaritoParaArquivo(dados);
console.log(`Gabarito salvo em: ${nomeArquivo}`);

// 4. Corrigir prova
const resultado = gabaritoService.corrigirProva(prova.id, 'aluno123', [
  { questaoId: questao.id, valorResposta: 2 }
]);
console.log(`Pontuação: ${resultado.pontuacaoTotal}/${resultado.pontuacaoMaxima}`);
```

## 🔒 Validações

- ✅ Questão deve ter pelo menos 2 alternativas
- ✅ Questão deve ter no máximo 10 alternativas
- ✅ Questão deve ter pelo menos 1 alternativa marcada como correta
- ✅ Pontuação máxima deve ser > 0
- ✅ Data de término deve ser > data de início
- ✅ Soma binária validada para número de alternativas

## 📦 Dependências Principais

- **express**: Framework web
- **cors**: Middleware CORS
- **typescript**: Tipagem estática
- **@types/express**: Tipos para Express
- **tsx**: Executor TypeScript para desenvolvimento

## 🔌 Ports

- **Servidor**: http://localhost:3000
- **Documentação**: http://localhost:3000
- **Health Check**: http://localhost:3000/api/health

## 📖 Referências

- [Express.js Documentation](https://expressjs.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [RESTful API Design](https://restfulapi.net/)

---

**Desenvolvido para Sistema de Provas - 2026**
