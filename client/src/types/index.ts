/**
 * Interfaces TypeScript para o Frontend
 * Compartilham estrutura com o Backend
 */

/**
 * Alternativa de uma questão
 */
export interface Alternativa {
  id: string;
  texto: string;
  indice: number;
  ehCorreta: boolean;
  potencia?: number;
}

/**
 * Questão
 */
export interface Questao {
  id: string;
  disciplina: string;
  assunto: string;
  enunciado: string;
  alternativas: Alternativa[];
  pontuacaoMaxima: number;
  dataCriacao: Date;
  dataAtualizacao: Date;
}

/**
 * Modo de alternativas
 */
export enum ModoAlternativas {
  SEQUENCIAL = 'SEQUENCIAL',
  POTENCIA_2 = 'POTENCIA_2',
}

/**
 * Modo de avaliação
 */
export enum ModoAvaliacao {
  TUDO_OU_NADA = 'TUDO_OU_NADA',
  PROPORCIONAL = 'PROPORCIONAL',
}

/**
 * Questão em uma prova
 */
export interface QuestaoNaProva {
  questaoId: string;
  questaoOriginal: Questao;
  alternativasEmbaralhadas: Alternativa[];
  gabaritoOriginal: number;
}

/**
 * Prova
 */
export interface Prova {
  id: string;
  titulo: string;
  descricao: string;
  dataInicio: Date;
  dataFim: Date;
  modoAlternativas: ModoAlternativas;
  modoAvaliacao: ModoAvaliacao;
  questoes: QuestaoNaProva[];
  gabarito: Record<string, number>;
  dataCriacao: Date;
  dataAtualizacao: Date;
}

/**
 * Resposta do aluno
 */
export interface RespostaAluno {
  questaoId: string;
  valorResposta: number;
}

/**
 * Resultado de correção
 */
export interface ResultadoCorrecao {
  questaoId: string;
  esperado: number;
  respondido: number;
  taxaAcerto: number;
  pontosGanhos: number;
  totalPontos: number;
}

/**
 * Resultado da prova
 */
export interface ResultadoProva {
  provaId: string;
  alunoId: string;
  resultados: ResultadoCorrecao[];
  pontuacaoTotal: number;
  pontuacaoMaxima: number;
  percentualAcerto: number;
  status: 'APROVADO' | 'REPROVADO' | 'EM_ANALISE';
  dataCorrecao: Date;
}

/**
 * Resposta para requisições da API
 */
export interface APIResponse<T> {
  data?: T;
  mensagem?: string;
  erro?: string;
  total?: number;
}
