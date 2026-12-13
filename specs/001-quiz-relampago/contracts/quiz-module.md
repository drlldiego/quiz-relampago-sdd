# Contract: `js/quiz.js` (lógica pura)

Módulo ES sem acesso ao DOM, a `Date` ou a `Math.random` diretos. Todas as funções são puras:
recebem dados e devolvem novos objetos (não mutam os argumentos). Tipos em
[data-model.md](../data-model.md).

| Export | Assinatura | Comportamento |
|---|---|---|
| `ROUND_SIZE` | `8` | Perguntas por ronda |
| `QUESTION_SECONDS` | `15` | Duração de cada pergunta |
| `FEEDBACK_MS` | `3000` | Duração do feedback antes do avanço automático |
| `validateBank` | `(bank) → { ok, errors? }` | Regras de [questions-json.md](./questions-json.md) |
| `shuffle` | `(array, random = Math.random) → array` | Fisher–Yates sobre cópia |
| `createRound` | `(bank, { relaxed = false, random = Math.random }) → Round` | Sorteia 8 distintas, baralha opções, `phase: "question"`, `index: 0` |
| `secondsLeft` | `(deadline, now) → integer` | `clamp(ceil((deadline − now)/1000), 0, 15)` |
| `pointsFor` | `({ correct, secondsShown, relaxed }) → integer` | Regra de pontuação |
| `answer` | `(round, choice, secondsShown) → Round` | Só em `question`; regista resposta e passa a `feedback` |
| `timeout` | `(round) → Round` | Só em `question` e modo normal; regista `choice: null`, passa a `feedback` |
| `next` | `(round) → Round` | Só em `feedback`; avança índice ou passa a `finished` |
| `currentQuestion` | `(round) → RoundQuestion` | Pergunta do `index` atual |
| `correctCount` | `(round) → integer` | Nº de respostas certas |
| `totalScore` | `(round) → integer` | Soma dos pontos |

## Casos que os testes MUST cobrir

- `createRound` com `random` fixo: 8 perguntas distintas do banco; opções são permutação das
  originais; `answer` aponta para o mesmo texto correto.
- `secondsLeft`: 15 no início, 1 com 0,3 s restantes, 0 no deadline e depois.
- `pointsFor`: 250 (15 s), 110 (1 s), 0 (errada), 100 (sem pressa), 0 (sem pressa errada).
- `answer` em `feedback` e `timeout` em `feedback` não alteram a ronda.
- `timeout` com `relaxed: true` não altera a ronda.
- Ronda completa: 2 certas com 12 s e 4 s + 6 erradas → 360 pontos, 2 certas (spec, História 2).
- `next` na 8.ª pergunta → `finished`.
- `validateBank`: rejeita < 8 perguntas, 2 ou 5 opções, `answer` fora do intervalo, `id` repetido.
