/**
 * Interface para uma alternativa de questão
 */
export interface Alternativa {
  id: string;
  texto: string;
  indice: number; // 0 para A, 1 para B, 2 para C, etc.
  ehCorreta: boolean;
  potencia?: number; // 2^indice quando modo Potência de 2 é usado
}

/**
 * Interface para uma questão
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
 * Enum para definir o modo de alternativas
 */
export enum ModoAlternativas {
  SEQUENCIAL = 'SEQUENCIAL', // A, B, C, D, E
  POTENCIA_2 = 'POTENCIA_2', // 1, 2, 4, 8, 16
}

/**
 * Enum para modo de avaliação
 */
export enum ModoAvaliacao {
  TUDO_OU_NADA = 'TUDO_OU_NADA',
  PROPORCIONAL = 'PROPORCIONAL',
  RIGOROSO = 'RIGOROSO', // Qualquer bit errado = 0
}

/**
 * Interface para questão em uma prova
 */
export interface QuestaoNaProva {
  questaoId: string;
  questaoOriginal: Questao;
  alternativasEmbaralhadas: Alternativa[];
  gabaritoOriginal: number; // Soma binária das alternativas corretas
}

/**
 * Interface para uma prova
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
  gabarito: Map<string, number>; // Map de questaoId -> soma binária esperada
  dataCriacao: Date;
  dataAtualizacao: Date;
}

/**
 * Interface para respostas do aluno
 */
export interface RespostaAluno {
  questaoId: string;
  valorResposta: number; // Soma binária das alternativas selecionadas
}

/**
 * Interface para resultado de correção
 */
export interface ResultadoCorrecao {
  questaoId: string;
  esperado: number;
  respondido: number;
  taxaAcerto: number; // 0 a 1
  pontosGanhos: number;
  totalPontos: number;
}

/**
 * Interface para resultado da prova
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
 * Interface para linha do gabarito CSV
 */
export interface LinhaGabarito {
  idQuestao: string;
  respostasCorretas: string; // Descrição das alternativas corretas (ex: "B, D")
  somaEsperada: number; // Suma binária das potências
  pontuacaoMaxima: number;
}

/**
 * Interface para dados de exportação CSV
 */
export interface DadosGabaritoCSV {
  idProva: string;
  titulo: string;
  dataCriacao: string;
  modoAlternativas: string;
  modoAvaliacao: string;
  linhas: LinhaGabarito[];
  somaTotal: number;
}

/**
 * Interface para respostas de um aluno em uma prova (para upload)
 */
export interface RespostasAlunoCSV {
  cpf: string;
  nome: string;
  matricula?: string;
  questoes: Record<string, number>; // Map de questaoId -> soma respondida
}

/**
 * Interface para resultado individual de aluno
 */
export interface ResultadoAluno {
  cpf: string;
  nome: string;
  matricula?: string;
  provaId: string;
  resultados: ResultadoCorrecao[];
  pontuacaoTotal: number;
  pontuacaoMaxima: number;
  percentualAcerto: number;
  status: 'APROVADO' | 'REPROVADO' | 'EM_ANALISE';
  dataCorrecao: Date;
  modo: string; // RIGOROSO, PROPORCIONAL, TUDO_OU_NADA
}

/**
 * Interface para relatório de turma
 */
export interface RelatarioTurma {
  provaId: string;
  titulProva: string;
  modo: string;
  totalAlunos: number;
  mediaGeral: number;
  notaMenor: number;
  notaMaior: number;
  resultados: ResultadoAluno[];
}
