/**
 * Serviço de Questões
 * Gerencia CRUD de questões e sua persistência
 */

import { Questao, Alternativa } from '../types/index.js';
import { calcularPotencia2 } from '../utils/binaryUtils.js';

/**
 * Armazenamento em memória (em produção usar banco de dados)
 */
const questoesStorage = new Map<string, Questao>();

/**
 * Gera ID único para questão
 */
function gerarIdQuestao(): string {
  return `Q${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Valida se uma questão tem exatamente um gabarito correto
 */
function validarGabarito(alternativas: Alternativa[]): boolean {
  const corretas = alternativas.filter((a) => a.ehCorreta);
  return corretas.length > 0;
}

/**
 * Valida se os índices das alternativas estão corretos
 */
function validarIndices(alternativas: Alternativa[]): boolean {
  return alternativas.every((alt, idx) => alt.indice === idx);
}

/**
 * Cria uma nova questão
 */
export function criarQuestao(dados: {
  disciplina: string;
  assunto: string;
  enunciado: string;
  alternativas: Array<{ texto: string; ehCorreta: boolean }>;
  pontuacaoMaxima: number;
}): Questao {
  // Validações
  if (dados.alternativas.length < 2) {
    throw new Error('Questão deve ter pelo menos 2 alternativas');
  }

  if (dados.alternativas.length > 10) {
    throw new Error('Questão não pode ter mais de 10 alternativas');
  }

  if (!validarGabarito(dados.alternativas as any)) {
    throw new Error('Questão deve ter pelo menos uma alternativa marcada como correta');
  }

  if (dados.pontuacaoMaxima <= 0) {
    throw new Error('Pontuação deve ser maior que zero');
  }

  // Cria alternativas com índices
  const alternativas: Alternativa[] = dados.alternativas.map((alt, indice) => ({
    id: `ALT${Date.now()}${indice}`,
    texto: alt.texto,
    indice,
    ehCorreta: alt.ehCorreta,
    potencia: calcularPotencia2(indice),
  }));

  const questao: Questao = {
    id: gerarIdQuestao(),
    disciplina: dados.disciplina,
    assunto: dados.assunto,
    enunciado: dados.enunciado,
    alternativas,
    pontuacaoMaxima: dados.pontuacaoMaxima,
    dataCriacao: new Date(),
    dataAtualizacao: new Date(),
  };

  questoesStorage.set(questao.id, questao);
  return questao;
}

/**
 * Obtém uma questão pelo ID
 */
export function obterQuestao(id: string): Questao | undefined {
  return questoesStorage.get(id);
}

/**
 * Lista todas as questões
 */
export function listarQuestoes(): Questao[] {
  return Array.from(questoesStorage.values());
}

/**
 * Lista questões por disciplina
 */
export function listarQuestoesPorDisciplina(disciplina: string): Questao[] {
  return Array.from(questoesStorage.values()).filter(
    (q) => q.disciplina.toLowerCase() === disciplina.toLowerCase()
  );
}

/**
 * Lista questões por assunto
 */
export function listarQuestoesPorAssunto(assunto: string): Questao[] {
  return Array.from(questoesStorage.values()).filter((q) =>
    q.assunto.toLowerCase().includes(assunto.toLowerCase())
  );
}

/**
 * Atualiza uma questão existente
 */
export function atualizarQuestao(id: string, dados: Partial<Questao>): Questao {
  const questao = questoesStorage.get(id);

  if (!questao) {
    throw new Error(`Questão com ID ${id} não encontrada`);
  }

  const questaoAtualizada: Questao = {
    ...questao,
    ...dados,
    id: questao.id, // ID não pode mudar
    dataCriacao: questao.dataCriacao, // Data criação não pode mudar
    dataAtualizacao: new Date(),
  };

  questoesStorage.set(id, questaoAtualizada);
  return questaoAtualizada;
}

/**
 * Deleta uma questão
 */
export function deletarQuestao(id: string): boolean {
  return questoesStorage.delete(id);
}

/**
 * Obtém o gabarito de uma questão (índices das alternativas corretas)
 */
export function obterGabaritoQuestao(questaoId: string): number[] {
  const questao = questoesStorage.get(questaoId);

  if (!questao) {
    throw new Error(`Questão com ID ${questaoId} não encontrada`);
  }

  return questao.alternativas
    .filter((alt) => alt.ehCorreta)
    .map((alt) => alt.indice);
}

/**
 * Limpa todas as questões (apenas para testes)
 */
export function limparQuestoes(): void {
  questoesStorage.clear();
}

/**
 * Obtém estatísticas de questões
 */
export function obterEstatisticas() {
  const questoes = Array.from(questoesStorage.values());

  const disciplinas = new Map<string, number>();
  const assuntos = new Map<string, number>();

  questoes.forEach((q) => {
    disciplinas.set(q.disciplina, (disciplinas.get(q.disciplina) || 0) + 1);
    assuntos.set(q.assunto, (assuntos.get(q.assunto) || 0) + 1);
  });

  return {
    totalQuestoes: questoes.length,
    disciplinas: Object.fromEntries(disciplinas),
    assuntos: Object.fromEntries(assuntos),
  };
}
