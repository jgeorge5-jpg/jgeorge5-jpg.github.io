/* The first time it opens: a lunch packed in a banana leaf and tied with string, the way it's done in Kerala. Tap it and it unwraps. */
import {pookalam} from './pookalam.js';
import {play, wake} from './sound.js';
import {esc} from './app.js';
const V = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}"/>`;
const veins = (n, f) => `<g stroke="#0A5A30" stroke-opacity=".45" stroke-width="2" fill="none">${Array.from({length:n}, (_, i) => f(i)).join('')}</g>`;
const svg = b => `<svg viewBox="0 0 300 300" width="100%" height="100%" aria-hidden="true">${b}</svg>`;
const clip = (id, d) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
const T = 'M6 4h288q8 2 3 12L164 158q-14 13-28 0L3 16Q-2 6 6 4z', L = 'M4 8q2-7 12-3l140 130q13 14 0 30L14 296q-9 4-10-5z';
const FLAP = {
  t:`<defs>${clip('ct', T)}</defs><g clip-path="url(#ct)"><path d="M0 0h300v300H0z" fill="#3FA24F"/><path d="M0 0h300v34H0z" fill="#57B862" opacity=".7"/>${veins(13, i => V(-30 + i * 30, 0, 10 + i * 24, 190))}<path d="M150 0v170" stroke="#DDF2C8" stroke-width="5" opacity=".8"/></g>`,
  b:`<g transform="rotate(180 150 150)"><defs>${clip('cb', T)}</defs><g clip-path="url(#cb)"><path d="M0 0h300v300H0z" fill="#2F8F45"/>${veins(13, i => V(-30 + i * 30, 0, 10 + i * 24, 190))}<path d="M0 138l150 30 150-30v60H0z" fill="#0A5A30" opacity=".25"/></g></g>`,
  l:`<defs>${clip('cl', L)}</defs><g clip-path="url(#cl)"><path d="M0 0h300v300H0z" fill="#25803B"/>${veins(12, i => V(0, i * 27, 180, 20 + i * 24))}</g>`,
  r:`<g transform="matrix(-1 0 0 1 300 0)"><defs>${clip('cr', L)}</defs><g clip-path="url(#cr)"><path d="M0 0h300v300H0z" fill="#1F7536"/>${veins(12, i => V(0, i * 27, 180, 20 + i * 24))}</g></g>`,
  bed:`<path d="M20 20q130-34 260 0 34 130 0 260-130 34-260 0-34-130 0-260z" fill="#7CC46B"/><g stroke="#3FA24F" stroke-width="3" opacity=".7">${Array.from({length:12}, (_, i) => V(10, 18 + i * 24, 290, 18 + i * 24)).join('')}</g><path d="M150 4v292" stroke="#EAF7D8" stroke-width="8"/>`,
  str:`<g fill="none" stroke-linecap="round"><path d="M150 2v296M2 150h296" stroke="#8A6425" stroke-width="13"/><path d="M150 2v296M2 150h296" stroke="#F2DDA4" stroke-width="8"/><path d="M150 150C96 92 78 142 150 150M150 150c54-58 72-8 0 0" stroke="#8A6425" stroke-width="14"/><path d="M150 150C96 92 78 142 150 150M150 150c54-58 72-8 0 0" stroke="#F2DDA4" stroke-width="9"/><path d="M150 150c-12 24-26 34-46 42M150 150c12 24 26 34 46 42" stroke="#8A6425" stroke-width="13"/><path d="M150 150c-12 24-26 34-46 42M150 150c12 24 26 34 46 42" stroke="#F2DDA4" stroke-width="8"/></g><g transform="translate(150 150)">${Array.from({length:10}, (_, i) => `<circle r="11" transform="rotate(${i * 36}) translate(0 -17)" fill="#FFB11B" stroke="#F47B00" stroke-width="2"/>`).join('')}<circle r="14" fill="#F47B00"/><circle r="6" fill="#FFD766"/></g>`,
};
export function giftView({name, from, msg, petals, done}) {
  const g = document.createElement('div'), own = !!(from || msg); g.className = 'gift'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true');
  g.innerHTML = `<div class="in"><h1 class="hi">${name ? `For ${esc(name)}` : 'Something for you'}</h1><button class="pk" aria-label="Open your gift"><span class="bed">${svg(FLAP.bed)}</span><span class="fl f-l" style="transform-origin:0 50%">${svg(FLAP.l)}</span><span class="fl f-r" style="transform-origin:100% 50%">${svg(FLAP.r)}</span><span class="fl f-b" style="transform-origin:50% 100%">${svg(FLAP.b)}</span><span class="fl f-t" style="transform-origin:50% 0">${svg(FLAP.t)}</span><span class="str">${svg(FLAP.str)}</span><span class="core">${pookalam([{kind:'kerala', stars:5}, {kind:'italian', stars:4}, {kind:'mexican', stars:5}, {kind:'american', stars:4}, {kind:'kerala', stars:5}])}</span></button><p class="hi" style="font:700 1.5rem/1.1 Baloo,sans-serif">Tap to open</p>
  <div class="wd" style="display:grid;gap:.9rem;justify-items:center" inert><h1>${own ? `Happy New Year${name ? `, ${esc(name)}` : ''}` : 'Welcome to your kitchen'}</h1><p>${esc(msg || (own ? 'I made you something for your kitchen.' : 'Ruchi means taste. Tell it what you have, pick what you love, and cook one step at a time.'))}</p>${from ? `<p style="font-family:Baloo;font-weight:700">Love, ${esc(from)}</p>` : ''}<button class="b big" style="min-width:14rem">Let's cook</button></div></div>`;
  document.body.append(g); document.body.style.overflow = 'hidden'; let open = false; const pk = g.querySelector('.pk'), wd = g.querySelector('.wd');
  /* the flower carpet and the note share whatever height this phone has */
  const fit = () => { const H = g.clientHeight, h = wd.offsetHeight, size = pk.offsetWidth * 1.14, k = Math.max(.3, Math.min(1, (H - h - 64) / size)), y = Math.max(16, (H - size * k - 26 - h) / 2); g.style.setProperty('--py', y + size * k / 2 + 'px'); g.style.setProperty('--wy', y + size * k + 26 + 'px'); g.style.setProperty('--k', k); };
  const again = () => open && fit(); addEventListener('resize', again);
  pk.onclick = () => { if (open) return; open = true; fit(); wake(); play('tap'); setTimeout(() => play('open'), 260); pk.classList.add('go'); setTimeout(() => { play('done'); petals(44); }, 1250); setTimeout(() => { g.classList.add('opn'); wd.inert = false; }, 120); setTimeout(() => wd.querySelector('button').focus({preventScroll:true}), 3000); };
  wd.querySelector('button').onclick = () => { play('love'); document.body.style.overflow = ''; removeEventListener('resize', again); done(); g.animate([{opacity:1, transform:'none'}, {opacity:0, transform:'scale(1.06)'}], {duration:320}).onfinish = () => g.remove(); };
}
