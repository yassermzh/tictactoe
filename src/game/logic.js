// board: array of 9 cells ('X' | 'O' | null), indices row-major:
//   0 | 1 | 2
//   3 | 4 | 5
//   6 | 7 | 8

export const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8], // rows
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8], // columns
  [0, 4, 8],
  [2, 4, 6], // diagonals
];

export function emptyBoard() {
  return Array(9).fill(null);
}

export function other(player) {
  return player === 'X' ? 'O' : 'X';
}

export function availableMoves(board) {
  const moves = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

// returns { player, line } or null
export function getWinner(board) {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] !== null && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a], line };
    }
  }
  return null;
}

export function isFull(board) {
  return board.every((cell) => cell !== null);
}

// 'X' | 'O' | 'draw' | null
export function gameResult(board) {
  const winner = getWinner(board);
  if (winner) return winner.player;
  if (isFull(board)) return 'draw';
  return null;
}
