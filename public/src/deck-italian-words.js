// Deck "Italian Words": six Italian words that are everywhere in English. No drawings, just the word.
// Same structure as every deck: 9 double-sided tiles + 6 symbols drawn around (0,0), within about -32..32.
// Each word is stretched to the same width (textLength) so long and short words both fill the tile,
// and each gets its own color so it stays recognizable in the small opponent view.

const FONT = "'Avenir Next', 'Trebuchet MS', 'Segoe UI', system-ui, sans-serif";

const word = (txt, color, size) =>
  `<g transform="translate(0 -3)">` +
  `<text x="-29" y="${(size * 0.35).toFixed(1)}" font-family="${FONT}" font-weight="800" font-size="${size}" fill="${color}" textLength="58" lengthAdjust="spacingAndGlyphs">${txt}</text>` +
  `<rect x="-20" y="${(size * 0.35 + 6).toFixed(1)}" width="40" height="3.2" rx="1.6" fill="${color}"/></g>`;

export default {
  id: 'italian-words',
  name: 'Italian Words',
  added: '2026-12-06', // shows a NEW badge in the picker for a while
  tileBg: '#FBFAF4',
  tileStroke: '#DAD6C6',
  tiles: [[0, 3], [1, 4], [2, 5], [3, 1], [4, 2], [5, 0], [0, 2], [1, 5], [3, 4]],
  symbols: [
    { name: 'Ciao', svg: word('Ciao', '#CE2B37', 26) },
    { name: 'Bravo', svg: word('Bravo', '#009246', 21) },
    { name: 'Piazza', svg: word('Piazza', '#2F6FD0', 18) },
    { name: 'Villa', svg: word('Villa', '#E8871E', 21) },
    { name: 'Spaghetti', svg: word('Spaghetti', '#8A4FB5', 13) },
    { name: 'Cappuccino', svg: word('Cappuccino', '#7A4A2B', 12) },
  ],
};
