/**
 * Utilitários para trabalhar com sistema binário e potências de 2
 */

/**
 * Calcula a potência de 2 para um índice (0 = 2^0 = 1, 1 = 2^1 = 2, etc)
 */
export function calcularPotencia2(indice: number): number {
  return Math.pow(2, indice);
}

/**
 * Converte um índice de alternativa para sua letra (0=A, 1=B, 2=C, etc)
 */
export function indicePraLetra(indice: number): string {
  return String.fromCharCode(65 + indice); // 65 é ASCII para 'A'
}

/**
 * Converte uma letra de alternativa para seu índice (A=0, B=1, C=2, etc)
 */
export function letraParaIndice(letra: string): number {
  return letra.charCodeAt(0) - 65;
}

/**
 * Calcula a soma binária das alternativas selecionadas
 * @param indices Array com índices das alternativas (0, 1, 2, etc.)
 * @returns Soma das potências de 2 correspondentes
 */
export function calcularSomaBinaria(indices: number[]): number {
  return indices.reduce((soma, indice) => {
    return soma + calcularPotencia2(indice);
  }, 0);
}

/**
 * Extrai os índices de alternativas a partir de uma soma binária
 * @param soma Valor numérico que representa seleções em binário
 * @returns Array com os índices das alternativas selecionadas
 */
export function extrairIndicesDesSoma(soma: number): number[] {
  const indices: number[] = [];
  let valor = soma;
  let indice = 0;

  while (valor > 0) {
    if (valor % 2 === 1) {
      indices.push(indice);
    }
    valor = Math.floor(valor / 2);
    indice++;
  }

  return indices;
}

/**
 * Descreve uma soma binária em formato legível (ex: "A, C, D")
 * @param soma Valor numérico
 * @returns String descritiva das alternativas
 */
export function descreverSoma(soma: number): string {
  if (soma === 0) return 'Nenhuma';

  const indices = extrairIndicesDesSoma(soma);
  return indices.map(indicePraLetra).join(', ');
}

/**
 * Valida se uma soma binária é válida para o número de alternativas
 */
export function validarSoma(soma: number, numAlternativas: number): boolean {
  const maxSoma = Math.pow(2, numAlternativas) - 1;
  return soma >= 0 && soma <= maxSoma;
}

/**
 * Calcula a taxa de acerto entre resposta esperada e respondida
 * Em modo potência de 2, considera a interseção das alternativas
 * @param esperado Soma esperada
 * @param respondido Soma respondida
 * @returns Taxa de acerto de 0 a 1
 */
export function calcularTaxaAcerto(esperado: number, respondido: number): number {
  if (esperado === 0) return respondido === 0 ? 1 : 0;

  // Extrai os bits corretos e respondidos
  const indicesEsperados = extrairIndicesDesSoma(esperado);
  const indicesRespondidos = extrairIndicesDesSoma(respondido);

  // Calcula interseção (acertos)
  const acertos = indicesEsperados.filter(i => indicesRespondidos.includes(i)).length;

  // Taxa = acertos / total de alternativas esperadas
  return acertos / Math.max(indicesEsperados.length, 1);
}
