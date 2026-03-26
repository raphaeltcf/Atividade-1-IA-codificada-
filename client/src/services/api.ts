/**
 * Serviço de API - Integração com Backend
 */

import { Questao, Prova, RespostaAluno, ResultadoProva } from '../types/index.js';

export interface RelatarioTurma {
  provaId: string;
  titulProva: string;
  modo: string;
  totalAlunos: number;
  mediaGeral: number;
  notaMenor: number;
  notaMaior: number;
  resultados: Array<{
    cpf: string;
    nome: string;
    matricula?: string;
    pontuacaoTotal: number;
    pontuacaoMaxima: number;
    percentualAcerto: number;
    status: string;
  }>;
}

// Usar variável de ambiente para URL da API
// Em desenvolvimento: http://localhost:3000/api
// Em Docker: /api (proxy do Nginx)
const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Tratamento de erros genérico
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.erro || `HTTP ${response.status}`);
  }
  return response.json();
}

/**
 * QUESTÕES
 */

export const questaoService = {
  /**
   * Cria uma nova questão
   */
  async criar(dados: {
    disciplina: string;
    assunto: string;
    enunciado: string;
    alternativas: Array<{ texto: string; ehCorreta: boolean }>;
    pontuacaoMaxima: number;
  }): Promise<Questao> {
    const response = await fetch(`${API_BASE_URL}/questoes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    const data = await handleResponse<{ questao: Questao }>(response);
    return data.questao;
  },

  /**
   * Lista questões
   */
  async listar(filtros?: {
    disciplina?: string;
    assunto?: string;
  }): Promise<Questao[]> {
    const params = new URLSearchParams();
    if (filtros?.disciplina) params.append('disciplina', filtros.disciplina);
    if (filtros?.assunto) params.append('assunto', filtros.assunto);

    const response = await fetch(`${API_BASE_URL}/questoes?${params.toString()}`);
    const data = await handleResponse<{ questoes: Questao[] }>(response);
    return data.questoes;
  },

  /**
   * Obtém uma questão por ID
   */
  async obter(id: string): Promise<Questao> {
    const response = await fetch(`${API_BASE_URL}/questoes/${id}`);
    return handleResponse<Questao>(response);
  },

  /**
   * Atualiza uma questão
   */
  async atualizar(id: string, dados: Partial<Questao>): Promise<Questao> {
    const response = await fetch(`${API_BASE_URL}/questoes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    const data = await handleResponse<{ questao: Questao }>(response);
    return data.questao;
  },

  /**
   * Deleta uma questão
   */
  async deletar(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/questoes/${id}`, {
      method: 'DELETE',
    });
    await handleResponse<void>(response);
  },

  /**
   * Obtém estatísticas
   */
  async obterEstatisticas(): Promise<{
    totalQuestoes: number;
    disciplinas: Record<string, number>;
    assuntos: Record<string, number>;
  }> {
    const response = await fetch(`${API_BASE_URL}/questoes/stats/resumo`);
    return handleResponse(response);
  },
};

/**
 * PROVAS
 */

export const provaService = {
  /**
   * Cria uma nova prova
   */
  async criar(dados: {
    titulo: string;
    descricao: string;
    dataInicio: string;
    dataFim: string;
    modoAlternativas?: string;
    modoAvaliacao?: string;
    questoesIds?: string[];
    embaralharQuestoes?: boolean;
    embaralharAlternativas?: boolean;
  }): Promise<Prova> {
    const response = await fetch(`${API_BASE_URL}/provas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    const data = await handleResponse<{ prova: Prova }>(response);
    return data.prova;
  },

  /**
   * Lista provas
   */
  async listar(ativas?: boolean): Promise<Prova[]> {
    const params = ativas ? '?ativas=true' : '';
    const response = await fetch(`${API_BASE_URL}/provas${params}`);
    const data = await handleResponse<{ provas: Prova[] }>(response);
    return data.provas;
  },

  /**
   * Obtém uma prova por ID
   */
  async obter(id: string): Promise<Prova> {
    const response = await fetch(`${API_BASE_URL}/provas/${id}`);
    return handleResponse<Prova>(response);
  },

  /**
   * Atualiza uma prova
   */
  async atualizar(id: string, dados: Partial<Prova>): Promise<Prova> {
    const response = await fetch(`${API_BASE_URL}/provas/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    const data = await handleResponse<{ prova: Prova }>(response);
    return data.prova;
  },

  /**
   * Deleta uma prova
   */
  async deletar(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/provas/${id}`, {
      method: 'DELETE',
    });
    await handleResponse<void>(response);
  },

  /**
   * Adiciona questão à prova
   */
  async adicionarQuestao(provaId: string, questaoId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/provas/${provaId}/questoes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questaoId }),
    });
    await handleResponse<void>(response);
  },

  /**
   * Remove questão da prova
   */
  async removerQuestao(provaId: string, questaoId: string): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/provas/${provaId}/questoes/${questaoId}`,
      { method: 'DELETE' }
    );
    await handleResponse<void>(response);
  },

  /**
   * Obtém gabarito da prova
   */
  async obterGabarito(provaId: string): Promise<Record<string, number>> {
    const response = await fetch(`${API_BASE_URL}/provas/${provaId}/gabarito`);
    const data = await handleResponse<{ gabarito: Record<string, number> }>(response);
    return data.gabarito;
  },

  /**
   * Gera CSV do gabarito
   */
  async gerarCSVGabarito(provaId: string): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/provas/${provaId}/gabarito/csv`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response.blob();
  },

  /**
   * Corrige prova
   */
  async corrigir(
    provaId: string,
    alunoId: string,
    respostas: RespostaAluno[]
  ): Promise<ResultadoProva> {
    const response = await fetch(`${API_BASE_URL}/provas/${provaId}/corrigir`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alunoId, respostas }),
    });
    const data = await handleResponse<{ resultado: ResultadoProva }>(response);
    return data.resultado;
  },

  /**
   * Obtém estatísticas
   */
  async obterEstatisticas(): Promise<{
    totalProvas: number;
    provasAtivas: number;
    proximasComecando: number;
    provasFinalizadas: number;
    questoesTotais: number;
  }> {
    const response = await fetch(`${API_BASE_URL}/provas/stats/resumo`);
    return handleResponse(response);
  },
};

/**
 * Utilitários
 */

export function downloadBlob(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

/**
 * CORREÇÃO E RELATÓRIOS
 */

export const correcaoService = {
  /**
   * Processa respostas de alunos de uma turma
   */
  async processarTurma(
    provaId: string,
    csvRespostas: string
  ): Promise<RelatarioTurma> {
    const response = await fetch(`${API_BASE_URL}/correcao/processar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provaId, csvRespostas }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.erro || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.relatorio;
  },

  /**
   * Gera CSV do relatório
   */
  async gerarCSVRelatorio(
    provaId: string,
    csvRespostas: string
  ): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/correcao/gerar-relatorio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provaId, csvRespostas }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return response.blob();
  },

  /**
   * Testa o parse de CSV
   */
  async testarExemplo(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/correcao/exemplo`, {
      method: 'POST',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.erro || `HTTP ${response.status}`);
    }

    return response.json();
  },
};
