/* The sound of the storm. Everything goes through Web Audio, never an <audio> tag: on an iPhone that is what lets it play over music from another app. */
class Storm {
  constructor() { this.ctx = null; this.on = false; this.cache = new Map(); this.loops = {}; this.jobs = new Map(); this.jid = 0; this.hooks = {}; this.last = ''; this.fails = 0; this.slabs = []; this.rolling = 0; }
  say(k, v) { this.hooks[k] && this.hooks[k](v); }

  /* solo: plays even on silent and takes over from other apps. mix: plays over them, and the phone's silent mode mutes it */
  session(mode) { this.mode = mode; try { if (navigator.audioSession) navigator.audioSession.type = mode === 'mix' ? 'ambient' : 'playback'; } catch (e) {} }

  async boot(S) {
    this.S = S; this.session(S.session);
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext, c = this.ctx = new AC({ latencyHint: 'playback' });
      c.resume && c.resume();                                   /* must happen inside the tap */
      c.onstatechange = () => this.say('state', c.state);
      const G = (v, to) => { const g = c.createGain(); g.gain.value = v; to && g.connect(to); return g; };
      this.G = G; this.out = G(0, c.destination); this.guard = null; this.pre = G(1);
      try { await c.audioWorklet.addModule(url('js/drops.js')); await c.audioWorklet.addModule(url('js/worklet.js')); this.guard = new AudioWorkletNode(c, 'guard', { outputChannelCount: [2] }); this.dropNode = new AudioWorkletNode(c, 'drops', { numberOfInputs: 0, outputChannelCount: [2] }); }
      catch (e) { const d = c.createDynamicsCompressor(); d.threshold.value = -8; d.ratio.value = 14; d.attack.value = .002; d.release.value = .2; this.guard = d; }
      this.guard.connect(this.out);
      /* phone speaker tuning: a phone can't play the lowest notes, so their overtones are made louder instead */
      this.full = G(0, this.guard); this.pre.connect(this.full);
      const hp = this.bq('highpass', 95, .8), hp2 = this.bq('highpass', 95, .6), lift = this.bq('peaking', 230, .7, 2.5), pres = this.bq('highshelf', 5200, .7, 1.5); this.phone = G(0, this.guard); this.pre.connect(hp); hp.connect(hp2); hp2.connect(lift); lift.connect(pres); pres.connect(this.phone);
      this.bus = {}; for (const k of ['rain', 'drops', 'thunder', 'bats', 'wind', 'cave', 'falls', 'city', 'score']) this.bus[k] = G(0);
      this.duck = G(1, this.pre);                                /* rain steps back for a moment when a close strike lands */
      for (const k of ['wind', 'cave', 'falls', 'city', 'score']) this.bus[k].connect(k === 'score' ? this.pre : this.duck);
      /* rain tone */
      this.rLow = this.bq('lowshelf', 260, .7, 0); this.rTop = this.bq('highshelf', 3600, .7, 0); this.rDark = this.bq('lowpass', 19000, .5); this.bus.rain.connect(this.rLow); this.rLow.connect(this.rTop); this.rTop.connect(this.rDark); this.rDark.connect(this.duck);
      const dt = this.bq('highshelf', 4200, .7, 3); if (this.dropNode) { this.dropNode.connect(this.bus.drops); this.bus.drops.connect(dt); dt.connect(this.duck); }
      /* thunder: dry, through the walls, and out across the rooms and streets */
      this.tDark = this.bq('lowpass', 18000, .5); this.bus.thunder.connect(this.tDark); this.tDark.connect(this.pre);
      const sh = c.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1; cv[i] = Math.tanh(x * 3.2 + .35 * x * x) * .8; } sh.curve = cv; sh.oversample = '2x';
      const sb = this.bq('lowpass', 130, .6), sp = this.bq('bandpass', 300, .45); this.grit = G(0, this.phone); this.tDark.connect(sb); sb.connect(sh); sh.connect(sp); sp.connect(this.grit);
      this.airIn = G(1); this.caveIn = G(1); this.airOut = G(1, this.pre); this.caveOut = G(1, this.pre);
      for (const [a, b, p] of [[this.airIn, this.airOut, { s: 5.2, hi: 2400, taps: [[.19, .5], [.34, .42], [.52, .36], [.81, .28], [1.22, .2]] }], [this.caveIn, this.caveOut, { s: 4.6, hi: 3400, taps: [[.031, .5], [.057, .45], [.094, .4], [.15, .3]] }]]) { const v = c.createConvolver(); v.normalize = true; v.buffer = this.room(p); a.connect(v); v.connect(b); }
      this.tAir = G(0, this.airIn); this.tCave = G(0, this.caveIn); this.tDark.connect(this.tAir); this.tDark.connect(this.tCave);
      this.bus.bats.connect(this.pre); this.bAir = G(.12, this.airIn); this.bCave = G(0, this.caveIn); this.bus.bats.connect(this.bAir); this.bus.bats.connect(this.bCave);
      this.worker();
    }
    if (this.ctx.state !== 'running') await Promise.race([this.ctx.resume(), new Promise(r => setTimeout(r, 1200))]);
  }
  bq(t, f, q, g) { const b = this.ctx.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; if (g != null) b.gain.value = g; return b; }
  room({ s, hi, taps }) {   /* the space a thunderclap rings in: streets between towers, or rock */
    const c = this.ctx, sr = c.sampleRate, n = (s * sr) | 0, b = c.createBuffer(2, n, sr);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let a1 = 0, a2 = 0, h = 0; const aL = 1 - Math.exp(-6.283 * 420 / sr), aH = 1 - Math.exp(-6.283 * hi / sr);
      for (let i = 0; i < n; i++) { const t = i / sr, w = Math.random() * 2 - 1; a1 += (w - a1) * aL; a2 += (w - a2) * aH; h = a2 - a1; d[i] = (a1 * 2.6 * Math.exp(-6.9 * t / s) + h * .9 * Math.exp(-6.9 * t / (s * .5))) * Math.min(1, t / .02); }
      for (const [t, g] of taps) { const i0 = ((t + k * .011) * sr) | 0; for (let j = 0; j < 900 && i0 + j < n; j++) d[i0 + j] += (Math.random() * 2 - 1) * g * .55 * Math.exp(-j / 260); } }
    return b;
  }
  worker() {
    try { this.w = new Worker(url('js/thunder-worker.js')); this.w.onmessage = e => { const f = this.jobs.get(e.data.id); this.jobs.delete(e.data.id); f && f(e.data); }; this.w.onerror = () => { this.w = null; for (const f of this.jobs.values()) f(null); this.jobs.clear(); }; } catch (e) { this.w = null; }
  }
  thunderFor(o, q) {
    const here = () => { const x = Bolt.makeThunder(Bolt.makeBolt(o), this.ctx.sampleRate, q); return x; };
    if (!this.w) return Promise.resolve(here());
    return new Promise(r => { const id = ++this.jid; this.jobs.set(id, x => r(x || here())); this.w.postMessage({ id, o, sr: this.ctx.sampleRate, q }); });
  }
  async buf(name) {
    if (!this.cache.has(name)) this.cache.set(name, (async () => { const r = await fetch(url('audio/' + name + '.mp3')); if (!r.ok) throw Error(name + ' ' + r.status); const a = await r.arrayBuffer(); return await new Promise((y, n) => { const p = this.ctx.decodeAudioData(a, y, n); p && p.catch && p.catch(n); }); })().catch(e => { this.cache.delete(name); this.fails++; this.say('missing', name); throw e; }));
    return this.cache.get(name);
  }
  drop(name) { this.cache.delete(name); }
  /* the worked-out thunder is written into a few buffers that are used again and again. Ten at once is already a wall of sound; past that a strike uses the recordings alone. */
  slab() { let s = this.slabs.find(s => !s.busy); if (!s) { if (this.slabs.length >= 10) return null; this.slabs.push(s = { b: this.ctx.createBuffer(2, Math.ceil(this.ctx.sampleRate * 17), this.ctx.sampleRate) }); } s.busy = true; return s; }
  /* the arrays go back to the worker for the next strike */
  giveBack(x) { if (this.w && x && x.id) try { this.w.postMessage({ back: [x.l.buffer, x.r.buffer] }, [x.l.buffer, x.r.buffer]); } catch (e) {} }

  /* a loop that never repeats: overlapping pieces from random places in the recording */
  loop(name, bus) {
    if (this.loops[name]) return this.loops[name];
    const L = this.loops[name] = { name, g: this.G(0, bus), run: false, next: 0, live: new Set(), first: true }; return L;
  }
  feed(L) {
    if (!L.run || !L.buf) return; const c = this.ctx, d = L.buf.duration;
    while (L.next < c.currentTime + 2.5) {
      const t = Math.max(L.next, c.currentTime + .03), xf = L.first ? 1.2 : 3, len = Math.min(d - .15, 17 + Math.random() * 11), off = .05 + Math.random() * Math.max(0, d - len - .1), s = c.createBufferSource(), g = c.createGain();
      s.buffer = L.buf; g.gain.setValueAtTime(0, t); g.gain.setValueCurveAtTime(UP, t, xf); g.gain.setValueCurveAtTime(DOWN, t + len - 3.02, 3); s.connect(g); g.connect(L.g); s.start(t, off, len); L.live.add(s); s.onended = () => { g.disconnect(); L.live.delete(s); }; L.next = t + len - 3; L.first = false;
    }
  }
  async level(name, bus, v, ramp = .6) {
    let L = this.loops[name]; if (!L && v <= 0) return; L = this.loop(name, bus); L.v = v; this.ramp(L.g.gain, v, ramp);
    if (v > 0 && !L.run) { L.run = true; try { L.buf = await this.buf(name); } catch (e) { L.run = false; return; } if (!L.run) return; L.next = 0; L.first = true; this.feed(L); }
    if (v <= 0 && L.run) { clearTimeout(L.off); L.off = setTimeout(() => { if (L.v > 0) return; L.run = false; for (const s of L.live) try { s.stop(); } catch (e) {} L.buf = null; this.drop(name); }, ramp * 4000 + 400); }
  }
  ramp(p, v, s = .3) { const t = this.ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, Math.max(.01, s / 3)); }

  async start(S) {
    await this.boot(S); this.on = true; this.apply(S, true); this.ramp(this.out.gain, S.master, 1.4);
    clearInterval(this.iv); this.iv = setInterval(() => this.tick(), 400); this.nextStrike = this.ctx.currentTime + 3.2; this.nextBat = this.ctx.currentTime + 7; this.nextSiren = this.ctx.currentTime + 18; this.nextBell = this.ctx.currentTime + 9; this.plan = null; this.bank();
    return this.ready();
  }
  ready() { const need = Object.keys(this.S.rain.types).filter(k => this.S.rain.types[k] > 0).map(k => this.buf('rain-' + k).catch(() => 0)); return Promise.race([Promise.all(need), new Promise(r => setTimeout(r, 9000))]); }
  async stop(s = 1.2) { if (!this.ctx) return; this.on = false; clearInterval(this.iv); this.ramp(this.out.gain, 0, s); this.scoreOff(); await new Promise(r => setTimeout(r, s * 1300)); if (!this.on) { for (const L of Object.values(this.loops)) { L.run = false; for (const q of L.live) try { q.stop(); } catch (e) {} } try { await this.ctx.suspend(); } catch (e) {} } }
  async wake() { if (this.ctx && this.on && this.ctx.state !== 'running') { try { await Promise.race([this.ctx.resume(), new Promise(r => setTimeout(r, 900))]); } catch (e) {} } return !this.ctx || this.ctx.state === 'running'; }

  apply(S, first) {
    this.S = S; if (!this.ctx) return; const r = first ? 1.5 : .35, R = S.rain, sp = S.space, on = k => S.mute && S.mute[k] ? 0 : 1, cu = v => v * v * 1.6;
    if (this.on) this.ramp(this.out.gain, S.master, .3);
    const ph = S.out === 'phone'; this.ramp(this.phone.gain, ph ? 1 : 0, .3); this.ramp(this.full.gain, ph ? 0 : 1, .3); this.ramp(this.grit.gain, ph ? .42 : 0, .3);
    /* rain: heavier means louder, fuller and busier, not only louder */
    const hv = R.heavy, rg = cu(R.vol) * on('rain'); this.ramp(this.bus.rain.gain, rg * (.42 + .75 * hv) * 1.35, r); this.ramp(this.rLow.gain, -7 + 13 * R.body, r); this.ramp(this.rTop.gain, -9 + 16 * R.crisp - 3 * hv, r); this.ramp(this.rDark.frequency, sp === 'open' ? 19000 : 15000, r);
    for (const [k] of RAINS) this.level('rain-' + k, this.bus.rain, this.on ? (R.types[k] || 0) : 0, first ? 2 : .8);
    if (this.dropNode) { const mix = Object.entries(R.types).filter(e => e[1] > 0).map(([k, v]) => [({ downpour: 'street', drizzle: 'stone', cavemouth: 'cave' })[k] || k, v]), key = JSON.stringify(mix); if (key !== this.last) { this.last = key; this.dropNode.port.postMessage({ mix }); } const only = R.types.drizzle > 0 && mix.length === 1, cv = mix.length === 1 && mix[0][0] === 'cave'; this.ramp(this.dropNode.parameters.get('density'), (cv ? 1.2 : only ? 5 : 9) * Math.pow(12, hv), .8); this.ramp(this.dropNode.parameters.get('size'), .25 + .6 * hv, .8); this.ramp(this.bus.drops.gain, rg * (.15 + 1.5 * R.crisp) * .9, r); }
    this.ramp(this.bus.thunder.gain, cu(S.thunder.vol) * on('thunder') * .5, r); this.ramp(this.tDark.frequency, sp === 'open' ? 18000 : sp === 'inside' ? 2300 : 1500, r); this.ramp(this.tAir.gain, sp === 'open' ? .5 : sp === 'inside' ? .22 : .1, r); this.ramp(this.tCave.gain, sp === 'cave' ? .95 : sp === 'inside' ? .2 : 0, r);
    this.ramp(this.bus.bats.gain, cu(S.bats.vol) * on('bats') * .62, r); this.ramp(this.bCave.gain, sp === 'cave' ? .55 : .05, r);
    this.ramp(this.bus.wind.gain, cu(S.wind) * 1.5, r); this.ramp(this.bus.cave.gain, cu(S.cave) * 1.9, r); this.ramp(this.bus.falls.gain, cu(S.falls) * 1.15, r); this.ramp(this.bus.city.gain, cu(S.city.vol) * 1.5, r); this.ramp(this.bus.score.gain, cu(S.score.vol) * 1.2, r);
    const f = (n, k, v) => this.level(n, this.bus[k], this.on && v > 0 ? 1 : 0, 1.2); f('wind', 'wind', S.wind); f('cave', 'cave', S.cave); f('falls', 'falls', S.falls); f('city', 'city', S.city.vol); f('roost', 'bats', S.bats.roost && S.bats.vol > 0 ? 1 : 0);
    if (this.on) this.score(S.score.track);
  }
  shot(name, bus, o = {}) {
    return this.buf(name).then(b => { const c = this.ctx, s = c.createBufferSource(), g = this.G(o.g ?? 1, null), t = Math.max(c.currentTime + .01, o.at || 0); s.buffer = b; s.playbackRate.value = o.rate || 1; let n = s; if (o.lp) { const f = this.bq('lowpass', o.lp, .5); n.connect(f); n = f; } if (o.hp) { const f = this.bq('highpass', o.hp, .5); n.connect(f); n = f; } if (o.pan != null && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.setValueAtTime(o.pan, t); if (o.to != null) p.pan.linearRampToValueAtTime(o.to, t + b.duration / (o.rate || 1)); n.connect(p); n = p; } n.connect(g); g.connect(bus); if (o.fade) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.g ?? 1, t + o.fade); } s.start(t, o.skip || 0); s.onended = () => g.disconnect(); return { s, g, t, d: b.duration }; }).catch(() => null);
  }
  bank() { const q = ['g5', 'h2', 'g6', 'h3', 'h1', 'g3', 'g2', 'h4', 'g1', 'h6', 'g4', 'h5']; const go = () => { const n = q.shift(); if (n && this.on) this.buf('thunder-' + n).catch(() => 0).then(() => setTimeout(go, 350)); }; go(); }
  have(l) { const a = l.filter(n => this.cache.has('thunder-' + n)); return a.length ? a : l; }

  /* ------- the storm decides when and where ------- */
  clock() { return this.ctx ? this.ctx.currentTime : 0; }
  drift() { if (!this.S.thunder.moving) return { far: 1, rate: 1 }; const t = this.clock(), a = Math.sin(t / 97 + .6) * .6 + Math.sin(t / 41 + 2) * .4; return { far: Math.pow(2, a * .9), rate: Math.pow(1.6, -a) }; }
  spot() {
    const T = this.S.thunder, d = this.drift(), mid = 130 * Math.pow(70, Math.pow(1 - T.close, .9)), dist = Math.min(11000, Math.max(70, mid * d.far * Math.exp((Math.random() + Math.random() - 1) * .95)));
    return { dist, az: (Math.random() * 2 - 1) * 1.05, seed: (Math.random() * 4294967295) >>> 0, power: Math.min(1, T.power * (.75 + .5 * Math.random())), cloud: dist > 900 && Math.random() < .3 };
  }
  gap() { const o = this.S.thunder.often, m = 80 * Math.pow(.03, o) / this.drift().rate; return Math.max(1.6, m * (.35 + 1.3 * Math.random())); }
  tick() {
    if (!this.on || this.ctx.state !== 'running') return; const t = this.clock(), S = this.S;
    for (const L of Object.values(this.loops)) this.feed(L);
    if (S.thunder.often > .01 && S.thunder.vol > 0) { if (!this.plan && this.nextStrike < t + 4) { const o = this.spot(), at = Math.max(t + .6, this.nextStrike); this.plan = { o, at, snd: this.make(o) }; this.plan.id = setTimeout(() => { const p = this.plan; this.plan = null; if (this.on && p) this.strike(p.o, p.snd); this.nextStrike = this.clock() + this.gap(); if (Math.random() < .16) this.nextStrike = this.clock() + .9 + Math.random() * 1.6; }, (at - t) * 1000); } } else { this.nextStrike = t + 3; }
    if (S.bats.vol > 0 && S.bats.often > .01 && t > this.nextBat) { this.bats(Math.random() < .14 + .2 * S.bats.often); this.nextBat = t + (60 * Math.pow(.07, S.bats.often)) * (.4 + 1.2 * Math.random()) + 2; }
    if (S.city.vol > 0 && S.city.sirens && t > this.nextSiren) { const a = Math.random() * 1.4 - .7; this.shot('siren-' + (1 + Math.random() * 3 | 0), this.bus.city, { g: .1 + .2 * Math.random(), rate: .9 + .14 * Math.random(), pan: a, to: -a, lp: 1500 }); this.nextSiren = t + 45 + Math.random() * 95; }
    if (S.city.bell && t > this.nextBell) { const g = .32 + .2 * Math.random(), n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) this.shot('bell', this.pre, { at: t + i * 3.9, g: g * .5, lp: 2600, rate: .94 }); this.nextBell = t + 70 + Math.random() * 90; }
    this.scoreTick(t);
  }
  make(o) { const v = this.voice(); return { v, p: this.thunderFor(o, { near: v === 'ripper' ? 1.5 : v === 'titan' ? .35 : 1, air: v === 'ripper' ? .7 : v === 'titan' ? 1.5 : 1, length: o.dist > 2500 ? 17 : 15, level: v === 'roll' ? .56 : v === 'cannon' ? .2 : .34 }) }; }
  voice() { const v = this.S.thunder.voice; return v !== 'mix' ? v : ['ripper', 'cannon', 'titan', 'roll', 'natural'][Math.random() * 5 | 0]; }

  /* One strike. The flash goes out now; the sound follows after the time it would take to cross the distance. */
  strike(o, snd) {
    const c = this.ctx, t0 = c ? c.currentTime : 0, b = Bolt.makeBolt(o), T = this.S.thunder; this.say('flash', b); if (!c || !this.on) return b;
    if (this.rolling >= 14) { snd && snd.p.then(x => this.giveBack(x)); return b; } this.rolling++; setTimeout(() => this.rolling--, 9000);
    snd = snd || this.make(o); const v = snd.v, near = Math.max(0, 1 - o.dist / 1400), far = Math.min(1, o.dist / 7000), loud = Math.pow(1 - .78 * far, 1.15), k = T.delay === 'none' ? 0 : T.delay === 'short' ? .35 : 1;
    snd.p.then(x => {
      if (!x) return; if (!this.on) return this.giveBack(x); const ab = this.slab(), len = x.l.length / c.sampleRate; if (ab) { ab.b.copyToChannel(x.l, 0); ab.b.copyToChannel(x.r, 1); } this.giveBack(x);
      const at = Math.max(c.currentTime + .02, t0 + x.delay * k), crack = at + (x.first - x.delay), pw = .55 + .6 * T.power;
      if (ab) { const s = c.createBufferSource(), g = this.G(loud * pw * ({ roll: .8, titan: .7 }[v] || .95), this.bus.thunder); s.buffer = ab.b; if (v === 'titan') s.playbackRate.value = .74; if (near > .3 && v !== 'titan') { const edge = this.bq('highshelf', 2300, .7, 6 * near); s.connect(edge); edge.connect(g); } else s.connect(g); s.start(at, 0, len); s.onended = () => { g.disconnect(); ab.busy = false; }; }
      const pick = l => { const a = this.have(l); return 'thunder-' + a[Math.random() * a.length | 0]; }, air = Math.min(18000, 900 + 17000 * Math.exp(-o.dist / 1100)), pan = Math.max(-.7, Math.min(.7, Math.sin(o.az) * .8)), B = this.bus.thunder, R = (a, z) => a + (z - a) * Math.random();
      if (v === 'ripper') { this.shot(pick(['h2', 'h3', 'h1']), B, { at: crack - .03, g: .95 * loud * pw, rate: R(.98, 1.16), lp: air, pan }); this.shot(pick(['g6', 'g3', 'g4']), B, { at: crack + R(.25, .6), g: .55 * loud * pw, rate: R(.85, 1), lp: air * .6, pan: -pan, fade: .2 }); }
      else if (v === 'cannon') { this.shot(pick(['h3', 'h2', 'g1']), B, { at: crack - .03, g: 1.1 * loud * pw, rate: R(.72, .86), lp: air * .7, pan: pan * .4 }); this.boom(crack, loud * pw * 1.15); }
      else if (v === 'titan') { this.shot(pick(['g5', 'h4', 'h6']), B, { at: crack - .05, g: 1.1 * loud * pw, rate: R(.55, .68), lp: air * .5, pan: pan * .5 }); this.boom(crack + .04, loud * pw); this.boom(crack + R(1.1, 2.4), loud * pw * .6); }
      else if (v === 'roll') { this.shot(pick(['g5', 'g6', 'h1']), B, { at: crack - .05, g: .95 * loud * pw, rate: R(.76, .95), lp: air * .7, pan, to: -pan, fade: .3 }); this.shot(pick(['h5', 'g4', 'g1', 'h4']), B, { at: crack + R(3.5, 6.5), g: .6 * loud * pw, rate: R(.68, .85), lp: 1400, pan: -pan, to: pan * .4, fade: .9 }); }
      else { this.shot(pick(['g2', 'g3', 'h1', 'h6', 'g6', 'g5']), B, { at: crack - .04, g: .8 * loud * pw, rate: R(.82, 1.06), lp: air, pan }); if (near > .4) this.boom(crack, loud * pw * .7); }
      if (near > .05) { const q = this.duck.gain, d = 1 - .5 * near; q.cancelScheduledValues(crack - .02); q.setTargetAtTime(d, Math.max(c.currentTime, crack - .01), .025); q.setTargetAtTime(1, crack + .5, 1.1); }
      this.say('thunder', { at: crack - c.currentTime, near, b });
    });
    if (o.dist < 900 && this.S.bats.vol > 0 && this.S.bats.often > .01 && Math.random() < .28 + .4 * this.S.bats.often) setTimeout(() => this.on && this.bats(Math.random() < .55), 900 + Math.random() * 900);
    return b;
  }
  boom(at, g) {   /* the punch in the chest: a falling low note under the crack */
    const c = this.ctx, o = c.createOscillator(), e = this.G(0, this.bus.thunder), t = Math.max(at, c.currentTime + .01), f = 58 + Math.random() * 16; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .5, t + 1.3); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g * .7, t + .018); e.gain.setTargetAtTime(0, t + .06, .52); o.connect(e); o.start(t); o.stop(t + 3.6); o.onended = () => e.disconnect();
  }
  bats(swarm) {
    if (!this.ctx || !this.on) return; const c = this.clock(), R = (a, z) => a + (z - a) * Math.random();
    if (swarm) { const n = this.S.space === 'cave' ? 2 : 1 + (Math.random() * 2 | 0); this.shot('bats-' + n, this.bus.bats, { g: .8, rate: R(.9, 1.1) }); this.say('bats', { n: 46, d: 8.5 }); }
    else { const n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) this.shot('bat-' + (1 + Math.random() * 5 | 0), this.bus.bats, { at: c + i * R(.2, 1.1), g: R(.55, 1), rate: R(.86, 1.16), pan: R(-.5, .5) }); this.say('bats', { n: 2 + n * 2, d: 4 }); }
  }

  /* ------- music: short written phrases, put in a new order every time ------- */
  score(id) { if (id === this.trk) return; this.scoreOff(); this.trk = id; if (!id) return; this.sg = this.G(0, this.bus.score); this.ramp(this.sg.gain, 1, 2.5); this.sNext = this.clock() + (id === 'pursuit' || id === 'manor' ? .5 : 3); this.sCur = 0; this.sBag = []; this.sBlock = 0; this.sBusy = false; if (id === 'vigil' || id === 'cavern') { this.sBed = id + '-bed'; this.level(this.sBed, this.sg, .9, 2); this.loops[this.sBed].g.disconnect(); this.loops[this.sBed].g.connect(this.sg); } }
  scoreOff() { if (!this.trk) return; const g = this.sg; this.ramp(g.gain, 0, 1.6); setTimeout(() => g.disconnect(), 2600); if (this.sBed) { const L = this.loops[this.sBed]; L.v = 0; L.run = false; delete this.loops[this.sBed]; const live = [...L.live]; setTimeout(() => live.forEach(s => { try { s.stop(); } catch (e) {} }), 2600); this.sBed = null; } const id = this.trk; this.trk = null; setTimeout(() => { if (this.trk !== id) for (const n of [...this.cache.keys()]) if (n.startsWith(id + '-')) this.drop(n); }, 3000); }
  async scoreTick(t) {
    const id = this.trk; if (!id || this.sBusy || t < this.sNext - 2.2) return; this.sBusy = true; const at = Math.max(this.sNext, t + .15), g = this.sg, play = (n, o = {}) => this.buf(n).then(b => { if (this.trk !== id) return; const s = this.ctx.createBufferSource(), v = this.G(o.g || 1, g); s.buffer = b; s.connect(v); s.start(Math.max(at + (o.dt || 0), this.ctx.currentTime + .01)); s.onended = () => v.disconnect(); return b.duration; }).catch(() => 8);
    const R = (a, z) => a + (z - a) * Math.random();
    try {
      if (id === 'vigil' || id === 'cavern') { const n = id === 'vigil' ? 9 : 8; if (!this.sBag.length) this.sBag = shuffle([...Array(n)].map((_, i) => i + 1)); const d = await play(`${id}-${this.sBag.pop()}`, { g: R(.8, 1) }); this.sNext = at + d - (id === 'vigil' ? R(3, 5.5) : -R(1, 9)); }
      else if (id === 'manor') { const go = { 0: [1, 5], 1: [2, 6, 4], 2: [3, 5], 3: [4, 7], 4: [1, 8, 5], 5: [6, 4], 6: [7, 3], 7: [1, 8], 8: [1, 5] }, o = go[this.sCur]; this.sCur = o[Math.random() * o.length | 0]; await play('manor-' + this.sCur); this.sNext = at + 16.55 + (this.sCur === 8 ? 3 : 0); }
      else if (id === 'pursuit') { const k = this.sBlock++, P = a => a[Math.random() * a.length | 0], lay = [P(['a1', 'a2'])]; if (k > 0) lay.push(P(['c1', 'c2', 'c2'])); if (k > 0 && Math.random() < .7) lay.push(P(['b1', 'b2'])); if (k > 1 && Math.random() < .85) lay.push(P(['d1', 'd2', 'd3'])); if (k % 7 === 6) lay.length = 1; const B = await Promise.all(lay.map(n => this.buf('pursuit-' + n).catch(() => null))); if (this.trk === id) { const s0 = Math.max(at, this.ctx.currentTime + .05); B.forEach(b => { if (!b) return; const s = this.ctx.createBufferSource(); s.buffer = b; s.connect(g); s.start(s0); }); this.sNext = s0 + 20; } }
    } finally { this.sBusy = false; }
  }
}
const UP = new Float32Array(33).map((_, i) => Math.sin(i / 32 * Math.PI / 2)), DOWN = new Float32Array(33).map((_, i) => Math.cos(i / 32 * Math.PI / 2));
const shuffle = a => { for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const url = p => new URL(p, document.baseURI).href;
