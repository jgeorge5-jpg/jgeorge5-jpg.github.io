/* A flower carpet (pookalam). Every dish she cooks adds one ring, and the kind of food picks the flower. */
export const FLOWER = {
  kerala:  {a:'#FFB11B', b:'#F47B00', c:'#FFD766', name:'marigold'},
  italian: {a:'#E5391C', b:'#A01D0B', c:'#FF7B52', name:'poppy'},
  mexican: {a:'#D41E83', b:'#8B0E54', c:'#FF79B8', name:'dahlia'},
  american:{a:'#2F6FDB', b:'#173F8F', c:'#8DB6FF', name:'cornflower'},
  mine:    {a:'#3E9B4F', b:'#1B5E33', c:'#9BD39A', name:'leaf'},
};
const TWIN = { // the same kind of food twice in a row gets its second shade, so every dish still shows as its own ring
  kerala:{a:'#FFD02E', b:'#F59B00', c:'#FFF0B0'}, italian:{a:'#F2694A', b:'#C22E12', c:'#FFC2AE'}, mexican:{a:'#F062A8', b:'#B3146C', c:'#FFD0E6'}, american:{a:'#6FA4F5', b:'#2558B8', c:'#DCE9FF'}, mine:{a:'#7BBF6A', b:'#2F7D42', c:'#DDF2D2'}};
const P = Math.PI, f = n => +n.toFixed(2);
// petals are drawn pointing up from (0,0), l long and w wide
const SHAPE = {
  kerala(l, w, c) { // a small ruffled marigold head
    const r = w * .54, n = 9; let d = '', d2 = '';
    for (let i = 0; i < n; i++) { const a = i / n * 2 * P, b = (i + 1) / n * 2 * P, m = (a + b) / 2, q = r * 1.36; d += (i ? '' : `M${f(r * Math.sin(a))} ${f(-r * Math.cos(a))}`) + `Q${f(q * Math.sin(m))} ${f(-q * Math.cos(m))} ${f(r * Math.sin(b))} ${f(-r * Math.cos(b))}`; }
    for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * P, b = (i + 1) / 7 * 2 * P, m = (a + b) / 2, r2 = r * .56, q = r2 * 1.4; d2 += (i ? '' : `M${f(r2 * Math.sin(a))} ${f(-r2 * Math.cos(a))}`) + `Q${f(q * Math.sin(m))} ${f(-q * Math.cos(m))} ${f(r2 * Math.sin(b))} ${f(-r2 * Math.cos(b))}`; }
    return `<g transform="translate(0 ${f(-l / 2)})"><path d="${d}Z" fill="${c.a}"/><path d="${d2}Z" fill="${c.b}"/><circle r="${f(r * .2)}" fill="${c.c}"/></g>`;
  },
  italian(l, w, c) { const h = w / 2; return `<path d="M0 0C${f(-h * 1.5)} ${f(-l * .35)} ${f(-h * 1.35)} ${f(-l * 1.02)} ${f(-h * .32)} ${f(-l * .98)}Q0 ${f(-l * .95)} 0 ${f(-l * .86)}Q0 ${f(-l * .95)} ${f(h * .32)} ${f(-l * .98)}C${f(h * 1.35)} ${f(-l * 1.02)} ${f(h * 1.5)} ${f(-l * .35)} 0 0Z" fill="${c.a}"/><path d="M0 0C${f(-h * .9)} ${f(-l * .2)} ${f(-h * .6)} ${f(-l * .5)} 0 ${f(-l * .56)}C${f(h * .6)} ${f(-l * .5)} ${f(h * .9)} ${f(-l * .2)} 0 0Z" fill="${c.b}"/>`; },
  mexican(l, w, c) { const h = w / 2; return `<path d="M0 0C${f(-h * 1.3)} ${f(-l * .4)} ${f(-h * .9)} ${f(-l * .8)} 0 ${f(-l)}C${f(h * .9)} ${f(-l * .8)} ${f(h * 1.3)} ${f(-l * .4)} 0 0Z" fill="${c.a}"/><path d="M0 0C${f(-h * .7)} ${f(-l * .3)} ${f(-h * .45)} ${f(-l * .56)} 0 ${f(-l * .74)}C${f(h * .45)} ${f(-l * .56)} ${f(h * .7)} ${f(-l * .3)} 0 0Z" fill="${c.b}"/><path d="M0 ${f(-l * .2)}V${f(-l * .6)}" stroke="${c.c}" stroke-width="${f(w * .07)}" stroke-linecap="round"/>`; },
  american(l, w, c) { const h = w / 2; return `<path d="M0 0L${f(-h)} ${f(-l * .78)}L${f(-h * .55)} ${f(-l)}L${f(-h * .28)} ${f(-l * .84)}L0 ${f(-l * 1.02)}L${f(h * .28)} ${f(-l * .84)}L${f(h * .55)} ${f(-l)}L${f(h)} ${f(-l * .78)}Z" fill="${c.a}" stroke="${c.a}" stroke-width="${f(w * .1)}" stroke-linejoin="round"/><path d="M0 0L${f(-h * .42)} ${f(-l * .5)}L0 ${f(-l * .66)}L${f(h * .42)} ${f(-l * .5)}Z" fill="${c.b}"/><circle cy="${f(-l * .3)}" r="${f(w * .09)}" fill="${c.c}"/>`; },
  mine(l, w, c) { const h = w / 2; return `<path d="M0 0C${f(-h * 1.25)} ${f(-l * .25)} ${f(-h * 1.05)} ${f(-l * .7)} 0 ${f(-l)}C${f(h * 1.05)} ${f(-l * .7)} ${f(h * 1.25)} ${f(-l * .25)} 0 0Z" fill="${c.a}"/><path d="M0 0C${f(h * 1.25)} ${f(-l * .25)} ${f(h * 1.05)} ${f(-l * .7)} 0 ${f(-l)}Z" fill="${c.b}"/><path d="M0 ${f(-l * .06)}V${f(-l * .9)}" stroke="${c.c}" stroke-width="${f(w * .06)}" stroke-linecap="round"/>`; },
};
/* rings: [{kind, stars}] oldest first. Returns one SVG string, 1000 x 1000. */
export function pookalam(rings, {live = false, cls = '', label = '', fit = 0} = {}) {
  const n = rings.length, out = [], R = 478, core = n ? Math.max(40, 104 - n * 4) : 104, th = n ? (R - core) / Math.max(n, 3.2) : 0;
  let r = core, k = 0, last = '', twin = false;
  const ring = (i, body) => `<g class="rg" style="--i:${i}">${body}</g>`;
  for (const {kind, stars = 4} of rings) {
    const K = FLOWER[kind] ? kind : 'mine'; twin = K === last && !twin; last = K; const c = twin ? TWIN[K] : FLOWER[K], sh = SHAPE[kind] || SHAPE.mine, grow = 1 + (Math.min(5, Math.max(1, stars)) - 3) * .05;
    const l = th * 1.16 * grow, w0 = kind === 'kerala' ? th * .96 : kind === 'italian' ? th * .92 : th * .62, cnt = Math.max(8, Math.round(2 * P * (r + th * .5) / (w0 * (kind === 'kerala' ? 1.02 : .96)) / 2) * 2), w = 2 * P * (r + th * .5) / cnt * 1.02;
    let g = `<circle r="${f(r + th * .98)}" fill="${c.b}"/>`;
    const petal = sh(l, w, c), off = k % 2 ? 180 / cnt : 0;
    for (let j = 0; j < cnt; j++) g += `<g transform="rotate(${f(j * 360 / cnt + off)}) translate(0 ${f(-r + th * .06)})">${petal}</g>`;
    if (stars >= 5) { const m = cnt; for (let j = 0; j < m; j++) g += `<circle r="${f(Math.max(3.4, th * .085))}" transform="rotate(${f(j * 360 / m + off + 180 / m)}) translate(0 ${f(-r - th * .93)})" fill="#fff"/>`; }
    out.push(ring(k, g)); r += th; k++;
  }
  // the lamp-flower in the middle
  let mid = `<circle r="${f(core)}" fill="#0B6B3A"/>`; const m = 12;
  for (let j = 0; j < m; j++) mid += `<path transform="rotate(${j * 30})" d="M0 ${f(-core * .2)}C${f(-core * .26)} ${f(-core * .5)} ${f(-core * .16)} ${f(-core * .84)} 0 ${f(-core * .94)}C${f(core * .16)} ${f(-core * .84)} ${f(core * .26)} ${f(-core * .5)} 0 ${f(-core * .2)}Z" fill="${j % 2 ? '#fff' : '#FFE08A'}"/>`;
  mid += `<circle r="${f(core * .34)}" fill="#F47B00"/><circle r="${f(core * .2)}" fill="#FFD766"/>`;
  const box = fit ? Math.min(500, Math.max(250, r * 1.06)) : 500;
  return `<svg class="pook ${cls}${live ? ' live' : ''}" viewBox="${f(-box)} ${f(-box)} ${f(box * 2)} ${f(box * 2)}" role="img" aria-label="${label || (n ? `A flower carpet with ${n} ring${n > 1 ? 's' : ''}` : 'The middle flower of a new carpet')}" xmlns="http://www.w3.org/2000/svg">${out.reverse().join('')}<g class="rg mid" style="--i:0">${mid}</g></svg>`;
}
