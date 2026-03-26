/**
 * Página: Gerenciamento de Provas - VERSÃO CORRIGIDA
 * 
 * Alterações:
 * 1. Corrigiu hook useProvas() sendo chamado dentro do handler
 * 2. Adicionou tratamento de erro melhorado
 * 3. Adicionou feedback visual em tempo real
 */

import React, { useEffect, useState } from 'react';
import { CardProva } from '../components/index.js';
import { useProvas, useQuestoes } from '../hooks/useApi.js';
import { Prova, ModoAlternativas, ModoAvaliacao } from '../types/index.js';
import { Plus, Loader, AlertCircle, CheckCircle } from 'lucide-react';

export function PaginaProvas() {
  const { provas, listar: listarProvas, deletar, loading, error } = useProvas();
  const { questoes, listar: listarQuestoes } = useQuestoes();

  const [mostrarFormularioNova, setMostrarFormularioNova] = useState(false);
  const [mostrapenasAtivas, setMostrarApenasAtivas] = useState(false);
  const [carregando, setCarregando] = useState(true);

  // Formulário
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [modoAlternativas, setModoAlternativas] = useState(
    ModoAlternativas.POTENCIA_2
  );
  const [modoAvaliacao, setModoAvaliacao] = useState(ModoAvaliacao.PROPORCIONAL);
  const [questoesIds, setQuestoesIds] = useState<string[]>([]);
  const [criando, setCriando] = useState(false);
  
  // Mensagens de feedback
  const [msgSucesso, setMsgSucesso] = useState('');
  const [msgErro, setMsgErro] = useState('');

  // Carrega dados na inicialização
  useEffect(() => {
    const carregar = async () => {
      setCarregando(true);
      try {
        await Promise.all([listarProvas(), listarQuestoes()]);
      } finally {
        setCarregando(false);
      }
    };

    carregar();
  }, []);

  /**
   * ✅ CORRIGIDO: Usar o hook `criar` obtido do hook useProvas(),
   * em vez de chamar useProvas() novamente dentro do handler
   */
  const { criar: criarProva } = useProvas();

  const handleCriarProva = async (e: React.FormEvent) => {
    e.preventDefault();
    setCriando(true);
    setMsgErro('');
    setMsgSucesso('');

    try {
      // Validação básica
      if (!titulo.trim() || questoesIds.length === 0) {
        setMsgErro('Preencha o título e selecione pelo menos uma questão');
        setCriando(false);
        return;
      }

      // ✅ Chamar o `criar` do hook, não chamar useProvas() novamente
      await criarProva({
        titulo,
        descricao,
        dataInicio,
        dataFim,
        modoAlternativas,
        modoAvaliacao,
        questoesIds,
        embaralharQuestoes: true,
        embaralharAlternativas: true,
      });

      // Resetar formulário
      setTitulo('');
      setDescricao('');
      setDataInicio('');
      setDataFim('');
      setQuestoesIds([]);
      setMostrarFormularioNova(false);
      setMsgSucesso('✓ Prova criada com sucesso!');

      // Recarregar provas
      await listarProvas();
      
      // Limpar mensagem após 3s
      setTimeout(() => setMsgSucesso(''), 3000);
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : 'Erro ao criar prova';
      console.error('❌ Erro ao criar prova:', err);
      setMsgErro(mensagem);
    } finally {
      setCriando(false);
    }
  };

  const handleDeletarProva = async (id: string) => {
    try {
      await deletar(id);
      setMsgSucesso('✓ Prova deletada com sucesso');
      setTimeout(() => setMsgSucesso(''), 3000);
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : 'Erro ao deletar prova';
      console.error('❌ Erro ao deletar prova:', err);
      setMsgErro(mensagem);
    }
  };

  const provasExibir = mostrapenasAtivas
    ? provas.filter((p) => {
        const agora = new Date();
        return new Date(p.dataInicio) <= agora && agora <= new Date(p.dataFim);
      })
    : provas;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Gerenciamento de Provas</h1>
          <button
            onClick={() => setMostrarFormularioNova(!mostrarFormularioNova)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            Nova Prova
          </button>
        </div>

        {/* Mensagens de Erro */}
        {(error || msgErro) && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-red-700 font-semibold">{error || msgErro}</p>
          </div>
        )}

        {/* Mensagens de Sucesso */}
        {msgSucesso && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-green-700 font-semibold">{msgSucesso}</p>
          </div>
        )}

        {/* Formulário Nova Prova */}
        {mostrarFormularioNova && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Criar Nova Prova</h2>

            <form onSubmit={handleCriarProva} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Título *
                  </label>
                  <input
                    type="text"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    required
                    placeholder="Ex: Avaliação de Matemática"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Modo *
                  </label>
                  <select
                    value={modoAlternativas}
                    onChange={(e) =>
                      setModoAlternativas(e.target.value as ModoAlternativas)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value={ModoAlternativas.SEQUENCIAL}>Sequencial (A,B,C)</option>
                    <option value={ModoAlternativas.POTENCIA_2}>Potências de 2</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição
                </label>
                <textarea
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Descrição da prova..."
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Data de Início *
                  </label>
                  <input
                    type="datetime-local"
                    value={dataInicio}
                    onChange={(e) => setDataInicio(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Data de Término *
                  </label>
                  <input
                    type="datetime-local"
                    value={dataFim}
                    onChange={(e) => setDataFim(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Selecione Questões ({questoesIds.length} selecionadas)
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border border-gray-300 rounded-lg">
                  {questoes.map((q) => (
                    <label key={q.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={questoesIds.includes(q.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setQuestoesIds([...questoesIds, q.id]);
                          } else {
                            setQuestoesIds(questoesIds.filter((id) => id !== q.id));
                          }
                        }}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-700">
                        {q.disciplina} - {q.assunto.substring(0, 20)}...
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={criando || questoesIds.length === 0}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition"
                >
                  {criando ? 'Criando...' : 'Criar Prova'}
                </button>

                <button
                  type="button"
                  onClick={() => setMostrarFormularioNova(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-lg transition"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Filtros */}
        <div className="mb-6 flex gap-4">
          <label className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow cursor-pointer">
            <input
              type="checkbox"
              checked={mostrapenasAtivas}
              onChange={(e) => setMostrarApenasAtivas(e.target.checked)}
              className="w-4 h-4"
            />
            <span className="font-medium text-gray-700">Apenas provas ativas</span>
          </label>
        </div>

        {/* Lista de Provas */}
        {carregando ? (
          <div className="text-center py-8">
            <Loader className="w-8 h-8 animate-spin mx-auto text-indigo-600 mb-2" />
            <p className="text-gray-600">Carregando provas...</p>
          </div>
        ) : provasExibir.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <p className="text-gray-600 mb-4">Nenhuma prova encontrada</p>
            <button
              onClick={() => setMostrarFormularioNova(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              Criar Primeira Prova
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {provasExibir.map((prova) => (
              <CardProva
                key={prova.id}
                prova={prova}
                onDeletar={handleDeletarProva}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default PaginaProvas;
