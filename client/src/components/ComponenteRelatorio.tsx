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

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCsvContent(content);
      limparMensagens();
    };
    reader.readAsText(file);
  };

  const handleProcessar = async () => {
    if (!csvContent.trim()) {
      setErro('Por favor, carregue um arquivo CSV com as respostas dos alunos');
      return;
    }

    setLoading(true);
    setErro('');
    setSucesso('');

    try {
      const resultado = await correcaoService.processarTurma(provaId, csvContent);
      setRelatorio(resultado);
      setSucesso(`✓ Relatório gerado com sucesso para ${resultado.totalAlunos} alunos`);
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : 'Erro ao processar respostas';
      setErro(mensagem);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadRelatorio = async () => {
    if (!relatorio) return;

    try {
      const blob = await correcaoService.gerarCSVRelatorio(provaId, csvContent);
      downloadBlob(blob, `relatorio_${titulProva.toLowerCase().replace(/\s+/g, '_')}.csv`);
      setSucesso('✓ Relatório baixado com sucesso');
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : 'Erro ao baixar relatório';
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
        <pre className="bg-white p-2 rounded text-xs overflow-x-auto">
          cpf,nome,matricula,q0,q1,q2
          11111111111,João Silva,M001,5,10,8
          22222222222,Maria Santos,M002,10,10,10
        </pre>
      </div>

      {/* Mensagens de feedback */}
      {erro && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-800">Erro</p>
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
          Arquivo CSV com Respostas
        </label>
        <div className="flex gap-3">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
        {csvContent && (
          <p className="mt-2 text-sm text-gray-600">
            ✓ Arquivo carregado ({csvContent.split('\n').filter(l => l.trim()).length} linhas)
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
            <p className="text-sm text-gray-600 font-medium mb-1">Modo de Avaliação</p>
            <p className="text-lg font-semibold text-gray-800">
              {relatorio.modo === 'RIGOROSO'
                ? '🔴 Rigoroso (Qualquer erro = 0)'
                : relatorio.modo === 'PROPORCIONAL'
                  ? '🟡 Proporcional (Por Alternativa)'
                  : '🟢 Tudo ou Nada'}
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
                    <td className="px-4 py-3 text-gray-700">{resultado.nome}</td>
                    <td className="px-4 py-3 text-gray-600">{resultado.matricula || '-'}</td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-800">
                      {resultado.pontuacaoTotal.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          resultado.percentualAcerto >= 0.7
                            ? 'bg-green-100 text-green-800'
                            : resultado.percentualAcerto >= 0.4
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {Math.round(resultado.percentualAcerto * 100)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          resultado.status === 'APROVADO'
                            ? 'bg-green-200 text-green-900'
                            : resultado.status === 'EM_ANALISE'
                              ? 'bg-yellow-200 text-yellow-900'
                              : 'bg-red-200 text-red-900'
                        }`}
                      >
                        {resultado.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Botão de Download */}
          <button
            onClick={handleDownloadRelatorio}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition"
          >
            <Download className="w-4 h-4" />
            Baixar Relatório em CSV
          </button>
        </div>
      )}
    </div>
  );
};
