/* Every sound is made on the phone, nothing is downloaded: a wooden spoon tap, soft pops, a plucked veena string, a sizzle, a brass bell.
   The plucks follow Mohanam, the bright five-note raga, so whatever order she taps in, it sounds right. */
let ac, out, room, on = true, mute = false, strings = {};
const RAGA = [0, 2, 4, 7, 9]; // Sa Ri Ga Pa Da
export const note = (i, base = 220) => base * 2 ** ((12 * Math.floor(i / 5) + RAGA[((i % 5) + 5) % 5]) / 12);
export const setSound = v => { on = v; };
/* While she is talking to it, an iPhone needs the whole sound system for the microphone */
export function listening(v) { mute = v; try { if (v) { if (navigator.audioSession) navigator.audioSession.type = 'auto'; ac?.state === 'running' && ac.suspend(); } else ac?.state === 'suspended' && ac.resume(); } catch {} }
function graph(c) { // everything goes through one gentle limiter and a small room
  const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; lim.attack.value = .003; lim.release.value = .2; lim.connect(c.destination);
  const o = c.createGain(); o.gain.value = 1.5; o.connect(lim);
  const n = c.sampleRate * .9 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
  const v = c.createConvolver(); v.buffer = b; const w = c.createGain(); w.gain.value = .16; v.connect(w); w.connect(lim); return [o, v];
}
export function wake() { // must run inside a tap on iPhones
  if (mute) return ac; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); [out, room] = graph(ac); } if (ac.state !== 'running') ac.resume(); } catch {}
  return ac;
}
function string(c, f, sec = 1.6) { // Karplus-Strong: a burst of noise going round a short loop sounds like a plucked string
  const k = c.sampleRate + ':' + f.toFixed(1); if (strings[k]) return strings[k];
  const sr = c.sampleRate, N = Math.round(sr / f), len = sr * sec | 0, b = c.createBuffer(1, len, sr), d = b.getChannelData(0), ring = new Float32Array(N); let lp = 0;
  for (let i = 0; i < N; i++) { lp = lp * .45 + (Math.random() * 2 - 1) * .55; ring[i] = lp; }
  const keep = .9965 - Math.min(.006, f / 160000); for (let i = 0, j = 0; i < len; i++) { const x = ring[j], y = ring[(j + 1) % N]; d[i] = x; ring[j] = (x * .52 + y * .48) * keep; j = (j + 1) % N; }
  let pk = 0; for (const x of d) pk = Math.max(pk, Math.abs(x)); for (let i = 0; i < len; i++) d[i] = d[i] / pk * Math.min(1, (len - i) / (sr * .12)); return strings[k] = b;
}
const env = (c, t, pts) => { const g = c.createGain(); g.gain.setValueAtTime(pts[0][1], t); for (const [dt, v] of pts.slice(1)) g.gain.linearRampToValueAtTime(v, t + dt); return g; };
function noise(c, sec) { const b = c.createBuffer(1, c.sampleRate * sec | 0, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; }
const V = { // c: context, o: dry, r: room, t: start
  tap(c, o, r, t) { const s = c.createOscillator(), g = env(c, t, [[0, 0], [.002, .32], [.05, 0]]); s.frequency.setValueAtTime(1150, t); s.frequency.exponentialRampToValueAtTime(480, t + .045); s.connect(g); g.connect(o); s.start(t); s.stop(t + .07); const n = noise(c, .02), f = c.createBiquadFilter(), h = env(c, t, [[0, .16], [.018, 0]]); f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = 1.4; n.connect(f); f.connect(h); h.connect(o); n.start(t); },
  pop(c, o, r, t, i = 0) { const s = c.createOscillator(), g = env(c, t, [[0, 0], [.006, .34], [.09, 0]]), f = note(5 + i % 8, 220); s.type = 'sine'; s.frequency.setValueAtTime(f * .55, t); s.frequency.exponentialRampToValueAtTime(f * 1.5, t + .055); s.connect(g); g.connect(o); g.connect(r); s.start(t); s.stop(t + .1); },
  pluck(c, o, r, t, i = 5, v = .42) { const s = c.createBufferSource(); s.buffer = string(c, note(i, 130.81)); const g = c.createGain(); g.gain.value = v; s.connect(g); g.connect(o); g.connect(r); s.start(t); },
  love(c, o, r, t) { [5, 7, 9].forEach((n, k) => V.pluck(c, o, r, t + k * .075, n, .36)); },
  nope(c, o, r, t) { const s = c.createOscillator(), g = env(c, t, [[0, 0], [.008, .5], [.17, 0]]); s.frequency.setValueAtTime(190, t); s.frequency.exponentialRampToValueAtTime(74, t + .15); s.connect(g); g.connect(o); s.start(t); s.stop(t + .2); },
  page(c, o, r, t, i = 0) { const n = noise(c, .16), f = c.createBiquadFilter(), g = env(c, t, [[0, 0], [.03, .11], [.15, 0]]); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(3600, t + .13); n.connect(f); f.connect(g); g.connect(o); n.start(t); V.pluck(c, o, r, t + .05, 5 + i % 10, .24); },
  tick(c, o, r, t, v = 1) { const s = c.createOscillator(), g = env(c, t, [[0, 0], [.001, .2 * v], [.022, 0]]); s.type = 'triangle'; s.frequency.value = 1750; s.connect(g); g.connect(o); s.start(t); s.stop(t + .03); },
  sizzle(c, o, r, t, sec = 1.9) { const n = noise(c, sec), hp = c.createBiquadFilter(), g = env(c, t, [[0, 0], [.07, .15], [.5, .1], [sec, 0]]); hp.type = 'highpass'; hp.frequency.value = 3400; n.connect(hp); hp.connect(g); g.connect(o); n.start(t); for (let k = 0; k < 34; k++) { const a = t + Math.random() ** 1.4 * sec * .92, b = noise(c, .012), h = env(c, a, [[0, .05 + Math.random() * .17], [.011, 0]]), q = c.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = 1700 + Math.random() * 4200; q.Q.value = 2; b.connect(q); q.connect(h); h.connect(o); b.start(a); } },
  bubble(c, o, r, t) { for (let k = 0; k < 5; k++) { const a = t + k * .1 + Math.random() * .05, s = c.createOscillator(), g = env(c, a, [[0, 0], [.01, .17], [.07, 0]]), f = 260 + Math.random() * 300; s.frequency.setValueAtTime(f, a); s.frequency.exponentialRampToValueAtTime(f * 1.9, a + .06); s.connect(g); g.connect(o); g.connect(r); s.start(a); s.stop(a + .08); } },
  bell(c, o, r, t, v = .3) { for (const [m, a, d] of [[1, 1, 2.8], [2.01, .55, 2], [2.76, .5, 1.5], [3.9, .28, 1.1], [5.4, .22, .7], [8.1, .1, .35]]) { const s = c.createOscillator(), g = c.createGain(); s.frequency.value = 523.25 * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .004); g.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(g); g.connect(o); g.connect(r); s.start(t); s.stop(t + d + .05); } },
  done(c, o, r, t) { [0, 2, 3, 5, 7, 8, 10, 12].forEach((n, k) => V.pluck(c, o, r, t + k * .105, n + 2, .32)); V.bell(c, o, r, t + .9, .13); },
  bloom(c, o, r, t, i = 0) { V.pluck(c, o, r, t, 2 + i % 12, .33); V.pluck(c, o, r, t + .03, 4 + i % 12, .2); },
  open(c, o, r, t) { [0, 5, 7, 8, 10].forEach((n, k) => V.pluck(c, o, r, t + k * .17, n, .34)); },
  start(c, o, r, t) { V.tap(c, o, r, t); V.sizzle(c, o, r, t + .04, 1.7); },
  ear(c, o, r, t) { V.pluck(c, o, r, t, 7, .3); V.pluck(c, o, r, t + .1, 10, .3); },
  hush(c, o, r, t) { V.pluck(c, o, r, t, 10, .26); V.pluck(c, o, r, t + .1, 7, .26); },
};
export function play(name, ...a) { if (!on || mute) return; const c = wake(); if (!c || !V[name]) return; try { const go = () => V[name](c, out, room, c.currentTime + .005, ...a); c.state === 'running' ? go() : c.resume().then(go, () => {}); } catch {} }
/* The timer has to be heard: on iPhones this asks for the same channel music uses, so the side switch does not mute it */
export function ring() { const c = wake(); if (!c) return () => {}; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} let stop = false, n = 0; const go = () => { if (stop || n++ > 20) return; V.bell(c, out, room, c.currentTime + .01, .5); V.bell(c, out, room, c.currentTime + .42, .38); setTimeout(go, 1900); }; (c.state === 'running' ? Promise.resolve() : c.resume()).then(go, () => {}); return () => { stop = true; try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch {} }; }
export async function render(name, sec, ...a) { const c = new OfflineAudioContext(2, 44100 * sec, 44100), [o, r] = graph(c); strings = {}; V[name](c, o, r, .02, ...a); const b = await c.startRendering(); strings = {}; return b; }
export const NAMES = Object.keys(V);
