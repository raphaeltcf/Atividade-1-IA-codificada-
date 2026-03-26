/**
 * Controlador de Geração de Provas em PDF
 * Endpoints para gerar provas individualizadas com embaralhamento
 */

import { Request, Response } from 'express';
import {
  gerarDadosProvaIndividualizada,
  gerarHTMLProva,
  gerarCSVGabaritoProvasIndividualizadas,
} from '../services/pdfProvasService.js';

/**
 * POST /api/provas/:id/gerar-pdfs
 * Gera múltiplas provas individualizadas em HTML
 *
 * Body:
 * {
 *   "quantidade": 5
 * }
 */
export function gerarProvasHTML(req: Request, res: Response): void {
  try {
    const { id } = req.params;
    const { quantidade } = req.body;

    if (!quantidade || quantidade < 1 || quantidade > 100) {
      res.status(400).json({
        erro: 'Quantidade deve estar entre 1 e 100',
      });
      return;
    }

    console.log(`📄 Gerando ${quantidade} provas em HTML para prova ${id}`);

    const provasHTML: string[] = [];

    for (let i = 1; i <= quantidade; i++) {
      const dados = gerarDadosProvaIndividualizada(id, i);
      const html = gerarHTMLProva(dados);
      provasHTML.push(html);
      console.log(`✅ Prova ${i}/${quantidade} gerada`);
    }

    res.json({
      mensagem: `${quantidade} provas geradas com sucesso`,
      total: quantidade,
      provas: provasHTML.map((_, i) => ({
        numero: i + 1,
        tamanho: _.length,
      })),
      htmlProvas: provasHTML,
    });
  } catch (err) {
    const mensagem = err instanceof Error ? err.message : 'Erro desconhecido';
    console.error('❌ Erro ao gerar provas:', mensagem);
    res.status(400).json({ erro: mensagem });
  }
}

/**
 * POST /api/provas/:id/gerar-gabarito-csv
 * Gera CSV com gabarito de múltiplas provas
 *
 * Body:
 * {
 *   "quantidade": 5
 * }
 */
export function gerarGabaritoCSV(req: Request, res: Response): void {
  try {
    const { id } = req.params;
    const { quantidade } = req.body;

    if (!quantidade || quantidade < 1 || quantidade > 100) {
      res.status(400).json({
        erro: 'Quantidade deve estar entre 1 e 100',
      });
      return;
    }

    console.log(`📋 Gerando gabarito CSV para ${quantidade} provas`);

    const { gabaritoCSV, provasData } = gerarCSVGabaritoProvasIndividualizadas(id, quantidade);

    console.log(`✅ Gabarito gerado para ${provasData.length} provas`);

    res.json({
      mensagem: 'Gabarito gerado com sucesso',
      total: quantidade,
      csvConteudo: gabaritoCSV,
      nomeArquivo: `gabarito_provas_${Date.now()}.csv`,
    });
  } catch (err) {
    const mensagem = err instanceof Error ? err.message : 'Erro desconhecido';
    console.error('❌ Erro ao gerar gabarito:', mensagem);
    res.status(400).json({ erro: mensagem });
  }
}

/**
 * GET /api/provas/:id/gerar-pdfs/download
 * Retorna as provas em PDF para download direto
 * Query params: ?quantidade=5
 */
export function downloadProvasPDF(req: Request, res: Response): void {
  try {
    const { id } = req.params;
    const quantidade = parseInt(req.query.quantidade as string) || 1;

    if (quantidade < 1 || quantidade > 100) {
      res.status(400).json({
        erro: 'Quantidade deve estar entre 1 e 100',
      });
      return;
    }

    console.log(`📥 Preparando download de ${quantidade} provas em PDF`);

    // Gera HTML concatenado
    let htmlCompleto = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Provas Geradas</title>
</head>
<body>
    `;

    for (let i = 1; i <= quantidade; i++) {
      const dados = gerarDadosProvaIndividualizada(id, i);
      const { questoesEmbaralhadas } = dados;

      htmlCompleto += `
    <div style="page-break-after: always; padding: 20px;">
        <h1>${dados.prova.titulo} - Prova ${i}</h1>
        <p>Data: ${dados.dataGeracao.toLocaleDateString('pt-BR')}</p>
        <p>Total de Questões: ${questoesEmbaralhadas.length}</p>
        <!-- Provas can be rendered here -->
    </div>
      `;
    }

    htmlCompleto += `
</body>
</html>
    `;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="provas_${id}_${Date.now()}.html"`
    );
    res.send(htmlCompleto);
  } catch (err) {
    const mensagem = err instanceof Error ? err.message : 'Erro desconhecido';
    console.error('❌ Erro ao preparar download:', mensagem);
    res.status(400).json({ erro: mensagem });
  }
}

export default {
  gerarProvasHTML,
  gerarGabaritoCSV,
  downloadProvasPDF,
};
