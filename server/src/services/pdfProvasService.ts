/**
 * Serviço de Geração de PDFs de Provas
 * Gera PDFs individualizados de provas com embaralhamento de questões e alternativas
 */

import { Prova, Questao } from '../types/index.js';
import { obterProva } from './provaService.js';
import { descreverSoma } from '../utils/binaryUtils.js';

interface DadosProvaIndividualizada {
  numeroProva: number;
  prova: Prova;
  questoesEmbaralhadas: QuestaoEmbaralhada[];
  gabarito: Record<number, string>;
  dataGeracao: Date;
}

interface QuestaoEmbaralhada {
  numeroQuestaoOriginal: number;
  idQuestao: string;
  enunciado: string;
  alternativasEmbaralhadas: AlternativaEmbaralhada[];
  gabarito: string;
}

interface AlternativaEmbaralhada {
  indiceOriginal: number;
  indiceEmbaralhado: number;
  letra: string;
  texto: string;
}

/**
 * Embaralha um array
 */
function embaralhar<T>(array: T[]): T[] {
  const copia = [...array];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/**
 * Converte índice para letra (0=A, 1=B, 2=C, etc)
 */
function indiceParaLetra(indice: number): string {
  return String.fromCharCode(65 + indice); // 65 = 'A'
}

/**
 * Embaralha uma questão individualmente
 */
function embaralharQuestao(
  questao: Questao,
  numeroQuestao: number
): QuestaoEmbaralhada {
  // Embaralha as alternativas
  const indices = questao.alternativas.map((_, i) => i);
  const indicesEmbaralhados = embaralhar(indices);

  // Mapeia alternativas embaralhadas
  const alternativasEmbaralhadas: AlternativaEmbaralhada[] = indicesEmbaralhados.map(
    (indiceOriginal, indiceEmbaralhado) => {
      const alternativa = questao.alternativas[indiceOriginal];
      return {
        indiceOriginal,
        indiceEmbaralhado,
        letra: indiceParaLetra(indiceEmbaralhado),
        texto: alternativa.texto,
      };
    }
  );

  // Calcula novo gabarito baseado nos índices embaralhados
  let novoGabarito = 0;
  questao.alternativas.forEach((alt, indiceOriginal) => {
    if (alt.ehCorreta) {
      // Encontra onde este índice foi parar após embaralhamento
      const indiceEmbaralhado = indicesEmbaralhados.indexOf(indiceOriginal);
      novoGabarito += Math.pow(2, indiceEmbaralhado);
    }
  });

  const gabaritoTexto = descreverSoma(novoGabarito);

  return {
    numeroQuestaoOriginal: numeroQuestao,
    idQuestao: questao.id,
    enunciado: questao.enunciado,
    alternativasEmbaralhadas,
    gabarito: gabaritoTexto,
  };
}

/**
 * Gera dados de uma prova individualizada
 */
export function gerarDadosProvaIndividualizada(
  provaId: string,
  numeroProva: number
): DadosProvaIndividualizada {
  const prova = obterProva(provaId);
  if (!prova) {
    throw new Error(`Prova com ID ${provaId} não encontrada`);
  }

  // Embaralha questões
  const questoesIndices = prova.questoes.map((_, i) => i);
  const questoesEmbaralhadas = embaralhar(questoesIndices).map((i, novoIndice) => {
    return embaralharQuestao(prova.questoes[i].questaoOriginal, novoIndice + 1);
  });

  // Gera gabarito
  const gabarito: Record<number, string> = {};
  questoesEmbaralhadas.forEach((questao, i) => {
    gabarito[i + 1] = questao.gabarito;
  });

  return {
    numeroProva,
    prova,
    questoesEmbaralhadas,
    gabarito,
    dataGeracao: new Date(),
  };
}

/**
 * Gera HTML de uma prova individualizada (para posterior conversão em PDF)
 */
export function gerarHTMLProva(dados: DadosProvaIndividualizada): string {
  const { numeroProva, prova, questoesEmbaralhadas, dataGeracao } = dados;
  const dataFormatada = dataGeracao.toLocaleDateString('pt-BR');

  let html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Prova ${numeroProva} - ${prova.titulo}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            background: #f5f5f5;
        }
        
        .page {
            background: white;
            width: 210mm;
            height: 297mm;
            margin: 10mm auto;
            padding: 15mm;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
            page-break-after: always;
        }
        
        .header {
            border-bottom: 2px solid #333;
            margin-bottom: 15mm;
            padding-bottom: 10mm;
        }
        
        .header h1 {
            font-size: 18pt;
            margin-bottom: 5mm;
        }
        
        .header p {
            font-size: 11pt;
            margin: 2mm 0;
        }
        
        .info-prova {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10mm;
            font-size: 10pt;
            margin-bottom: 15mm;
        }
        
        .footer {
            position: fixed;
            bottom: 10mm;
            right: 15mm;
            font-size: 10pt;
            color: #666;
        }
        
        .questao {
            margin-bottom: 15mm;
            border: 1px solid #ddd;
            padding: 10mm;
            border-radius: 3mm;
        }
        
        .questao-numero {
            font-weight: bold;
            color: #0066cc;
            margin-bottom: 5mm;
            font-size: 11pt;
        }
        
        .questao-enunciado {
            margin-bottom: 8mm;
            font-size: 11pt;
            line-height: 1.5;
        }
        
        .alternativas {
            margin-left: 10mm;
        }
        
        .alternativa {
            margin: 4mm 0;
            font-size: 10pt;
            display: flex;
            align-items: flex-start;
        }
        
        .alternativa input {
            margin-right: 5mm;
            margin-top: 2mm;
            cursor: pointer;
        }
        
        .alternativa-letra {
            font-weight: bold;
            color: #0066cc;
            margin-right: 5mm;
            min-width: 20px;
        }
        
        .resposta-aluno {
            margin-top: 30mm;
            padding-top: 10mm;
            border-top: 2px solid #333;
        }
        
        .resposta-aluno h3 {
            font-size: 12pt;
            margin-bottom: 10mm;
        }
        
        .campo-resposta {
            margin-bottom: 8mm;
        }
        
        .campo-resposta label {
            font-weight: bold;
            font-size: 10pt;
            display: block;
            margin-bottom: 3mm;
        }
        
        .campo-resposta input {
            width: 100%;
            border: none;
            border-bottom: 1px solid #333;
            padding: 5mm 0;
            font-size: 10pt;
        }
        
        @media print {
            body {
                background: white;
            }
            .page {
                margin: 0;
                box-shadow: none;
                page-break-after: always;
            }
        }
    </style>
</head>
<body>
    <div class="page">
        <div class="header">
            <h1>${prova.titulo}</h1>
            <p><strong>Número da Prova:</strong> ${numeroProva}</p>
            <p><strong>Data:</strong> ${dataFormatada}</p>
        </div>
        
        <div class="info-prova">
            <div>
                <p><strong>Disciplina:</strong> ${prova.descricao || 'N/A'}</p>
                <p><strong>Modo:</strong> ${prova.modoAlternativas}</p>
            </div>
            <div>
                <p><strong>Total de Questões:</strong> ${questoesEmbaralhadas.length}</p>
                <p><strong>Pontuação Máxima:</strong> ${questoesEmbaralhadas.length * 10} pontos</p>
            </div>
        </div>
        
        <div class="questoes">
  `;

  // Adiciona cada questão
  questoesEmbaralhadas.forEach((questao) => {
    html += `
            <div class="questao">
                <div class="questao-numero">Questão ${questao.numeroQuestaoOriginal}</div>
                <div class="questao-enunciado">${questao.enunciado}</div>
                <div class="alternativas">
    `;

    // Adiciona alternativas
    questao.alternativasEmbaralhadas.forEach((alt) => {
      html += `
                    <div class="alternativa">
                        <input type="checkbox" id="q${questao.numeroQuestaoOriginal}_${alt.letra}">
                        <span class="alternativa-letra">${alt.letra}.</span>
                        <label for="q${questao.numeroQuestaoOriginal}_${alt.letra}">${alt.texto}</label>
                    </div>
      `;
    });

    html += `
                </div>
            </div>
    `;
  });

  html += `
        </div>
        
        <div class="resposta-aluno">
            <h3>Informações do Aluno</h3>
            <div class="campo-resposta">
                <label for="nome">Nome Completo:</label>
                <input type="text" id="nome" name="nome" placeholder="___________________________________________________________">
            </div>
            <div class="campo-resposta">
                <label for="cpf">CPF:</label>
                <input type="text" id="cpf" name="cpf" placeholder="_____ _____ _____ __">
            </div>
            <div class="campo-resposta">
                <label for="matricula">Matrícula (opcional):</label>
                <input type="text" id="matricula" name="matricula" placeholder="___________________________________________________________">
            </div>
        </div>
        
        <div class="footer">
            Prova nº ${numeroProva}
        </div>
    </div>
</body>
</html>
  `;

  return html;
}

/**
 * Gera CSV com gabarito das provas individualizadas
 */
export function gerarCSVGabaritoProvasIndividualizadas(
  provaId: string,
  quantidadeProvas: number
): { gabaritoCSV: string; provasData: DadosProvaIndividualizada[] } {
  const provasData: DadosProvaIndividualizada[] = [];
  const linhas: string[] = [];

  // Cabeçalho
  linhas.push('Numero_Prova,ID_Prova,Questoes_Embaralhadas,Gabarito_Esperado');

  // Gera dados de cada prova
  for (let i = 1; i <= quantidadeProvas; i++) {
    const dados = gerarDadosProvaIndividualizada(provaId, i);
    provasData.push(dados);

    // Monta linha CSV
    const gabaritoString = Object.entries(dados.gabarito)
      .map(([q, g]) => `Q${q}:${g}`)
      .join('|');

    linhas.push(
      `${i},"${provaId}","${dados.questoesEmbaralhadas.length}","${gabaritoString}"`
    );
  }

  return {
    gabaritoCSV: linhas.join('\n'),
    provasData,
  };
}
