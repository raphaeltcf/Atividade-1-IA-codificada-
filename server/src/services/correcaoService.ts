/**
 * Serviço de Correção Avançado
 * Implementa modos de correção: Rigoroso e Proporcional (por alternativa)
 */

import {
  ResultadoAluno,
  ResultadoCorrecao,
  RelatarioTurma,
  RespostasAlunoCSV,
  ModoAvaliacao,
  Prova,
} from '../types/index.js';
import { obterProva } from './provaService.js';
import { extrairIndicesDesSoma } from '../utils/binaryUtils.js';

/**
 * Modo Proporcional - Por Alternativa
 * Calcula: (alternativas corretas + alternativas não selecionadas que não deveriam ser) / total de alternativas
 */
export function corrigirQuestaoModoProporcionalPorAlternativa(
  questaoId: string,
  esperado: number,
  respondido: number,
  totalAlternativas: number,
  pontuacaoMaxima: number
): ResultadoCorrecao {
  // Extrai os índices de alternativas corretas
  const indicesEsperados = extrairIndicesDesSoma(esperado);
  const indicesRespondidos = extrairIndicesDesSoma(respondido);

  // Converte para Set para facilitar operações
  const setEsperados = new Set(indicesEsperados);
  const setRespondidos = new Set(indicesRespondidos);

  // Conta alternativas corretas
  let alternativasCorretas = 0;

  // Verifica cada alternativa da questão
  for (let i = 0; i < totalAlternativas; i++) {
    const deveSerMarcada = setEsperados.has(i);
    const foiMarcada = setRespondidos.has(i);

    // Conta como correta se:
    // - Deveria ser marcada E foi marcada
    // - Deveria NÃO ser marcada E NÃO foi marcada
    if (deveSerMarcada === foiMarcada) {
      alternativasCorretas++;
    }
  }

  // Taxa de acerto proporcional
  const taxaAcerto = totalAlternativas > 0 ? alternativasCorretas / totalAlternativas : 0;
  const pontosGanhos = Math.round(taxaAcerto * pontuacaoMaxima);

  return {
    questaoId,
    esperado,
    respondido,
    taxaAcerto,
    pontosGanhos,
    totalPontos: pontuacaoMaxima,
  };
}

/**
 * Modo Rigoroso
 * Se qualquer bit (alternativa) estiver errado, nota da questão = 0
 */
export function corrigirQuestaoModoRigoroso(
  questaoId: string,
  esperado: number,
  respondido: number,
  pontuacaoMaxima: number
): ResultadoCorrecao {
  // Se as somas forem diferentes, qualquer coisa deu errado
  const acertouTotalmente = esperado === respondido ? 1 : 0;

  const pontosGanhos = acertouTotalmente * pontuacaoMaxima;

  return {
    questaoId,
    esperado,
    respondido,
    taxaAcerto: acertouTotalmente,
    pontosGanhos,
    totalPontos: pontuacaoMaxima,
  };
}

/**
 * Corrige uma prova completa usando o modo configurado
 */
export function corrigirProvaCompleta(
  provaId: string,
  alunoId: string,
  cpf: string,
  nome: string,
  respostasDict: Record<string, number>,
  matricula?: string
): ResultadoAluno {
  const prova = obterProva(provaId);

  if (!prova) {
    throw new Error(`Prova com ID ${provaId} não encontrada`);
  }

  const resultados: ResultadoCorrecao[] = [];
  let pontuacaoTotal = 0;
  let pontuacaoMaxima = 0;

  // Processa cada questão
  prova.questoes.forEach((questaoNaProva) => {
    const questaoId = questaoNaProva.questaoId;
    const esperado = questaoNaProva.gabaritoOriginal;
    const respondido = respostasDict[questaoId] || 0;
    const pontuacaoMaximaQuestao = questaoNaProva.questaoOriginal.pontuacaoMaxima;
    const totalAlternativas = questaoNaProva.questaoOriginal.alternativas.length;

    let resultado: ResultadoCorrecao;

    // Aplica o modo de avaliação configurado
    if (prova.modoAvaliacao === 'RIGOROSO') {
      resultado = corrigirQuestaoModoRigoroso(
        questaoId,
        esperado,
        respondido,
        pontuacaoMaximaQuestao
      );
    } else {
      // PROPORCIONAL (modo padrão) - por alternativa
      resultado = corrigirQuestaoModoProporcionalPorAlternativa(
        questaoId,
        esperado,
        respondido,
        totalAlternativas,
        pontuacaoMaximaQuestao
      );
    }

    resultados.push(resultado);
    pontuacaoTotal += resultado.pontosGanhos;
    pontuacaoMaxima += resultado.totalPontos;
  });

  const percentualAcerto = pontuacaoMaxima > 0 ? pontuacaoTotal / pontuacaoMaxima : 0;

  // Define status
  let status: 'APROVADO' | 'REPROVADO' | 'EM_ANALISE' = 'REPROVADO';

  if (percentualAcerto >= 0.7) {
    status = 'APROVADO';
  } else if (percentualAcerto >= 0.4) {
    status = 'EM_ANALISE';
  }

  return {
    cpf,
    nome,
    matricula,
    provaId,
    resultados,
    pontuacaoTotal,
    pontuacaoMaxima,
    percentualAcerto,
    status,
    dataCorrecao: new Date(),
    modo: prova.modoAvaliacao,
  };
}

/**
 * Processa respostas em formato CSV e retorna resultados para toda a turma
 */
export function processarRespostasTurma(
  provaId: string,
  respostasAlunos: RespostasAlunoCSV[]
): RelatarioTurma {
  const prova = obterProva(provaId);

  if (!prova) {
    throw new Error(`Prova com ID ${provaId} não encontrada`);
  }

  const resultadosAlunos: ResultadoAluno[] = [];

  // Processa cada aluno
  respostasAlunos.forEach((aluno, indice) => {
    const resultado = corrigirProvaCompleta(
      provaId,
      `aluno_${indice}`,
      aluno.cpf || `cpf_${indice}`,
      aluno.nome || `Aluno ${indice + 1}`,
      aluno.questoes,
      aluno.matricula
    );

    resultadosAlunos.push(resultado);
  });

  // Calcula estatísticas da turma
  if (resultadosAlunos.length === 0) {
    throw new Error('Nenhuma resposta de aluno para processar');
  }

  const notas = resultadosAlunos.map((r) => r.pontuacaoTotal);
  const mediaGeral = notas.reduce((a, b) => a + b, 0) / notas.length;
  const notaMenor = Math.min(...notas);
  const notaMaior = Math.max(...notas);

  return {
    provaId,
    titulProva: prova.titulo,
    modo: prova.modoAvaliacao,
    totalAlunos: resultadosAlunos.length,
    mediaGeral: Math.round(mediaGeral * 100) / 100,
    notaMenor,
    notaMaior,
    resultados: resultadosAlunos,
  };
}

/**
 * Converte CSV string para array de RespostasAlunoCSV
 * Formato esperado:
 * cpf,nome,matricula,questao_1_id:soma,questao_2_id:soma,...
 * ou
 * cpf,nome,matricula,q1,q2,q3,...
 */
export function parseCSVRespostas(csvContent: string): RespostasAlunoCSV[] {
  const linhas = csvContent
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  if (linhas.length === 0) {
    throw new Error('CSV vazio ou inválido');
  }

  const resultado: RespostasAlunoCSV[] = [];
  let cabecalho: string[] = [];

  linhas.forEach((linha, indice) => {
    if (indice === 0) {
      // Processa cabeçalho
      cabecalho = linha.split(',').map((c) => c.trim());
    } else {
      // Processa dados
      const valores = linha.split(',').map((v) => v.trim());

      if (valores.length < 3) {
        throw new Error(`Linha ${indice + 1} inválida: esperado mínimo CPF, Nome, Matrícula`);
      }

      const cpf = valores[0];
      const nome = valores[1];
      const matricula = valores[2];

      // Processa questões
      const questoes: Record<string, number> = {};

      for (let i = 3; i < valores.length; i++) {
        const questaoIndex = i - 3;
        const valor = parseInt(valores[i], 10);

        if (isNaN(valor)) {
          throw new Error(
            `Linha ${indice + 1}, coluna ${i + 1}: valor não é número válido "${valores[i]}"`
          );
        }

        // Usa questao_0, questao_1, etc se não houver cabeçalho específico
        const questaoId =
          i < cabecalho.length ? cabecalho[i] : `q${questaoIndex}`;

        questoes[questaoId] = valor;
      }

      resultado.push({
        cpf,
        nome,
        matricula: matricula || undefined,
        questoes,
      });
    }
  });

  return resultado;
}

/**
 * Gera CSV de relatório com resultados
 */
export function gerarCSVRelatorio(relatorio: RelatarioTurma): string {
  const linhas: string[] = [];

  // Cabeçalho
  linhas.push(`# Relatório de Correção - ${relatorio.titulProva}`);
  linhas.push(`# Prova ID: ${relatorio.provaId}`);
  linhas.push(`# Modo de Avaliação: ${relatorio.modo}`);
  linhas.push(`# Total de Alunos: ${relatorio.totalAlunos}`);
  linhas.push(`# Média Geral: ${relatorio.mediaGeral}`);
  linhas.push(`# Nota Menor: ${relatorio.notaMenor}`);
  linhas.push(`# Nota Maior: ${relatorio.notaMaior}`);
  linhas.push('');

  // Cabeçalhos da tabela
  linhas.push('CPF,Nome,Matricula,Nota,Máxima,Percentual,Status');

  // Dados dos alunos
  relatorio.resultados.forEach((resultado) => {
    const linha = [
      `"${resultado.cpf}"`,
      `"${resultado.nome}"`,
      `"${resultado.matricula || ''}"`,
      resultado.pontuacaoTotal,
      resultado.pontuacaoMaxima,
      `${Math.round(resultado.percentualAcerto * 100)}%`,
      resultado.status,
    ].join(',');

    linhas.push(linha);
  });

  // Estatísticas
  linhas.push('');
  linhas.push(`# Distribuição de Notas`);

  // Calcula distribuição por faixas
  const faixas = {
    '0-20': 0,
    '21-40': 0,
    '41-60': 0,
    '61-80': 0,
    '81-100': 0,
  };

  relatorio.resultados.forEach((resultado) => {
    const percentual = Math.round(resultado.percentualAcerto * 100);

    if (percentual <= 20) faixas['0-20']++;
    else if (percentual <= 40) faixas['21-40']++;
    else if (percentual <= 60) faixas['41-60']++;
    else if (percentual <= 80) faixas['61-80']++;
    else faixas['81-100']++;
  });

  Object.entries(faixas).forEach(([faixa, quantidade]) => {
    linhas.push(`# Faixa ${faixa}%: ${quantidade} alunos`);
  });

  return linhas.join('\n');
}
