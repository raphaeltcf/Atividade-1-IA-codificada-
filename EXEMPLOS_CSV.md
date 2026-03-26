# Dados de Exemplo para Testes

## CSV de Respostas de Alunos

Copie e cole este CSV para testar o sistema de correção:

### Exemplo Básico (3 alunos, 4 questões)
```
cpf,nome,matricula,q0,q1,q2,q3
11111111111,João Silva,M001,5,10,3,8
22222222222,Maria Santos,M002,10,10,3,10
33333333333,Pedro Costa,M003,0,5,0,4
```

### Exemplo Completo (Turma de 10 alunos)
```
cpf,nome,matricula,q0,q1,q2,q3,q4
11111111111,João Silva,M001,5,10,3,8,15
22222222222,Maria Santos,M002,10,10,3,10,31
33333333333,Pedro Costa,M003,0,5,0,4,0
44444444444,Ana Oliveira,M004,10,0,3,0,15
55555555555,Carlos Mendes,M005,5,10,3,8,16
66666666666,Beatriz Costa,M006,10,10,3,10,31
77777777777,Diego Martins,M007,3,5,1,4,8
88888888888,Elena Rocha,M008,7,8,2,6,20
99999999999,Felipe Alves,M009,10,10,3,10,31
10101010101,Gabriela Torres,M010,2,3,0,2,5
```

### Exemplo Turma Pequena (5 alunos)
```
cpf,nome,matricula,q0,q1,q2
11111111111,Alice,M001,5,10,8
22222222222,Bruno,M002,10,10,10
33333333333,Carlos,M003,0,5,3
44444444444,Diana,M004,10,0,0
55555555555,Edu,M005,5,5,5
```

## Explicação das Somas

Para a prova com 4 questões abaixo, assumindo:
- Q0: Esperado = 5 (A + C) ou 10 (B + D)
- Q1: Esperado = 10 (B + D)
- Q2: Esperado = 3 (A + B)
- Q3: Esperado = 8 (D)

### Alternativas por Posição
```
Índice 0 (A) = 2^0 = 1
Índice 1 (B) = 2^1 = 2
Índice 2 (C) = 2^2 = 4
Índice 3 (D) = 2^3 = 8
Índice 4 (E) = 2^4 = 16
```

### Combinações Possíveis
```
A        = 1
B        = 2
C        = 4
D        = 8
E        = 16
A+B      = 3
A+C      = 5
A+D      = 9
A+E      = 17
B+C      = 6
B+D      = 10
B+E      = 18
C+D      = 12
C+E      = 20
D+E      = 24
A+B+C    = 7
A+B+D    = 11
A+B+E    = 19
A+C+D    = 13
A+C+E    = 21
A+D+E    = 25
B+C+D    = 14
B+C+E    = 22
B+D+E    = 26
C+D+E    = 28
A+B+C+D  = 15
A+B+C+E  = 23
A+B+D+E  = 27
A+C+D+E  = 29
B+C+D+E  = 30
A+B+C+D+E = 31
```

## Cenários de Teste

### Cenário 1: Aluno com 100% de Acerto
```
cpf,nome,matricula,q0,q1,q2,q3
11111111111,Aluno Perfeito,M001,10,10,3,8
```
Resultado esperado: 100 pontos (se cada questão vale 25)

### Cenário 2: Aluno com 50% de Acerto Parcial
```
cpf,nome,matricula,q0,q1,q2,q3
22222222222,Aluno Médio,M002,5,10,1,8
```
Resultado esperado: ~60-70 pontos em modo PROPORCIONAL (depende do gabarito)

### Cenário 3: Aluno com 0% de Acerto
```
cpf,nome,matricula,q0,q1,q2,q3
33333333333,Aluno Fraco,M003,0,0,0,0
```
Resultado esperado: 0 pontos em modo RIGOROSO; alguns pontos em modo PROPORCIONAL (por não marcar errado)

### Cenário 4: Múltiplos Alunos (Análise de Turma)
```
cpf,nome,matricula,q0,q1,q2,q3
11111111111,Aluno A,M001,10,10,3,8
22222222222,Aluno B,M002,10,10,3,8
33333333333,Aluno C,M003,10,10,3,8
44444444444,Aluno D,M004,10,10,3,8
55555555555,Aluno E,M005,10,10,3,8
66666666666,Aluno F,M006,0,0,0,0
77777777777,Aluno G,M007,5,5,1,4
88888888888,Aluno H,M008,10,0,3,0
```
Resultado esperado: 
- Média: ~58 pontos
- Melhor: 100
- Pior: 0
- Em análise: Alunos G e H

## Passos para Testar

1. **Configure as Provas**
   - Modo de Alternativas: POTENCIA_2
   - Modo de Avaliação: PROPORCIONAL (ou RIGOROSO)
   - 4 questões

2. **Acesse Correção e Relatório**
   - Menu → Correção
   - Selecione a prova criada

3. **Copie o CSV de Exemplo**
   - Copie um dos CSVs acima
   - Salve em arquivo `.csv`
   - OU Digite diretamente no campo

4. **Faça Upload e Processe**
   - Clique "Escolher arquivo"
   - Selecione o CSV
   - Clique "Processar"

5. **Analise os Resultados**
   - Veja média, min, max
   - Analise cada aluno
   - Baixe relatório em CSV

## Dados para Modo Rigoroso vs Proporcional

### Prova Exemplo
Questão única com 5 alternativas
- Esperado: 19 (A + B + E)
- Pontuação: 100 pontos

### Comparação de Respostas
```
Resposta 1:
- Respondido: 19 (A + B + E) = 100% acerto
- RIGOROSO: 100 pontos
- PROPORCIONAL: 100 pontos (5/5 corretas)

Resposta 2:
- Respondido: 15 (A + B + C + D) = 60% acerto
- RIGOROSO: 0 pontos
- PROPORCIONAL: 60 pontos
  - A: deve, respondeu ✓
  - B: deve, respondeu ✓
  - C: não deve, respondeu ✗
  - D: não deve, respondeu ✗
  - E: deve, não respondeu ✗
  → 2/5 = 40%... wait, wrong, let me recalculate
  → 2 acertos / 5 alternativas = 40%? No...
  Actually: Das 5 alternativas:
  - A: correto
  - B: correto
  - C: incorreto
  - D: incorreto
  - E: incorreto
  = 2 corretas / 5 = 40% → 40 pontos
  
  Wait, let me recalculate the correct way:
  Total de alternativas = 5
  Alternativas selecionadas corretamente = 2 (A, B)
  Alternativas não selecionadas corretamente = 1 (C não deveria, não selecionou)
  Espera... let me redo this:
  
  Esperado: A=correct, B=correct, C=wrong, D=wrong, E=correct
  Respondido: A=selected, B=selected, C=selected, D=selected, E=not selected
  
  Análise por alternativa:
  - A: should=yes, selected=yes → CORRECT
  - B: should=yes, selected=yes → CORRECT
  - C: should=no, selected=yes → WRONG
  - D: should=no, selected=yes → WRONG
  - E: should=yes, selected=no → WRONG
  
  Corretas: 2/5 = 40% → 40 pontos

Resposta 3:
- Respondido: 0 (nada selecionado) = 0% acerto
- RIGOROSO: 0 pontos
- PROPORCIONAL: 40 pontos
  - A: deve, não respondeu ✗
  - B: deve, não respondeu ✗
  - C: não deve, não respondeu ✓
  - D: não deve, não respondeu ✓
  - E: deve, não respondeu ✗
  → 2/5 = 40% → 40 pontos
```

## Notas Importantes

1. **Somas Binárias**: Use a calculadora ou tabela acima para determinar as somas
2. **CSV Limpo**: Sem espaços em branco desnecessários
3. **Gabarito**: Configure corretamente na prova antes de processar respostas
4. **Modo**: Escolha PROPORCIONAL para dar crédito parcial, RIGOROSO para sem margem de erro
