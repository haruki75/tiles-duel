import decks from './decks.js';
import { makeRng, newBoard, swap, flip, matches, makeFreshGoal, symAt } from './game.js';
import { LEVELS, runCpu } from './cpu.js';
import { platform } from './platform.js';

const $ = (id) => document.getElementById(id);

const DECK_KEY = 'tilesduel.deck';
function loadDeckId() { try { return localStorage.getItem(DECK_KEY); } catch { return null; } }
let deck = decks.find((d) => d.id === loadDeckId()) || decks[0];
const RACE_TARGET = 4;
const SOLO_SECONDS = 120;
const GOAL_CELLS = 9; // like the original game: a card always describes all nine tiles

// ---------- rendering helpers ----------
const tileSVGFor = (d, sym) =>
  `<svg viewBox="0 0 100 100"><rect x="2" y="2" width="96" height="96" rx="14" fill="${d.tileBg}" stroke="${d.tileStroke}" stroke-width="2"/>` +
  `<g transform="translate(50 50) scale(1.2)">${d.symbols[sym].svg}</g></svg>`;
const tileSVG = (sym) => tileSVGFor(deck, sym);

const glyphSVGFor = (d, sym) => `<svg viewBox="-40 -40 80 80"><g>${d.symbols[sym].svg}</g></svg>`;
const glyphSVG = (sym) => glyphSVGFor(deck, sym);

function mountBoard(host, onTap) {
  host.innerHTML = '';
  const els = deck.tiles.map(() => {
    const el = document.createElement('div');
    el.className = 'tile';
    const inner = document.createElement('div');
    inner.className = 'inner';
    el.appendChild(inner);
    host.appendChild(el);
    return { el, inner, side: null };
  });
  if (onTap) {
    // Hit-test by grid cell, not by element: tiles are still sliding for ~200 ms after a swap,
    // and a fast tap must land on the cell under the finger, not on whichever tile is passing by.
    host.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const r = host.getBoundingClientRect();
      const col = Math.min(2, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 3)));
      const row = Math.min(2, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * 3)));
      onTap(row * 3 + col);
    });
  }
  return {
    render(board, sel = -1) {
      board.forEach((c, pos) => {
        const t = els[c.id];
        t.el.style.transform = `translate(${(pos % 3) * 100}%, ${Math.floor(pos / 3) * 100}%)`;
        t.el.classList.toggle('sel', pos === sel);
        if (t.side === c.side) return;
        const sym = deck.tiles[c.id][c.side];
        const first = t.side === null;
        t.side = c.side;
        if (first) { t.inner.innerHTML = tileSVG(sym); return; }
        t.inner.style.transform = 'scaleX(0)';
        setTimeout(() => { t.inner.innerHTML = tileSVG(sym); t.inner.style.transform = 'scaleX(1)'; }, 120);
      });
    },
  };
}

function renderGoal(goal) {
  const by = new Map(goal.cells.map((c) => [c.pos, c.sym]));
  $('goal').classList.remove('won');
  $('goal').innerHTML = [...Array(9).keys()]
    .map((p) => (by.has(p) ? `<div class="gc">${glyphSVG(by.get(p))}</div>` : `<div class="gc any"></div>`))
    .join('');
}

// ---------- game state ----------
let G = null;
let level = 'normal';
let boardView = null;
let miniView = null;

function show(screen) {
  for (const id of ['menu', 'game', 'picker']) $(id).classList.toggle('hidden', id !== screen);
}

function overlay(title, text, resume = false) {
  $('ov-title').textContent = title;
  $('ov-text').textContent = text;
  $('ov-resume').classList.toggle('hidden', !resume);
  $('ov-again').classList.toggle('hidden', resume);
  $('overlay').classList.remove('hidden');
}

let toastTimer = null;
function toast(msg, ms = 1400) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), ms);
}

const HINT_KEY = 'tilesduel.hint';
function hintSeen() { try { return localStorage.getItem(HINT_KEY) === '1'; } catch { return false; } }
function hideHint() {
  $('hint').classList.add('hidden');
  try { localStorage.setItem(HINT_KEY, '1'); } catch { /* storage unavailable */ }
}

function bestKey() { return 'tilesduel.best.solo' + (deck.id === 'padua' ? '' : '.' + deck.id); }
function getBest() { try { return Number(localStorage.getItem(bestKey())) || 0; } catch { return 0; } }
function setBest(n) { try { localStorage.setItem(bestKey(), String(n)); } catch { /* storage unavailable */ } }

function start(mode) {
  stop();
  const rnd = makeRng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  G = {
    mode, rnd, level: LEVELS[level],
    player: newBoard(deck, rnd), opp: newBoard(deck, rnd),
    score: 0, oppScore: 0, sel: -1, goal: null,
    locked: false, paused: false, over: false, stopCpu: null, timer: null, timeLeft: SOLO_SECONDS,
  };
  $('overlay').classList.add('hidden');
  show('game');
  boardView = mountBoard($('board'), onTap);
  miniView = mountBoard($('mini'), null);
  $('mini').style.display = 'block';
  boardView.render(G.player);
  miniView.render(G.opp);
  platform.gameplay(true);
  G.hintActions = 0;
  $('hint').classList.toggle('hidden', hintSeen()); // controls hint: only until the player has tried them
  if (mode === 'solo') {
    $('mini-label').textContent = `Best: ${getBest()}`;
    $('mini').style.visibility = 'hidden';
    G.timer = setInterval(() => {
      if (G.locked || G.paused) return; // the clock stops between cards and while paused
      G.timeLeft -= 0.25;
      if (G.timeLeft <= 0) end();
      else updateScore();
    }, 250);
  } else {
    $('mini').style.visibility = 'visible';
  }
  nextGoal();
  updateScore();
}

function stop() {
  if (!G) return;
  if (G.stopCpu) G.stopCpu();
  clearInterval(G.timer);
  G.over = true;
  platform.gameplay(false);
}

function updateScore() {
  if (G.mode === 'solo') {
    const s = Math.max(0, Math.ceil(G.timeLeft));
    $('score').textContent = `Cards ${G.score} · 0:${String(s).padStart(2, '0')}`;
  } else {
    $('score').textContent = `You ${G.score} – ${G.oppScore} CPU`;
    $('mini-label').textContent = `CPU · ${LEVELS[level].label}`;
  }
}

function nextGoal() {
  if (G.over) return;
  G.goal = makeFreshGoal(deck, G.rnd, GOAL_CELLS, G.mode === 'solo' ? [G.player] : [G.player, G.opp]);
  renderGoal(G.goal);
  startCpu(G.level);
}

function startCpu(lvl) {
  if (G.mode !== 'cpu') return;
  G.stopCpu = runCpu({
    deck, board: G.opp, goal: G.goal, level: lvl, rnd: G.rnd,
    onMove: () => miniView.render(G.opp),
    onDone: () => cardWon('opp'),
  });
}

function pause() {
  if (!G || G.over || G.locked || G.paused) return;
  G.paused = true;
  if (G.stopCpu) { G.stopCpu(); G.stopCpu = null; }
  G.sel = -1;
  boardView.render(G.player, -1);
  overlay('Paused', '', true);
}

function resume() {
  if (!G || G.over || !G.paused) return;
  G.paused = false;
  $('overlay').classList.add('hidden');
  startCpu({ ...G.level, react: G.level.step }); // the CPU picks up from where its board is now
}

function cardWon(who) {
  if (G.over || G.locked) return;
  G.locked = true;
  if (G.stopCpu) G.stopCpu();
  G.sel = -1;
  boardView.render(G.player, -1);
  if (who === 'me') { G.score++; $('goal').classList.add('won'); toast('Card complete!'); } else { G.oppScore++; toast('CPU was faster'); }
  updateScore();
  if (G.mode === 'cpu' && (G.score >= RACE_TARGET || G.oppScore >= RACE_TARGET)) return setTimeout(end, 700);
  setTimeout(() => { G.locked = false; nextGoal(); }, 1600);
}

function end() {
  if (G.over) return;
  stop();
  if (G.mode === 'solo') {
    const best = getBest();
    const isBest = G.score > best;
    if (isBest) setBest(G.score);
    overlay("Time's up!", `You completed ${G.score} card${G.score === 1 ? '' : 's'}.${isBest ? ' New best!' : ` Best: ${best}.`}`);
  } else {
    const won = G.score > G.oppScore;
    overlay(won ? 'You win!' : 'CPU wins', `${G.score} – ${G.oppScore} against the CPU (${LEVELS[level].label}).`);
  }
}

function onTap(pos) {
  if (!G || G.over || G.locked || G.paused) return;
  if (G.sel === -1) G.sel = pos;
  else if (G.sel === pos) { flip(G.player, pos); G.sel = -1; }
  else { swap(G.player, G.sel, pos); G.sel = -1; }
  if (!$('hint').classList.contains('hidden') && G.sel === -1 && ++G.hintActions >= 3) hideHint();
  boardView.render(G.player, G.sel);
  if (matches(deck, G.player, G.goal)) cardWon('me');
}

// ---------- menu wiring ----------
$('btn-solo').onclick = () => start('solo');
$('btn-cpu').onclick = () => start('cpu');
$('levels').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  level = b.dataset.level;
  [...$('levels').children].forEach((x) => x.classList.toggle('on', x === b));
});
$('ov-again').onclick = () => start(G.mode);
$('ov-menu').onclick = () => { stop(); $('overlay').classList.add('hidden'); show('menu'); };
$('ov-resume').onclick = resume;
$('btn-pause').onclick = pause;

// Light / dark theme (initial value is set in index.html before first paint)
const THEME_KEY = 'tilesduel.theme';
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  $('btn-theme').textContent = t === 'light' ? '\u263E' : '\u2600';
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = t === 'light' ? '#efe7d6' : '#1f2430';
}
$('btn-theme').onclick = () => {
  const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem(THEME_KEY, t); } catch { /* storage unavailable */ }
  applyTheme(t);
};
applyTheme(document.documentElement.dataset.theme || 'dark');
$('btn-quit').onclick = () => { stop(); show('menu'); };

// ---------- deck picker and menu decoration ----------
const isNew = (d) => d.added && (Date.now() - new Date(d.added).getTime()) / 86400000 <= 10;

// Home page: only the current deck, with a button to the gallery.
function renderChoose() {
  $('cur-name').textContent = deck.name;
  $('cur-glyphs').innerHTML = deck.symbols.map((_, i) => `<span class="dg">${glyphSVGFor(deck, i)}</span>`).join('');
}

// Gallery: one card per deck with a preview of its six tiles. Scales to any number of decks.
function renderPicker() {
  $('deck-grid').innerHTML = decks
    .map((d) => {
      const pv = d.symbols.map((_, i) => tileSVGFor(d, i)).join('');
      return `<button class="deck-card${d === deck ? ' on' : ''}" data-deck="${d.id}">` +
        (d === deck ? '<span class="tick">&#10003;</span>' : '') +
        (isNew(d) ? '<span class="tag">NEW</span>' : '') +
        `<span class="pv">${pv}</span><span class="nm">${d.name}</span></button>`;
    })
    .join('');
}

function setDeck(id) {
  const d = decks.find((x) => x.id === id);
  if (!d) return;
  deck = d;
  try { localStorage.setItem(DECK_KEY, id); } catch { /* storage unavailable */ }
  renderChoose();
}

// Scattered tiles above the title.
function renderDecor() {
  const host = $('decor');
  const n = 9;
  const H = host.clientHeight || 112;
  host.innerHTML = Array.from({ length: n }, (_, i) => {
    const size = (46 + Math.random() * 22) * Math.min(1, H / 100);
    const left = ((i + 0.5) / n) * 100 + (Math.random() - 0.5) * 6;
    const top = Math.random() * Math.max(0, H - size - 6);
    const rot = (Math.random() - 0.5) * 56;
    const sym = Math.floor(Math.random() * deck.symbols.length);
    const delay = (-Math.random() * 6).toFixed(2);
    return `<div class="dtile" style="width:${size.toFixed(0)}px;left:calc(${left.toFixed(1)}% - ${(size / 2).toFixed(0)}px);top:${top.toFixed(0)}px;--r:${rot.toFixed(0)}deg;animation-delay:${delay}s">${tileSVG(sym)}</div>`;
  }).join('');
}

$('btn-choose').onclick = () => { renderPicker(); show('picker'); };
$('btn-picker-back').onclick = () => show('menu');
$('deck-grid').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  setDeck(b.dataset.deck);
  show('menu');
  renderDecor(); // after show(): the menu must be visible to measure its decoration area
});
renderChoose();
renderDecor();

platform.init().then(() => platform.gameReady());

// Handy for debugging in the console and for automated checks.
window.__tilesDuel = { get state() { return G; }, symAt: (b, p) => symAt(deck, b, p) };
