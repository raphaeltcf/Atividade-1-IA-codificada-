# 🚀 Quick Start - Docker

Comece com Docker em 2 minutos.

## Pré-requisito

- Docker instalado ([Download](https://docker.com))

## Iniciar Agora

### Opção 1: Script Automático (Recomendado)

```bash
bash docker-setup.sh
```

Isso vai:
- ✅ Verificar Docker
- ✅ Build das imagens
- ✅ Iniciar containers
- ✅ Exibir URLs de acesso

### Opção 2: Comando Único

```bash
npm run docker:up
```

### Opção 3: Menu Interativo

```bash
bash docker-start.sh
```

## 🌐 Acessar

Após iniciar (espere ~30 segundos):

```
Frontend:  http://localhost
API:       http://localhost:3000
API Health: http://localhost:3000/api/health
```

## 📊 Ver Status

```bash
npm run docker:logs
```

## 🛑 Parar

```bash
npm run docker:down
```

## 💡 Próximos Passos

1. Criar questões: Menu → Questões
2. Criar provas: Menu → Provas
3. Corrigir: Menu → Correção
4. Exportar PDF: Card da Prova → Gerar PDF

## 🆘 Problemas?

**Erro: "Docker is not installed"**
→ [Instale Docker](https://docker.com)

**Erro: "Port 80 already in use"**
→ Feche outro servidor na porta 80 ou edite `docker-compose.yml`

**Containers com erro**
→ `npm run docker:logs` para ver erro

**Blank page no frontend**
→ Aguarde o build completar (primeira vez leva tempo)

## 📚 Documentação

- [DOCKER.md](./DOCKER.md) - Documentação completa
- [ENVIRONMENT.md](./ENVIRONMENT.md) - Variáveis de ambiente
- [DOCKER_COMPOSE_EXAMPLES.md](./DOCKER_COMPOSE_EXAMPLES.md) - Exemplos avançados

## 🔒 Desenvolvimento Local vs Docker

### Desenvolvimento Local (Sem Docker)

```bash
npm run dev
# Acessa: http://localhost:5173 (frontend)
#         http://localhost:3000 (api)
```

✅ Mais rápido  
✅ Hot reload automático  
❌ Precisa Node.js instalado  

### Docker

```bash
npm run docker:up
# Acessa: http://localhost (frontend)
#         http://localhost:3000 (api)
```

✅ Ambiente isolado  
✅ Produção-like  
✅ Sem dependências locais  
❌ Um pouco mais lento  

---

**Pronto? Comece agora:** `bash docker-setup.sh` 🎉
