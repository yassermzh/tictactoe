import { createActor } from 'xstate';
import { gameMachine } from './machine/gameMachine.js';
import { cellFromPoint, renderBoard } from './ui/board.js';
import { bestMove } from './game/minimax.js';

const MODES = {
  hh: { X: 'human', O: 'human' },
  hc: { X: 'human', O: 'minimax' },
};

const COMPUTER_DELAY = 450;

const $ = (id) => document.getElementById(id);
const screens = {
  setup: $('screen-setup'),
  game: $('screen-game'),
};
const boardSvg = $('board');
const statusEl = $('status');
const undoButton = $('btn-undo');
const resultPanel = $('result-panel');
const overText = $('over-text');

function showScreen(name) {
  for (const [key, el] of Object.entries(screens)) {
    el.hidden = key !== name;
  }
}

const actor = createActor(gameMachine);
let agentTimer = null;

function scheduleAgent(snapshot) {
  clearTimeout(agentTimer);
  agentTimer = null;
  if (!snapshot.matches('playing')) return;

  const { players, turn, board } = snapshot.context;
  if (players[turn] === 'human') return;
  const boardSnapshot = board.join(',');

  agentTimer = setTimeout(() => {
    // the user may have undone or exited meanwhile
    const current = actor.getSnapshot();
    if (!current.matches('playing')) return;
    if (current.context.turn !== turn) return;
    if (current.context.board.join(',') !== boardSnapshot) return;

    actor.send({ type: 'PLACE', index: bestMove([...board], turn) });
  }, COMPUTER_DELAY);
}

function statusText(snapshot) {
  if (snapshot.matches('over')) return 'game over';
  const { players, turn } = snapshot.context;
  const kind = players[turn];
  if (kind === 'human') {
    const solo = players.X === 'human' && players.O === 'human' ? null : 'you';
    return solo ? `your move (${turn})` : `${turn} to move`;
  }
  return 'minimax is thinking…';
}

function render(snapshot) {
  if (snapshot.matches('setup')) {
    showScreen('setup');
    return;
  }

  showScreen('game');
  const { board, history, result, winLine, players } = snapshot.context;
  renderBoard(boardSvg, board, {
    lastMove: history.length > 0 ? history[history.length - 1].index : null,
    winLine,
  });

  statusEl.textContent = statusText(snapshot);
  undoButton.disabled = !snapshot.can({ type: 'UNDO' });

  resultPanel.hidden = !snapshot.matches('over');
  overUndoButton.hidden = !snapshot.can({ type: 'UNDO' });
  if (snapshot.matches('over')) {
    const isSolo = (players.X === 'human') !== (players.O === 'human');
    if (result === 'draw') {
      overText.textContent = 'a draw.';
    } else if (isSolo) {
      overText.textContent =
        players[result] === 'human' ? 'you win!' : 'minimax wins.';
    } else {
      overText.textContent = `${result} wins.`;
    }
  }

  scheduleAgent(snapshot);
}

boardSvg.addEventListener('click', (event) => {
  const snapshot = actor.getSnapshot();
  if (!snapshot.matches('playing')) return;
  const { players, turn } = snapshot.context;
  if (players[turn] !== 'human') return;
  const index = cellFromPoint(boardSvg, event.clientX, event.clientY);
  if (index !== null) actor.send({ type: 'PLACE', index });
});

document.querySelectorAll('#screen-setup [data-mode]').forEach((button) => {
  button.addEventListener('click', () => {
    actor.send({ type: 'START', players: MODES[button.dataset.mode] });
    history.pushState({ screen: 'game' }, '');
  });
});

undoButton.addEventListener('click', () => actor.send({ type: 'UNDO' }));

$('btn-rematch').addEventListener('click', () =>
  actor.send({ type: 'REMATCH' }),
);
$('btn-exit').addEventListener('click', () => actor.send({ type: 'EXIT' }));

window.addEventListener('popstate', () => {
  actor.send({ type: 'EXIT' });
});

actor.subscribe(render);
actor.start();
