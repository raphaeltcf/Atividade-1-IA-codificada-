/**
 * Gerador de PDF para Provas
 * Usa jspdf para criar PDFs com dinâmica baseada no modo
 */

import jsPDF from 'jspdf';
import {
  Prova,
  ModoAlternativas,
  Alternativa,
} from '../types/index.js';

interface ConfigPDF {
  margemTopo: number;
  margemEsquerda: number;
  margemDireita: number;
  margemRodape: number;
  larguraLinha: number;
  alturaLinha: number;
}

const CONFIG_PADRAO: ConfigPDF = {
  margemTopo: 15,
  margemEsquerda: 15,
  margemDireita: 15,
  margemRodape: 15,
  larguraLinha: 170,
  alturaLinha: 10,
};

/**
 * Extrai índices a partir de uma soma binária
 */
function extrairIndicesDesSoma(soma: number): number[] {
  const indices: number[] = [];
  let valor = soma;
  let indice = 0;

  while (valor > 0) {
    if (valor % 2 === 1) {
      indices.push(indice);
    }
    valor = Math.floor(valor / 2);
    indice++;
  }

  return indices;
}

/**
 * Converte índice para letra (0=A, 1=B, etc)
 */
function indicePraLetra(indice: number): string {
  return String.fromCharCode(65 + indice);
}

/**
 * Converte índice para potência de 2
 */
function indicePraPotencia(indice: number): number {
  return Math.pow(2, indice);
}

/**
 * Adiciona cabeçalho da prova
 */
function adicionarCabecalho(
  doc: jsPDF,
  prova: Prova,
  config: ConfigPDF
): number {
  let posicaoY = config.margemTopo;
  const larguraUtil = 210 - config.margemEsquerda - config.margemDireita;

  // Título
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(prova.titulo, config.margemEsquerda, posicaoY);
  posicaoY += 8;

  // Descrição
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(prova.descricao, config.margemEsquerda, posicaoY);
  posicaoY += 8;

  // Informações da prova
  doc.setFontSize(9);
  const info = [
    `Prova ID: ${prova.id.substring(0, 10)}...`,
    `Modo: ${prova.modoAlternativas === ModoAlternativas.POTENCIA_2 ? 'Potências de 2' : 'Sequencial'}`,
    `Questões: ${prova.questoes.length}`,
  ];

  info.forEach((texto) => {
    doc.text(texto, config.margemEsquerda, posicaoY);
    posicaoY += 5;
  });

  // Linha divisória
  posicaoY += 3;
  doc.setDrawColor(0, 0, 0);
  doc.line(config.margemEsquerda, posicaoY, 210 - config.margemDireita, posicaoY);
  posicaoY += 5;

  return posicaoY;
}

/**
 * Adiciona rodapé com número da página
 */
function adicionarRodape(
  doc: jsPDF,
  numeroPagina: number,
  provaId: string,
  config: ConfigPDF
): void {
  const alturaTotal = doc.internal.pageSize.getHeight();
  const posicaoY = alturaTotal - config.margemRodape + 5;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');

  // Número da prova na esquerda
  doc.text(`Prova: ${provaId.substring(0, 8)}`, config.margemEsquerda, posicaoY);

  // Número da página na direita
  const larguraUtil = 210 - config.margemEsquerda - config.margemDireita;
  const textoPagina = `Página ${numeroPagina}`;
  const larguraTexto = doc.getTextWidth(textoPagina);
  doc.text(
    textoPagina,
    210 - config.margemDireita - larguraTexto,
    posicaoY
  );

  // Linha divisória
  doc.setDrawColor(200, 200, 200);
  doc.line(
    config.margemEsquerda,
    posicaoY - 3,
    210 - config.margemDireita,
    posicaoY - 3
  );
}

/**
 * Formata alternativas baseado no modo
 */
function formatarAlternativa(
  alt: Alternativa,
  modo: ModoAlternativas
): string {
  if (modo === ModoAlternativas.POTENCIA_2) {
    const potencia = indicePraPotencia(alt.indice);
    return `${potencia}. ${alt.texto}`;
  } else {
    const letra = indicePraLetra(alt.indice);
    return `${letra}. ${alt.texto}`;
  }
}

/**
 * Adiciona campo de soma (para modo Potências de 2)
 */
function adicionarCampoSoma(
  doc: jsPDF,
  config: ConfigPDF,
  posicaoX: number,
  posicaoY: number
): number {
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Soma esperada: ____', posicaoX, posicaoY);
  return posicaoY + 8;
}

/**
 * Adiciona uma questão ao PDF
 */
function adicionarQuestao(
  doc: jsPDF,
  numeroQuestao: number,
  enunciado: string,
  alternativas: Alternativa[],
  modo: ModoAlternativas,
  config: ConfigPDF,
  posicaoYAtual: number
): number {
  const larguraUtil = 210 - config.margemEsquerda - config.margemDireita;
  const alturaMaximaPagina = 297 - config.margemTopo - config.margemRodape;
  let posicaoY = posicaoYAtual;

  // Título da questão
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');

  const textoQuestao = `${numeroQuestao}. ${enunciado}`;
  const linhasEnunciado = doc.splitTextToSize(textoQuestao, larguraUtil);

  // Verifica se cabe na página
  const alturaEnunciado = linhasEnunciado.length * 5;
  const alturaAlternativas = alternativas.length * 5 + 8;

  if (
    posicaoY + alturaEnunciado + alturaAlternativas + 10 >
    alturaMaximaPagina
  ) {
    // Adiciona nova página
    adicionarRodape(doc, Math.floor(posicaoY / alturaMaximaPagina) + 1, '', config);
    doc.addPage();
    posicaoY = config.margemTopo;
  }

  // Desenha o enunciado
  doc.text(textoQuestao, config.margemEsquerda, posicaoY, { maxWidth: larguraUtil });
  posicaoY += alturaEnunciado + 3;

  // Alternativas
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  alternativas.forEach((alt) => {
    const textoAlt = formatarAlternativa(alt, modo);
    doc.text(textoAlt, config.margemEsquerda + 5, posicaoY, {
      maxWidth: larguraUtil - 5,
    });
    posicaoY += 5;

    // Checkbox visual
    const tamanhoCaixa = 2;
    const posX = config.margemEsquerda - 6;
    doc.rect(posX, posicaoY - 3.5, tamanhoCaixa, tamanhoCaixa);
  });

  posicaoY += 5;

  // Campo de soma se modo Potências de 2
  if (modo === ModoAlternativas.POTENCIA_2) {
    posicaoY = adicionarCampoSoma(doc, config, config.margemEsquerda, posicaoY);
  }

  // Espaço entre questões
  posicaoY += 5;

  return posicaoY;
}

/**
 * Gera PDF da prova
 */
export function gerarPDFProva(prova: Prova): Blob {
  const doc = new jsPDF('p', 'mm', 'a4');
  const config = CONFIG_PADRAO;

  let posicaoY = adicionarCabecalho(doc, prova, config);
  let numeroPagina = 1;

  // Adiciona cada questão
  prova.questoes.forEach((questaoNaProva, indiceQuestao) => {
    const questao = questaoNaProva.questaoOriginal;

    posicaoY = adicionarQuestao(
      doc,
      indiceQuestao + 1,
      questao.enunciado,
      questaoNaProva.alternativasEmbaralhadas,
      prova.modoAlternativas,
      config,
      posicaoY
    );

    // Verifica se precisa de nova página
    if (posicaoY > 297 - config.margemRodape - 20) {
      adicionarRodape(doc, numeroPagina, prova.id, config);
      numeroPagina++;
      doc.addPage();
      posicaoY = config.margemTopo;
    }
  });

  // Adiciona rodapé na última página
  adicionarRodape(doc, numeroPagina, prova.id, config);

  // Converte para Blob
  const pdfBytes = doc.output('arraybuffer');
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

/**
 * Gera PDF do gabarito
 */
export function gerarPDFGabarito(
  prova: Prova,
  datosGabarito: Record<string, { soma: number; indices: number[] }>
): Blob {
  const doc = new jsPDF('p', 'mm', 'a4');
  const config = CONFIG_PADRAO;

  let posicaoY = config.margemTopo;
  let numeroPagina = 1;

  // Título
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('GABARITO - ' + prova.titulo, config.margemEsquerda, posicaoY);
  posicaoY += 8;

  // Info
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Prova ID: ${prova.id}`, config.margemEsquerda, posicaoY);
  posicaoY += 5;
  doc.text(
    `Modo: ${prova.modoAlternativas === ModoAlternativas.POTENCIA_2 ? 'Potências de 2' : 'Sequencial'}`,
    config.margemEsquerda,
    posicaoY
  );
  posicaoY += 8;

  // Linha
  doc.setDrawColor(0, 0, 0);
  doc.line(config.margemEsquerda, posicaoY, 210 - config.margemDireita, posicaoY);
  posicaoY += 5;

  // Questões
  prova.questoes.forEach((questaoNaProva, indice) => {
    const questaoId = questaoNaProva.questaoId;
    const dados = datosGabarito[questaoId];

    if (!dados) return;

    // Número e soma
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');

    if (prova.modoAlternativas === ModoAlternativas.POTENCIA_2) {
      doc.text(
        `Q${indice + 1}: Soma = ${dados.soma}`,
        config.margemEsquerda,
        posicaoY
      );
    } else {
      const letras = dados.indices.map(indicePraLetra).join(', ');
      doc.text(`Q${indice + 1}: ${letras}`, config.margemEsquerda, posicaoY);
    }

    posicaoY += 6;

    // Verifica espaço
    if (posicaoY > 297 - config.margemRodape - 10) {
      adicionarRodape(doc, numeroPagina, prova.id, config);
      numeroPagina++;
      doc.addPage();
      posicaoY = config.margemTopo;
    }
  });

  adicionarRodape(doc, numeroPagina, prova.id, config);

  const pdfBytes = doc.output('arraybuffer');
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

/**
 * Funciona para download
 */
export function downloadPDF(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
