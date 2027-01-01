/* A lightning bolt as real geometry, in metres. The sky draws this shape, and the thunder is worked out from the same shape,
   so every strike sounds like the bolt that was on screen. Runs in the page, in a worker and in node. */
(function (root) {
  const C = 343;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const gauss = r => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283185 * r());

  /* fractal path between two points: every halving pushes the middle sideways */
  function path(r, a, b, step, rough) {
    let p = [a, b];
    let len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    while (len > step) {
      const q = [p[0]];
      for (let i = 1; i < p.length; i++) {
        const u = p[i - 1], v = p[i], k = len * rough;
        q.push([(u[0] + v[0]) / 2 + gauss(r) * k, (u[1] + v[1]) / 2 + gauss(r) * k * .7, (u[2] + v[2]) / 2 + gauss(r) * k * .55], v);
      }
      p = q; len /= 2;
    }
    return p;
  }

  /* o: dist (m), az (radians, 0 is straight ahead, + is right), seed, power 0..1, cloud: only flashes inside the cloud */
  function makeBolt(o) {
    const r = rng(o.seed), d = Math.max(60, o.dist), H = 1100 + 900 * r() + Math.min(900, d * .12);
    const g = [Math.sin(o.az) * d, Math.cos(o.az) * d, 0];
    const lean = .18 + .5 * r(), la = r() * 6.283;
    const top = [g[0] + Math.cos(la) * H * lean, Math.max(d * .55, g[1] + Math.sin(la) * H * lean * .6), H];
    const ch = [];
    if (!o.cloud) {
      const main = path(r, top, g, 9, .15); ch.push({ p: main, w: 1, k: 'main' });
      const nb = 5 + (r() * 9 | 0);
      for (let i = 0; i < nb; i++) {
        const at = (main.length * (.06 + .8 * r())) | 0, s = main[at], left = s[2]; if (left < 120) continue;
        const L = left * (.25 + .55 * r()), a = r() * 6.283, dn = .35 + .55 * r();
        const e = [s[0] + Math.cos(a) * L * (1 - dn * .5), s[1] + Math.sin(a) * L * .5, Math.max(20, s[2] - L * dn)];
        const b = path(r, s, e, 11, .15); ch.push({ p: b, w: .34 + .2 * r(), k: 'branch' });
        if (r() < .7) { const t = b[(b.length * (.3 + .5 * r())) | 0], a2 = a + gauss(r) * .8, L2 = L * .45; ch.push({ p: path(r, t, [t[0] + Math.cos(a2) * L2, t[1] + Math.sin(a2) * L2 * .5, Math.max(20, t[2] - L2 * .6)], 13, .16), w: .2, k: 'twig' }); }
      }
    }
    /* the long arms inside the cloud carry the roll */
    const arms = 2 + (r() * 2 | 0);
    for (let i = 0; i < arms; i++) {
      const a = la + Math.PI * .5 + i * 2.2 + gauss(r) * .6, L = (1500 + 3200 * r()) * (.75 + .5 * (o.power ?? .7));
      ch.push({ p: path(r, top, [top[0] + Math.cos(a) * L, Math.max(200, top[1] + Math.sin(a) * L), H + 200 + 700 * r()], 16, .13), w: .62 + .3 * r(), k: 'cloud' });
    }
    /* return strokes: the flicker you see and the stutter you hear */
    const n = 1 + Math.min(4, (r() * 2.2 + r() * 2.6) | 0), strokes = [{ t: 0, a: 1 }];
    for (let i = 1, t = 0; i < n; i++) { t += .034 + .07 * r() * r() + .02 * r(); strokes.push({ t, a: .35 + .6 * r() }); }
    return { o, g, top, H, ch, strokes, seed: o.seed };
  }

  /* N-waves (the pressure pulse of one short piece of channel), ready made in 14 lengths */
  const bank = {};
  function kernels(sr) {
    if (bank[sr]) return bank[sr];
    const K = [];
    for (let i = 0; i < 14; i++) {
      const T = .00045 * Math.pow(1.36, i), n = Math.max(6, (T * sr) | 0), rise = Math.max(1, Math.min(n * .08, sr * .00012)), k = new Float32Array(n + 1);
      let e = 0;
      for (let j = 0; j <= n; j++) { const x = j / n; let v = 1 - 2 * x; if (j < rise) v *= j / rise; if (n - j < rise) v *= (n - j) / rise; k[j] = v; e += v * v; }
      e = 1 / Math.sqrt(e / (n + 1)); for (let j = 0; j <= n; j++) k[j] *= e * .6;
      K.push(k);
    }
    return bank[sr] = K;
  }

  /* Returns { l, r, delay }: the sound, and how long after the flash its first sample should play. */
  function makeThunder(b, sr, q) {
    q = Object.assign({ length: 17, air: 1, near: 1 }, q);
    const r = rng(b.seed ^ 0x9E3779B9), K = kernels(sr), N = (q.length * sr) | 0;
    let first = 1e9;
    for (const c of b.ch) for (const p of c.p) { const d = Math.hypot(p[0], p[1], p[2]); if (d < first) first = d; }
    const pre = b.o.cloud ? .05 : .32, t0 = Math.max(0, first / C - pre);
    const L = q.use ? new Float32Array(q.use[0], 0, N).fill(0) : new Float32Array(N), R = q.use ? new Float32Array(q.use[1], 0, N).fill(0) : new Float32Array(N);
    const add = (t, amp, ki, pan) => {
      const k = K[ki < 0 ? 0 : ki > 13 ? 13 : ki | 0], i0 = ((t - t0) * sr) | 0; if (i0 < 0 || i0 + k.length + 40 >= N) return;
      const th = (Math.max(-1, Math.min(1, pan)) + 1) * .7853982, gl = Math.cos(th) * amp, gr = Math.sin(th) * amp, itd = (pan * .00062 * sr) | 0;
      const il = i0 + (itd > 0 ? itd : 0), ir = i0 + (itd < 0 ? -itd : 0);
      for (let j = 0; j < k.length; j++) { L[il + j] += k[j] * gl; R[ir + j] += k[j] * gr; }
    };
    const size = 5.2 + 3.2 * (b.o.power ?? .7);
    for (const c of b.ch) {
      const main = c.k === 'main', cloud = c.k === 'cloud', sub = main ? 3 : cloud ? 2 : 1;
      let wob = 1, goal = 1;
      for (let i = 1; i < c.p.length; i++) {
        const u = c.p[i - 1], v = c.p[i], mx = (u[0] + v[0]) / 2, my = (u[1] + v[1]) / 2, mz = (u[2] + v[2]) / 2;
        const d = Math.hypot(mx, my, mz), sx = v[0] - u[0], sy = v[1] - u[1], sz = v[2] - u[2], sl = Math.hypot(sx, sy, sz) || 1;
        const cos = Math.abs((mx * sx + my * sy + mz * sz) / (d * sl)), dir = .1 + Math.pow(1 - cos * cos, 2.2);
        if (i % 9 === 0) goal = .25 + 1.5 * r() * r(); wob += (goal - wob) * .2;   /* some stretches are hotter than others: the peals */
        const end = cloud ? Math.pow(1 - i / c.p.length, .8) : 1, amp = end * c.w * dir * wob * Math.pow(120 / Math.max(60, d), .62), pan = (mx / Math.max(80, Math.hypot(mx, my))) * .92;
        for (const s of (main || cloud) ? b.strokes : b.strokes.slice(0, 1)) for (let j = 0; j < sub; j++)
          add(d / C + s.t + (r() - .5) * sl / C * 1.6, amp * s.a * (.5 + .8 * r()) * (r() < .5 ? -1 : 1) * .34, size + gauss(r) * 1.9 + Math.log2(1 + d / 900) * 1.6 - (main && d < 700 ? 1.4 : 0), pan + (r() - .5) * .25);
      }
    }
    /* close strikes: thin sparks run ahead of the main crack, the sound of cloth tearing */
    if (!b.o.cloud && b.o.dist < 900) {
      const near = (1 - b.o.dist / 900) * q.near, t1 = Math.hypot(b.g[0], b.g[1]) / C, n = 90 + 260 * near;
      for (let i = 0; i < n; i++) { const x = Math.pow(r(), .45); add(t1 - .26 * (1 - x) - .004, near * (.05 + .3 * x * x) * (.3 + r()) * (r() < .5 ? -1 : 1), r() * 2.4, Math.sin(b.o.az) * .7 + (r() - .5) * .9); }
      for (let i = 0; i < 26 * near; i++) add(t1 + r() * r() * .05, near * (1.1 + r()) * (r() < .5 ? -1 : 1), 1 + r() * 5, Math.sin(b.o.az) * .6 + (r() - .5) * .8);
    }
    /* air takes the treble: the later a sound arrives the further it came, so the darker it gets */
    let l1 = 0, l2 = 0, l3 = 0, r1 = 0, r2 = 0, r3 = 0, a = 1, hl = 0, hr = 0, pl = 0, pr = 0, peak = 1e-9;
    const hp = Math.exp(-6.2832 * 24 / sr);
    for (let i = 0; i < N; i++) {
      if ((i & 63) === 0) { const d = Math.max(40, (t0 + i / sr) * C), f = Math.min(sr * .42, 1000 * Math.pow(9 / (.0036 * d * q.air), .66)); a = 1 - Math.exp(-6.2832 * f / sr); }
      l1 += (L[i] - l1) * a; l2 += (l1 - l2) * a; l3 += (l2 - l3) * Math.min(1, a * 1.8);
      r1 += (R[i] - r1) * a; r2 += (r1 - r2) * a; r3 += (r2 - r3) * Math.min(1, a * 1.8);
      hl = hp * (hl + l3 - pl); pl = l3; hr = hp * (hr + r3 - pr); pr = r3;
      L[i] = hl; R[i] = hr;
    }
    /* level it the way an ear does: the crack stays on top and stays thick, the roll comes up under it */
    const B = 64, M = (N / B) | 0, en = new Float32Array(M); let e = 0, top = 1e-9, run = 0; const W = Math.max(1, (.11 * sr / B) | 0);
    for (let i = 0; i < M; i++) { let z = 0; for (let j = i * B; j < i * B + B; j++) z += L[j] * L[j] + R[j] * R[j]; en[i] = z / (2 * B); run += en[i] - (i >= W ? en[i - W] : 0); if (run / W > top) top = run / W; }
    top = Math.sqrt(top); const ca = 1 - Math.exp(-B / (.03 * sr)), cr = 1 - Math.exp(-B / (.5 * sr)); let gg = 1, go = 1;
    for (let i = 0; i < M; i++) {
      const m = Math.sqrt(en[i]); e += (m - e) * (m > e ? ca : cr);
      go = Math.min(7, Math.pow(top / Math.max(e, top * .004), q.level ?? .5)); const d = (go - gg) / B;
      for (let j = i * B; j < i * B + B; j++) { gg += d; const fade = j > N - sr * 3 ? (N - j) / (sr * 3) : 1, k = gg * fade * .62 / top; L[j] = Math.tanh(L[j] * k); R[j] = Math.tanh(R[j] * k); const z = Math.max(Math.abs(L[j]), Math.abs(R[j])); if (z > peak) peak = z; }
    }
    for (let j = M * B; j < N; j++) L[j] = R[j] = 0;
    const g = .94 / peak; for (let i = 0; i < N; i++) { L[i] *= g; R[i] *= g; }
    return { l: L, r: R, delay: t0, first: first / C };
  }
  root.Bolt = { rng, gauss, path, makeBolt, makeThunder, C };
  if (typeof module !== 'undefined') module.exports = root.Bolt;
})(typeof self !== 'undefined' ? self : globalThis);
