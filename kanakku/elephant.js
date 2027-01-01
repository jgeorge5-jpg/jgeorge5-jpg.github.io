/* The elephant behind the bar. She wears a nettipattam, the gold forehead piece of Kerala's festival elephants, and her face tells how the week is going. */
const dome = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#F6A800"/><circle cx="${x}" cy="${y}" r="${r * .72}" fill="#FFD24A"/><circle cx="${x - r * .24}" cy="${y - r * .28}" r="${r * .26}" fill="#FFF3C4"/>`;
const row = (y, n, w, r) => Array.from({ length: n }, (_, i) => dome(120 + (n === 1 ? 0 : -w / 2 + w * i / (n - 1)), y, r)).join('');
const eye = (x, d) => `<g class="eye" style="transform-origin:${x}px 112px"><g class="open"><ellipse cx="${x}" cy="112" rx="8.500" ry="10" fill="#2A1230"/><circle cx="${x + 2.800}" cy="107.500" r="3.200" fill="#fff"/><circle cx="${x - 2.500}" cy="115" r="1.500" fill="#fff" opacity=".8"/></g><path class="glad" d="M${x - 9} 114q9-11 18 0" fill="none" stroke="#2A1230" stroke-width="4.200" stroke-linecap="round"/><path class="lid" d="M${x - 10} 111q10 8 20 0" fill="none" stroke="#2A1230" stroke-width="4" stroke-linecap="round"/><path class="brow" d="M${x - 9} ${95 + d * 3.500}l18 ${d * -7}" stroke="#4C527E" stroke-width="4" stroke-linecap="round"/></g>`;
export const elephant = (mood = 'ok') => `<svg class="ele" data-mood="${mood}" viewBox="0 0 240 226" aria-hidden="true">
<g class="body">
<g class="ear l"><path d="M76 66C50 34 14 42 7 84c-7 42 8 84 36 88 20 3 33-14 38-34z" fill="#7C86B8"/><path d="M68 78C50 56 25 62 20 92c-5 32 7 62 26 65 13 2 21-10 25-26z" fill="#F2A2B8"/></g>
<g class="ear r"><path d="M164 66c26-32 62-24 69 18 7 42-8 84-36 88-20 3-33-14-38-34z" fill="#717BAE"/><path d="M172 78c18-22 43-16 48 14 5 32-7 62-26 65-13 2-21-10-25-26z" fill="#E98FA8"/></g>
<path d="M62 100C55 54 82 24 104 27c7 1 11 5 16 5s9-4 16-5c22-3 49 27 42 73-3 24-9 42-23 54-9 8-61 8-70 0-14-12-20-30-23-54z" fill="#949DCB"/>
<path d="M178 100c7-46-20-76-42-73-7 1-11 5-16 5v128c16 0 31-2 35-6 14-12 20-30 23-54z" fill="#8790C1"/>
<circle cx="79" cy="130" r="10" fill="#F58FB0" opacity=".75"/><circle cx="161" cy="130" r="10" fill="#F58FB0" opacity=".75"/>
<path d="M93 143c-11 9-14 22-7 34 3-11 10-18 20-22z" fill="#fff"/><path d="M147 143c11 9 14 22 7 34-3-11-10-18-20-22z" fill="#F0ECF4"/>
<g class="trunk"><path d="M99 122c-3 26-5 48-1 66 4 20 18 33 36 29 16-3 23-17 17-29-4-8-15-8-18 0-2 5-6 6-8 1-5-13 9-36 14-67z" fill="#949DCB"/><path d="M120 122h19c-5 31-19 54-14 67 2 5 6 4 8-1 3-8 14-8 18 0 6 12-1 26-17 29-5 1-10 1-14-1 9-5 9-12 3-20-9-12-3-44-3-74z" fill="#8790C1"/><path d="M102 150q14 6 29 1M100 166q12 6 26 2M101 182q11 5 22 1" fill="none" stroke="#717BAE" stroke-width="3" stroke-linecap="round"/></g>
<g class="net"><path d="M83 47c9-9 23-14 37-14s28 5 37 14c4 32-9 66-37 96-28-30-41-64-37-96z" fill="#8A0F3E"/><path d="M83 47c9-9 23-14 37-14s28 5 37 14c4 32-9 66-37 96-28-30-41-64-37-96z" fill="none" stroke="#FFC02E" stroke-width="6" stroke-linejoin="round"/>${row(49, 5, 54, 6.200)}${row(64, 4, 42, 6.200)}${dome(120, 84, 12.500)}${dome(99, 82, 5.400)}${dome(141, 82, 5.400)}${row(104, 3, 24, 5)}${row(119, 1, 0, 5.600)}<circle cx="120" cy="84" r="4.500" fill="#1F8A3B"/></g>
${eye(84, 1)}${eye(156, -1)}
<g class="sweat"><path d="M186 62c5 7 8 11 8 16a8 8 0 0 1-16 0c0-5 3-9 8-16z" fill="#7CD4F5"/></g>
<g class="ouch" transform="rotate(24 160 44)"><rect x="140" y="36" width="42" height="17" rx="8.500" fill="#F6D9B5"/><rect x="153" y="37.500" width="16" height="14" rx="3" fill="#E9BE8F"/></g>
</g></svg>`;
