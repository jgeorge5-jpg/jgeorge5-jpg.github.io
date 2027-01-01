/* Single raindrops, made live, one at a time. No recording and no loop: every drop has its own size, place and surface.
   The bubble part follows van den Doel's liquid sound model (radius sets pitch and decay). Used by the audio worklet and by the offline bed renderer. */
(function (root) {
  /* modes: [lowest Hz, highest Hz, ring ms, level]. click: [ring ms, level, brightness 0..1]. bubble: [chance, smallest mm, largest mm, level] */
  const M = {
    street: { modes: [[260, 1500, 4, .16]], click: [1.5, .9, .6], splash: [7, .2, .72], bubble: [.34, .6, 3.2, .62] },
    stone:  { modes: [[420, 2600, 2.4, .36]], click: [1.0, 1, .78], splash: [5, .16, .82], bubble: [.16, .55, 2.4, .5] },
    glass:  { modes: [[170, 720, 13, .5], [520, 2000, 6, .42], [1500, 5600, 2.4, .36]], click: [.5, .95, .9], splash: [0, 0, 0], bubble: [0, 1, 2, 0] },
    steel:  { modes: [[230, 760, 30, .42], [560, 1900, 24, .42], [1300, 4200, 13, .34], [3000, 8200, 7, .24]], click: [.45, .9, .95], splash: [0, 0, 0], bubble: [0, 1, 2, 0], panels: 23 },
    cape:   { modes: [[130, 460, 10, .6], [360, 1500, 5, .55]], click: [1.9, 1, .46], splash: [0, 0, 0], bubble: [0, 1, 2, 0] },
    leaves: { modes: [[360, 2600, 3.4, .4]], click: [1.9, 1, .5], splash: [4, .16, .6], bubble: [.05, .7, 1.8, .3] },
    cave:   { modes: [], click: [1.6, .3, .5], splash: [5, .1, .6], bubble: [1, 1.6, 5.2, 1] },
  };
  const tmp = new Float32Array(16384);
  /* writes one drop into a stereo ring buffer of length n (a power of two) starting at i0 */
  function drop(rnd, m, size, pan, gain, sr, L, R, n, i0) {
    const mask = n - 1; let len = 0;
    const need = k => { k = Math.min(16384, k | 0); if (k > len) { tmp.fill(0, len, k); len = k; } return k; };
    const amp = .16 + .84 * Math.pow(size, 1.7);
    { const tau = m.click[0] * (.7 + .7 * size) * .001 * sr, k = need(tau * 6), d = Math.exp(-1 / tau), br = m.click[2]; let e = m.click[1] * amp, lp = 0, hp = 0;
      const a = .12 + .86 * br * (1.1 - .35 * size); for (let i = 0; i < k; i++) { const w = (rnd() * 2 - 1) * e; lp += (w - lp) * a; hp += (lp - hp) * .03; tmp[i] += lp - hp; e *= d; } }
    if (m.splash[1]) { const tau = m.splash[0] * (.6 + .9 * size) * .001 * sr, k = need(tau * 5), d = Math.exp(-1 / tau), off = (.002 * sr) | 0; let e = m.splash[1] * amp * size, p = 0; for (let i = off; i < k; i++) { const w = (rnd() * 2 - 1) * e, h = w - p * m.splash[2]; p = w; tmp[i] += h; e *= d; } }
    const panel = m.panels ? (rnd() * m.panels | 0) : 0;
    for (let q = 0; q < m.modes.length; q++) {
      const o = m.modes[q], u = m.panels ? ((Math.sin((panel + 1) * 12.9898 + q * 78.233) * 43758.5453) % 1 + 1) % 1 * .86 + rnd() * .03 : rnd();
      const f = o[0] * Math.pow(o[1] / o[0], u) * (1.12 - .24 * size), tau = o[2] * (.65 + .6 * rnd()) * .001 * sr, k = need(tau * 6.5);
      const w = 6.2831853 * f / sr, rr = Math.exp(-1 / tau), c = 2 * rr * Math.cos(w), r2 = rr * rr; let y1 = 0, y2 = -Math.sin(w) * o[3] * amp * (.6 + .6 * rnd()) / rr;
      for (let i = 0; i < k; i++) { const y = c * y1 - r2 * y2; y2 = y1; y1 = y; tmp[i] += y; }
    }
    if (rnd() < m.bubble[0]) {
      const mm = m.bubble[1] + (m.bubble[2] - m.bubble[1]) * Math.pow(rnd(), 1.6) * (.45 + .55 * size) + .1, a = mm * .001, f = 3 / a, d = (.13 / a + .0072 * Math.pow(a, -1.5)) * .8, off = ((.004 + .03 * rnd()) * sr) | 0;
      const k = need(off + 6 * sr / d), rise = d * .1 / sr, dec = Math.exp(-d / sr); let e = m.bubble[3] * amp * .62, ph = 0, w = 6.2831853 * f / sr; const wi = w * rise, att = .0006 * sr;
      for (let i = off, j = 0; i < k; i++, j++) { tmp[i] += Math.sin(ph) * e * (j < att ? j / att : 1); ph += w; w += wi; e *= dec; }
    }
    /* two ears: a small delay and a darker far side */
    const th = (pan + 1) * .7853982, gl = Math.cos(th) * gain, gr = Math.sin(th) * gain, itd = Math.abs(pan) * .00058 * sr | 0, near = pan < 0 ? L : R, far = pan < 0 ? R : L, gn = pan < 0 ? gl : gr, gf = pan < 0 ? gr : gl, a = 1 - .62 * Math.abs(pan);
    let s = 0; for (let i = 0; i < len; i++) { const x = tmp[i]; near[(i0 + i) & mask] += x * gn; s += (x - s) * a; far[(i0 + itd + i) & mask] += s * gf; }
    tmp.fill(0, 0, len);
  }
  root.Drops = { M, drop };
  if (typeof module !== 'undefined') module.exports = root.Drops;
})(typeof globalThis !== 'undefined' ? globalThis : self);
