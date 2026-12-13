# Data Model: Quiz Relâmpago

Todas as estruturas vivem em memória. Só o banco de perguntas existe em ficheiro
(`data/questions.json`, ver [contracts/questions-json.md](./contracts/questions-json.md)).

## Question (Pergunta) — banco

| Campo | Tipo | Regras |
|---|---|---|
| `id` | string | Único no banco (p. ex. `"q01"`); usado nos testes e para detetar repetidos |
| `text` | string | Não vazio, pt-PT |
| `options` | string[] | 3 ou 4 entradas, não vazias, sem duplicados |
| `answer` | integer | Índice da opção correta, `0 ≤ answer < options.length` |

**Banco**: array de `Question`; MUST ter ≥ 8 perguntas (código) e 40 no conteúdo entregue
(FR-001); `id` e `text` únicos.

## RoundQuestion — pergunta já sorteada para a ronda

Cópia de `Question` com `options` baralhadas e `answer` recalculado para a nova posição.

## AnswerRecord — resultado de uma pergunta

| Campo | Tipo | Regras |
|---|---|---|
| `choice` | integer \| null | Índice escolhido; `null` = tempo esgotado |
| `correct` | boolean | `choice === question.answer` |
| `secondsShown` | integer \| null | 1–15 no modo normal; `null` no modo sem pressa ou tempo esgotado |
| `points` | integer | Ver regra de pontuação |

## Round (Ronda)

| Campo | Tipo | Regras |
|---|---|---|
| `relaxed` | boolean | `true` = "Modo sem pressa" (FR-020) |
| `questions` | RoundQuestion[] | Exatamente 8, distintas, ordem sorteada (FR-013) |
| `index` | integer | Pergunta atual, 0–7 |
| `phase` | `"question"` \| `"feedback"` \| `"finished"` | Ver transições |
| `answers` | AnswerRecord[] | Um por pergunta já respondida/esgotada |
| `correctCount` | integer | Derivado: nº de `answers` com `correct` |
| `score` | integer | Derivado: soma de `points` |

### Regra de pontuação

- Modo normal, certa: `100 + 10 × secondsShown` (110–250). Errada ou tempo esgotado: 0 (FR-019).
- Modo sem pressa, certa: 100; errada: 0 (FR-020).
- Máximos: 2000 (normal), 800 (sem pressa).

### Segundos mostrados

`secondsShown = clamp(ceil((deadline − now) / 1000), 0, 15)`. Mostra 15 no início e 1 no último
segundo (FR-004). Tempo esgotado quando `now ≥ deadline`.

### Transições de estado

```text
createRound ──► question(index=0)
question ──answer(choice)──► feedback      (regista AnswerRecord)
question ──timeout()──────► feedback       (só modo normal; choice=null, points=0)
feedback ──next()─────────► question(index+1)   se index < 7
feedback ──next()─────────► finished            se index = 7
finished ──(Recomeçar)────► createRound(mesmo relaxed)
```

Qualquer outra chamada (p. ex. `answer` em `feedback`, `next` em `question`) devolve a ronda
inalterada.

## AppState (UI, em `js/app.js`)

| Campo | Tipo | Notas |
|---|---|---|
| `screen` | `"start"` \| `"question"` \| `"result"` | Ecrã ativo |
| `relaxed` | boolean | Valor da checkbox do ecrã inicial |
| `bank` | Question[] \| null | `null` até carregar |
| `loadError` | boolean | Falha ao carregar/validar o JSON |
| `round` | Round \| null | Ronda atual |
| `deadline` | number \| null | Epoch ms do fim da pergunta (modo normal) |
| `tickId` | id \| null | `setInterval` do temporizador |
| `advanceId` | id \| null | `setTimeout` dos 3 s de feedback |
| `warned` | boolean | Já anunciou "Faltam 5 segundos" nesta pergunta |
