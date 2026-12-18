import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  availableMoves,
  emptyBoard,
  gameResult,
  getWinner,
  isFull,
  other,
} from '../src/game/logic.js';

test('empty board has 9 moves and no winner', () => {
  const board = emptyBoard();
  assert.equal(availableMoves(board).length, 9);
  assert.equal(getWinner(board), null);
  assert.equal(gameResult(board), null);
});

test('detects row, column and diagonal wins', () => {
  // row
  assert.deepEqual(getWinner(['X', 'X', 'X', null, null, null, 'O', 'O', null]), {
    player: 'X',
    line: [0, 1, 2],
  });
  // column
  assert.equal(
    getWinner(['O', 'X', 'X', 'O', 'X', null, 'O', null, null]).player,
    'O',
  );
  // diagonal
  assert.equal(
    getWinner(['X', 'O', 'O', null, 'X', null, 'O', null, 'X']).player,
    'X',
  );
});

test('detects a draw', () => {
  const board = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
  assert.equal(isFull(board), true);
  assert.equal(gameResult(board), 'draw');
});

test('availableMoves only returns empty cells', () => {
  const board = ['X', null, 'O', null, null, null, null, null, null];
  assert.deepEqual(availableMoves(board), [1, 3, 4, 5, 6, 7, 8]);
});

test('other() flips the player', () => {
  assert.equal(other('X'), 'O');
  assert.equal(other('O'), 'X');
});
