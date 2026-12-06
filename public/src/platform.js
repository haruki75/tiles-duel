// Thin layer over the portal SDK (Playgama Bridge). The game never talks to a portal directly.
// If the SDK is missing (plain local dev), every call degrades to a safe no-op / in-memory fallback.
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
      await B.initialize();
      this.language = B.platform.language || 'en';
      this.audioEnabled = B.platform.isAudioEnabled !== false;
      this.isDesktop = !B.device || B.device.type === 'desktop';
      B.platform.on(B.EVENT_NAME.PAUSE_STATE_CHANGED, (p) => listeners.pause.forEach((f) => f(p)));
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
};
