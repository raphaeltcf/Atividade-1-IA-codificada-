/**
 * Rotas de Provas
 */

import { Router } from 'express';
import * as provaController from '../controllers/provaController.js';
import * as pdfController from '../controllers/pdfProvasController.js';

const router = Router();

// CRUD de provas
router.post('/', provaController.criarProva);
router.get('/', provaController.listarProvas);
router.get('/:id', provaController.obterProva);
router.put('/:id', provaController.atualizarProva);
router.delete('/:id', provaController.deletarProva);

// Gerenciamento de questões na prova
router.post('/:id/questoes', provaController.adicionarQuestaoAProva);
router.delete('/:provaId/questoes/:questaoId', provaController.removerQuestaoDeProva);

// Gabarito e correção
router.get('/:id/gabarito', provaController.obterGabaritoProva);
router.get('/:id/gabarito/csv', provaController.gerarCSVGabarito);
router.post('/:id/corrigir', provaController.corrigirProva);

// Geração de PDFs de provas individualizadas
router.post('/:id/gerar-pdfs', pdfController.gerarProvasHTML);
router.post('/:id/gerar-gabarito-csv', pdfController.gerarGabaritoCSV);
router.get('/:id/gerar-pdfs/download', pdfController.downloadProvasPDF);

// Estatísticas
router.get('/stats/resumo', provaController.obterEstatisticas);

export default router;
