/**
 * Rotas de Questões
 */

import { Router } from 'express';
import * as questaoController from '../controllers/questaoController.js';

const router = Router();

// CRUD de questões
router.post('/', questaoController.criarQuestao);
router.get('/', questaoController.listarQuestoes);
router.get('/:id', questaoController.obterQuestao);
router.put('/:id', questaoController.atualizarQuestao);
router.delete('/:id', questaoController.deletarQuestao);

// Gabarito e estatísticas
router.get('/:id/gabarito', questaoController.obterGabaritoQuestao);
router.get('/stats/resumo', questaoController.obterEstatisticas);

export default router;
