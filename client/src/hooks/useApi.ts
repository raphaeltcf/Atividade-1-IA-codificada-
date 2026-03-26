/**
 * Hooks customizados para gerenciamento de estado
 */

import { useState, useCallback } from 'react';
import { Questao, Prova } from '../types/index.js';
import { questaoService, provaService } from '../services/api.js';

/**
 * Hook para gerenciar estado de carregamento e erro
 */
export function useAsyncState<T>(initialValue: T) {
  const [data, setData] = useState<T>(initialValue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (asyncFunction: () => Promise<T>) => {
      setLoading(true);
      setError(null);
      try {
        const result = await asyncFunction();
        setData(result);
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro desconhecido';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { data, loading, error, setData, execute };
}

/**
 * Hook para gerenciar questões
 */
export function useQuestoes() {
  const [questoes, setQuestoes] = useState<Questao[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const listar = useCallback(async (filtros?: { disciplina?: string; assunto?: string }) => {
    setLoading(true);
    setError(null);
    try {
      const dados = await questaoService.listar(filtros);
      setQuestoes(dados);
      return dados;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao listar questões';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const criar = useCallback(async (dados: Parameters<typeof questaoService.criar>[0]) => {
    setLoading(true);
    setError(null);
    try {
      const novaQuestao = await questaoService.criar(dados);
      setQuestoes((prev) => [...prev, novaQuestao]);
      return novaQuestao;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao criar questão';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deletar = useCallback(async (id: string) => {
    try {
      await questaoService.deletar(id);
      setQuestoes((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao deletar questão';
      setError(message);
      throw err;
    }
  }, []);

  return {
    questoes,
    loading,
    error,
    listar,
    criar,
    deletar,
    setError,
  };
}

/**
 * Hook para gerenciar provas
 */
export function useProvas() {
  const [provas, setProvas] = useState<Prova[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const listar = useCallback(async (ativas?: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const dados = await provaService.listar(ativas);
      setProvas(dados);
      return dados;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao listar provas';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const criar = useCallback(async (dados: Parameters<typeof provaService.criar>[0]) => {
    setLoading(true);
    setError(null);
    try {
      const novaProva = await provaService.criar(dados);
      setProvas((prev) => [...prev, novaProva]);
      return novaProva;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao criar prova';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deletar = useCallback(async (id: string) => {
    try {
      await provaService.deletar(id);
      setProvas((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao deletar prova';
      setError(message);
      throw err;
    }
  }, []);

  const obter = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        return await provaService.obter(id);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao obter prova';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    provas,
    loading,
    error,
    listar,
    criar,
    deletar,
    obter,
    setError,
  };
}
