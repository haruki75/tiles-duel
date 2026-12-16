// Deck "Xmas": six cartoon Christmas symbols with a common dark outline.
// Same structure as every deck: 9 double-sided tiles + 6 symbols drawn around (0,0), within about -32..32.

const O = 'stroke="#3B2A22" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';

export default {
  id: 'xmas',
  name: 'Xmas',
  added: '2026-12-16', // shows a NEW badge in the picker for a while
  tileBg: '#F4F8F6',
  tileStroke: '#C9DAD2',
  tiles: [[0, 3], [1, 4], [2, 5], [3, 1], [4, 2], [5, 0], [0, 2], [1, 5], [3, 4]],
  symbols: [
    {
      name: 'Christmas tree',
      svg: `<g ${O}>
<rect x="-5" y="21" width="10" height="9" rx="1.5" fill="#8A5A36"/>
<path d="M0 -29 L15 -9 L8 -9 L21 8 L11 8 L26 23 L-26 23 L-11 8 L-21 8 L-8 -9 L-15 -9Z" fill="#2F9E4F"/>
<path d="M0 -34 L3 -28 L9 -28 L4 -24 L6 -18 L0 -22 L-6 -18 L-4 -24 L-9 -28 L-3 -28Z" fill="#FFD23F" transform="translate(0 4) scale(.8)"/>
<g stroke-width="1.6"><circle cx="-6" cy="-3" r="3.2" fill="#E5412D"/><circle cx="7" cy="4" r="3.2" fill="#3F8FE0"/><circle cx="-10" cy="15" r="3.2" fill="#FFD23F"/><circle cx="9" cy="17" r="3.2" fill="#E5412D"/><circle cx="1" cy="10" r="3" fill="#FFD23F"/></g>
</g>`,
    },
    {
      name: 'Gift',
      svg: `<g ${O}>
<rect x="-24" y="-4" width="48" height="30" rx="3" fill="#E5412D"/>
<rect x="-6" y="-4" width="12" height="30" fill="#FFD23F"/>
<rect x="-27" y="-13" width="54" height="11" rx="3" fill="#F25B47"/>
<rect x="-6" y="-13" width="12" height="11" fill="#FFD23F"/>
<path d="M0 -13 C-6 -30 -22 -26 -14 -17 C-10 -13 -3 -13 0 -13Z" fill="#FFD23F"/>
<path d="M0 -13 C6 -30 22 -26 14 -17 C10 -13 3 -13 0 -13Z" fill="#FFD23F"/>
</g>`,
    },
    {
      name: 'Snowman',
      svg: `<g ${O}>
<circle cx="0" cy="17" r="14" fill="#FFFFFF"/>
<circle cx="0" cy="-1" r="10.5" fill="#FFFFFF"/>
<circle cx="0" cy="-17" r="8.5" fill="#FFFFFF"/>
<rect x="-9" y="-31" width="18" height="11" rx="2" fill="#3B3B4F"/>
<rect x="-13" y="-22" width="26" height="4" rx="2" fill="#3B3B4F"/>
<path d="M-9 -10 Q0 -6 9 -10 L9 -6 Q0 -2 -9 -6Z" fill="#E5412D"/>
<path d="M0 -17 L10 -15 L0 -13Z" fill="#F28C28" stroke-width="1.6"/>
<g stroke="none" fill="#3B2A22"><circle cx="-3.5" cy="-19" r="1.3"/><circle cx="3.5" cy="-19" r="1.3"/><circle cx="0" cy="3" r="1.4"/><circle cx="0" cy="10" r="1.4"/><circle cx="0" cy="17" r="1.4"/></g>
</g>`,
    },
    {
      name: 'Bell',
      svg: `<g ${O}>
<path d="M0 -24 C-17 -24 -17 -4 -20 8 C-21 13 -25 15 -25 19 L25 19 C25 15 21 13 20 8 C17 -4 17 -24 0 -24Z" fill="#FFC21F"/>
<path d="M-10 -14 C-13 -6 -13 4 -15 12" fill="none" stroke="#FFF2B0" stroke-width="3"/>
<circle cx="0" cy="25" r="5" fill="#E0A018"/>
<circle cx="0" cy="-27" r="3" fill="#E0A018"/>
<path d="M-8 -22 C-18 -34 -4 -36 0 -28 C4 -36 18 -34 8 -22Z" fill="#E5412D" transform="translate(0 2) scale(.7)"/>
</g>`,
    },
    {
      name: 'Stocking',
      svg: `<g ${O}>
<rect x="-12" y="-28" width="24" height="10" rx="3" fill="#FFFFFF"/>
<path d="M-10 -18 L10 -18 L10 4 L22 14 C27 20 20 29 13 25 L-10 9Z" fill="#E5412D"/>
<path d="M-10 6 L10 6 L10 12 L-10 12Z" fill="#2F9E4F" stroke="none" transform="translate(0 -6)"/>
<path d="M-8 -4 L10 -4" stroke="#FFFFFF" stroke-width="4" fill="none"/>
<path d="M-8 6 L10 6" stroke="#FFFFFF" stroke-width="4" fill="none"/>
<path d="M10 14 C16 18 21 22 18 26" fill="none" stroke="#FFFFFF" stroke-width="3.4"/>
</g>`,
    },
    {
      name: 'Gingerbread man',
      svg: `<g ${O}>
<path d="M0 -29 C-9 -29 -11 -17 -5 -13 C-10 -13 -20 -13 -27 -8 C-31 -4 -26 3 -21 1 L-9 -2 C-8 5 -14 14 -16 22 C-17 28 -9 30 -5 25 L0 17 L5 25 C9 30 17 28 16 22 C14 14 8 5 9 -2 L21 1 C26 3 31 -4 27 -8 C20 -13 10 -13 5 -13 C11 -17 9 -29 0 -29Z" fill="#C98A4B"/>
<g stroke="none" fill="#3B2A22"><circle cx="-3" cy="-21" r="1.5"/><circle cx="3" cy="-21" r="1.5"/></g>
<path d="M-3 -16 Q0 -14 3 -16" fill="none" stroke-width="1.6"/>
<g stroke="none"><circle cx="0" cy="-6" r="2.2" fill="#E5412D"/><circle cx="0" cy="2" r="2.2" fill="#2F9E4F"/><circle cx="0" cy="10" r="2.2" fill="#E5412D"/></g>
<path d="M-26 -5 Q-23 -2 -20 -4 M26 -5 Q23 -2 20 -4 M-13 21 Q-10 24 -7 22 M13 21 Q10 24 7 22" fill="none" stroke="#FFFFFF" stroke-width="2.4"/>
</g>`,
    },
  ],
};
