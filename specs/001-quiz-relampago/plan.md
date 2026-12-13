# Implementation Plan: Quiz Relâmpago

**Branch**: `main` (feature `001-quiz-relampago`) | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-quiz-relampago/spec.md`

## Summary

Quiz de cultura geral de página única: o jogador responde a 8 perguntas sorteadas de um banco de
40, com 15 s por pergunta, feedback imediato, avanço automático após 3 s, pontuação com bónus por
rapidez e um "Modo sem pressa" sem limites de tempo. Implementação em HTML, CSS e JavaScript
nativos (ES modules), sem build nem dependências, com a lógica de jogo num módulo puro testável
com `node --test` e a interface num módulo de DOM com um único objeto de estado e uma função de
renderização por ecrã. Deploy estático no Netlify a partir da raiz do repositório.

## Technical Context

**Language/Version**: HTML5, CSS3, JavaScript ES2020+ (ES modules nativos no browser)

**Primary Dependencies**: nenhuma (sem frameworks, bibliotecas, nem ferramentas de build)

**Storage**: ficheiro estático `data/questions.json` (banco de perguntas), carregado com `fetch`
no arranque; nenhuma persistência no cliente (FR-018 proíbe guardar resultados)

**Testing**: `node --test` (runner nativo do Node ≥ 22) para o módulo de lógica `js/quiz.js` e
para a validação de `data/questions.json`; verificação manual guiada por `quickstart.md`
(teclado, larguras, leitor de ecrã, Lighthouse/axe)

**Target Platform**: duas últimas versões estáveis de Chrome, Firefox, Safari e Edge, incluindo
Safari iOS e Chrome Android; servido como site estático (Netlify ou servidor estático local)

**Project Type**: aplicação web estática de página única (front-end apenas)

**Performance Goals**: feedback < 0,5 s após resposta/fim do tempo (SC-003); desvio do
temporizador ≤ 1 s (SC-005); pronta a jogar < 2 s em 4G (SC-008)

**Constraints**: sem build; HTML+CSS+JS da página inicial < 100 KB não comprimido; sem
`innerHTML` com dados; WCAG 2.2 AA; 320–1920 px sem scroll horizontal; caminhos relativos

**Scale/Scope**: 1 jogador, 3 ecrãs (inicial, pergunta, resultado), banco de 40 perguntas,
8 por ronda; ~4 ficheiros de código

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio / regra | Verificação | Estado |
|---|---|---|
| I. Simplicidade sem build | HTML/CSS/JS nativos, ES modules, zero dependências de runtime, sem build | ✅ |
| I. Menos ficheiros/abstrações | 2 módulos JS (`quiz.js` lógica pura, `app.js` DOM); 1 CSS; 1 JSON | ✅ |
| II. Estática / Netlify | Sem servidor nem funções; `netlify.toml` publica `.` sem comando de build | ✅ |
| II. Estado no cliente, dados estáticos | Perguntas em JSON estático; estado só em memória (spec proíbe persistência) | ✅ |
| II. Caminhos relativos | `./css/…`, `./js/…`, `./data/questions.json` | ✅ |
| III. Responsiva mobile-first | CSS base para 320 px, `min-width` media queries, viewport meta, alvos ≥ 44 px, `rem` | ✅ |
| IV. Acessível | HTML semântico, foco gerido por ecrã, `aria-live`, feedback com texto+ícone, contraste AA, `prefers-reduced-motion`, "Modo sem pressa" cumpre WCAG 2.2.1 | ✅ |
| Restrições: lógica sem DOM | `js/quiz.js` não toca no DOM nem em `Date`/`Math.random` diretamente (injetados) | ✅ |
| Restrições: < 100 KB | Estimativa ~25 KB (HTML 3 KB, CSS 8 KB, JS 12 KB) + JSON ~8 KB | ✅ |
| Restrições: sem `innerHTML` | Renderização com `textContent`/`createElement`/`replaceChildren` | ✅ |
| Fluxo: testes com `node --test` sem npm | Sem `package.json`; Node 22 deteta ES modules automaticamente (verificado com Node 22.23) | ✅ |

**Resultado pré-pesquisa**: PASS, sem violações.

**Reavaliação pós-design (Fase 1)**: PASS. O design manteve 2 módulos JS; o segundo módulo
(`quiz.js`) é exigido pela constituição (lógica testável sem DOM) e corresponde ao "módulo
adicional que se justifica" do pedido. Nenhuma entrada em Complexity Tracking.

### Divergência entre o pedido do plano e a spec (resolvida a favor da spec)

O pedido do plano indicava "8 a 10 perguntas". A spec clarificada (FR-001, sessão 2026-12-13)
exige **banco de 40 perguntas com 8 sorteadas por ronda**. O plano segue a spec, porque é a fonte
de verdade aprovada. O código é agnóstico ao tamanho do banco (aceita ≥ 8 perguntas); só o
conteúdo de `data/questions.json` muda. Voltar a 8–10 exige emendar FR-001 com `/speckit-clarify`
ou editando a spec.

Os restantes pontos do pedido já estão cobertos e foram alargados só onde a spec o exige: o
objeto de estado inclui também a ronda sorteada, a pontuação em pontos e o modo (FR-013, FR-019,
FR-020); o avanço automático de 3 s (FR-009) e o "Modo sem pressa" (FR-020) fazem parte da spec.

## Project Structure

### Documentation (this feature)

```text
specs/001-quiz-relampago/
├── plan.md              # Este ficheiro
├── research.md          # Fase 0
├── data-model.md        # Fase 1
├── quickstart.md        # Fase 1
├── contracts/
│   ├── questions-json.md   # Formato e validação de data/questions.json
│   ├── quiz-module.md      # API pública de js/quiz.js
│   └── ui.md               # Ecrãs, textos, foco e anúncios (contrato de UI)
└── tasks.md             # Fase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
index.html            # Estrutura dos 3 ecrãs (secções), região aria-live, carrega js/app.js
css/
└── style.css         # Mobile-first, custom properties, prefers-reduced-motion
js/
├── app.js            # Objeto de estado único, carregamento do JSON, temporizadores, render*()
└── quiz.js           # Lógica pura: validar banco, sortear ronda, pontuar, transições
data/
└── questions.json    # Banco de 40 perguntas (pt-PT)
tests/
├── quiz.test.js      # node --test: sorteio, pontuação, transições, segundos mostrados
└── questions.test.js # node --test: validação do banco real (40, 3–4 opções, índice válido)
netlify.toml          # publish = ".", sem comando de build
```

**Structure Decision**: projeto único estático na raiz, conforme o pedido. `js/quiz.js` separa a
lógica do DOM (constituição, Restrições Técnicas); tudo o resto vive em `js/app.js`. A pasta
`tests/` e a documentação (`specs/`, `.specify/`) ficam publicadas no Netlify por a pasta
publicada ser a raiz (ver research.md, R8): é aceite porque não contêm segredos e não afetam o
site.

## Complexity Tracking

Sem violações da constituição a justificar.
