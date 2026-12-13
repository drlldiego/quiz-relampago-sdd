# ⚡ Quiz Relâmpago

Quiz rápido de cultura geral, de página única, para jogar no browser do computador ou do
telemóvel. Responde a 8 perguntas contra o relógio e vê quantos pontos fazes.

Feito com HTML, CSS e JavaScript nativos: sem frameworks, sem dependências e sem passo de build.
Desenvolvido com [Spec Kit](https://github.com/github/spec-kit) (Spec-Driven Development).

## Como se joga

- Cada ronda tem **8 perguntas** sorteadas de um banco de **40**, com perguntas e opções
  baralhadas em cada ronda.
- Tens **15 segundos** por pergunta. Se o tempo acabar, conta como errada.
- Depois de responder vês logo se acertaste e qual era a resposta certa. O jogo avança sozinho
  ao fim de 3 segundos, ou carregas em **Seguinte**.
- No fim vês a pontuação e quantas acertaste, e podes **Recomeçar** (mesmo modo) ou **Voltar ao
  início** para mudar de modo.

### Pontuação

| Resultado | Pontos |
|---|---|
| Resposta certa | 100 + 10 por cada segundo que restava (110 a 250) |
| Errada ou tempo esgotado | 0 |
| Máximo por ronda | 2000 |

### Modo sem pressa

Opção no ecrã inicial para quem prefere jogar sem limites de tempo: não há temporizador nem
avanço automático, e cada resposta certa vale 100 pontos fixos (máximo 800). O ecrã final indica
que a ronda foi jogada neste modo.

## Acessibilidade e responsividade

- WCAG 2.2 nível AA: HTML semântico, jogável só com teclado, foco visível e gerido a cada ecrã.
- Resultados e aviso de tempo anunciados a leitores de ecrã; feedback nunca depende só da cor.
- Funciona de 320 px a 1920 px de largura, com alvos de toque de pelo menos 44 px.
- Respeita a preferência de movimento reduzido do sistema.

## Executar localmente

O `fetch` do banco de perguntas não funciona por `file://`, por isso é preciso um servidor
estático. Qualquer um serve, por exemplo:

```bash
python3 -m http.server 8000
```

Depois abre <http://localhost:8000>.

## Testes

A lógica do jogo (`js/quiz.js`) e o banco de perguntas são testados com o runner nativo do
Node.js (versão 22 ou superior), sem `npm install`:

```bash
node --test tests/*.test.js
```

Os cenários de validação manual (teclado, larguras de ecrã, leitor de ecrã, Lighthouse/axe) estão
em [`specs/001-quiz-relampago/quickstart.md`](specs/001-quiz-relampago/quickstart.md).

## Estrutura

```text
index.html            Estrutura dos 3 ecrãs (inicial, pergunta, resultado)
css/style.css         Estilos, mobile-first
js/app.js             Interface: estado, temporizador, renderização dos ecrãs
js/quiz.js            Lógica pura do jogo (sem DOM): sorteio, pontuação, transições
data/questions.json   Banco de 40 perguntas
tests/                Testes node:test
netlify.toml          Configuração de deploy
specs/                Especificação, plano, contratos e tarefas (Spec Kit)
```

## Editar as perguntas

As perguntas estão em `data/questions.json`:

```json
{
  "id": "q01",
  "text": "Qual é o rio mais longo da Península Ibérica?",
  "options": ["Douro", "Ebro", "Guadiana", "Tejo"],
  "answer": 3
}
```

- `id` e `text` únicos; 3 ou 4 `options`; `answer` é o índice (a partir de 0) da opção certa.
- A ordem das opções no ficheiro não importa: são baralhadas em cada ronda.
- O banco tem de ter pelo menos 8 perguntas. O teste `tests/questions.test.js` exige 40, que é o
  valor definido na especificação; se mudares o tamanho do banco, atualiza também o teste.
- Corre `node --test tests/*.test.js` depois de editar. Se o ficheiro for inválido, a aplicação
  mostra uma mensagem de erro em vez de começar.

Regras completas em
[`specs/001-quiz-relampago/contracts/questions-json.md`](specs/001-quiz-relampago/contracts/questions-json.md).

## Deploy no Netlify

1. No Netlify, **Add new site → Import an existing project** e escolhe este repositório.
2. Branch: `main`. O `netlify.toml` já define a pasta publicada (`.`) e nenhum comando de build.
3. Cada push para `main` publica automaticamente.

## Documentação do projeto

| Documento | Conteúdo |
|---|---|
| [Constituição](.specify/memory/constitution.md) | Princípios do projeto: simplicidade, estático, responsivo, acessível |
| [Especificação](specs/001-quiz-relampago/spec.md) | Requisitos, histórias de utilizador e clarificações |
| [Plano](specs/001-quiz-relampago/plan.md) | Decisões técnicas e verificação da constituição |
| [Tarefas](specs/001-quiz-relampago/tasks.md) | Lista de tarefas executadas |
