// Deck "Italian Art": six Italian landmarks, drawn as simple flat icons with a common dark outline.
// Same structure as every deck: 9 double-sided tiles + 6 symbols drawn around (0,0), within about -32..32.

const O = 'stroke="#3E3A4D" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
const row = (n, x0, dx, y, w, h, fill) =>
  [...Array(n).keys()].map((i) => `<path d="M${x0 + i * dx} ${y + h} V${y + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${y + h}Z" fill="${fill}" stroke="none"/>`).join('');

export default {
  id: 'italian-art',
  name: 'Italian Art',
  added: '2026-12-08', // shows a NEW badge in the picker for a while
  tileBg: '#FBF3E4',
  tileStroke: '#E6D3A8',
  tiles: [[0, 3], [1, 4], [2, 5], [3, 1], [4, 2], [5, 0], [0, 2], [1, 5], [3, 4]],
  symbols: [
    {
      name: 'Campanile di San Marco',
      svg: `<g ${O}>
<rect x="-12" y="24" width="24" height="7" fill="#F3E7CF"/>
<rect x="-8" y="-6" width="16" height="30" fill="#C4472E"/>
<g stroke="none" fill="#F3E7CF"><rect x="-1.5" y="2" width="3" height="7" rx="1.4"/><rect x="-1.5" y="13" width="3" height="7" rx="1.4"/></g>
<rect x="-10" y="-17" width="20" height="11" fill="#F3E7CF"/>
${row(3, -8, 5.4, -15, 4, 9, '#3E3A4D')}
<path d="M-10 -17 L0 -29 L10 -17Z" fill="#3FA37A"/>
<circle cx="0" cy="-32" r="2.4" fill="#F2B824" stroke-width="1.6"/>
</g>`,
    },
    {
      name: 'Colosseo',
      svg: `<g ${O}>
<path d="M-30 18 L-30 -9 Q-28 -18 -12 -19 L10 -19 L17 -11 L24 -7 L30 -5 L30 18 Q30 27 0 27 Q-30 27 -30 18Z" fill="#E2B56E"/>
<g stroke="none" fill="#3E3A4D">
${row(6, -25, 8, -12, 4.4, 7, '#3E3A4D')}
${row(6, -25, 8, -1, 4.4, 7, '#3E3A4D')}
${row(6, -25, 8, 10, 4.4, 9, '#3E3A4D')}
</g>
<path d="M-30 -1 H30 M-30 10 H30" fill="none" stroke-width="1.6"/>
</g>`,
    },
    {
      name: 'Torre di Pisa',
      svg: `<g ${O}>
<ellipse cx="0" cy="30" rx="22" ry="3.6" fill="#7FBF5A"/>
<g transform="rotate(7 0 30)">
<rect x="-10" y="-20" width="20" height="50" fill="#F2EEE2"/>
<rect x="-7" y="-30" width="14" height="10" fill="#F2EEE2"/>
<g stroke="none">
${row(3, -8.5, 6, -16, 3.6, 5.5, '#3E3A4D')}
${row(3, -8.5, 6, -6, 3.6, 5.5, '#3E3A4D')}
${row(3, -8.5, 6, 4, 3.6, 5.5, '#3E3A4D')}
${row(3, -8.5, 6, 14, 3.6, 5.5, '#3E3A4D')}
${row(3, -5.5, 4, -28, 2.6, 6, '#3E3A4D')}
</g>
<path d="M-10 -9 H10 M-10 1 H10 M-10 11 H10 M-10 21 H10 M-10 -20 H10" fill="none" stroke-width="1.6"/>
</g>
</g>`,
    },
    {
      name: 'Fontana di Trevi',
      svg: `<g ${O}>
<rect x="-29" y="-14" width="58" height="12" fill="#EFE2C8"/>
<path d="M-12 -14 L0 -27 L12 -14Z" fill="#EFE2C8"/>
<rect x="-29" y="-2" width="58" height="20" fill="#EFE2C8"/>
<path d="M-9 18 V2 a9 9 0 0 1 18 0 V18Z" fill="#8E7F9A"/>
<g stroke-width="1.6" fill="#F8F3E6"><rect x="-23" y="-2" width="5" height="20"/><rect x="-15" y="-2" width="5" height="20" /><rect x="10" y="-2" width="5" height="20"/><rect x="18" y="-2" width="5" height="20"/></g>
<path d="M-31 18 H31 V27 Q0 34 -31 27Z" fill="#3E9AD6"/>
<path d="M-5 18 L-8 27 H8 L5 18Z" fill="#BEE5FA" stroke="none"/>
<path d="M-22 25 Q-18 22 -14 25 M14 25 Q18 22 22 25" fill="none" stroke="#DFF2FC" stroke-width="1.6"/>
</g>`,
    },
    {
      name: 'Santa Maria del Fiore',
      svg: `<g ${O}>
<rect x="-25" y="21" width="50" height="9" fill="#F3E8DE"/>
<rect x="-18" y="8" width="36" height="13" fill="#F3E8DE"/>
<path d="M-18 14.5 H18" fill="none" stroke="#4E9A6B" stroke-width="3"/>
<path d="M-18 8 C-18 -12 -7 -19 0 -22 C7 -19 18 -12 18 8Z" fill="#DC5A2B"/>
<path d="M0 -22 C-8 -14 -9 -4 -9 8 M0 -22 C8 -14 9 -4 9 8 M0 -22 V8" fill="none" stroke="#F3E8DE" stroke-width="1.8"/>
<rect x="-3.4" y="-31" width="6.8" height="9" fill="#F3E8DE"/>
<circle cx="0" cy="-33.5" r="2.2" fill="#F2B824" stroke-width="1.6"/>
</g>`,
    },
    {
      name: 'Madonnina',
      svg: `<g ${O}>
<rect x="-24" y="22" width="48" height="8" fill="#F3ECEF"/>
<path d="M-24 22 L-19 -4 L-14 22Z M14 22 L19 -4 L24 22Z" fill="#F3ECEF"/>
<path d="M-15 22 L-10 4 L-5 22Z M5 22 L10 4 L15 22Z" fill="#F3ECEF"/>
<path d="M-6 22 L0 -12 L6 22Z" fill="#FBF6F7"/>
<g fill="#F2B824">
<path d="M-4.6 -13 L0 -24 L4.6 -13Z"/>
<path d="M-9 -22 L0 -19 L9 -22 L0 -16Z" stroke-width="1.8"/>
<circle cx="0" cy="-27.5" r="3.2"/>
</g>
<path d="M-12 -32 L-8 -29 M12 -32 L8 -29 M0 -36 V-33" fill="none" stroke="#F2B824" stroke-width="2"/>
</g>`,
    },
  ],
};
