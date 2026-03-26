import React, { useState, useEffect } from 'react';
import { Prova, ModoAvaliacao } from '../types/index.js';
import { useProvas } from '../hooks/useApi.js';
import { ComponenteRelatorio } from '../components/ComponenteRelatorio.js';

export const PaginaRelatorio: React.FC = () => {
  const { provas, loading, listar } = useProvas();
  const [provasSelecionaveis, setProvasSelecionaveis] = useState<Prova[]>([]);
  const [provaSelect, setProvaSelect] = useState<string>('');

  useEffect(() => {
    listar();
  }, []);

  useEffect(() => {
    setProvasSelecionaveis(provas);
  }, [provas]);

  const provaAtual = provasSelecionaveis.find((p) => p.id === provaSelect);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">📊 Relatório de Correção</h1>
        <p className="text-gray-600">
          Processe as respostas dos alunos e gere relatórios detalhados de desempenho
        </p>
      </div>

      {/* Seleção de Prova */}
      <div className="mb-6 p-6 bg-white rounded-lg shadow-md">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Selecione a Prova
        </label>
        <select
          value={provaSelect}
          onChange={(e) => setProvaSelect(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">-- Escolha uma prova --</option>
          {provasSelecionaveis.map((prova) => (
            <option key={prova.id} value={prova.id}>
              {prova.titulo}
              {prova.modoAlternativas === 'POTENCIA_2' ? ' (Potências de 2)' : ' (Sequencial)'}
              {prova.modoAvaliacao === ModoAvaliacao.TUDO_OU_NADA ? ' - Tudo ou Nada' : prova.modoAvaliacao === ModoAvaliacao.PROPORCIONAL ? ' - Proporcional' : ' - Rigoroso'}
            </option>
          ))}
        </select>
      </div>

      {/* Relatório */}
      {provaAtual && (
        <ComponenteRelatorio provaId={provaAtual.id} titulProva={provaAtual.titulo} />
      )}

      {/* Mensagem de seleção */}
      {!provaAtual && provasSelecionaveis.length > 0 && (
        <div className="p-6 bg-gray-50 rounded-lg border border-gray-200 text-center">
          <p className="text-gray-600">
            👆 Selecione uma prova acima para começar a processar respostas
          </p>
        </div>
      )}

      {provasSelecionaveis.length === 0 && (
        <div className="p-6 bg-yellow-50 rounded-lg border border-yellow-200 text-center">
          <p className="text-yellow-700">
            ⚠️ Nenhuma prova cadastrada. Crie uma prova primeiro em "Gerenciamento de Provas"
          </p>
        </div>
      )}

      {/* Guia de Uso */}
      <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">📖 Como Usar</h3>
        <ol className="space-y-2 text-sm text-blue-900">
          <li>
            <strong>1. Selecione a Prova:</strong> Escolha a prova que deseja corrigir
          </li>
          <li>
            <strong>2. Prepare o CSV:</strong> Crie um arquivo com as respostas dos alunos no
            formato indicado
          </li>
          <li>
            <strong>3. Carregue o Arquivo:</strong> Clique em "Escolher arquivo" e selecione seu
            CSV
          </li>
          <li>
            <strong>4. Processe:</strong> Clique em "Processar" para corrigir todas as respostas
          </li>
          <li>
            <strong>5. Analise:</strong> Visualize as notas individuais e estatísticas da turma
          </li>
          <li>
            <strong>6. Exporte:</strong> Baixe o relatório em CSV para análise posterior
          </li>
        </ol>
      </div>

      {/* Exemplo de CSV */}
      <div className="mt-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📋 Exemplo de CSV</h3>
        <div className="bg-white p-4 rounded border border-gray-300 overflow-x-auto">
          <pre className="text-xs font-mono text-gray-700">{`cpf,nome,matricula,q0,q1,q2,q3
11111111111,João Silva,M001,5,10,3,8
22222222222,Maria Santos,M002,10,10,3,10
33333333333,Pedro Costa,M003,0,5,0,4
44444444444,Ana Oliveira,M004,10,0,3,0
55555555555,Carlos Mendes,M005,5,10,3,8`}</pre>
        </div>
        <p className="mt-3 text-sm text-gray-600">
          <strong>Notas:</strong> As colunas após "matricula" devem receber as somas binárias das
          alternativas selecionadas pelos alunos para cada questão.
        </p>
      </div>
    </div>
  );
};
