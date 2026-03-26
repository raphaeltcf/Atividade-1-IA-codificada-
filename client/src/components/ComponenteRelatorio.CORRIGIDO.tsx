/**
 * Componente Relatório - VERSÃO CORRIGIDA
 * 
 * Alterações:
 * 1. Adicionado tratamento de erro robusto
 * 2. Adicionado validação de entrada
 * 3. Adicionado feedback visual melhorado
 * 4. Adicionado logs de debug
 */

import React, { useState } from 'react';
import { Upload, AlertCircle, CheckCircle, BarChart3, Download } from 'lucide-react';
import { correcaoService, downloadBlob, RelatarioTurma } from '../services/api';

interface Props {
  provaId: string;
  titulProva: string;
}

export const ComponenteRelatorio: React.FC<Props> = ({ provaId, titulProva }) => {
  const [csvContent, setCsvContent] = useState('');
  const [relatorio, setRelatorio] = useState<RelatarioTurma | null>(null);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const limparMensagens = () => {
    setErro('');
    setSucesso('');
  };

  /**
   * ✅ CORRIGIDO: Adicionado validação e tratamento de erro melhorado
   */
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      console.log('❌ Nenhum arquivo selecionado');
      return;
    }

    // Validar tipo de arquivo
    if (!file.name.endsWith('.csv')) {
      setErro('Por favor, selecione um arquivo CSV válido');
      console.error('Tipo de arquivo inválido:', file.type);
      return;
    }

    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        
        if (!content || content.trim().length === 0) {
          setErro('Arquivo CSV vazio');
          return;
        }

        setCsvContent(content);
        limparMensagens();
        console.log('✅ Arquivo CSV carregado:', {
          linhas: content.split('\n').length,
          tamanho: content.length,
        });
      } catch (err) {
        const mensagem = err instanceof Error ? err.message : 'Erro ao ler arquivo';
        setErro(mensagem);
        console.error('❌ Erro ao ler arquivo:', err);
      }
    };

    reader.onerror = (error) => {
      setErro('Erro ao ler arquivo');
      console.error('❌ Erro FileReader:', error);
    };

    reader.readAsText(file);
  };

  /**
   * ✅ CORRIGIDO: Adicionado validação e tratamento de erro detalhado
   */
  const handleProcessar = async () => {
    if (!csvContent.trim()) {
      setErro('Por favor, carregue um arquivo CSV com as respostas dos alunos');
      console.warn('⚠️ Tentativa de processar sem arquivo');
      return;
    }

    if (!provaId) {
      setErro('ID da prova não disponível');
      console.error('❌ provaId vazio:', provaId);
      return;
    }

    setLoading(true);
    setErro('');
    setSucesso('');

    try {
      console.log('📊 Iniciando processamento:', {
        provaId,
        csvLinhas: csvContent.split('\n').length,
      });

      const resultado = await correcaoService.processarTurma(provaId, csvContent);

      if (!resultado) {
        throw new Error('Resposta vazia do servidor');
      }

      setRelatorio(resultado);
      setSucesso(
        `✓ Relatório gerado com sucesso para ${resultado.totalAlunos} alunos | Média: ${resultado.mediaGeral.toFixed(1)}`
      );

      console.log('✅ Relatório processado:', {
        totalAlunos: resultado.totalAlunos,
        mediaGeral: resultado.mediaGeral,
        modo: resultado.modo,
      });
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : 'Erro ao processar respostas';
      console.error('❌ Erro ao processar turma:', err);
      setErro(mensagem);
    } finally {
      setLoading(false);
    }
  };

  /**
   * ✅ CORRIGIDO: Adicionado tratamento de erro para download
   */
  const handleDownloadRelatorio = async () => {
    if (!relatorio) {
      setErro('Nenhum relatório para baixar');
      return;
    }

    try {
      console.log('📥 Iniciando download do relatório');
      
      const blob = await correcaoService.gerarCSVRelatorio(provaId, csvContent);
      
      if (!blob || blob.size === 0) {
        throw new Error('Arquivo gerado está vazio');
      }

      const nomeArquivo = `relatorio_${titulProva
        .toLowerCase()
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_]/g, '')}_${new Date().getTime()}.csv`;
      
      downloadBlob(blob, nomeArquivo);
      setSucesso(`✓ Relatório baixado: ${nomeArquivo}`);

      console.log('✅ Relatório baixado:', {
        arquivo: nomeArquivo,
        tamanho: blob.size,
      });
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : 'Erro ao baixar relatório';
      console.error('❌ Erro ao baixar relatório:', err);
      setErro(mensagem);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 className="w-6 h-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-800">Relatório de Correção</h2>
      </div>

      {/* Instruções */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-gray-700 mb-2">
          <strong>Formato do CSV:</strong> CPF, Nome, Matrícula, respostas das questões (somas binárias)
        </p>
        <p className="text-sm text-gray-600 mb-2">
          <strong>Exemplo:</strong>
        </p>
        <pre className="bg-white p-2 rounded text-xs overflow-x-auto font-mono">
          {`cpf,nome,matricula,q0,q1,q2
11111111111,João Silva,M001,5,10,8
22222222222,Maria Santos,M002,10,10,10`}
        </pre>
      </div>

      {/* Mensagens de feedback */}
      {erro && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-800">❌ Erro</p>
            <p className="text-sm text-red-600">{erro}</p>
          </div>
        </div>
      )}

      {sucesso && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-700">{sucesso}</p>
        </div>
      )}

      {/* Upload de CSV */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          📁 Arquivo CSV com Respostas
        </label>
        <div className="flex gap-3">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            disabled={loading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
          <button
            onClick={handleProcessar}
            disabled={loading || !csvContent}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
              loading || !csvContent
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            <Upload className="w-4 h-4" />
            {loading ? 'Processando...' : 'Processar'}
          </button>
        </div>
        {csvContent && !loading && (
          <p className="mt-2 text-sm text-gray-600">
            ✓ Arquivo carregado ({csvContent.split('\n').filter((l) => l.trim()).length} linhas)
          </p>
        )}
        {loading && (
          <p className="mt-2 text-sm text-blue-600 flex items-center gap-2">
            <span className="inline-block w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
            Processando arquivo...
          </p>
        )}
      </div>

      {/* Relatório */}
      {relatorio && (
        <div className="space-y-6">
          {/* Estatísticas Gerais */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
              <p className="text-sm text-gray-600 font-medium">Alunos Processados</p>
              <p className="text-2xl font-bold text-blue-700">{relatorio.totalAlunos}</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
              <p className="text-sm text-gray-600 font-medium">Média Geral</p>
              <p className="text-2xl font-bold text-green-700">{relatorio.mediaGeral.toFixed(1)}</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg">
              <p className="text-sm text-gray-600 font-medium">Nota Menor</p>
              <p className="text-2xl font-bold text-yellow-700">{relatorio.notaMenor.toFixed(1)}</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
              <p className="text-sm text-gray-600 font-medium">Nota Maior</p>
              <p className="text-2xl font-bold text-purple-700">{relatorio.notaMaior.toFixed(1)}</p>
            </div>
          </div>

          {/* Modo de Avaliação */}
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-gray-600 font-medium mb-1">Modo de Avaliação Aplicado</p>
            <p className="text-lg font-semibold text-gray-800">
              {relatorio.modo === 'TUDO_OU_NADA'
                ? '🟢 Tudo ou Nada (Qualquer erro = 0)'
                : relatorio.modo === 'PROPORCIONAL'
                  ? '🟡 Proporcional (Por Alternativa)'
                  : '🔴 Rigoroso'}
            </p>
          </div>

          {/* Tabela de Resultados */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-300">
                  <th className="px-4 py-3 text-left font-semibold text-gray-800">CPF</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-800">Nome</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-800">Matrícula</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-800">Nota</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-800">%</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-800">Status</th>
                </tr>
              </thead>
              <tbody>
                {relatorio.resultados.map((resultado, idx) => (
                  <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-gray-700 font-mono text-xs">{resultado.cpf}</td>
                    <td className="px-4 py-3 text-gray-700 font-medium">{resultado.nome}</td>
                    <td className="px-4 py-3 text-gray-600">{resultado.matricula || '-'}</td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-800">
                      {resultado.pontuacaoTotal.toFixed(1)}/{resultado.pontuacaoMaxima.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      <span
                        className={
                          resultado.percentualAcerto >= 70
                            ? 'text-green-600'
                            : resultado.percentualAcerto >= 50
                              ? 'text-yellow-600'
                              : 'text-red-600'
                        }
                      >
                        {resultado.percentualAcerto.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {resultado.status === 'APROVADO' ? '✅' : '❌'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Botão Download */}
          <div className="flex gap-3">
            <button
              onClick={handleDownloadRelatorio}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              <Download className="w-4 h-4" />
              Baixar Relatório (CSV)
            </button>
          </div>
        </div>
      )}

      {/* Mensagem de seleção */}
      {!relatorio && csvContent && !loading && (
        <div className="p-6 bg-gray-50 rounded-lg border border-gray-200 text-center">
          <p className="text-gray-600">
            👆 Clique em "Processar" para gerar o relatório
          </p>
        </div>
      )}
    </div>
  );
};
