import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateBank, shuffle, ROUND_SIZE, createRound, currentQuestion, secondsLeft,
  pointsFor, answer, timeout, next, correctCount, totalScore,
} from '../js/quiz.js';

// Gerador pseudo-aleatório determinístico (mulberry32) para testes reprodutíveis.
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeBank(n = 10) {
  return Array.from({ length: n }, (_, i) => ({
    id: `q${i + 1}`,
    text: `Pergunta ${i + 1}?`,
    options: [`A${i}`, `B${i}`, `C${i}`, `D${i}`],
    answer: i % 4,
  }));
}

describe('validateBank', () => {
  test('aceita um banco válido', () => {
    assert.deepEqual(validateBank(makeBank(8)), { ok: true });
  });

  test('rejeita algo que não é array', () => {
    assert.equal(validateBank({}).ok, false);
  });

  test('rejeita menos de 8 perguntas', () => {
    assert.equal(validateBank(makeBank(7)).ok, false);
  });

  test('rejeita 2 ou 5 opções', () => {
    const two = makeBank(8);
    two[0] = { ...two[0], options: ['a', 'b'], answer: 0 };
    assert.equal(validateBank(two).ok, false);
    const five = makeBank(8);
    five[0] = { ...five[0], options: ['a', 'b', 'c', 'd', 'e'] };
    assert.equal(validateBank(five).ok, false);
  });

  test('rejeita answer fora do intervalo ou não inteiro', () => {
    for (const answer of [-1, 4, 1.5, '1']) {
      const bank = makeBank(8);
      bank[0] = { ...bank[0], answer };
      assert.equal(validateBank(bank).ok, false, `answer=${answer}`);
    }
  });

  test('rejeita id repetido', () => {
    const bank = makeBank(8);
    bank[1] = { ...bank[1], id: bank[0].id };
    const result = validateBank(bank);
    assert.equal(result.ok, false);
    assert.ok(result.errors.length >= 1);
  });

  test('rejeita texto repetido ou vazio', () => {
    const dup = makeBank(8);
    dup[1] = { ...dup[1], text: dup[0].text };
    assert.equal(validateBank(dup).ok, false);
    const empty = makeBank(8);
    empty[0] = { ...empty[0], text: '   ' };
    assert.equal(validateBank(empty).ok, false);
  });

  test('rejeita opções vazias ou duplicadas', () => {
    const dup = makeBank(8);
    dup[0] = { ...dup[0], options: ['x', 'x', 'y'], answer: 0 };
    assert.equal(validateBank(dup).ok, false);
    const empty = makeBank(8);
    empty[0] = { ...empty[0], options: ['x', '', 'y'], answer: 0 };
    assert.equal(validateBank(empty).ok, false);
  });
});

describe('shuffle', () => {
  test('devolve uma permutação numa cópia', () => {
    const input = [1, 2, 3, 4, 5, 6];
    const out = shuffle(input, seeded(1));
    assert.notEqual(out, input);
    assert.deepEqual(input, [1, 2, 3, 4, 5, 6]);
    assert.deepEqual([...out].sort(), [1, 2, 3, 4, 5, 6]);
  });

  test('é determinístico com a mesma fonte aleatória', () => {
    const a = shuffle([1, 2, 3, 4, 5, 6, 7, 8], seeded(42));
    const b = shuffle([1, 2, 3, 4, 5, 6, 7, 8], seeded(42));
    assert.deepEqual(a, b);
  });
});

// ---------------------------------------------------------------- US1

const correctText = (q) => q.options[q.answer];
const wrongIndex = (q) => (q.answer + 1) % q.options.length;

function play(round, plays) {
  // plays: array de { ok: boolean, s: number } ou 'timeout'
  let r = round;
  for (const p of plays) {
    const q = currentQuestion(r);
    r = p === 'timeout' ? timeout(r) : answer(r, p.ok ? q.answer : wrongIndex(q), p.s);
    r = next(r);
  }
  return r;
}

describe('createRound', () => {
  const bank = makeBank(40);

  test('sorteia 8 perguntas distintas do banco', () => {
    const r = createRound(bank, { random: seeded(7) });
    assert.equal(r.questions.length, ROUND_SIZE);
    assert.equal(new Set(r.questions.map((q) => q.id)).size, ROUND_SIZE);
    for (const q of r.questions) assert.ok(bank.some((b) => b.id === q.id));
    assert.equal(r.index, 0);
    assert.equal(r.phase, 'question');
    assert.deepEqual(r.answers, []);
    assert.equal(r.relaxed, false);
  });

  test('baralha as opções mantendo a resposta certa', () => {
    const r = createRound(bank, { random: seeded(3) });
    for (const q of r.questions) {
      const orig = bank.find((b) => b.id === q.id);
      assert.deepEqual([...q.options].sort(), [...orig.options].sort());
      assert.equal(correctText(q), orig.options[orig.answer]);
    }
  });

  test('não altera o banco original', () => {
    const copy = structuredClone(bank);
    createRound(bank, { random: seeded(9) });
    assert.deepEqual(bank, copy);
  });

  test('rondas diferentes têm sorteios diferentes', () => {
    const a = createRound(bank, { random: seeded(1) }).questions.map((q) => q.id);
    const b = createRound(bank, { random: seeded(2) }).questions.map((q) => q.id);
    assert.notDeepEqual(a, b);
  });
});

describe('secondsLeft', () => {
  const deadline = 100_000;
  test('15 no início, 1 no último segundo, 0 no fim', () => {
    assert.equal(secondsLeft(deadline, deadline - 15_000), 15);
    assert.equal(secondsLeft(deadline, deadline - 14_001), 15);
    assert.equal(secondsLeft(deadline, deadline - 14_000), 14);
    assert.equal(secondsLeft(deadline, deadline - 300), 1);
    assert.equal(secondsLeft(deadline, deadline), 0);
    assert.equal(secondsLeft(deadline, deadline + 5_000), 0);
  });
  test('nunca passa de 15', () => {
    assert.equal(secondsLeft(deadline, deadline - 20_000), 15);
  });
});

describe('pointsFor (modo normal)', () => {
  test('250 aos 15 s, 110 a 1 s, 0 se errada', () => {
    assert.equal(pointsFor({ correct: true, secondsShown: 15, relaxed: false }), 250);
    assert.equal(pointsFor({ correct: true, secondsShown: 1, relaxed: false }), 110);
    assert.equal(pointsFor({ correct: false, secondsShown: 15, relaxed: false }), 0);
  });
});

describe('transições', () => {
  const bank = makeBank(12);

  test('answer certa regista pontos e passa a feedback', () => {
    const r0 = createRound(bank, { random: seeded(5) });
    const q = currentQuestion(r0);
    const r1 = answer(r0, q.answer, 12);
    assert.equal(r1.phase, 'feedback');
    assert.deepEqual(r1.answers, [{ choice: q.answer, correct: true, secondsShown: 12, points: 220 }]);
    assert.equal(r0.phase, 'question', 'não muta a ronda original');
  });

  test('answer errada vale 0', () => {
    const r0 = createRound(bank, { random: seeded(5) });
    const q = currentQuestion(r0);
    const r1 = answer(r0, wrongIndex(q), 10);
    assert.equal(r1.answers[0].correct, false);
    assert.equal(r1.answers[0].points, 0);
  });

  test('timeout regista choice null e 0 pontos', () => {
    const r1 = timeout(createRound(bank, { random: seeded(5) }));
    assert.equal(r1.phase, 'feedback');
    assert.deepEqual(r1.answers, [{ choice: null, correct: false, secondsShown: null, points: 0 }]);
  });

  test('só a primeira resposta conta (answer/timeout em feedback são ignorados)', () => {
    const r0 = createRound(bank, { random: seeded(5) });
    const r1 = answer(r0, 0, 10);
    assert.equal(answer(r1, 1, 9), r1);
    assert.equal(timeout(r1), r1);
  });

  test('next em question é ignorado; answer com índice inválido é ignorado', () => {
    const r0 = createRound(bank, { random: seeded(5) });
    assert.equal(next(r0), r0);
    assert.equal(answer(r0, 9, 10), r0);
  });

  test('next avança e termina após a 8.ª pergunta', () => {
    let r = createRound(bank, { random: seeded(5) });
    for (let i = 0; i < ROUND_SIZE - 1; i++) {
      r = next(answer(r, 0, 10));
      assert.equal(r.index, i + 1);
      assert.equal(r.phase, 'question');
    }
    r = next(answer(r, 0, 10));
    assert.equal(r.phase, 'finished');
    assert.equal(r.index, ROUND_SIZE - 1);
    assert.equal(r.answers.length, ROUND_SIZE);
  });
});

// ---------------------------------------------------------------- US2
describe('correctCount e totalScore', () => {
  const bank = makeBank(20);
  const wrong = { ok: false, s: 10 };

  test('2 certas a 12 s e 4 s + 6 erradas → 360 pontos, 2 certas (spec, História 2)', () => {
    const r = play(createRound(bank, { random: seeded(11) }), [
      { ok: true, s: 12 }, wrong, 'timeout', { ok: true, s: 4 }, wrong, wrong, 'timeout', wrong,
    ]);
    assert.equal(r.phase, 'finished');
    assert.equal(correctCount(r), 2);
    assert.equal(totalScore(r), 360);
  });

  test('5 certas, 2 erradas e 1 tempo esgotado → 5 certas', () => {
    const ok = { ok: true, s: 8 };
    const r = play(createRound(bank, { random: seeded(12) }), [ok, ok, wrong, ok, 'timeout', ok, wrong, ok]);
    assert.equal(correctCount(r), 5);
    assert.equal(totalScore(r), 5 * 180);
  });

  test('tudo errado → 0 e 0', () => {
    const r = play(createRound(bank, { random: seeded(13) }), Array(8).fill('timeout'));
    assert.equal(correctCount(r), 0);
    assert.equal(totalScore(r), 0);
  });

  test('tudo certo a 15 s → 8 e 2000', () => {
    const r = play(createRound(bank, { random: seeded(14) }), Array(8).fill({ ok: true, s: 15 }));
    assert.equal(correctCount(r), 8);
    assert.equal(totalScore(r), 2000);
  });
});

// ---------------------------------------------------------------- US3
describe('modo sem pressa', () => {
  const bank = makeBank(20);

  test('pointsFor relaxed: 100 certa, 0 errada', () => {
    assert.equal(pointsFor({ correct: true, secondsShown: null, relaxed: true }), 100);
    assert.equal(pointsFor({ correct: false, secondsShown: null, relaxed: true }), 0);
  });

  test('createRound guarda o modo', () => {
    assert.equal(createRound(bank, { relaxed: true, random: seeded(1) }).relaxed, true);
  });

  test('timeout não tem efeito', () => {
    const r = createRound(bank, { relaxed: true, random: seeded(1) });
    assert.equal(timeout(r), r);
  });

  test('answer ignora os segundos e vale 100', () => {
    const r0 = createRound(bank, { relaxed: true, random: seeded(1) });
    const r1 = answer(r0, currentQuestion(r0).answer, 15);
    assert.deepEqual(r1.answers[0], { choice: r1.answers[0].choice, correct: true, secondsShown: null, points: 100 });
  });

  test('ronda toda certa → 800 pontos', () => {
    const r = play(createRound(bank, { relaxed: true, random: seeded(2) }), Array(8).fill({ ok: true, s: 15 }));
    assert.equal(totalScore(r), 800);
    assert.equal(correctCount(r), 8);
  });
});
