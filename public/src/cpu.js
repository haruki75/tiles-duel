import { plan, applyMove } from './game.js';

// Times in ms: reaction before the first move, then time per move (± jitter).
export const LEVELS = {
  easy: { label: 'Easy', react: 4000, step: 2200, jit: 0.4 },
  normal: { label: 'Normal', react: 2500, step: 1500, jit: 0.35 },
  hard: { label: 'Hard', react: 1500, step: 1000, jit: 0.3 },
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
