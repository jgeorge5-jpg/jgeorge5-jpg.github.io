/* Everything she does stays on her phone. Words in localStorage, photos in IndexedDB. */
const KEY = 'ruchi1';
const FRESH = () => ({v:1, name:'', from:'', msg:'', opened:0, love:{}, nope:{}, made:[], have:{}, extra:{}, list:[], mine:[], fresh:[], freshAt:0, turn:0, seen:{}, size:1, sound:true, voice:'', cook:null, timers:[], first:Date.now(), shown:{}, mic:0});
export let S = FRESH();
export const trouble = {full:null}; // told when the phone has no room left
export function load() { try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); if (x && x.v) S = Object.assign(FRESH(), x); } catch {} return S; }
let late; export function save(now) { clearTimeout(late); const go = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { S.fresh = S.fresh.slice(-20); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { trouble.full?.(); } } }; now ? go() : late = setTimeout(go, 120); }
addEventListener('pagehide', () => save(1)); document.addEventListener('visibilitychange', () => document.hidden && save(1));
export function replaceAll(x) { S = Object.assign(FRESH(), x); save(1); }
const db = () => new Promise((ok, no) => { const r = indexedDB.open('ruchi', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const q = f(d.transaction('photos', mode).objectStore('photos')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
export const photo = { put:(k, b) => tx('readwrite', s => s.put(b, k)), get:k => tx('readonly', s => s.get(k)).catch(() => null), del:k => tx('readwrite', s => s.delete(k)).catch(() => 0) };
export const keep = () => { try { navigator.storage?.persist?.(); } catch {} };
