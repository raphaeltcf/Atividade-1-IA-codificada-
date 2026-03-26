# Motor de Correção - Documentação Completa

## 📖 Visão Geral

O motor de correção implementa dois modos de avaliação para o sistema de provas:

1. **Modo Rigoroso** - Se qualquer bit (alternativa) estiver errado, a nota da questão é 0
2. **Modo Proporcional** - Calcula a proporção de alternativas corretas sobre o total

## 🎯 Modo Rigoroso

### Funcionamento
```
Se: soma_respondida == soma_esperada
  Então: 100% dos pontos
Senão: 0% dos pontos
```

### Exemplo
```
Questão: Q1
Esperado: 10 (A=1, D=8 → 1+8=9... nope, let's fix this)

Acualmente esperado é: 10 (que pode ser C=4 + C não existe, let me use: B=2 + D=8 = 10)

Respondido: 10 (aluno acertou)
Resultado: 100 pontos (100%)

Respondido: 5 (aluno errou)
Resultado: 0 pontos (0%) ← MODO RIGOROSO: NADA DE CRÉDITO PARCIAL
```

### Quando usar
- Provas com respostas binária (certo/errado)
- Avaliações seletivas onde precisão total é o objetivo
- Testes onde não há espaço para erros

## 🎯 Modo Proporcional (Por Alternativa)

### Funcionamento
```
Taxa de Acerto = (alternativas corretas) / (total de alternativas)
Pontos = Taxa × Pontuação Máxima
```

Aqui, "correto" significa:
- Alternativa foi selecionada E deveria ter sido ✓
- Alternativa NÃO foi selecionada E NÃO deveria ter sido ✓

### Exemplo Detalhado

**Questão com 5 alternativas (A, B, C, D, E)**
- Esperado: A (1) + C (4) = 5 (2 alternativas corretas)
- Pontuação máxima: 100 pontos

#### Aluno 1: Resposta Perfeita
```
Respondido: A (1) + C (4) = 5
Análise:
  - A: Deve sim, respondeu sim ✓
  - B: Deve não, respondeu não ✓
  - C: Deve sim, respondeu sim ✓
  - D: Deve não, respondeu não ✓
  - E: Deve não, respondeu não ✓
Taxa: 5/5 = 100%
Pontos: 100
```

#### Aluno 2: Resposta Parcial
```
Respondido: A (1) + B (2) = 3
Análise:
  - A: Deve sim, respondeu sim ✓
  - B: Deve não, respondeu sim ✗
  - C: Deve sim, respondeu não ✗
  - D: Deve não, respondeu não ✓
  - E: Deve não, respondeu não ✓
Taxa: 3/5 = 60%
Pontos: 60
```

#### Aluno 3: Resposta Incorreta
```
Respondido: B (2) = 2
Análise:
  - A: Deve sim, respondeu não ✗
  - B: Deve não, respondeu sim ✗
  - C: Deve sim, respondeu não ✗
  - D: Deve não, respondeu não ✓
  - E: Deve não, respondeu não ✓
Taxa: 2/5 = 40%
Pontos: 40
```

### Quando usar
- Provas com múltiplas respostas possíveis
- Avaliações que reconhecem conhecimento parcial
- Feedback mais detalhado sobre erros

## 🔧 API de Correção

### Backend Endpoints

#### POST `/api/correcao/processar`
Processa todas as respostas de uma turma e retorna um relatório.

**Request Body:**
```json
{
  "provaId": "id-da-prova",
  "csvRespostas": "cpf,nome,matricula,q0,q1,q2\n11111111111,João,M001,5,10,3\n..."
}
```

**Response:**
```json
{
  "sucesso": true,
  "relatorio": {
    "provaId": "id-da-prova",
    "titulProva": "Prova de Matemática",
    "modo": "PROPORCIONAL",
    "totalAlunos": 30,
    "mediaGeral": 72.5,
    "notaMenor": 15,
    "notaMaior": 100,
    "resultados": [
      {
        "cpf": "11111111111",
        "nome": "João Silva",
        "matricula": "M001",
        "pontuacaoTotal": 85,
        "pontuacaoMaxima": 100,
        "percentualAcerto": 0.85,
        "status": "APROVADO"
      }
    ]
  }
}
```

#### POST `/api/correcao/gerar-relatorio`
Gera um arquivo CSV com o relatório completo.

**Request Body:**
```json
{
  "provaId": "id-da-prova",
  "csvRespostas": "..."
}
```

**Response:** Arquivo CSV binário

## 📊 Formato do CSV de Entrada

### Estrutura
```
cpf,nome,matricula,q0,q1,q2,...,qN
11111111111,João Silva,M001,5,10,8,...,15
22222222222,Maria Santos,M002,10,10,10,...,31
```

### Detalhes
- **cpf**: CPF do aluno (obrigatório, use formato sem máscara)
- **nome**: Nome completo do aluno (obrigatório)
- **matricula**: Matrícula/ID do aluno (opcional)
- **qX**: Resposta para questão X (número = soma binária)

### Exemplo Real
```
cpf,nome,matricula,q0,q1,q2,q3
11111111111,João Silva,M001,5,10,3,8
22222222222,Maria Santos,M002,10,10,3,10
33333333333,Pedro Costa,M003,0,5,0,4
44444444444,Ana Oliveira,M004,10,0,3,0
55555555555,Carlos Mendes,M005,5,10,3,8
```

## 📋 Formato do CSV de Saída (Relatório)

```
# Relatório de Correção - Prova de Matemática
# Prova ID: prova-123
# Modo de Avaliação: PROPORCIONAL
# Total de Alunos: 5
# Média Geral: 72.5
# Nota Menor: 15
# Nota Maior: 100

CPF,Nome,Matricula,Nota,Máxima,Percentual,Status
"11111111111","João Silva","M001",85,100,85%,APROVADO
"22222222222","Maria Santos","M002",100,100,100%,APROVADO
"33333333333","Pedro Costa","M003",15,100,15%,REPROVADO
"44444444444","Ana Oliveira","M004",20,100,20%,REPROVADO
"55555555555","Carlos Mendes","M005",85,100,85%,APROVADO

# Distribuição de Notas
# Faixa 0-20%: 2 alunos
# Faixa 21-40%: 0 alunos
# Faixa 41-60%: 0 alunos
# Faixa 61-80%: 0 alunos
# Faixa 81-100%: 3 alunos
```

## 🔍 Calculando Somas Binárias

### Alternativas
```
A = 2^0 = 1
B = 2^1 = 2
C = 2^2 = 4
D = 2^3 = 8
E = 2^4 = 16
F = 2^5 = 32
```

### Combinações
```
A + B     = 1 + 2   = 3
A + C     = 1 + 4   = 5
A + D     = 1 + 8   = 9
B + C     = 2 + 4   = 6
B + D     = 2 + 8   = 10
C + D     = 4 + 8   = 12
A + B + C = 1+2+4   = 7
```

## 💻 Usando no Frontend

### Upload e Processamento
```typescript
import { correcaoService } from './services/api';

// Ler arquivo CSV
const file = event.target.files[0];
const csvContent = await file.text();

// Processar respostas
const relatorio = await correcaoService.processarTurma(provaId, csvContent);

// Exibir resultados
console.log(`Média da turma: ${relatorio.mediaGeral}`);
relatorio.resultados.forEach(resultado => {
  console.log(`${resultado.nome}: ${resultado.pontuacaoTotal}/100`);
});
```

## 📈 Análise e Interpretação

### Estatísticas Automáticas
- ✓ Média geral da turma
- ✓ Nota maior e menor
- ✓ Distribuição por faixas
- ✓ Contagem de aprovados/em análise/reprovados

### Critérios de Status
```
Percentual >= 70% → APROVADO ✓
40% <= Percentual < 70% → EM_ANALISE ⚠
Percentual < 40% → REPROVADO ✗
```

## 🚀 Fluxo Completo

1. **Criar Prova**
   - Defina modo: POTENCIA_2 ou SEQUENCIAL
   - Defina modo de avaliação: RIGOROSO ou PROPORCIONAL
   - Adicione questões

2. **Alunos Respondem**
   - Cada aluno marca alternativas
   - Sistema calcula soma binária
   - Respostas são registradas

3. **Exportar Respostas**
   - Crie CSV no backend ou sistema externo
   - Formato: CPF, Nome, Matrícula, Somas

4. **Processar no Frontend**
   - Acesse "Correção e Relatório"
   - Selecione prova
   - Carregue CSV
   - Clique "Processar"

5. **Analisar Resultados**
   - Visualize notas individuais
   - Veja estatísticas da turma
   - Identifique alunos em dificuldade

6. **Exportar Relatório**
   - Baixe CSV com resultados
   - Use para análise futura
   - Compartilhe com gestores

## 🐛 Tratamento de Erros

### Erros Comuns

**"Nenhuma resposta de aluno para processar"**
- Causa: CSV vazio ou sem dados
- Solução: Verifique se o arquivo tem pelo menos 1 aluno

**"Valor não é número válido"**
- Causa: Coluna esperada contém texto não-numérico
- Solução: Revise o CSV, coloque somas em números apenas

**"Prova com ID X não encontrada"**
- Causa: ID da prova incorreto
- Solução: Verifique se selecionou a prova correta

## 🎓 Exemplo de Caso de Uso Completo

### Cenário: Prova de Física com 4 Questões

**Cuecão 1**: Lei de Newton - 4 alternativas
- Esperado: A (1) + C (4) = 5
- Pontuação máxima: 25

**Questão 2**: Dinâmica - 3 alternativas
- Esperado: B (2) = 2
- Pontuação máxima: 25

**Questão 3**: Energia - 5 alternativas
- Esperado: A (1) + B (2) + E (16) = 19
- Pontuação máxima: 25

**Questão 4**: Movimento - 4 alternativas
- Esperado: C (4) = 4
- Pontuação máxima: 25

### Aluno João Silva (CPF: 11111111111)
```
Respostas: 5, 2, 19, 4
Análise (PROPORCIONAL):
- Q1: 5 = 5 (100%) → 25 pontos
- Q2: 2 = 2 (100%) → 25 pontos
- Q3: 19 = 19 (100%) → 25 pontos
- Q4: 4 = 4 (100%) → 25 pontos

Total: 100/100 (100%) → APROVADO ✓
```

### Aluno Maria Santos (CPF: 22222222222)
```
Respostas: 3, 2, 15, 4  
Análise (PROPORCIONAL):
- Q1: Esperado 5 (A,C), respondeu 3 (A,B) → 2 de 4 corretas = 50% → 12.5 pontos
- Q2: 2 = 2 (100%) → 25 pontos
- Q3: Esperado 19 (A,B,E), respondeu 15 (A,B,C) → está errado
  - A: sim, sim ✓
  - B: sim, sim ✓
  - C: não, sim ✗
  - D: não, não ✓
  - E: sim, não ✗
  → 3 de 5 corretas = 60% → 15 pontos
- Q4: 4 = 4 (100%) → 25 pontos

Total: 77.5/100 (77.5%) → APROVADO ✓
```

## 📚 Referências

- [Binaryutils.ts](./utils/binaryUtils.ts) - Funções de cálculo binário
- [CorrecaoService.ts](./services/correcaoService.ts) - Lógica principal
- [ComponenteRelatorio.tsx](../client/src/components/ComponenteRelatorio.tsx) - Interface do usuário
