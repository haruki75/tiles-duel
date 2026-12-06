// Deck "Tommy Rava": six little animals redrawn in marker style from drawings by Tommy.
// Same structure as every deck: 9 double-sided tiles + 6 symbols drawn around (0,0), within about -32..32.

export default {
  id: 'tommy-rava',
  name: 'Tommy Rava',
  added: '2026-12-06', // shows a NEW badge in the picker for a while
  tileBg: '#F7F4EC',
  tileStroke: '#D6CDB8',
  tiles: [[0, 3], [1, 4], [2, 5], [3, 1], [4, 2], [5, 0], [0, 2], [1, 5], [3, 4]],
  symbols: [
    {
      name: 'Snail',
      svg: `<g transform="translate(-2 0)">
<ellipse cx="0" cy="19" rx="29" ry="4" fill="#9A9A9A"/>
<path d="M16 17 Q 19 0 22 -22 M23 17 Q 28 4 31 -14" stroke="#9A9A9A" stroke-width="3" fill="none" stroke-linecap="round"/>
<ellipse cx="-4" cy="-4" rx="17" ry="19" fill="#FF8A1F"/>
<path d="M0 0 A2 2 0 0 0 -4 0 A6 6 0 0 0 8 0 A10 10 0 0 0 -12 0" transform="translate(-2 -2)" fill="none" stroke="#111" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="22" cy="-23" r="3.5" fill="#F4F4F0" stroke="#2B9A2B" stroke-width="2"/><circle cx="22.5" cy="-23" r="1.3" fill="#111"/>
<circle cx="31" cy="-16" r="3.5" fill="#F4F4F0" stroke="#2B9A2B" stroke-width="2"/><circle cx="31.5" cy="-16" r="1.3" fill="#111"/>
</g>`,
    },
    {
      name: 'Beetle',
      svg: `<g transform="translate(-2 0)">
<ellipse cx="12" cy="-7" rx="8" ry="11" fill="#FF1F1F" transform="rotate(15 12 -7)"/>
<ellipse cx="14" cy="9" rx="8" ry="10" fill="#E83030"/>
<ellipse cx="-4" cy="3" rx="17" ry="18" fill="#111"/>
<ellipse cx="-5" cy="3" rx="10" ry="14" fill="#4DEB00"/>
<path d="M-5 -14 L-7 -30" stroke="#6BB4CC" stroke-width="4" stroke-linecap="round"/>
<path d="M-12 18 L-13 31 M-3 20 L-3 31 M6 17 L10 28 M13 0 L29 -3" stroke="#111" stroke-width="2.8" stroke-linecap="round" fill="none"/>
</g>`,
    },
    {
      name: 'Bee',
      svg: `<g transform="translate(0 2)">
<path d="M-3 -6 Q -18 -22 -30 -27 M3 -6 Q 18 -22 30 -27 M-5 -4 Q -20 -14 -28 -16 M5 -4 Q 20 -14 28 -16" stroke="#2DA8E0" stroke-width="3.5" fill="none" stroke-linecap="round"/>
<path d="M-10 4 L-30 4 M10 8 L28 14 M-9 18 L-22 29 M9 20 L22 29" stroke="#E8702A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<ellipse cx="0" cy="10" rx="10" ry="18" fill="#F7CE22"/>
<path d="M-8 6 L8 8 M-9 13 L9 15 M-8 20 L7 22" stroke="#111" stroke-width="2.5" stroke-linecap="round"/>
<ellipse cx="0" cy="-8" rx="9" ry="8" fill="#111"/>
<circle cx="-6" cy="-14" r="5" fill="none" stroke="#5B7A3A" stroke-width="3"/>
<circle cx="6" cy="-14" r="5" fill="none" stroke="#5B7A3A" stroke-width="3"/>
</g>`,
    },
    {
      name: 'Penguin',
      svg: `<g transform="translate(-2 2)">
<path d="M14 2 L29 2 M-14 6 L-28 8 M-5 22 L-5 31 M5 22 L5 31 M-10 28 L0 28 M0 28 L10 28" stroke="#222" stroke-width="2.6" stroke-linecap="round" fill="none"/>
<ellipse cx="0" cy="0" rx="14" ry="22" fill="#FBF8F1" stroke="#222" stroke-width="2.8"/>
<ellipse cx="-3" cy="6" rx="7" ry="13" fill="#B7B8C6"/>
<ellipse cx="2" cy="-13" rx="10" ry="8" fill="#F0E010"/>
<ellipse cx="4" cy="-13" rx="2.5" ry="4" fill="#0B3B2A"/>
<path d="M9 -17 L31 -29" stroke="#F43" stroke-width="5" stroke-linecap="round"/>
</g>`,
    },
    {
      name: 'Heron',
      svg: `<g transform="translate(2 0)">
<path d="M-3 -6 Q -5 10 -3 24 M2 -6 Q 4 10 2 24" stroke="#9BAA78" stroke-width="3.2" fill="none" stroke-linecap="round"/>
<path d="M-3 14 L-3 30 M2 14 L3 31" stroke="#A97C50" stroke-width="3.5" stroke-linecap="round"/>
<polygon points="-9,-13 -31,-10 -9,-5" fill="#2EA8E0"/>
<ellipse cx="-4" cy="-16" rx="8" ry="8" fill="#fff" stroke="#8E9A6B" stroke-width="1.8"/>
<ellipse cx="6" cy="-15" rx="8" ry="9" fill="#fff" stroke="#8E9A6B" stroke-width="1.8"/>
<circle cx="-6" cy="-17" r="1.6" fill="#222"/><circle cx="6" cy="-16" r="1.6" fill="#222"/>
</g>`,
    },
    {
      name: 'Fly',
      svg: `<g transform="translate(0 1)">
<path d="M0 -12 C -12 -16 -13 -30 -2 -30 C 4 -26 4 -16 0 -12Z M0 -12 C 6 -22 18 -28 22 -20 C 22 -12 10 -10 0 -12Z" fill="none" stroke="#B8B2A5" stroke-width="2.5" stroke-linejoin="round"/>
<circle cx="-3" cy="-17" r="1.5" fill="#2A2A3A"/><circle cx="9" cy="-19" r="1.5" fill="#2A2A3A"/>
<path d="M-14 -2 L14 -1 M-15 5 L15 4 M-14 11 L14 10" stroke="#E8702A" stroke-width="2.5" stroke-linecap="round"/>
<path d="M0 -14 L0 22" stroke="#F5A800" stroke-width="3.5" stroke-linecap="round"/>
<path d="M-2 8 C -17 14 -15 30 -9 29 C -3 28 2 14 2 8" fill="none" stroke="#2DAAE3" stroke-width="3" stroke-linecap="round"/>
<path d="M-4 1 L4 0 M-4 7 L4 6 M-4 13 L4 12" stroke="#111" stroke-width="2.5" stroke-linecap="round"/>
</g>`,
    },
  ],
};
