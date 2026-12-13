import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateBank } from '../js/quiz.js';

const bank = JSON.parse(
  readFileSync(new URL('../data/questions.json', import.meta.url), 'utf8')
);

test('o banco real passa a validação', () => {
  assert.deepEqual(validateBank(bank), { ok: true });
});

test('o banco real tem exatamente 40 perguntas (FR-001)', () => {
  assert.equal(bank.length, 40);
});
