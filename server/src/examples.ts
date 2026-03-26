/**
 * Exemplos de uso do sistema de provas
 * Este arquivo demonstra como usar os serviços
 */

import * as questaoService from './services/questaoService.js';
import * as provaService from './services/provaService.js';
import * as gabaritoService from './services/gabaritoService.js';
import { ModoAlternativas, ModoAvaliacao } from './types/index.js';
import { calcularSomaBinaria, descreverSoma } from './utils/binaryUtils.js';

/**
 * Exemplo 1: Criar uma questão com 5 alternativas
 */
export function exemplosCriandoQuestao() {
  console.log('\n=== EXEMPLO 1: Criando Questão com 5 Alternativas ===\n');

  const questao = questaoService.criarQuestao({
    disciplina: 'Matemática',
    assunto: 'Funções Exponenciais',
    enunciado: 'Qual é o valor de 2^5?',
    alternativas: [
      { texto: '16', ehCorreta: false },
      { texto: '32', ehCorreta: true },
      { texto: '64', ehCorreta: false },
      { texto: '128', ehCorreta: false },
      { texto: '256', ehCorreta: false },
    ],
    pontuacaoMaxima: 10,
  });

  console.log('Questão criada:', questao.id);
  console.log('Alternativas:');
  questao.alternativas.forEach((alt) => {
    console.log(`  ${alt.indice}: ${alt.texto} (Potência: 2^${alt.indice} = ${alt.potencia})`);
  });

  return questao;
}

/**
 * Exemplo 2: Criar múltiplas questões com gabarito em potência de 2
 */
export function exemploCriarVariasQuestoes() {
  console.log('\n=== EXEMPLO 2: Criando Múltiplas Questões ===\n');

  const questoes = [];

  // Q1
  const q1 = questaoService.criarQuestao({
    disciplina: 'Matemática',
    assunto: 'Exponencial',
    enunciado: 'Qual é o valor de 2^2?',
    alternativas: [
      { texto: '2', ehCorreta: false },
      { texto: '4', ehCorreta: true },
      { texto: '8', ehCorreta: false },
      { texto: '16', ehCorreta: false },
    ],
    pontuacaoMaxima: 10,
  });
  questoes.push(q1);

  // Q2
  const q2 = questaoService.criarQuestao({
    disciplina: 'Matemática',
    assunto: 'Exponencial',
    enunciado: 'Selecione as respostas corretas: quais são pares?',
    alternativas: [
      { texto: '1', ehCorreta: false },
      { texto: '2', ehCorreta: true },
      { texto: '4', ehCorreta: true },
      { texto: '8', ehCorreta: true },
      { texto: '16', ehCorreta: true },
    ],
    pontuacaoMaxima: 10,
  });
  questoes.push(q2);

  questoes.forEach((q, idx) => {
    console.log(`\nQ${idx + 1}: ${q.enunciado}`);
    const gabaritoIndices = q.alternativas.filter((a) => a.ehCorreta).map((a) => a.indice);
    const somaBinaria = calcularSomaBinaria(gabaritoIndices);
    console.log(
      `  Gabarito (índices): [${gabaritoIndices.join(', ')}]`
    );
    console.log(`  Soma Binária: ${somaBinaria}`);
    console.log(`  Descrição: ${descreverSoma(somaBinaria)}`);
  });

  return questoes;
}

/**
 * Exemplo 3: Criar prova com modo potência de 2
 */
export function exemploCriarProvaComPotencia() {
  console.log('\n=== EXEMPLO 3: Criando Prova com Modo Potência de 2 ===\n');

  // Criar questões
  const questoes = exemploCriarVariasQuestoes();

  // Criar prova
  const prova = provaService.criarProva({
    titulo: 'Avaliação de Exponenciais',
    descricao: 'Teste de conhecimento em funções exponenciais',
    dataInicio: new Date(),
    dataFim: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 horas
    modoAlternativas: ModoAlternativas.POTENCIA_2,
    modoAvaliacao: ModoAvaliacao.PROPORCIONAL,
    questoesIds: questoes.map((q) => q.id),
    embaralharQuestoes: true,
    embaralharAlternativas: true,
  });

  console.log(`\nProva criada: ${prova.id}`);
  console.log(`Título: ${prova.titulo}`);
  console.log(`Modo de Alternativas: ${prova.modoAlternativas}`);
  console.log(`Modo de Avaliação: ${prova.modoAvaliacao}`);
  console.log(`Total de Questões: ${prova.questoes.length}`);

  console.log('\nGabarito da Prova:');
  prova.gabarito.forEach((soma, questaoId) => {
    console.log(`  ${questaoId}: ${soma} (${descreverSoma(soma)})`);
  });

  return prova;
}

/**
 * Exemplo 4: Gerar CSV de gabarito
 */
export function exemploGerarGabaritoCSV() {
  console.log('\n=== EXEMPLO 4: Gerando Gabarito CSV ===\n');

  const prova = exemploCriarProvaComPotencia();

  const dados = gabaritoService.prepararDadosGabaritoCSV(prova.id);
  const csv = gabaritoService.gerarCSVGabarito(dados);

  console.log('Arquivo CSV gerado:');
  console.log(csv);

  const { nomeArquivo } = gabaritoService.exportarCSVGabaritoParaArquivo(dados);
  console.log(`\nNome do arquivo: ${nomeArquivo}`);

  return prova;
}

/**
 * Exemplo 5: Corrigir prova no modo proporcional
 */
export function exemploCorrigirProva() {
  console.log('\n=== EXEMPLO 5: Corrigindo Prova (Modo Proporcional) ===\n');

  const prova = exemploCriarProvaComPotencia();

  // Simular respostas do aluno
  // Supondo que temos 2 questões (Q1 e Q2)
  const respostas = prova.questoes.map((q, idx) => {
    // Aluno acerta Q1, acerta parcialmente Q2
    if (idx === 0) {
      return {
        questaoId: q.questaoId,
        valorResposta: q.gabaritoOriginal, // Acerta 100%
      };
    } else {
      // Acerta apenas parcialmente (metade das alternativas)
      return {
        questaoId: q.questaoId,
        valorResposta: Math.floor(q.gabaritoOriginal / 2), // Acerta 50%
      };
    }
  });

  const resultado = gabaritoService.corrigirProva(prova.id, 'aluno123', respostas);

  console.log(`Aluno: ${resultado.alunoId}`);
  console.log(`Prova: ${resultado.provaId}`);
  console.log(`Pontuação: ${resultado.pontuacaoTotal}/${resultado.pontuacaoMaxima} pontos`);
  console.log(`Percentual: ${(resultado.percentualAcerto * 100).toFixed(2)}%`);
  console.log(`Status: ${resultado.status}`);

  console.log('\nDetalhes de cada questão:');
  resultado.resultados.forEach((r) => {
    console.log(`  Q: ${r.questaoId}`);
    console.log(`    Esperado: ${r.esperado} (${descreverSoma(r.esperado)})`);
    console.log(`    Respondido: ${r.respondido} (${descreverSoma(r.respondido)})`);
    console.log(`    Taxa de Acerto: ${(r.taxaAcerto * 100).toFixed(0)}%`);
    console.log(`    Pontos: ${r.pontosGanhos}/${r.totalPontos}`);
  });

  return resultado;
}

/**
 * Executar todos os exemplos
 */
export function executarTodos() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║  EXEMPLOS DE USO - SISTEMA DE PROVAS                  ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  try {
    exemplosCriandoQuestao();
    exemploCriarVariasQuestoes();
    exemploCriarProvaComPotencia();
    exemploCriarProvaComPotencia();
    exemploGerarGabaritoCSV();
    exemploCorrigirProva();

    console.log(
      '\n╔════════════════════════════════════════════════════════════╗'
    );
    console.log('║  ✓ TODOS OS EXEMPLOS EXECUTADOS COM SUCESSO!          ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');
  } catch (error) {
    console.error('Erro durante execução dos exemplos:', error);
  }
}

// Executar se for o arquivo principal
if (import.meta.url === `file://${process.argv[1]}`) {
  executarTodos();
}
