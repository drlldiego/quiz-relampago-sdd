# Feature Specification: Quiz Relâmpago

**Feature Branch**: `main` (diretório da feature: `specs/001-quiz-relampago`)

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "Quiz Relâmpago: uma aplicação web de quiz rápido de escolha múltipla,
de página única, para um utilizador testar os seus conhecimentos de cultura geral de forma rápida e
divertida, a partir do browser do computador ou do telemóvel. O utilizador responde a uma série de
perguntas contra o relógio e, no fim, vê quantas acertou e pode voltar a jogar. Pelo menos 8
perguntas com 3 a 4 opções, uma de cada vez, 15 segundos por pergunta (tempo esgotado conta como
errada), indicador de progresso, feedback imediato, ecrã final com pontuação e botão 'Recomeçar',
interface atrativa e responsiva, toda em português de Portugal. Fora do âmbito: backend, contas,
rankings, persistência entre sessões, categorias/dificuldades, editor de perguntas. App estática
para Netlify."

## Clarifications

### Session 2026-12-13

- Q: Como devem ser calculados os pontos de cada resposta certa, tendo em conta a rapidez? → A:
  100 pontos por resposta certa + 10 pontos por cada segundo que o temporizador mostra no momento
  da resposta (máx. 250 por pergunta); errada ou tempo esgotado = 0 pontos.
- Q: As perguntas e as opções devem aparecer sempre pela mesma ordem, ou ser baralhadas em cada
  ronda? → A: Baralhar a ordem das perguntas e das opções dentro de cada pergunta, em cada ronda.
- Q: Cada ronda deve usar todas as perguntas do banco, ou o banco deve ser maior e cada ronda
  sortear só algumas? → A: Banco de 40 perguntas; cada ronda sorteia 8 perguntas diferentes.
- Q: Depois do feedback de cada resposta, a pergunta seguinte deve aparecer quando o jogador
  carregar num botão, ou automaticamente ao fim de alguns segundos? → A: Avanço automático 3 s
  depois do feedback, com botão "Seguinte" para avançar mais cedo.
- Q: Deve haver no ecrã inicial uma opção de acessibilidade para jogar com menos pressão de tempo
  e, se sim, o que deve desligar? → A: Opção "Modo sem pressa": desliga o temporizador de 15 s e o
  avanço automático; nesse modo cada resposta certa vale 100 pontos fixos, sem bónus de rapidez.
- Q: Depois de terminar uma ronda, como pode o utilizador mudar de modo sem recarregar a página?
  → A: O ecrã final tem também um botão "Voltar ao início" que mostra o ecrã inicial, onde se
  pode ativar ou desativar o "Modo sem pressa" antes de começar nova ronda.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Jogar uma ronda completa contra o relógio (Priority: P1)

O utilizador abre o Quiz Relâmpago, carrega em "Começar" e responde às perguntas uma a uma. Cada
pergunta mostra 3 ou 4 opções e um temporizador de 15 segundos em contagem decrescente. Ao escolher
uma opção, vê de imediato se acertou ou errou e qual era a resposta certa, e passa à pergunta
seguinte automaticamente ao fim de 3 segundos ou antes, se carregar em "Seguinte". Se o tempo acabar sem resposta, a pergunta conta como errada. Durante todo
o jogo vê em que pergunta está (p. ex. "3/8").

**Why this priority**: é o núcleo do produto; sem isto não existe quiz.

**Independent Test**: abrir a aplicação, jogar todas as perguntas (algumas certas, algumas erradas,
uma deixada a esgotar o tempo) e confirmar feedback, progresso e temporizador em cada uma.

**Acceptance Scenarios**:

1. **Given** o ecrã inicial, **When** o utilizador carrega em "Começar", **Then** vê a pergunta 1
   com as suas opções, o progresso "1/8" e o temporizador a começar em 15 segundos.
2. **Given** uma pergunta com tempo a decorrer, **When** o utilizador escolhe a opção correta,
   **Then** o temporizador para, as opções ficam bloqueadas e é mostrada a indicação "Correto"
   com os pontos ganhos nessa pergunta (p. ex. "+190 pontos").
3. **Given** uma pergunta com tempo a decorrer, **When** o utilizador escolhe uma opção errada,
   **Then** o temporizador para, as opções ficam bloqueadas, é mostrada a indicação "Incorreto" e a
   opção correta é destacada.
4. **Given** uma pergunta sem resposta, **When** o temporizador chega a 0, **Then** as opções ficam
   bloqueadas, é mostrada a indicação "Tempo esgotado", a opção correta é destacada e a pergunta
   conta como errada.
5. **Given** o feedback de uma pergunta que não é a última, **When** o utilizador carrega em
   "Seguinte", **Then** é mostrada a pergunta seguinte com o progresso atualizado e o temporizador
   reposto em 15 segundos.
6. **Given** o feedback de uma pergunta que não é a última, **When** passam 3 segundos sem o
   utilizador carregar em "Seguinte", **Then** a pergunta seguinte é mostrada automaticamente, tal
   como no cenário anterior.

---

### User Story 2 - Ver a pontuação final e recomeçar (Priority: P2)

Depois da última pergunta, o utilizador vê um ecrã final com a pontuação em pontos (que premeia
as respostas certas dadas mais depressa), quantas respostas acertou em relação ao total (p. ex.
"Acertaste 6 de 8"), um botão "Recomeçar" que inicia uma nova ronda do zero e um botão "Voltar
ao início" que regressa ao ecrã inicial para, por exemplo, mudar de modo.

**Why this priority**: fecha o ciclo de jogo e dá o incentivo para voltar a jogar; depende da P1.

**Independent Test**: completar uma ronda com um número conhecido de respostas certas, confirmar a
pontuação mostrada, carregar em "Recomeçar" e confirmar que a nova ronda começa na pergunta 1 com
pontuação 0.

**Acceptance Scenarios**:

1. **Given** o feedback da última pergunta, **When** o utilizador carrega em "Ver resultado" ou
   passam 3 segundos, **Then** é mostrado o ecrã final com a pontuação total em pontos, o número de respostas certas e
   o total de perguntas.
2. **Given** uma ronda com 5 certas, 2 erradas e 1 por tempo esgotado em 8, **When** o ecrã final
   aparece, **Then** mostra 5 de 8.
3. **Given** uma ronda em que o utilizador acerta 2 perguntas, com o temporizador a mostrar 12 e 4
   segundos no momento de cada resposta, e falha as restantes, **When** o ecrã final aparece,
   **Then** mostra 360 pontos (220 + 140).
4. **Given** o ecrã final, **When** o utilizador carrega em "Recomeçar", **Then** começa uma nova
   ronda na pergunta 1, com pontuação a 0, progresso "1/8", temporizador em 15 segundos e nova
   ordem aleatória de perguntas e opções.
5. **Given** o ecrã final de uma ronda no modo normal, **When** o utilizador carrega em "Voltar ao
   início", ativa "Modo sem pressa" e carrega em "Começar", **Then** começa uma nova ronda sem
   temporizador e com 100 pontos por resposta certa.

---

### User Story 3 - Jogar confortavelmente no telemóvel e com tecnologias de apoio (Priority: P3)

O utilizador joga no telemóvel ou no computador, com rato, toque ou apenas teclado, ou com leitor
de ecrã, e consegue completar a ronda sem dificuldades de leitura, toque ou navegação.

**Why this priority**: amplia quem consegue jogar e é exigido pela constituição; o jogo já tem valor
sem isto, mas não é aceitável publicá-lo sem cumprir estes requisitos.

**Independent Test**: jogar uma ronda completa num ecrã de 320px de largura, noutra a 1280px, e uma
ronda apenas com teclado e leitor de ecrã ativo.

**Acceptance Scenarios**:

1. **Given** um ecrã com 320px de largura, **When** o utilizador joga uma ronda, **Then** todo o
   conteúdo é visível e utilizável sem scroll horizontal e as opções são fáceis de tocar.
2. **Given** apenas o teclado, **When** o utilizador joga uma ronda completa e recomeça, **Then**
   consegue fazê-lo sem rato e o foco está sempre visível e no conteúdo novo de cada ecrã.
3. **Given** um leitor de ecrã ativo, **When** o utilizador responde ou o tempo acaba, **Then** o
   resultado ("Correto", "Incorreto" ou "Tempo esgotado") é anunciado.
4. **Given** o ecrã inicial, **When** o utilizador ativa "Modo sem pressa" e carrega em "Começar",
   **Then** as perguntas aparecem sem temporizador, o feedback fica visível até carregar em
   "Seguinte" e cada resposta certa vale 100 pontos.

---

### Edge Cases

- O utilizador clica/toca duas vezes ou em duas opções rapidamente: só a primeira escolha conta.
- O utilizador escolhe uma opção no mesmo instante em que o tempo acaba: prevalece o primeiro
  evento registado; nunca se contam as duas coisas.
- O utilizador muda de separador ou minimiza o browser: o temporizador continua a contar com base
  no tempo real decorrido (não pausa nem ganha tempo extra).
- O utilizador recarrega a página a meio da ronda: o jogo volta ao ecrã inicial; nada é guardado.
- O utilizador carrega em "Seguinte" no mesmo instante em que terminam os 3 segundos de feedback:
  avança apenas uma pergunta.
- O utilizador carrega em "Recomeçar" várias vezes seguidas: só uma nova ronda é iniciada, sem
  temporizadores duplicados.
- Pontuação 0 ou pontuação máxima: o ecrã final mostra corretamente "0 de 8" com 0 pontos e "8 de
  8" com 2000 pontos.
- Resposta certa no último segundo (temporizador a mostrar 1): vale 110 pontos; a resposta conta
  como dada a tempo, desde que o tempo ainda não tenha chegado a 0.
- Pergunta ou opção com texto longo: o texto quebra linha sem sair do ecrã nem sobrepor elementos.
- Rondas consecutivas podem repetir algumas perguntas (o sorteio é independente entre rondas);
  dentro da mesma ronda, nunca.
- Baralhar resulta, por acaso, na mesma ordem da ronda anterior: é aceitável; não se exige que
  cada ronda seja diferente da anterior, apenas que a ordem seja sorteada de novo.
- Utilizador com preferência por movimento reduzido: não há animações não essenciais.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST incluir um banco fixo de 40 perguntas de cultura geral, cada uma com
  3 ou 4 opções e exatamente uma opção correta, sem perguntas repetidas. Cada ronda tem 8
  perguntas.
- **FR-002**: O sistema MUST mostrar um ecrã inicial com o nome do quiz, uma breve explicação das
  regras (número de perguntas e 15 segundos por pergunta), a opção "Modo sem pressa" (desativada
  por omissão) e um botão "Começar"; o temporizador só arranca depois de o utilizador carregar em
  "Começar".
- **FR-003**: O sistema MUST mostrar uma única pergunta de cada vez, com o respetivo enunciado e
  opções.
- **FR-004**: No modo normal, o sistema MUST mostrar, para cada pergunta, um temporizador em contagem decrescente
  que começa em 15 segundos e é visível em segundos inteiros, arredondados para cima (mostra 15
  no início e 1 durante o último segundo).
- **FR-005**: No modo normal, quando o temporizador chega a 0 sem resposta, o sistema MUST registar a pergunta como
  errada, bloquear as opções e mostrar a indicação "Tempo esgotado" com a opção correta destacada.
- **FR-006**: O sistema MUST mostrar um indicador de progresso com a posição da pergunta atual e o
  total (formato "X/8"), podendo complementá-lo com uma barra de progresso.
- **FR-007**: Ao escolher uma opção, o sistema MUST parar o temporizador, bloquear as restantes
  opções e mostrar de imediato se a resposta está correta ou incorreta; quando correta, MUST
  mostrar os pontos ganhos; quando incorreta, MUST destacar também a opção correta.
- **FR-008**: A indicação de correto/incorreto/tempo esgotado MUST ser transmitida por texto e/ou
  ícone, além da cor.
- **FR-009**: No modo normal, após o feedback, o sistema MUST avançar automaticamente para a pergunta seguinte (ou
  para o ecrã final, após a última) 3 segundos depois de o feedback aparecer, e MUST disponibilizar
  durante esse período um botão "Seguinte" ("Ver resultado" na última pergunta) que avança de
  imediato. O tempo de feedback não afeta a pontuação.
- **FR-010**: Cada pergunta MUST aceitar uma única resposta; escolhas posteriores são ignoradas.
- **FR-011**: No fim da última pergunta, o sistema MUST mostrar um ecrã final com a pontuação
  total em pontos, o número de respostas certas e o total de perguntas (p. ex. "1240 pontos —
  acertaste 6 de 8"); quando a ronda foi jogada em "Modo sem pressa", o ecrã final MUST indicá-lo.
- **FR-012**: O ecrã final MUST ter um botão "Recomeçar" que inicia imediatamente uma nova ronda na
  pergunta 1, com pontuação e progresso a zero, mantendo o modo (normal ou sem pressa) da ronda
  anterior.
- **FR-013**: No início de cada ronda (incluindo após "Recomeçar"), o sistema MUST sortear
  aleatoriamente 8 perguntas diferentes do banco, por ordem aleatória, e baralhar a ordem das
  opções dentro de cada pergunta; o sorteio mantém-se até ao fim da ronda e nenhuma pergunta se
  repete dentro da mesma ronda.
- **FR-014**: Toda a interface (textos, botões, mensagens e anúncios para leitores de ecrã) MUST
  estar em português de Portugal.
- **FR-015**: A interface MUST ser utilizável em ecrãs de 320px a 1920px de largura sem scroll
  horizontal, com opções de resposta tocáveis com o dedo.
- **FR-016**: Todo o fluxo (começar, responder, avançar, recomeçar) MUST ser operável apenas com
  teclado, com foco visível, e o foco MUST passar para o conteúdo novo a cada mudança de ecrã.
- **FR-017**: O resultado de cada resposta e o fim do tempo MUST ser anunciados a leitores de ecrã;
  o tempo restante MUST ser anunciado pelo menos quando faltarem 5 segundos.
- **FR-018**: O sistema MUST NOT guardar progresso ou resultados entre sessões; recarregar a página
  volta ao ecrã inicial.
- **FR-019**: No modo normal, cada resposta certa MUST valer 100 pontos mais 10 pontos por cada segundo mostrado
  no temporizador no momento da resposta (entre 110 e 250 pontos); resposta errada ou tempo
  esgotado MUST valer 0 pontos. A pontuação total é a soma dos pontos de todas as perguntas.
- **FR-020**: O "Modo sem pressa" MUST poder ser ativado no ecrã inicial e, quando ativo, MUST:
  não mostrar nem aplicar o temporizador (nenhuma pergunta termina por tempo esgotado); não avançar
  automaticamente após o feedback (só com "Seguinte"/"Ver resultado"); atribuir 100 pontos fixos
  por resposta certa e 0 por errada (máximo 800 pontos). Todas as restantes regras mantêm-se.
- **FR-021**: O ecrã final MUST ter também um botão "Voltar ao início" que mostra o ecrã inicial,
  com a opção "Modo sem pressa" no estado usado na ronda terminada e alterável antes de "Começar".

### Key Entities

- **Banco de perguntas**: as 40 perguntas disponíveis, das quais cada ronda sorteia 8.
- **Pergunta**: enunciado, lista ordenada de 3 ou 4 opções e indicação de qual é a opção correta.
- **Ronda**: as 8 perguntas sorteadas do banco e jogadas de uma vez, pela ordem sorteada
  (perguntas e opções), num modo (normal ou sem pressa); guarda a pergunta atual, a resposta dada a cada pergunta (opção escolhida ou tempo esgotado, segundos mostrados no temporizador e
  pontos obtidos), o número de respostas certas e a pontuação total em pontos.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um utilizador novo começa a jogar em menos de 10 segundos após abrir a aplicação, sem
  instruções externas.
- **SC-002**: No modo normal, uma ronda de 8 perguntas pode ser completada em menos de 3 minutos (máximo teórico
  de 2 minutos de temporizador mais 24 segundos de feedback).
- **SC-003**: Em 100% das perguntas, o feedback aparece em menos de 0,5 segundos após a escolha ou
  o fim do tempo.
- **SC-004**: O número de respostas certas e a pontuação em pontos do ecrã final correspondem aos
  valores calculados pela regra de pontuação em 100% das rondas de teste, incluindo casos com 0,
  todas certas, respostas no último segundo e tempos esgotados.
- **SC-005**: O temporizador nunca se desvia mais de 1 segundo do tempo real numa pergunta.
- **SC-006**: Uma ronda completa é jogável sem scroll horizontal a 320px, 768px e 1280px de largura,
  e apenas com teclado.
- **SC-007**: A aplicação não apresenta violações críticas ou graves numa verificação automática de
  acessibilidade.
- **SC-008**: A aplicação abre e fica pronta a jogar em menos de 2 segundos numa ligação móvel
  típica (4G).

## Assumptions

- Há um único jogador por sessão; não existe modo multijogador nem identificação do utilizador.
- O banco de perguntas é fixo e editado diretamente nos ficheiros do projeto; tem 40 perguntas,
  todas em português de Portugal, sobre cultura geral sem dependência de atualidade.
- A ordem das perguntas e das opções é sorteada em cada ronda (FR-013), para que recomeçar não
  permita decorar a posição das respostas certas.
- No modo normal há dois limites de tempo: 15 segundos por pergunta (FR-004) e avanço automático
  ao fim de 3 segundos de feedback, com botão "Seguinte" para avançar mais cedo (FR-009), para
  manter o ritmo "relâmpago". O "Modo sem pressa" (FR-020) desliga ambos, cumprindo o critério
  WCAG 2.2.1 (o utilizador pode desativar os limites de tempo) e o princípio IV da constituição.
- O "Modo sem pressa" só se escolhe no ecrã inicial; para mudar de modo depois de uma ronda, o
  utilizador usa "Voltar ao início" no ecrã final (FR-021). As pontuações dos dois modos não são
  comparáveis e o ecrã final indica o modo.
- No modo normal a pontuação premeia a rapidez (FR-019); não há penalização por respostas erradas.
- A aplicação não precisa de funcionar offline nem de ser instalável.
- Fora do âmbito: backend, contas ou login, rankings, guardar resultados entre sessões, várias
  categorias ou níveis de dificuldade, editor de perguntas.
