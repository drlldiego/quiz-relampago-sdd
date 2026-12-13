# Quickstart: validar o Quiz Relâmpago

## Pré-requisitos

- Node.js ≥ 22 (só para testes e servidor local; não é requisito de deploy).
- Um browser recente; leitor de ecrã opcional (NVDA, VoiceOver ou TalkBack).

## 1. Testes automáticos

```bash
node --test tests/*.test.js
```

Esperado: todos os testes passam — lógica de `js/quiz.js`
([contrato](./contracts/quiz-module.md)) e validação do banco real
([contrato](./contracts/questions-json.md)).

## 2. Servir localmente (sem build)

```bash
npx --yes serve .
```

Ou `python3 -m http.server 8000`. Abrir o URL indicado. Abrir `index.html` por `file://` não
funciona (o `fetch` do JSON é bloqueado).

## 3. Cenários manuais

| # | Cenário | Resultado esperado |
|---|---|---|
| 1 | Carregar em "Começar" | Pergunta 1/8, temporizador em 15, foco no enunciado |
| 2 | Responder certo com o temporizador em 12 | "✓ Correto! +220 pontos"; opções bloqueadas |
| 3 | Responder errado | "✗ Incorreto…", correta destacada com "✓" |
| 4 | Não responder | Aos 5 s anuncia "Faltam 5 segundos"; aos 0 "Tempo esgotado…" |
| 5 | Esperar no feedback | Avança sozinho ao fim de 3 s |
| 6 | Carregar em "Seguinte" logo após responder | Avança uma única pergunta |
| 7 | Duplo clique numa opção / em duas opções | Só a primeira conta |
| 8 | Mudar de separador 20 s a meio de uma pergunta | Ao voltar: "Tempo esgotado" |
| 9 | Completar a ronda | Ecrã final com pontos e "Acertaste C de 8" coerentes |
| 10 | "Recomeçar" (várias vezes rápido) | Uma nova ronda, 1/8, outra ordem/perguntas |
| 11 | Recarregar, marcar "Modo sem pressa" e jogar | Sem temporizador, sem avanço automático, +100 por certa, ecrã final indica o modo |
| 12 | Recarregar a meio | Volta ao ecrã inicial |

## 4. Responsividade e acessibilidade

- DevTools a 320, 768 e 1280 px: sem scroll horizontal; opções tocáveis (≥ 44 px).
- Jogar uma ronda só com teclado (Tab, Enter/Espaço): foco sempre visível.
- Zoom a 200%: legível, sem sobreposições.
- Ativar "reduzir movimento" no sistema: sem animações.
- Lighthouse (Acessibilidade) ou axe: sem violações críticas/graves; consola sem erros.

## 5. Deploy

Ligar o repositório ao Netlify (branch `main`). O `netlify.toml` define `publish = "."` e nenhum
comando de build; o site fica disponível após o deploy, sem passos adicionais.
