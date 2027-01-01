/* What stands between you and the sky, drawn by code: a gothic city, the grounds of a house, and the ledge, tower, window or cave you watch from.
   far(): red, green and blue are the far, middle and near rooftops. front(): red is solid, green catches the lightning, blue is falling water. */
const Scenery = (() => {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
  const poly = (x, p) => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fill(); };
  function tower(x, r, X, W, Y, base, kind, s) {
    const c = X + W / 2; x.fillRect(X, Y, W, base - Y);
    if (kind === 'step') { let w = W * .76, y = Y; for (let i = 0; i < 3; i++) { const h = (7 + r() * 10) * s; x.fillRect(c - w / 2, y - h, w, h + 1); y -= h; w *= .66; } x.fillRect(c - .8 * s, y - 26 * s * (.5 + r()), 1.6 * s, 30 * s); }
    else if (kind === 'spire') { const h = W * (1.5 + r()); poly(x, [[X, Y], [c, Y - h], [X + W, Y]]); x.fillRect(c - .6 * s, Y - h - 13 * s, 1.2 * s, 16 * s); for (const k of [0, 1]) poly(x, [[X + k * W - 2.6 * s, Y + 9 * s], [X + k * W, Y - 15 * s], [X + k * W + 2.6 * s, Y + 9 * s]]); }
    else if (kind === 'gable') { poly(x, [[X - 1, Y], [c, Y - W * .8], [X + W + 1, Y]]); for (const k of [.14, .86]) { x.fillRect(X + W * k - 1.5 * s, Y - 12 * s, 3 * s, 14 * s); poly(x, [[X + W * k - 2.4 * s, Y - 12 * s], [X + W * k, Y - 23 * s], [X + W * k + 2.4 * s, Y - 12 * s]]); } }
    else if (kind === 'tank') { const w = 11 * s, px = X + W * (.25 + .5 * r()); x.fillRect(px - w / 2, Y - 20 * s, w, 12 * s); poly(x, [[px - w * .58, Y - 20 * s], [px, Y - 27 * s], [px + w * .58, Y - 20 * s]]); for (const k of [-.4, 0, .4]) x.fillRect(px + w * k - .6 * s, Y - 9 * s, 1.2 * s, 10 * s); x.fillRect(X + W * .1, Y - 4 * s, W * .2, 5 * s); }
    else if (kind === 'mast') { x.fillRect(c - .7 * s, Y - 34 * s, 1.4 * s, 35 * s); x.fillRect(c - 4 * s, Y - 21 * s, 8 * s, 1.1 * s); x.fillRect(X + W * .18, Y - 6 * s, W * .3, 7 * s); }
    else if (kind === 'crown') { const n = 5; for (let i = 0; i < n; i++) { const q = X + W * (i + .5) / n, k = i === 2 ? 1.7 : 1; poly(x, [[q - W / n * .36, Y + 1], [q, Y - 13 * s * k], [q + W / n * .36, Y + 1]]); } }
    else { x.fillRect(X + W * .15, Y - 5 * s, W * .28, 6 * s); x.fillRect(X + W * .62, Y - 9 * s, W * .16, 10 * s); }
  }
  function city(w, h, hz, r) {
    const m = mk(w, h), l = mk(w, h), x = m.getContext('2d'), y = l.getContext('2d'), H = h * (1 - hz), s = Math.max(.8, Math.min(1.6, h / 900)), u = Math.min(w, h * .62); x.fillStyle = y.fillStyle = '#000'; x.fillRect(0, 0, w, h); y.fillRect(0, 0, w, h); x.globalCompositeOperation = y.globalCompositeOperation = 'lighter';
    const K = ['step', 'spire', 'gable', 'flat', 'tank', 'mast', 'crown', 'flat', 'step'];
    for (const [col, lo, hi, wl, wh, by, ss, lit] of [['#f00', .03, .13, .028, .07, .02, .5, .05], ['#0f0', .05, .205, .075, .15, .05, .85, .16], ['#00f', .0, .085, .17, .32, .1, 1.35, .1]]) {
      x.fillStyle = col; const peak = .2 + .6 * r(); let X = -u * .05 - r() * 20;
      while (X < w) { const W = u * (wl + (wh - wl) * r()), t = (X + W / 2) / w, hump = .35 + .65 * Math.exp(-Math.pow((t - peak) * 2.6, 2)), T = h * (lo + (hi - lo) * hump * (.45 + .55 * r())), Y = H + h * by * .55 - T, k = K[r() * K.length | 0]; tower(x, r, X, W, Y, h, k, s * ss);
        if (lit) { const gx = 4.6 * s * (.7 + ss * .5), gy = 7.4 * s * (.7 + ss * .5), dens = lit * (.2 + 1.5 * r() * r()), warm = r(); for (let yy = Y + gy; yy < H + h * .2; yy += gy) { const row = r() < .07 ? 5 : 1; for (let xx = X + gx * .6; xx < X + W - gx * .6; xx += gx) if (r() < dens * row) { const a = (.2 + .8 * r()) * .62; y.fillStyle = warm < .62 ? `rgba(214,188,146,${a})` : `rgba(172,190,214,${a * .9})`; y.fillRect(xx, yy, gx * .34, gy * .36); } }
          if (k === 'mast' || k === 'step') { y.fillStyle = 'rgba(190,60,52,.55)'; y.fillRect(X + W / 2 - 1, Y - 34 * s * ss, 2, 2); } }
        X += W * (.72 + .5 * r()); }
    }
    return { mask: m, lights: l };
  }
  function tree(x, r, X, Y, L, a, d, w) { if (d < 0 || L < 2) return; const X2 = X + Math.cos(a) * L, Y2 = Y + Math.sin(a) * L; x.lineWidth = Math.max(.5, w); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a + .2) * L * .5, Y + Math.sin(a + .2) * L * .5, X2, Y2); x.stroke(); const n = d > 3 ? 2 : 2 + (r() * 2 | 0); for (let i = 0; i < n; i++) tree(x, r, X2, Y2, L * (.62 + .22 * r()), a + (r() - .5) * 1.25 + (i - .5) * .35, d - 1, w * .62); }
  function grounds(w, h, hz, r) {
    const m = mk(w, h), l = mk(w, h), x = m.getContext('2d'), y = l.getContext('2d'), H = h * (1 - hz); x.fillStyle = y.fillStyle = '#000'; x.fillRect(0, 0, w, h); y.fillRect(0, 0, w, h); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    for (const [col, up, amp, n, L] of [['#f00', .052, .02, 15, .02], ['#0f0', .016, .018, 8, .045], ['#00f', -.035, .014, 4, .085]]) { x.fillStyle = x.strokeStyle = col; const a = r() * 6, b = r() * 6, f = X => H - h * (up + amp * Math.sin(X / w * 5 + a) + amp * .5 * Math.sin(X / w * 13 + b)); x.beginPath(); x.moveTo(0, h); for (let X = 0; X <= w; X += 3) x.lineTo(X, f(X)); x.lineTo(w, h); x.fill(); for (let i = 0; i < n; i++) { const X = r() * w; tree(x, r, X, f(X) + 2, h * L * (.7 + .6 * r()), -1.57 + (r() - .5) * .2, 5, h * L * .085); } }
    y.fillStyle = 'rgba(214,188,146,.5)'; y.fillRect(w * .3, H - h * .022, 2, 3); return { mask: m, lights: l };
  }
  /* the stone beast on the ledge, in a 130 by 124 box: hunched, wings folded, head hung low over the street on the left */
  function beast(x) {
    const M = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) x.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); x.closePath(); x.fill(); };
    /* far wing, then near wing with its webbed edge */
    M(60, 58, 66, 30, 58, 3, 74, 12, 82, 32, 92, 52, 90, 74);
    M(50, 62, 58, 44, 66, 30, 73, 17, 71, 1, 79, 7, 82, 15, 101, 24, 112, 44, 123, 66, 128, 101, 119, 92, 111, 93, 110, 103, 112, 113, 103, 103, 96, 104, 94, 112, 95, 121, 78, 112, 62, 100);
    /* back, haunch and foot */
    M(40, 66, 58, 50, 76, 66, 92, 80, 93, 104, 96, 114, 90, 124, 74, 124, 58, 124, 52, 118, 60, 114, 64, 104, 56, 98, 44, 92, 40, 66);
    /* neck, skull and hooked jaw */
    M(56, 58, 44, 52, 33, 55, 25, 54, 20, 60, 12, 64, 7, 73, 3, 80, 5, 88, 11, 82, 17, 82, 15, 87, 18, 92, 23, 86, 30, 84, 38, 88, 46, 90, 58, 84, 56, 58);
    /* horns, swept back */
    M(27, 57, 28, 42, 20, 27, 37, 36, 38, 56); M(35, 56, 42, 40, 41, 21, 54, 36, 46, 58);
    /* spines */
    for (const [X, Y, k] of [[52, 56, 7], [60, 55, 8], [68, 59, 8]]) { x.beginPath(); x.moveTo(X - 4, Y + 4); x.lineTo(X + 3, Y - k); x.lineTo(X + 5, Y + 5); x.closePath(); x.fill(); }
    /* near arm, straight down to the ledge, claws over the edge */
    M(38, 80, 33, 96, 33, 110, 25, 113, 19, 119, 17, 126, 19, 131, 22, 125, 25, 124, 24, 129, 27, 133, 29, 126, 32, 124, 32, 129, 35, 133, 37, 125, 41, 123, 45, 108, 56, 92, 58, 78, 38, 80);
  }
  function ribs(x) { x.beginPath(); for (const p of [[74, 18, 84, 50, 128, 99], [74, 18, 80, 58, 112, 111], [73, 18, 72, 62, 95, 119], [56, 92, 68, 78, 84, 86], [84, 86, 90, 104, 80, 122], [41, 88, 38, 102, 40, 118], [10, 76, 18, 73, 26, 74]]) { x.moveTo(p[0], p[1]); x.quadraticCurveTo(p[2], p[3], p[4], p[5]); } }
  function pinnacle(x, X, Y, W, H, base) { x.fillRect(X - W / 2, Y, W, base - Y); poly(x, [[X - W * .66, Y], [X, Y - H], [X + W * .66, Y]]); x.fillRect(X - W * .72, Y - 2, W * 1.44, 5); for (let i = 1; i < 6; i++) { const k = i / 6, hw = W * .66 * k; for (const s of [-1, 1]) { x.beginPath(); x.arc(X + s * hw, Y - H * (1 - k), W * .085, 0, 6.3); x.fill(); } } x.beginPath(); x.arc(X, Y - H - W * .1, W * .12, 0, 6.3); x.fill(); x.fillRect(X - W * .22, Y - H - W * .14, W * .44, W * .06); }
  function lancet(x, X, Y, W, H) { const R = W; x.moveTo(X, Y + H); x.lineTo(X, Y + W * .87); x.arc(X + W, Y + W * .87, R, Math.PI, Math.PI * 1.333); x.arc(X, Y + W * .87, R, Math.PI * 1.667, 0); x.lineTo(X + W, Y + H); x.closePath(); }
  /* fills the mask, then traces a thin lit edge just inside it */
  function solid(w, h, draw, edge = 1.5, lines) {
    const a = mk(w, h), x = a.getContext('2d'); x.fillStyle = '#f00'; x.strokeStyle = '#f00'; draw(x); const e = mk(w, h), y = e.getContext('2d'); y.fillStyle = '#0f0'; y.drawImage(a, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillRect(0, 0, w, h); y.globalCompositeOperation = 'destination-out'; y.drawImage(a, 0, edge); y.drawImage(a, edge * .5, edge); y.drawImage(a, -edge * .5, edge); y.globalCompositeOperation = 'source-over';
    const o = mk(w, h), z = o.getContext('2d'); z.fillStyle = '#000'; z.fillRect(0, 0, w, h); z.drawImage(a, 0, 0); z.globalCompositeOperation = 'lighter'; z.globalAlpha = .8; z.drawImage(e, 0, 0); z.globalAlpha = 1; z.globalCompositeOperation = 'source-over'; z.fillStyle = '#f00'; if (o.width && a.getContext('2d').getImageData(w >> 1, 1, 1, 1).data[3]) z.fillRect(0, 0, w, edge + 2); z.globalCompositeOperation = 'lighter'; if (lines) { z.strokeStyle = 'rgba(0,255,0,.2)'; z.fillStyle = 'rgba(0,255,0,.2)'; lines(z); } return o;
  }
  function front(view, w, h, hz) {
    const r = Bolt.rng(4711), u = Math.min(w, h * .6), L = h * .675;
    if (view === 'window') {
      const mx = Math.max(w * .055, (w - h * .62) / 2), iw = w - mx * 2, g = iw * .035, pw = (iw - g) / 2, top = h * .075; return solid(w, h, x => { x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out'; x.beginPath(); lancet(x, mx, top, pw, h); lancet(x, mx + pw + g, top, pw, h); x.fill('nonzero'); x.beginPath(); const cx = w / 2, cy = top + pw * .1, q = pw * .15; for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { x.moveTo(cx + a * q * .72 + q * .72, cy + b * q * .72); x.arc(cx + a * q * .72, cy + b * q * .72, q * .72, 0, 6.3); } x.fill(); x.globalCompositeOperation = 'source-over'; const t = Math.max(2.5, iw * .011); for (const y of [.3, .47, .64]) x.fillRect(mx, h * y, iw, t * (y === .47 ? 2 : 1)); for (const k of [0, 1]) x.fillRect(mx + k * (pw + g) + pw / 2 - t / 2, top + pw * .4, t, h); }, 1.3);
    }
    if (view === 'cave') {
      const jag = (q, n, amp) => { let p = q; for (let k = 0; k < n; k++) { const o = []; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length], l = Math.hypot(v[0] - u[0], v[1] - u[1]); o.push(u, [(u[0] + v[0]) / 2 + (r() - .5) * l * amp, (u[1] + v[1]) / 2 + (r() - .5) * l * amp]); } p = o; } return p; };
      const hole = k => jag([[-.12, .2 - k * .02], [.04, .125 + k * .03], [.16, .15 + k * .02], [.2, .25 + k * .05], [.235, .15 + k * .02], [.36, .085 + k * .03], [.44, .1 + k * .03], [.475, .17 + k * .04], [.51, .1 + k * .03], [.63, .07 + k * .03], [.69, .11 + k * .02], [.715, .29 + k * .05], [.75, .12 + k * .03], [.88, .1 + k * .03], [1.12, .17], [1.12, .5 - k * .03], [.97, .6 - k * .03], [.86, .625 - k * .02], [.78, .59 - k * .03], [.66, .64 - k * .01], [.5, .625 - k * .03], [.4, .655 - k * .01], [.27, .6 - k * .04], [.15, .63 - k * .02], [.04, .56 - k * .04], [-.12, .52]].map(q => [q[0] * w, q[1] * h]), 4, .34);
      const o = solid(w, h, x => { x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out'; poly(x, hole(0)); x.globalCompositeOperation = 'source-over'; }, 2.4), z = o.getContext('2d'), e = solid(w, h, x => { x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out'; poly(x, hole(1)); x.globalCompositeOperation = 'source-over'; }, 1.6);
      z.globalCompositeOperation = 'lighter'; z.globalAlpha = .72; z.drawImage(e, 0, 0); z.globalAlpha = 1; z.fillStyle = '#00f'; z.fillRect(w * .74, h * .1, w * .2, h * .62); return o;
    }
    if (view === 'spires') return solid(w, h, x => { const s = u / 440; for (let i = -1; i < 14; i++) { const X = i * u * .085; x.fillRect(X, L - 30 * s, 3.5 * s, 34 * s); } x.fillRect(0, L - 33 * s, w, 5 * s); x.fillRect(0, L, w, h - L); pinnacle(x, u * .13, L - 74 * s, 30 * s, 92 * s, h); pinnacle(x, u * .34, L - 34 * s, 17 * s, 48 * s, h); const X = w - u * .2, W = 92 * s, Y = L - 196 * s; x.fillRect(X - W / 2, Y, W, h); pinnacle(x, X - W / 2, Y + 8 * s, 15 * s, 52 * s, h); pinnacle(x, X + W / 2, Y + 8 * s, 15 * s, 52 * s, h); poly(x, [[X - W * .42, Y + 2], [X, Y - 128 * s], [X + W * .42, Y + 2]]); x.fillRect(X - .9 * s, Y - 148 * s, 1.8 * s, 26 * s); x.fillRect(X - 6 * s, Y - 138 * s, 12 * s, 2 * s); x.globalCompositeOperation = 'destination-out'; x.beginPath(); lancet(x, X - 25 * s, Y + 24 * s, 21 * s, 74 * s); lancet(x, X + 4 * s, Y + 24 * s, 21 * s, 74 * s); x.fill(); x.globalCompositeOperation = 'source-over'; for (const k of [-14.5, 14.5]) { x.beginPath(); x.arc(X + k * s, Y + 62 * s, 7 * s, Math.PI, 0); x.lineTo(X + (k + 9.5) * s, Y + 78 * s); x.lineTo(X + (k - 9.5) * s, Y + 78 * s); x.fill(); x.fillRect(X + (k - .6) * s, Y + 34 * s, 1.2 * s, 22 * s); } x.fillRect(X - W * .56, Y + 104 * s, W * 1.12, 6 * s); }, 1.4);
    const s = Math.min(1.8, u / 440 * 1.62), gx = w - 131 * s, gy = L - 123 * s;
    return solid(w, h, x => { x.fillRect(0, L, w, h - L); x.fillRect(0, L - 5, w, 3); for (let i = 0; i < 30; i++) x.fillRect(i * 34 * s - 8, L + 9, 17 * s, 9); x.save(); x.translate(gx, gy); x.scale(s, s); beast(x); x.restore(); }, 1.6, z => { z.save(); z.translate(gx, gy); z.scale(s, s); z.lineWidth = .9; ribs(z); z.stroke(); z.restore(); z.fillRect(0, L + 6, w, 1.2); z.fillRect(0, L + 21, w, 1); });
  }
  return { far: (v, w, h, hz, kind) => { const r = Bolt.rng(v === 'spires' ? 90210 : 1939); return (kind || (v === 'cave' ? 'grounds' : 'city')) === 'grounds' ? grounds(w, h, hz, r) : city(w, h, hz, r); }, front };
})();
