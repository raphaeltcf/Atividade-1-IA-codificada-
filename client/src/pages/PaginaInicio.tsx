/**
 * Página: Início
 */

import React from 'react';
import {
  BookOpen,
  FileText,
  BarChart3,
  ArrowRight,
  Zap,
  Shield,
  Clock,
} from 'lucide-react';

interface NavLink {
  titulo: string;
  descricao: string;
  icon: React.ReactNode;
  caminho: string;
  cor: string;
}

const LINKS_NAVEGACAO: NavLink[] = [
  {
    titulo: 'Cadastro de Questões',
    descricao: 'Crie e gerencie questões com até 10 alternativas',
    icon: <BookOpen className="w-8 h-8" />,
    caminho: '/questoes',
    cor: 'from-blue-500 to-blue-600',
  },
  {
    titulo: 'Gerenciamento de Provas',
    descricao: 'Configure provas com modo de resposta em potências de 2',
    icon: <FileText className="w-8 h-8" />,
    caminho: '/provas',
    cor: 'from-indigo-500 to-indigo-600',
  },
  {
    titulo: 'Relatórios',
    descricao: 'Visualize estatísticas e resultados de provas',
    icon: <BarChart3 className="w-8 h-8" />,
    caminho: '/relatorios',
    cor: 'from-purple-500 to-purple-600',
  },
];

const FEATURES = [
  {
    icon: <Zap className="w-6 h-6" />,
    titulo: 'Modo Potências de 2',
    descricao:
      'Alternativas identificadas como 2^0=1, 2^1=2, 2^2=4, etc. Perfeito para avaliações por soma binária.',
  },
  {
    icon: <Shield className="w-6 h-6" />,
    titulo: 'Correção Proporcional',
    descricao:
      'Alunos ganham pontos parciais por acertos. Taxa de acerto calculada automaticamente.',
  },
  {
    icon: <Clock className="w-6 h-6" />,
    titulo: 'Embaralhamento Inteligente',
    descricao:
      'Questões e alternativas embaralhadas mantendo a integridade do gabarito.',
  },
];

interface PaginaInicioProps {
  onNavegar?: (pagina: 'questoes' | 'provas' | 'relatorio') => void;
}

export function PaginaInicio({ onNavegar }: PaginaInicioProps) {
  const [numeroPagina, setNumeroPagina] = React.useState(1);

  const navegarPara = (caminho: string) => {
    if (!onNavegar) return;
    
    switch (caminho) {
      case '/questoes':
        onNavegar('questoes');
        break;
      case '/provas':
        onNavegar('provas');
        break;
      case '/relatorios':
        onNavegar('relatorio');
        break;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Cabeçalho Principal */}
      <header className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <BookOpen className="w-12 h-12" />
            <h1 className="text-4xl font-bold">Sistema de Provas</h1>
          </div>
          <p className="text-xl text-indigo-100 mb-2">
            Plataforma para criação, gestão e correção de avaliações online
          </p>
          <p className="text-indigo-200">
            Com suporte a múltiplos modos de resposta e correção automática
          </p>
        </div>
      </header>

      {/* Links de Navegação */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {LINKS_NAVEGACAO.map((link) => (
            <div
              key={link.caminho}
              onClick={() => navegarPara(link.caminho)}
              className={`bg-gradient-to-br ${link.cor} rounded-lg shadow-lg p-6 text-white cursor-pointer transform hover:scale-105 transition-transform duration-200`}
            >
              <div className="mb-4 opacity-80">{link.icon}</div>
              <h3 className="text-xl font-bold mb-2">{link.titulo}</h3>
              <p className="text-sm mb-4 opacity-90">{link.descricao}</p>
              <div className="flex items-center gap-2 text-sm font-semibold">
                Acessar <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>

        {/* Features */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">
            Funcionalidades Principais
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {FEATURES.map((feature, idx) => (
              <div key={idx} className="text-center">
                <div className="flex justify-center mb-4 text-indigo-600">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {feature.titulo}
                </h3>
                <p className="text-gray-600">{feature.descricao}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Informações Técnicas */}
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg border border-indigo-200 p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Sobre o Sistema
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-indigo-600 mb-3">
                📊 Modo Potências de 2
              </h3>
              <p className="text-gray-700 mb-4">
                No modo de potências de 2, cada alternativa possui um valor:
              </p>
              <ul className="text-sm text-gray-600 space-y-1 ml-4">
                <li>• A = 2^0 = 1</li>
                <li>• B = 2^1 = 2</li>
                <li>• C = 2^2 = 4</li>
                <li>• D = 2^3 = 8</li>
                <li>• E = 2^4 = 16</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-indigo-600 mb-3">
                ✅ Correção Proporcional
              </h3>
              <p className="text-gray-700 mb-4">
                Sistema de pontuação que reconhece acertos parciais:
              </p>
              <ul className="text-sm text-gray-600 space-y-1 ml-4">
                <li>• 100% de acerto = Pontuação máxima</li>
                <li>• Acerto Parcial = Pontos proporcionais</li>
                <li>• Sem acertos = Zero pontos</li>
                <li>• Cálculo automático de taxa</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 p-4 bg-white rounded-lg border-l-4 border-indigo-600">
            <p className="text-gray-700">
              <strong>Exemplo:</strong> Uma questão espera respostas B e D (soma=10).
              Se o aluno responde B e D, ganha 100% dos pontos. Se responde apenas B,
              ganha 50% dos pontos (1 de 2 alternativas corretas).
            </p>
          </div>
        </div>
      </section>

      {/* Rodapé */}
      <footer className="bg-gray-800 text-gray-300 py-8 px-4 mt-12">
        <div className="max-w-6xl mx-auto text-center">
          <p className="mb-2">
            Sistema de Provas - Plataforma de Avaliação Online
          </p>
          <p className="text-sm text-gray-500">
            Desenvolvido com React, TypeScript, Tailwind CSS e jsPDF
          </p>
        </div>
      </footer>
    </div>
  );
}

export default PaginaInicio;
