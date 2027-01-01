/* Everything stays on her phone: the numbers in localStorage (with a second copy in IndexedDB), the pictures in IndexedDB. Money is kept in cents. */
const KEY = 'kanakku1';
const FRESH = () => ({ v: 1, name: '', from: '', msg: '', opened: 0, setup: 0, first: day(), food: 17500, me: 5000, close: 0, size: 1, sound: true, list: [], no: {}, bills: [['gas', 'Gas', 'car', 1], ['power', 'Electric'], ['water', 'Water'], ['trash', 'Garbage'], ['net', 'Internet'], ['phone', 'Phone']].map(([s, n, g, w]) => ({ s, n, g: g || 'house', ...(w && { w }) })), card: {}, cut: {}, tick: {}, learn: {}, lim: {}, seen: {}, demo: 0, copied: 0, asked: 0, rev: 0 });
export const pad = n => String(n).padStart(2, '0');
export function day(d = new Date()) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
export const at = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const add = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return day(d); };
export const sunday = s => add(s, -at(s).getDay());
export const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export let S = FRESH();
export const trouble = { full: null };
export function load() { try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); if (x && x.v) S = Object.assign(FRESH(), x); } catch {} return S; }
let late, twin, dirty = false;
export function save(now) {
  clearTimeout(late); dirty = true;
  const go = () => { dirty = false; S.rev = Date.now(); const t = JSON.stringify(S); try { localStorage.setItem(KEY, t); } catch { trouble.full?.(); } clearTimeout(twin); twin = setTimeout(() => tx('words', 'readwrite', s => s.put(t, 'all')).catch(() => 0), 400); };
  now ? go() : late = setTimeout(go, 80);
}
addEventListener('pagehide', () => dirty && save(1)); document.addEventListener('visibilitychange', () => document.hidden && dirty && save(1));
/* the app can be open twice, in Chrome and from its icon: the other one's receipts are taken in, never written over */
export const heard = { fn: null }; addEventListener('storage', e => { if (e.key === KEY && !dirty) { load(); heard.fn?.(); } });
export function replaceAll(x) { S = Object.assign(FRESH(), x); save(1); return S; }
export const blank = () => FRESH();
/* if the phone drops the first copy, or had no room to write it, the second one brings it back */
export async function rescue() { try { const t = await tx('words', 'readonly', s => s.get('all')), x = t && JSON.parse(t); if (x && x.v && (x.list.length || x.opened) && (x.rev || 0) > (S.rev || 0) + 1500) { S = Object.assign(FRESH(), x); save(1); return true; } } catch {} return false; }

let base; const db = () => base = base || new Promise((ok, no) => { const r = indexedDB.open('kanakku', 1); r.onupgradeneeded = () => { r.result.createObjectStore('pics'); r.result.createObjectStore('words'); }; r.onsuccess = () => { r.result.onclose = () => base = null; ok(r.result); }; r.onerror = () => { base = null; no(r.error); }; });
const tx = (store, mode, f) => once(store, mode, f).catch(() => { base = null; return once(store, mode, f); });
const once = async (store, mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction(store, mode), q = f(t.objectStore(store)); mode === 'readonly' ? q.onsuccess = () => ok(q.result) : t.oncomplete = () => ok(q.result); q.onerror = () => no(q.error); t.onabort = () => no(t.error); }); };
/* pictures go in as plain bytes: some iPhones lose a stored Blob */
export const pic = {
  async put(k, b) { const a = await b.arrayBuffer(); return tx('pics', 'readwrite', s => s.put({ a, t: b.type || 'image/jpeg' }, k)); },
  async get(k) { try { const r = await tx('pics', 'readonly', s => s.get(k)); return r ? new Blob([r.a], { type: r.t }) : null; } catch { return null; } },
  del: k => tx('pics', 'readwrite', s => s.delete(k)).catch(() => 0), keys: () => tx('pics', 'readonly', s => s.getAllKeys()).catch(() => []), wipe: () => tx('pics', 'readwrite', s => s.clear()).catch(() => 0)
};
export const keep = () => { try { navigator.storage?.persist?.(); } catch {} };

/* ---------- sums ---------- */
export const parts = e => e.parts && e.parts.length ? e.parts : [[e.g, e.s, e.amt]];
export const between = (a, b) => S.list.filter(e => e.at >= a && e.at <= b);
export const inWeek = w => between(w, add(w, 6));
export function sum(list, g, s) { let t = 0; for (const e of list) for (const p of parts(e)) if ((!g || p[0] === g) && (!s || p[1] === s)) t += p[2]; return t; }
export const counted = list => sum(list, 'food') + sum(list, 'me');
/* each week keeps the budget it was lived under, so changing it later doesn't rewrite the past */
export function setLimit() { S.lim[sunday(day())] = [S.food, S.me]; }
export function limits(w = sunday(day())) { if (S.lim[w]) return S.lim[w]; const k = Object.keys(S.lim).sort(), before = k.filter(x => x < w).pop() || k[0]; return before ? S.lim[before] : [S.food, S.me]; }
/* money is shown in whole dollars, so a few cents over still counts as even */
export const over = left => Math.round(left / 100) < 0;
export const limit = w => { const [a, b] = limits(w); return a + b; };
/* a day counts toward the streak when she saved something for it or on it, ticked a bill, or said nothing was bought */
export function days() { const D = new Set([...Object.keys(S.no), ...Object.values(S.tick)]); for (const e of S.list) { D.add(e.at); if (e.t > 1e12) D.add(day(new Date(e.t))); } return D; }
export function streak(D = days()) { let d = day(), n = 0; if (!D.has(d)) d = add(d, -1); while (D.has(d)) { n++; d = add(d, -1); } return n; }
/* every finished week since she started: kept under, or over */
export function weeks() { const out = [], now = sunday(day()); let w = sunday(S.first); if (w < S.first) w = add(w, 7); for (; w < now; w = add(w, 7)) { const L = inWeek(w); let any = L.length > 0; for (let i = 0; i < 7 && !any; i++) any = !!S.no[add(w, i)]; const spent = counted(L), cap = limit(w); out.push({ w, any, spent, cap, left: cap - spent, ok: any && !over(cap - spent) }); } return out; }
/* the card's month: from the day after it closes to the next closing day */
export function cycle(y, m) { // m: 0 to 11, the month the bill closes in. A bill she put in keeps the closing day it had then
  const shut = (Y, M) => { const last = new Date(Y, M + 1, 0).getDate(), c = S.cut[`${Y}-${pad(M + 1)}`] ?? S.close; return c ? Math.min(c, last) : last; }, p = new Date(y, m - 1, 1, 12);
  return [day(new Date(p.getFullYear(), p.getMonth(), shut(p.getFullYear(), p.getMonth()) + 1, 12)), day(new Date(y, m, shut(y, m), 12))];
}
export const $$ = (c, cents = true) => { const n = Math.abs(c) / 100, s = cents ? n.toFixed(2) : String(Math.round(n)); return (c < 0 && +s ? '−' : '') + '$' + s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
