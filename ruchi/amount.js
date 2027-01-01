/* Amounts the way a cook says them, for any number of people */
const F = [[0, ''], [.125, '⅛'], [.25, '¼'], [1 / 3, '⅓'], [.375, '⅜'], [.5, '½'], [.625, '⅝'], [2 / 3, '⅔'], [.75, '¾'], [.875, '⅞'], [1, '']];
export function frac(x, step) {
  if (x == null) return ''; if (step) x = Math.max(step, Math.round(x / step) * step); if (x >= 20) return String(Math.round(x)); if (x >= 10) x = Math.round(x * 2) / 2;
  let i = Math.floor(x + 1e-6), r = x - i, b = F.reduce((p, c) => Math.abs(c[0] - r) < Math.abs(p[0] - r) ? c : p); if (b[0] === 1) { i++; b = F[0]; }
  return (i ? i : '') + b[1] || (x > 0 ? '⅛' : '0');
}
/* When a recipe is scaled, round to spoons and cups people own */
const SPOON = {tsp:[0, .25, .5, .75, 1], tbsp:[0, .5, 1], cup:[0, .25, 1 / 3, .5, 2 / 3, .75, 1], lb:[0, .25, .5, .75, 1], oz:[0, .5, 1], inch:[0, .5, 1]};
function kitchen(q, u) { const l = SPOON[u]; if (!l) return q; if (u === 'tsp' && q < .19) return .125; if (q < .12) return q; const i = Math.floor(q + 1e-6), r = q - i; let b = l.reduce((p, c) => Math.abs(c - r) < Math.abs(p - r) ? c : p); if (i + b === 0) b = l[1]; return i + b; }
const MANY = {cup:'cups', clove:'cloves', can:'cans', piece:'pieces', slice:'slices', sprig:'sprigs', stick:'sticks', pinch:'pinches', bunch:'bunches', head:'heads', jar:'jars', pack:'packs', bag:'bags', stalk:'stalks', dash:'dashes', handful:'handfuls', sheet:'sheets', ear:'ears', quart:'quarts', pint:'pints'};
export function amount(i, f = 1, part) { // i: ingredient, f: how many times the recipe, part: {q,u} when only some goes in
  let q = part ? part.q : i.q, q2 = part ? part.q2 : i.q2, u = part && 'u' in part ? part.u : i.u; if (q == null) return ''; q *= f; if (q2) q2 *= f;
  if (f !== 1) { if (u === 'tsp' && q >= 3 && !q2) { q /= 3; u = 'tbsp'; } if (u === 'tbsp' && q >= 4 && !q2 && Math.abs(q / 4 - Math.round(q / 4)) < .02) { q /= 16; u = 'cup'; } if (u === 'oz' && q >= 32) { q /= 16; u = 'lb'; } if (u === 'g' && q >= 1000) { q /= 1000; u = 'kg'; } q = kitchen(q, u); if (q2) q2 = kitchen(q2, u); }
  const st = u === 'g' || u === 'ml' ? (q > 100 ? 10 : 5) : u == null || MANY[u] && u !== 'cup' ? .5 : 0, a = frac(q, q < .5 && st === .5 ? 0 : st), b = q2 ? frac(q2, st) : '';
  const n = b && b !== a ? `${a} to ${b}` : a; if (u === 'inch') return `${n}-inch piece`; if (!u) return n; return `${n} ${(q2 || q) > 1.001 && MANY[u] ? MANY[u] : u}`;
}
export function time(m) { if (!m) return ''; m = Math.round(m); if (m < 60) return `${m} min`; if (m >= 1440) { const d = Math.floor(m / 1440), h = Math.round(m % 1440 / 60); return `${d} day${d > 1 ? 's' : ''}${h ? ` ${h} hr` : ''}`; } const h = Math.floor(m / 60), r = m % 60; return r ? `${h} hr ${r} min` : `${h} hr`; }
export const long = m => { if (m < 60) return `${m} minute${m === 1 ? '' : 's'}`; const h = Math.floor(m / 60), r = m % 60; return `${h} hour${h > 1 ? 's' : ''}${r ? ` ${r} minutes` : ''}`; };
const SAY = {'⅛':'an eighth', '¼':'a quarter', '⅓':'a third', '⅜':'three eighths', '½':'half', '⅝':'five eighths', '⅔':'two thirds', '¾':'three quarters', '⅞':'seven eighths'};
export const aloud = s => String(s).replace(/(\d+)([⅛¼⅓⅜½⅝⅔¾⅞])/g, (_, a, b) => `${a} and ${SAY[b] === 'half' ? 'a half' : SAY[b]}`).replace(/([⅛¼⅓⅜½⅝⅔¾⅞]) (cup|tsp|tbsp|lb)\b/g, (_, a, u) => `${SAY[a]} ${SAY[a] === 'half' ? 'a ' : ''}${{tsp:'teaspoon', tbsp:'tablespoon', lb:'pound', cup:'cup'}[u]}`).replace(/[⅛¼⅓⅜½⅝⅔¾⅞]/g, a => SAY[a]).replace(/°\s*F/g, ' degrees').replace(/\btbsp\b/g, 'tablespoons').replace(/\btsp\b/g, 'teaspoons').replace(/\blb\b/g, 'pounds').replace(/\boz\b/g, 'ounces').replace(/\bhr\b/g, 'hour').replace(/\bmin\b/g, 'minutes').replace(/(\d)\s*x\s*(\d)/g, '$1 by $2');
