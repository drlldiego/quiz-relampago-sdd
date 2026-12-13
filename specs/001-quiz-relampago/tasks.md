---

description: "Lista de tarefas do Quiz Relâmpago"
---

# Tasks: Quiz Relâmpago

**Input**: Design documents from `specs/001-quiz-relampago/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Incluídos. A constituição (Fluxo de Desenvolvimento) e `contracts/quiz-module.md`
exigem testes `node --test` para a lógica de domínio e para o banco de perguntas. Em cada fase,
escrever os testes primeiro e confirmar que falham antes de implementar.

**Organization**: Tarefas agrupadas por história de utilizador (spec.md), para implementar e
testar cada uma de forma independente.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode correr em paralelo (ficheiros diferentes, sem dependências pendentes)
- **[Story]**: história a que a tarefa pertence (US1, US2, US3)
- Caminhos relativos à raiz do repositório (estrutura em plan.md)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Estrutura do projeto e configuração de deploy

- [X] T001 Criar as pastas `css/`, `js/`, `data/` e `tests/` na raiz do repositório, conforme a secção Project Structure de `specs/001-quiz-relampago/plan.md`
- [X] T002 [P] Criar `netlify.toml` com `[build]` `publish = "."` e `command = ""`, sem redirects nem headers (research.md, R8)
- [X] T003 [P] Criar `index.html` (`lang="pt-PT"`, `<meta charset>`, viewport meta, `<title>Quiz Relâmpago</title>`, `<link>` para `./css/style.css`, `<script type="module" src="./js/app.js">`) com um `<main>` contendo três `<section>` vazias com ids `screen-start`, `screen-question`, `screen-result` (as duas últimas com `hidden`) e uma região `<div role="status" aria-live="polite" id="announcer" class="visually-hidden">`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Banco de perguntas, base da lógica pura, estilos base e arranque da app — necessários para todas as histórias

**⚠️ CRITICAL**: Nenhuma história pode começar antes de esta fase estar completa

- [X] T004 [P] Escrever `tests/questions.test.js` (node:test + node:assert/strict): ler `data/questions.json` com `fs`, fazer `JSON.parse` e verificar com `validateBank` de `js/quiz.js` que devolve `{ ok: true }` e que o banco tem exatamente 40 perguntas (FR-001)
- [X] T005 [P] Escrever em `tests/quiz.test.js` os testes de `validateBank` e `shuffle` listados em `specs/001-quiz-relampago/contracts/quiz-module.md` (rejeitar < 8 perguntas, 2 ou 5 opções, `answer` fora do intervalo, `id` repetido, `text` repetido; `shuffle` devolve permutação numa cópia e com `random` fixo é determinístico)
- [X] T006 Criar `js/quiz.js` com as constantes `ROUND_SIZE = 8`, `QUESTION_SECONDS = 15`, `FEEDBACK_MS = 3000`, a função `shuffle(array, random = Math.random)` (Fisher–Yates sobre cópia, research.md R3) e `validateBank(bank)` que aplica as regras de `contracts/questions-json.md` aos campos `data-model.md` `Question.id`, `Question.text`, `Question.options` e `Question.answer`, devolvendo `{ ok, errors }`; sem acesso a DOM, `Date` ou `Math.random` fora do parâmetro por omissão (faz passar T005)
- [X] T007 [P] Criar `data/questions.json` com 40 perguntas de cultura geral em português de Portugal (AO90), sem dependência de atualidade, seguindo o formato e as regras de conteúdo de `contracts/questions-json.md` (`data-model.md` `Question.id` "q01"…"q40", `Question.text`, `Question.options` com 3 ou 4 opções, `Question.answer`); variar a posição da resposta certa (faz passar T004)
- [X] T008 [P] Criar `css/style.css` base mobile-first: custom properties de cor com contraste AA (texto ≥ 4.5:1, UI ≥ 3:1), tipografia em `rem`, `box-sizing: border-box`, coluna única a partir de 320 px, cartão centrado com largura máx. ~40 rem a partir de 768 px, `.visually-hidden`, `:focus-visible` com contorno ≥ 3:1, botões com `min-height: 44px` e quebra de linha, `[hidden] { display: none !important; }` e bloco `@media (prefers-reduced-motion: reduce)` que desliga transições/animações (contracts/ui.md, Layout)
- [X] T009 Criar `js/app.js` com o objeto de estado único `state` com os campos de `data-model.md` `AppState.screen` (inicial `"start"`), `AppState.relaxed`, `AppState.bank`, `AppState.loadError`, `AppState.round`, `AppState.deadline`, `AppState.tickId`, `AppState.advanceId` e `AppState.warned`; helpers `el(tag, props, children)` (só `textContent`/`createElement`, nunca `innerHTML`), `announce(text)` (escreve em `#announcer`) e `showScreen(name)` (alterna `hidden` nas secções e move o foco para o título do ecrã com `tabindex="-1"`); `render()` que despacha para `renderStart()`, `renderQuestion()` e `renderResult()` (estas duas como stubs); e o arranque: `fetch('./data/questions.json')` → `validateBank` → guardar em `state.bank` ou marcar `state.loadError` (research.md R4, R6)
- [X] T010 Implementar `renderStart()` em `js/app.js` com os textos do ecrã inicial de `contracts/ui.md` (título `h1` "Quiz Relâmpago", regras, botão "Começar" desativado enquanto `AppState.bank` for `null`, mensagem de erro quando `AppState.loadError`), sem ainda a checkbox do modo sem pressa (adicionada em US3)

**Checkpoint**: `node --test tests/*.test.js` passa; servindo a pasta localmente, o ecrã inicial aparece e "Começar" fica ativo após carregar o banco

---

## Phase 3: User Story 1 - Jogar uma ronda completa contra o relógio (Priority: P1) 🎯 MVP

**Goal**: Começar uma ronda de 8 perguntas sorteadas, responder contra o temporizador de 15 s, ver feedback imediato com pontos e avançar (automático aos 3 s ou com "Seguinte")

**Independent Test**: Jogar uma ronda inteira com respostas certas, erradas e uma deixada a esgotar; confirmar progresso "X/8", temporizador, feedback, pontos ganhos e avanço (cenários 1–8 de `quickstart.md`)

### Tests for User Story 1 ⚠️

- [X] T011 [P] [US1] Acrescentar a `tests/quiz.test.js` os testes de `createRound`, `secondsLeft`, `pointsFor` (modo normal), `answer`, `timeout`, `next` e `currentQuestion` listados em `contracts/quiz-module.md`: 8 perguntas distintas com `random` fixo; opções permutadas com `answer` a apontar para o mesmo texto correto; `secondsLeft` 15/1/0; pontos 250 e 110 e 0; `answer` e `timeout` ignorados em `feedback`; `next` na 8.ª pergunta → `finished`

### Implementation for User Story 1

- [X] T012 [US1] Implementar em `js/quiz.js` `createRound(bank, { relaxed = false, random = Math.random })` que sorteia `ROUND_SIZE` perguntas com `shuffle`, baralha as opções de cada uma e recalcula o índice correto (`data-model.md` `Round.questions`, RoundQuestion), e inicializa `data-model.md` `Round.relaxed`, `Round.index` (0), `Round.phase` (`"question"`) e `Round.answers` (vazio); e `currentQuestion(round)`
- [X] T013 [US1] Implementar em `js/quiz.js` `secondsLeft(deadline, now)` (`data-model.md`, secção "Segundos mostrados") e `pointsFor({ correct, secondsShown, relaxed })` para o modo normal (`data-model.md`, "Regra de pontuação"; o ramo `relaxed` fica para T026)
- [X] T014 [US1] Implementar em `js/quiz.js` as transições puras `answer(round, choice, secondsShown)`, `timeout(round)` e `next(round)` conforme `data-model.md` "Transições de estado", criando registos com `data-model.md` `AnswerRecord.choice`, `AnswerRecord.correct`, `AnswerRecord.secondsShown` e `AnswerRecord.points`; chamadas fora da fase correta devolvem a ronda inalterada (research.md R2) — faz passar T011
- [X] T015 [US1] Ligar o botão "Começar" em `js/app.js`: `state.round = createRound(state.bank, { relaxed: state.relaxed })`, `state.screen = "question"`, `render()`
- [X] T016 [US1] Implementar `renderQuestion()` em `js/app.js` conforme `contracts/ui.md` (ecrã de pergunta): progresso "Pergunta X/8" com `<progress>` rotulado, temporizador com o valor numérico `aria-hidden="true"`, enunciado num `h2` com `tabindex="-1"` que recebe o foco, opções como `<button>` numa lista; os cliques chamam `onAnswer(i)`
- [X] T017 [US1] Implementar o temporizador em `js/app.js` (research.md R1): ao mostrar cada pergunta definir `AppState.deadline = Date.now() + QUESTION_SECONDS * 1000`, repor `AppState.warned`, e criar `AppState.tickId` com `setInterval` de 250 ms que atualiza só o texto do temporizador e a barra com `secondsLeft`, anuncia "Faltam 5 segundos." uma vez quando chega a 5 (FR-017) e chama `onTimeout()` quando chega a 0; limpar o intervalo ao entrar em feedback, ao recomeçar e ao terminar
- [X] T018 [US1] Implementar `onAnswer(i)` e `onTimeout()` em `js/app.js`: limpar `AppState.tickId`, aplicar `answer(round, i, secondsLeft(deadline, Date.now()))` ou `timeout(round)`, ignorar se a fase não mudou (duplo clique, corrida com o tempo), e mostrar o feedback: opções `disabled`, correta marcada com "✓" e escolhida errada com "✗" (FR-008), mensagem visível e anúncio em `#announcer` com os textos de `contracts/ui.md` ("Correto! +N pontos" / "Incorreto…" / "Tempo esgotado…")
- [X] T019 [US1] Implementar o avanço em `js/app.js`: com o feedback mostrar o botão "Seguinte" (ou "Ver resultado" na 8.ª) e dar-lhe o foco; criar `AppState.advanceId` com `setTimeout(advance, FEEDBACK_MS)`; `advance()` limpa `AppState.advanceId`, ignora chamadas fora de `feedback`, aplica `next(round)` e renderiza a pergunta seguinte ou muda `AppState.screen` para `"result"` quando `Round.phase` (`data-model.md`) é `"finished"` (FR-009, edge case "avança apenas uma pergunta")
- [X] T020 [P] [US1] Acrescentar a `css/style.css` os estilos do ecrã de pergunta: cabeçalho com progresso e temporizador, barra de progresso, lista de opções a toda a largura, estados correta/errada/desativada (cor + ícone), caixa de feedback e botão de avanço

**Checkpoint**: Ronda de 8 perguntas jogável de ponta a ponta no modo normal; testes de US1 passam

---

## Phase 4: User Story 2 - Ver a pontuação final e recomeçar (Priority: P2)

**Goal**: Ecrã final com pontos e "Acertaste C de 8", e "Recomeçar" que inicia nova ronda sorteada

**Independent Test**: Completar uma ronda com resultado conhecido, conferir pontos e acertos, carregar em "Recomeçar" (também várias vezes seguidas) e confirmar nova ronda em 1/8 (cenários 9–10 de `quickstart.md`)

### Tests for User Story 2 ⚠️

- [X] T021 [P] [US2] Acrescentar a `tests/quiz.test.js` os testes de `correctCount` e `totalScore`: ronda completa com 2 certas a 12 s e 4 s e 6 erradas → 360 pontos e 2 certas; ronda toda errada → 0 e 0; ronda toda certa a 15 s → 2000 e 8 (spec, História 2 e edge cases)

### Implementation for User Story 2

- [X] T022 [US2] Implementar em `js/quiz.js` `correctCount(round)` e `totalScore(round)` derivados de `Round.answers` (`data-model.md` `Round.correctCount` e `Round.score`) — faz passar T021
- [X] T023 [US2] Implementar `renderResult()` em `js/app.js` conforme `contracts/ui.md` (ecrã final): título "Resultado" com foco, "N pontos", "Acertaste C de 8" e o botão "Recomeçar"
- [X] T024 [US2] Implementar "Recomeçar" em `js/app.js`: limpar `AppState.tickId` e `AppState.advanceId`, criar nova ronda com `createRound(state.bank, { relaxed: state.round.relaxed })` (FR-012 mantém o modo) e mostrar a pergunta 1; desativar o botão ao primeiro clique para que cliques repetidos não criem rondas nem temporizadores duplicados (edge case)
- [X] T025 [P] [US2] Acrescentar a `css/style.css` os estilos do ecrã final (pontuação em destaque, acertos, botão)

**Checkpoint**: US1 + US2 dão o ciclo completo jogar → resultado → recomeçar

---

## Phase 5: User Story 3 - Jogar confortavelmente no telemóvel e com tecnologias de apoio (Priority: P3)

**Goal**: "Modo sem pressa" (FR-020) e verificação de responsividade e acessibilidade (FR-015–FR-017, princípios III e IV)

**Independent Test**: Jogar no modo sem pressa (sem temporizador, sem avanço automático, +100 por certa, ecrã final indica o modo); jogar a 320 px e só com teclado com leitor de ecrã (cenário 11 e secção 4 de `quickstart.md`)

### Tests for User Story 3 ⚠️

- [X] T026 [P] [US3] Acrescentar a `tests/quiz.test.js`: `pointsFor` com `relaxed: true` → 100 certa, 0 errada; `timeout` numa ronda com `Round.relaxed` (`data-model.md`) `true` não altera a ronda; ronda sem pressa toda certa → 800 pontos

### Implementation for User Story 3

- [X] T027 [US3] Completar em `js/quiz.js` o ramo do modo sem pressa: `pointsFor` com `relaxed` (`data-model.md` "Regra de pontuação"), `answer` grava `AnswerRecord.secondsShown` (`data-model.md`) como `null` quando `Round.relaxed`, e `timeout` não tem efeito quando `Round.relaxed` — faz passar T026
- [X] T028 [US3] Acrescentar a `renderStart()` em `js/app.js` a checkbox "Modo sem pressa (sem limite de tempo, 100 pontos por resposta certa)" com `<label>`, desmarcada, ligada a `AppState.relaxed` (`data-model.md`) (FR-002, contracts/ui.md)
- [X] T029 [US3] Adaptar `js/app.js` ao modo sem pressa quando `Round.relaxed` (`data-model.md`) é `true`: não criar o temporizador (T017) nem o elemento visível do temporizador, não anunciar "Faltam 5 segundos", não criar `AppState.advanceId` (só avança com "Seguinte"/"Ver resultado"); em `renderResult()` mostrar "Jogado em modo sem pressa" (FR-011, FR-020)
- [X] T030 [US3] Rever `index.html`, `js/app.js` e `css/style.css` contra `contracts/ui.md` (Teclado e foco) e a constituição (princípios III e IV): ordem de tabulação, foco movido a cada ecrã/pergunta, nenhuma informação só por cor, alvos ≥ 44 px, sem scroll horizontal de 320 a 1920 px, legível com zoom a 200%; corrigir o que falhar

**Checkpoint**: Todas as histórias funcionam de forma independente; modo sem pressa e acessibilidade verificados

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validação final e conformidade

- [X] T031 [P] Confirmar que `js/` não contém `innerHTML`, `outerHTML` nem `insertAdjacentHTML` e que `js/quiz.js` não acede a `document`, `window`, `Date` nem `Math.random` fora dos parâmetros por omissão (constituição, Restrições Técnicas)
- [X] T032 [P] Medir o peso de `index.html` + `css/style.css` + `js/*.js` e confirmar < 100 KB não comprimido (constituição); registar o valor no commit
- [X] T033 Correr `node --test tests/*.test.js` e todos os cenários de `specs/001-quiz-relampago/quickstart.md` (secções 1–4) servindo a pasta com um servidor estático local; incluir Lighthouse/axe sem violações críticas/graves e consola sem erros; corrigir falhas nos ficheiros respetivos

---

## Phase 7: Alteração pedida após a implementação (FR-021)

**Purpose**: Poder voltar ao ecrã inicial a partir do ecrã final para mudar de modo

- [X] T034 [US2] Acrescentar a `renderResult()` em `js/app.js` o botão secundário "Voltar ao início" (`contracts/ui.md`, ecrã final): limpa temporizadores, muda `AppState.screen` (`data-model.md`) para `"start"` e renderiza o ecrã inicial com o foco no título e a checkbox no valor de `AppState.relaxed`
- [X] T035 [P] [US2] Estilos em `css/style.css` para o botão secundário e para o grupo de ações do ecrã final
- [X] T036 [US2] Validar no browser: terminar ronda no modo normal → "Voltar ao início" → ativar "Modo sem pressa" → "Começar" → ronda sem temporizador (spec, História 2, cenário 5)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências
- **Foundational (Phase 2)**: depende do Setup; bloqueia todas as histórias
- **US1 (Phase 3)**: depende da Foundational
- **US2 (Phase 4)**: depende da Foundational; para teste ponta a ponta precisa de US1 (o ecrã final é alcançado depois de uma ronda). T021–T022 (lógica) podem ser feitas em paralelo com US1
- **US3 (Phase 5)**: depende da Foundational; T026–T027 (lógica) podem avançar em paralelo; T028–T029 dependem de T015–T019 (US1) e T023 (US2)
- **Polish (Phase 6)**: depende das histórias pretendidas estarem completas

### Within Each User Story

- Testes primeiro (devem falhar), depois `js/quiz.js`, depois `js/app.js`, depois CSS
- Tarefas no mesmo ficheiro (`js/quiz.js`, `js/app.js`) são sequenciais

### Parallel Opportunities

- Setup: T002 e T003
- Foundational: T004, T005, T007 e T008 em paralelo; T006 depois de T005; T009 → T010
- Entre histórias: os testes T011, T021 e T026 tocam no mesmo ficheiro (`tests/quiz.test.js`) — fazer em sequência ou em blocos `describe` separados
- CSS (T020, T025) em paralelo com o JS da mesma história

---

## Parallel Example: User Story 1

```text
# Em paralelo, depois da Phase 2:
Task: "T011 [US1] Testes de createRound/secondsLeft/pointsFor/answer/timeout/next em tests/quiz.test.js"
Task: "T020 [US1] Estilos do ecrã de pergunta em css/style.css"

# Depois, em sequência (mesmo ficheiro):
T012 → T013 → T014   (js/quiz.js)
T015 → T016 → T017 → T018 → T019   (js/app.js)
```

## Parallel Example: Foundational

```text
Task: "T004 tests/questions.test.js"
Task: "T005 testes de validateBank/shuffle em tests/quiz.test.js"
Task: "T007 data/questions.json com 40 perguntas"
Task: "T008 css/style.css base"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 + Phase 2
2. Phase 3 (US1)
3. **Parar e validar**: jogar uma ronda (cenários 1–8 de quickstart.md); `node --test` verde
4. Deploy opcional no Netlify para teste em telemóvel

### Incremental Delivery

1. Setup + Foundational → ecrã inicial carrega o banco
2. US1 → ronda jogável (MVP)
3. US2 → resultado e recomeçar (ciclo de jogo completo; mínimo para publicar)
4. US3 → modo sem pressa e acessibilidade verificada (exigido pela constituição antes de publicar)
5. Polish → verificação final e deploy

### Notes

- [P] = ficheiros diferentes, sem dependências pendentes
- Commit após cada tarefa ou grupo lógico, diretamente na `main`
- Não acrescentar funcionalidades fora da spec (pedido do plano)
