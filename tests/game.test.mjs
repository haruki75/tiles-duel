import test from 'node:test';
import assert from 'node:assert/strict';
import decks from '../public/src/decks.js';
import { makeRng, newBoard, makeFreshGoal, matches, plan, applyMove, cloneBoard } from '../public/src/game.js';

for (const deck of decks) {
test(`deck ${deck.id} is well formed`, () => {
  assert.equal(deck.tiles.length, 9);
  assert.equal(deck.symbols.length, 6);
  const count = Array(6).fill(0);
  for (const [a, b] of deck.tiles) {
    assert.notEqual(a, b, 'a tile must differ on its two sides');
    count[a]++;
    count[b]++;
  }
  assert.deepEqual(count, [3, 3, 3, 3, 3, 3]);
  deck.symbols.forEach((sym) => assert.ok(sym.svg.length > 20 && sym.name));
});

test(`${deck.id}: new boards contain each tile exactly once`, () => {
  const rnd = makeRng(1);
  for (let n = 0; n < 50; n++) {
    const ids = newBoard(deck, rnd).map((c) => c.id).sort();
    assert.deepEqual(ids, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  }
});

test(`${deck.id}: every generated goal is solvable and the plan really solves it`, () => {
  const rnd = makeRng(42);
  let maxMoves = 0;
  let total = 0;
  const N = 500;
  for (let n = 0; n < N; n++) {
    const board = newBoard(deck, rnd);
    const k = 9;
    const goal = makeFreshGoal(deck, rnd, k, [board]);
    assert.equal(matches(deck, board, goal), false);
    const moves = plan(deck, board, goal);
    assert.ok(moves, 'a plan must exist');
    const b = cloneBoard(board);
    moves.forEach((m) => applyMove(b, m));
    assert.equal(matches(deck, b, goal), true);
    maxMoves = Math.max(maxMoves, moves.length);
    total += moves.length;
  }
  console.log(`avg moves ${(total / N).toFixed(2)}, max ${maxMoves}`);
});
}

import { makeNearGoal, plan as planFn, newBoard as nb, matches as mt, makeRng as mr } from '../public/src/game.js';
import decksAll from '../public/src/decks.js';
test('near goals are solvable in at most n moves and never already solved', () => {
  for (const d of decksAll) {
    const rnd = mr(7);
    for (let n = 2; n <= 7; n++) for (let i = 0; i < 50; i++) {
      const board = nb(d, rnd);
      const g = makeNearGoal(d, rnd, board, n);
      assert.equal(g.cells.length, 9);
      assert.ok(!mt(d, board, g));
      assert.ok(planFn(d, board, g).length <= n);
    }
  }
});

import { LEVELS, scaleLevel, climbFactor } from '../public/src/cpu.js';
test('CPU climb: faster with every step, never below the floor, never slower than the base level', () => {
  const base = LEVELS.normal;
  assert.deepEqual(scaleLevel(base, 0), base);
  assert.ok(scaleLevel(base, 1).step < base.step);
  assert.ok(scaleLevel(base, 3).step < scaleLevel(base, 2).step);
  assert.equal(climbFactor(50), 0.6);
  assert.equal(climbFactor(-4), 1);
});

import { readFileSync } from 'node:fs';
import { VERSION } from '../public/src/version.js';
test('version.js and package.json agree', () => {
  assert.equal(VERSION, JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).version);
});
