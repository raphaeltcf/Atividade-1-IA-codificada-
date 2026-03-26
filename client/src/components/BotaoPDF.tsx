/**
 * Componente: Botão para Gerar PDF
 */

import React, { useState } from 'react';
import { Download, Loader } from 'lucide-react';
import { Prova, ModoAlternativas } from '../types/index.js';
import { gerarPDFProva, downloadPDF } from '../utils/pdfGenerator.js';

interface Props {
  prova: Prova;
  tipoExportacao?: 'prova' | 'gabarito';
}

export function BotaoPDF({ prova, tipoExportacao = 'prova' }: Props) {
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const handleGerarPDF = async () => {
    setCarregando(true);
    setErro(null);

    try {
      // Gera o PDF (apenas Prova por enquanto)
      const pdfBlob = gerarPDFProva(prova);

      // Define nome do arquivo
      const nomeArquivo = `prova_${prova.titulo
        .toLowerCase()
        .replace(/\s+/g, '_')}_${Date.now()}.pdf`;

      // Faz download
      downloadPDF(pdfBlob, nomeArquivo);
    } catch (err) {
      const mensagemErro =
        err instanceof Error ? err.message : 'Erro ao gerar PDF';
      setErro(mensagemErro);
      console.error('Erro ao gerar PDF:', err);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleGerarPDF}
        disabled={carregando}
        className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 shadow-md"
      >
        {carregando ? (
          <Loader className="w-5 h-5 animate-spin" />
        ) : (
          <Download className="w-5 h-5" />
        )}
        {carregando ? 'Gerando...' : 'Gerar PDF'}
      </button>

      {erro && (
        <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">Erro: {erro}</p>
        </div>
      )}
    </div>
  );
}

export default BotaoPDF;
