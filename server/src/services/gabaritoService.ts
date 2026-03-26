/**
 * Serviço de Gabarito e Geração CSV
 * Responsável por corrigir provas e gerar arquivos CSV
 */

import {
  ResultadoProva,
  ResultadoCorrecao,
  DadosGabaritoCSV,
  LinhaGabarito,
  RespostaAluno,
  ModoAvaliacao,
  Prova,
} from '../types/index.js';
import { obterProva } from './provaService.js';
import {
  calcularTaxaAcerto,
  descreverSoma,
  extrairIndicesDesSoma,
} from '../utils/binaryUtils.js';

/**
 * Gera CSV em formato string
 * @param dados Dados do gabarito
 * @returns String contendo CSV
 */
export function gerarCSVGabarito(dados: DadosGabaritoCSV): string {
  const linhas: string[] = [];

  // Cabeçalho com metadados
  linhas.push(`# Gabarito da Prova - ${dados.titulo}`);
  linhas.push(`# ID da Prova: ${dados.idProva}`);
  linhas.push(`# Data de Criação: ${dados.dataCriacao}`);
  linhas.push(`# Modo de Alternativas: ${dados.modoAlternativas}`);
  linhas.push(`# Modo de Avaliação: ${dados.modoAvaliacao}`);
  linhas.push(`# Soma Total Esperada: ${dados.somaTotal}`);
  linhas.push('');

  // Cabeçalhos da tabela
  linhas.push('ID_Questao,Respostas_Corretas,Soma_Esperada,Pontuacao_Maxima');

  // Dados das questões
  dados.linhas.forEach((linha) => {
    const linha_csv = [
      `"${linha.idQuestao}"`,
      `"${linha.respostasCorretas}"`,
      linha.somaEsperada,
      linha.pontuacaoMaxima,
    ].join(',');

    linhas.push(linha_csv);
  });

  // Rodapé com totalizações
  linhas.push('');
  linhas.push(`# Total de Questões: ${dados.linhas.length}`);
  linhas.push(`# Soma Total Esperada: ${dados.somaTotal}`);

  return linhas.join('\n');
}

/**
 * Exporta CSV para arquivo (retorna conteúdo que pode ser salvo)
 */
export function exportarCSVGabaritoParaArquivo(
  dados: DadosGabaritoCSV
): { conteudo: string; nomeArquivo: string } {
  const conteudo = gerarCSVGabarito(dados);

  // Sanitiza título para nome de arquivo
  const tituloSanitizado = dados.titulo
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

  const nomeArquivo = `gabarito_${tituloSanitizado}_${Date.now()}.csv`;

  return {
    conteudo,
    nomeArquivo,
  };
}

/**
 * Prepara dados do gabarito para exportação CSV
 */
export function prepararDadosGabaritoCSV(provaId: string): DadosGabaritoCSV {
  const prova = obterProva(provaId);

  if (!prova) {
    throw new Error(`Prova com ID ${provaId} não encontrada`);
  }

  const linhas: LinhaGabarito[] = [];
  let somaTotal = 0;

  prova.questoes.forEach((questaoNaProva) => {
    const soma = questaoNaProva.gabaritoOriginal;
    const respostasCorretas = descreverSoma(soma);

    linhas.push({
      idQuestao: questaoNaProva.questaoId,
      respostasCorretas,
      somaEsperada: soma,
      pontuacaoMaxima: questaoNaProva.questaoOriginal.pontuacaoMaxima,
    });

    somaTotal += soma;
  });

  return {
    idProva: prova.id,
    titulo: prova.titulo,
    dataCriacao: prova.dataCriacao.toISOString(),
    modoAlternativas: prova.modoAlternativas,
    modoAvaliacao: prova.modoAvaliacao,
    linhas,
    somaTotal,
  };
}

/**
 * Corrige uma prova no modo Proporcional
 * O aluno ganha pontos proporcionais ao acertos
 */
export function corrigirProvaModoProporcional(
  provaId: string,
  alunoId: string,
  respostas: RespostaAluno[]
): ResultadoProva {
  const prova = obterProva(provaId);

  if (!prova) {
    throw new Error(`Prova com ID ${provaId} não encontrada`);
  }

  const resultados: ResultadoCorrecao[] = [];
  let pontuacaoTotal = 0;
  let pontuacaoMaxima = 0;

  prova.questoes.forEach((questaoNaProva) => {
    const questaoId = questaoNaProva.questaoId;
    const esperado = questaoNaProva.gabaritoOriginal;
    const resposta = respostas.find((r) => r.questaoId === questaoId);
    const respondido = resposta?.valorResposta || 0;

    const taxaAcerto = calcularTaxaAcerto(esperado, respondido);
    const pontuacaoMaximaQuestao = questaoNaProva.questaoOriginal.pontuacaoMaxima;
    const pontosGanhos = Math.round(taxaAcerto * pontuacaoMaximaQuestao);

    resultados.push({
      questaoId,
      esperado,
      respondido,
      taxaAcerto,
      pontosGanhos,
      totalPontos: pontuacaoMaximaQuestao,
    });

    pontuacaoTotal += pontosGanhos;
    pontuacaoMaxima += pontuacaoMaximaQuestao;
  });

  const percentualAcerto = pontuacaoMaxima > 0 ? pontuacaoTotal / pontuacaoMaxima : 0;

  // Define status baseado em regras de negócio (customizável)
  let status: 'APROVADO' | 'REPROVADO' | 'EM_ANALISE' = 'REPROVADO';

  if (percentualAcerto >= 0.7) {
    status = 'APROVADO';
  } else if (percentualAcerto >= 0.4) {
    status = 'EM_ANALISE';
  }

  return {
    provaId,
    alunoId,
    resultados,
    pontuacaoTotal,
    pontuacaoMaxima,
    percentualAcerto,
    status,
    dataCorrecao: new Date(),
  };
}

/**
 * Corrige uma prova no modo Tudo ou Nada
 * O aluno ganha pontos completos apenas se acertar 100%
 */
export function corrigirProvaModoTudoOuNada(
  provaId: string,
  alunoId: string,
  respostas: RespostaAluno[]
): ResultadoProva {
  const prova = obterProva(provaId);

  if (!prova) {
    throw new Error(`Prova com ID ${provaId} não encontrada`);
  }

  const resultados: ResultadoCorrecao[] = [];
  let pontuacaoTotal = 0;
  let pontuacaoMaxima = 0;

  prova.questoes.forEach((questaoNaProva) => {
    const questaoId = questaoNaProva.questaoId;
    const esperado = questaoNaProva.gabaritoOriginal;
    const resposta = respostas.find((r) => r.questaoId === questaoId);
    const respondido = resposta?.valorResposta || 0;

    const acertou = esperado === respondido ? 1 : 0;
    const pontuacaoMaximaQuestao = questaoNaProva.questaoOriginal.pontuacaoMaxima;
    const pontosGanhos = acertou * pontuacaoMaximaQuestao;

    resultados.push({
      questaoId,
      esperado,
      respondido,
      taxaAcerto: acertou,
      pontosGanhos,
      totalPontos: pontuacaoMaximaQuestao,
    });

    pontuacaoTotal += pontosGanhos;
    pontuacaoMaxima += pontuacaoMaximaQuestao;
  });

  const percentualAcerto = pontuacaoMaxima > 0 ? pontuacaoTotal / pontuacaoMaxima : 0;

  let status: 'APROVADO' | 'REPROVADO' | 'EM_ANALISE' = 'REPROVADO';

  if (percentualAcerto >= 1.0) {
    status = 'APROVADO';
  } else if (percentualAcerto >= 0.5) {
    status = 'EM_ANALISE';
  }

  return {
    provaId,
    alunoId,
    resultados,
    pontuacaoTotal,
    pontuacaoMaxima,
    percentualAcerto,
    status,
    dataCorrecao: new Date(),
  };
}

/**
 * Corrige uma prova usando o modo configurado na prova
 */
export function corrigirProva(
  provaId: string,
  alunoId: string,
  respostas: RespostaAluno[]
): ResultadoProva {
  const prova = obterProva(provaId);

  if (!prova) {
    throw new Error(`Prova com ID ${provaId} não encontrada`);
  }

  if (prova.modoAvaliacao === ModoAvaliacao.PROPORCIONAL) {
    return corrigirProvaModoProporcional(provaId, alunoId, respostas);
  } else {
    return corrigirProvaModoTudoOuNada(provaId, alunoId, respostas);
  }
}

/**
 * Formata resultado da correção para exibição
 */
export function formatarResultadoCorrecao(resultado: ResultadoProva): object {
  return {
    provaId: resultado.provaId,
    alunoId: resultado.alunoId,
    pontuacao: `${resultado.pontuacaoTotal}/${resultado.pontuacaoMaxima}`,
    percentual: `${(resultado.percentualAcerto * 100).toFixed(2)}%`,
    status: resultado.status,
    dataCorrecao: resultado.dataCorrecao.toISOString(),
    detalhes: resultado.resultados.map((r) => ({
      questao: r.questaoId,
      esperado: r.esperado,
      respondido: r.respondido,
      acerto: `${(r.taxaAcerto * 100).toFixed(0)}%`,
      pontos: r.pontosGanhos,
    })),
  };
}
