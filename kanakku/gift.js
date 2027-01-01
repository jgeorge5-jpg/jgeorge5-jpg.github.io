/* The first time it opens: the elephant prints her a receipt. Then two questions, and it's ready. */
import { S, save, $$, setLimit } from './store.js';
import { ic } from './kinds.js';
import { elephant } from './elephant.js';
import { play, wake, buzz } from './sound.js';
import { $, esc, petals, wait, wireSteps } from './app.js';
const view = h => { const g = document.createElement('div'); g.className = 'gift'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.innerHTML = h; document.body.append(g); document.body.style.overflow = 'hidden'; return g; };
export function gift({ name, from, msg, mine }, next) {
  const g = view(`<button data-open style="display:grid;justify-items:center;gap:1.300rem;color:inherit" aria-label="Open">${elephant('ok')}<h1>${name ? `For ${esc(name)}` : 'Kanakku'}</h1><span class="b y big" style="min-width:13rem">${mine ? 'Tap to open' : 'Start'}</span></button>`);
  $('[data-open]', g).onclick = async () => {
    wake(); play('trump'); buzz(30); if (!mine) { g.remove(); return next(); }
    const r = (a, b) => `<div class="r"><span>${a}</span><b>${b}</b></div>`;
    g.innerHTML = `${elephant('glad')}<div class="mach"><div class="slot"></div><div class="out"><div class="paper"><h2>HAPPY NEW YEAR</h2><hr class="dash">${r('To', esc(name || 'You'))}${from ? r('From', esc(from)) : ''}<hr class="dash">${r('1 Kanakku', 'FREE')}${r('1 elephant', 'FREE')}<hr class="dash"><p style="text-align:center;font-weight:700">${esc(msg || 'Now you have the receipts.')}</p></div></div></div><button class="b y big" style="min-width:13rem;opacity:0;transition:opacity .4s" data-go>Open it</button>`;
    play('print', 2.5); await wait(2700); play('rip'); petals(34); const b = $('[data-go]', g); b.style.opacity = 1; b.focus({ preventScroll: true }); b.onclick = () => { play('coins'); g.remove(); next(); };
  };
}
export function setup(done) {
  const box = (k, n) => `<div class="bx"><h3>${ic(k)}${n}</h3><div><button class="ib" data-st="${k}" data-d="-1" aria-label="Less">${ic('minus')}</button><b data-v="${k}">${$$(S[k], false)}</b><button class="ib" data-st="${k}" data-d="1" aria-label="More">${ic('plus')}</button></div></div>`;
  const g = view(`${elephant('ok').replace('class="ele"', 'class="ele" style="width:min(8rem,17dvh)"')}<h1>How much each week?</h1><div class="sets">${box('food', 'Groceries')}${box('me', 'Me')}<button class="b y big w" data-go>Start</button></div>`); wireSteps(g);
  $('[data-go]', g).onclick = () => { wake(); play('win'); setLimit(); save(1); g.remove(); document.body.style.overflow = ''; done(); };
}
