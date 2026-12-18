import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  availableMoves,
  emptyBoard,
  gameResult,
  other,
} from '../src/game/logic.js';
import { bestMove } from '../src/game/minimax.js';

test('minimax takes an immediate win', () => {
  const board = ['X', 'X', null, 'O', 'O', null, null, null, null];
  assert.equal(bestMove([...board], 'X'), 2);
});

test('minimax blocks an immediate loss', () => {
  // O threatens row 0-1-2; X must block at index 2
  const board = ['O', 'O', null, null, 'X', null, null, null, 'X'];
  assert.equal(bestMove([...board], 'X'), 2);
});

test('minimax never loses against a random player', () => {
  let rngState = 42;
  const rng = () => {
    // deterministic pseudo-random
    rngState = (rngState * 1103515245 + 12345) % 2147483648;
    return rngState / 2147483648;
  };

  for (let game = 0; game < 200; game++) {
    const board = emptyBoard();
    const minimaxPlayer = game % 2 === 0 ? 'X' : 'O';
    let player = 'X';
    for (;;) {
      const moves = availableMoves(board);
      const move =
        player === minimaxPlayer
          ? bestMove(board, player, rng)
          : moves[Math.floor(rng() * moves.length)];
      board[move] = player;
      const result = gameResult(board);
      if (result !== null) {
        assert.notEqual(
          result,
          other(minimaxPlayer),
          `minimax lost a game as ${minimaxPlayer}`,
        );
        break;
      }
      player = other(player);
    }
  }
});
