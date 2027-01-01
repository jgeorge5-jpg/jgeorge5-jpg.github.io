/* Reads the pages of a card bill: every charge on them, which ones she already has a receipt for, and a first guess at the pile for the rest. The pages themselves aren't kept. */
import { S, day, at, add, parts } from './store.js';
import { money } from './parse.js';
import { STORES } from './stores.js';

const MON = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 }, tight = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
/* names as card companies shorten them */
const MORE = [['5BELOW', 'Five Below', 'house', 'home'], ['99RANCH', '99 Ranch Market', 'food', ''], ['LOWES', "Lowe's", 'house', 'garden'], ['UBER', 'Uber', 'other', 'trip'], ['YOUTUBE', 'YouTube', 'house', 'net'], ['APPLESERVICES', 'Apple', 'house', 'phone'], ['ULTA', 'Ulta', 'me', 'makeup'], ['ROSS', 'Ross', 'me', 'clothes'], ['BELK', 'Belk', 'me', 'clothes'], ['KOHLS', "Kohl's", 'me', 'clothes'], ['MACYS', "Macy's", 'me', 'clothes'], ['ZARA', 'Zara', 'me', 'clothes'], ['LIDL', 'Lidl', 'food', ''], ['ALDI', 'ALDI', 'food', ''], ['QVC', 'QVC', 'me', 'clothes'], ['HOA', 'HOA', 'house', ''], ['AMZN', 'Amazon', 'house', 'home'], ['AMAZON', 'Amazon', 'house', 'home'], ['WALMART', 'Walmart', 'food', ''], ['WMSUPERC', 'Walmart', 'food', ''], ['COSTCOGAS', 'Costco Gas', 'car', 'gas'], ['COSTCOWHSE', 'Costco', 'food', ''], ['SHELLOIL', 'Shell', 'car', 'gas'], ['EXXON', 'Exxon', 'car', 'gas'], ['CIRCLEK', 'Circle K', 'car', 'gas'], ['BPPRODUCTS', 'BP', 'car', 'gas'], ['CVSPHARM', 'CVS', 'doctor', 'medicine'], ['ATTBILL', 'AT&T', 'house', 'phone'], ['ATTPAYMENT', 'AT&T', 'house', 'phone'], ['VZWRLSS', 'Verizon', 'house', 'phone'], ['TMOBILE', 'T-Mobile', 'house', 'phone'], ['SPECTRUM', 'Spectrum', 'house', 'net'], ['GFLENV', 'GFL', 'house', 'trash'], ['REPUBLICSERV', 'Republic Services', 'house', 'trash'], ['NETFLIX', 'Netflix', 'house', 'net'], ['HULU', 'Hulu', 'house', 'net'], ['SPOTIFY', 'Spotify', 'family', 'kids'], ['APPLECOMBILL', 'Apple', 'house', 'phone'], ['INSURANCE', 'Insurance', 'house', ''], ['STATEFARM', 'State Farm', 'house', ''], ['GEICO', 'Geico', 'car', 'fix'], ['PROGRESSIVE', 'Progressive', 'car', 'fix'], ['DENTAL', '', 'doctor', 'visit'], ['DENTIST', '', 'doctor', 'visit'], ['MEDICAL', '', 'doctor', 'visit'], ['PHYSICIAN', '', 'doctor', 'visit'], ['PEDIATR', '', 'doctor', 'visit'], ['DERMATOL', '', 'doctor', 'visit'], ['PHARMACY', '', 'doctor', 'medicine'], ['SALON', '', 'me', 'hair'], ['NAILS', '', 'me', 'hair'], ['JEWEL', '', 'me', 'jewelry'], ['CHURCH', '', 'family', 'church'], ['RESTAURANT', '', 'other', 'out'], ['PIZZA', '', 'other', 'out'], ['GRILL', '', 'other', 'out'], ['INTERESTCHARGE', 'Card interest', 'other', 'misc'], ['FINANCECHARGE', 'Card interest', 'other', 'misc'], ['LATEFEE', 'Card fee', 'other', 'misc'], ['DUEFEE', 'Card fee', 'other', 'misc'], ['TRANSACTIONFEE', 'Card fee', 'other', 'misc'], ['ADVANCEFEE', 'Card fee', 'other', 'misc'], ['PAYMENTFEE', 'Card fee', 'other', 'misc'], ['ANNUALFEE', 'Card fee', 'other', 'misc'], ['MEMBERSHIPFEE', 'Card fee', 'other', 'misc']];
const title = s => s.toLowerCase().replace(/(^|[\s&.'-])([a-z])/g, (m, a, b) => a + (a === "'" ? b : b.toUpperCase())).trim();
const STATE = /\s(?:A[LKZR]|C[AOT]|D[CE]|FL|GA|HI|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[AT]|W[AIVY])(?:\s\d{5})?\s*$/, TWO = /\s(?:HOLLY|WAKE|CHAPEL|NEW|SAN|LOS|LAS|FORT|SAINT|ST|WEST|EAST|NORTH|SOUTH|FUQUAY|ROCKY|HIGH|WINSTON|SANTA|EL|DES|LITTLE|MOUNT|PALO|MORRIS)\s[A-Z]+$/;
function tidy(s) { // HARRIS TEETER #0214 ANYTOWN NC  becomes  Harris Teeter
  let t = s.toUpperCase().replace(/^(?:SQ|TST|SP|PP|PAYPAL|PY|FSP|CKE|IC|DD)\s?\*+\s?/, '').replace(/\s\d{1,5}\s[A-Z ]+\s(?:ST|RD|AVE|BLVD|DR|HWY|LN|PKWY|WAY|CIR)\b.*$/, '').replace(/\(RETURN\)|\b\d{3}[-. ]?\d{3}[-. ]?\d{4}\b|\s\d{3}-(?:\d{3})?-?\s*$/g, ' '), cut = t.replace(/\s?#\s?\d+.*$/, '').replace(/\s[A-Z]*\d{4,}[A-Z\d]*\b.*$/, '');
  if (cut !== t) t = cut; else if (STATE.test(t)) { t = t.replace(STATE, '').trimEnd(); if (/\s/.test(t)) t = TWO.test(t) ? t.replace(TWO, '') : /\s[A-Z]{3,}$/.test(t) && t.split(/\s+/).length > 1 ? t.replace(/\s+[A-Z]+$/, '') : t; }
  t = t.replace(/[^A-Z0-9&'. -]/g, ' ').replace(/\s+/g, ' ').trim(); return title(t.length < 2 ? s.slice(0, 24) : t.slice(0, 28));
}
/* what the bank itself calls the store, used when the name says nothing */
const CALLED = [[/SUPERMARKET|GROCER/, 'food', ''], [/GASOLINE|GAS STATION/, 'car', 'gas'], [/RESTAURANT|DINING/, 'other', 'out'], [/MEDICAL|HEALTH ?CARE/, 'doctor', 'visit'], [/TRAVEL|HOTEL|AIRLINE/, 'other', 'trip']];
function guess(raw, more = '') {
  const k = tight(raw.replace(/^H ?& ?M\b/i, 'HENNESMAURITZ')), me = S.learn[tidy(raw).toLowerCase()]; let hit = null; if (me?.g) return { store: me.store || tidy(raw), g: me.g, s: me.s || '' };
  for (const [key, name, g, s] of MORE) if ((key.length > 4 ? k.includes(key) : raw.toUpperCase().split(/[^A-Z0-9]+/)[0] === key || (key === 'AMZN' && k.includes(key))) && (!hit || key.length > hit.n)) hit = { n: key.length, store: name || tidy(raw), g, s };
  for (const x of STORES) for (const key of x.keys) { const ok = key.length > 4 ? k.includes(key) : raw.toUpperCase().split(/[^A-Z0-9]+/)[0] === key; if (ok && (!hit || key.length >= hit.n)) hit = { n: key.length, store: /^[a-z]+(?: [a-z]+)?$/.test(x.name.slice(1)) && ['doctor', 'family'].includes(x.g) && !['CVS', 'Walgreens'].includes(x.name) ? tidy(raw) : x.name, g: x.g, s: x.s }; }
  const town = /\b(?:TOWN|CITY|VILLAGE|COUNTY) OF [A-Z]{3,}\b/.exec(raw.toUpperCase()); if (town && /UTIL|WATER|SEWER|\bUB\b|E-?BILL|WEB ?PAY/.test(raw.toUpperCase())) hit = { n: 99, store: title(town[0]).replace(' Of ', ' of '), g: 'house', s: 'water' };
  const L = hit && S.learn[hit.store.toLowerCase()]; if (L?.g) { hit.g = L.g; hit.s = L.s || ''; } if (hit) return hit; const say = `${/^TST\W/i.test(raw) ? 'RESTAURANT' : ''} ${raw} ${more}`.toUpperCase(), c = CALLED.find(c => c[0].test(say)), d = !c && more && guess(`${raw} ${more}`); return { store: tidy(raw), g: c ? c[1] : d ? d.g : '', s: c ? c[2] : d ? d.s : '' };
}
/* ---------- the charges on one page ----------
   Two shapes. On paper every line starts with its day: day, store, amount. On a phone the day stands over a few stores ("Yesterday"), or in small print under each one.
   The reader gives boxes of words with their place, so the column the amounts stand in tells a charge from everything else that has a price. */
const MM = 'JAN(?:UARY)?|FEB(?:RUARY)?|MAR(?:CH)?|APR(?:IL)?|MAY|JUNE?|JULY?|AUG(?:UST)?|SEPT?(?:EMBER)?|OCT(?:OBER)?|NOV(?:EMBER)?|DEC(?:EMBER)?', WEEK = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const DAY = `(?<![\\d/])(?:(\\d{1,2})\\s?/\\s?(\\d{1,2})(?:\\s?/\\s?(\\d{4}|\\d{2}))?|\\b(${MM})\\.?\\s?(\\d{1,2})(?:,?\\s?(20\\d\\d))?)(?![\\d/])`, LEAD = '^\\W{0,3}(?:(?:PENDING|PROCESSING|POSTED)\\b)?\\W{0,4}';
const FIRST = new RegExp(`${LEAD}(?:(?:SUN|MON|TUE|WED|THU|FRI|SAT)[A-Z]*\\W{1,3})?${DAY}\\*?`, 'i'), AGO = new RegExp(`${LEAD}(TODAY|YESTERDAY|${WEEK.join('|')}|JUST NOW|\\d+ ?(?:M|MIN|MINUTE|H|HR|HOUR)S? AGO)(?=\\s*$|\\s*[^\\w\\s']|\\s\\s| AT | APPLE)`, 'i');
const WAITS = /^\W*(?:PENDING|PROCESSING)\b/i, LIST = /^\W*(?:(?:RECENT|ACCOUNT|ALL|LATEST|POSTED)\b.*)?(?:ACTIVITY|TRANSACTIONS|POSTED)\W*$/i, FOUR = /^\W*[\dO]{4}\s+(?=\d{1,2}\/\d)/;
/* money paid to the card, in the banks' own words. "ATT*BILL PAYMENT" is a store, so it stays */
const PAID = /THANK ?YOU|^ACH DEPOSIT|INTERNET TRANSFER|^(?:(?:ONLINE|MOBILE|ELECTRONIC|INTERNET|AUTOMATIC|AUTO|WEB|PHONE|CARD|CREDIT CARD|BILL ?PAY|ACH|E|BA|CHASE|CITI(?:BANK)?|CAPITAL ONE|DISCOVER|AMEX|AMERICAN EXPRESS|WELLS FARGO|BANK OF AMERICA|SYNCHRONY|APPLE CARD)[\s*-]*)*(?:PAYMENTS?\b|PYMT|PMT\b|AUTO ?PAY|DIRECT ?PAY)(?!\s*(?:PLAN|PROTECT|FEE)|\*)/;
const PAYS = /PA[YV]MENT|PYMT|\bPMT\b|AUTO ?PAY/, BILLER = /^(?:AT&?T|VZW|VERIZON|T-?MOBILE|SPECTRUM|DUKE|DOMINION|(?:CITY|TOWN|COUNTY|VILLAGE) OF)\b/;
/* sums, limits, whole months and rewards. New Balance and Total Wine are stores */
const SUMS = /^(?:SUB ?)?TOTALS?(?:\W*$|\W+(?:FEES?|INTEREST|PURCHASES?|PAYMENTS?|OTHER|NEW|CHARGES?|TRANSACTIONS?|DAILY|PENDING|SPEN[TD]\w*|BALANCE|CREDITS?|DUE|MINIMUM|FOR|CASH)\b)|: TOTAL |THIS (?:PERIOD|CYCLE)|(?:CURRENT|STATEMENT|CARD|OUTSTANDING|REMAINING|PREVIOUS|LAST|TOTAL|BEGINNING|ENDING) (?:STATEMENT )?BALANCE|AVAILABLE|CREDIT (?:ACCESS )?LI(?:NE|MIT)|MINIMUM|^(?:CURRENT |YOUR |TOTAL )?(?:PAYMENT|AMOUNT) DUE|DUE DATE/, OWED = /^NEW BALANCE(?: TOTAL| AS OF.*)?\W*$/, MONTH = new RegExp(`^(?:${MM})(?:\\W+20\\d\\d)?\\W*$`), PERKS = /CASH ?BACK|REWARD|POINTS|EARNED|SPEN[TD]|SAVED|OFFER/i;
const OWN = /^\W*(?:INTEREST CHARGED? (?:ON|TO)|PURCHASE INTEREST|(?:LATE|PAST DUE|ANNUAL|ANNUAL MEMBERSHIP|MEMBERSHIP|FOREIGN TRANSACTION|CASH ADVANCE|BALANCE TRANSFER|RETURNED PAYMENT) FEE)\b/; /* the card's own charges */
const SHOP = /SUB ?TOTAL|CASHIER|CHANGE DUE|\bTENDER|ITEMS? SOLD|AUTH ?CODE|APPROVAL|\bKWH\b|DATE OF SERVICE|^\W*(?:(?:GRAND )?TOTAL|(?:SALES )?TAX)\b[\W\d]*$/; /* words of a receipt or of some other bill */
const FRONT = /PREVIOUS (?:\w+ )?BALANCE|BALANCE SUMMARY|SUMMARY OF ACCOUNT|PAYMENT INFORMATION/; /* the bill's first page: sums only */
const TYPE = /\s{2,}(MERCHANDISE|SUPERMARKETS|RESTAURANTS|GASOLINE|SERVICES|TRAVEL\/ ?ENTERTAINMENT|MEDICAL SERVICES|DEPARTMENT STORES|HOME IMPROVEMENT|GOVERNMENT SERVICES|AUTOMOTIVE|EDUCATION|WAREHOUSE CLUBS)\W*$/i; /* one bank prints the kind of store in its own column */
const letters = s => s.replace(/[^A-Za-z]/g, '').length, named = s => letters(s) > 2 || (letters(s) === 2 && !STATE.test(` ${s.trim().toUpperCase()}`) && !/[AP]M\W*$/i.test(s)), /* H&M and BP are names, a lone NC or 7:41 PM is not */
   parts3 = m => ({ m: m[4] ? MON[m[4].slice(0, 3).toUpperCase()] : +m[1], d: +(m[2] || m[5]), y: (y => y && y < 100 ? 2000 + y : y)(+(m[3] || m[6] || 0)) }), real = q => new Date(q.y, q.m - 1, q.d, 12);

/* the day the bill closed: the end of "11/29/26 - 12/28/26", or the day after the words */
function closing(T) {
  for (const t of T) { const L = [...t.matchAll(new RegExp(DAY, 'gi'))].map(m => ({ ...parts3(m), at: m.index, end: m.index + m[0].length }));
    for (let k = 1; k < L.length; k++) { const a = L[k - 1], b = L[k]; if (!b.y || !/^\W*(?:TO|THROUGH|THRU)?\W*$/i.test(t.slice(a.end, b.at))) continue; const n = (real(b) - real({ ...a, y: a.y || (a.m > b.m ? b.y - 1 : b.y) })) / 864e5; if (n > 24 && n < 36) return { m: b.m, d: b.d, y: b.y }; } }
  for (const t of T) { const m = new RegExp(`(?:CLOSING|CLOSE|STATEMENT) DATE\\W*${DAY}|BALANCE AS OF\\W*${DAY}`, 'i').exec(t), q = m && parts3(m[1] || m[4] ? m : m.slice(6)); if (q?.y) return q; }
  return 0;
}
/* the new balance: the amount after those words, or right under them */
function newBalance(rows, A, mh) {
  let best = 0; rows.forEach((r, i) => r.forEach((b, j) => { const u = b.text.toUpperCase(); if (!/(?:NEW|STATEMENT) BALANCE(?: TOTAL)?(?:\W*$|[\s:=]*\$)|NEW BALANCE AS OF|^YOUR [A-Z]+ BALANCE\W*$/.test(u) || /REMAINING|PREVIOUS|LAST/.test(u)) return;
    let a = A[i].find(a => a.j >= j); for (let k = i + 1; !a && k < rows.length && k < i + 5; k++) a = A[k].find(a => Math.abs(a.x - b.x) < mh * 1.5); if (a && !a.neg && a.v > best) best = a.v; })); return best;
}
/* the same line on the next photo can be read a letter differently, or without the day that stood over it. It takes the name and the day it had before, so it isn't counted twice */
let before = [], stamp = 0; const twos = s => { const t = tight(s).replace(/0/g, 'O').replace(/5/g, 'S'); return new Set([...t].slice(1).map((c, i) => t[i] + c)); }, alike = (a, b) => { const A = twos(a), B = twos(b); let n = 0; for (const x of A) n += B.has(x); return n > Math.min(A.size, B.size) * .6; };
function match(out) {
  if (Date.now() - stamp > 6e5) before = []; stamp = Date.now();
  for (const x of out) { const L = before.filter(y => y.amt === x.amt && alike(y.raw, x.raw)), y = L.find(y => y.at === x.at) || L.find(y => x.noday > 1 || y.noday > 1); if (!y) continue; x.raw = y.raw; if (x.noday > 1) x.at = y.at; else if (y.noday > 1) { y.at = x.at; delete y.noday; } }
  before.push(...out); return out;
}
export function charges(rows, now = new Date()) {
  const T = rows.map(r => r.map(b => b.text).join('  ')), U = T.map(t => t.toUpperCase()), B = rows.flat(), today = day(now), out = [], info = { bill: 0, close: closing(T) }; if (!B.length) return { list: out, info };
  const mh = B.map(b => b.h).sort((a, b) => a - b)[B.length >> 1], wide = Math.max(...B.map(b => b.r)) - Math.min(...B.map(b => b.x)), Y = rows.map(r => r.map(b => b.y).sort((a, b) => a - b)[(r.length - 1) >> 1]);
  /* every amount and its place. A plus sign on a charge list means money back. A little mark glued to the cents reads as one more digit */
  const A = rows.map((r, i) => r.flatMap((b, j) => money(b.text.replace(/^(\W?\$[\d,]+\.\d\d)\d$/, '$1')).map(a => { const w = (b.r - b.x) / b.text.length, pre = b.text.slice(0, a.at) || (j ? r[j - 1].text : ''); return { i, j, y: b.y, at: a.at, v: a.v, $: a.$, w, neg: a.neg || /\+\s?$|^\s*[-–—]\s*$/.test(pre), x: b.x + a.at * w, r: b.text.length - a.end < 3 ? b.r : b.x + a.end * w }; })));
  info.bill = newBalance(rows, A, mh);
  /* no year printed: the last time that day came round. On a bill from a year ago that is counted from the day it closed */
  const end = info.close && real(info.close) < now ? real(info.close) : null, shut = end && now - end > 330 * 864e5 ? end : now, when = q => { if (q.m < 1 || q.m > 12 || q.d < 1 || q.d > 31) return null; const D = real({ ...q, y: q.y || shut.getFullYear() }); if (!q.y && day(D) > day(shut)) D.setFullYear(D.getFullYear() - 1); return day(D); };
  const dayOf = s => { const t = s.replace(/^(\D*\d\d)\/(\d\d)[17Il|](?=(?:20)?\d\d(?!\d))/, '$1/$2/').replace(/^(\D*\d\d)[17Il|](?=\d\d\/(?:20)?\d\d(?!\d))/, '$1/'); let m = FIRST.exec(t), at; if (m) return (at = when(parts3(m))) && { at, n: m[0].length }; if (!(m = AGO.exec(t))) return null; const w = WEEK.indexOf(m[1].toUpperCase()); return { ago: 1, at: add(today, w >= 0 ? -((now.getDay() - w + 7) % 7 || 7) : /^Y/i.test(m[1]) ? -1 : 0), n: m[0].length }; };
  /* the day on each line, from p to n: in front (some put the card's last four numbers before it), or in a box of its own further on */
  const two = T.some(t => /(?:^|[\s/])0\d\//.test(t) || /\d\/0\d(?!\d)/.test(t)), twice = t => two ? t.replace(/^(\D*)1\//, '$111/').replace(/^(\D*\d\d\/)([12])(?=\/|\s|$)/, '$1$2$2') : t; /* 12/1/26 on a page that prints 12/09/26: one of two equal digits got lost */
  const D = rows.map((r, i) => { let d = dayOf(twice(T[i].replace(FOUR, ''))), p = 0; for (let j = 1; !d && j < r.length && j < 4 && !/\b(?:DUE|CLOS\w*|AS OF|BY|UNTIL|THROUGH|PERIOD|STATEMENT|BALANCE|AVAILABLE)\b|\$/.test(U[i].slice(0, p + r[j - 1].text.length)); j++) { p += r[j - 1].text.length + 2; d = dayOf(r[j].text); } return d && d.at <= today ? { ...d, p, n: p + d.n } : null; });

  /* the column of the charges: where most lines with a day have an amount. If two are equal, the one called Amount, or the one with more money in it */
  const same = (a, r) => Math.abs(a.r - r) < wide * .04, cash = A.flat().filter(a => a.v), titles = B.filter(b => /^\W*AMOUNT\b/i.test(b.text)); let col = null, top = 0;
  for (const a of cash) { const on = new Set(); let n = titles.some(b => same(b, a.r)) ? .5 : 0; for (const b of cash) if (same(b, a.r)) { if (!on.has(b.i)) n += D[b.i] ? 1 : .001; on.add(b.i); n += b.v / 1e9; } if (n > top) { top = n; col = a.r; } }
  const cr = B.find(b => /^CREDITS$/i.test(b.text)), ch = B.find(b => /^CHARGES$/i.test(b.text)), back = cr && ch && ch.x > cr.r && Math.abs(ch.y - cr.y) < mh; if (back) col = ch.r; /* one bank has a column for money back, without a minus */
  if (col === null) return { list: out, info };
  const main = A.map(L => { const a = L.filter(a => same(a, col)).pop(), b = !a && back && L.filter(a => same(a, cr.r)).pop(); return a || (b ? { ...b, neg: true } : null); });
  /* where the others have a dollar sign, this one's was read as a 5: $86.80 as 586.80 */
  const got = main.filter(Boolean), ws = got.map(a => a.w).sort((a, b) => a - b); if (got.filter(a => a.$).length > got.length * .6) for (const a of got) if (!a.$ && /^5\d/.test(a.v) && a.w < ws[ws.length >> 1] * 1.1) a.v = +a.v.toFixed(2).slice(1);
  const words = i => { const a = main[i]; return (a ? rows[i].slice(0, a.j + 1).map((b, j) => j < a.j ? b.text : b.text.slice(0, a.at)) : rows[i].map(b => b.text)).filter(Boolean).join('  ').replace(FOUR, '').replace(/[-–+=$\s]+$/, ''); };
  /* noday: 1 when the bank gives none yet, 2 when it isn't on this picture. wait: still pending, so the amount can change */
  const put = (i, at, text, more, noday, wait, shop) => { const a = main[i], raw = text.replace(/\s+/g, ' ').trim(), N = raw.toUpperCase(); if (!a.v || at > today || !named(raw) || (!OWN.test(N) && (SUMS.test(N) || MONTH.test(N) || (OWED.test(`${N} ${more.toUpperCase()}`.trim()) && !shop) || PAID.test(N) || (a.neg && PAYS.test(N) && !BILLER.test(N))))) return; out.push({ at, raw, amt: Math.round(a.v * 100) * (a.neg ? -1 : 1), ...guess(raw, more), ...(noday && { noday }), ...(wait && { wait: 1 }) }); };
  const held = T.map((t, i) => i).filter(i => main[i]), name = i => { const n = words(i), d = D[i]; return !d ? n : named(n.slice(d.n)) ? n.slice(d.n) : n.slice(0, d.p); }, dated = held.filter(i => D[i] && !D[i].ago && named(name(i))), isDay = i => D[i] && !dated.includes(i), alone = T.map((t, i) => isDay(i) && D[i].at).filter(Boolean);
  /* a long name can take two lines, with the day and the amount beside the second */
  const upper = i => { const u = i - 1, b = rows[i].find((b, j) => j < main[i].j && letters(b.text) > 1 && !dayOf(b.text)) || rows[i][0]; return u > 0 && !D[u] && !A[u].length && Math.abs(rows[u][0].x - b.x) < mh && Y[i] - Y[u] < mh * 1.3 && Y[u] - Y[u - 1] > (Y[i] - Y[u]) * 1.5 ? T[u] + ' ' : ''; };

  if (dated.length > 2 || (dated.length && dated.length >= alone.length)) { /* paper */
    const slid = dated.map(i => main[i].y - rows[i][0].y).sort((a, b) => a - b), up = slid[slid.length >> 1] < 0; /* on a page that isn't flat the amount slides onto the small line over or under its own */
    T.forEach((t, i) => { if (!D[i] || main[i] || letters(t.slice(D[i].n)) < 5) return; const k = (up ? [i - 1, i + 1] : [i + 1, i - 1]).find(k => main[k] && !D[k] && Math.abs(Y[k] - Y[i]) < mh * 1.5 && !SUMS.test(U[k])); if (k === undefined) return; main[i] = { ...main[k], j: rows[i].length, at: 0 }; main[k] = null; dated.push(i); });
    let last = today, off = false, wait = false; const X = dated.map(i => rows[i].find((b, j) => j <= main[i].j && letters(b.text) > 2 && !dayOf(b.text))?.x ?? 0).sort((a, b) => a - b), nx = X[X.length >> 1]; /* where the names stand */
    T.forEach((t, i) => {
      if (/YEAR-?TO-?DATE|CHARGE CALCULATION|PERCENTAGE RATE/.test(U[i])) off = true; if (!main[i]) { if (WAITS.test(t)) wait = true; else if (LIST.test(t)) wait = false; return; }
      let n = name(i); if (D[i]) { off = false; last = D[i].at; const m = /^\s/.test(n) && FIRST.exec(n), two = m && when(parts3(m)); if (two && two >= add(last, -15) && two <= add(last, 15)) { n = n.slice(m[0].length); if (two < last) last = two; } const j = rows[i].findIndex(b => Math.abs(b.x - nx) < mh); if (j > 0 && j < main[i].j) n = words(i).slice(rows[i].slice(0, j).map(b => b.text + '  ').join('').length - (FOUR.exec(T[i])?.[0].length || 0)); n = upper(i) + n; } /* two days: bought, then booked. Then the name, where the names stand */
      const kind = TYPE.exec(n)?.[1] || (D[i] ? T[i].slice(0, D[i].p) : ''); n = n.replace(TYPE, '').replace(/^\s*(?:(?:\d{4}|REGULAR|DEFERRED)\s\s+|(?=(?:[A-Z]*\d){5})[A-Z\d]{11,}\s+)+/i, '').replace(/(?:\s{2,}(?=\S*\d)[-$\dOSBIl][\dOSBIl\s,.$%]*)+$/, ''); /* the bank's long number in front, small numbers behind */
      if (D[i]) put(i, last, n, kind, 0, wait); else if (!off && OWN.test(U[i])) put(i, end ? day(end) : last, n, '', 2); /* interest often has no day */
      else if (!off && Math.abs(rows[i][0].x - nx) < mh && dated.some(k => Math.abs(Y[k] - Y[i]) < mh * 3.5)) put(i, i < dated[0] ? D[dated[0]].at : last, upper(i) + n, '', 2); /* a store whose day couldn't be read: the day of the line next to it */
    });
    return { list: match(out), info };
  }
  /* phone. Not without a sign that it is a bank's list: its words, two different days, or one day and a dollar sign on every amount */
  if (U.some(u => SHOP.test(u) || FRONT.test(u)) || !(new Set(alone).size > 1 || (got.length > 1 && got.every(a => a.$) && T.some((t, i) => isDay(i) && !/\d:\d\d/.test(t))) || T.some(t => WAITS.test(t) || LIST.test(t)))) return { list: out, info };
  info.bill = 0; /* what the app calls statement balance belongs to the month before these charges */
  const groups = []; T.forEach((t, i) => i && Y[i] - Y[i - 1] < mh * 1.5 && !(isDay(i) && main[i + 1] && Y[i + 1] - Y[i] < Y[i] - Y[i - 1]) ? groups[groups.length - 1].push(i) : groups.push([i])); /* lines close together belong to one charge; a day nearer to the line below stands over it */
  let over = null, small = false, found = []; const some = groups.map(G => G.filter(i => main[i] && !SUMS.test(U[i]))).filter(N => N.length), both = some.length > 2 && some.filter(N => N.length === 2).length > some.length * .7; /* each amount has a second one under it: what is owed after it */
  for (const G of groups) {
    const N = G.filter(i => main[i] && !SUMS.test(U[i])).slice(0, both ? 1 : 99), k0 = G.indexOf(N[0]), above = G.some((i, k) => k <= k0 && isDay(i));
    G.forEach((i, k) => {
      const head = !N.length || k < k0; if (isDay(i) && (head || above)) over = D[i].at; else if (head && WAITS.test(T[i])) over = 'wait'; else if (head && LIST.test(T[i])) { over = null; found = found.filter(x => x.at); } /* what stood above the list were sums */
      if (!N.includes(i)) return; const to = G.indexOf(N[N.indexOf(i) + 1]), rest = G.slice(k + 1, to < 0 ? G.length : to), d = above ? -1 : rest.find(isDay) ?? -1, own = j => !isDay(j) && !WAITS.test(T[j]) && !LIST.test(T[j]);
      let n = name(i); if (N.length === 1) n = [...G.slice(0, k).filter(own).map(words), n].join(' ').trim(); if (!named(n)) n = T[rest.find(own)] || ''; if (d >= 0) small = true;
      const wait = over === 'wait' || rest.some(j => WAITS.test(T[j])); found.push({ i, n, wait, at: D[i] ? D[i].at : d >= 0 ? D[d].at : wait ? 'wait' : over, more: rest.map(j => T[j]).join(' ') });
    });
  }
  found.forEach((x, k) => { if (x.at && x.at !== 'wait') return put(x.i, x.at, x.n, x.more, 0, x.wait, 1); if (!x.at && (PERKS.test(x.n) || (small && k === found.length - 1))) return; /* the last one may be cut off at the edge: it comes whole on the next picture */
    const y = x.at ? null : found.slice(0, k).reverse().concat(found.slice(k)).find(y => y.at && y.at !== 'wait'); put(x.i, y ? y.at : today, x.n, x.more, x.at ? 1 : 2, x.wait); });
  if (out.length > 3 && out.filter(x => x.amt < 0).length > out.length * .7) for (const x of out) x.amt = -x.amt; /* some show money spent with a minus */
  return { list: match(out), info };
}
/* which charges already have a receipt: same amount, within a few days */
export function sortOut(list) { const used = new Set(), have = [], fresh = []; for (const c of list) { const e = S.list.find(e => !used.has(e.id) && e.card !== false && e.amt === c.amt && e.at >= add(c.at, -10) && e.at <= add(c.at, 4)); if (e) { used.add(e.id); have.push({ ...c, e }); } else fresh.push(c); } return { have, fresh }; }
