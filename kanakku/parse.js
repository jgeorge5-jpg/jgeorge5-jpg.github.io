/* Turns the rows of words on a receipt into: which store, what day, how much. Says how sure it is, so the app knows when to ask. */
import { STORES, HINTS } from './stores.js';

const up = s => s.toUpperCase(), tight = s => up(s).replace(/[^A-Z0-9]/g, '');
const letters = s => up(s).replace(/0/g, 'O').replace(/[1|!]/g, 'I').replace(/5/g, 'S').replace(/8/g, 'B');
function far(a, b, max) { // how many letters differ
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const q = [i]; let low = i; for (let j = 1; j <= b.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (q[j] < low) low = q[j]; } if (low > max) return max + 1; p = q; }
  return p[b.length];
}
/* digits the reader often mistakes inside a number */
const digits = s => s.replace(/(?<=[\d.,$]\s?)[OoQD](?=[\d.,\s]|$)|(?<=^|\s|\$)[OoQ](?=[.,]\d)/g, '0').replace(/(?<=[\d.,$])[lI|!](?=[\d.,\s]|$)|(?<=^|\s|\$)[lI|](?=[\d]*[.,]\d\d)/g, '1').replace(/(?<=[\d.,])[sS](?=[\d.,\s]|$)/g, '5').replace(/(?<=[\d.,])B(?=[\d.,])/g, '8')
  .replace(/(\$\s?\d{1,4})(?:[:;]|\s)(\d\d)(?=\s|$)/g, '$1.$2') /* $28:11 and $29 04 */
  .replace(/(\d)\s{1,4}\.(?=\d\d(?!\d))/g, '$1.'); /* 30  .96 */
const MONEY = /([-–—(]\s?)?([$S]\s?)?(?<![\d.,:/])(\d{1,3}(?:[,.]\d{3})+|\d{1,6})\s?[.,]\s?(\d{2})(?![\d%])(?!\s?[.,/]\s?\d)(?!\s*(?:%|LB|OZ|GAL|KG|CT\b))\s?([-–—)]|CR\b)?/gi;
export function money(text) {
  const out = []; let m; const t = digits(text); MONEY.lastIndex = 0;
  while ((m = MONEY.exec(t))) { const v = +(m[3].replace(/[,.]/g, '') + '.' + m[4]); if (v > 99999) continue; out.push({ v, neg: !!(m[1] || m[5]) && !/^\s*\(\s*$/.test(m[1] && !m[5] ? m[1] : ''), at: m.index, end: m.index + m[0].length, $: !!m[2] }); }
  return out;
}
const has = (t, re) => re.test(t);
/* a word close to TOTAL even when a letter is off */
const word = (t, w, max = 1) => letters(t).split(/[^A-Z]+/).some(x => x === w || (x.length >= w.length - 1 && far(x, w, max) <= max));
const SUB = /SUB\s?-?\s?T[O0]TA|SUBT[O0]T|NET SALE|MERCHANDISE|ITEM T[O0]TAL|BEFORE TAX/;
const NOT = /SAVIN|SAVED|DISCOUNT|COUPON|POINT|REWARD|ITEMS? S[O0]LD|NUMBER [O0]F|# ?ITEM|ITEM C[O0]UNT|T[O0]TAL ITEM|\bQTY\b|\bCHANGE\b|CASH ?BACK|\bTIP\b|GRATUIT|YTD|YEAR|ANNUAL|LIFETIME|EARNED|REMAINING|PREVI[O0]US|LAST BILL|CREDIT LIMIT|AVAILABLE|KOHL'?S CASH|PRICE\s?\/|PER GAL|\bREG(?:ULAR)? PRICE|C[O0]MPARE|RETAIL|SUGGEST|T[O0]TAL [A-Z]+ FUEL|DEPOSIT|PAYMENT RECEIVED|MSRP/;
const TAX = /\bTAX(?:ES)?\b|\bTAX\d|SALES TAX|\bGST\b|\bHST\b|\bVAT\b/;
const PAY = /VISA|MASTER ?CARD|\bM\/?C\b|AMEX|AMERICAN EXPRESS|DISC[O0]VER|DEBIT|\bCREDIT\b|\bCARD\b|\bEFT\b|TENDER?|CHARGE|\bPAID\b|PAYMENT|PURCHASE|\bAM[O0]UNT\b|\bAMT\b|APPLE PAY|CONTACTLESS/;
const GRAND = /GRAND T[O0]TAL|T[O0]TAL DUE|AM[O0]UNT DUE|BALANCE DUE|T[O0]TAL SALE|SALE T[O0]TAL|T[O0]TAL AM[O0]UNT|[O0]RDER T[O0]TAL|T[O0]TAL PURCHASE|T[O0]TAL CHARGE|FUEL T[O0]TAL|T[O0]TAL PAID|PLEASE PAY|PAY THIS AM|CURRENT CHARGES|T[O0]TAL USD|C[O0]-?PAY/;

/* ---------- day ---------- */
const MON = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
const iso = (y, m, d) => { const t = new Date(y, m - 1, d); return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d ? `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` : null; };
export function dates(text) {
  const t = up(text).replace(/(?<=[\d/-])[O]/g, '0').replace(/(?<=[\d/-])[IL|]/g, '1'), out = [], y4 = y => y.length === 2 ? 2000 + +y : +y; let m;
  const a = /(?<![\d/.-])(\d{1,2})\s?([/.-])\s?(\d{1,2})\s?\2\s?(20\d{2}|\d{2})(?!\d)(?![/.-]\d)/g; while ((m = a.exec(t))) { const d = iso(y4(m[4]), +m[1], +m[3]); d && out.push({ d, at: m.index, raw: m[0] }); }
  const b = /(?<!\d)(20\d{2})\s?[/.-]\s?(\d{1,2})\s?[/.-]\s?(\d{1,2})(?!\d)/g; while ((m = b.exec(t))) { const d = iso(+m[1], +m[2], +m[3]); d && out.push({ d, at: m.index, raw: m[0] }); }
  const c = /\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s?-?(\d{1,2})(?:ST|ND|RD|TH)?[,.\s'-]*(20\d{2}|\d{2})(?![\d:])/g; while ((m = c.exec(t))) { const d = iso(y4(m[3]), MON[m[1]], +m[2]); d && out.push({ d, at: m.index, raw: m[0] }); }
  const e = /(?<!\d)(\d{1,2})[\s-]?(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?[\s,'-]*(20\d{2}|\d{2})(?![\d:])/g; while ((m = e.exec(t))) { const d = iso(y4(m[3]), MON[m[2]], +m[1]); d && out.push({ d, at: m.index, raw: m[0] }); }
  /* thermal print often turns the slashes into 7s or 1s: 07719723 is 07/19/23 */
  if (!out.length) { const f = /(?<!\d)(0[1-9]|1[0-2])([7/1|I-])([0-3]\d)([7/1|I-])(20\d{2}|\d{2})(?!\d)/g; while ((m = f.exec(t))) if (m[2] !== '/' || m[4] !== '/') { const d = iso(y4(m[5]), +m[1], +m[3]); d && out.push({ d, at: m.index, raw: m[0], weak: true }); } }
  return out;
}
const BADDAY = /RETURN|EXPIR|\bEXP\b|VALID|THRU|THROUGH|UNTIL|P[O0]LICY|BIRTH|SINCE|DUE|DELIVER|BEFORE|SURVEY|EFFECTIVE|REDEEM|[O0]FFER|WITHIN|NEXT|EARN|BEGIN|END/, CLOCK = /\b\d{1,2}\s?[:.]\s?\d{2}(?:\s?[:.]\s?\d{2})?\s?(?:[AP]\.?M?\b)?/;
function day(T, now, any) {
  let best = null; const max = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), min = any ? new Date(2000, 0, 1) : new Date(now.getFullYear() - 1, now.getMonth() - 2, 1);
  T.forEach((t, i) => { for (const c of dates(t)) { const D = new Date(c.d + 'T12:00'); if (D > max || D < min) continue; const near = t.slice(Math.max(0, c.at - 22), c.at), s = (c.weak ? /DATE/.test(up(t)) || CLOCK.test(t.replace(c.raw, ' ')) ? 1.5 : -9 : 5) + (CLOCK.test(t.replace(c.raw, ' ')) ? 4 : 0) + (/DATE|DT:|SOLD|TRANS/.test(up(near)) ? 2 : 0) - (BADDAY.test(up(near)) ? 9 : BADDAY.test(up(t)) ? (/REDEEM|VALID/.test(up(t)) && !CLOCK.test(t) ? 9 : 4) : 0) + (i < 6 || i > T.length * .6 ? .5 : 0); if (!best || s > best.s || (s === best.s && c.d > best.d)) best = { d: c.d, s }; } });
  return best && best.s > 0 ? best : null;
}

/* ---------- store ---------- */
const ANY = new Set(['Doctor', 'Dentist', 'Eye doctor', 'Pharmacy', 'Hair salon', 'Nails', 'Threading', 'Jeweler', 'Saree shop', 'Water company', 'Electric company', 'Garbage pickup', 'Vet', 'Church', 'Nursery', 'Florist', 'Car wash', 'Dry cleaner', 'Seafood market', 'Halal market', 'State Farmers Market', 'Fuel center']);
function store(T, rows) {
  const flat = T.map(t => tight(t)), head = flat.slice(0, 9).join(''), all = flat.join(' '); let hit = null;
  const put = (S, s, k) => { if (ANY.has(S.name)) s -= 30; if (!hit || s > hit.s) hit = { S, s, k }; };
  for (const S of STORES) for (const k of S.keys) {
    const K = letters(k);
    if (k.length < 6) { const r = T.slice(0, 8).findIndex((t, i) => flat[i] === k || up(t).split(/[^A-Z0-9']+/).some(x => x.replace(/'/g, '') === k)); if (r >= 0) put(S, 58 + k.length * 2 - r * 3 + (flat[r] === k ? 12 : 0), k); continue; }
    const at = letters(head).indexOf(K);
    if (at >= 0) put(S, 60 + Math.min(k.length, 16) * 2 - at / 30, k);
    else if (letters(all).includes(K)) put(S, 24 + Math.min(k.length, 16) - (S.g === 'doctor' || S.g === 'family' || S.g === 'other' ? 8 : 0), k);
    for (let i = 0; i < Math.min(7, flat.length); i++) { const f = letters(flat[i]); if (f.length < k.length - 2) continue; const max = k.length > 9 ? 2 : 1; for (let j = 0; j + K.length - 1 <= f.length; j++) if (f[j] === K[0] || f[j + 1] === K[1]) { const d = far(f.slice(j, j + K.length), K, max); if (d && d <= max) { put(S, 50 + Math.min(k.length, 16) * 2 - d * 9 - i, k); break; } } }
  }
  /* the town's water bill, whichever town it is */
  const town = /\b(?:TOWN|CITY|VILLAGE|COUNTY) OF [A-Z]{3,}\b/.exec(T.map(up).join(' ')); if (town && /SEWER|WATER|UTILIT/.test(all) && !(hit && hit.s > 60)) hit = { S: { name: nice(town[0]).replace(' Of ', ' of '), g: 'house', s: 'water' }, s: 90, k: '' };
  /* a name we don't know: the biggest clean line near the top */
  let own = '', bh = 0; const H = rows.map(r => Math.max(...r.map(b => b.h)));
  for (let i = 0; i < Math.min(6, rows.length); i++) { const t = T[i].replace(/[^\w&'.\- ]/g, ' ').replace(/\s+/g, ' ').trim(), L = t.replace(/[^A-Za-z]/g, '').length; if (L < 3 || L < t.length * .55 || /\d{3,}|\d[.,]\d\d|WELCOME|THANK|RECEIPT|\bTEL\b|PHONE|STREET|\bAVE\b|\bRD\b|\bBLVD\b|\bHWY\b|SUITE|WWW|\.COM|STORE ?#?\d|CASHIER|MANAGER|\bNC\b|CUSTOMER/i.test(t)) continue; const h = H[i] * (1 - i * .09); if (h > bh * 1.08) { bh = h; own = t; } }
  return { hit: hit && hit.s > (ANY.has(hit.S.name) ? -12 : 14) ? hit : null, own: nice(own) };
}
const nice = s => s.length > 28 ? nice(s.slice(0, 28).replace(/\s\S*$/, '')) : s.toLowerCase().replace(/(^|[\s&.-])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(Llc|Inc|Usa|Nc)\b/g, x => x.toUpperCase()).trim();

/* ---------- everything ---------- */
export function parse(rows, o = {}) {
  const now = o.now || new Date(), T = rows.map(r => r.map(b => b.text).join('  ')), U = T.map(up), A = T.map(money), n = T.length;
  const right = Math.max(0, ...rows.flat().map(b => b.r)), c = [];
  let sub = null, tax = null, saved = 0, off = 0, cash = false, firstSum = n, hurt = -1, tips = 0, skip = -1;
  for (let i = 0; i < n; i++) {
    const t = U[i]; let a = A[i].filter(x => x.v > 0 || A[i].length === 1);
    const tip = /\bTIPS?\b|GRATUIT/.test(t);
    const isSub = SUB.test(letters(t).replace(/O/g, 'O')) || SUB.test(t), bad = NOT.test(t), isTax = TAX.test(t) && !/PRE-?TAX|TAX ID/.test(t), total = !isSub && word(t.replace(/[^A-Z0-9 ]/g, ' '), 'TOTAL'), grand = GRAND.test(t), bal = /BALANCE|\bBAL\b/.test(t) && !/GIFT|CARD BAL|POINT|PREV|FORWARD/.test(t), pay = PAY.test(t);
    if (!a.length && (total || grand || bal) && !bad) { const r = /(\d{1,4})\s?[-–:;'·~.]\s?(\d{2})\d?\W*$/.exec(digits(T[i])); if (r) a = [{ v: +(r[1] + '.' + r[2]), rough: true }]; else hurt = i; }
    if (!a.length && (total || grand || bal || isSub) && !bad) { // the amount sits on its own, just under or over
      for (const j of [i + 1, i - 1]) if (A[j] && A[j].length === 1 && !/[A-Z]{3}/.test(U[j].replace(/USD/g, '')) && Math.abs(rows[j].Y ?? rows[j][0].y - rows[i][0].y) < rows[i][0].h * 2.2) { a = A[j]; break; }
    }
    if ((isSub || total || isTax || grand) && i < firstSum && a.length && i > 2) firstSum = i;
    if (/\bCASH\b/.test(t) && !/CASH ?BACK|KOHL|CASHIER|CASH REWARD|STAR/.test(t) && a.length && !/CHANGE/.test(t)) cash = true;
    const old = /YTD|YEAR|ANNUAL|LIFETIME|SINCE|TO DATE|COULD|WOULD|UP TO/.test(t), one = /SAV\w*.*\bOFF(?![A-Z])/.test(t); /* "saved 1.00 off 3.99": the first is the saving */
    if (a.length && !old && (one || (/SAVIN/.test(t) && a[a.length - 1].neg))) off += one ? a[0].v : a[a.length - 1].v; /* savings printed item by item */
    else if (/SAVIN|SAVED|INS\w* ?ANT SAV|YOU SAVE|DISCOUNT GIVEN/.test(t) && !old && a.length) saved = Math.max(saved, a[a.length - 1].v);
    if (!a.length && /SAVED|SAVINGS/.test(t) && !/YTD|YEAR|ANNUAL|LIFETIME|SINCE|TO DATE|COULD|WOULD|UP TO/.test(t) && A[i + 1] && A[i + 1].length === 1 && !/[A-Z]{3}/.test(U[i + 1])) { saved = Math.max(saved, A[i + 1][0].v); skip = i + 1; }
    if (!a.length || skip === i) continue;
    const x = a[a.length - 1], k = { v: x.v, neg: x.neg, i, s: 0, tag: '' };
    if (tip && !total) { tips = x.v; k.s = -8; k.tag = 'no'; }
    else if (isSub) { sub = sub ?? x.v; k.s = -5; k.tag = 'sub'; }
    else if (isTax && !total && a.length === 1 && /\bON\s+\$?\s?[\d.,]+\s*$/.test(t)) { k.s = -9; k.tag = 'tax'; } /* only the amount that was taxed, not the tax */
    else if (isTax && !total && sub != null && x.v > sub * .3) { k.tag = ''; } /* too big to be tax: some other amount on the same row */
    else if (isTax && !total) { tax = (tax ?? 0) + x.v; k.s = -9; k.tag = 'tax'; }
    else if (isTax && total) { if (/TOTAL TAX|TAX TOTAL/.test(letters(t))) { tax = Math.max(tax ?? 0, x.v); k.s = -9; k.tag = 'tax'; } else { k.s = 8; k.tag = 'total'; } }
    else if (bad) { k.s = -8; k.tag = 'no'; }
    else if (grand) { k.s = 10; k.tag = 'total'; }
    else if (total) { k.s = 9; k.tag = 'total'; }
    else if (bal) { k.s = 8; k.tag = 'total'; }
    else if (pay && !/CASH/.test(t)) { k.s = 5; k.tag = 'pay'; }
    else if (/\bCASH\b/.test(t)) { k.s = -4; k.tag = 'cash'; }
    k.$ = x.$; c.push(k);
  }
  const eq = (a, b) => Math.abs(a - b) < .011;
  if (hurt >= 0 && sub != null && tax != null && !c.some(k => k.tag === 'total' && eq(k.v, sub + tax))) c.push({ v: +(sub + tax).toFixed(2), i: hurt, s: 9, tag: 'total', guess: true });
  const tag = (...t) => c.filter(k => t.includes(k.tag)), top = Math.max(0, ...c.filter(k => !['no', 'cash'].includes(k.tag)).map(k => k.v));
  for (const k of c) {
    if (k.tag === 'no' || k.tag === 'tax' || !k.v) continue;
    if (sub != null && tax != null && eq(k.v, sub + tax)) k.s += 5; else if (sub != null && eq(k.v, sub) && !tax) k.s += 1;
    k.s += Math.min(8, 4 * tag('total', 'pay').filter(z => z !== k && eq(z.v, k.v)).length);
    if (tips && k.tag === 'total' && c.some(z => z !== k && z.tag === 'total' && eq(k.v, z.v + tips))) k.s += 10;
    if (sub != null && k.v < sub - .01 && k.tag === 'total' && !/DUE/.test(U[k.i])) k.s -= k.v < sub * .3 ? 9 : 3; /* far under the subtotal: the tax, slid onto the total's row */
    if (eq(k.v, top)) k.s += 2; if (k.i > n * .4) k.s += .5;
  }
  const good = c.filter(k => k.v > 0 && k.tag !== 'no' && k.tag !== 'tax' && !(k.neg && !k.tag && c.some(z => !z.neg && z.v > 0))) /* a coupon line is never the total */.sort((a, b) => b.s - a.s || b.v - a.v), win = good[0];
  let total = win && win.s > 1 ? win.v : good.length ? Math.max(...good.map(k => k.v)) : null; const rival = good.find(k => !eq(k.v, win.v));
  /* sure only when the paper says it twice: another line has the same amount, or subtotal and tax add up to it */
  const twice = !!win && (c.some(z => z !== win && z.tag !== 'no' && z.tag !== 'sub' && z.tag !== 'tax' && eq(z.v, win.v)) || (!win.guess && sub != null && tax != null && eq(win.v, sub + tax)));
  const sure = twice && win.s >= 12 && (!rival || win.s - rival.s >= 4);
  const picks = []; for (const k of [...good].sort((a, b) => b.s - a.s || b.v - a.v)) if (!picks.some(p => eq(p, k.v)) && picks.length < 4) picks.push(k.v);

  /* things bought, for splitting one receipt between two piles */
  const items = []; let wait = '';
  const end = Math.min(firstSum, ...c.filter(k => k.tag === 'sub' || k.tag === 'total').map(k => k.i), n);
  for (let i = 0; i < end; i++) {
    const a = A[i], t = T[i], u = U[i]; if (dates(t).length || /\d{3}[-.) ]+\d{3}[-. ]+\d{4}|P\.?O\.? ?BOX|,? [A-Z]{2} \d{5}\b/i.test(t)) { wait = ''; continue; }
    if (!a.length) { wait = /[A-Z]{3}/.test(u) && !/CASHIER|MANAGER|STORE|MEMBER|WELCOME|PHONE|STREET/.test(u) ? t : ''; continue; }
    const x = a[a.length - 1]; let name = digits(t).slice(0, a[0].at).replace(/\d+(?:\.\d+)?\s?(?:LB|OZ|EA|CT)?\s?@.*$/i, '').replace(/^\W+/, '');
    const qty = /@|\bFOR\b|\/ ?(?:LB|EA)/.test(u), bare = name.replace(/[^A-Za-z]/g, '');
    if (x.neg || /COUPON|DISCOUNT|SAVING|MARKDOWN|\bOFF\b|INSTANT/.test(u)) { const p = items[items.length - 1]; if (p && p.amt - x.v >= 0) p.amt = +(p.amt - x.v).toFixed(2); continue; }
    if (bare.length < 2) { if (wait) name = wait; else if (qty) continue; else continue; }
    if (NOT.test(u) && !/POINT/.test(u)) continue;
    wait = ''; const nm = name.replace(/\b\d{5,}\b/g, ' ').replace(/[^\w&%'/.\- ]/g, ' ').replace(/^(?:\d{1,2}\s+|[EFTNX]\s+)/, '').replace(/\s+/g, ' ').trim();
    if (nm && x.v > 0) items.push({ name: nice(nm), amt: x.v });
  }
  const sum = +items.reduce((a, b) => a + b.amt, 0).toFixed(2);

  const S = store(T, rows), when = day(T, now, o.any), txt = U.join(' \n '), ph = txt.match(/\(?(\d{3})\)?[-. ]{1,3}(\d{3})[-. ]{1,2}(\d{4})(?!\d)/);
  let g = '', s = '', how = '';
  if (S.hit) { g = S.hit.S.g; s = S.hit.S.s; how = 'store'; }
  if (/GALLONS|PUMP\s?#|UNLEADED|PRICE\/GAL/.test(txt)) { g = 'car'; s = 'gas'; how = 'word'; }
  else if (!g) for (const [re, G, P] of HINTS) if (re.test(txt)) { g = G; s = P; how = 'word'; break; }
  const back = /\bREFUND|\bRETURN(?:ED)? (?:ITEM|TOTAL|SALE)|MERCHANDISE CREDIT|TOTAL REFUND/.test(txt) && c.some(k => k.neg && total != null && eq(k.v, total)); /* money back only if the total itself has the minus */
  saved = +Math.max(saved, off).toFixed(2);
  const known = !!S.hit && !ANY.has(S.hit.S.name);
  return { store: known || (S.hit && S.own.length < 4) ? S.hit.S.name : S.own, known, g, s, how, date: when ? when.d : null, total, sure, picks, sub, tax, items, tidy: sub != null && Math.abs(sum - sub) < .02, saved: saved && (!total || saved < total * 6) ? saved : 0, cash, back, phone: ph ? ph.slice(1, 4).join('') : '' };
}
