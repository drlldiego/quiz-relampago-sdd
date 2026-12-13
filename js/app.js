// Interface do Quiz Relâmpago: estado único, temporizadores e renderização por ecrã.
// Toda a lógica de jogo vive em ./quiz.js (sem DOM).

import {
  ROUND_SIZE,
  QUESTION_SECONDS,
  FEEDBACK_MS,
  validateBank,
  createRound,
  currentQuestion,
  secondsLeft,
  answer,
  timeout,
  next,
  correctCount,
  totalScore,
} from './quiz.js';

const WARN_AT = 5;

const state = {
  screen: 'start', // 'start' | 'question' | 'result'
  relaxed: false, // checkbox "Modo sem pressa" do ecrã inicial
  bank: null,
  loadError: false,
  round: null,
  deadline: null,
  tickId: null,
  advanceId: null,
  warned: false,
};

const screens = {
  start: document.getElementById('screen-start'),
  question: document.getElementById('screen-question'),
  result: document.getElementById('screen-result'),
};
const announcer = document.getElementById('announcer');

// Referências do ecrã atual (só as necessárias para atualizações parciais).
let ui = {};

// ---------------------------------------------------------------- helpers

/** Cria um elemento sem nunca usar innerHTML. */
function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === false || value == null) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  node.append(...[].concat(children).filter((c) => c != null && c !== false));
  return node;
}

/** Anuncia texto a leitores de ecrã (limpa primeiro para repetir mensagens iguais). */
function announce(text) {
  announcer.textContent = '';
  requestAnimationFrame(() => {
    announcer.textContent = text;
  });
}

function showScreen(name, focusTarget) {
  for (const [key, section] of Object.entries(screens)) section.hidden = key !== name;
  if (focusTarget) focusTarget.focus();
}

function clearTimers() {
  clearInterval(state.tickId);
  clearTimeout(state.advanceId);
  state.tickId = null;
  state.advanceId = null;
}

const pts = (n) => `${n} pontos`;

// ---------------------------------------------------------------- render

function render({ focus = true } = {}) {
  if (state.screen === 'start') renderStart({ focus });
  else if (state.screen === 'question') renderQuestion();
  else renderResult();
}

function renderStart({ focus }) {
  const title = el('h1', { id: 'start-title', tabindex: '-1', text: 'Quiz Relâmpago' });

  const checkbox = el('input', {
    type: 'checkbox',
    id: 'relaxed',
    checked: state.relaxed,
    onchange: (e) => {
      state.relaxed = e.target.checked;
    },
  });

  const start = el('button', {
    type: 'button',
    class: 'btn',
    text: 'Começar',
    disabled: !state.bank,
    onclick: startRound,
  });

  const error = el('p', {
    class: 'error',
    role: 'alert',
    hidden: !state.loadError,
    text: 'Não foi possível carregar as perguntas. Recarrega a página para tentar de novo.',
  });

  screens.start.replaceChildren(
    title,
    el('p', {
      class: 'rules',
      text:
        `${ROUND_SIZE} perguntas de cultura geral. Tens ${QUESTION_SECONDS} segundos para cada ` +
        'uma — quanto mais depressa acertares, mais pontos ganhas.',
    }),
    el('label', { class: 'relaxed', for: 'relaxed' }, [
      checkbox,
      el('span', { text: 'Modo sem pressa (sem limite de tempo, 100 pontos por resposta certa)' }),
    ]),
    error,
    start,
  );

  ui = { start, error };
  showScreen('start', focus ? title : null);
}

function updateStartAvailability() {
  if (state.screen !== 'start') return;
  ui.start.disabled = !state.bank;
  ui.error.hidden = !state.loadError;
}

function renderQuestion() {
  const round = state.round;
  const q = currentQuestion(round);
  const number = round.index + 1;
  const total = round.questions.length;

  const title = el('h2', { id: 'question-title', tabindex: '-1', text: q.text });

  const timerValue = el('span', { text: String(QUESTION_SECONDS) });
  const timer = round.relaxed
    ? null
    : el('p', { class: 'timer', 'aria-hidden': 'true' }, ['⏱ ', timerValue, ' s']);
  const timerFill = el('span');
  const timerBar = round.relaxed
    ? null
    : el('div', { class: 'timer-bar', 'aria-hidden': 'true' }, [timerFill]);

  const optionButtons = q.options.map((text, i) =>
    el('button', {
      type: 'button',
      class: 'option',
      // O 2.º clique de um duplo clique em "Começar"/"Seguinte"/"Recomeçar" cairia
      // numa opção da pergunta nova; só contam cliques simples (ou teclado, detail 0).
      onclick: (e) => {
        if (e.detail <= 1) onAnswer(i);
      },
    }, [
      el('span', { class: 'option-text', text }),
    ]),
  );

  const feedback = el('p', { class: 'feedback', hidden: true });
  const advanceBtn = el('button', {
    type: 'button',
    class: 'btn',
    hidden: true,
    text: number === total ? 'Ver resultado' : 'Seguinte',
    onclick: advance,
  });

  screens.question.replaceChildren(
    el('h1', { class: 'brand', text: 'Quiz Relâmpago' }),
    el('div', { class: 'q-header' }, [
      el('p', { class: 'q-progress-label', text: `Pergunta ${number}/${total}` }),
      timer,
    ]),
    el('progress', { max: total, value: number, 'aria-label': `Pergunta ${number} de ${total}` }),
    timerBar,
    title,
    el('ol', { class: 'options' }, optionButtons.map((b) => el('li', {}, [b]))),
    feedback,
    advanceBtn,
  );

  ui = { timer, timerValue, timerBar, timerFill, optionButtons, feedback, advanceBtn };
  showScreen('question', title);
  if (!round.relaxed) startTimer();
}

function renderResult() {
  const round = state.round;
  const title = el('h2', { id: 'result-title', tabindex: '-1', text: 'Resultado' });
  const restart = el('button', { type: 'button', class: 'btn', text: 'Recomeçar', onclick: restartRound });
  const home = el('button', {
    type: 'button',
    class: 'btn btn-secondary',
    text: 'Voltar ao início',
    onclick: goHome,
  });

  screens.result.replaceChildren(
    el('h1', { class: 'brand', text: 'Quiz Relâmpago' }),
    el('div', { class: 'result' }, [
      title,
      el('p', { class: 'score', text: pts(totalScore(round)) }),
      el('p', {
        class: 'hits',
        text: `Acertaste ${correctCount(round)} de ${round.questions.length}`,
      }),
      round.relaxed ? el('p', { class: 'mode-note', text: 'Jogado em modo sem pressa' }) : null,
      el('div', { class: 'actions' }, [restart, home]),
    ]),
  );

  ui = { restart, home };
  showScreen('result', title);
}

// ---------------------------------------------------------------- temporizador

function startTimer() {
  state.deadline = Date.now() + QUESTION_SECONDS * 1000;
  state.warned = false;
  tick();
  state.tickId = setInterval(tick, 250);
}

function tick() {
  if (state.round.phase !== 'question') return;
  const now = Date.now();
  const s = secondsLeft(state.deadline, now);
  const fraction = Math.max(0, state.deadline - now) / (QUESTION_SECONDS * 1000);

  ui.timerValue.textContent = String(s);
  ui.timerFill.style.transform = `scaleX(${fraction})`;
  const urgent = s <= WARN_AT;
  ui.timer.classList.toggle('is-urgent', urgent);
  ui.timerBar.classList.toggle('is-urgent', urgent);

  if (s === 0) {
    onTimeout();
    return;
  }
  if (urgent && !state.warned) {
    state.warned = true;
    announce(s === 1 ? 'Falta 1 segundo.' : `Faltam ${s} segundos.`);
  }
}

// ---------------------------------------------------------------- ações

function startRound() {
  if (!state.bank) return;
  clearTimers();
  state.round = createRound(state.bank, { relaxed: state.relaxed });
  state.screen = 'question';
  render();
}

function restartRound(event) {
  event.currentTarget.disabled = true; // cliques repetidos não criam rondas duplicadas
  clearTimers();
  state.round = createRound(state.bank, { relaxed: state.round.relaxed });
  state.screen = 'question';
  render();
}

function goHome() {
  clearTimers();
  // A checkbox do ecrã inicial reflete o modo da ronda terminada (FR-021).
  state.relaxed = state.round.relaxed;
  state.round = null;
  state.screen = 'start';
  render();
}

function onAnswer(choice) {
  const round = state.round;
  if (round.phase !== 'question') return;

  let shown = null;
  if (!round.relaxed) {
    shown = secondsLeft(state.deadline, Date.now());
    if (shown === 0) {
      onTimeout(); // o tempo acabou antes do clique: prevalece o tempo esgotado
      return;
    }
  }

  const updated = answer(round, choice, shown);
  if (updated === round) return;
  state.round = updated;
  showFeedback();
}

function onTimeout() {
  const updated = timeout(state.round);
  if (updated === state.round) return;
  state.round = updated;
  showFeedback();
}

function showFeedback() {
  clearInterval(state.tickId);
  state.tickId = null;

  const round = state.round;
  const q = currentQuestion(round);
  const result = round.answers[round.answers.length - 1];
  const correctOption = q.options[q.answer];

  ui.optionButtons.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.answer) {
      btn.classList.add('is-correct');
      btn.append(el('span', { class: 'badge', text: '✓ Resposta certa' }));
    } else if (i === result.choice) {
      btn.classList.add('is-wrong');
      btn.append(el('span', { class: 'badge', text: '✗ A tua resposta' }));
    }
  });

  let visible;
  let spoken;
  if (result.correct) {
    visible = `✓ Correto! +${pts(result.points)}`;
    spoken = `Correto! Mais ${pts(result.points)}.`;
  } else if (result.choice === null) {
    visible = `⏱ Tempo esgotado. A resposta certa é: ${correctOption}`;
    spoken = `Tempo esgotado. A resposta certa é: ${correctOption}.`;
  } else {
    visible = `✗ Incorreto. A resposta certa é: ${correctOption}`;
    spoken = `Incorreto. A resposta certa é: ${correctOption}.`;
  }

  ui.feedback.textContent = visible;
  ui.feedback.className = `feedback ${result.correct ? 'is-correct' : 'is-wrong'}`;
  ui.feedback.hidden = false;
  announce(spoken);

  ui.advanceBtn.hidden = false;
  ui.advanceBtn.focus();

  if (!round.relaxed) state.advanceId = setTimeout(advance, FEEDBACK_MS);
}

function advance() {
  clearTimeout(state.advanceId);
  state.advanceId = null;
  if (state.round.phase !== 'feedback') return;

  state.round = next(state.round);
  if (state.round.phase === 'finished') state.screen = 'result';
  render();
}

// ---------------------------------------------------------------- arranque

async function loadBank() {
  try {
    const response = await fetch('./data/questions.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const check = validateBank(data);
    if (!check.ok) throw new Error(`Banco de perguntas inválido: ${check.errors.join(' ')}`);
    state.bank = data;
  } catch (err) {
    state.loadError = true;
    console.error(err);
  }
  updateStartAvailability();
}

render({ focus: false });
loadBank();
