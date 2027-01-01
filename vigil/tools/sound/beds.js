/* offline: thousands of drops a second over a surface, written as a seamless loop */
const { M, drop } = require('/home/claude/vigil/js/drops.js'), { rng } = require('/home/claude/vigil/js/bolt.js'), fs = require('fs');
const sr = 44100, [,, name, mat, dens, secs, near, seed] = process.argv, N = Math.round(+secs * sr), P = 1 << Math.ceil(Math.log2(N + 32768));
const L = new Float32Array(P), R = new Float32Array(P), r = rng(+seed || 5), n = (+dens * +secs) | 0;
for (let i = 0; i < n; i++) { const size = Math.min(1, -Math.log(1 - r() * .999) * .2), dist = Math.pow(r(), +near), g = .05 / (.08 + dist); drop(r, M[mat], size, (r() * 2 - 1) * .95, g, sr, L, R, P, (r() * N) | 0); }
const o = Buffer.alloc(N * 8); for (let i = 0; i < N; i++) { const t = i + N; o.writeFloatLE(L[i] + (t < P ? L[t] : 0), i * 8); o.writeFloatLE(R[i] + (t < P ? R[t] : 0), i * 8 + 4); }
fs.writeFileSync(`/home/claude/audio/ref/bed_${name}.f32`, o); console.log(name, n, 'drops');
