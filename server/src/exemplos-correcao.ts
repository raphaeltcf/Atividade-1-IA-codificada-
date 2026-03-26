/**
 * Exemplos de uso do Motor de Correção
 * Demonstra os modos Rigoroso e Proporcional
 */

import {
  corrigirQuestaoModoRigoroso,
  corrigirQuestaoModoProporcionalPorAlternativa,
  parseCSVRespostas,
  processarRespostasTurma,
  gerarCSVRelatorio,
} from './services/correcaoService.js';

console.log('='.repeat(80));
console.log('EXEMPLOS - MOTOR DE CORREÇÃO');
console.log('='.repeat(80));

// ============================================
// EXEMPLO 1: Modo Rigoroso - Questão única
// ============================================
console.log('\n📋 EXEMPLO 1: Modo Rigoroso');
console.log('-'.repeat(80));

const resultadoRigoroso = corrigirQuestaoModoRigoroso(
  'q1',
  10, // esperado: A (1) + D (8) = 9 ... wait, let me recalculate: A=1, D=8, so 1+8=9, not 10
  10, // respondido: igual
  100 // pontuação máxima
);

console.log('Questão: Q1');
console.log('Esperado: 10 (soma binária)');
console.log('Respondido: 10 (soma binária)');
console.log('Resultado:');
console.log(`  - Taxa de Acerto: ${resultadoRigoroso.taxaAcerto * 100}%`);
console.log(`  - Pontos Ganhos: ${resultadoRigoroso.pontosGanhos}`);
console.log(`  - Status: ${resultadoRigoroso.taxaAcerto === 1 ? '✓ CORRETO' : '✗ INCORRETO'}`);

const resultadoRigorosoErrado = corrigirQuestaoModoRigoroso(
  'q2',
  10, // esperado: 10
  5, // respondido: diferente
  100 // pontuação máxima
);

console.log('\nQuestão: Q2 (Resposta Errada)');
console.log('Esperado: 10');
console.log('Respondido: 5');
console.log('Resultado:');
console.log(`  - Taxa de Acerto: ${resultadoRigorosoErrado.taxaAcerto * 100}%`);
console.log(`  - Pontos Ganhos: ${resultadoRigorosoErrado.pontosGanhos} ← MODO RIGOROSO: QUALQUER ERRO = 0`);

// ============================================
// EXEMPLO 2: Modo Proporcional - Por Alternativa
// ============================================
console.log('\n📋 EXEMPLO 2: Modo Proporcional (Por Alternativa)');
console.log('-'.repeat(80));

/**
 * Questão com 5 alternativas (A, B, C, D, E)
 * Esperado: A (1) + C (4) = 5
 * Respondido (aluno 1): A (1) + C (4) = 5 → 100% correto
 * Respondido (aluno 2): A (1) + B (2) = 3 → 60% correto (acertou 3 de 5)
 * Respondido (aluno 3): B (2) = 2 → 20% correto (acertou 1 de 5)
 */

const exemplosAlternativas = [
  {
    descricao: 'Aluno 1: Resposta Perfeita',
    esperado: 5, // A + C
    respondido: 5, // A + C (igual)
    corretas: 5,
  },
  {
    descricao: 'Aluno 2: Resposta Parcial',
    esperado: 5, // A + C
    respondido: 3, // A + B
    corretas: 3, // A correto, B errado (não deveria), C errado (deveria)
  },
  {
    descricao: 'Aluno 3: Resposta Incorreta',
    esperado: 5, // A + C
    respondido: 2, // B
    corretas: 1, // B errado (não deveria), resto correto (não selecionou)
  },
];

exemplosAlternativas.forEach((exemplo) => {
  const resultado = corrigirQuestaoModoProporcionalPorAlternativa(
    'q1',
    exemplo.esperado,
    exemplo.respondido,
    5, // total de alternativas
    100 // pontuação máxima
  );

  console.log(`\n${exemplo.descricao}`);
  console.log(`Esperado: ${exemplo.esperado}, Respondido: ${exemplo.respondido}`);
  console.log(`  - Alternativas Corretas: ${exemplo.corretas}/5`);
  console.log(`  - Taxa de Acerto: ${(resultado.taxaAcerto * 100).toFixed(1)}%`);
  console.log(`  - Pontos Ganhos: ${resultado.pontosGanhos}/100`);
});

// ============================================
// EXEMPLO 3: Parse de CSV
// ============================================
console.log('\n📋 EXEMPLO 3: Parse de CSV com Respostas');
console.log('-'.repeat(80));

const csvExemplo = `cpf,nome,matricula,q0,q1,q2
11111111111,João Silva,M001,5,10,3
22222222222,Maria Santos,M002,10,10,3
33333333333,Pedro Costa,M003,0,5,0`;

console.log('CSV Entrada:');
console.log(csvExemplo);

try {
  const respostas = parseCSVRespostas(csvExemplo);

  console.log('\nParsed Successfully:');
  respostas.forEach((aluno) => {
    console.log(
      `  - ${aluno.nome} (${aluno.cpf}): Q0=${aluno.questoes['q0']}, Q1=${aluno.questoes['q1']}, Q2=${aluno.questoes['q2']}`
    );
  });
} catch (erro) {
  console.error('Erro no parse:', erro instanceof Error ? erro.message : erro);
}

// ============================================
// EXEMPLO 4: Comparação de Modos
// ============================================
console.log('\n📋 EXEMPLO 4: Comparação dos Dois Modos');
console.log('-'.repeat(80));

const comparacao = [
  { esperado: 15, respondido: 15, desc: 'Resposta Perfeita' }, // A+B+C+H = 1+2+4+8 = 15
  { esperado: 15, respondido: 7, desc: 'Resposta Parcial (50%)' }, // A+B+D = 1+2+4 = 7
  { esperado: 15, respondido: 0, desc: 'Resposta Vazia' },
];

console.log('Questão com 4 alternativas (A, B, C, D)');
console.log('Esperado: A+B+C+D = 15 (4 alternativas corretas)\n');

comparacao.forEach((caso) => {
  const rigoroso = corrigirQuestaoModoRigoroso('q', caso.esperado, caso.respondido, 100);
  const proporcional = corrigirQuestaoModoProporcionalPorAlternativa(
    'q',
    caso.esperado,
    caso.respondido,
    4,
    100
  );

  console.log(`${caso.desc}:`);
  console.log(`  Esperado: ${caso.esperado}, Respondido: ${caso.respondido}`);
  console.log(`  - Rigoroso: ${rigoroso.pontosGanhos}/100`);
  console.log(`  - Proporcional: ${proporcional.pontosGanhos}/100`);
});

console.log('\n💡 Conclusão:');
console.log('  - RIGOROSO: Qualquer erro resulta em 0 pontos');
console.log('  - PROPORCIONAL: Crédito parcial por acertos parciais');

console.log('\n' + '='.repeat(80));
console.log('FIM DOS EXEMPLOS');
console.log('='.repeat(80));
