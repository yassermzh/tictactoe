// minimax with alpha-beta pruning
import { availableMoves, getWinner, isFull } from './logic.js';

function turnOf(board) {
  let x = 0;
  let o = 0;
  for (const cell of board) {
    if (cell === 'X') x++;
    else if (cell === 'O') o++;
  }
  return x === o ? 'X' : 'O';
}

// closer wins score higher: 10 - depth (or depth - 10 for a loss)
function score(board, me, depth, alpha, beta) {
  const winner = getWinner(board);
  if (winner) return winner.player === me ? 10 - depth : depth - 10;
  if (isFull(board)) return 0;

  const turn = turnOf(board);
  const moves = availableMoves(board);

  if (turn === me) {
    let value = -Infinity;
    for (const move of moves) {
      board[move] = turn;
      value = Math.max(value, score(board, me, depth + 1, alpha, beta));
      board[move] = null;
      alpha = Math.max(alpha, value);
      if (beta <= alpha) break;
    }
    return value;
  }

  let value = Infinity;
  for (const move of moves) {
    board[move] = turn;
    value = Math.min(value, score(board, me, depth + 1, alpha, beta));
    board[move] = null;
    beta = Math.min(beta, value);
    if (beta <= alpha) break;
  }
  return value;
}

// best cell index for `me`; ties broken randomly. Mutates `board` while searching.
export function bestMove(board, me, rng = Math.random) {
  const moves = availableMoves(board);
  let best = -Infinity;
  let bestMoves = [];
  for (const move of moves) {
    board[move] = me;
    const value = score(board, me, 1, -Infinity, Infinity);
    board[move] = null;
    if (value > best) {
      best = value;
      bestMoves = [move];
    } else if (value === best) {
      bestMoves.push(move);
    }
  }
  return bestMoves[Math.floor(rng() * bestMoves.length)];
}
