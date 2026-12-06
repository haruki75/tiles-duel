// Recorded audio only (mp3 files in public/audio): interface sounds by Kenney (CC0) and one music loop.
// The sound is muted when the player taps the mute button, when the platform says so (ads, hidden tab),
// and it never starts before the first tap (browsers block audio until then).
import { platform } from './platform.js';

const SFX = {
  select: 'select_002', swap: 'tick_002', flip: 'maximize_004', card: 'confirmation_001',
  win: 'confirmation_004', lose: 'error_003', opp: 'error_001', ui: 'open_002',
};
const MUSIC = 'music_flowing_rocks';

let ctx = null, master = null, musicGain = null, musicSrc = null;
const bufs = {};
let muted = false;
let started = false;

const audible = () => !muted && platform.audioEnabled && !document.hidden;

function apply() {
  if (!ctx) return;
  master.gain.value = audible() ? 0.9 : 0;
  if (audible()) { if (ctx.state === 'suspended') ctx.resume(); } else if (ctx.state === 'running') ctx.suspend();
}

async function loadAll() {
  const names = [...new Set([...Object.values(SFX), MUSIC])];
  await Promise.all(names.map(async (n) => {
    try {
      const r = await fetch(`audio/${n}.mp3`);
      if (!r.ok) return;
      const ab = await r.arrayBuffer();
      bufs[n] = await new Promise((ok, no) => ctx.decodeAudioData(ab, ok, no));
    } catch { /* ignore */ }
  }));
  startMusic();
}

function startMusic() {
  if (!ctx || musicSrc || !bufs[MUSIC]) return;
  musicSrc = ctx.createBufferSource();
  musicSrc.buffer = bufs[MUSIC];
  musicSrc.loop = true;
  musicSrc.connect(musicGain);
  musicSrc.start(0);
}

export const sound = {
  // call from a user gesture
  unlock() {
    if (started) return;
    started = true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.35;
      musicGain.connect(master);
      master.connect(ctx.destination);
      apply();
      loadAll();
    } catch { ctx = null; }
  },
  play(name) {
    if (!ctx || !audible() || ctx.state !== 'running') return;
    const b = bufs[SFX[name]];
    if (!b) return;
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.connect(master);
    s.start(0);
  },
  setMuted(m) { muted = !!m; apply(); },
  get muted() { return muted; },
  refresh: apply,
};

platform.onAudio(() => apply());
document.addEventListener('visibilitychange', apply);
