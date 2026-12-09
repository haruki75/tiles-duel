// Thin layer over the portal SDK (Playgama Bridge). The game never talks to a portal directly.
// If the SDK is missing (plain local dev), every call degrades to a safe no-op / in-memory fallback.
import { VERSION } from './version.js';

const B = typeof window !== 'undefined' ? window.bridge : undefined;
const mem = {}; // fallback storage when the SDK is not available

const listeners = { pause: [], audio: [] };

export const platform = {
  language: 'en',
  audioEnabled: true,
  isDesktop: true,

  async init() {
    if (!B) return;
    try {
      B.gameVersion = VERSION; // before initialize, so every error report carries the build
      await B.initialize();
      this.language = B.platform.language || 'en';
      this.audioEnabled = B.platform.isAudioEnabled !== false;
      this.isDesktop = !B.device || B.device.type === 'desktop';
      B.platform.on(B.EVENT_NAME.PAUSE_STATE_CHANGED, (p) => listeners.pause.forEach((f) => f(p)));
      if (B.advertisement && B.EVENT_NAME.REWARDED_STATE_CHANGED) {
        B.advertisement.on(B.EVENT_NAME.REWARDED_STATE_CHANGED, (s) => this._onRewarded(s));
      }
      B.platform.on(B.EVENT_NAME.AUDIO_STATE_CHANGED, (a) => {
        this.audioEnabled = a;
        listeners.audio.forEach((f) => f(a));
      });
    } catch { /* keep the fallbacks */ }
  },

  onPause(fn) { listeners.pause.push(fn); },
  onAudio(fn) { listeners.audio.push(fn); },
  progress(p) { try { B && B.setGameLoadingProgress(p); } catch { /* ignore */ } },
  gameReady() { this.send('game_ready'); },
  send(msg) { try { B && B.platform.sendMessage(msg); } catch { /* ignore */ } },

  // Progress saving: always through the Bridge storage, never localStorage.
  async load(keys) {
    if (!B) return Object.fromEntries(keys.map((k) => [k, mem[k] ?? null]));
    try {
      const vals = await B.storage.get(keys);
      return Object.fromEntries(keys.map((k, i) => [k, Array.isArray(vals) ? vals[i] : vals?.[k] ?? null]));
    } catch { return Object.fromEntries(keys.map((k) => [k, null])); }
  },
  save(key, value) {
    mem[key] = value;
    try { B && B.storage.set([key], [value]).catch(() => {}); } catch { /* ignore */ }
  },

  // Ads: the Bridge decides how often; the game only says where a natural pause is.
  interstitial() {
    try { if (B && B.advertisement.isInterstitialSupported) B.advertisement.showInterstitial('game_over'); } catch { /* ignore */ }
  },

  // Rewarded ads: opt-in only. The reward is granted only on the 'rewarded' state.
  _pending: null,
  get rewardedSupported() {
    try { return !!(B && B.advertisement && B.advertisement.isRewardedSupported); } catch { return false; }
  },
  showRewarded(onReward) {
    if (!this.rewardedSupported) return false;
    this._pending = onReward;
    try { B.advertisement.showRewarded('hint'); } catch { this._pending = null; return false; }
    return true;
  },
  _onRewarded(state) {
    if (state === 'rewarded') {
      const f = this._pending; this._pending = null; // no pending request (not asked by the player) = no reward
      if (f) f();
    } else if (state === 'closed' || state === 'failed') {
      this._pending = null;
    }
  },
};
