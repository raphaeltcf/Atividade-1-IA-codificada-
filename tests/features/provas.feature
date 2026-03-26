# language: pt
Funcionalidade: Sistema de Provas - Gestão e Correção
  Como administrador do sistema de provas
  Quero gerenciar questões, provas e gabaritos
  Para que eu possa avaliar os alunos de forma automática e proporcional

  Contexto:
    Dado que o sistema está inicializado
    E estou autenticado como administrador

  Cenário: Cadastro de uma questão com 5 alternativas
    Dado que estou na página de cadastro de questões
    Quando preencho os seguintes dados:
      | Campo          | Valor                                    |
      | Disciplina     | Matemática                               |
      | Assunto        | Funções Exponenciais                     |
      | Enunciado      | Qual é o valor de 2^5?                   |
      | Alternativa A  | 16                                       |
      | Alternativa B  | 32                                       |
      | Alternativa C  | 64                                       |
      | Alternativa D  | 128                                      |
      | Alternativa E  | 256                                      |
      | Resposta Correta | Alternativa B                            |
      | Pontuação      | 10                                       |
    E clico em "Salvar Questão"
    Então a questão deve ser cadastrada com sucesso
    E devo ver a mensagem "Questão cadastrada com ID: 001"
    E as 5 alternativas devem estar disponíveis para seleção

  Cenário: Criação de uma prova com alternativas em Potências de 2
    Dado que existem 4 questões cadastradas no sistema
    Quando crio uma nova prova com os seguintes dados:
      | Campo             | Valor                    |
      | Título            | Avaliação Exponencial    |
      | Descrição         | Prova de Matemática      |
      | Data de Início    | 2026-03-25T09:00:00     |
      | Data de Término   | 2026-03-25T11:00:00     |
      | Modo de Resposta  | Múltipla Seleção        |
      | Modo Alternativas | Potência de 2            |
    E adiciono as 4 questões à prova
    Então a prova deve ser criada com sucesso
    E as alternativas das questões devem ser identificadas assim:
      | Alternativa | Identificador |
      | A           | 1             |
      | B           | 2             |
      | C           | 4             |
      | D           | 8             |
      | E           | 16            |
    E a prova deve estar disponível para serem respondidas pelos alunos

  Cenário: Geração de CSV de gabarito com somatório de potências
    Dado que a prova "Avaliação Exponencial" foi criada com alternativas em potência de 2
    E a prova contém as seguintes questões e gabaritos:
      | Questão | Resposta Correta | Potência |
      | Q1      | B (Alternativa 2) | 2        |
      | Q2      | A,C (Alternativas 1,4) | 5  |
      | Q3      | D (Alternativa 8)     | 8   |
      | Q4      | B,D (Alternativas 2,8) | 10 |
    Quando solicito a geração do gabarito em formato CSV
    Então um arquivo "gabarito_Avaliacao_Exponencial.csv" deve ser gerado
    E o arquivo deve conter as seguintes colunas:
      | Coluna            | Conteúdo                  |
      | ID Questão        | Q1, Q2, Q3, Q4            |
      | Resposta Correta  | 2, 5, 8, 10               |
      | Somatório Esperado| 25                        |
      | Modo Avaliação    | Proporcional              |
    E o arquivo deve ser baixável através da interface administrativa

  Cenário: Correção de prova no modo Proporcional - Todas as alternativas corretas
    Dado que a prova "Avaliação Exponencial" está ativa
    E um aluno respondeu a prova da seguinte forma:
      | Questão | Resposta do Aluno | Pontuação Máxima |
      | Q1      | 2 (B)             | 10               |
      | Q2      | 5 (A,C)           | 10               |
      | Q3      | 8 (D)             | 10               |
      | Q4      | 10 (B,D)          | 10               |
    Quando corrijo a prova no modo "Proporcional"
    Então o sistema deve calcular:
      | Questão | Esperado | Respondido | Taxa Acerto | Pontos Ganhos |
      | Q1      | 2        | 2          | 100%        | 10            |
      | Q2      | 5        | 5          | 100%        | 10            |
      | Q3      | 8        | 8          | 100%        | 10            |
      | Q4      | 10       | 10         | 100%        | 10            |
    E a pontuação total deve ser 40 pontos
    E o resultado deve ser exibido como "Aprovado"

  Cenário: Correção de prova no modo Proporcional - Acerto parcial
    Dado que a prova "Avaliação Exponencial" está ativa
    E um aluno respondeu a prova da seguinte forma:
      | Questão | Resposta do Aluno | Pontuação Máxima |
      | Q1      | 2 (B)             | 10               |
      | Q2      | 1 (A apenas)      | 10               |
      | Q3      | 0 (Branco)        | 10               |
      | Q4      | 2 (B apenas)      | 10               |
    Quando corrijo a prova no modo "Proporcional"
    Então o sistema deve calcular:
      | Questão | Esperado | Respondido | Taxa Acerto | Pontos Ganhos |
      | Q1      | 2        | 2          | 100%        | 10            |
      | Q2      | 5        | 1          | 20%         | 2             |
      | Q3      | 8        | 0          | 0%          | 0             |
      | Q4      | 10       | 2          | 20%         | 2             |
    E a pontuação total deve ser 14 pontos
    E o resultado deve ser exibido como "Em Análise"

  Cenário: Correção de prova no modo Proporcional - Nenhum acerto
    Dado que a prova "Avaliação Exponencial" está ativa
    E um aluno respondeu a prova da seguinte forma:
      | Questão | Resposta do Aluno | Pontuação Máxima |
      | Q1      | 1 (A)             | 10               |
      | Q2      | 2 (B)             | 10               |
      | Q3      | 4 (C)             | 10               |
      | Q4      | 8 (D)             | 10               |
    Quando corrijo a prova no modo "Proporcional"
    Então o sistema deve calcular:
      | Questão | Esperado | Respondido | Taxa Acerto | Pontos Ganhos |
      | Q1      | 2        | 1          | 0%          | 0             |
      | Q2      | 5        | 2          | 0%          | 0             |
      | Q3      | 8        | 4          | 0%          | 0             |
      | Q4      | 10       | 8          | 0%          | 0             |
    E a pontuação total deve ser 0 pontos
    E o resultado deve ser exibido como "Reprovado"

  Cenário: Validação de arquivo CSV de gabarito
    Dado que gerei o gabarito em formato CSV
    Quando abro o arquivo "gabarito_Avaliacao_Exponencial.csv"
    Então o arquivo deve estar no formato correto:
      | Campo              | Validação                    |
      | Encoding           | UTF-8                        |
      | Separador          | Vírgula (,)                  |
      | Cabeçalho          | Presente na primeira linha   |
      | Dados Numéricos    | Inteiros positivos           |
      | Somatório          | Corresponde à soma das linhas|
    E o arquivo deve ser importável no Excel sem erros
