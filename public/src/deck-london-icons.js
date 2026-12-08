// Deck "London Icons": six London landmarks, drawn as simple flat icons with a common dark outline.
// Same structure as every deck: 9 double-sided tiles + 6 symbols drawn around (0,0), within about -32..32.

const O = 'stroke="#2F3447" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
const rep = (n, f) => [...Array(n).keys()].map(f).join('');

export default {
  id: 'london-icons',
  name: 'London Icons',
  added: '2026-12-08', // shows a NEW badge in the picker for a while
  tileBg: '#F4F6FA',
  tileStroke: '#CBD3E3',
  tiles: [[0, 3], [1, 4], [2, 5], [3, 1], [4, 2], [5, 0], [0, 2], [1, 5], [3, 4]],
  symbols: [
    {
      name: 'Big Ben',
      svg: `<g ${O}>
<rect x="-11" y="25" width="22" height="6" fill="#D9B46A"/>
<rect x="-8" y="-6" width="16" height="31" fill="#E2C07C"/>
<g stroke="none" fill="#2F3447"><rect x="-1.4" y="2" width="2.8" height="7" rx="1.4"/><rect x="-1.4" y="13" width="2.8" height="7" rx="1.4"/></g>
<rect x="-11" y="-22" width="22" height="16" fill="#D9B46A"/>
<circle cx="0" cy="-14" r="7" fill="#FFFDF2"/>
<path d="M0 -14 V-19 M0 -14 L3.6 -12" fill="none" stroke-width="1.6"/>
<path d="M-11 -22 L0 -35 L11 -22Z" fill="#4C6A9C"/>
<path d="M0 -35 V-39" stroke="#F2B824" stroke-width="2.4" fill="none"/>
</g>`,
    },
    {
      name: 'Tower Bridge',
      svg: `<g ${O}>
<path d="M-30 -3 Q-20 6 -16 12 M30 -3 Q20 6 16 12" fill="none" stroke-width="1.8"/>
<rect x="-10" y="-9" width="20" height="5" fill="#B9C9EA"/>
<rect x="-31" y="13" width="62" height="5" fill="#E9EEF8"/>
<rect x="-24" y="-12" width="13" height="38" fill="#6F93D0"/>
<rect x="11" y="-12" width="13" height="38" fill="#6F93D0"/>
<path d="M-26 -12 L-17.5 -26 L-9 -12Z M9 -12 L17.5 -26 L26 -12Z" fill="#2F4F8F"/>
<g stroke="none" fill="#2F3447"><rect x="-19.4" y="-4" width="3.8" height="7" rx="1.9"/><rect x="15.6" y="-4" width="3.8" height="7" rx="1.9"/></g>
<path d="M-32 27 Q-24 23 -16 27 T0 27 T16 27 T32 27 V32 H-32Z" fill="#53B2E3"/>
</g>`,
    },
    {
      name: 'London Eye',
      svg: `<g ${O}>
<path d="M-3 -2 L-14 31 H-6 L0 9 L6 31 H14 L3 -2Z" fill="#8393B3"/>
<circle cx="0" cy="-4" r="25" fill="#EAF5FB" fill-opacity=".55"/>
<circle cx="0" cy="-4" r="20" fill="none" stroke-width="1.4"/>
<path d="M0 -29 V21 M-25 -4 H25 M-17.7 -21.7 L17.7 13.7 M17.7 -21.7 L-17.7 13.7" fill="none" stroke-width="1.2"/>
${rep(12, (i) => { const a = (i * 30 * Math.PI) / 180; return `<circle cx="${(25 * Math.sin(a)).toFixed(1)}" cy="${(-4 - 25 * Math.cos(a)).toFixed(1)}" r="3" fill="#3FA7D6" stroke-width="1.6"/>`; })}
<circle cx="0" cy="-4" r="3" fill="#F2B824" stroke-width="1.6"/>
</g>`,
    },
    {
      name: 'St Paul\'s Cathedral',
      svg: `<g ${O}>
<rect x="-27" y="19" width="54" height="11" fill="#DADCE4"/>
<rect x="-27" y="9" width="10" height="10" fill="#DADCE4"/><rect x="17" y="9" width="10" height="10" fill="#DADCE4"/>
<path d="M-27 9 Q-22 1 -17 9Z M17 9 Q22 1 27 9Z" fill="#9AA4BC"/>
<rect x="-13" y="7" width="26" height="12" fill="#E6E7EE"/>
<path d="M-8 7 V19 M-2.7 7 V19 M2.7 7 V19 M8 7 V19" fill="none" stroke-width="1.5"/>
<path d="M-13 7 C-13 -15 13 -15 13 7Z" fill="#A9B3CB"/>
<path d="M-6 -4 C-5 -9 5 -9 6 -4" fill="none" stroke-width="1.5"/>
<rect x="-3" y="-23" width="6" height="9" fill="#E6E7EE"/>
<circle cx="0" cy="-26" r="2.6" fill="#F2B824" stroke-width="1.6"/>
<path d="M0 -28.6 V-34 M-2.6 -31.6 H2.6" fill="none" stroke="#F2B824" stroke-width="2"/>
</g>`,
    },
    {
      name: 'The Shard',
      svg: `<g ${O}>
<rect x="-14" y="28" width="28" height="3.5" fill="#B5BCCC"/>
<path d="M0 -35 L-10 28 H10Z" fill="#8FC7E6"/>
<path d="M0 -35 L-3.4 28 M0 -35 L3.6 28" fill="none" stroke-width="1.4"/>
<path d="M-8.5 14 H8.5 M-6.5 0 H6.5 M-4.4 -14 H4.4" fill="none" stroke-width="1.4"/>
<path d="M0 -35 L-4 -3 L-10 28 Z" fill="#fff" fill-opacity=".3" stroke="none"/>
</g>`,
    },
    {
      name: 'Red bus',
      svg: `<g ${O}>
<rect x="-28" y="-16" width="56" height="34" rx="5" fill="#D8302B"/>
<path d="M-28 2 H28" fill="none" stroke-width="1.8"/>
<g stroke-width="1.6" fill="#CFE9F6">${rep(5, (i) => `<rect x="${-24 + i * 9.4}" y="-12" width="7.4" height="9" rx="1.4"/>`)}${rep(4, (i) => `<rect x="${-24 + i * 9.4}" y="6" width="7.4" height="8" rx="1.4"/>`)}<rect x="15" y="6" width="9" height="12" rx="1.4"/></g>
<rect x="-28" y="14" width="56" height="4" fill="#B3221E" stroke="none"/>
<circle cx="-16" cy="20" r="5.6" fill="#2F3447"/><circle cx="16" cy="20" r="5.6" fill="#2F3447"/>
<circle cx="-16" cy="20" r="1.8" fill="#C9CEDB" stroke="none"/><circle cx="16" cy="20" r="1.8" fill="#C9CEDB" stroke="none"/>
</g>`,
    },
  ],
};
