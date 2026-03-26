# 📱 Sistema de Provas - Frontend React

Interface web moderna para gerenciamento de provas e questões com suporte a exportação PDF dinâmica e correção automatizada.

## 🎯 Features

- ✅ **Cadastro de Questões** - Interface intuitiva com até 10 alternativas
- ✅ **Gestão de Provas** - Criar, editar e deletar provas
- ✅ **Geração de PDF** - Exportar provas com modo dinâmico (Potências de 2 ou Sequencial)
- ✅ **Modo Potências de 2** - Alternativas com valores 1, 2, 4, 8, 16 com campo de soma
- ✅ **Cabeçalho e Rodapé Fixos** - Número da prova em cada página
- ✅ **Correção Automática** - Dois modos: Rigoroso (zero erros) e Proporcional (crédito parcial)
- ✅ **Relatório de Turma** - Upload de CSV com respostas de alunos
- ✅ **Estatísticas** - Média, notas min/max, distribuição de desempenho
- ✅ **Responsive Design** - Funciona em desktop e mobile
- ✅ **Tailwind CSS** - Styling limpo e profissional

## 📁 Estrutura

```
client/src/
├── types/                      # Interfaces TypeScript
│   └── index.ts
├── services/                   # Serviços de API
│   └── api.ts
├── hooks/                      # Custom hooks
│   └── useApi.ts
├── utils/                      # Utilitários
│   └── pdfGenerator.ts        # Gerador de PDF com jsPDF
├── components/                 # Componentes React
│   ├── FormularioCadastroQuestao.tsx
│   ├── CardQuestao.tsx
│   ├── CardProva.tsx
│   ├── BotaoPDF.tsx
│   ├── ComponenteRelatorio.tsx # NOVO: Relatório de correção
│   └── index.ts
├── pages/                      # Páginas principais
│   ├── PaginaInicio.tsx
│   ├── PaginaCadastroQuestoes.tsx
│   ├── PaginaProvas.tsx
│   └── PaginaRelatorio.tsx     # NOVO: Correção e relatório
├── App.tsx                     # Componente principal
├── main.tsx                    # Entry point
├── index.css                   # Estilos globais (Tailwind)
└── index.html                  # HTML base
```

## 🚀 Setup

### Instalação

```bash
cd client
npm install
```

### Desenvolvimento

```bash
npm run dev
```

Acessa em: http://localhost:5173

### Build

```bash
npm run build
npm run preview
```

## 🎨 Componentes

### FormularioCadastroQuestao
Formulário completo para criar questões:
- Disciplina e Assunto
- Enunciado de múltiplas linhas
- Até 10 alternativas dinâmicas
- Marcar alternativas como corretas
- Validação de entrada

**Props:** Nenhuma (integrado com hook `useQuestoes`)

```tsx
<FormularioCadastroQuestao />
```

### CardQuestao
Exibe questão com diferentes formatos:
- Modo Sequencial (A, B, C, D, E)
- Modo Potências de 2 (1, 2, 4, 8, 16)
- Campo de soma para modo Potências
- Checkboxes opcionais

**Props:**
```tsx
<CardQuestao
  questao={questao}
  numero={1}
  modo={ModoAlternativas.POTENCIA_2}
  somaEsperada={10}
  comCheckbox={true}
  onSomar={(soma) => console.log(soma)}
/>
```

### BotaoPDF
Gera e faz download de PDF:
- Detecção automática do modo de alternativas
- Cabeçalho e rodapé com número da prova
- Layout responsivo

**Props:**
```tsx
<BotaoPDF prova={prova} tipoExportacao="prova" />
```

### CardProva
Card para exibição de prova:
- Informações da prova
- Data início/fim
- Modo de alternativas
- Botão de PDF
- Ações (editar, deletar)

## 📄 Geração de PDF

### Estrutura do PDF Gerado

```
┌────────────────────────────────┐
│ TÍTULO DA PROVA                │
│ Descricão                      │
│ ID: PROVA123... Modo: Potências│
├────────────────────────────────┤
│ 1. Primeira Questão            │
│    1. Alternativa A            │ ☐
│    2. Alternativa B            │ ☐
│    4. Alternativa C            │ ☐
│    8. Alternativa D            │ ☐
│   16. Alternativa E            │ ☐
│    Soma esperada: ____         │
│                                │
├────────────────────────────────┤
│ Prova: PROVA123  Página 1      │
└────────────────────────────────┘
```

### Modo Potências de 2

```typescript
// Alternativas mostram potências
1. Opção A
2. Opção B
4. Opção C
8. Opção D
16. Opção E

// Campo de soma no final de cada questão
Soma esperada: ____
```

### Modo Sequencial

```typescript
// Alternativas mostram letras
A. Opção A
B. Opção B
C. Opção C
D. Opção D
E. Opção E
```

## 🔌 Integração com API

### Configuração

A API é acessada via `http://localhost:3000/api`

Configure no arquivo `src/services/api.ts`:

```typescript
const API_BASE_URL = 'http://localhost:3000/api';
```

### Serviços Disponíveis

```typescript
// Questões
await questaoService.criar(dados);
await questaoService.listar(filtros);
await questaoService.obter(id);
await questaoService.deletar(id);

// Provas
await provaService.criar(dados);
await provaService.listar(ativas);
await provaService.obter(id);
await provaService.deletar(id);
await provaService.gerarCSVGabarito(id);
```

## 🎨 Tailwind CSS

Cores personalizadas utilizadas:

- **Indigo** - Principal (600, 700)
- **Blue** - Secundária (500, 600)
- **Green** - Sucesso (50, 100, 600, 700)
- **Red** - Erro (50, 100, 500, 600, 700)

### Classes Customizadas

Nenhuma classe customizada de Tailwind foi criada. Usando apenas utilidades padrão.

## 🪝 Custom Hooks

### useQuestoes

```typescript
const { questoes, loading, error, listar, criar, deletar } = useQuestoes();

// Listar questões
await listar({ disciplina: 'Matemática' });

// Criar questão
await criar({
  disciplina: 'Matemática',
  assunto: 'Exponencial',
  enunciado: 'Qual é 2^5?',
  alternativas: [...],
  pontuacaoMaxima: 10
});
```

### useProvas

```typescript
const { provas, loading, error, listar, criar, deletar, obter } = useProvas();

// Similar a useQuestoes
```

## 📱 Responsividade

- **Desktop**: Layout em 2 colunas
- **Tablet**: Layout em 1-2 colunas
- **Mobile**: Layout stackado

Utiliza Tailwind breakpoints:
- `md:` para medium (768px+)
- `lg:` para large (1024px+)

## 🗂️ Arquivo de Índice

Para facilitar imports:

```typescript
// Em vez de:
import { FormularioCadastroQuestao } from '../components/FormularioCadastroQuestao';

// Use:
import { FormularioCadastroQuestao } from '../components';
```

## 🔐 Tratamento de Erros

Todos os componentes mostram mensagens de erro:

```tsx
{error && (
  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
    <p className="text-red-700">Erro: {error}</p>
  </div>
)}
```

## 📦 Dependências Principais

- **react** ^18.2.0 - Biblioteca UI
- **typescript** ^5.3.3 - Tipagem estática
- **tailwindcss** ^3.4.1 - CSS framework
- **lucide-react** ^0.292.0 - Ícones
- **jspdf** ^2.5.1 - Geração de PDF
- **vite** ^5.0.8 - Build tool

## 🔍 Debugging

### Logs de Desenvolvimento

Para ativar logs de debug:

```typescript
// Em src/services/api.ts
const DEBUG = true; // Ativa logs

if (DEBUG) console.log('Requisição:', response);
```

## 📖 Próximos Passos

- [ ] Integrar React Router para navegação
- [ ] Adicionar autenticação
- [ ] Implementar dark mode
- [ ] Adicionar temas customizáveis
- [ ] Suporte para edição de provas
- [ ] Preview em tempo real do PDF

## 🚀 Deployment

### Vercel (Recomendado)

```bash
# Instalar CLI
npm install -g vercel

# Fazer deploy
vercel
```

### Netlify

```bash
npm run build
# Fazer upload da pasta 'dist'
```

### Build Estático

```bash
npm run build
# Gera pasta 'dist/' com arquivos estáticos
```

## 📞 Suporte

Para dúvidas sobre a integração com backend, consulte:
- [Backend README](../server/README.md)
- [Tipos Compartilhados](./src/types/index.ts)
- [Serviço de API](./src/services/api.ts)

---

**Desenvolvido com ❤️ para Sistema de Provas - 2026**
