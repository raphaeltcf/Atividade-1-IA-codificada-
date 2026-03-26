/**
 * Página: Cadastro de Questões
 */

import React, { useEffect, useState } from 'react';
import { FormularioCadastroQuestao, CardQuestao } from '../components/index.js';
import { useQuestoes } from '../hooks/useApi.js';
import { Questao } from '../types/index.js';
import { Search, ChevronDown } from 'lucide-react';

export function PaginaCadastroQuestoes() {
  const { questoes, listar, error } = useQuestoes();
  const [disciplinaFiltro, setDisciplinaFiltro] = useState('');
  const [assuntoFiltro, setAssuntoFiltro] = useState('');
  const [questoesFiltradas, setQuestoesFiltradas] = useState<Questao[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Carrega questões na inicialização
  useEffect(() => {
    const carregarQuestoes = async () => {
      setCarregando(true);
      try {
        await listar();
      } finally {
        setCarregando(false);
      }
    };

    carregarQuestoes();
  }, []);

  // Filtra questões
  useEffect(() => {
    let filtradas = questoes;

    if (disciplinaFiltro) {
      filtradas = filtradas.filter(
        (q) => q.disciplina.toLowerCase() === disciplinaFiltro.toLowerCase()
      );
    }

    if (assuntoFiltro) {
      filtradas = filtradas.filter((q) =>
        q.assunto.toLowerCase().includes(assuntoFiltro.toLowerCase())
      );
    }

    setQuestoesFiltradas(filtradas);
  }, [questoes, disciplinaFiltro, assuntoFiltro]);

  // Obtém disciplinas únicas
  const disciplinas = [...new Set(questoes.map((q) => q.disciplina))];
  const assuntos = [...new Set(questoes.map((q) => q.assunto))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Formulário */}
        <div className="mb-8">
          <FormularioCadastroQuestao />
        </div>

        {/* Listagem */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Questões Cadastradas ({questoesFiltradas.length})
          </h2>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 font-semibold">Erro: {error}</p>
            </div>
          )}

          {/* Filtros */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Disciplina
              </label>
              <select
                value={disciplinaFiltro}
                onChange={(e) => setDisciplinaFiltro(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Todas</option>
                {disciplinas.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Assunto
              </label>
              <select
                value={assuntoFiltro}
                onChange={(e) => setAssuntoFiltro(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Todos</option>
                {assuntos.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setDisciplinaFiltro('');
                  setAssuntoFiltro('');
                }}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition"
              >
                Limpar Filtros
              </button>
            </div>
          </div>

          {/* Questões */}
          {carregando ? (
            <div className="text-center py-8">
              <p className="text-gray-600">Carregando questões...</p>
            </div>
          ) : questoesFiltradas.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">Nenhuma questão encontrada</p>
            </div>
          ) : (
            <div className="space-y-4">
              {questoesFiltradas.map((questao, indice) => (
                <CardQuestao
                  key={questao.id}
                  questao={questao}
                  numero={indice + 1}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PaginaCadastroQuestoes;
