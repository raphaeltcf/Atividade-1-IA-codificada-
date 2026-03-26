/**
 * Componente: Exibidor de Questão com opções de Potência de 2
 */

import React from 'react';
import { Questao, ModoAlternativas } from '../types/index.js';

interface Props {
  questao: Questao;
  numero: number;
  modo?: ModoAlternativas;
  somaEsperada?: number;
  comCheckbox?: boolean;
  onSomar?: (soma: number) => void;
}

export function CardQuestao({
  questao,
  numero,
  modo = ModoAlternativas.SEQUENCIAL,
  somaEsperada,
  comCheckbox = false,
  onSomar,
}: Props) {
  const [respostasSelecionadas, setRespostasSelecionadas] = React.useState<
    Set<number>
  >(new Set());

  const handleToggleAlternativa = (indice: number) => {
    const novasRespostas = new Set(respostasSelecionadas);
    if (novasRespostas.has(indice)) {
      novasRespostas.delete(indice);
    } else {
      novasRespostas.add(indice);
    }
    setRespostasSelecionadas(novasRespostas);

    // Calcula soma se modo Potência de 2
    if (modo === ModoAlternativas.POTENCIA_2 && onSomar) {
      const soma = Array.from(novasRespostas).reduce((acc, idx) => {
        return acc + Math.pow(2, idx);
      }, 0);
      onSomar(soma);
    }
  };

  const formatarAlternativa = (indice: number) => {
    if (modo === ModoAlternativas.POTENCIA_2) {
      const potencia = Math.pow(2, indice);
      return `${potencia}`;
    } else {
      return String.fromCharCode(65 + indice); // A, B, C, D...
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-indigo-600">
      {/* Enunciado */}
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Questão {numero}: {questao.enunciado}
      </h3>

      {/* Informações */}
      <div className="text-sm text-gray-600 mb-4">
        <span className="inline-block mr-4">
          <strong>Disciplina:</strong> {questao.disciplina}
        </span>
        <span className="inline-block">
          <strong>Assunto:</strong> {questao.assunto}
        </span>
      </div>

      {/* Alternativas */}
      <div className="space-y-2 mb-4">
        {questao.alternativas.map((alt) => (
          <label
            key={alt.id}
            className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition"
          >
            {comCheckbox && (
              <input
                type="checkbox"
                checked={respostasSelecionadas.has(alt.indice)}
                onChange={() => handleToggleAlternativa(alt.indice)}
                className="mt-1 w-4 h-4 text-indigo-600 rounded"
              />
            )}

            <span className="flex-shrink-0 font-bold text-indigo-600 w-8">
              {formatarAlternativa(alt.indice)}.
            </span>

            <span className="text-gray-700">{alt.texto}</span>

            {alt.ehCorreta && !comCheckbox && (
              <span className="ml-auto text-green-600 font-semibold text-sm">
                ✓ Correta
              </span>
            )}
          </label>
        ))}
      </div>

      {/* Campo de Soma (modo Potência de 2) */}
      {modo === ModoAlternativas.POTENCIA_2 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="bg-indigo-50 p-4 rounded-lg">
            <p className="text-sm font-semibold text-gray-700 mb-2">
              Soma esperada: {somaEsperada || '____'}
            </p>
            {comCheckbox && respostasSelecionadas.size > 0 && (
              <p className="text-sm text-indigo-600">
                Sua soma:{' '}
                <span className="font-bold">
                  {Array.from(respostasSelecionadas)
                    .reduce((acc, idx) => acc + Math.pow(2, idx), 0)}
                </span>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Informação de Pontuação */}
      <div className="mt-4 text-xs text-gray-500">
        Pontuação máxima: {questao.pontuacaoMaxima} pontos
      </div>
    </div>
  );
}

export default CardQuestao;
