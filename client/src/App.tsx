import React, { useState } from 'react';
import { Menu, Home, BookOpen, FileText, BarChart3, X } from 'lucide-react';
import PaginaInicio from './pages/PaginaInicio.js';
import PaginaCadastroQuestoes from './pages/PaginaCadastroQuestoes.js';
import PaginaProvas from './pages/PaginaProvas.js';
import { PaginaRelatorio } from './pages/PaginaRelatorio.js';

type Pagina = 'inicio' | 'questoes' | 'provas' | 'relatorio';

function App() {
  const [paginaAtual, setPaginaAtual] = useState<Pagina>('inicio');
  const [menuAberto, setMenuAberto] = useState(false);

  const navegarPara = (pagina: Pagina) => {
    console.log('🔄 Navegando para:', pagina);
    setPaginaAtual(pagina);
    setMenuAberto(false);
  };

  const renderizarPagina = () => {
    console.log('📄 Renderizando página:', paginaAtual);
    switch (paginaAtual) {
      case 'questoes':
        return <PaginaCadastroQuestoes />;
      case 'provas':
        return <PaginaProvas />;
      case 'relatorio':
        return <PaginaRelatorio />;
      default:
        return <PaginaInicio onNavegar={navegarPara} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navegação Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* Logo */}
          <button
            onClick={() => navegarPara('inicio')}
            className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 transition"
          >
            <BookOpen className="w-8 h-8" />
            <span className="text-xl font-bold">Sistema de Provas</span>
          </button>

          {/* Menu Desktop */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => navegarPara('inicio')}
              className={`flex items-center gap-2 py-2 px-4 rounded-lg transition ${
                paginaAtual === 'inicio'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Home className="w-5 h-5" />
              Início
            </button>

            <button
              onClick={() => navegarPara('questoes')}
              className={`flex items-center gap-2 py-2 px-4 rounded-lg transition ${
                paginaAtual === 'questoes'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              Questões
            </button>

            <button
              onClick={() => navegarPara('provas')}
              className={`flex items-center gap-2 py-2 px-4 rounded-lg transition ${
                paginaAtual === 'provas'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FileText className="w-5 h-5" />
              Provas
            </button>

            <button
              onClick={() => navegarPara('relatorio')}
              className={`flex items-center gap-2 py-2 px-4 rounded-lg transition ${
                paginaAtual === 'relatorio'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              Correção
            </button>
          </nav>

          {/* Menu Mobile */}
          <button
            onClick={() => setMenuAberto(!menuAberto)}
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition"
          >
            {menuAberto ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Menu Móvel Expandido */}
        {menuAberto && (
          <nav className="md:hidden border-t border-gray-200 py-4 px-4 space-y-2">
            <button
              onClick={() => navegarPara('inicio')}
              className={`w-full text-left py-2 px-4 rounded-lg transition ${
                paginaAtual === 'inicio'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Início
            </button>

            <button
              onClick={() => navegarPara('questoes')}
              className={`w-full text-left py-2 px-4 rounded-lg transition ${
                paginaAtual === 'questoes'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Questões
            </button>

            <button
              onClick={() => navegarPara('provas')}
              className={`w-full text-left py-2 px-4 rounded-lg transition ${
                paginaAtual === 'provas'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Provas
            </button>

            <button
              onClick={() => navegarPara('relatorio')}
              className={`w-full text-left py-2 px-4 rounded-lg transition ${
                paginaAtual === 'relatorio'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Correção e Relatório
            </button>
          </nav>
        )}
      </header>

      {/* Conteúdo Principal */}
      <main className="py-8">
        {renderizarPagina()}
      </main>
    </div>
  );
}

export default App;
