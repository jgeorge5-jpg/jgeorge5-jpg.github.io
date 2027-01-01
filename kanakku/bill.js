/* The card bill, taken apart. One long receipt that says what was the house, what was the doctor, what was for everyone, and what was really hers. */
import { S, save, cycle, between, sum, parts, MON, pad, day, at, $$ } from './store.js';
import { KINDS, K, ic, partName } from './kinds.js';
import { elephant } from './elephant.js';
import { play, buzz } from './sound.js';
import { $, $a, esc, V, askMoney, petals, calm, wait, send, toast, draw, layer } from './app.js';

const ORDER = ['food', 'house', 'car', 'doctor', 'dad', 'family', 'other'];
const label = { food: 'Groceries', house: 'House', car: 'Gas', doctor: 'Doctor', dad: 'Dad', family: 'Family', other: 'Other' };
function which() { if (V.cy === null) { const n = new Date(); let y = n.getFullYear(), m = n.getMonth(); const [, end] = cycle(y, m); if (day() > end) m++; if (m > 11) { m = 0; y++; } const [a] = cycle(y, m), few = (at(day()) - at(a)) / 864e5 < 8; if (few) { const p = new Date(y, m - 1, 1), [c, d] = cycle(p.getFullYear(), p.getMonth()); if (between(c, d).length > between(a, day()).length) { y = p.getFullYear(); m = p.getMonth(); } } V.cy = y; V.cm = m; } return [V.cy, V.cm]; }
export const truthMonth = () => which();
/* the receipts on one bill. Once the bill itself was scanned, its own charges are what counts; another receipt joins them only while it still fits under the total */
function month(y, m) {
  const [a, b] = cycle(y, m), key = `${y}-${pad(m + 1)}`, bill = S.card[key] || 0, C = S.list.filter(e => e.card !== false), on = C.filter(e => e.on === key), rest = C.filter(e => !e.on && e.at >= a && e.at <= b), L = [...on]; let room = on.length && bill ? bill - sum(on) : Infinity;
  for (const e of rest) if (e.amt <= room + 1) { L.push(e); room -= e.amt; }
  return { a, b, key, bill, L, all: sum(L) };
}
export function truth() {
  const [y, m] = which(), yr = m < 0, M = yr ? [...Array(12).keys()].map(i => month(y, i)) : [month(y, m)], L = M.flatMap(x => x.L), all = sum(L), me = sum(L, 'me'), lines = [];
  /* a year is its twelve bills: the ones she put in, and the receipts where she didn't */
  const bill = M.some(x => x.bill) ? M.reduce((t, x) => t + (x.bill || x.all), 0) : 0;
  for (const g of ORDER) { const t = sum(L, g); if (!t) continue; const fix = g === 'car' && sum(L, g, 'fix'), P = g === 'car' && !fix ? [] : K[g].parts.map(p => [p[1], sum(L, g, p[0])]).filter(x => x[1]), rest = t - P.reduce((a, x) => a + x[1], 0); if (P.length && rest) P.push(['Other', rest]); lines.push([fix ? 'Car' : label[g], t, P.length > 1 || g === 'house' || fix ? P : []]); }
  return { y, m, yr, name: yr ? String(y) : MON[m], a: M[0].a, b: M[M.length - 1].b, key: M[0].key, L, bill, all, me, lines, gap: bill ? bill - all : 0, base: bill || all, saved: L.reduce((s, e) => s + (e.saved || 0), 0), out: sum(L, 'other', 'out') };
}
const sd = d => `${MON[at(d).getMonth()].slice(0, 3)} ${at(d).getDate()}`, who = () => (S.name || 'Me').toUpperCase(), share = T => T.base > 0 ? `${T.me > 0 && T.me * 200 < T.base ? 'Under 1' : Math.max(0, Math.min(100, Math.round(T.me / T.base * 100)))}% of the ${T.bill ? 'bill' : 'receipts'}${T.gap > T.bill * .01 ? ' so far' : ''}` : '', span = T => T.yr ? S.close ? `${sd(T.a)}, ${T.a.slice(0, 4)} to ${sd(T.b)}` : '' : `${sd(T.a)} to ${sd(T.b)}, ${T.b.slice(0, 4)}`;
const RING = '<svg viewBox="0 0 330 70" preserveAspectRatio="none" aria-hidden="true"><path d="M172 4C70 1 9 3 5 33c-3 27 40 34 160 33 125-1 163-4 161-33C324 5 262 1 138 6"/></svg>';
export function billCard(T, edit = true) {
  const r = (a, b, c = '') => `<div class="r ${c}"><span>${esc(a)}</span><b>${b}</b></div>`;
  return `<div class="paper pr"><h2>${T.name.toUpperCase()} CARD</h2>${span(T) ? `<div class="rg">${span(T)}</div>` : ''}<hr class="dash">${edit && !T.yr ? `<button class="r bg" data-a="cardbill"><span>CARD BILL</span><b>${T.bill ? $$(T.bill) : 'Add'}${ic('pen')}</b></button>` : r(T.bill ? 'CARD BILL' : 'RECEIPTS', $$(T.base), 'bg')}<hr class="dash">
${T.lines.map(([n, v, P]) => r(n, $$(v)) + P.map(p => `<div class="r s"><span>${p[0]}</span><span>${$$(p[1])}</span></div>`).join('')).join('')}
${T.gap > 0 ? r('No receipt yet', $$(T.gap)) : T.gap < 0 ? r('Not on this bill', $$(T.gap)) : ''}<hr class="dash"><div class="me"><span>${esc(who())}</span><b>${$$(T.me)}</b>${RING}</div><hr class="dash">
<div class="ft">${share(T)}</div>${T.saved ? `<div class="ft">Saved with deals ${$$(T.saved)}</div>` : ''}<div class="ft">Eating out ${$$(T.out)}</div></div>`;
}
export function billPage(app, top) { setTimeout(prep, 250);
  const T = truth(), cur = new Date(), later = T.yr ? T.y >= cur.getFullYear() : T.y > cur.getFullYear() || (T.y === cur.getFullYear() && T.m >= cur.getMonth() + (S.close && cur.getDate() > S.close ? 1 : 0));
  app.innerHTML = `${top}<header class="top0"><div class="step0"><button class="ib" data-a="cyc" data-d="-1" aria-label="Before">${ic('back')}</button><h1>Card bill</h1><button class="ib" data-a="cyc" data-d="1" aria-label="After" ${later ? 'disabled' : ''}>${ic('next')}</button></div></header>
<div class="truth">${T.L.length || T.bill ? `${billCard(T)}<div class="two"><button class="b big" data-a="live">${ic('eye')}Show it</button><button class="b big m" data-a="sendbill">${ic('share')}Send</button></div>` : `<div class="empty">${elephant('ok')}<h2>${T.name} is empty</h2></div>`}<button class="b m w" data-a="stm">${ic('cam')}Scan the card bill</button><button class="link" style="justify-self:center" data-a="cycyear">${T.yr ? 'One month' : `All of ${T.y}`}</button></div>`;
}
addEventListener('click', async e => {
  const b = e.target.closest?.('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'cyc') { play('tick'); if (V.cm < 0) V.cy += +b.dataset.d; else { const n = new Date(V.cy, V.cm + +b.dataset.d, 1); V.cy = n.getFullYear(); V.cm = n.getMonth(); } draw(); }
  else if (a === 'cycyear') { play('tick'); if (V.cm < 0) V.cy = null; else V.cm = -1; draw(); scrollTo(0, 0); }
  else if (a === 'cardbill') { play('tap'); const T = truth(), x = await askMoney('Card bill', T.bill); if (x !== null) { if (x) { S.card[T.key] = x; S.cut[T.key] = S.close; } else { delete S.card[T.key]; delete S.cut[T.key]; } save(1); draw(); play('print', .5); } }
  else if (a === 'live') { play('tap'); showLive(); }
  else if (a === 'sendbill') { play('tap'); sharePic(); }
});
export async function showLive() {
  const T = truth(), v = document.createElement('div'); v.className = 'scr live'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.innerHTML = `<header><span></span><button class="ib" aria-label="Close">${ic('x')}</button></header><div class="in"><div class="slot" style="margin-bottom:-.3rem"></div><div style="margin:0 .2rem">${billCard(T, false)}</div></div>`; document.body.append(v); document.body.style.overflow = 'hidden';
  let stop = false, done = false; v.addEventListener('click', e => { if (done && !e.target.closest('.ib')) end0(); }); const end0 = () => { off(); stop = true; play('tap'); v.remove(); document.body.style.overflow = ''; }, off = layer(end0); $('.ib', v).onclick = end0; const I = $a('.pr>*', v), end = I.findIndex(x => x.classList.contains('me'));
  for (let i = 0; i < I.length; i++) { if (stop) return; I[i].classList.add('on'); if (i === end) { play('cash'); buzz(50); I[i].scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); await wait(calm ? 0 : 380); I[i].classList.add('ring'); play('coins'); petals(36); await wait(calm ? 0 : 800); } else { if (!I[i].matches('hr')) play('line'); I[i].scrollIntoView({ block: 'nearest' }); await wait(calm ? 0 : I[i].matches('hr') ? 60 : I[i].matches('.s') ? 110 : 210); } }
  done = true;
}
/* the same receipt as a picture, for WhatsApp */
export async function makePic(T = truth()) {
  await document.fonts.load('800 40px Mono'); await document.fonts.load('800 40px Baloo'); const W = 1080, P = 90, rows = []; const push = (k, a, b) => rows.push([k, a, b]);
  push('h', `${T.name.toUpperCase()} CARD`); if (span(T)) push('c', span(T)); push('-'); push('b', T.bill ? 'CARD BILL' : 'RECEIPTS', $$(T.base)); push('-'); for (const [n, v, q] of T.lines) { push('r', n, $$(v)); for (const x of q) push('s', x[0], $$(x[1])); } if (T.gap > 0) push('r', 'No receipt yet', $$(T.gap)); else if (T.gap < 0) push('r', 'Not on this bill', $$(T.gap)); push('-'); push('m', who(), $$(T.me)); push('-'); if (share(T)) push('f', share(T)); if (T.saved) push('f', `Saved with deals ${$$(T.saved)}`); push('f', `Eating out ${$$(T.out)}`);
  const HH = { h: 92, c: 52, '-': 44, b: 84, r: 66, s: 50, m: 150, f: 56 }, H = rows.reduce((a, r) => a + HH[r[0]], 0) + 300, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; x.fillStyle = '#C2185B'; x.fillRect(0, 0, W, H);
  const top = 110, bot = H - 110, L = P, R = W - P; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(L, top); for (let i = 0, n = 30, s = (R - L) / n; i < n; i++) { x.lineTo(L + s * (i + .5), top - 20); x.lineTo(L + s * (i + 1), top); } x.lineTo(R, bot); for (let i = 0, n = 30, s = (R - L) / n; i < n; i++) { x.lineTo(R - s * (i + .5), bot + 20); x.lineTo(R - s * (i + 1), bot); } x.closePath(); x.fill();
  let y = top + 40; const a = L + 56, z = R - 56, txt = (t, X, Y, f, al, col) => { x.font = f; x.textAlign = al; x.fillStyle = col; x.textBaseline = 'middle'; x.fillText(t, X, Y); return x.measureText(t).width; };
  for (const [k, l, v] of rows) { const h = HH[k], Y = y + h / 2; if (k === '-') { x.strokeStyle = '#CDBBC3'; x.lineWidth = 5; x.setLineDash([18, 14]); x.beginPath(); x.moveTo(a, Y); x.lineTo(z, Y); x.stroke(); x.setLineDash([]); } else if (k === 'h') txt(l, W / 2, Y, '800 58px Mono', 'center', '#1c1216'); else if (k === 'c') txt(l, W / 2, Y, '500 34px Mono', 'center', '#6d5862'); else if (k === 'f') txt(l, W / 2, Y, '700 36px Mono', 'center', '#1c1216'); else { const S2 = { b: ['700 44px Mono', '800 52px Mono', '#1c1216'], r: ['500 38px Mono', '700 40px Mono', '#1c1216'], s: ['500 32px Mono', '500 32px Mono', '#6d5862'], m: ['800 62px Mono', '800 84px Mono', '#C2185B'] }[k], w1 = txt(l, a + (k === 's' ? 40 : 0), Y, S2[0], 'left', k === 'm' ? '#1c1216' : S2[2]), w2 = txt(v, z, Y, S2[1], 'right', S2[2]); if (k === 'r' || k === 's') { x.strokeStyle = '#D9C6CE'; x.lineWidth = 4; x.setLineDash([4, 11]); x.beginPath(); x.moveTo(a + (k === 's' ? 40 : 0) + w1 + 16, Y + 10); x.lineTo(z - w2 - 16, Y + 10); x.stroke(); x.setLineDash([]); } if (k === 'm') { x.strokeStyle = '#FFB11B'; x.lineWidth = 11; x.lineCap = 'round'; x.save(); x.translate(W / 2, Y); x.rotate(-.008); const rw = z - a + 66, rh = h - 14; x.beginPath(); x.moveTo(40, -rh / 2 - 4); x.bezierCurveTo(-rw * .3, -rh / 2 - 8, -rw / 2, -rh / 2 - 2, -rw / 2, 0); x.bezierCurveTo(-rw / 2, rh / 2 + 2, -rw * .36, rh / 2, 0, rh / 2); x.bezierCurveTo(rw * .38, rh / 2, rw / 2, rh / 2, rw / 2, 0); x.bezierCurveTo(rw / 2, -rh / 2, rw * .3, -rh / 2 - 2, -60, -rh / 2 + 5); x.stroke(); x.restore(); } } y += h; }
  return new Promise(ok => c.toBlob(b => ok(new File([b], `Card bill ${T.yr ? '' : T.name + ' '}${T.y}.png`, { type: 'image/png' })), 'image/png'));
}
let ready = null; const prep = () => { ready = null; const T = truth(); if (T.L.length || T.bill) makePic(T).then(f => ready = f, () => 0); };
export async function sharePic() { try { await send(ready || await makePic()); } catch (e) { toast('That did not go through. Take a screenshot instead.'); } }
