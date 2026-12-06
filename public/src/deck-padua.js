// Deck "Padua Ornaments": 6 symbols inspired by architectural ornaments of Padua.
// A deck is pure data: 9 double-sided tiles (pairs of symbol indexes) + 6 symbol drawings.
// Each symbol is drawn centered on (0,0), roughly within -30..30.

const rot = (n) => Array.from({ length: n }, (_, i) => (360 / n) * i);

const kite = (fill, deg) =>
  `<polygon points="0,0 6,-16 0,-30 -6,-16" fill="${fill}" transform="rotate(${deg})"/>`;

const petal = (deg) =>
  `<path d="M0 -6 Q 13 -19 0 -32 Q -13 -19 0 -6Z" transform="rotate(${deg})"/>`;

const blade = (deg) =>
  `<path d="M0 0 C 10 -4 20 -14 12 -30 C 2 -22 -2 -10 0 0Z" transform="rotate(${deg})"/>`;

export default {
  id: 'padua',
  name: 'Padua Ornaments',
  added: '2026-11-20', // shows a NEW badge in the picker for a while
  tileBg: '#F4EBDB',
  tileStroke: '#CDBFA5',
  // Every symbol appears 3 times in total across the 18 faces; no tile has the same symbol on both sides.
  tiles: [[0, 3], [1, 4], [2, 5], [3, 1], [4, 2], [5, 0], [0, 2], [1, 5], [3, 4]],
  symbols: [
    {
      name: 'Spiral',
      svg: `<path d="M0 0 A4 4 0 0 0 -8 0 A12 12 0 0 0 16 0 A20 20 0 0 0 -24 0 A28 28 0 0 0 32 0" transform="translate(-4 -4)" fill="none" stroke="#B8553A" stroke-width="5" stroke-linecap="round"/>`,
    },
    {
      name: 'Star',
      svg:
        [0, 90, 180, 270].map((d) => kite('#2E4A7D', d)).join('') +
        [45, 135, 225, 315].map((d) => kite('#8FA6D0', d)).join(''),
    },
    {
      name: 'Petals',
      svg: `<g fill="#5E8F2E">${[0, 90, 180, 270].map(petal).join('')}<circle r="4" fill="#3F6320"/></g>`,
    },
    {
      name: 'Rosette',
      svg: `<g fill="#C48A1E" stroke="#8A5A0C" stroke-width="1.5"><circle cx="0" cy="-17" r="12"/><circle cx="16.2" cy="-5.3" r="12"/><circle cx="10" cy="13.8" r="12"/><circle cx="-10" cy="13.8" r="12"/><circle cx="-16.2" cy="-5.3" r="12"/><circle r="9" fill="#E0AE4A"/></g>`,
    },
    {
      name: 'Whirl',
      svg: `<g fill="#7A4B8C" stroke="#F4EBDB" stroke-width="1.5">${rot(8).map(blade).join('')}<circle r="4" fill="#F4EBDB" stroke="none"/></g>`,
    },
    {
      name: 'Chain',
      svg: `<g fill="none" stroke="#1E7F86" stroke-width="5"><ellipse cx="-18" rx="11" ry="24"/><ellipse rx="11" ry="24"/><ellipse cx="18" rx="11" ry="24"/><g fill="#1E7F86" stroke="none"><circle cx="-18" r="3"/><circle r="3"/><circle cx="18" r="3"/></g></g>`,
    },
  ],
};
