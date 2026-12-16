import decks from './decks.js';
import { makeRng, newBoard, swap, flip, matches, makeFreshGoal, makeNearGoal, goalFromBoard, plan, cloneBoard, shuffle, symAt } from './game.js';
import { LEVELS, SERIES_TO_WIN, scaleLevel, runCpu } from './cpu.js';
import { platform } from './platform.js';
import { sound } from './sound.js';
import { VERSION } from './version.js';

const $ = (id) => document.getElementById(id);

// Startup order required by Playgama: Bridge first, then saved data, then the game itself.
await platform.init();
platform.progress(10);
const SAVED = await platform.load(['deck', 'hint', 'theme', 'best', 'muted']);
platform.progress(60);
let deck = decks.find((d) => d.id === SAVED.deck) || decks[0];
let bests = {};
try { bests = JSON.parse(SAVED.best || '{}') || {}; } catch { bests = {}; }
const RACE_TARGET = 4;
const SOLO_SECONDS = 60;
const SOLO_BONUS = 6; // seconds added for every completed card
const SOLO_CAP = 90;  // the clock never goes above this
const SOLO_RAMP = 6; // Solo: the first 6 cards need 2, 3, 4... moves; after that cards are fully random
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
  let cur = null; // last rendered board, to know which tile sits in which cell
  if (onTap) {
    // Click/tap = flip. Drag a tile onto another cell = swap.
    // Hit-test by grid cell, not by element: tiles are still sliding for ~200 ms after a swap.
    // One set of listeners per host: start() remounts the board for every game, and stacked listeners made each tap fire several times.
    if (host._off) host._off();
    const cellAt = (e) => {
      const r = host.getBoundingClientRect();
      const col = Math.min(2, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 3)));
      const row = Math.min(2, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * 3)));
      return row * 3 + col;
    };
    let d = null;
    const base = (pos) => `translate(${(pos % 3) * 100}%, ${Math.floor(pos / 3) * 100}%)`;
    const snap = () => {
      if (!d) return;
      const t = els[cur[d.pos].id].el;
      t.classList.remove('drag');
      t.style.transform = base(d.pos);
    };
    const down = (e) => {
      if (!cur || d) return;
      e.preventDefault();
      d = { pos: cellAt(e), x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
      try { host.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    };
    const move = (e) => {
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 10) return;
      d.moved = true;
      const t = els[cur[d.pos].id].el;
      t.classList.add('drag');
      t.style.transform = `translate(calc(${(d.pos % 3) * 100}% + ${dx}px), calc(${Math.floor(d.pos / 3) * 100}% + ${dy}px))`;
    };
    const up = (e) => {
      if (!d || e.pointerId !== d.id) return;
      const from = d.pos, moved = d.moved, to = cellAt(e);
      snap();
      d = null;
      if (!moved) onTap.flip(from);
      else if (to !== from) onTap.swap(from, to);
    };
    const cancel = () => { snap(); d = null; };
    host.addEventListener('pointerdown', down);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerup', up);
    host.addEventListener('pointercancel', cancel);
    host._off = () => {
      host.removeEventListener('pointerdown', down);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerup', up);
      host.removeEventListener('pointercancel', cancel);
    };
  }
  return {
    render(board, sel = -1, hl = []) {
      cur = board;
      board.forEach((c, pos) => {
        const t = els[c.id];
        t.el.style.transform = `translate(${(pos % 3) * 100}%, ${Math.floor(pos / 3) * 100}%)`;
        t.el.classList.toggle('sel', pos === sel);
        t.el.classList.toggle('hl', hl.includes(pos));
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
let climb = 0; // vs CPU: how many steps faster than the chosen level the CPU is (grows with every duel won)
let boardView = null;
let miniView = null;

function show(screen) {
  for (const id of ['menu', 'game', 'picker']) $(id).classList.toggle('hidden', id !== screen);
}

function overlay(title, text, resume = false, againLabel = 'Play again') {
  $('ov-title').textContent = title;
  $('ov-text').textContent = text;
  $('ov-again').textContent = againLabel;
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

let hintDone = String(SAVED.hint) === '1';
function hintSeen() { return hintDone; }
function hideHint() {
  $('hint').classList.add('hidden');
  if (!hintDone) { hintDone = true; platform.save('hint', '1'); }
}

function getBest() { return Number(bests[deck.id]) || 0; }
function setBest(n) { bests[deck.id] = n; platform.save('best', JSON.stringify(bests)); }

function start(mode, carry) {
  stop();
  const rnd = makeRng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  G = {
    mode, rnd, level: scaleLevel(LEVELS[level], climb),
    series: carry || { me: 0, cpu: 0, duel: 1 }, next: null, // vs CPU: a series is made of several duels; `carry` keeps the tally between them
    player: newBoard(deck, rnd), opp: newBoard(deck, rnd),
    score: 0, oppScore: 0, sel: -1, goal: null, goals: [], oppGoal: null,
    locked: false, paused: false, over: false, stopCpu: null, timer: null, timeLeft: SOLO_SECONDS,
  };
  $('overlay').classList.add('hidden');
  show('game');
  boardView = mountBoard($('board'), { flip: onFlip, swap: onSwap });
  miniView = mountBoard($('mini'), null);
  $('mini').style.display = 'block';
  boardView.render(G.player);
  miniView.render(G.opp);
  $('btn-hint').classList.toggle('hidden', mode === 'tutorial' || !platform.rewardedSupported);
  if (!carry) platform.send('level_started'); // one level per series, not per duel
  G.hintActions = 0;
  $('hint').classList.toggle('hidden', mode === 'tutorial' || hintSeen()); // controls hint: only until the player has tried them
  if (mode === 'tutorial') {
    $('mini').style.visibility = 'hidden';
    $('mini-label').textContent = '';
    $('btn-pause').style.visibility = 'hidden';
  } else if (mode === 'solo') {
    $('btn-pause').style.visibility = 'visible';
    $('mini-label').textContent = `Best: ${getBest()}`;
    $('mini').style.visibility = 'hidden';
    G.timer = setInterval(() => {
      if (G.locked || G.paused) return; // the clock stops between cards and while paused
      G.timeLeft -= 0.25;
      if (G.timeLeft <= 0) end();
      else updateScore();
    }, 250);
  } else {
    $('btn-pause').style.visibility = 'visible';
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
}

function updateScore() {
  if (G.mode === 'tutorial') {
    $('score').textContent = 'How to play';
  } else if (G.mode === 'solo') {
    const s = Math.max(0, Math.ceil(G.timeLeft));
    $('score').textContent = `Cards ${G.score} · 0:${String(s).padStart(2, '0')}`;
  } else {
    $('score').textContent = `You ${G.score} – ${G.oppScore} CPU`;
    $('mini-label').textContent = `CPU · ${LEVELS[level].label}${climb ? ` +${climb}` : ''} · Series ${G.series.me}–${G.series.cpu}`;
  }
}

// In CPU mode both sides work through the same sequence of cards at their own pace:
// when the CPU finishes first, the player keeps the card in hand and just sees the CPU move on.
function goalAt(i) {
  while (G.goals.length <= i) G.goals.push(makeFreshGoal(deck, G.rnd, GOAL_CELLS, [G.player, G.opp]));
  return G.goals[i];
}

function nextGoal() {
  if (G.over) return;
  if (G.mode === 'tutorial') G.goal = tutorialGoal();
  else if (G.mode === 'solo' && G.score < SOLO_RAMP) G.goal = makeNearGoal(deck, G.rnd, G.player, 2 + G.score); // early cards are short, later ones get longer
  else if (G.mode === 'cpu') G.goal = goalAt(G.score);
  else G.goal = makeFreshGoal(deck, G.rnd, GOAL_CELLS, [G.player]);
  renderGoal(G.goal);
  if (G.mode === 'tutorial') tutStep();
  if (G.mode === 'cpu' && !G.oppGoal) { G.oppGoal = goalAt(G.oppScore); startCpu(G.level); }
}

// ---------- tutorial: a guided card with one swap and one flip ----------
function tutorialGoal() {
  const g = cloneBoard(G.player);
  const pos = shuffle([...Array(9).keys()], G.rnd);
  const a = pos[0];
  const b = pos.slice(1).find((p) => symAt(deck, g, p) !== symAt(deck, g, a));
  swap(g, a, b);
  flip(g, pos.find((p) => p !== a && p !== b));
  return goalFromBoard(deck, g);
}

function tutStep() {
  const m = plan(deck, G.player, G.goal)[0];
  const verb = platform.isDesktop ? "Click" : "Tap";
  const drag = 'Drag';
  G.hl = m.t === 'swap' ? [m.a, m.b] : [m.i];
  $('hint').innerHTML = m.t === 'swap'
    ? `Swap the two glowing tiles:<br>${drag} one onto the other.`
    : `${verb} the glowing tile<br>to flip it over.`;
  $('hint').classList.remove('hidden');
  boardView.render(G.player, G.sel, G.hl);
}

function tutorialDone() {
  G.over = true;
  G.hl = [];
  boardView.render(G.player, -1, []);
  $('hint').classList.add('hidden');
  G.mode = 'solo'; // "Play" starts a real Solo game
  sound.play('win');
  overlay('Well done!', 'Match the card by swapping and flipping tiles. Every card you complete adds a few seconds. Keep going until time runs out.');
}

function startCpu(lvl) {
  if (G.mode !== 'cpu') return;
  G.stopCpu = runCpu({
    deck, board: G.opp, goal: G.oppGoal, level: lvl, rnd: G.rnd,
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
  pausedByPlatform = false;
  if (!G || G.over || !G.paused) return;
  G.paused = false;
  $('overlay').classList.add('hidden');
  startCpu({ ...G.level, react: G.level.step }); // the CPU picks up from where its board is now
}

function cardWon(who) {
  if (G.over) return;
  if (who === 'opp') {
    G.oppScore++;
    sound.play('opp');
    updateScore();
    if (G.oppScore >= RACE_TARGET) { G.locked = true; return setTimeout(end, 700); }
    toast('CPU completed a card');
    G.oppGoal = goalAt(G.oppScore); // the player's card is untouched
    startCpu(G.level);
    return;
  }
  if (G.locked) return;
  G.locked = true;
  G.sel = -1;
  boardView.render(G.player, -1);
  G.score++; $('goal').classList.add('won');
  if (G.mode === 'solo') { G.timeLeft = Math.min(SOLO_CAP, G.timeLeft + SOLO_BONUS); toast(`Card complete! +${SOLO_BONUS}s`); } else toast('Card complete!');
  sound.play('card');
  updateScore();
  if (G.mode === 'cpu' && G.score >= RACE_TARGET) return setTimeout(end, 700);
  setTimeout(() => { G.locked = false; nextGoal(); }, 1600);
}

function end() {
  if (G.over) return;
  stop();
  if (G.mode === 'solo') {
    const best = getBest();
    const isBest = G.score > best;
    if (isBest) setBest(G.score);
    platform.send('level_completed');
    sound.play('win');
    platform.interstitial();
    overlay("Time's up!", `You completed ${G.score} card${G.score === 1 ? '' : 's'}.${isBest ? ' New best!' : ` Best: ${best}.`}`);
  } else {
    // vs CPU: one duel is over. The series goes on until someone has won SERIES_TO_WIN duels.
    const won = G.score > G.oppScore;
    const S = G.series;
    if (won) { S.me++; climb++; } else { S.cpu++; climb = Math.max(0, climb - 1); }
    sound.play(won ? 'win' : 'lose');
    const tally = `${G.score} – ${G.oppScore}. Series ${S.me}–${S.cpu}.`;
    if (S.me < SERIES_TO_WIN && S.cpu < SERIES_TO_WIN) {
      // No ad between duels: the series must flow.
      S.duel++;
      G.next = () => start('cpu', S);
      overlay(won ? 'Duel won!' : 'Duel lost', `${tally} First to ${SERIES_TO_WIN} duels. ${won ? 'The CPU gets a little faster.' : 'The CPU eases off a little.'}`, false, 'Next duel');
    } else {
      const seriesWon = S.me > S.cpu;
      platform.send(seriesWon ? 'level_completed' : 'level_failed');
      platform.interstitial(); // the only ad of vs CPU: between series
      G.next = () => start('cpu');
      overlay(seriesWon ? 'Series won!' : 'Series lost', `${tally} ${seriesWon ? 'Next series: the CPU is faster.' : 'Ready for a rematch?'}`, false, seriesWon ? 'Next series' : 'Rematch');
    }
  }
}

function afterMove() {
  G.sel = -1;
  if (G.mode !== 'tutorial') G.hl = [];
  if (!$('hint').classList.contains('hidden') && G.mode !== 'tutorial' && ++G.hintActions >= 3) hideHint();
  boardView.render(G.player, -1, G.hl || []);
  if (matches(deck, G.player, G.goal)) { if (G.mode === 'tutorial') tutorialDone(); else cardWon('me'); }
  else if (G.mode === 'tutorial') tutStep();
}
function onFlip(pos) {
  if (!G || G.over || G.locked || G.paused) return;
  flip(G.player, pos); sound.play('flip');
  afterMove();
}
function onSwap(a, b) {
  if (!G || G.over || G.locked || G.paused) return;
  swap(G.player, a, b); sound.play('swap');
  afterMove();
}

function applyHint() {
  if (!G || G.over || G.locked || G.mode === 'tutorial') return;
  const m = plan(deck, G.player, G.goal)[0];
  if (!m) return;
  G.sel = -1;
  G.hl = m.t === 'swap' ? [m.a, m.b] : [m.i];
  boardView.render(G.player, -1, G.hl);
  toast('Hint: follow the glowing tiles');
}
$('btn-hint').onclick = () => {
  if (!G || G.over || G.locked || G.paused || G.mode === 'tutorial') return;
  // A new request clears any earlier hint: the glow must only ever appear after an ad was watched to the end.
  G.hl = [];
  boardView.render(G.player, G.sel, G.hl);
  platform.showRewarded(applyHint);
};

// ---------- menu wiring ----------
$('btn-solo').onclick = () => start('solo');
$('btn-how').onclick = () => start('tutorial');
$('btn-cpu').onclick = () => start('cpu');
$('levels').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  level = b.dataset.level;
  climb = 0; // a new difficulty starts the climb from scratch
  [...$('levels').children].forEach((x) => x.classList.toggle('on', x === b));
});
$('ov-again').onclick = () => (G.next ? G.next() : start(G.mode));
$('ov-menu').onclick = () => { stop(); $('overlay').classList.add('hidden'); show('menu'); };
$('ov-resume').onclick = resume;
$('btn-pause').onclick = pause;
// The platform pauses the game while an ad plays and un-pauses it afterwards: the game must carry on where it was (2.1.6).
let pausedByPlatform = false;
platform.onPause((p) => {
  if (p) { if (G && !G.paused && !G.over && !G.locked) { pause(); pausedByPlatform = !!(G && G.paused); } }
  else if (pausedByPlatform) { pausedByPlatform = false; resume(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.addEventListener('contextmenu', (e) => e.preventDefault());

// Light / dark theme: follows the device until the player picks one (then it is saved)
const SUN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>';
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  $('btn-theme').innerHTML = t === 'light' ? MOON : SUN;
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = t === 'light' ? '#efe7d6' : '#1f2430';
}
$('btn-theme').onclick = () => {
  const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  platform.save('theme', t);
  applyTheme(t);
};
applyTheme(SAVED.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
$('btn-quit').onclick = () => { stop(); show('menu'); };

// Sound: starts on the first tap (browser rule), mute button on the menu and in the game
const SPK_ON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const SPK_OFF = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
function paintSound() {
  const off = sound.muted || !platform.audioEnabled;
  document.querySelectorAll('.sound-toggle').forEach((b) => { b.innerHTML = off ? SPK_OFF : SPK_ON; b.setAttribute('aria-pressed', String(off)); });
}
sound.setMuted(String(SAVED.muted) === '1');
document.querySelectorAll('.sound-toggle').forEach((b) => {
  b.onclick = () => { sound.setMuted(!sound.muted); platform.save('muted', sound.muted ? '1' : '0'); paintSound(); };
});
platform.onAudio(paintSound);
paintSound();
document.addEventListener('pointerdown', () => sound.unlock(), { once: true });
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b && !b.classList.contains('sound-toggle')) sound.play('ui');
});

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
        `<span class="pv">${pv}</span><span class="nm">${d.name}</span>` +
        (d.inspired ? `<span class="sub">${d.inspired}</span>` : '') + '</button>';
    })
    .join('');
}

function setDeck(id) {
  const d = decks.find((x) => x.id === id);
  if (!d) return;
  deck = d;
  platform.save('deck', id);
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
if (platform.isDesktop) $('hint').innerHTML = 'Drag a tile onto another to swap.<br>Click a tile to flip it.';
renderChoose();
renderDecor();
$('version').textContent = `v${VERSION}`;
platform.progress(100);
$('app').classList.add('ready');
platform.gameReady();

// Handy for debugging in the console and for automated checks.
window.__tilesDuel = { sound, platform, cpuWin: () => cardWon('opp'), get state() { return G; }, symAt: (b, p) => symAt(deck, b, p) };
