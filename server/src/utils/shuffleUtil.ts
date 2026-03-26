/**
 * Utilitários para embaralhamento (shuffle) de questões e alternativas
 * Mantém rastreabilidade do gabarito original
 */

import { Alternativa, Questao } from '../types/index.js';

/**
 * Interface para rastrear mapeamento de shuffle
 */
export interface MapeamentoShuffle {
  indiceOriginal: number;
  indiceNovaPos: number;
}

/**
 * Fisher-Yates shuffle - embaralha um array in-place
 * @param array Array a ser embaralhado
 * @returns Cópia embaralhada do array
 */
function shuffleArray<T>(array: T[]): T[] {
  const copia = [...array];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/**
 * Embaralha as alternativas de uma questão e retorna mapeamento
 * @param alternativas Array original de alternativas
 * @returns Objeto com alternativas embaralhadas e mapeamento
 */
export function embaralharAlternativas(
  alternativas: Alternativa[]
): { alternativasEmbaralhadas: Alternativa[]; mapeamento: MapeamentoShuffle[] } {
  const copia = alternativas.map((alt, indiceOriginal) => ({
    ...alt,
    indiceOriginal,
  }));

  // Embaralha
  const embaralhadas = shuffleArray(copia);

  // Cria mapeamento
  const mapeamento: MapeamentoShuffle[] = embaralhadas.map((alt, indiceNovo) => ({
    indiceOriginal: alt.indiceOriginal,
    indiceNovaPos: indiceNovo,
  }));

  // Remove a propriedade temporária e atualiza índices
  const alternativasComIndicesAtualizados = embaralhadas.map((alt, novoIndice) => ({
    ...alt,
    indice: novoIndice,
  }));

  return {
    alternativasEmbaralhadas: alternativasComIndicesAtualizados,
    mapeamento,
  };
}

/**
 * Embaralha um array de questões
 * @param questoes Array de questões
 * @returns Objeto com questões embaralhadas e seus índices originais
 */
export function embaralharQuestoes(questoes: Questao[]): {
  questoesEmbaralhadas: Questao[];
  mapeamento: Map<string, number>;
} {
  const questoesComIndice = questoes.map((q, indiceOriginal) => ({
    ...q,
    indiceOriginal,
  }));

  const embaralhadas = shuffleArray(questoesComIndice);

  const mapeamento = new Map<string, number>();
  embaralhadas.forEach((q) => {
    mapeamento.set(q.id, q.indiceOriginal);
  });

  // Remove a propriedade temporária
  const questoesLimpas = embaralhadas.map(({ indiceOriginal, ...resto }) => resto);

  return {
    questoesEmbaralhadas: questoesLimpas,
    mapeamento,
  };
}

/**
 * Reconstrói a resposta original a partir de resposta em questões embaralhadas
 * @param respostaEmbaralhada Indices da resposta depois do shuffle
 * @param mapeamento Mapeamento do shuffle
 * @returns Indices da resposta no estado original
 */
export function reconstruirRespostaOriginal(
  respostaEmbaralhada: number[],
  mapeamento: MapeamentoShuffle[]
): number[] {
  return respostaEmbaralhada.map((indiceEmbaralhado) => {
    const mapa = mapeamento.find((m) => m.indiceNovaPos === indiceEmbaralhado);
    return mapa ? mapa.indiceOriginal : indiceEmbaralhado;
  });
}

/**
 * Valida integridade do embaralhamento
 * @param original Array original
 * @param embaralhado Array embaralhado
 * @returns true se todos os elementos estão presentes
 */
export function validarShuffle<T extends { id: string }>(
  original: T[],
  embaralhado: T[]
): boolean {
  if (original.length !== embaralhado.length) return false;

  const idsOriginais = new Set(original.map((item) => item.id));
  const idsEmbaralhados = new Set(embaralhado.map((item) => item.id));

  for (const id of idsOriginais) {
    if (!idsEmbaralhados.has(id)) return false;
  }

  return true;
}

/**
 * Gera seed para embaralhamento reproduzível
 * Útil para testes
 */
export function gerarSeedShuffle(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Embaralha com seed para reprodução
 * (Implementação básica - em produção usar biblioteca como seedrandom)
 */
export function shuffleComSeed<T>(array: T[], seed: string): T[] {
  const seeded = array.map((item) => ({
    item,
    sort: Math.sin(seed.charCodeAt(array.indexOf(item))) * 10000,
  }));

  return seeded.sort((a, b) => a.sort - b.sort).map((x) => x.item);
}
