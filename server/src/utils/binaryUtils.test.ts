/**
 * Testes Unitários - Utilitários Binários
 * Testa funcionalidades de potências de 2 e cálculos binários
 */

import { describe, it, expect } from 'vitest';
import {
  calcularPotencia2,
  indicePraLetra,
  letraParaIndice,
  calcularSomaBinaria,
  extrairIndicesDesSoma,
  descreverSoma,
  validarSoma,
  calcularTaxaAcerto,
} from '../utils/binaryUtils.js';

describe('Utilitários Binários - Potências de 2', () => {
  describe('calcularPotencia2', () => {
    it('deve calcular corretamente 2^0 = 1', () => {
      expect(calcularPotencia2(0)).toBe(1);
    });

    it('deve calcular corretamente 2^1 = 2', () => {
      expect(calcularPotencia2(1)).toBe(2);
    });

    it('deve calcular corretamente 2^5 = 32', () => {
      expect(calcularPotencia2(5)).toBe(32);
    });

    it('deve calcular corretamente 2^10 = 1024', () => {
      expect(calcularPotencia2(10)).toBe(1024);
    });
  });

  describe('indicePraLetra e letraParaIndice', () => {
    it('deve converter índice 0 para A', () => {
      expect(indicePraLetra(0)).toBe('A');
    });

    it('deve converter índice 1 para B', () => {
      expect(indicePraLetra(1)).toBe('B');
    });

    it('deve converter índice 4 para E', () => {
      expect(indicePraLetra(4)).toBe('E');
    });

    it('deve converter A para índice 0', () => {
      expect(letraParaIndice('A')).toBe(0);
    });

    it('deve converter D para índice 3', () => {
      expect(letraParaIndice('D')).toBe(3);
    });
  });

  describe('calcularSomaBinaria', () => {
    it('deve retornar 1 para [0]', () => {
      expect(calcularSomaBinaria([0])).toBe(1);
    });

    it('deve retornar 2 para [1]', () => {
      expect(calcularSomaBinaria([1])).toBe(2);
    });

    it('deve retornar 3 para [0, 1] (A e B)', () => {
      expect(calcularSomaBinaria([0, 1])).toBe(3);
    });

    it('deve retornar 10 para [1, 3] (B e D)', () => {
      expect(calcularSomaBinaria([1, 3])).toBe(10);
    });

    it('deve retornar 31 para [0,1,2,3,4] (A,B,C,D,E)', () => {
      expect(calcularSomaBinaria([0, 1, 2, 3, 4])).toBe(31);
    });

    it('deve retornar 0 para array vazio', () => {
      expect(calcularSomaBinaria([])).toBe(0);
    });
  });

  describe('extrairIndicesDesSoma', () => {
    it('deve extrair [0] de 1', () => {
      expect(extrairIndicesDesSoma(1)).toEqual([0]);
    });

    it('deve extrair [1] de 2', () => {
      expect(extrairIndicesDesSoma(2)).toEqual([1]);
    });

    it('deve extrair [0, 1] de 3', () => {
      expect(extrairIndicesDesSoma(3)).toEqual([0, 1]);
    });

    it('deve extrair [1, 3] de 10', () => {
      expect(extrairIndicesDesSoma(10)).toEqual([1, 3]);
    });

    it('deve extrair [0, 1, 2, 3, 4] de 31', () => {
      expect(extrairIndicesDesSoma(31)).toEqual([0, 1, 2, 3, 4]);
    });

    it('deve retornar [] para 0', () => {
      expect(extrairIndicesDesSoma(0)).toEqual([]);
    });
  });

  describe('descreverSoma', () => {
    it('deve descrever 0 como Nenhuma', () => {
      expect(descreverSoma(0)).toBe('Nenhuma');
    });

    it('deve descrever 1 como A', () => {
      expect(descreverSoma(1)).toBe('A');
    });

    it('deve descrever 2 como B', () => {
      expect(descreverSoma(2)).toBe('B');
    });

    it('deve descrever 3 como A, B', () => {
      expect(descreverSoma(3)).toBe('A, B');
    });

    it('deve descrever 10 como B, D', () => {
      expect(descreverSoma(10)).toBe('B, D');
    });

    it('deve descrever 31 como A, B, C, D, E', () => {
      expect(descreverSoma(31)).toBe('A, B, C, D, E');
    });
  });

  describe('validarSoma', () => {
    it('deve validar 1 para 5 alternativas', () => {
      expect(validarSoma(1, 5)).toBe(true);
    });

    it('deve validar 31 para 5 alternativas', () => {
      expect(validarSoma(31, 5)).toBe(true);
    });

    it('deve rejeitar 32 para 5 alternativas', () => {
      expect(validarSoma(32, 5)).toBe(false);
    });

    it('deve rejeitar -1', () => {
      expect(validarSoma(-1, 5)).toBe(false);
    });

    it('deve validar 0', () => {
      expect(validarSoma(0, 5)).toBe(true);
    });
  });

  describe('calcularTaxaAcerto', () => {
    it('deve retornar 1 (100%) quando esperado === respondido', () => {
      expect(calcularTaxaAcerto(10, 10)).toBe(1);
    });

    it('deve retornar 0 quando não há acertos', () => {
      expect(calcularTaxaAcerto(10, 5)).toBe(0);
    });

    it('deve retornar 0.5 (50%) para acerto parcial', () => {
      // Esperado: B, D (indices 1, 3) = 10
      // Respondido: B (indice 1) = 2
      // Acertos: 1 de 2 = 50%
      expect(calcularTaxaAcerto(10, 2)).toBe(0.5);
    });

    it('deve retornar 0 quando esperado=0 mas respondido>0', () => {
      expect(calcularTaxaAcerto(0, 5)).toBe(0);
    });

    it('deve retornar 1 quando esperado=0 e respondido=0', () => {
      expect(calcularTaxaAcerto(0, 0)).toBe(1);
    });

    it('deve calcular corretamente para A,C corretos (indice 0,2)=5', () => {
      // Esperado: A, C (0, 2) = 1 + 4 = 5
      // Respondido: A, C, D (0, 2, 3) = 1 + 4 + 8 = 13
      // Acertos: 2 de 2 = 100%
      expect(calcularTaxaAcerto(5, 13)).toBe(1);
    });

    it('deve calcular para resposta parcial em múltiplas alternativas', () => {
      // Esperado: A, B, C (0, 1, 2) = 1 + 2 + 4 = 7
      // Respondido: A, B (0, 1) = 1 + 2 = 3
      // Acertos: 2 de 3 = 66.67%
      const resultado = calcularTaxaAcerto(7, 3);
      expect(resultado).toBeCloseTo(2 / 3, 2);
    });
  });
});

describe('Casos de Uso Reais - Potências de 2', () => {
  it('Cenário 1: Prova com 4 questões - 100% acerto', () => {
    const q1_esperado = calcularSomaBinaria([1]); // B = 2
    const q1_respondido = calcularSomaBinaria([1]); // B = 2
    expect(q1_respondido).toBe(q1_esperado);

    const q2_esperado = calcularSomaBinaria([0, 2]); // A, C = 5
    const q2_respondido = calcularSomaBinaria([0, 2]); // A, C = 5
    expect(q2_respondido).toBe(q2_esperado);

    const q3_esperado = calcularSomaBinaria([3]); // D = 8
    const q3_respondido = calcularSomaBinaria([3]); // D = 8
    expect(q3_respondido).toBe(q3_esperado);

    const q4_esperado = calcularSomaBinaria([1, 3]); // B, D = 10
    const q4_respondido = calcularSomaBinaria([1, 3]); // B, D = 10
    expect(q4_respondido).toBe(q4_esperado);

    // Total correto
    const totalEsperado = q1_esperado + q2_esperado + q3_esperado + q4_esperado;
    expect(totalEsperado).toBe(25);
  });

  it('Cenário 2: Prova com acertos parciais', () => {
    const questoes = [
      { esperado: 2, respondido: 2 }, // 100%
      { esperado: 5, respondido: 1 }, // 50% (A de A,C)
      { esperado: 8, respondido: 0 }, // 0%
      { esperado: 10, respondido: 2 }, // 50% (B de B,D)
    ];

    const taxas = questoes.map((q) => calcularTaxaAcerto(q.esperado, q.respondido));
    const mediaAcertos = taxas.reduce((a, b) => a + b, 0) / taxas.length;

    expect(taxas).toEqual([1, 0.5, 0, 0.5]);
    expect(mediaAcertos).toBe(0.5); // 50%
  });

  it('Cenário 3: Validação de gabarito CSV', () => {
    const linhas = [
      { idQuestao: 'Q1', soma: 2, descricao: descreverSoma(2) },
      { idQuestao: 'Q2', soma: 5, descricao: descreverSoma(5) },
      { idQuestao: 'Q3', soma: 8, descricao: descreverSoma(8) },
      { idQuestao: 'Q4', soma: 10, descricao: descreverSoma(10) },
    ];

    const somaTotal = linhas.reduce((total, linha) => total + linha.soma, 0);

    expect(somaTotal).toBe(25);
    expect(linhas[0].descricao).toBe('B');
    expect(linhas[1].descricao).toBe('A, C');
    expect(linhas[2].descricao).toBe('D');
    expect(linhas[3].descricao).toBe('B, D');
  });
});
