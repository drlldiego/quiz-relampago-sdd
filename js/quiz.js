// Lógica pura do Quiz Relâmpago: sem DOM, sem Date e sem Math.random diretos.
// Contrato: specs/001-quiz-relampago/contracts/quiz-module.md

export const ROUND_SIZE = 8;
export const QUESTION_SECONDS = 15;
export const FEEDBACK_MS = 3000;

const MIN_BANK = ROUND_SIZE;

const isNonEmptyString = (v) => typeof v === 'string' && v.trim() !== '';

/** Valida o banco de perguntas (contracts/questions-json.md). */
export function validateBank(bank) {
  if (!Array.isArray(bank)) return { ok: false, errors: ['O banco não é uma lista.'] };

  const errors = [];
  if (bank.length < MIN_BANK) {
    errors.push(`O banco tem ${bank.length} perguntas; são precisas pelo menos ${MIN_BANK}.`);
  }

  const ids = new Set();
  const texts = new Set();
  bank.forEach((q, i) => {
    const where = q && isNonEmptyString(q.id) ? q.id : `posição ${i}`;
    if (!q || typeof q !== 'object') {
      errors.push(`${where}: não é um objeto.`);
      return;
    }
    if (!isNonEmptyString(q.id)) errors.push(`${where}: id em falta.`);
    else if (ids.has(q.id)) errors.push(`${where}: id repetido.`);
    else ids.add(q.id);

    if (!isNonEmptyString(q.text)) errors.push(`${where}: texto em falta.`);
    else if (texts.has(q.text.trim())) errors.push(`${where}: texto repetido.`);
    else texts.add(q.text.trim());

    const opts = q.options;
    if (!Array.isArray(opts) || opts.length < 3 || opts.length > 4) {
      errors.push(`${where}: tem de ter 3 ou 4 opções.`);
    } else {
      if (!opts.every(isNonEmptyString)) errors.push(`${where}: opção vazia.`);
      if (new Set(opts.map((o) => String(o).trim())).size !== opts.length) {
        errors.push(`${where}: opções repetidas.`);
      }
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= opts.length) {
        errors.push(`${where}: índice da resposta certa inválido.`);
      }
    }
  });

  return errors.length ? { ok: false, errors } : { ok: true };
}

/** Fisher–Yates sobre uma cópia. */
export function shuffle(array, random = Math.random) {
  const out = array.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Sorteia uma ronda: 8 perguntas distintas, opções baralhadas. */
export function createRound(bank, { relaxed = false, random = Math.random } = {}) {
  const questions = shuffle(bank, random)
    .slice(0, ROUND_SIZE)
    .map((q) => {
      const order = shuffle(q.options.map((_, i) => i), random);
      return {
        id: q.id,
        text: q.text,
        options: order.map((i) => q.options[i]),
        answer: order.indexOf(q.answer),
      };
    });
  return { relaxed: Boolean(relaxed), questions, index: 0, phase: 'question', answers: [] };
}

export function currentQuestion(round) {
  return round.questions[round.index];
}

/** Segundos mostrados no temporizador: arredondados para cima, entre 0 e 15. */
export function secondsLeft(deadline, now) {
  const s = Math.ceil((deadline - now) / 1000);
  return Math.min(QUESTION_SECONDS, Math.max(0, s));
}

/** Regra de pontuação (FR-019, FR-020). */
export function pointsFor({ correct, secondsShown, relaxed }) {
  if (!correct) return 0;
  if (relaxed) return 100;
  return 100 + 10 * secondsShown;
}

function record(round, entry) {
  return { ...round, phase: 'feedback', answers: [...round.answers, entry] };
}

/** Regista a resposta escolhida. Só tem efeito na fase "question". */
export function answer(round, choice, secondsShown) {
  if (round.phase !== 'question') return round;
  const q = currentQuestion(round);
  if (!Number.isInteger(choice) || choice < 0 || choice >= q.options.length) return round;
  const correct = choice === q.answer;
  const shown = round.relaxed ? null : secondsShown;
  return record(round, {
    choice,
    correct,
    secondsShown: shown,
    points: pointsFor({ correct, secondsShown: shown, relaxed: round.relaxed }),
  });
}

/** Tempo esgotado. Só na fase "question" e no modo normal. */
export function timeout(round) {
  if (round.phase !== 'question' || round.relaxed) return round;
  return record(round, { choice: null, correct: false, secondsShown: null, points: 0 });
}

/** Avança para a pergunta seguinte ou termina. Só na fase "feedback". */
export function next(round) {
  if (round.phase !== 'feedback') return round;
  if (round.index >= round.questions.length - 1) return { ...round, phase: 'finished' };
  return { ...round, index: round.index + 1, phase: 'question' };
}

export function correctCount(round) {
  return round.answers.filter((a) => a.correct).length;
}

export function totalScore(round) {
  return round.answers.reduce((sum, a) => sum + a.points, 0);
}
