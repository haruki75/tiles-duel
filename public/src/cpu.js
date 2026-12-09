import { plan, applyMove } from './game.js';

// Times in ms: reaction before the first move, then time per move (± jitter).
export const LEVELS = {
  easy: { label: 'Easy', react: 4000, step: 2200, jit: 0.4 },
  normal: { label: 'Normal', react: 2500, step: 1500, jit: 0.35 },
  hard: { label: 'Hard', react: 1500, step: 1000, jit: 0.3 },
};

// Series: first to SERIES_TO_WIN duels wins. Every duel won makes the CPU a bit faster (climb +1), every duel lost eases it off (climb -1).
export const SERIES_TO_WIN = 2;
const CLIMB_STEP = 0.92; // each climb step shortens the CPU's reaction and move times by 8%
const CLIMB_FLOOR = 0.6; // the CPU never gets faster than 60% of the chosen level's times
export const climbFactor = (climb) => Math.max(CLIMB_FLOOR, CLIMB_STEP ** Math.max(0, climb));
export const scaleLevel = (base, climb) => {
  const f = climbFactor(climb);
  return { ...base, react: base.react * f, step: base.step * f };
};

// The CPU solves the card with the optimal plan and plays it on its own board move by move,
// so the player can watch it in the miniature. Returns a cancel function.
export function runCpu({ deck, board, goal, level, rnd, onMove, onDone }) {
  const moves = plan(deck, board, goal) || [];
  let i = 0;
  let timer = null;
  const wait = (ms) => ms * (1 + (rnd() - 0.5) * 2 * level.jit);
  const step = () => {
    if (i >= moves.length) return onDone();
    applyMove(board, moves[i++]);
    onMove();
    if (i >= moves.length) return onDone();
    timer = setTimeout(step, wait(level.step));
  };
  timer = setTimeout(step, wait(level.react));
  return () => clearTimeout(timer);
}
