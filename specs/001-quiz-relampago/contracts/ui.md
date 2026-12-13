# Contract: Interface (ecrãs, textos, foco, anúncios)

Todos os textos em português de Portugal. "N" = pontos; "X" = texto da opção correta.

## Ecrã inicial (`screen: "start"`)

| Elemento | Conteúdo / comportamento |
|---|---|
| Título (`h1`, recebe foco) | "Quiz Relâmpago" |
| Regras | "8 perguntas de cultura geral. Tens 15 segundos para cada uma — quanto mais depressa acertares, mais pontos ganhas." |
| Checkbox | "Modo sem pressa (sem limite de tempo, 100 pontos por resposta certa)" — desmarcada |
| Botão | "Começar" — desativado até o banco carregar |
| Erro de carregamento | "Não foi possível carregar as perguntas. Recarrega a página para tentar de novo." |

## Ecrã de pergunta (`screen: "question"`)

Todos os ecrãs de pergunta e o ecrã final começam com um `h1` discreto "Quiz Relâmpago" (um `h1`
por página visível); o foco continua a ir para o `h2` indicado.

| Elemento | Conteúdo / comportamento |
|---|---|
| Progresso | "Pergunta X/8" + barra de progresso (`<progress>` com rótulo) |
| Temporizador | Número de segundos (15…1, 0 no fim); ausente no modo sem pressa |
| Enunciado (`h2`, recebe foco) | Texto da pergunta |
| Opções | 3–4 `<button>`; após resposta ficam `disabled` |
| Feedback visível | "✓ Correto! +N pontos" · "✗ Incorreto. A resposta certa é: X" · "⏱ Tempo esgotado. A resposta certa é: X" (modo sem pressa: "✓ Correto! +100 pontos") |
| Marcação das opções | Correta: "✓" + estilo; escolhida errada: "✗" + estilo (nunca só cor) |
| Botão de avanço | "Seguinte" (perguntas 1–7) ou "Ver resultado" (8.ª); aparece com o feedback e recebe foco |
| Avanço automático | Modo normal: 3 s após o feedback; modo sem pressa: nunca |

## Ecrã final (`screen: "result"`)

| Elemento | Conteúdo / comportamento |
|---|---|
| Título (`h2`, recebe foco) | "Resultado" |
| Pontuação | "N pontos" |
| Acertos | "Acertaste C de 8" |
| Indicação de modo | "Jogado em modo sem pressa" (só nesse modo) |
| Botão principal | "Recomeçar" — nova ronda imediata, mesmo modo |
| Botão secundário | "Voltar ao início" — mostra o ecrã inicial (foco no título), com "Modo sem pressa" no estado da ronda terminada (FR-021) |

## Anúncios (região `role="status"`)

| Momento | Texto |
|---|---|
| Resposta certa | "Correto! Mais N pontos." |
| Resposta errada | "Incorreto. A resposta certa é: X." |
| Tempo esgotado | "Tempo esgotado. A resposta certa é: X." |
| Faltam 5 s (modo normal) | "Faltam 5 segundos." |

## Teclado e foco

- Ordem de tabulação: progresso não focável → opções → botão de avanço.
- Mudança de ecrã/pergunta: foco no título/enunciado do novo conteúdo.
- Foco visível (`:focus-visible`) com contraste ≥ 3:1.

## Layout

- Base 320 px, coluna única; ≥ 768 px: cartão centrado, largura máx. ~40 rem.
- Botões de opção a toda a largura, altura mínima 44 px, texto com quebra de linha.
