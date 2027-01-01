/* From a photo to words. The picture is made smaller here; the reading happens in engine/reader.js, a worker on the phone. */
import { FILES } from './files.js';
let W = null, boot = null, job = null, n = 0, dog;
let quiet = 0; const pat = () => { clearInterval(dog); quiet = 0; if (job) dog = setInterval(() => { if (document.hidden || ++quiet < 45) return; clearInterval(dog); const j = job; job = null; stop(); j?.no(new Error('too slow')); warm(); }, 1000); }; // counts only the seconds the app was awake
export const engine = { p: 0, ok: false, bad: false, tell: null };

export function warm() { // fetch the reader early, so the first receipt doesn't wait
  if (boot) return boot;
  boot = new Promise((ok, no) => {
    try { W = new Worker(new URL('./engine/reader.js', import.meta.url)); } catch (e) { engine.bad = true; return no(e); }
    W.onmessage = e => {
      const m = e.data;
      if (m.t === 'load') { engine.p = Math.max(engine.p, m.p); engine.tell?.(); }
      else if (m.t === 'ready') { engine.ok = true; engine.p = 1; engine.tell?.(); ok(); }
      else if (m.t === 'fail' && m.at === 'start') { stop(); engine.bad = true; engine.tell?.(); no(new Error(m.why)); }
      else if (job && (m.id === undefined || m.id === job.id)) { if (m.t === 'done') { const j = job; job = null; j.ok(m.out); } else if (m.t === 'fail') { const j = job; job = null; j.no(new Error(m.why)); } else job.on?.(m); pat(); }
    };
    if (typeof DecompressionStream !== 'function' && FILES.zip) { engine.bad = engine.old = true; return no(new Error('old phone')); }
    W.onerror = e => { const err = new Error(e.message || 'reader'); engine.bad = !engine.ok; stop(); job?.no(err); job = null; no(err); };
    W.postMessage({ t: 'start', ...FILES });
  });
  boot.catch(() => {}); return boot;
}
function stop() { try { W?.terminate(); } catch {} W = null; boot = null; engine.ok = false; engine.p = 0; }
export const again = () => { engine.bad = false; return warm(); };
export const cancel = () => { if (job) { job.no(new Error('stopped')); job = null; stop(); warm(); } };

/* ---------- the picture ---------- */
export async function open(file, max = 2000) {
  let src, w, h, done = () => {};
  try { src = await createImageBitmap(file); w = src.width; h = src.height; done = () => src.close?.(); }
  catch { const u = URL.createObjectURL(file); src = new Image(); src.src = u; await src.decode(); w = src.naturalWidth; h = src.naturalHeight; done = () => URL.revokeObjectURL(u); }
  const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
  const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height); done(); return c;
}
export function turned(c, q) { if (!q) return c; const s = q % 2, o = document.createElement('canvas'); o.width = s ? c.height : c.width; o.height = s ? c.width : c.height; const x = o.getContext('2d'); x.translate(o.width / 2, o.height / 2); x.rotate(q * Math.PI / 2); x.drawImage(c, -c.width / 2, -c.height / 2); return o; }
/* straighten and trim to the paper, like a scanner would */
export function neat(c, out, max = 1700) {
  const t = turned(c, out.q), W = out.rows.flat().filter(b => b.conf > .5 || b.text.length > 3), a = -out.angle; if (W.length < 6 || Math.abs(a) > .6) return fit(t, max);
  const x0 = Math.min(...W.map(b => b.x)), x1 = Math.max(...W.map(b => b.r)), y0 = Math.min(...W.map(b => b.y - b.h / 2)), y1 = Math.max(...W.map(b => b.y + b.h / 2)), h = W.map(b => b.h).sort((p, q) => p - q)[W.length >> 1], mx = h * 1.6 + (x1 - x0) * .035, my = h * 2.4;
  const w = x1 - x0 + mx * 2, H = y1 - y0 + my * 2, k = Math.min(1, max / Math.max(w, H)), o = document.createElement('canvas'); o.width = Math.round(w * k); o.height = Math.round(H * k);
  const x = o.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.imageSmoothingQuality = 'high'; x.scale(k, k); x.translate(-(x0 - mx), -(y0 - my)); x.rotate(a); x.drawImage(t, 0, 0); return o;
}
export function fit(c, max) { const k = Math.min(1, max / Math.max(c.width, c.height)); if (k === 1) return c; const o = document.createElement('canvas'); o.width = Math.round(c.width * k); o.height = Math.round(c.height * k); const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height); return o; }
export function thumb(c) { const w = 220, h = 260, o = document.createElement('canvas'); o.width = w; o.height = h; const k = w / c.width, x = o.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, c.height * k); return o; }
export const jpg = (c, q = .74) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('picture')), 'image/jpeg', q));

export async function look(c, on) {
  await warm(); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height), id = ++n;
  return new Promise((ok, no) => { job = { id, ok, no, on }; pat(); W.postMessage({ t: 'read', id, px: d.data.buffer, w: c.width, h: c.height, side: 1280 }, [d.data.buffer]); }).then(async out => ({ out, got: (await import('./parse.js')).parse(out.rows) })); // brought in late: a very old phone can still open the app and type
}
