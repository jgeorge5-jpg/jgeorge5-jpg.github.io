/* Runs on the audio thread. 'drops' rains single live drops; 'guard' keeps the loudest thunder from distorting. Load drops.js first. */
class DropField extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [{ name: 'density', defaultValue: 0, minValue: 0, maxValue: 400, automationRate: 'k-rate' }, { name: 'size', defaultValue: .4, minValue: 0, maxValue: 1, automationRate: 'k-rate' }]; }
  constructor() { super(); this.n = 32768; this.L = new Float32Array(this.n); this.R = new Float32Array(this.n); this.i = 0; this.mix = []; this.sum = 0; this.port.onmessage = e => { this.mix = (e.data.mix || []).filter(m => Drops.M[m[0]] && m[1] > 0); this.sum = this.mix.reduce((s, m) => s + m[1], 0); }; }
  process(_, out, p) {
    const o = out[0], l = o[0], r = o[1] || o[0], d = p.density[0], big = p.size[0], rnd = Math.random;
    if (this.sum > 0 && d > 0) {
      let k = d * l.length / sampleRate; k = (k | 0) + (rnd() < k % 1 ? 1 : 0); if (k > 6) k = 6;
      while (k--) {
        let w = rnd() * this.sum, m = this.mix[0]; for (const q of this.mix) { w -= q[1]; if (w <= 0) { m = q; break; } }
        const s = Math.min(1, -Math.log(1 - rnd() * .9995) * (.1 + .3 * big)), dist = Math.pow(rnd(), .6);
        Drops.drop(rnd, Drops.M[m[0]], s, (rnd() * 2 - 1) * .95, .05 / (.07 + dist) * (.55 + .45 * m[1]), sampleRate, this.L, this.R, this.n, (this.i + (rnd() * l.length | 0)) & (this.n - 1));
      }
    }
    const M = this.n - 1; for (let j = 0; j < l.length; j++) { const q = (this.i + j) & M; l[j] = this.L[q]; r[j] = this.R[q]; this.L[q] = 0; this.R[q] = 0; }
    this.i = (this.i + l.length) & M; return true;
  }
}
registerProcessor('drops', DropField);

class Guard extends AudioWorkletProcessor {
  constructor() { super(); this.w = Math.round(sampleRate * .004); this.dl = new Float32Array(this.w); this.dr = new Float32Array(this.w); this.i = 0; this.low = 1; this.hold = 0; this.g = 1; this.a = 1 - Math.exp(-5 / this.w); this.rel = 1 - Math.exp(-1 / (sampleRate * .16)); }
  process(inp, out) {
    const x = inp[0], o = out[0]; if (!x.length) { for (const c of o) c.fill(0); return true; }
    const l = x[0], r = x[1] || x[0], ol = o[0], or = o[1] || o[0], C = .9;
    for (let j = 0; j < l.length; j++) {
      const a = Math.max(Math.abs(l[j]), Math.abs(r[j])), t = a > C ? C / a : 1;
      if (t <= this.low) { this.low = t; this.hold = this.w; } else if (this.hold > 0) this.hold--; else this.low += (1 - this.low) * this.rel;
      this.g += (this.low - this.g) * this.a; const q = this.i; let u = this.dl[q] * this.g, v = this.dr[q] * this.g;
      this.dl[q] = l[j]; this.dr[q] = r[j]; this.i = q + 1 === this.w ? 0 : q + 1;
      ol[j] = u > .97 ? .97 : u < -.97 ? -.97 : u; if (or !== ol) or[j] = v > .97 ? .97 : v < -.97 ? -.97 : v;
    }
    return true;
  }
}
registerProcessor('guard', Guard);
