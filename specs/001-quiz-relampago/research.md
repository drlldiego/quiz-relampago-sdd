# Research: Quiz Relâmpago

Fase 0 do plano. Não havia `NEEDS CLARIFICATION` no Technical Context; este documento regista as
decisões técnicas e as alternativas consideradas.

## R1. Temporizador preciso e resistente a separadores em segundo plano

- **Decision**: guardar um `deadline` (`Date.now() + 15000`) ao mostrar a pergunta e atualizar o
  ecrã com `setInterval` a cada 250 ms; os segundos mostrados são
  `Math.ceil((deadline - now) / 1000)` limitados a [0, 15]; o tempo esgota quando `now >= deadline`.
  A pontuação usa os segundos mostrados no momento da resposta (FR-019).
- **Rationale**: decrementar um contador a cada 1000 ms acumula atraso e os browsers abrandam
  timers em separadores ocultos (até 1 chamada/min); com `deadline` o tempo real manda (SC-005,
  edge case "mudar de separador") e ao voltar o primeiro tick deteta o tempo esgotado.
- **Alternatives considered**: `setTimeout` encadeado de 1 s (deriva); `requestAnimationFrame`
  (pára em segundo plano e consome mais CPU sem benefício visível).

## R2. Corrida entre resposta, fim do tempo e avanço automático

- **Decision**: a ronda tem uma fase explícita (`question` → `feedback`); `answer()` e `timeout()`
  só têm efeito na fase `question`; ao entrar em `feedback`, `app.js` limpa o intervalo do
  temporizador antes de renderizar. O avanço (automático aos 3 s ou pelo botão) passa por uma
  única função `advance()` que limpa o `setTimeout` de 3 s e ignora chamadas fora de `feedback`.
- **Rationale**: cumpre "só a primeira escolha conta", "nunca se contam as duas coisas" e
  "avança apenas uma pergunta" (edge cases) sem flags espalhadas.
- **Alternatives considered**: desativar botões apenas visualmente (não protege contra eventos
  já em fila nem contra o timer).

## R3. Sorteio e baralhar

- **Decision**: Fisher–Yates sobre uma cópia do banco, cortar as primeiras 8; baralhar as opções
  de cada pergunta com Fisher–Yates e recalcular o índice da opção correta. A função de
  aleatoriedade é injetada (`random = Math.random` por omissão) para testes determinísticos.
- **Rationale**: distribuição uniforme, O(n), ~10 linhas; injeção permite testar sem mocks globais.
- **Alternatives considered**: `array.sort(() => Math.random() - 0.5)` (enviesado e dependente do
  motor).

## R4. Carregamento do banco

- **Decision**: `fetch('./data/questions.json')` no arranque; validar com `validateBank()` de
  `quiz.js`; o botão "Começar" só fica ativo depois de carregado. Em falha (rede ou JSON inválido)
  mostrar no ecrã inicial "Não foi possível carregar as perguntas. Recarrega a página para tentar
  de novo." e manter "Começar" desativado.
- **Rationale**: o pedido fixa JSON + fetch; a mensagem de erro é o mínimo para não deixar o
  utilizador num ecrã inerte (não é funcionalidade nova, é estado de erro).
- **Alternatives considered**: perguntas num módulo JS (`questions.js`) — funcionaria também em
  `file://`, mas o pedido escolheu JSON; a constituição exige já servidor estático local para
  testar, por isso `file://` não é requisito.

## R5. Acessibilidade: foco e anúncios

- **Decision**:
  - Cada ecrã é uma `<section>` com `hidden` quando inativa; ao mudar de ecrã, o foco vai para o
    título do ecrã (`h1`/`h2` com `tabindex="-1"`). Na pergunta, o título é o enunciado.
  - Uma região `role="status"` (`aria-live="polite"`) recebe: "Correto, +N pontos", "Incorreto. A
    resposta certa é: X", "Tempo esgotado. A resposta certa é: X", e "Faltam 5 segundos".
  - O temporizador visível tem `aria-hidden="true"` no valor que muda a cada segundo (evita
    anúncios a cada tick); o aviso dos 5 s vai pela região `status` (FR-017).
  - Opções como `<button>` dentro de uma lista; após responder ficam `disabled` e a correta/errada
    recebem classe + ícone/texto ("✓ Correta", "✗ A tua resposta") além da cor (FR-008).
  - "Modo sem pressa" é um `<input type="checkbox">` com `<label>`.
  - `@media (prefers-reduced-motion: reduce)` desliga transições e a animação da barra.
- **Rationale**: elementos nativos dão teclado e semântica sem ARIA extra (princípio IV).
- **Alternatives considered**: `aria-live="assertive"` (interrompe o leitor; reservado a nada
  neste projeto); mover o foco para a região de feedback (perde-se o contexto da pergunta).

## R6. Estado e renderização

- **Decision**: em `app.js`, um único objeto `state = { screen, relaxed, bank, round, deadline,
  tickId, advanceId, loadError }`; `round` é o objeto puro de `quiz.js` (ver data-model.md).
  Funções `renderStart()`, `renderQuestion()`, `renderResult()` e uma `render()` que escolhe pelo
  `state.screen`. Atualizações de tick só alteram o texto do temporizador e a barra (não
  re-renderizam o ecrã inteiro, para não perder o foco).
- **Rationale**: segue o pedido (estado único + render por ecrã) mantendo a lógica testável fora
  do DOM.
- **Alternatives considered**: re-render total a cada tick (perde foco e é desnecessário);
  "store" com subscrições (abstração a mais para 3 ecrãs).

## R7. Testes sem npm

- **Decision**: `node --test tests/*.test.js` com `node:test` e `node:assert/strict`; sem `package.json`.
  Verificado com Node 22.23: ficheiros `.js` com `import`/`export` são detetados como ES modules
  sem `"type": "module"`.
- **Rationale**: constituição — testes sem dependências e sem tornar o Node requisito de deploy.
  Sem `package.json`, o Netlify também não tenta instalar dependências.
- **Alternatives considered**: `package.json` com `"type": "module"` (desnecessário em Node ≥ 22
  e faria o Netlify correr `npm install`); testes no browser (sem automação).

## R8. Netlify

- **Decision**: `netlify.toml` com `[build] publish = "."` e `command = ""`. Sem redirects (página
  única sem rotas).
- **Rationale**: o pedido fixa raiz do repositório e sem build.
- **Consequência aceite**: `specs/`, `.specify/`, `.claude/` e `tests/` ficam acessíveis por URL
  direto. Não contêm segredos. Alternativa se incomodar no futuro: mover o site para `site/` e
  `publish = "site"` (rejeitada agora por contrariar o pedido).
- **Alternatives considered**: headers de segurança (CSP) no `netlify.toml` — úteis mas fora do
  pedido; ficam como sugestão, não incluídos.

## R9. Tamanho do banco (divergência com o pedido)

- **Decision**: 40 perguntas, conforme FR-001 clarificado; o código aceita qualquer banco ≥ 8.
- **Rationale**: a spec aprovada prevalece sobre o texto do pedido do plano ("8 a 10").
- **Alternatives considered**: 10 perguntas — exige emendar a spec primeiro.
