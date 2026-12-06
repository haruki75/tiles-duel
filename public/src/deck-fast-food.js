// Deck "Fast Food": six cartoon fast-food items with a common dark-brown outline.
// Same structure as every deck: 9 double-sided tiles + 6 symbols drawn around (0,0), within about -32..32.

const O = 'stroke="#4A3426" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';

export default {
  id: 'fast-food',
  name: 'Fast Food',
  added: '2026-12-06', // shows a NEW badge in the picker for a while
  tileBg: '#FFF7E3',
  tileStroke: '#EAD8A6',
  tiles: [[0, 3], [1, 4], [2, 5], [3, 1], [4, 2], [5, 0], [0, 2], [1, 5], [3, 4]],
  symbols: [
    {
      name: 'Burger',
      svg: `<g transform="translate(0 -2)" ${O}>
<path d="M-26 17 L26 17 Q26 27 14 27 L-14 27 Q-26 27 -26 17Z" fill="#D98A3D"/>
<rect x="-27" y="12" width="54" height="5" rx="2.5" fill="#E5412D"/>
<rect x="-28" y="3" width="56" height="10" rx="5" fill="#7A4A2B"/>
<path d="M-27 -1 L27 -1 L22 8 L13 2 L0 9 L-13 2 L-22 8Z" fill="#FFD23F"/>
<path d="M-28 -4 Q-23 4 -18 -4 Q-13 4 -8 -4 Q-3 4 2 -4 Q7 4 12 -4 Q17 4 22 -4 Q25 1 28 -4 L28 -1 L-28 -1Z" fill="#6BBF3B"/>
<path d="M-26 -4 C-26 -28 26 -28 26 -4Z" fill="#D98A3D"/>
<g fill="#FFF1CC" stroke="none"><ellipse cx="-10" cy="-16" rx="2.6" ry="1.6" transform="rotate(-20 -10 -16)"/><ellipse cx="2" cy="-20" rx="2.6" ry="1.6"/><ellipse cx="12" cy="-15" rx="2.6" ry="1.6" transform="rotate(20 12 -15)"/><ellipse cx="-1" cy="-11" rx="2.6" ry="1.6"/></g>
</g>`,
    },
    {
      name: 'Hot dog',
      svg: `<g transform="rotate(-18)" ${O}>
<rect x="-30" y="-2" width="60" height="18" rx="9" fill="#E8B25A"/>
<rect x="-33" y="-9" width="66" height="13" rx="6.5" fill="#C9442E"/>
<path d="M-26 -3 L-20 -8 L-14 -2 L-8 -8 L-2 -2 L4 -8 L10 -2 L16 -8 L22 -3" fill="none" stroke="#FFD21F" stroke-width="3.4"/>
<rect x="-30" y="3" width="60" height="14" rx="7" fill="#F0C06A"/>
</g>`,
    },
    {
      name: 'Fries',
      svg: `<g ${O}>
<rect x="-15" y="-22" width="6" height="32" rx="1.5" fill="#FFD34A" transform="rotate(-9 -12 -6)"/>
<rect x="-9" y="-29" width="6" height="36" rx="1.5" fill="#FFD34A" transform="rotate(-3 -6 -10)"/>
<rect x="9" y="-24" width="6" height="32" rx="1.5" fill="#FFD34A" transform="rotate(10 12 -8)"/>
<rect x="3" y="-30" width="6" height="36" rx="1.5" fill="#FFD34A" transform="rotate(4 6 -12)"/>
<rect x="-3" y="-26" width="6" height="34" rx="1.5" fill="#FFE070"/>
<path d="M-17 6 L17 6 L12 31 L-12 31Z" fill="#E5382B"/>
<path d="M-14.4 15 L14.4 15 L13.5 21 L-13.5 21Z" fill="#FFF7E3" stroke="none"/>
</g>`,
    },
    {
      name: 'Ketchup',
      svg: `<g ${O}>
<path d="M-4 -22 L4 -22 L0 -31Z" fill="#FFFDF5"/>
<rect x="-6" y="-22" width="12" height="9" rx="2" fill="#FFFDF5"/>
<path d="M-6 -13 L6 -13 C6 -6 14 -4 14 4 L14 24 Q14 30 8 30 L-8 30 Q-14 30 -14 24 L-14 4 C-14 -4 -6 -6 -6 -13Z" fill="#D8311F"/>
<rect x="-10" y="5" width="20" height="16" rx="3" fill="#FFF4E0"/>
<circle cx="0" cy="14" r="4.4" fill="#E5412D" stroke-width="1.6"/>
<path d="M0 9.6 Q3 8 4 10 Q1 11 0 9.6Z" fill="#6BBF3B" stroke-width="1.2"/>
<path d="M-10.5 -2 L-10.5 2" stroke="#FF9A8A" stroke-width="2.4" fill="none"/>
</g>`,
    },
    {
      name: 'Soda',
      svg: `<g ${O}>
<path d="M5 -17 L9 -31 L18 -31" fill="none" stroke="#E5382B" stroke-width="3.6"/>
<path d="M-14 -9 L14 -9 L10 30 L-10 30Z" fill="#3C8DEB"/>
<path d="M-12.6 3 L12.6 3 L11.6 14 L-11.6 14Z" fill="#FFF7E3" stroke="none"/>
<circle cx="0" cy="8.5" r="3" fill="#E5382B" stroke="none"/>
<rect x="-17" y="-16" width="34" height="8" rx="4" fill="#2A6BC4"/>
</g>`,
    },
    {
      name: 'Pizza',
      svg: `<g transform="translate(0 1)" ${O}>
<path d="M-24 -13 L24 -13 L0 30Z" fill="#FFD23F"/>
<path d="M-28 -20 Q0 -33 28 -20 L24 -11 Q0 -22 -24 -11Z" fill="#D98A3D"/>
<g fill="#D6362B" stroke-width="1.6"><circle cx="-8" cy="-5" r="4.6"/><circle cx="8" cy="-3" r="4.2"/><circle cx="0" cy="11" r="3.8"/></g>
</g>`,
    },
  ],
};
