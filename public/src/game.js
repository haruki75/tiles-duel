// Pure game logic: no DOM. A board is an array of 9 cells {id, side}; position = array index (row-major 3x3).

export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rnd) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const cloneBoard = (board) => board.map((c) => ({ ...c }));

export function newBoard(deck, rnd) {
  const ids = shuffle(deck.tiles.map((_, i) => i), rnd);
  return ids.map((id) => ({ id, side: rnd() < 0.5 ? 1 : 0 }));
}

export const symAt = (deck, board, pos) => deck.tiles[board[pos].id][board[pos].side];

export function swap(board, a, b) {
  [board[a], board[b]] = [board[b], board[a]];
}

export function flip(board, i) {
  board[i] = { ...board[i], side: board[i].side ^ 1 };
}

export function applyMove(board, m) {
  if (m.t === 'swap') swap(board, m.a, m.b);
  else flip(board, m.i);
}

// A goal card = partial template of the 3x3 grid: `cells` lists the positions that must show a given symbol.
// It is built from a real random arrangement of the same 9 tiles, so it is always solvable.
export function makeGoal(deck, rnd, k) {
  const arr = newBoard(deck, rnd);
  const pos = shuffle([...Array(9).keys()], rnd).slice(0, k).sort((a, b) => a - b);
  return { cells: pos.map((p) => ({ pos: p, sym: symAt(deck, arr, p) })) };
}

// Goal card (all nine cells) that describes exactly the given board.
export const goalFromBoard = (deck, board) => ({ cells: board.map((_, p) => ({ pos: p, sym: symAt(deck, board, p) })) });

// Goal that is at most n moves away from `board`: random swaps/flips applied to a copy of it.
// Used to ramp the difficulty up in Solo (still a full nine-tile card, just closer to the current layout).
export function makeNearGoal(deck, rnd, board, n) {
  for (let tries = 0; tries < 200; tries++) {
    const b = cloneBoard(board);
    for (let i = 0; i < n; i++) {
      if (rnd() < 0.35) flip(b, Math.floor(rnd() * 9));
      else {
        const x = Math.floor(rnd() * 9);
        let y = Math.floor(rnd() * 9);
        if (y === x) y = (y + 1) % 9;
        swap(b, x, y);
      }
    }
    const g = goalFromBoard(deck, b);
    if (!matches(deck, board, g)) return g;
  }
  return makeGoal(deck, rnd, 9);
}

export const matches = (deck, board, goal) => goal.cells.every((c) => symAt(deck, board, c.pos) === c.sym);

// New goal that is not already satisfied by any of the given boards.
export function makeFreshGoal(deck, rnd, k, boards) {
  let g = makeGoal(deck, rnd, k);
  for (let n = 0; n < 500 && boards.some((b) => matches(deck, b, g)); n++) g = makeGoal(deck, rnd, k);
  return g;
}

function buildMoves(board, assign) {
  const b = cloneBoard(board);
  const moves = [];
  for (const { pos, id, side } of assign) {
    const cur = b.findIndex((c) => c.id === id);
    if (cur !== pos) {
      swap(b, cur, pos);
      moves.push({ t: 'swap', a: cur, b: pos });
    }
    if (b[pos].side !== side) {
      flip(b, pos);
      moves.push({ t: 'flip', i: pos });
    }
  }
  return moves;
}

// Shortest sequence of swaps/flips (found by exhaustive search over tile assignments) that satisfies the goal.
export function plan(deck, board, goal) {
  const cells = goal.cells;
  const used = new Set();
  const assign = [];
  let best = null;
  (function dfs(i) {
    if (i === cells.length) {
      const m = buildMoves(board, assign);
      if (!best || m.length < best.length) best = m;
      return;
    }
    const c = cells[i];
    deck.tiles.forEach((faces, id) => {
      if (used.has(id)) return;
      [0, 1].forEach((side) => {
        if (faces[side] !== c.sym) return;
        used.add(id);
        assign.push({ pos: c.pos, id, side });
        dfs(i + 1);
        assign.pop();
        used.delete(id);
      });
    });
  })(0);
  return best;
}
