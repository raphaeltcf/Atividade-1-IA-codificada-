/**
 * Componente: Card de Prova
 */

import React, { useState } from 'react';
import { Clock, BookOpen, Trash2, AlertCircle, Download, FileText } from 'lucide-react';
import { Prova, ModoAlternativas } from '../types/index.js';
import { BotaoPDF } from './BotaoPDF.js';

interface Props {
  prova: Prova;
  onDeletar?: (id: string) => void;
  onVisualizarDetalhes?: (prova: Prova) => void;
}

export function CardProva({
  prova,
  onDeletar,
  onVisualizarDetalhes,
}: Props) {
  const [deletando, setDeletando] = useState(false);
  const [mostrarGeradorProvas, setMostrarGeradorProvas] = useState(false);
  const [quantidade, setQuantidade] = useState('1');
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [htmlProvas, setHtmlProvas] = useState<string[]>([]);

  const handleDeletar = async () => {
    if (
      window.confirm(
        'Tem certeza que deseja deletar esta prova? Esta ação é irreversível.'
      )
    ) {
      setDeletando(true);
      try {
        if (onDeletar) {
          await onDeletar(prova.id);
        }
      } finally {
        setDeletando(false);
      }
    }
  };

  const handleGerarProvas = async () => {
    setErro('');
    setSucesso('');
    setGerando(true);

    try {
      console.log(`📄 Gerando ${quantidade} provas...`);

      const response = await fetch(`http://localhost:3000/api/provas/${prova.id}/gerar-pdfs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantidade: parseInt(quantidade) }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.erro || 'Erro ao gerar provas');
      }

      const data = await response.json();
      console.log('✅ Provas geradas:', data);

      setHtmlProvas(data.htmlProvas || []);
      setSucesso(`✅ ${quantidade} provas geradas com sucesso!`);
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : 'Erro desconhecido';
      console.error('❌ Erro:', mensagem);
      setErro(mensagem);
    } finally {
      setGerando(false);
    }
  };

  const handleGerarGabarito = async () => {
    setErro('');
    setSucesso('');
    setGerando(true);

    try {
      console.log(`📋 Gerando gabarito para ${quantidade} provas...`);

      const response = await fetch(
        `http://localhost:3000/api/provas/${prova.id}/gerar-gabarito-csv`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quantidade: parseInt(quantidade) }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.erro || 'Erro ao gerar gabarito');
      }

      const data = await response.json();
      console.log('✅ Gabarito gerado:', data);

      // Faz download do CSV
      const blob = new Blob([data.csvConteudo], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', data.nomeArquivo);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setSucesso(`✅ Gabarito gerado para ${quantidade} provas!`);
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : 'Erro desconhecido';
      console.error('❌ Erro:', mensagem);
      setErro(mensagem);
    } finally {
      setGerando(false);
    }
  };

  const handleExportarHTML = () => {
    if (htmlProvas.length === 0) {
      alert('Gere as provas primeiro');
      return;
    }

    const htmlCombinado = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${prova.titulo} - Provas</title>
</head>
<body>
    ${htmlProvas.join('<div style="page-break-after: always;"></div>')}
</body>
</html>
    `;

    const blob = new Blob([htmlCombinado], { type: 'text/html;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `${prova.titulo.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.html`
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const verificarSeEstaAtiva = () => {
    const agora = new Date();
    return prova.dataInicio <= agora && agora <= prova.dataFim;
  };

  const ativa = verificarSeEstaAtiva();

  const formatarData = (data: Date) => {
    return new Date(data).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border-l-4 border-indigo-600 overflow-hidden">
      <div className="p-6">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-800">{prova.titulo}</h3>
            <p className="text-gray-600 text-sm mt-1">{prova.descricao}</p>
          </div>

          {ativa && (
            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
              Ativa
            </span>
          )}
        </div>

        {/* Informações */}
        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <BookOpen className="w-4 h-4" />
            <span>{prova.questoes.length} questões</span>
          </div>

          <div className="flex items-center gap-2 text-gray-600">
            <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-1 rounded">
              {prova.modoAlternativas === ModoAlternativas.POTENCIA_2
                ? 'Potências de 2'
                : 'Sequencial'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="w-4 h-4" />
            <span>Início: {formatarData(prova.dataInicio)}</span>
          </div>

          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="w-4 h-4" />
            <span>Fim: {formatarData(prova.dataFim)}</span>
          </div>
        </div>

        {/* ID */}
        <div className="bg-gray-50 p-3 rounded-lg mb-4">
          <p className="text-xs text-gray-600">
            <strong>ID:</strong> {prova.id.substring(0, 12)}...
          </p>
        </div>

        {/* Ações */}
        <div className="flex gap-3 items-center flex-wrap">
          <BotaoPDF prova={prova} tipoExportacao="prova" />

          <button
            onClick={() => {
              console.log('🎯 Botão clicado');
              setMostrarGeradorProvas(!mostrarGeradorProvas);
            }}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
            title="Gerar múltiplas cópias da prova com questões embaralhadas"
          >
            📄 Gerar Provas
          </button>

          {onVisualizarDetalhes && (
            <button
              onClick={() => onVisualizarDetalhes(prova)}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg transition duration-200"
            >
              Visualizar
            </button>
          )}

          {onDeletar && (
            <button
              onClick={handleDeletar}
              disabled={deletando}
              className="text-red-500 hover:text-red-700 transition disabled:text-gray-400"
              title="Deletar prova"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Seção Gerador de Provas (expandível) */}
      {mostrarGeradorProvas && (
        <div className="bg-gray-50 border-t-2 border-gray-200 p-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-6">
              <FileText className="w-6 h-6 text-indigo-600" />
              <h2 className="text-2xl font-bold text-gray-800">Gerador de Provas Individualizadas</h2>
            </div>

            {/* Informações */}
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-700 text-sm mb-2">
                ℹ️ <strong>Como funciona:</strong>
              </p>
              <ul className="text-blue-600 text-sm space-y-1 ml-4">
                <li>✓ Gera múltiplas cópias da prova com questões e alternativas embaralhadas</li>
                <li>✓ Cada prova tem um número único e gabarito específico</li>
                <li>✓ Cabeçalho com informações da disciplina e data</li>
                <li>✓ Rodapé com número da prova em cada página</li>
                <li>✓ Espaço para o aluno preencher nome e CPF</li>
              </ul>
            </div>

            {erro && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-red-700">{erro}</p>
              </div>
            )}

            {sucesso && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-700">{sucesso}</p>
              </div>
            )}

            {/* Controles */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantidade de Provas <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-3">
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={quantidade}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(100, parseInt(e.target.value) || 1));
                      setQuantidade(val.toString());
                    }}
                    disabled={gerando}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent flex-1 disabled:bg-gray-100"
                  />
                  <span className="text-sm text-gray-600 self-center">(1-100)</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={handleGerarProvas}
                  disabled={gerando}
                  className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition"
                >
                  <FileText className="w-4 h-4" />
                  {gerando ? 'Gerando...' : 'Gerar Provas'}
                </button>

                <button
                  onClick={handleGerarGabarito}
                  disabled={gerando}
                  className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition"
                >
                  <Download className="w-4 h-4" />
                  {gerando ? 'Gerando...' : 'Gab. CSV'}
                </button>

                <button
                  onClick={handleExportarHTML}
                  disabled={gerando || htmlProvas.length === 0}
                  className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition"
                >
                  <Download className="w-4 h-4" />
                  Exportar HTML
                </button>
              </div>

              {htmlProvas.length > 0 && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    <strong>✅ {htmlProvas.length} provas geradas e prontas para exportar</strong>
                  </p>
                  <p className="text-xs text-gray-600 mt-2">
                    Clique em "Exportar HTML" para baixar as provas. Você pode abrir no navegador e imprimir em PDF.
                  </p>
                </div>
              )}
            </div>

            {/* Instruções de uso */}
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h3 className="font-semibold text-yellow-900 mb-2">📖 Instruções de Uso:</h3>
              <ol className="text-yellow-800 text-sm space-y-1 ml-4 list-decimal">
                <li>Defina a quantidade de provas a gerar</li>
                <li>Clique "Gerar Provas" para gerar as versões individualizadas</li>
                <li>Clique "Gab. CSV" para baixar o arquivo de gabarito</li>
                <li>Clique "Exportar HTML" para baixar as provas em HTML</li>
                <li>Abra o HTML no navegador e imprima em PDF (Ctrl+P ou Cmd+P)</li>
                <li>As provas estarão com questões e alternativas embaralhadas</li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CardProva;
