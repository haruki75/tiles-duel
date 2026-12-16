# Tiles Duel

A fast real-time tile puzzle for the browser. Rearrange your nine double-sided tiles in a 3x3 grid to match the goal card before your opponent does. Original rules, art and name; inspired by the "arrange your tiles" genre.

## Modes

- **Solo**: start with 60 seconds; every completed card adds 6 seconds (up to 90). Complete as many cards as you can.
- **vs CPU**: a series of duels, first to 2 duel wins. A duel is a race to 4 cards. Three starting difficulty levels; the CPU plays the optimal plan on its own board and you watch it in the corner miniature. Every duel you win makes the CPU about 8% faster (down to 60% of the level's times); every duel you lose eases it off one step. The interstitial ad is shown only when a series ends, never between duels.
- **Duel online** (planned): same game against a friend, one device each.

## How to play

Tap (click) a tile to flip it; drag a tile onto another to swap them. A card always shows the full 3x3 pattern (all nine tiles); reproduce it with your own tiles.

## Project layout

```
public/            static site (served as-is, no build step)
  index.html, style.css
  src/main.js      UI and game flow
  src/game.js      pure logic: boards, goal generator, optimal-plan solver
  src/cpu.js       CPU opponent and difficulty levels
  src/decks.js     deck registry (feeds the menu picker)
  src/deck-*.js    one file per deck: 6 SVG symbols + 9 tiles, as data
  src/platform.js  portal SDK layer (Playgama Bridge), currently no-ops
tests/             node:test suite for the logic
wrangler.jsonc     Cloudflare static assets config
```

### Decks

A deck is a single data file: 9 double-sided tiles (pairs of symbol indexes, each symbol appearing 3 times in total, never twice on one tile), 6 symbol drawings in SVG, and tile colors. Adding a themed deck means adding one file and listing it in `public/src/decks.js` (the menu picker is built from that list); the game logic does not change.

Decks are shown in a "Choose your tiles" gallery (cards with previews, NEW badge for ten days after a deck's `added` date), so the list can keep growing.

Audio: mp3 files in `public/audio` (Kenney interface sounds, CC0, licence file included, plus the music loop reused from the PACKS project); mute button saved through the Bridge storage.

Portal build: the Playgama Bridge SDK is bundled in `public/playgama-bridge.js` (config in `public/playgama-bridge-config.json`); saves go through the Bridge storage. To make the upload archive: `cd public && zip -r ../tiles-duel.zip .`

Shipped decks: **Padua Ornaments** (architectural ornaments of Padua), **Tommy Rava** (animals redrawn from children's drawings), **Fast Food**, **Italian Words** (just the word, no drawings) **Italian Art** (six Italian landmarks) **London Icons** and **Famous Paintings**, **Hiroshige** **Hokusai Flavor** and **Xmas** (cartoon illustrations supplied by the author, in public/art). The chosen deck is remembered on the device.

## Versioning

The version lives in `public/src/version.js` (and `package.json`, checked by a test). It is shown small under the menu buttons (`v0.2.2`) and sent to Playgama through `bridge.gameVersion`, so telemetry and errors are split per build. Bump it on every release and use it in the archive name (`tiles-duel-0.2.2.zip`).

## Development

```
npm test        # logic tests (node >= 20)
npm run dev     # serve ./public locally
```

## Roadmap

- Playgama Bridge integration (ads, saves, language) behind `platform.js`
- Duel online (realtime room by code/link)
- More decks, sound, tutorial
