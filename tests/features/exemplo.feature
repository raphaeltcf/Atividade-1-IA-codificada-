# language: pt
Funcionalidade: Sistema de Provas
  Como um estudante
  Quero acessar as provas
  Para que eu possa realizar as avaliações

  Cenário: Visualizar lista de provas
    Dado que estou na página inicial
    Quando clico em "Minhas Provas"
    Então devo ver uma lista de provas disponíveis

  Cenário: Iniciar uma prova
    Dado que estou visualizando a lista de provas
    Quando clico em uma prova
    Então devo ver as questões da prova
