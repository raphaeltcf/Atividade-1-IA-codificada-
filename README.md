# Sistema de Provas - Monorepo

Projeto monorepo para um sistema de avaliação online com arquitetura moderna.

## 📋 Estrutura do Projeto

```
sistema/
├── server/               # Backend Node.js + Express + TypeScript
│   ├── src/
│   │   └── index.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── dist/
├── client/               # Frontend React + Vite + TypeScript
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── dist/
├── tests/
│   └── features/         # Arquivos Gherkin (.feature)
│       └── exemplo.feature
└── package.json          # Root workspace
```

## 🚀 Instalação e Setup

### Pré-requisitos
- Node.js 18+
- npm 9+

### Comandos de Instalação

```bash
# Navegar para a pasta do projeto
cd sistema

# Instalar dependências em todas as workspaces
npm install
```

## 📦 Dependências

### Server
- **express**: Framework web
- **cors**: Middleware CORS
- **typescript**: Tipagem estática
- **tsx**: Executor TypeScript para desenvolvimento

### Client
- **react**: Biblioteca UI
- **typescript**: Tipagem estática
- **vite**: Build tool moderno
- **tailwindcss**: Framework CSS
- **lucide-react**: Biblioteca de ícones

## 🔧 Scripts Disponíveis

### Development

```bash
# Iniciar servidor em desenvolvimento
cd server && npm run dev

# Iniciar cliente em desenvolvimento
cd client && npm run dev

# Ambos simultaneamente (requer 2 terminais)
```

### Build

```bash
# Build do servidor
cd server && npm run build

# Build do cliente
cd client && npm run build
```

### Production

```bash
# Iniciar servidor built
cd server && npm start

# Preview do cliente built
cd client && npm run preview
```

### Testing

```bash
# Testes no servidor
cd server && npm test

# Testes no cliente
cd client && npm test
```

## 🌐 Portas Padrão

- **Server**: http://localhost:3000
- **Client**: http://localhost:5173

O cliente está configurado com proxy para `/api` automaticamente.

## 📝 Testes BDD (Gherkin)

Os arquivos `.feature` estão em `tests/features/`.

Para executar os testes com Cucumber ou Playwright BDD, configure conforme necessário.

## 📖 Documentação

- [TypeScript Docs](https://www.typescriptlang.org/docs/)
- [Express Docs](https://expressjs.com/)
- [React Docs](https://react.dev/)
- [Vite Docs](https://vitejs.dev/)
- [Tailwind Docs](https://tailwindcss.com/docs)

---

**Desenvolvido como Sistema de Provas - Monorepo**
