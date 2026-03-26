/**
 * Serviço de Provas
 * Gerencia criação, configuração e gestão de provas
 */

import { Prova, Questao, ModoAlternativas, ModoAvaliacao, QuestaoNaProva } from '../types/index.js';
import { obterQuestao } from './questaoService.js';
import { calcularSomaBinaria, calcularPotencia2 } from '../utils/binaryUtils.js';
import { embaralharAlternativas, embaralharQuestoes } from '../utils/shuffleUtil.js';

/**
 * Armazenamento em memória (em produção usar banco de dados)
 */
const provasStorage = new Map<string, Prova>();

/**
 * Mapa para rastrear gabaritos originais (para validação)
 */
const gabaritoOriginalStorage = new Map<string, Map<string, number>>();

/**
 * Gera ID único para prova
 */
function gerarIdProva(): string {
  return `PROVA${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Prepara uma questão para adicionar à prova
 * Calcula o gabarito e opcionalmente embaralha alternativas
 */
function prepararQuestaoParaProva(
  questao: Questao,
  modoAlternativas: ModoAlternativas,
  embaralhar: boolean = false
): QuestaoNaProva {
  // Obtém alternativas corretas
  const alternativasCorretas = questao.alternativas.filter((a) => a.ehCorreta);

  // Calcula gabarito (soma binária das alternativas corretas)
  const indices = alternativasCorretas.map((a) => a.indice);
  const gabaritoOriginal = calcularSomaBinaria(indices);

  // Se modo é potência de 2, garante que as potências estão calculadas
  let alternativas = questao.alternativas;

  if (modoAlternativas === ModoAlternativas.POTENCIA_2) {
    alternativas = questao.alternativas.map((alt) => ({
      ...alt,
      potencia: calcularPotencia2(alt.indice),
    }));
  }

  // Embaralha alternativas se solicitado
  let alternativasFinais = alternativas;
  if (embaralhar) {
    const { alternativasEmbaralhadas } = embaralharAlternativas(alternativas);
    alternativasFinais = alternativasEmbaralhadas;
  }

  return {
    questaoId: questao.id,
    questaoOriginal: questao,
    alternativasEmbaralhadas: alternativasFinais,
    gabaritoOriginal,
  };
}

/**
 * Cria uma nova prova
 */
export function criarProva(dados: {
  titulo: string;
  descricao: string;
  dataInicio: Date;
  dataFim: Date;
  modoAlternativas?: ModoAlternativas;
  modoAvaliacao?: ModoAvaliacao;
  questoesIds?: string[];
  embaralharQuestoes?: boolean;
  embaralharAlternativas?: boolean;
}): Prova {
  // Validações
  if (dados.dataFim <= dados.dataInicio) {
    throw new Error('Data de término deve ser após data de início');
  }

  const modoAlternativas = dados.modoAlternativas || ModoAlternativas.SEQUENCIAL;
  const modoAvaliacao = dados.modoAvaliacao || ModoAvaliacao.TUDO_OU_NADA;
  const embaralharQ = dados.embaralharQuestoes !== false;
  const embaralharA = dados.embaralharAlternativas !== false;

  // Prepara questões
  const questoesIds = dados.questoesIds || [];
  const questoes: QuestaoNaProva[] = [];
  const gabarito = new Map<string, number>();

  for (const questaoId of questoesIds) {
    const questao = obterQuestao(questaoId);

    if (!questao) {
      throw new Error(`Questão com ID ${questaoId} não encontrada`);
    }

    const questaoNaProva = prepararQuestaoParaProva(questao, modoAlternativas, embaralharA);
    questoes.push(questaoNaProva);

    gabarito.set(questaoId, questaoNaProva.gabaritoOriginal);
  }

  // Embaralha questões se solicitado
  let questoesFinais = questoes;
  if (embaralharQ && questoes.length > 1) {
    const { questoesEmbaralhadas } = embaralharQuestoes(questoes as any);
    questoesFinais = questoesEmbaralhadas as any;
  }

  const prova: Prova = {
    id: gerarIdProva(),
    titulo: dados.titulo,
    descricao: dados.descricao,
    dataInicio: dados.dataInicio,
    dataFim: dados.dataFim,
    modoAlternativas,
    modoAvaliacao,
    questoes: questoesFinais,
    gabarito,
    dataCriacao: new Date(),
    dataAtualizacao: new Date(),
  };

  provasStorage.set(prova.id, prova);

  // Armazena gabarito original para validação
  gabaritoOriginalStorage.set(prova.id, new Map(gabarito));

  return prova;
}

/**
 * Obtém uma prova pelo ID
 */
export function obterProva(id: string): Prova | undefined {
  return provasStorage.get(id);
}

/**
 * Lista todas as provas
 */
export function listarProvas(): Prova[] {
  return Array.from(provasStorage.values());
}

/**
 * Lista provas ativas (dentro do período de aplicação)
 */
export function listarProvasAtivas(): Prova[] {
  const agora = new Date();
  return Array.from(provasStorage.values()).filter(
    (p) => p.dataInicio <= agora && agora <= p.dataFim
  );
}

/**
 * Adiciona uma questão a uma prova existente
 */
export function adicionarQuestaoAProva(provaId: string, questaoId: string): Prova {
  const prova = provasStorage.get(provaId);

  if (!prova) {
    throw new Error(`Prova com ID ${provaId} não encontrada`);
  }

  const questao = obterQuestao(questaoId);

  if (!questao) {
    throw new Error(`Questão com ID ${questaoId} não encontrada`);
  }

  // Verifica se questão já está na prova
  if (prova.questoes.some((q) => q.questaoId === questaoId)) {
    throw new Error('Questão já existe nesta prova');
  }

  // Prepara e adiciona
  const questaoNaProva = prepararQuestaoParaProva(questao, prova.modoAlternativas, false);
  prova.questoes.push(questaoNaProva);
  prova.gabarito.set(questaoId, questaoNaProva.gabaritoOriginal);
  prova.dataAtualizacao = new Date();

  return prova;
}

/**
 * Remove uma questão de uma prova
 */
export function removerQuestaoDeProva(provaId: string, questaoId: string): Prova {
  const prova = provasStorage.get(provaId);

  if (!prova) {
    throw new Error(`Prova com ID ${provaId} não encontrada`);
  }

  const indiceQuestao = prova.questoes.findIndex((q) => q.questaoId === questaoId);

  if (indiceQuestao === -1) {
    throw new Error('Questão não encontrada nesta prova');
  }

  prova.questoes.splice(indiceQuestao, 1);
  prova.gabarito.delete(questaoId);
  prova.dataAtualizacao = new Date();

  return prova;
}

/**
 * Obtém o gabarito de uma prova
 */
export function obterGabaritoProva(provaId: string): Map<string, number> {
  const prova = provasStorage.get(provaId);

  if (!prova) {
    throw new Error(`Prova com ID ${provaId} não encontrada`);
  }

  return new Map(prova.gabarito);
}

/**
 * Valida integridade do gabarito de uma prova
 */
export function validarGabaritoProva(provaId: string): boolean {
  const provaAtual = provasStorage.get(provaId);
  const gabaritoOriginal = gabaritoOriginalStorage.get(provaId);

  if (!provaAtual || !gabaritoOriginal) {
    return false;
  }

  // Verifica se os gabaritos coincidem
  if (provaAtual.gabarito.size !== gabaritoOriginal.size) {
    return false;
  }

  for (const [questaoId, valor] of gabaritoOriginal) {
    if (provaAtual.gabarito.get(questaoId) !== valor) {
      return false;
    }
  }

  return true;
}

/**
 * Atualiza uma prova
 */
export function atualizarProva(id: string, dados: Partial<Prova>): Prova {
  const prova = provasStorage.get(id);

  if (!prova) {
    throw new Error(`Prova com ID ${id} não encontrada`);
  }

  const provaAtualizada: Prova = {
    ...prova,
    ...dados,
    id: prova.id, // ID não pode mudar
    dataCriacao: prova.dataCriacao, // Data criação não pode mudar
    dataAtualizacao: new Date(),
  };

  provasStorage.set(id, provaAtualizada);
  return provaAtualizada;
}

/**
 * Deleta uma prova
 */
export function deletarProva(id: string): boolean {
  gabaritoOriginalStorage.delete(id);
  return provasStorage.delete(id);
}

/**
 * Limpa todas as provas (apenas para testes)
 */
export function limparProvas(): void {
  provasStorage.clear();
  gabaritoOriginalStorage.clear();
}

/**
 * Obtém estatísticas de provas
 */
export function obterEstatisticasProvas() {
  const provas = Array.from(provasStorage.values());
  const agora = new Date();

  const ativas = provas.filter((p) => p.dataInicio <= agora && agora <= p.dataFim);
  const proximasComecando = provas.filter((p) => p.dataInicio > agora);
  const finalidades = provas.filter((p) => p.dataFim < agora);

  return {
    totalProvas: provas.length,
    provasAtivas: ativas.length,
    proximasComecando: proximasComecando.length,
    provasFinalizadas: finalidades.length,
    questoesTotais: provas.reduce((total, p) => total + p.questoes.length, 0),
  };
}
