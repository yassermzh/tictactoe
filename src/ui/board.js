import rough from 'roughjs';

const SIZE = 300;
const CELL = 100;
const PAD = 28;

const COLOR_X = '#3f3f3f';
const COLOR_O = '#8f8f8f';
const COLOR_WIN = '#000000';
const COLOR_GRID = '#2b2b2b';

const STROKE_MARK = { strokeWidth: 5, roughness: 2, bowing: 2 };
const STROKE_GRID = { strokeWidth: 3, roughness: 2.5, stroke: COLOR_GRID };

// fixed seeds: without them every redraw would re-wobble all marks
const SEED_GRID = 100;
const SEED_X = 200;
const SEED_O = 300;
const SEED_WIN = 400;

function cellCenter(index) {
  return {
    x: (index % 3) * CELL + CELL / 2,
    y: Math.floor(index / 3) * CELL + CELL / 2,
  };
}

function drawX(rc, index) {
  const { x, y } = cellCenter(index);
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.appendChild(
    rc.line(x - PAD, y - PAD, x + PAD, y + PAD, {
      ...STROKE_MARK,
      stroke: COLOR_X,
      seed: SEED_X + index * 2,
    }),
  );
  g.appendChild(
    rc.line(x - PAD, y + PAD, x + PAD, y - PAD, {
      ...STROKE_MARK,
      stroke: COLOR_X,
      seed: SEED_X + index * 2 + 1,
    }),
  );
  return g;
}

function drawO(rc, index) {
  const { x, y } = cellCenter(index);
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.appendChild(
    rc.circle(x, y, (CELL - 2 * PAD) * 0.95, {
      ...STROKE_MARK,
      stroke: COLOR_O,
      seed: SEED_O + index,
    }),
  );
  return g;
}

function drawWinLine(rc, line) {
  const from = cellCenter(line[0]);
  const to = cellCenter(line[2]);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const el = rc.line(
    from.x - ux * 20,
    from.y - uy * 20,
    to.x + ux * 20,
    to.y + uy * 20,
    { strokeWidth: 6, roughness: 2, stroke: COLOR_WIN, seed: SEED_WIN },
  );
  el.classList.add('win-line');
  return el;
}

export function renderBoard(
  svg,
  board,
  { lastMove = null, winLine = null } = {},
) {
  svg.innerHTML = '';
  const rc = rough.svg(svg);

  [CELL, 2 * CELL].forEach((pos, i) => {
    svg.appendChild(
      rc.line(pos, 8, pos, SIZE - 8, {
        ...STROKE_GRID,
        seed: SEED_GRID + i * 2,
      }),
    );
    svg.appendChild(
      rc.line(8, pos, SIZE - 8, pos, {
        ...STROKE_GRID,
        seed: SEED_GRID + i * 2 + 1,
      }),
    );
  });

  board.forEach((cell, index) => {
    if (cell === null) return;
    const mark = cell === 'X' ? drawX(rc, index) : drawO(rc, index);
    if (index === lastMove) mark.classList.add('mark-new');
    svg.appendChild(mark);
  });

  if (winLine) svg.appendChild(drawWinLine(rc, winLine));
}

export function cellFromPoint(svg, clientX, clientY) {
  const rect = svg.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * SIZE;
  const y = ((clientY - rect.top) / rect.height) * SIZE;
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return null;
  return Math.floor(y / CELL) * 3 + Math.floor(x / CELL);
}
