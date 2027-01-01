/* Goes and gets recipes: one at a time when she pastes a link, and a few new ones a day for the feed.
   Most good recipe sites run on WordPress, which offers its posts to any browser. Her phone asks the site itself, politely, a handful of posts a day. */
import {readDoc, readText, cleanLink, tube, host, siteName, clean, hash, tidyName} from './parse.js';
import {words} from './food.js';
const wait = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms))]);
const getText = async (u, o = {}, ms = 12000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, {credentials:'omit', signal:c.signal, ...o}); if (!r.ok) throw new Error('http ' + r.status); return await r.text(); } finally { clearTimeout(t); } };
const getJson = async (...a) => JSON.parse(await getText(...a));
export const dom = {parse:h => new DOMParser().parseFromString(h, 'text/html')};
const FIELDS = '_fields=id,slug,link,title,content,jetpack_featured_media_url,yoast_head_json.og_image';
function fromPost(p, url) {
  const doc = dom.parse(p?.content?.rendered || ''), c = readDoc(doc, url || p.link); if (!c) return null;
  if (!c.name || c.name === 'My recipe') c.name = clean(p.title?.rendered) || c.name;
  c.image = c.image || p.jetpack_featured_media_url || p.yoast_head_json?.og_image?.[0]?.url || ''; return c;
}
const NOT_WP = /(^|\.)(foodnetwork|allrecipes|seriouseats|simplyrecipes|bonappetit|epicurious|nytimes|kingarthurbaking|tasteofhome|food52|facebook|instagram|tiktok|pinterest|google|bbcgoodfood|delish|youtube|yummly|eatingwell|southernliving|foodandwine|marthastewart)\.com$/;
async function fromSite(url) { // ask the recipe's own site
  const u = new URL(url); if (NOT_WP.test(u.hostname)) throw new Error('not wordpress');
  const slug = decodeURIComponent(u.pathname).replace(/\/(?:amp|print|embed)?\/?$/, '').split('/').pop().replace(/\.html?$/, ''); if (!slug) throw new Error('no page');
  for (const kind of ['posts', 'pages', 'recipe']) { let j; try { j = await getJson(`${u.origin}/wp-json/wp/v2/${kind}?slug=${encodeURIComponent(slug)}&${FIELDS}`); } catch (e) { if (kind === 'posts') throw e; continue; } const c = j[0] && fromPost(j[0], url); if (c) return c; }
  throw new Error('no recipe there');
}
async function fromReader(url) { // a public reading service, for sites that are not on WordPress
  const h = await getText('https://r.jina.ai/' + url, {headers:{'X-Return-Format':'html'}}, 20000), c = readDoc(dom.parse(h), url); if (!c) throw new Error('no recipe there'); return c;
}
async function look(url) { // at least its name and photo
  const d = await getJson('https://api.microlink.io/?url=' + encodeURIComponent(url), {}, 12000); if (d.status !== 'success') throw new Error('nothing'); const x = d.data;
  return {name:tidyName(x.title || '') || siteName(url), image:x.image?.url || '', by:x.author || null};
}
async function fromVideo(id, url) {
  let v = {}; try { v = await getJson('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id), {}, 9000); } catch {}
  const base = {name:clean(v.title || 'Cooking video').replace(/\s*[|│॥].*$/, '').slice(0, 70), image:`https://i.ytimg.com/vi/${id}/hqdefault.jpg`, by:v.author_name || null, video:id, site:'YouTube', url:'https://www.youtube.com/watch?v=' + id};
  let card = null; try { const t = await getText('https://r.jina.ai/https://www.youtube.com/watch?v=' + id, {}, 20000), m = t.match(/(?:^|\n)[^\n]*\bingredients?\b[\s\S]{0,4000}/i); if (m) card = readText(m[0].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\n(?:show less|transcript|comments?|\d+(?:\.\d+)?[KM]? (?:views|likes))[\s\S]*$/i, ''), base.url); } catch {}
  return card && card.ing.length >= 3 && card.steps.length >= 2 ? {...card, ...base, id:'my-' + hash(id)} : {...bare(base), id:'my-' + hash(id)};
}
const bare = b => ({local:null, cuisine:null, kind:'dinner', minutes:null, serves:4, makes:null, line:'', spice:0, stars:null, count:0, ing:[], steps:[], auto:true, only:true, ...b}); // only the address is known
/* -> {card, full} ; full is false when only the name and photo could be saved */
export async function grab(text, say = () => {}) {
  const url = cleanLink(text); if (!url) return {error:'nolink'};
  const id = tube(url); if (id) { say('video'); const c = await fromVideo(id, url); return {card:c, full:!c.only}; }
  say('door');
  const tries = [fromSite(url), new Promise((ok, no) => setTimeout(() => fromReader(url).then(ok, no), NOT_WP.test(new URL(url).hostname) ? 0 : 900))];
  try { const c = await Promise.any(tries); say('found'); return {card:{...c, url, site:siteName(url)}, full:true}; } catch {}
  say('photo'); let b = {}; try { b = await look(url); } catch {}
  const name = b.name || decodeURIComponent(new URL(url).pathname).replace(/\.html?$/, '').split('/').filter(x => /[a-z]{3}/i.test(x)).pop()?.replace(/[-_]+/g, ' ').replace(/\brecipe\b/i, '').trim().replace(/\b\w/g, c => c.toUpperCase()) || siteName(url);
  return {card:bare({id:'my-' + hash(url), name:name.slice(0, 70), image:b.image || '', by:b.by || null, url, site:siteName(url)}), full:false};
}
/* ---------- a few new ones every day ---------- */
const SRC = {
  kerala:  [['www.whiskaffair.com', 'categories=18661', 6], ['nishkitchen.com', 'search=kerala', 12], ['www.kannammacooks.com', 'search=kerala', 10], ['ministryofcurry.com', 'search=kerala', 5], ['nishkitchen.com', 'categories=41', 30]],
  italian: [['www.recipetineats.com', 'categories=135', 20], ['www.themediterraneandish.com', 'categories=10402', 50], ['www.budgetbytes.com', 'categories=84', 18], ['www.loveandlemons.com', 'categories=10', 28], ['www.spoonforkbacon.com', 'categories=538', 22]],
  mexican: [['www.isabeleats.com', 'categories=150', 54], ['muybuenoblog.com', 'categories=4', 90], ['www.recipetineats.com', 'categories=137', 16], ['www.isabeleats.com', 'categories=114', 17], ['www.budgetbytes.com', 'categories=61', 28]],
  american:[['www.spendwithpennies.com', 'search=chicken', 60], ['natashaskitchen.com', 'search=dinner', 60], ['www.onceuponachef.com', 'search=american', 30], ['www.budgetbytes.com', 'search=comfort', 20], ['www.spendwithpennies.com', 'search=casserole', 40]],
  sweet:   [['natashaskitchen.com', 'categories=8954', 21], ['sallysbakingaddiction.com', 'categories=752', 7], ['sallysbakingaddiction.com', 'categories=73', 29], ['www.loveandlemons.com', 'categories=12', 46], ['sallysbakingaddiction.com', 'search=chocolate', 50]],
};
const DRINK = /cocktail|margarita|mojito|sangria|martini|paloma|michelada|spritz|\bshots?\b|dog treat|meal plan|gift guide|how to |substitute|seasoning|\bmix\b|frosting|icing|buttercream|glaze\b|food coloring|smoothie|menu|ideas|leftover|conversion/i;
/* the rule for her feed: four stars is the floor, and enough people have to agree */
const solid = (c, min) => !!(c && c.stars >= 4.5 && c.count >= min && c.image && c.ing.length >= 3 && c.steps.length >= 2 && c.ing.filter(i => i.k.length).length / c.ing.length > .6);
export function worthy(c, min = 20) { return solid(c, min) && c.minutes > 0 && c.minutes <= 720 && c.ing.length >= 4 && c.ing.length <= 24 && c.steps.length >= 3 && !DRINK.test(c.name) && c.ing.filter(i => i.k.length).length / c.ing.length > .7; }
export async function fresh(turn, known, {per = 5} = {}) { // known: Set of names and addresses already in the app
  const out = [];
  await Promise.all(Object.entries(SRC).map(async ([cuisine, list], n) => {
    const [h, q, pages] = list[(turn + n) % list.length], page = 1 + (turn * 7 + n * 3 + 2) % pages; // not the newest page: new posts have hardly any ratings yet
    try {
      const posts = await getJson(`https://${h}/wp-json/wp/v2/posts?${q}&per_page=${per}&page=${page}&${FIELDS}`, {}, 20000);
      for (const p of posts) { let c = null; try { c = fromPost(p); } catch {} if (!worthy(c, cuisine === 'kerala' ? 10 : 20)) continue; const key = c.name.toLowerCase(); if (known.has(key) || known.has(p.link)) continue; known.add(key); known.add(p.link);
        const where = c.cuisine || (cuisine === 'sweet' ? 'american' : cuisine); if (cuisine === 'kerala' && !/kerala|malabar|nadan|appam|puttu|meen|thoran|ularth|stew|moilee|payasam|parotta/i.test(c.name + ' ' + clean(p.title?.rendered)) && q !== 'categories=18661') continue;
        out.push({...c, id:'n-' + hash(p.link), cuisine:where, kind:cuisine === 'sweet' ? 'sweet' : c.kind, url:p.link, site:siteName(p.link), line:'', fresh:Date.now()}); }
    } catch {}
  }));
  return out;
}
const PLACES = [...new Set(Object.values(SRC).flat().map(x => x[0]))];
export const SOURCES = PLACES.map(h => h.replace(/^www\./, ''));
/* ---------- when she wants one particular dish ---------- */
export const PLAIN = /^(?:a|an|the|with|and|or|of|in|for|to|my|recipe|best|easy|good|homemade|some|make|how|style|dish|food)$/;
export async function seek(q, known, got = () => {}) { // asks every site at once; each answer is shown as it comes in
  const w = words(q).filter(x => !PLAIN.test(x)), seen = new Set(known), out = []; if (!w.length) return out;
  await Promise.all(PLACES.map(async h => {
    try {
      const posts = await getJson(`https://${h}/wp-json/wp/v2/posts?search=${encodeURIComponent(w.join(' '))}&orderby=relevance&per_page=3&${FIELDS}`, {}, 15000), fit = [];
      for (const p of posts) {
        const t = words(clean(p.title?.rendered)), hit = w.filter(x => t.some(y => y === x || (x.length > 3 && (y.startsWith(x) || x.startsWith(y) && y.length > 3)))).length; if (hit < Math.ceil(w.length * .6) || seen.has(p.link)) continue;
        let c = null; try { c = fromPost(p); } catch {} if (!solid(c, 10)) continue; seen.add(p.link);
        fit.push({...c, id:'n-' + hash(p.link), url:p.link, site:siteName(p.link), line:''});
      }
      if (fit.length) { out.push(...fit); got(fit); }
    } catch {}
  }));
  return out;
}
