/**
 * Componente: Formulário de Cadastro de Questão
 */

import React, { useState } from 'react';
import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { useQuestoes } from '../hooks/useApi.js';

interface DadosAlternativa {
  texto: string;
  ehCorreta: boolean;
}

export function FormularioCadastroQuestao() {
  const { criar, loading, error, setError } = useQuestoes();

  const [disciplina, setDisciplina] = useState('');
  const [assunto, setAssunto] = useState('');
  const [enunciado, setEnunciado] = useState('');
  const [pontuacao, setPontuacao] = useState(10);
  const [alternativas, setAlternativas] = useState<DadosAlternativa[]>([
    { texto: '', ehCorreta: false },
    { texto: '', ehCorreta: false },
    { texto: '', ehCorreta: true },
    { texto: '', ehCorreta: false },
    { texto: '', ehCorreta: false },
  ]);
  const [sucesso, setSucesso] = useState(false);

  const handleAdicionarAlternativa = () => {
    if (alternativas.length < 10) {
      setAlternativas([...alternativas, { texto: '', ehCorreta: false }]);
    }
  };

  const handleRemoverAlternativa = (indice: number) => {
    if (alternativas.length > 2) {
      setAlternativas(alternativas.filter((_, i) => i !== indice));
    }
  };

  const handleAlterarAlternativa = (
    indice: number,
    campo: keyof DadosAlternativa,
    valor: string | boolean
  ) => {
    const novasAlternativas = [...alternativas];
    if (campo === 'ehCorreta') {
      novasAlternativas[indice].ehCorreta = valor as boolean;
    } else {
      novasAlternativas[indice].texto = valor as string;
    }
    setAlternativas(novasAlternativas);
  };

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSucesso(false);
    setError(null);

    try {
      await criar({
        disciplina,
        assunto,
        enunciado,
        alternativas,
        pontuacaoMaxima: pontuacao,
      });

      setSucesso(true);
      // Resetar formulário
      setDisciplina('');
      setAssunto('');
      setEnunciado('');
      setPontuacao(10);
      setAlternativas([
        { texto: '', ehCorreta: false },
        { texto: '', ehCorreta: false },
        { texto: '', ehCorreta: true },
        { texto: '', ehCorreta: false },
        { texto: '', ehCorreta: false },
      ]);

      setTimeout(() => setSucesso(false), 3000);
    } catch (err) {
      console.error('Erro ao criar questão:', err);
    }
  };

  const temMarcado = alternativas.some((alt) => alt.ehCorreta);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <BookOpen className="w-8 h-8 text-indigo-600" />
        <h1 className="text-2xl font-bold text-gray-800">
          Cadastro de Questão
        </h1>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 font-semibold">Erro: {error}</p>
        </div>
      )}

      {sucesso && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-700 font-semibold">
            ✓ Questão cadastrada com sucesso!
          </p>
        </div>
      )}

      <form onSubmit={handleEnviar} className="space-y-6">
        {/* Informações básicas */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Disciplina *
            </label>
            <input
              type="text"
              value={disciplina}
              onChange={(e) => setDisciplina(e.target.value)}
              required
              placeholder="Ex: Matemática"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assunto *
            </label>
            <input
              type="text"
              value={assunto}
              onChange={(e) => setAssunto(e.target.value)}
              required
              placeholder="Ex: Funções Exponenciais"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Enunciado */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Enunciado *
          </label>
          <textarea
            value={enunciado}
            onChange={(e) => setEnunciado(e.target.value)}
            required
            placeholder="Digite a pergunta da questão..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        {/* Pontuação */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pontuação Máxima
            </label>
            <input
              type="number"
              value={pontuacao}
              onChange={(e) => setPontuacao(parseInt(e.target.value))}
              min="1"
              max="100"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={handleAdicionarAlternativa}
              disabled={alternativas.length >= 10}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-medium py-2 px-4 rounded-lg transition"
            >
              <Plus className="w-4 h-4 inline mr-2" />
              Adicionar Alternativa
            </button>
          </div>
        </div>

        {/* Alternativas */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-800">
            Alternativas ({alternativas.length})
          </h3>

          {alternativas.map((alt, indice) => (
            <div key={indice} className="flex gap-2 items-start bg-gray-50 p-4 rounded-lg">
              <div className="flex-1">
                <label className="block text-sm text-gray-600 mb-1">
                  Alternativa {indice + 1}
                </label>
                <input
                  type="text"
                  value={alt.texto}
                  onChange={(e) =>
                    handleAlterarAlternativa(indice, 'texto', e.target.value)
                  }
                  placeholder="Digite a alternativa..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div className="flex items-center gap-2 mt-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={alt.ehCorreta}
                    onChange={(e) =>
                      handleAlterarAlternativa(indice, 'ehCorreta', e.target.checked)
                    }
                    className="w-4 h-4 text-green-600 rounded"
                  />
                  <span className="text-sm text-gray-600">Correta</span>
                </label>
              </div>

              {alternativas.length > 2 && (
                <button
                  type="button"
                  onClick={() => handleRemoverAlternativa(indice)}
                  className="mt-6 text-red-500 hover:text-red-700 transition"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>
          ))}

          {!temMarcado && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-700 text-sm">
                ⚠️ Marque pelo menos uma alternativa como correta
              </p>
            </div>
          )}
        </div>

        {/* Botão Enviar */}
        <button
          type="submit"
          disabled={loading || !temMarcado}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition duration-200"
        >
          {loading ? 'Salvando...' : 'Salvar Questão'}
        </button>
      </form>
    </div>
  );
}

export default FormularioCadastroQuestao;
