// Thin layer over the portal SDK (Playgama Bridge). Kept as no-ops until the SDK is wired in,
// so the game code never talks to a portal directly and the same build runs anywhere.
export const platform = {
  async init() {},
  gameReady() {},
  gameplay(/* running: boolean */) {},
};
