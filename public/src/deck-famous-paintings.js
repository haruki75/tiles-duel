// Deck "Famous Paintings": six cartoon-style illustrations supplied by the game's author (raster, shipped in public/art/).
// Same structure as every deck: 9 double-sided tiles + 6 symbols drawn around (0,0), within about -32..32.
// Each symbol is an <image> about 70 units wide; the pictures carry their own frame on a white background.

const img = (file) => `<image href="art/${file}.webp" x="-35" y="-35" width="70" height="70"/>`;

export default {
  id: 'famous-paintings',
  name: 'Famous Paintings',
  inspired: 'Inspired by the masters', // shown under the name in the picker
  added: '2026-12-08', // shows a NEW badge in the picker for a while
  tileBg: '#FFFFFF',
  tileStroke: '#E4DFD2',
  tiles: [[0, 3], [1, 4], [2, 5], [3, 1], [4, 2], [5, 0], [0, 2], [1, 5], [3, 4]],
  symbols: [
    { name: 'Mona Lisa', svg: img('mona') },
    { name: 'The Scream', svg: img('scream') },
    { name: 'The Great Wave', svg: img('wave') },
    { name: 'Van Gogh', svg: img('vangogh') },
    { name: 'Starry Night', svg: img('starry') },
    { name: 'Pearl Earring', svg: img('pearl') },
  ],
};
