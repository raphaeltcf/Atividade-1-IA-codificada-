/**
 * Controller de Questões
 * Handles HTTP requests relacionadas a questões
 */

import { Request, Response } from 'express';
import * as questaoService from '../services/questaoService.js';

/**
 * POST /api/questoes - Cria uma nova questão
 */
export function criarQuestao(req: Request, res: Response): void {
  try {
    const { disciplina, assunto, enunciado, alternativas, pontuacaoMaxima } = req.body;

    // Validações básicas
    if (!disciplina || !assunto || !enunciado || !alternativas || !pontuacaoMaxima) {
      res.status(400).json({
        erro: 'Campos obrigatórios: disciplina, assunto, enunciado, alternativas, pontuacaoMaxima',
      });
      return;
    }

    if (!Array.isArray(alternativas) || alternativas.length < 2) {
      res.status(400).json({ erro: 'Deve haver pelo menos 2 alternativas' });
      return;
    }

    const questao = questaoService.criarQuestao({
      disciplina,
      assunto,
      enunciado,
      alternativas,
      pontuacaoMaxima,
    });

    res.status(201).json({
      mensagem: 'Questão cadastrada com sucesso',
      questao,
    });
  } catch (error) {
    res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao criar questão',
    });
  }
}

/**
 * GET /api/questoes/:id - Obtém uma questão
 */
export function obterQuestao(req: Request, res: Response): void {
  try {
    const { id } = req.params;

    const questao = questaoService.obterQuestao(id);

    if (!questao) {
      res.status(404).json({ erro: 'Questão não encontrada' });
      return;
    }

    res.json(questao);
  } catch (error) {
    res.status(500).json({
      erro: error instanceof Error ? error.message : 'Erro ao obter questão',
    });
  }
}

/**
 * GET /api/questoes - Lista todas as questões
 */
export function listarQuestoes(req: Request, res: Response): void {
  try {
    const { disciplina, assunto } = req.query;

    let questoes;

    if (disciplina) {
      questoes = questaoService.listarQuestoesPorDisciplina(String(disciplina));
    } else if (assunto) {
      questoes = questaoService.listarQuestoesPorAssunto(String(assunto));
    } else {
      questoes = questaoService.listarQuestoes();
    }

    res.json({
      total: questoes.length,
      questoes,
    });
  } catch (error) {
    res.status(500).json({
      erro: error instanceof Error ? error.message : 'Erro ao listar questões',
    });
  }
}

/**
 * PUT /api/questoes/:id - Atualiza uma questão
 */
export function atualizarQuestao(req: Request, res: Response): void {
  try {
    const { id } = req.params;
    const dadosAtualizacao = req.body;

    const questaoAtualizada = questaoService.atualizarQuestao(id, dadosAtualizacao);

    res.json({
      mensagem: 'Questão atualizada com sucesso',
      questao: questaoAtualizada,
    });
  } catch (error) {
    res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao atualizar questão',
    });
  }
}

/**
 * DELETE /api/questoes/:id - Deleta uma questão
 */
export function deletarQuestao(req: Request, res: Response): void {
  try {
    const { id } = req.params;

    const deletada = questaoService.deletarQuestao(id);

    if (!deletada) {
      res.status(404).json({ erro: 'Questão não encontrada' });
      return;
    }

    res.json({ mensagem: 'Questão deletada com sucesso' });
  } catch (error) {
    res.status(500).json({
      erro: error instanceof Error ? error.message : 'Erro ao deletar questão',
    });
  }
}

/**
 * GET /api/questoes/:id/gabarito - Obtém o gabarito de uma questão
 */
export function obterGabaritoQuestao(req: Request, res: Response): void {
  try {
    const { id } = req.params;

    const indices = questaoService.obterGabaritoQuestao(id);

    res.json({
      questaoId: id,
      indicesAltCorretas: indices,
    });
  } catch (error) {
    res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao obter gabarito',
    });
  }
}

/**
 * GET /api/questoes-stats - Obtém estatísticas de questões
 */
export function obterEstatisticas(req: Request, res: Response): void {
  try {
    const stats = questaoService.obterEstatisticas();
    res.json(stats);
  } catch (error) {
    res.status(500).json({
      erro: error instanceof Error ? error.message : 'Erro ao obter estatísticas',
    });
  }
}
