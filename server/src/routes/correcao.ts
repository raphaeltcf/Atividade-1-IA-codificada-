/**
 * Controlador de Correção
 * Endpoints para processamento de respostas e geração de relatórios
 */

import { Router, Request, Response } from 'express';
import {
  parseCSVRespostas,
  processarRespostasTurma,
  gerarCSVRelatorio,
} from '../services/correcaoService.js';

const router = Router();

/**
 * POST /api/correcao/processar
 * Processa respostas de alunos e gera relatório
 *
 * Body:
 * {
 *   "provaId": "id-da-prova",
 *   "csvRespostas": "cpf,nome,matricula,q1,q2,q3\n0001,João,M001,10,5,8\n..."
 * }
 */
router.post('/processar', (req: Request, res: Response) => {
  try {
    const { provaId, csvRespostas } = req.body;

    if (!provaId || !csvRespostas) {
      res.status(400).json({
        erro: 'provaId e csvRespostas são obrigatórios',
      });
      return;
    }

    // Parse das respostas
    const respostasAlunos = parseCSVRespostas(csvRespostas);

    // Processa a turma
    const relatorio = processarRespostasTurma(provaId, respostasAlunos);

    res.json({
      sucesso: true,
      relatorio,
    });
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : 'Erro desconhecido';
    res.status(500).json({
      sucesso: false,
      erro: mensagem,
    });
  }
});

/**
 * POST /api/correcao/gerar-relatorio
 * Gera CSV do relatório
 *
 * Body:
 * {
 *   "provaId": "id-da-prova",
 *   "csvRespostas": "cpf,nome,matricula,q1,q2,q3\n..."
 * }
 */
router.post('/gerar-relatorio', (req: Request, res: Response) => {
  try {
    const { provaId, csvRespostas } = req.body;

    if (!provaId || !csvRespostas) {
      res.status(400).json({
        erro: 'provaId e csvRespostas são obrigatórios',
      });
      return;
    }

    // Parse das respostas
    const respostasAlunos = parseCSVRespostas(csvRespostas);

    // Processa a turma
    const relatorio = processarRespostasTurma(provaId, respostasAlunos);

    // Gera CSV
    const csvRelatorio = gerarCSVRelatorio(relatorio);

    // Retorna o CSV
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="relatorio-turma.csv"');
    res.send(csvRelatorio);
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : 'Erro desconhecido';
    res.status(500).json({
      sucesso: false,
      erro: mensagem,
    });
  }
});

/**
 * POST /api/correcao/exemplo
 * Endpoint de teste com dados de exemplo
 */
router.post('/exemplo', (req: Request, res: Response) => {
  try {
    const exemploCSV = `cpf,nome,matricula,q0,q1,q2
11111111111,João Silva,M001,5,10,8
22222222222,Maria Santos,M002,10,10,10
33333333333,Pedro Costa,M003,0,5,3
44444444444,Ana Oliveira,M004,10,0,0`;

    const respostasAlunos = parseCSVRespostas(exemploCSV);

    res.json({
      mensagem: 'Dados de exemplo parseados com sucesso',
      totalAlunos: respostasAlunos.length,
      alunosExemplo: respostasAlunos,
    });
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : 'Erro desconhecido';
    res.status(500).json({
      sucesso: false,
      erro: mensagem,
    });
  }
});

export default router;
