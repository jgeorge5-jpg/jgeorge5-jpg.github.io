/* Turns somebody's recipe page (or words copied from a message) into the same short cards the rest of the app uses. */
import {keysFor, foods, words, FOOD} from './food.js';
const FR = {'½':.5,'⅓':1/3,'⅔':2/3,'¼':.25,'¾':.75,'⅛':.125,'⅜':.375,'⅝':.625,'⅞':.875,'⅕':.2,'⅖':.4,'⅗':.6,'⅘':.8,'⅙':1/6,'⅚':5/6};
const UNIT = {cup:'cup',cups:'cup',c:'cup',tablespoon:'tbsp',tablespoons:'tbsp',tbsp:'tbsp',tbsps:'tbsp',tbs:'tbsp',tbl:'tbsp',teaspoon:'tsp',teaspoons:'tsp',tsp:'tsp',tsps:'tsp',ounce:'oz',ounces:'oz',oz:'oz',pound:'lb',pounds:'lb',lb:'lb',lbs:'lb',gram:'g',grams:'g',gm:'g',gms:'g',g:'g',kg:'kg',kgs:'kg',kilogram:'kg',kilograms:'kg',kilo:'kg',ml:'ml',milliliter:'ml',milliliters:'ml',l:'l',liter:'l',liters:'l',litre:'l',quart:'quart',quarts:'quart',pint:'pint',pints:'pint',clove:'clove',cloves:'clove',can:'can',cans:'can',tin:'can',jar:'jar',jars:'jar',package:'pack',packages:'pack',pkg:'pack',packet:'pack',packets:'pack',pack:'pack',envelope:'pack',bag:'bag',piece:'piece',pieces:'piece',slice:'slice',slices:'slice',sprig:'sprig',sprigs:'sprig',strand:'sprig',stick:'stick',sticks:'stick',stalk:'stalk',stalks:'stalk',rib:'stalk',ribs:'stalk',pinch:'pinch',pinches:'pinch',dash:'dash',bunch:'bunch',bunches:'bunch',handful:'handful',handfuls:'handful',head:'head',heads:'head',inch:'inch',inches:'inch',sheet:'sheet',sheets:'sheet',leaf:'leaf',ear:'ear',ears:'ear'};
export const clean = s => String(s ?? '').replace(/<(?:br|\/p|\/li|\/div)[^>]*>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&(?:amp;)?(#x?[\da-f]+|[a-z]+);/gi, (m, e) => { if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)); return ({amp:'&',nbsp:' ',lt:'<',gt:'>',quot:'"',apos:"'",frac12:'½',frac14:'¼',frac34:'¾',deg:'°',rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',ndash:'–',mdash:'—',hellip:'…',eacute:'é',ntilde:'ñ'})[e] ?? ' '; }).replace(/[\u200b\u200d\ufeff]/g, '').replace(/[\u25a2\u2610\u25fb\u25a1\u2b1c]/g, ' ').replace(/\s+/g, ' ').trim();
/* "1 1/2", "2 to 3", "½ – ¾" at the start of a line */
const NUM = '(?:\\d+\\s*[½⅓⅔¼¾⅛⅜⅝⅞⅕⅖⅗⅘⅙⅚]|[½⅓⅔¼¾⅛⅜⅝⅞⅕⅖⅗⅘⅙⅚]|\\d+\\s*(?:and|&|-)?\\s+\\d+\\s*[/⁄]\\s*\\d+|\\d+\\s*[/⁄]\\s*\\d+|\\d*\\.\\d+|\\d+)';
export function num(s) {
  s = String(s).trim(); let m;
  if ((m = s.match(/^(\d+)?\s*([½⅓⅔¼¾⅛⅜⅝⅞⅕⅖⅗⅘⅙⅚])$/))) return (+m[1] || 0) + FR[m[2]];
  if ((m = s.match(/^(\d+)\s*(?:and|&|-)?\s+(\d+)\s*[/⁄]\s*(\d+)$/))) return +m[1] + m[2] / m[3];
  if ((m = s.match(/^(\d+)\s*[/⁄]\s*(\d+)$/))) return m[1] / m[2];
  return isNaN(+s) ? null : +s;
}
const LEAD = new RegExp(`^(?:about|approx\\.?|approximately|around|~)?\\s*(${NUM})(?:\\s*(?:-|–|—|to|or)\\s*(${NUM}))?\\s*[x×]?\\s*`, 'i');
export function line(text) { // one ingredient line -> {n, q, q2, u, note}
  let s = clean(text).replace(/^[-•*·▪◦‣✔️✅☐]+\s*/, '').replace(/\((?:\s*(?:see\s+)?notes?\s*\d*[^)]*|\s*\$[\d.]+\*?\s*)\)/gi, ' ').replace(/\*+/g, '').replace(/\(\s*\(/g, '(').replace(/\)\s*\)/g, ')').replace(/\(\s*[,;]\s*/g, '(').replace(/\(\s*\)/g, ' ').replace(/\s+/g, ' ').trim();
  const out = {n:'', q:null, q2:null, u:null, note:null}; let m = s.match(LEAD);
  const unit = () => { const w = s.match(/^([a-z]+)\b\.?\s*/i); if (!w) return null; const u = w[1] === 'T' ? 'tbsp' : UNIT[w[1].toLowerCase()]; if (!u || (u === 'l' && w[1].length === 1 && !/^l\b/i.test(w[1])) || (u === 'head' && !/^heads?\b\s+(?:of|garlic|cabbage|lettuce|cauliflower|broccoli|romaine)/i.test(s)) || (u === 'leaf') || (u === 'stalk' && /^ribs?\b\s*(?:of|eye)?/i.test(w[0]) && !/^ribs?\b\s+(?:of\s+)?celery/i.test(s)) || (u === 'clove' && /^cloves\b\s*(?:,|\(|$)/i.test(s) && !/garlic/i.test(s))) return null; s = s.slice(w[0].length); return u; };
  if (m) {
    out.q = num(m[1]); out.q2 = m[2] ? num(m[2]) : null; s = s.slice(m[0].length);
    if (out.q2 != null && out.q2 <= out.q) out.q2 = null;
    const size = s.match(/^\((?:about\s*)?([\d.½¼¾/ -]+\s*-?\s*(?:ounces?|oz\.?|pounds?|lbs?\.?|grams?|g|inch(?:es)?|ml)[^)]*)\)\s*/i) || s.match(/^([\d.½¼¾/]+\s*-?\s*(?:ounce|oz\.?|pound|lb\.?|gram|g|inch))\s+(?=(?:cans?|jars?|packages?|pkgs?|bags?|packs?|packets?|blocks?|sticks?|bottles?|tins?|piece)\b)/i);
    if (size) { out.note = size[1].replace(/\s+/g, ' ').trim(); s = s.slice(size[0].length); }
    if (/^["”″]\s*/.test(s) && !/^["”″]\s*[x×]/.test(s)) { s = s.replace(/^["”″]\s*/, ''); out.u = 'inch'; } else out.u = unit();
    if (out.u) { // "1 kg / 2 lb beef", "1 cup (240ml) milk", "2 tablespoons plus 1 teaspoon"
      const U2 = '(cups?|tbsps?|tablespoons?|tsps?|teaspoons?|oz|ounces?|lbs?|pounds?|g|gm|grams?|kg|ml|sticks?)\\b\\.?', RG = `(${NUM})(?:\\s*(?:-|–|to)\\s*(${NUM}))?\\s*${U2}`;
      const two = s.match(new RegExp(`^(?:/|\\|)\\s*${RG}\\s*`, 'i')) || s.match(new RegExp(`^\\(\\s*(?:about\\s*)?${RG}([^()]*)\\)\\s*`, 'i'));
      if (two) { const u2 = UNIT[two[3].toLowerCase()], metric = x => ['g','kg','ml','l'].includes(x); if (metric(out.u) && !metric(u2)) { out.q = num(two[1]); out.q2 = two[2] ? num(two[2]) : null; out.u = u2; } s = s.slice(two[0].length); const ex = (two[4] || '').replace(/^[\s,;/]+/, ''); if (ex && !/\d/.test(ex)) s = s + `, ${ex}`; }
      const plus = s.match(new RegExp(`^(?:plus|\\+|and)\\s+(${NUM})\\s*(tablespoons?|tbsps?|teaspoons?|tsps?)\\b\\.?\\s*`, 'i'));
      if (plus) { const t = {cup:48, tbsp:3, tsp:1}, u2 = UNIT[plus[2].toLowerCase()]; if (t[out.u] && t[u2]) out.q += num(plus[1]) * t[u2] / t[out.u]; s = s.slice(plus[0].length); }
    }
  } else if ((m = s.match(/^(?:a|an)\s+(?:(?:small|large|big|generous)\s+)?(pinch|dash|handful|bunch|few|splash)\s+(?:of\s+)?/i)) || (m = s.match(/^(pinch|dash|handful|bunch|splash)\s+(?:of\s+)?/i))) { const u = UNIT[m[1].toLowerCase()]; if (u) { out.q = 1; out.u = u; } s = s.slice(m[0].length); if (!u) out.note = 'a ' + m[1].toLowerCase(); }
  if (out.u === 'kg') { out.q = +(out.q * 2.2046).toFixed(1); if (out.q2) out.q2 = +(out.q2 * 2.2046).toFixed(1); out.u = 'lb'; }
  s = s.replace(/^of\s+/i, '').replace(/^(?:heaping|heaped|scant|packed|level)\s+/i, '');
  const notes = out.note ? [out.note] : [];
  s = s.replace(/\(([^()]*)\)/g, (_, x) => { x = x.replace(/\s*[-–,]?\s*\b(?:see\s+)?notes?\s*\d+.*$/i, '').replace(/^[\s,;/]+|[\s,;/]+$/g, ''); if (x) notes.push(x); return ' '; }).replace(/[()]/g, ' ');
  const c = s.search(/\s*[,;]\s+|\s+[–—-]\s+/); if (c > 2) { const t = s.slice(c).replace(/^\s*[,;–—-]\s*/, '').trim(); if (t) notes.push(t); s = s.slice(0, c); }
  out.n = s.replace(/\s+/g, ' ').replace(/^[\s,;:/-]+|[\s,;:./-]+$/g, '').replace(/\s*\bto taste\b/i, () => { notes.push('to taste'); return ''; }).trim();
  if (!out.n && notes.length) out.n = notes.shift();
  out.note = notes.filter(Boolean).join(', ').replace(/\s+,/g, ',').slice(0, 90) || null;
  return out;
}
const DUR = /(\d+(?:\.\d+)?|\d+\s*[½¼¾]|\d+\s+\d\/\d|[½¼¾]|\d\/\d|an|one|two|three|half an?)\s*(?:(?:-|–|—|to|or)\s*(\d+(?:\.\d+)?|\d+\s*[½¼¾]))?\s*(?:more\s+|additional\s+|full\s+)?(hours?|hrs?|hr|minutes?|mins?|min)\b(?:\s*(?:and\s+)?(\d+)\s*(?:minutes?|mins?))?/i;
export function minutes(text) { // the first wait in a step, lower end of a range
  const m = String(text).match(DUR); if (!m) return null; const w = {an:1, one:1, two:2, three:3}; let v = w[m[1].toLowerCase()] ?? (/^half/i.test(m[1]) ? .5 : num(m[1])); if (v == null) return null;
  if (/^h/i.test(m[3])) v = v * 60 + (+m[4] || 0); v = Math.round(v); return v >= 2 && v <= 1440 ? v : null;
}
const CHAT = /\bpictured (?:with|here|above|below)\b|\b(?:follow|tag) (?:me|us)\b|\bleave (?:me )?a (?:comment|review|rating)\b|\b(?:click|tap) here\b|\bsubscribe\b|\brate this recipe\b/i;
const ABBR = /\b(?:approx|min|mins|hr|hrs|tbsp|tsp|oz|lb|lbs|no|vs|etc|e\.g|i\.e|temp|dr|mr|mrs|st)\.$/i;
export function sentences(t) {
  const out = []; let cur = '';
  for (const p of clean(t).split(/(?<=[.!?])\s+(?=[A-Z“"(0-9])/)) { cur = cur ? cur + ' ' + p : p; if (!ABBR.test(cur)) { out.push(cur); cur = ''; } }
  if (cur) out.push(cur); return out.filter(x => /[a-z]{2}/i.test(x) && !CHAT.test(x));
}
const wc = s => s.split(/\s+/).length;
/* Long paragraphs become small cards: a few sentences each, with the food that goes in and a timer */
export function easySteps(list, ing) {
  const keys = ing.map(i => { const k = keysFor(i.n), w = words(i.n).filter(x => x.length > 2); return {k:k.flatMap(x => x.split('+')), last:w[w.length - 1]}; }), seen = new Set(), out = [];
  for (const raw of list) {
    const o = typeof raw === 'string' ? {t:raw} : raw;
    const t = clean(o.t).replace(/^\s*(?:step\s*)?\d{1,2}\s*[.):-]\s+/i, '').replace(/\((?:see\s+)?(?:notes?|photo|video|image|pic)[^)]*\)/gi, '').replace(/\s*[–—-]?\s*(?:see|watch) (?:the )?(?:video|notes?)[^.]*\.?/gi, '.').replace(/\s+([.,;])/g, '$1').replace(/\.{2,}/g, '.').trim();
    if (!/[a-z]{3}/i.test(t)) continue;
    let chunk = [], h = o.h || null; const put = () => { if (!chunk.length) return; const s = chunk.join(' '); chunk = []; const f = new Set(foods(s).map(x => x.key)), w = new Set(words(s)), use = []; keys.forEach((k, i) => { if (!seen.has(i) && (k.k.some(x => f.has(x)) || (!k.k.length && k.last && w.has(k.last)))) { seen.add(i); use.push(i); } }); out.push({t:s, use, min:minutes(s), safe:null, ...(h ? {h} : {})}); h = null; };
    for (const s of sentences(t)) { const n = wc(chunk.join(' ')); if (chunk.length && (n + wc(s) > 34 || (minutes(chunk.join(' ')) && minutes(s)))) put(); chunk.push(s); }
    put();
  }
  return out;
}
/* ---------- reading a page ---------- */
const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
const iso = s => { s = String(s || ''); if (!/^P/.test(s)) return null; const [d, t = ''] = s.split('T'), g = (x, r) => +(x.match(r)?.[1] || 0); return g(d, /(\d+)D/) * 1440 + g(t, /(\d+)H/) * 60 + g(t, /(\d+)M/) || null; };
const clock = s => { s = String(s || ''); const g = r => +(s.match(r)?.[1] || 0); return g(/(\d+)\s*d(?:ay)?s?\b/i) * 1440 + g(/(\d+)\s*h(?:ou)?rs?\b/i) * 60 + g(/(\d+)\s*m(?:in(?:ute)?s?)?\b/i) || null; };
function findLd(x, out = []) { if (Array.isArray(x)) x.forEach(y => findLd(y, out)); else if (x && typeof x === 'object') { if (arr(x['@type']).includes('Recipe')) out.push(x); findLd(x['@graph'], out); if (x.mainEntity) findLd(x.mainEntity, out); } return out; }
const pic = x => typeof x === 'string' ? x : Array.isArray(x) ? pic(x[0]) : x?.url ? pic(x.url) : x?.contentUrl || '';
function ldSteps(x, h) { if (typeof x === 'string') return x.split(/\n+|<\/li>|<\/p>/).map(t => ({t, h})).filter(s => clean(s.t)); if (Array.isArray(x)) { let first = h; return x.flatMap(y => { const r = ldSteps(y, first); if (r.length && typeof y !== 'object') first = null; else if (r.length && y['@type'] !== 'HowToSection') first = null; return r; }); } if (!x || typeof x !== 'object') return []; if (x['@type'] === 'HowToSection' || (x.itemListElement && !x.text)) return ldSteps(x.itemListElement, clean(x.name) || h); return [{t:x.text || x.name || '', h}]; }
function fromLd(doc) {
  const all = []; for (const s of doc.querySelectorAll('script[type*="ld+json"]')) { const t = s.textContent; for (const c of [t, t.replace(/[\u0000-\u001f]+/g, ' ')]) { try { findLd(JSON.parse(c), all); break; } catch {} } }
  const r = all.filter(x => arr(x.recipeIngredient || x.ingredients).length).sort((a, b) => arr(b.recipeIngredient).length - arr(a.recipeIngredient).length)[0]; if (!r) return null;
  const a = arr(r.aggregateRating)[0] || {}, y = arr(r.recipeYield).map(String), au = arr(r.author)[0];
  return {name:clean(r.name), by:clean(typeof au === 'string' ? au : au?.name), stars:+a.ratingValue || null, count:+String(a.ratingCount || a.reviewCount || 0).replace(/,/g, '') || 0, image:pic(r.image), minutes:iso(r.totalTime) || ((iso(r.prepTime) || 0) + (iso(r.cookTime) || 0)) || null, yields:y.sort((p, q) => q.length - p.length)[0] || '', cuisine:arr(r.recipeCuisine).join(' '), course:arr(r.recipeCategory).join(' '), lines:arr(r.recipeIngredient || r.ingredients).map(t => ({t})), steps:ldSteps(r.recipeInstructions)};
}
const T = (el, q) => clean(el?.querySelector(q)?.textContent);
const src = im => { if (!im) return ''; const c = ['data-pin-media', 'data-lazy-src', 'data-src', 'src'].map(k => im.getAttribute(k)).filter(u => u && /^https?:/.test(u)); return c[0] || ''; };
function fromWprm(doc) {
  const el = [...doc.querySelectorAll('.wprm-recipe-container, .wprm-recipe')].find(e => e.querySelector('.wprm-recipe-ingredient')) || (doc.querySelector('.wprm-recipe-ingredient') ? doc.body || doc : null); if (!el) return null;
  const lines = [], steps = [], done = new Set();
  const groups = el.querySelectorAll('.wprm-recipe-ingredient-group');
  for (const g of groups.length ? groups : [el]) { const h = groups.length ? T(g, '.wprm-recipe-ingredient-group-name').replace(/:$/, '') : ''; for (const li of g.querySelectorAll('.wprm-recipe-ingredient')) { const t = clean(li.textContent.replace(/[▢□]/g, ' ')); if (!t || done.has(t + h)) continue; done.add(t + h); const q = c => T(li, '.wprm-recipe-ingredient-' + c); lines.push({t:[q('amount'), q('unit'), q('name')].filter(Boolean).join(' ') || t, extra:q('notes'), g:h || null}); } }
  const ig = el.querySelectorAll('.wprm-recipe-instruction-group');
  for (const g of ig.length ? ig : [el]) { let h = ig.length ? T(g, '.wprm-recipe-instruction-group-name').replace(/:$/, '') : ''; const tx = g.querySelectorAll('.wprm-recipe-instruction-text'); for (const s of tx.length ? tx : g.querySelectorAll('.wprm-recipe-instruction')) { const t = s.innerHTML; if (!clean(t)) continue; steps.push({t, h:h || null}); h = null; } }
  const part = k => { const g = u => parseInt(T(el, `.wprm-recipe-${k}-${u}`)) || 0; return g('days') * 1440 + g('hours') * 60 + g('minutes'); };
  return {name:T(el, '.wprm-recipe-name'), by:T(el, '.wprm-recipe-author'), stars:parseFloat(T(el, '.wprm-recipe-rating-average')) || null, count:+T(el, '.wprm-recipe-rating-count').replace(/\D/g, '') || 0, image:src(el.querySelector('.wprm-recipe-image img')), minutes:part('total_time') || part('prep_time') + part('cook_time') || null, yields:(T(el, '.wprm-recipe-servings') + ' ' + T(el, '.wprm-recipe-servings-unit')).trim(), cuisine:T(el, '.wprm-recipe-cuisine'), course:T(el, '.wprm-recipe-course'), lines, steps};
}
function fromTasty(doc) {
  const el = [...doc.querySelectorAll('.tasty-recipes')].find(e => e.querySelector('.tasty-recipes-ingredients li, .tasty-recipes-ingredients p')); if (!el) return null;
  const walk = (box, one) => { const out = []; let h = null; if (!box) return out; for (const e of box.querySelectorAll('h3,h4,h5,strong,b,li,p')) { const t = clean(e.textContent), tag = e.tagName.toLowerCase(); if (!t) continue; if (/^h\d$/.test(tag)) { if (!/^(ingredients|instructions|directions)/i.test(t)) h = t.replace(/:$/, ''); continue; } if (tag === 'strong' || tag === 'b') { const p = e.parentElement; if (p && p.tagName === 'P' && clean(p.textContent) === t && t.length < 50) h = t.replace(/:$/, ''); continue; } if (tag === 'p' && (e.closest('li') || (t === h) || clean(e.querySelector('strong,b')?.textContent) === t)) continue; if (tag === 'li' && e.querySelector('li')) continue; if (/^cook ?mode|prevent your screen/i.test(t)) continue; out.push({t:one ? t : e.innerHTML, g:h, h}); if (!one) h = null; } return out; };
  const pics = [...el.querySelectorAll('.tasty-recipes-image img, img')].map(src).filter(Boolean);
  return {name:T(el, '.tasty-recipes-title') || T(el, 'h2'), by:T(el, '.tasty-recipes-author-name'), stars:parseFloat(T(el, '.average')) || null, count:+T(el, '.count').replace(/\D/g, '') || 0, image:pics[0] || '', minutes:clock(T(el, '.tasty-recipes-total-time')) || (clock(T(el, '.tasty-recipes-prep-time')) || 0) + (clock(T(el, '.tasty-recipes-cook-time')) || 0) || null, yields:T(el, '.tasty-recipes-yield').replace(/\s*\d+x\s*$/i, ''), cuisine:T(el, '.tasty-recipes-cuisine'), course:T(el, '.tasty-recipes-category'), lines:walk(el.querySelector('.tasty-recipes-ingredients'), true).map(({t, g}) => ({t, g})), steps:walk(el.querySelector('.tasty-recipes-instructions'), false).map(({t, h}) => ({t, h}))};
}
function fromMicro(doc) {
  const el = doc.querySelector('[itemtype*="schema.org/Recipe"]'); if (!el) return null; const all = p => [...el.querySelectorAll(`[itemprop="${p}"]`)];
  const lines = [...all('recipeIngredient'), ...all('ingredients')].map(e => ({t:clean(e.textContent)})).filter(x => x.t); if (!lines.length) return null;
  const st = all('recipeInstructions').flatMap(e => { const li = [...e.querySelectorAll('li,p')]; return (li.length ? li : [e]).map(x => ({t:x.innerHTML})); });
  return {name:clean(all('name')[0]?.textContent), by:clean(all('author')[0]?.textContent), stars:parseFloat(all('ratingValue')[0]?.getAttribute('content') || all('ratingValue')[0]?.textContent) || null, count:parseInt(all('ratingCount')[0]?.getAttribute('content') || all('ratingCount')[0]?.textContent || all('reviewCount')[0]?.textContent) || 0, image:src(all('image')[0]) || all('image')[0]?.getAttribute('content') || '', minutes:iso(all('totalTime')[0]?.getAttribute('content') || all('totalTime')[0]?.getAttribute('datetime')), yields:clean(all('recipeYield')[0]?.textContent), lines, steps:st};
}
const SITE = {'recipetineats.com':'RecipeTin Eats','natashaskitchen.com':'Natasha’s Kitchen','vegrecipesofindia.com':'Veg Recipes of India','indianhealthyrecipes.com':'Swasthi’s Recipes','foodnetwork.com':'Food Network','kingarthurbaking.com':'King Arthur Baking','sallysbakingaddiction.com':'Sally’s Baking','budgetbytes.com':'Budget Bytes','onceuponachef.com':'Once Upon a Chef','spendwithpennies.com':'Spend With Pennies','spoonforkbacon.com':'Spoon Fork Bacon','marcellinaincucina.com':'Marcellina In Cucina','loveandlemons.com':'Love and Lemons','themediterraneandish.com':'The Mediterranean Dish','nishkitchen.com':'Nish Kitchen','kannammacooks.com':'Kannamma Cooks','whiskaffair.com':'Whisk Affair','ministryofcurry.com':'Ministry of Curry','isabeleats.com':'Isabel Eats','maricruzavalos.com':'Maricruz Avalos','mexicoinmykitchen.com':'Mexico in My Kitchen','muybuenoblog.com':'Muy Bueno','cookieandkate.com':'Cookie and Kate','allrecipes.com':'Allrecipes','seriouseats.com':'Serious Eats','tasteofhome.com':'Taste of Home','bonappetit.com':'Bon Appétit','epicurious.com':'Epicurious','cooking.nytimes.com':'NYT Cooking','simplyrecipes.com':'Simply Recipes','facebook.com':'Facebook','instagram.com':'Instagram','tiktok.com':'TikTok','youtube.com':'YouTube','youtu.be':'YouTube','pinterest.com':'Pinterest','myheartbeets.com':'My Heart Beets','gimmesomeoven.com':'Gimme Some Oven','pipingpotcurry.com':'Piping Pot Curry','hebbarskitchen.com':'Hebbar’s Kitchen','archanaskitchen.com':'Archana’s Kitchen','smittenkitchen.com':'Smitten Kitchen','food52.com':'Food52','thepioneerwoman.com':'The Pioneer Woman','delish.com':'Delish','sipandfeast.com':'Sip and Feast','southernliving.com':'Southern Living','bbcgoodfood.com':'Good Food'};
export const host = u => { try { return new URL(u).hostname.replace(/^(www|m|amp)\./, ''); } catch { return ''; } };
export const siteName = u => { const h = host(u); if (SITE[h]) return SITE[h]; return h.split('.').slice(0, -1).pop()?.replace(/(^|-)(\w)/g, (_, a, b) => (a ? ' ' : '') + b.toUpperCase()) || h; };
const KIND = (course, name) => { const s = `${course} ${name}`.toLowerCase(); return /dessert|cake|cookie|sweet|pie\b|brownie|pudding|ice cream|tart|payasam|halwa|candy|muffin/.test(s) && !/pot pie|shepherd/.test(s) ? 'sweet' : /breakfast|brunch|pancake|waffle/.test(s) ? 'breakfast' : /soup|stew/.test(s) ? 'soup' : /bread|roll|focaccia|naan|biscuit/.test(s) ? 'bread' : /side|salad|condiment|sauce|dip/.test(s) ? 'side' : /snack|appetizer/.test(s) ? 'snack' : 'dinner'; };
const CUIS = (c, name) => { const s = `${c} ${name}`.toLowerCase(); return /kerala|malabar|malayali|nadan/.test(s) ? 'kerala' : /ital/.test(s) ? 'italian' : /mexic|tex-mex/.test(s) ? 'mexican' : /americ|southern|cajun/.test(s) ? 'american' : null; };
/* raw page facts -> a card */
export function tidy(r, url) {
  if (!r || !r.lines?.length || !r.steps?.length) return null;
  const ing = r.lines.map(l => { const o = line(l.t); if (l.extra) { const x = clean(l.extra).replace(/\(?\s*(?:see\s+)?\bnotes?\s*\d+[^)]*\)?/gi, '').replace(/\((?:see\s+)?notes?\b[^)]*\)/gi, '').replace(/^[\s,;(]+|[\s,;)]+$/g, '').replace(/\s+/g, ' ').trim(); if (x && !/^note/i.test(x)) o.note = [o.note, x].filter(Boolean).join(', ').slice(0, 90); } o.g = l.g || null; o.opt = /optional|garnish/i.test(`${l.t} ${l.extra || ''}`); o.k = keysFor(o.n); return o; }).filter(o => o.n && !/^(for the|ingredients)\b.*:$/i.test(o.n));
  const steps = easySteps(r.steps, ing), y = clean(r.yields).replace(/^(?:about|approx\w*|makes|yields?|serves)\s*:?\s*/i, '');
  const people = !y || /serving|people|person|portion|serves|^\d+\s*\(?as an? /i.test(y) || /^\d+(?:\s*(?:-|–|to)\s*\d+)?$/.test(y), yn = people ? parseInt(y.match(/\d+/)?.[0]) || 4 : null, doz = y.match(/^(\d+(?:\.\d+)?)\s*dozen\s*(.*)$/i);
  const makes = people ? null : (doz ? `${doz[1] * 12} ${doz[2].replace(/^[^a-z]*(?:inch|")?\s*/i, '')}`.trim() : y).slice(0, 34);
  if (!ing.length || !steps.length) return null;
  return {id:'my-' + hash(url || r.name + ing.map(i => i.n).join()), name:tidyName(r.name), local:null, cuisine:CUIS(r.cuisine || '', r.name || ''), kind:KIND(r.course || '', r.name || ''), image:r.image || '', minutes:r.minutes || null, serves:yn, makes, line:'', spice:0, stars:r.stars ? Math.round(r.stars * 100) / 100 : null, count:r.count || 0, site:url ? siteName(url) : null, url:url || null, by:(r.by || '').replace(/\s*[|–—].*$/, '').trim() || null, ing, steps, auto:true};
}
export const tidyName = n => {
  const full = clean(n); let s = full.replace(/\s*[|–—].*$/, '').replace(/\s*\((?:[^)]*(?:recipe|video|style|family|easy|juicy|real|double)[^)]*)\)/gi, '');
  const FLUFF = /^(?:the|my|our)?\s*(?:very\s+)?(?:best|favou?rite|easy|easiest|perfect|ultimate|authentic|homemade|simple|quick|classic|amazing|deliciously|delicious|moist|go-to|ever|traditional|real)(?:\s*(?:,|&|and|ever)?\s*(?:best|favou?rite|easy|easiest|perfect|ultimate|authentic|homemade|simple|quick|amazing|deliciously|delicious|moist|ever|traditional|real))*\s+/i;
  s = s.replace(FLUFF, '').replace(/^recipes?\s+(?:for|from)\s+/i, '').replace(/\s+recipes?\b.*$/i, '').replace(/^how to (?:make|cook)\s+/i, '').replace(FLUFF, '').replace(/^(?:for|with)\s+/i, '').replace(/\s+/g, ' ').replace(/\s*[!:,.-]+\s*$/, '').trim();
  if (s.length < 3) s = full; if (s === s.toUpperCase()) s = s.toLowerCase(); if (!/\p{Lu}/u.test(s.slice(1))) s = s.replace(/(^|\s)(\p{Ll})(?=\p{L}{2})/gu, (_, a, c) => a + c.toUpperCase()); return (s[0] || '').toUpperCase() + s.slice(1) || 'My recipe';
};
export const hash = s => { let h = 5381; for (const c of String(s)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
export function readDoc(doc, url) {
  const ld = fromLd(doc), card = fromWprm(doc) || fromTasty(doc) || fromMicro(doc), best = card && card.lines.length && card.steps.length ? card : ld; if (!best) return null;
  const o = best === ld ? null : ld, m = k => doc.querySelector(`meta[property="og:${k}"],meta[name="og:${k}"]`)?.getAttribute('content') || '';
  const r = {...best, name:best.name || o?.name || clean(m('title')) || clean(doc.querySelector('title')?.textContent), by:best.by || o?.by, stars:best.stars || o?.stars, count:best.count || o?.count || 0, image:(o?.image || (best === ld && best.image)) || m('image') || best.image, minutes:best.minutes || o?.minutes, yields:best.yields || o?.yields, cuisine:best.cuisine || o?.cuisine, course:best.course || o?.course};
  return tidy(r, url);
}
/* ---------- words copied from WhatsApp, Facebook or a page ---------- */
const H_ING = /^\W*(?:the\s+)?(?:ingredients?|you(?:'ll| will)? need|what you(?:'ll)? need|things needed|for the \w+(?: \w+)?)\b[^a-z]*(?:\(.*\))?\s*:?\s*$/i, H_STEP = /^\W*(?:the\s+)?(?:instructions?|directions?|method|preparation(?: method)?|steps?|how to (?:make|cook|prepare)(?: it)?|procedure|recipe method|cooking instructions)\b[^a-z]*:?\s*$/i, H_END = /^\W*(?:notes?|recipe notes?|nutrition(?: facts| information)?|tips?|video|comments?|reviews?|equipment|storage|faqs?|did you make this|you may also like|more recipes|tags?|keywords?|cook's notes?|recipe tips?)\b\s*(?:\([^)]*\))?\s*:?\s*$/i, JUNK = /^(?:advertisement|cook mode.*|prevent your screen.*|original recipe .*|yields? .*serv.*|\d+x|1\/2x|[1-3]x|us customary.*|metric|print|save|share|pin|rate|jump to recipe|deselect all|add all ingredients.*|shop ingredients|dotdash meredith.*|keep screen awake|step \d+|gather .*ingredients\.?|follow us.*|#\S+(?:\s+#\S+)*|https?:\S+)$/i;
export function readText(text, url) {
  const L = String(text || '').replace(/\r/g, '').replace(/\u2022/g, '\n• ').replace(/([^\n])\s+(?=(?:ingredients?|method|directions?|instructions?|preparation)\s*:)/gi, '$1\n').replace(/^([^\n]{8,}?[.!?])\s+(?=\d+\s*[\d/½¼¾]*\s+[a-z])/i, '$1\n').split('\n').map(x => x.replace(/[\u200b\u200e\u200f\ufeff]/g, '').replace(/^[\s\-•*·▪◦‣✔✅☐▢]+/, '').replace(/^\p{Extended_Pictographic}+\s*/u, '').trim()).filter(x => x && !JUNK.test(x)); if (!L.length) return null;
  let mode = '', g = null, name = ''; const lines = [], steps = [], loose = [];
  const isIng = s => LEAD.test(s) && s.length < 110 && !/^\d{1,2}[.)]\s/.test(s);
  for (let s of L) {
    const inl = s.match(/^\W*(ingredients?|method|directions?|instructions?|preparation|steps?)\s*[:\-–]\s*(.+)$/i);
    if (inl && inl[2].length > 2) { mode = /^ing/i.test(inl[1]) ? 'i' : 's'; s = inl[2]; if (mode === 'i' && s.split(',').length > 2) { s.split(/,\s*(?![^(]*\))/).forEach(t => t.trim() && lines.push({t:t.trim(), g:null})); continue; } }
    else if (H_STEP.test(s)) { mode = 's'; continue; } else if (/^\W*ingredients?\b/i.test(s) && s.length < 46) { mode = 'i'; continue; } else if (H_END.test(s) || (mode === 's' && /^\W*(?:tips?|notes?|nutrition|storage)\s*[:\-]/i.test(s))) { if (mode === 's') mode = 'x'; continue; }
    else if (mode === 'i' && s.length < 46 && (/:$/.test(s) || H_ING.test(s)) && !LEAD.test(s)) { g = s.replace(/[:*]+$/, '').replace(/^for (?:the )?/i, '').replace(/^\w/, c => c.toUpperCase()); continue; }
    if (mode === 'x') continue;
    if (!name && !mode && !isIng(s)) { name = s.replace(/[*_~]+/g, '').replace(/\p{Extended_Pictographic}|\ufe0f/gu, '').replace(/([.!?])[.!?]*\s.*$/, '').trim().slice(0, 70); continue; }
    if (mode === 'i') { if (!isIng(s) && /[.!]$/.test(s) && s.split(' ').length > 9) { mode = 's'; steps.push({t:s}); } else lines.push({t:s, g}); }
    else if (mode === 's') steps.push({t:s}); else loose.push(s);
  }
  if (!lines.length || !steps.length) for (const s of loose) { if (!lines.length || isIng(s) || (s.split(' ').length < 6 && foods(s).length && !steps.length)) { if (isIng(s) || foods(s).length) lines.push({t:s, g:null}); } else if (s.split(' ').length > 3) steps.push({t:s}); }
  if (!lines.length && !steps.length) return null;
  const r = {name:name || 'My recipe', lines, steps, yields:(text.match(/(?:serves|servings?|yields?)\s*:?\s*(\d+)/i) || [])[1] || '', minutes:clock((text.match(/total(?: time)?\s*:?\s*((?:\d+\s*h\w*\s*)?(?:\d+\s*m\w*)?)/i) || [])[1]), image:'', stars:null, count:0};
  if (!steps.length) r.steps = [{t:'Cook it the way you know.'}]; if (!lines.length) return null;
  return tidy(r, url);
}
/* ---------- links ---------- */
export function cleanLink(text) {
  const m = String(text || '').match(/https?:\/\/[^\s<>"']+/i) || String(text || '').match(/\b(?:[a-z0-9-]+\.)+(?:com|org|net|in|co|uk|blog|kitchen|recipes|be|us|ca|au)(?:\/[^\s<>"']*)?/i); if (!m) return null;
  let u = m[0].replace(/[).,;!\]]+$/, ''); if (!/^http/i.test(u)) u = 'https://' + u;
  try { let x = new URL(u); for (let i = 0; i < 3; i++) { const q = /(^|\.)(facebook|instagram|google|youtube)\.com$/.test(x.hostname) && /^\/(l\.php|url|redirect|linkshim)/.test(x.pathname) ? x.searchParams.get('u') || x.searchParams.get('url') || x.searchParams.get('q') : null; if (!q || !/^http/.test(q)) break; x = new URL(q); }
    for (const k of [...x.searchParams.keys()]) if (/^(utm_|fbclid|gclid|mibextid|igsh|igshid|si$|ref$|share|epik|smid|amp$|__)/i.test(k)) x.searchParams.delete(k); if (!/youtu/.test(x.hostname)) x.hash = ''; return x.href; } catch { return null; }
}
export const tube = u => (String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/) || [])[1] || null;
