/* The camera flash. A web page can only reach it by opening the back camera, so the camera is on while this is on. The picture is never shown, saved or sent. */
class Torch {
  constructor() { this.track = null; this.want = false; this.cur = false; this.busy = false; this.lat = 40; this.n = 0; this.run = 0; this.onlost = null; }
  get ok() { return !!this.track && this.track.readyState === 'live'; }
  async open() {
    if (this.ok) return; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Error('none');
    const st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 480 } } }), t = st.getVideoTracks()[0], can = () => { try { return t.getCapabilities && t.getCapabilities().torch; } catch (e) { return false; } };
    for (let i = 0; i < 12 && !can(); i++) await nap(100);
    this.track = t; this.cur = false; this.want = false; t.onended = () => { this.track = null; this.onlost && this.onlost(); };
    try { await t.applyConstraints({ advanced: [{ torch: true }] }); await nap(70); await t.applyConstraints({ advanced: [{ torch: false }] }); } catch (e) { this.close(); throw Error('notorch'); }
    if (!can()) { const s = t.getSettings ? t.getSettings() : {}; if (!('torch' in s)) { this.close(); throw Error('notorch'); } }
  }
  close() { this.run++; if (this.track) { const t = this.track; this.track = null; t.onended = null; try { t.applyConstraints({ advanced: [{ torch: false }] }).catch(() => 0); } catch (e) {} setTimeout(() => t.stop(), 60); } this.cur = this.want = false; }
  set(v) { this.want = v; this.pump(); }
  async pump() {   /* one switch at a time: only the newest wish counts, so flashes never pile up */
    if (this.busy) return; this.busy = true;
    while (this.ok && this.cur !== this.want) { const v = this.want, t = performance.now(); try { await this.track.applyConstraints({ advanced: [{ torch: v }] }); this.lat += (performance.now() - t - this.lat) * .2; } catch (e) { await nap(30); } this.cur = v; this.n++; }
    this.busy = false;
  }
  steps(b, style) {   /* turns a bolt's strokes into on and off times, in milliseconds */
    const d = b.o.dist, far = d > 5000 || (b.o.cloud && d > 2500);
    if (style === 'soft') return [[0, far ? 90 : 240]];
    if (far) return [[0, 60]];
    const gap = Math.max(34, this.lat * .8), on = Math.max(48, this.lat * .9), out = []; let S = b.strokes.map(s => [s.t * 1000, on + 70 * s.a]);
    if (style === 'violent') { S = []; let t = 0; for (let i = 0, n = 5 + b.seed % 4; i < n; i++) { S.push([t, on + (i % 3) * 22]); t += on + gap + 25 + (b.seed >> i) % 60; } S.push([t, 300]); }
    else if (d < 700) S[S.length - 1][1] += 130;
    for (const [t, l] of S) { const p = out[out.length - 1]; if (p && t < p[0] + p[1] + gap) { if (t - p[0] < on + gap) { p[1] = Math.max(p[1], t - p[0] + l * .5); continue; } p[1] = t - p[0] - gap; } out.push([t, l]); }
    return out;
  }
  async fire(b, style) {
    if (!this.ok) return; const id = ++this.run, t0 = performance.now(), at = ms => nap(Math.max(0, t0 + ms - performance.now()));
    for (const [t, l] of this.steps(b, style)) { await at(t); if (id !== this.run) return; this.set(true); await at(t + l); if (id !== this.run) return; this.set(false); }
    await nap(350); if (id === this.run && this.ok) { this.cur = null; this.set(false); }   /* say "off" once more, so it can't be left burning */
  }
}
const nap = ms => new Promise(r => setTimeout(r, ms));
