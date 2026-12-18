import { assign, setup } from 'xstate';
import { emptyBoard, gameResult, getWinner, other } from '../game/logic.js';

const initialContext = {
  board: emptyBoard(),
  turn: 'X',
  players: { X: 'human', O: 'human' },
  history: [], // [{ index, player }]
  result: null, // 'X' | 'O' | 'draw' | null
  winLine: null,
};

export const gameMachine = setup({
  guards: {
    canMove: ({ context, event }) =>
      context.result === null && context.board[event.index] === null,
    canUndo: ({ context }) =>
      context.history.length > 0 &&
      (context.players.X === 'human' || context.players.O === 'human'),
    isFinished: ({ context }) => context.result !== null,
  },
  actions: {
    configure: assign(({ event }) => ({
      ...initialContext,
      board: emptyBoard(),
      history: [],
      players: event.players,
    })),
    rematch: assign(({ context }) => ({
      ...initialContext,
      board: emptyBoard(),
      history: [],
      players: context.players,
    })),
    place: assign(({ context, event }) => {
      const board = [...context.board];
      board[event.index] = context.turn;
      const winner = getWinner(board);
      return {
        board,
        history: [
          ...context.history,
          { index: event.index, player: context.turn },
        ],
        turn: other(context.turn),
        result: gameResult(board),
        winLine: winner ? winner.line : null,
      };
    }),
    // pop moves until it is a human's turn again
    undo: assign(({ context }) => {
      const board = [...context.board];
      const history = [...context.history];
      let turn = context.turn;
      while (history.length > 0) {
        const last = history.pop();
        board[last.index] = null;
        turn = last.player;
        if (context.players[last.player] === 'human') break;
      }
      return { board, history, turn, result: null, winLine: null };
    }),
  },
}).createMachine({
  id: 'tictactoe',
  initial: 'setup',
  context: initialContext,
  states: {
    setup: {
      on: {
        START: { target: 'playing', actions: 'configure' },
      },
    },
    playing: {
      always: { guard: 'isFinished', target: 'over' },
      on: {
        PLACE: { guard: 'canMove', actions: 'place' },
        UNDO: { guard: 'canUndo', actions: 'undo' },
        EXIT: 'setup',
      },
    },
    over: {
      on: {
        UNDO: { target: 'playing', guard: 'canUndo', actions: 'undo' },
        REMATCH: { target: 'playing', actions: 'rematch' },
        EXIT: 'setup',
      },
    },
  },
});
