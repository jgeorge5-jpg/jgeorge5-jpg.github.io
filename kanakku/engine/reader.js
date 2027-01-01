/* Reads a receipt photo on the phone itself. Nothing is sent anywhere.
   Two small PaddleOCR models (find the lines, read the lines) run on ONNX Runtime, one thread, inside this worker.
   In: pixels. Out: rows of words with their place on the picture. */
importScripts('ort.wasm.min.js');

let find, read, chars = [], allow = null, ready = null;
const say = (t, x) => postMessage(Object.assign({ t }, x));

/* ---------- getting the files, with honest progress ---------- */
async function grab(url, size, tick, zipped) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + ' ' + r.status);
  let got = 0;
  const count = new TransformStream({ transform(c, k) { got += c.byteLength; tick(got); k.enqueue(c); } });
  const b = new Uint8Array(await new Response(r.body.pipeThrough(count)).arrayBuffer());
  /* still packed? Some servers unpack a .gz on the way */
  return zipped && b[0] === 0x1f && b[1] === 0x8b ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : b;
}
async function start(o) {
  const sizes = o.sizes, all = sizes.reduce((a, b) => a + b, 0), got = [0, 0, 0];
  const tick = i => n => { got[i] = Math.min(n, sizes[i]); say('load', { p: got.reduce((a, b) => a + b, 0) / all }); };
  if (o.zip && typeof DecompressionStream !== 'function') throw new Error('old browser');
  const [wasm, a, b, d] = await Promise.all([
    grab(o.wasm, sizes[0], tick(0), o.zip),
    grab(o.find, sizes[1], tick(1)), grab(o.read, sizes[2], tick(2)), fetch(o.chars).then(r => r.text())]);
  const env = ort.env.wasm;
  env.numThreads = 1; env.simd = true; env.proxy = false;
  const net = self.fetch.bind(self); self.fetch = (u, o) => String(u && u.url || u).includes('ort-wasm-simd.wasm') ? Promise.resolve(new Response(wasm, { headers: { 'content-type': 'application/wasm' } })) : net(u, o);
  const opt = { executionProviders: ['wasm'], graphOptimizationLevel: 'all', enableCpuMemArena: true };
  find = await ort.InferenceSession.create(a, opt);
  read = await ort.InferenceSession.create(b, opt);
  chars = d.split('\n').map(x => x.replace(/\r$/, ''));
  while (chars.length && chars[chars.length - 1] === '') chars.pop();
  const ok = new Set(' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]_abcdefghijklmnopqrstuvwxyz|~®™¢°•');
  allow = []; chars.forEach((c, i) => i && ok.has(c) && allow.push(i)); /* line 0 of the list stands for 'nothing here' */
  allow.space = chars.length;
  self.fetch = net; say('ready');
}

/* ---------- picture helpers ---------- */
/* shrink with averaging so thin thermal print survives, then normalise to the model's range */
function shrink(px, w, h, W, H) {
  const out = new Float32Array(3 * W * H), fx = w / W, fy = h / H, n = W * H;
  const sx = fx > 1.4 ? 2 : 1, sy = fy > 1.4 ? 2 : 1, k = 1 / (sx * sy * 255);
  const M = [.485, .456, .406], S = [.229, .224, .225];
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) {
    let r = 0, g = 0, b = 0;
    for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) {
      const X = (x + (i + .5) / sx) * fx - .5, Y = (y + (j + .5) / sy) * fy - .5;
      const x0 = X < 0 ? 0 : X | 0, y0 = Y < 0 ? 0 : Y | 0, x1 = x0 + 1 < w ? x0 + 1 : x0, y1 = y0 + 1 < h ? y0 + 1 : y0, a = X < 0 ? 0 : X - x0, c = Y < 0 ? 0 : Y - y0;
      const p = (y0 * w + x0) * 4, q = (y0 * w + x1) * 4, s = (y1 * w + x0) * 4, t = (y1 * w + x1) * 4, A = (1 - a) * (1 - c), B = a * (1 - c), C = (1 - a) * c, D = a * c;
      r += px[p] * A + px[q] * B + px[s] * C + px[t] * D; g += px[p + 1] * A + px[q + 1] * B + px[s + 1] * C + px[t + 1] * D; b += px[p + 2] * A + px[q + 2] * B + px[s + 2] * C + px[t + 2] * D;
    }
    out[o] = (b * k - M[0]) / S[0]; out[n + o] = (g * k - M[1]) / S[1]; out[2 * n + o] = (r * k - M[2]) / S[2];
  }
  return out;
}
function turn(px, w, h, q) { // quarter turns clockwise
  q = ((q % 4) + 4) % 4; if (!q) return { px, w, h };
  const W = q % 2 ? h : w, H = q % 2 ? w : h, s = new Uint32Array(px.buffer, px.byteOffset, w * h), d = new Uint32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[q === 1 ? x * W + (W - 1 - y) : q === 2 ? (H - 1 - y) * W + (W - 1 - x) : (H - 1 - x) * W + y] = s[y * w + x];
  return { px: new Uint8ClampedArray(d.buffer), w: W, h: H };
}

/* ---------- find the lines ---------- */
function hull(p) {
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = q => { const r = []; for (const v of q) { while (r.length > 1 && c(r[r.length - 2], r[r.length - 1], v) <= 0) r.pop(); r.push(v); } r.pop(); return r; };
  return p.length < 3 ? p : half(p).concat(half(p.slice().reverse()));
}
function tight(pts) { // smallest turned box around the points
  const H = hull(pts); let best = null;
  for (let i = 0; i < H.length; i++) {
    const a = H[i], b = H[(i + 1) % H.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!L) continue;
    const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const p of H) { const u = p[0] * ux + p[1] * uy, v = -p[0] * uy + p[1] * ux; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; }
    const A = (u1 - u0) * (v1 - v0); if (!best || A < best.A) { const u = (u0 + u1) / 2, v = (v0 + v1) / 2; best = { A, x: u * ux - v * uy, y: u * uy + v * ux, w: u1 - u0, h: v1 - v0, a: Math.atan2(uy, ux) }; }
  }
  if (!best) return null;
  if (best.h > best.w) { const t = best.w; best.w = best.h; best.h = t; best.a += Math.PI / 2; }
  while (best.a > Math.PI / 2) best.a -= Math.PI; while (best.a <= -Math.PI / 2) best.a += Math.PI;
  return best;
}
function boxes(P, W, H, k, T) {
  const seen = new Uint8Array(W * H), stack = new Int32Array(W * H), out = [];
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || P[s] < T) continue;
    let top = 0, n = 0, sum = 0; stack[top++] = s; seen[s] = 1; const lo = new Map(), hi = new Map();
    while (top) {
      const i = stack[--top], x = i % W, y = (i / W) | 0; n++; sum += P[i];
      const a = lo.get(y); if (a === undefined) { lo.set(y, x); hi.set(y, x); } else { if (x < a) lo.set(y, x); if (x > hi.get(y)) hi.set(y, x); }
      for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!seen[j] && P[j] >= T) { seen[j] = 1; stack[top++] = j; } }
    }
    if (n < 12 || sum / n < .5) continue;
    const pts = []; for (const [y, x] of lo) pts.push([x, y], [x, y + 1]); for (const [y, x] of hi) pts.push([x + 1, y], [x + 1, y + 1]);
    const b = tight(pts); if (!b || b.h < 2.5) continue;
    const d = b.w * b.h * 1.6 / (2 * (b.w + b.h)); b.w = (b.w + 2 * d) * k; b.h = (b.h + 2 * d) * k; b.x *= k; b.y *= k; b.s = sum / n; out.push(b);
  }
  return out;
}
async function lines(im, side) {
  const k = Math.min(1, side / Math.max(im.w, im.h)), W = Math.max(32, Math.round(im.w * k / 32) * 32), H = Math.max(32, Math.round(im.h * k / 32) * 32);
  const t = new ort.Tensor('float32', shrink(im.px, im.w, im.h, W, H), [1, 3, H, W]), r = await find.run({ x: t }), P = r[find.outputNames[0]];
  const B = boxes(P.data, W, H, 1, .3), fx = im.w / W, fy = im.h / H; for (const b of B) { const kx = Math.abs(Math.cos(b.a)) > .7 ? fx : fy, ky = kx === fx ? fy : fx; b.x *= fx; b.y *= fy; b.w *= kx; b.h *= ky; }
  P.dispose?.(); t.dispose?.(); return B;
}

/* ---------- read one line ---------- */
async function word(im, b, flip) {
  const H = 48, W = Math.max(24, Math.min(1600, Math.round(H * b.w / b.h))), d = new Float32Array(3 * H * W), n = H * W, px = im.px, w = im.w, h = im.h;
  const ca = Math.cos(b.a), sa = Math.sin(b.a), kx = b.w / W, ky = b.h / H, two = ky > 1.5 ? 2 : 1, k = 2 / (255 * two * two);
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) {
    let r = 0, g = 0, l = 0;
    for (let j = 0; j < two; j++) for (let i = 0; i < two; i++) {
      let u = (x + (i + .5) / two) * kx - b.w / 2, v = (y + (j + .5) / two) * ky - b.h / 2; if (flip) { u = -u; v = -v; }
      let X = b.x + u * ca - v * sa, Y = b.y + u * sa + v * ca; X = X < 0 ? 0 : X > w - 1.001 ? w - 1.001 : X; Y = Y < 0 ? 0 : Y > h - 1.001 ? h - 1.001 : Y;
      const x0 = X | 0, y0 = Y | 0, a = X - x0, c = Y - y0, p = (y0 * w + x0) * 4, s = p + w * 4, A = (1 - a) * (1 - c), B = a * (1 - c), C = (1 - a) * c, D = a * c;
      r += px[p] * A + px[p + 4] * B + px[s] * C + px[s + 4] * D; g += px[p + 1] * A + px[p + 5] * B + px[s + 1] * C + px[s + 5] * D; l += px[p + 2] * A + px[p + 6] * B + px[s + 2] * C + px[s + 6] * D;
    }
    d[o] = l * k - 1; d[n + o] = g * k - 1; d[2 * n + o] = r * k - 1;
  }
  const t = new ort.Tensor('float32', d, [1, 3, H, W]), R = await read.run({ x: t }), O = R[read.outputNames[0]], [, T, V] = O.dims, q = O.data;
  let s = '', last = 0, sum = 0, m = 0; const at = [];
  const sp = allow.space < V ? allow.space : -1;
  for (let i = 0; i < T; i++) {
    const o = i * V; let bi = 0, bv = q[o];
    for (let j = 0; j < allow.length; j++) { const v = q[o + allow[j]]; if (v > bv) { bv = v; bi = allow[j]; } }
    if (sp > 0 && q[o + sp] > bv) { bv = q[o + sp]; bi = sp; }
    if (bi && bi !== last) { s += bi === sp ? ' ' : chars[bi]; sum += bv; m++; at.push((i + .5) / T); }
    last = bi;
  }
  O.dispose?.(); t.dispose?.();
  return { text: s, conf: m ? sum / m : 0, at };
}

/* ---------- whole receipt ---------- */
const mid = a => { a = a.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; };
function rows(W) { // words that sit on one printed line belong together
  if (!W.length) return [];
  const big = W.filter(b => b.w > b.h * 2.5), A = mid((big.length ? big : W).map(b => b.a)), ca = Math.cos(-A), sa = Math.sin(-A);
  for (const b of W) { b.X = b.x * ca - b.y * sa; b.Y = b.x * sa + b.y * ca; b.L = b.X - b.w / 2; b.R = b.X + b.w / 2; }
  const out = []; W.sort((a, b) => a.Y - b.Y);
  for (const b of W) {
    let best = null, bd = 1e9;
    for (let i = out.length - 1; i >= 0 && i > out.length - 7; i--) {
      const r = out[i]; if (r.some(c => Math.min(c.R, b.R) - Math.max(c.L, b.L) > .35 * Math.min(c.w, b.w))) continue;
      let near = r[0]; for (const c of r) if (Math.abs(c.X - b.X) < Math.abs(near.X - b.X)) near = c;
      const slope = Math.tan((near.w > near.h * 3 ? near.a : A) - A) * .6, d = Math.abs(near.Y + slope * (b.X - near.X) - b.Y), lim = .55 * Math.min(Math.max(near.h, b.h), 1.6 * Math.min(near.h, b.h));
      if (d < lim && d < bd) { bd = d; best = r; }
    }
    best ? best.push(b) : out.push([b]);
  }
  for (const r of out) { r.sort((a, b) => a.L - b.L); r.Y = mid(r.map(b => b.Y)); }
  out.sort((a, b) => a.Y - b.Y); out.angle = A; return out;
}
async function receipt(m) {
  let im = { px: new Uint8ClampedArray(m.px), w: m.w, h: m.h }, q = 0; const t0 = Date.now();
  let B = await lines(im, m.side || 1280);
  const long = B.filter(b => b.w > b.h * 2), up = long.filter(b => Math.abs(b.a) > Math.PI / 4).length;
  if (long.length > 3 && up > long.length * .6) { // photographed sideways
    q = 1; im = turn(im.px, im.w, im.h, 1); B = await lines(im, m.side || 1280);
  }
  say('found', { n: B.length, q, w: im.w, h: im.h, boxes: B.slice(0, 220).map(b => [b.x, b.y, b.w, b.h, b.a]) });
  /* upside down? read a few real lines both ways; rows of stars look the same either way, so they don't count */
  const probe = B.filter(b => b.w > b.h * 2.5 && b.w < b.h * 26).sort((a, b) => b.w * b.s - a.w * a.s).slice(0, 12); let keep = 0, other = 0, n = 0;
  const worth = r => { const t = r.text.replace(/[^A-Za-z0-9]/g, ''); return new Set(t).size < 4 ? 0 : r.conf * r.conf * Math.min(14, t.length); };
  for (const b of probe) { if (n > 4) break; const a = await word(im, b), c = await word(im, b, true), x = worth(a), y = worth(c); if (!x && !y) continue; keep += x; other += y; n++; if (keep > 30 && keep > other * 1.8) break; }
  if (other > keep * 1.2 && n) { q += 2; im = turn(im.px, im.w, im.h, 2); for (const b of B) { b.x = im.w - b.x; b.y = im.h - b.y; } }
  B.sort((a, b) => a.y - b.y); const W = []; let i = 0;
  for (const b of B) { const r = await word(im, b); i++; if (r.text.trim() && r.conf > .45) { W.push({ x: b.x, y: b.y, w: b.w, h: b.h, a: b.a, text: r.text.trim(), conf: r.conf }); } if (i % 3 === 0 || i === B.length) say('reading', { p: i / B.length, text: r.text }); }
  const R = rows(W);
  return { q, w: im.w, h: im.h, ms: Date.now() - t0, angle: R.angle || 0, rows: R.map(r => r.map(b => ({ text: b.text, conf: +b.conf.toFixed(3), x: Math.round(b.L), r: Math.round(b.R), y: Math.round(b.Y), h: Math.round(b.h) }))) };
}

onmessage = async e => {
  const m = e.data;
  try {
    if (m.t === 'start') { ready = ready || start(m); await ready; }
    else if (m.t === 'read') { await ready; say('done', { id: m.id, out: await receipt(m) }); }
  } catch (x) { if (m.t === 'start') ready = null; say('fail', { id: m.id, at: m.t, why: String(x && x.message || x) }); }
};
