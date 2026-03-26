/**
 * Controller de Provas
 * Handles HTTP requests relacionadas a provas
 */

import { Request, Response } from 'express';
import * as provaService from '../services/provaService.js';
import * as gabaritoService from '../services/gabaritoService.js';
import { ModoAlternativas, ModoAvaliacao } from '../types/index.js';

/**
 * POST /api/provas - Cria uma nova prova
 */
export function criarProva(req: Request, res: Response): void {
  try {
    const {
      titulo,
      descricao,
      dataInicio,
      dataFim,
      modoAlternativas,
      modoAvaliacao,
      questoesIds,
      embaralharQuestoes,
      embaralharAlternativas,
    } = req.body;

    // Validações básicas
    if (!titulo || !descricao || !dataInicio || !dataFim) {
      res.status(400).json({
        erro: 'Campos obrigatórios: titulo, descricao, dataInicio, dataFim',
      });
      return;
    }

    const prova = provaService.criarProva({
      titulo,
      descricao,
      dataInicio: new Date(dataInicio),
      dataFim: new Date(dataFim),
      modoAlternativas: modoAlternativas || ModoAlternativas.SEQUENCIAL,
      modoAvaliacao: modoAvaliacao || ModoAvaliacao.PROPORCIONAL,
      questoesIds: questoesIds || [],
      embaralharQuestoes,
      embaralharAlternativas,
    });

    res.status(201).json({
      mensagem: 'Prova criada com sucesso',
      prova: {
        id: prova.id,
        titulo: prova.titulo,
        totalQuestoes: prova.questoes.length,
        dataInicio: prova.dataInicio,
        dataFim: prova.dataFim,
      },
    });
  } catch (error) {
    res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao criar prova',
    });
  }
}

/**
 * GET /api/provas/:id - Obtém uma prova
 */
export function obterProva(req: Request, res: Response): void {
  try {
    const { id } = req.params;

    const prova = provaService.obterProva(id);

    if (!prova) {
      res.status(404).json({ erro: 'Prova não encontrada' });
      return;
    }

    res.json({
      id: prova.id,
      titulo: prova.titulo,
      descricao: prova.descricao,
      dataInicio: prova.dataInicio,
      dataFim: prova.dataFim,
      modoAlternativas: prova.modoAlternativas,
      modoAvaliacao: prova.modoAvaliacao,
      totalQuestoes: prova.questoes.length,
      questoes: prova.questoes.map((q) => ({
        questaoId: q.questaoId,
        enunciado: q.questaoOriginal.enunciado,
        alternativas: q.alternativasEmbaralhadas.map((alt) => ({
          indice: alt.indice,
          texto: alt.texto,
          potencia: alt.potencia,
        })),
      })),
    });
  } catch (error) {
    res.status(500).json({
      erro: error instanceof Error ? error.message : 'Erro ao obter prova',
    });
  }
}

/**
 * GET /api/provas - Lista todas as provas
 */
export function listarProvas(req: Request, res: Response): void {
  try {
    const { ativas } = req.query;

    const provas = ativas === 'true' ? provaService.listarProvasAtivas() : provaService.listarProvas();

    res.json({
      total: provas.length,
      provas: provas.map((p) => ({
        id: p.id,
        titulo: p.titulo,
        descricao: p.descricao,
        dataInicio: p.dataInicio,
        dataFim: p.dataFim,
        totalQuestoes: p.questoes.length,
        modoAlternativas: p.modoAlternativas,
      })),
    });
  } catch (error) {
    res.status(500).json({
      erro: error instanceof Error ? error.message : 'Erro ao listar provas',
    });
  }
}

/**
 * POST /api/provas/:id/questoes - Adiciona questão à prova
 */
export function adicionarQuestaoAProva(req: Request, res: Response): void {
  try {
    const { id } = req.params;
    const { questaoId } = req.body;

    if (!questaoId) {
      res.status(400).json({ erro: 'questaoId é obrigatório' });
      return;
    }

    const prova = provaService.adicionarQuestaoAProva(id, questaoId);

    res.json({
      mensagem: 'Questão adicionada à prova',
      totalQuestoes: prova.questoes.length,
    });
  } catch (error) {
    res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao adicionar questão',
    });
  }
}

/**
 * DELETE /api/provas/:provaId/questoes/:questaoId - Remove questão da prova
 */
export function removerQuestaoDeProva(req: Request, res: Response): void {
  try {
    const { provaId, questaoId } = req.params;

    const prova = provaService.removerQuestaoDeProva(provaId, questaoId);

    res.json({
      mensagem: 'Questão removida da prova',
      totalQuestoes: prova.questoes.length,
    });
  } catch (error) {
    res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao remover questão',
    });
  }
}

/**
 * GET /api/provas/:id/gabarito - Obtém o gabarito de uma prova
 */
export function obterGabaritoProva(req: Request, res: Response): void {
  try {
    const { id } = req.params;

    const gabarito = provaService.obterGabaritoProva(id);

    res.json({
      provaId: id,
      gabarito: Object.fromEntries(gabarito),
    });
  } catch (error) {
    res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao obter gabarito',
    });
  }
}

/**
 * GET /api/provas/:id/gabarito/csv - Gera CSV do gabarito
 */
export function gerarCSVGabarito(req: Request, res: Response): void {
  try {
    const { id } = req.params;

    const dados = gabaritoService.prepararDadosGabaritoCSV(id);
    const { conteudo, nomeArquivo } = gabaritoService.exportarCSVGabaritoParaArquivo(dados);

    // Configura headers para download
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${nomeArquivo}"`);

    res.send(conteudo);
  } catch (error) {
    res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao gerar CSV',
    });
  }
}

/**
 * POST /api/provas/:id/corrigir - Corrige uma prova
 */
export function corrigirProva(req: Request, res: Response): void {
  try {
    const { id } = req.params;
    const { alunoId, respostas } = req.body;

    if (!alunoId || !respostas || !Array.isArray(respostas)) {
      res.status(400).json({
        erro: 'Campos obrigatórios: alunoId, respostas (array)',
      });
      return;
    }

    const resultado = gabaritoService.corrigirProva(id, alunoId, respostas);
    const resultadoFormatado = gabaritoService.formatarResultadoCorrecao(resultado);

    res.json({
      mensagem: 'Prova corrigida com sucesso',
      resultado: resultadoFormatado,
    });
  } catch (error) {
    res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao corrigir prova',
    });
  }
}

/**
 * PUT /api/provas/:id - Atualiza uma prova
 */
export function atualizarProva(req: Request, res: Response): void {
  try {
    const { id } = req.params;
    const dadosAtualizacao = req.body;

    const provaAtualizada = provaService.atualizarProva(id, dadosAtualizacao);

    res.json({
      mensagem: 'Prova atualizada com sucesso',
      prova: {
        id: provaAtualizada.id,
        titulo: provaAtualizada.titulo,
      },
    });
  } catch (error) {
    res.status(400).json({
      erro: error instanceof Error ? error.message : 'Erro ao atualizar prova',
    });
  }
}

/**
 * DELETE /api/provas/:id - Deleta uma prova
 */
export function deletarProva(req: Request, res: Response): void {
  try {
    const { id } = req.params;

    const deletada = provaService.deletarProva(id);

    if (!deletada) {
      res.status(404).json({ erro: 'Prova não encontrada' });
      return;
    }

    res.json({ mensagem: 'Prova deletada com sucesso' });
  } catch (error) {
    res.status(500).json({
      erro: error instanceof Error ? error.message : 'Erro ao deletar prova',
    });
  }
}

/**
 * GET /api/provas-stats - Obtém estatísticas de provas
 */
export function obterEstatisticas(req: Request, res: Response): void {
  try {
    const stats = provaService.obterEstatisticasProvas();
    res.json(stats);
  } catch (error) {
    res.status(500).json({
      erro: error instanceof Error ? error.message : 'Erro ao obter estatísticas',
    });
  }
}
