/* Every sound is made on the phone, nothing is downloaded: the till's printer, a rubber stamp, gold coins, a small elephant. The notes follow Mohanam, the bright five-note raga, like in Ruchi. */
let ac, out, room, on = true;
const RAGA = [0, 2, 4, 7, 9];
const note = (i, base = 220) => base * 2 ** ((12 * Math.floor(i / 5) + RAGA[((i % 5) + 5) % 5]) / 12);
export const setSound = v => { on = v; };
function graph(c) {
  const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; lim.attack.value = .003; lim.release.value = .2; lim.connect(c.destination);
  const o = c.createGain(); o.gain.value = 1.4; o.connect(lim);
  const n = c.sampleRate * .7 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.4; }
  const v = c.createConvolver(); v.buffer = b; const w = c.createGain(); w.gain.value = .14; v.connect(w); w.connect(lim); return [o, v];
}
export function wake() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); [out, room] = graph(ac); } if (ac.state !== 'running') ac.resume(); } catch {} return ac; }
const env = (c, t, p) => { const g = c.createGain(); g.gain.setValueAtTime(p[0][1], t); for (const [d, v] of p.slice(1)) g.gain.linearRampToValueAtTime(v, t + d); return g; };
const noise = (c, sec) => { const b = c.createBuffer(1, Math.max(1, c.sampleRate * sec | 0), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; };
const tone = (c, o, r, t, f, sec, v, type = 'sine', to) => { const s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (to) s.frequency.exponentialRampToValueAtTime(to, t + sec); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0004, t + sec); s.connect(g); g.connect(o); r && g.connect(r); s.start(t); s.stop(t + sec + .03); };
const hiss = (c, o, t, sec, f, q, v, type = 'bandpass', to) => { const n = noise(c, sec), b = c.createBiquadFilter(), g = env(c, t, [[0, 0], [.004, v], [sec, 0]]); b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + sec); b.Q.value = q; n.connect(b); b.connect(g); g.connect(o); n.start(t); };
const V = {
  tap(c, o, r, t) { tone(c, o, 0, t, 1100, .05, .28, 'sine', 460); hiss(c, o, t, .018, 2300, 1.4, .13); },
  pop(c, o, r, t, i = 0) { const f = note(5 + i % 9); tone(c, o, r, t, f * .6, .1, .32, 'sine', f * 1.45); },
  tick(c, o, r, t, v = 1) { tone(c, o, 0, t, 1750, .025, .16 * v, 'triangle'); },
  shut(c, o, r, t) { hiss(c, o, t, .04, 3200, .8, .3); hiss(c, o, t + .07, .05, 2100, .8, .26); },
  print(c, o, r, t, sec = 1) { const n = Math.round(sec * 24); for (let i = 0; i < n; i++) { const a = t + i * sec / n; hiss(c, o, a, .022, 2600 + (i % 3) * 420, 2.2, .1 + .04 * (i % 2)); tone(c, o, 0, a, 168 + (i % 4) * 9, .024, .055, 'square'); } },
  line(c, o, r, t) { for (let i = 0; i < 4; i++) { hiss(c, o, t + i * .035, .022, 2700 + (i % 2) * 500, 2.2, .13); tone(c, o, 0, t + i * .035, 170 + i * 8, .022, .05, 'square'); } },
  rip(c, o, r, t) { hiss(c, o, t, .2, 1500, .6, .3, 'bandpass', 5200); },
  stamp(c, o, r, t) { tone(c, o, r, t, 150, .2, .8, 'sine', 46); hiss(c, o, t, .05, 700, .7, .5); hiss(c, o, t + .012, .09, 2600, .8, .11); },
  munch(c, o, r, t) { for (const d of [0, .19, .38]) { hiss(c, o, t + d, .07, 1100 + Math.random() * 500, .8, .34); tone(c, o, 0, t + d, 190, .09, .26, 'sine', 95); } },
  coin(c, o, r, t, v = 1) { for (const [d, f] of [[0, 1976], [.075, 2637]]) { tone(c, o, r, t + d, f, d ? .55 : .12, .17 * v); tone(c, o, r, t + d, f * 2.76, d ? .3 : .08, .05 * v); } },
  coins(c, o, r, t) { for (let i = 0; i < 5; i++) V.coin(c, o, r, t + i * .09 + Math.random() * .02, .6); },
  hit(c, o, r, t) { tone(c, o, r, t, 320, .28, .32, 'triangle', 92); hiss(c, o, t, .1, 900, .6, .22, 'lowpass'); tone(c, o, 0, t + .14, 220, .22, .16, 'triangle', 82); },
  heal(c, o, r, t) { [5, 7, 9, 10].forEach((n, k) => tone(c, o, r, t + k * .07, note(n, 262), .32, .18, 'triangle')); },
  low(c, o, r, t) { for (const d of [0, .22]) { tone(c, o, 0, t + d, 78, .13, .6, 'sine', 48); tone(c, o, 0, t + d + .1, 64, .12, .38, 'sine', 42); } },
  ding(c, o, r, t) { for (const [m, a, d] of [[1, 1, 1.8], [2.01, .5, 1.2], [2.76, .42, .9], [5.4, .16, .4]]) tone(c, o, r, t, 784 * m, d, .2 * a); },
  cash(c, o, r, t) { hiss(c, o, t, .05, 2400, 1, .25); tone(c, o, 0, t, 130, .09, .4, 'sine', 70); V.ding(c, o, r, t + .07); V.coin(c, o, r, t + .16, .7); },
  trump(c, o, r, t) { const s = c.createOscillator(), s2 = c.createOscillator(), f = c.createBiquadFilter(), g = env(c, t, [[0, 0], [.05, .2], [.2, .17], [.42, .2], [.6, 0]]); s.type = 'sawtooth'; s2.type = 'square'; for (const [x, k] of [[s, 1], [s2, 1.005]]) { x.frequency.setValueAtTime(330 * k, t); x.frequency.linearRampToValueAtTime(560 * k, t + .13); x.frequency.linearRampToValueAtTime(500 * k, t + .28); x.frequency.linearRampToValueAtTime(740 * k, t + .45); x.frequency.linearRampToValueAtTime(600 * k, t + .6); x.connect(f); x.start(t); x.stop(t + .64); } f.type = 'bandpass'; f.frequency.value = 1250; f.Q.value = 1.3; f.connect(g); g.connect(o); g.connect(r); },
  win(c, o, r, t) { [0, 2, 4, 5, 7, 9, 10, 12].forEach((n, k) => tone(c, o, r, t + k * .09, note(n + 3, 262), .5, .2, 'triangle')); V.ding(c, o, r, t + .78); V.coins(c, o, r, t + .8); },
  swish(c, o, r, t) { hiss(c, o, t, .22, 700, .7, .15, 'bandpass', 3800); }
};
export function play(name, ...a) { if (!on) return; const c = wake(); if (!c || !V[name]) return; try { const go = () => V[name](c, out, room, c.currentTime + .005, ...a); const t0 = Date.now(); c.state === 'running' ? go() : c.resume().then(() => Date.now() - t0 < 900 && go(), () => {}); } catch {} }
/* an iPhone can leave the sound mute after the app was away: start afresh at the next tap */
document.addEventListener('visibilitychange', () => { if (document.hidden && ac) { ac.close().catch(() => 0); ac = null; } });
export const NAMES = Object.keys(V);
export const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
