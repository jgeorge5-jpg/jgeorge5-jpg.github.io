/* The picture: a night sky in WebGL. Clouds are lit from inside by each strike, and the bolt is drawn from the same geometry the thunder is made of. */
class Sky {
  constructor(cv, over) { this.cv = cv; this.over = over; this.fl = []; this.view = 'ledge'; this.rain = .6; this.wind = .3; this.flock = []; this.hz = .43; this.t0 = performance.now(); this.quiet = 1; this.ok = false; const g = this.gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: false }); if (!g) return; try { this.build(); this.ok = true; } catch (e) { console.warn(e); } cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; }); cv.addEventListener('webglcontextrestored', () => { this.build(); this.ok = true; this.size(true); }); }
  build() {
    const g = this.gl, V = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', H = `precision highp float;uniform vec2 R;uniform float T,hz;uniform vec4 F[3];
float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
    /* clouds: a low deck seen from underneath. red: thickness, green: light inside it */
    const C = H + `float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec2 u=gl_FragCoord.xy/R;float as=R.x/R.y,h=max(0.,u.y-hz);float z=1./(h*1.25+.17);vec2 q=vec2((u.x-.5)*as*z*1.25,z*1.05)+vec2(T*.012,T*.02);
float w=fb(q*.75+4.);float d=fb(q*1.25+vec2(w*1.7,-w*1.1)+T*.008);float e=fb(q*3.1+w*2.);float k=smoothstep(.28,.82,d*.82+e*.24);
float l=0.;for(int i=0;i<3;i++){vec2 v=(u-F[i].xy)*vec2(as*1.25,1.);float r=length(v);float c=exp(-r*r*F[i].w)*(.5+1.1*k)+.17*exp(-r*1.6)*(1.25-k);l+=F[i].z*c*(.55+.9*e);}
gl_FragColor=vec4(k,min(1.,l*.62),e,1.);}`;
    const S = H + `uniform sampler2D tC,tB,tM,tW,tO;uniform vec2 B;uniform float rn,wd,ph,gl,fs,lv;uniform vec3 tint;
float streak(vec2 u,float s,float v,float sl,float dn){u.x+=u.y*sl;u*=vec2(s,s*.055);u.y+=T*v+h1(floor(u.x)*7.1)*19.;vec2 i=floor(u),f=fract(u);float r=h2(i);if(r>dn)return 0.;float x=abs(f.x-.3-.4*h2(i+7.));return smoothstep(.085,0.,x)*smoothstep(0.,.25,f.y)*smoothstep(1.,.45,f.y)*(.4+.6*h2(i+3.));}
vec3 drops(vec2 u,float as){vec2 o=vec2(0.);float m=0.;vec2 q=u*vec2(as,1.);
 for(int k=0;k<2;k++){float s=k==0?17.:31.;vec2 g=q*s+float(k)*13.7,i=floor(g),f=fract(g)-.5;float a=h2(i),b=h2(i+19.),lf=fract(T*(.02+.03*b)+a*7.);vec2 c=vec2(a-.5,b-.5)*.55;float r=(.07+.2*a*a*b)*smoothstep(0.,.12,lf)*smoothstep(1.,.75,lf);vec2 d=f-c;float l=length(d*vec2(1.,.86));if(l<r){o+=d/r*(1.-l/r)*.9;m+=smoothstep(r,r*.55,l);}}
 vec2 g=q*vec2(7.5,1.);float id=floor(g.x),x=fract(g.x)-.5,n=h1(id*3.3),sp=.045+.07*n,y=fract(q.y*.9+T*sp+n*9.);float wob=sin(q.y*21.+n*40.)*.07+sin(q.y*7.+n*9.)*.1;vec2 d=vec2(x-wob-(n-.5)*.35,(y-.12)*6.);float l=length(d*vec2(3.6,2.6));if(l<.42&&n>.35){o+=vec2(d.x*2.4,d.y)*1.1;m+=smoothstep(.42,.2,l);}
 float tr=smoothstep(.055,.0,abs(x-wob-(n-.5)*.35))*smoothstep(.13,.2,y)*smoothstep(.85,.3,y)*step(.35,n);o.x+=tr*(x-wob-(n-.5)*.35)*5.;m+=tr*.3;return vec3(o,min(m,1.));}
void main(){vec2 u=gl_FragCoord.xy/R;float as=R.x/R.y;vec3 dr=gl>.5?drops(u,as):vec3(0.);vec2 v=u+dr.xy*vec2(.05/as,.05)*gl;v=clamp(v,.001,.999);
 vec3 c=texture2D(tC,v).rgb;float h=v.y-hz;float fl=F[0].z+F[1].z+F[2].z;
 vec3 dk=vec3(.007,.011,.018),md=vec3(.050,.066,.090);vec3 s=mix(dk,md,c.r*(.55+.6*exp(-max(h,0.)*3.)));s+=vec3(.060,.058,.052)*exp(-max(h,0.)*9.)*(.5+.5*c.b)*lv;
 vec3 lc=mix(vec3(.44,.54,.92),vec3(.93,.95,1.),clamp(c.g*1.1,0.,1.));s+=lc*c.g*c.g*1.5+lc*c.g*.22;
 float bo=texture2D(tB,v).r;s+=(vec3(.56,.62,1.)*bo*.95+vec3(1.)*smoothstep(.45,.95,bo)*1.4)*B.x;
 vec3 m=texture2D(tM,v).rgb,w=texture2D(tW,v).rgb;float hz2=exp(-abs(h)*5.);vec3 fog=vec3(.040,.050,.062)*(.6+.8*hz2)+lc*fl*.20*exp(-pow((v.x-F[0].x)*1.4,2.))*(.45+hz2);
 s=mix(s,mix(fog*1.05,s,.22),m.r);s=mix(s,fog*.56,m.g);s=mix(s,fog*.20+vec3(.004,.005,.007),m.b);s+=w*(1.-.55*min(1.,fl))*(.75+.25*vn(v*vec2(90.,160.)+T*.35));
 float st=0.;if(gl<.5||gl>1.5){float d=.28+.6*rn;st=streak(u,26.,1.55,.05+wd*.25,d)*.5+streak(u+3.7,46.,1.25,.045+wd*.22,d)*.34+streak(u+9.1,82.,1.,.04+wd*.2,d*.9)*.22;}else{st=streak(v,70.,1.2,.05+wd*.2,.3+.5*rn)*.14;}
 s+=vec3(.62,.70,.80)*st*(.060+.10*rn+fl*.62);
 if(gl>.5&&gl<1.5){float q=dr.y*.9;s=s*(1.-.5*dr.z*smoothstep(.1,.9,q))+(vec3(.035,.042,.052)+lc*fl*.42)*dr.z*smoothstep(-.15,-.8,q);}
 vec4 o=texture2D(tO,u);float fa=ph>.5?smoothstep(.02,.0,abs(u.x-.845+.02*sin(u.y*9.))-.045-.018*(1.-u.y))*o.b:0.;
 if(fa>0.){float n=vn(vec2(u.x*260.,u.y*11.+T*5.1))*.5+vn(vec2(u.x*120.,u.y*6.+T*3.9))*.45+vn(vec2(u.x*40.,u.y*2.5+T*2.))*.3;n*=n;s=mix(s,vec3(.055,.07,.09)*n+lc*fl*.5*n,fa*.9);}
 s=mix(s,vec3(.0009,.0011,.0016)+lc*o.g*(fl*.62+.014),o.r);
 s*=mix(1.,.72,smoothstep(.35,1.05,length((u-vec2(.5,.56))*vec2(.9,1.))));s*=fs;s=s/(1.+max(vec3(0.),s-.72)*.55);s=pow(max(s,0.),vec3(.4545));s=mix(s,s*s*(3.-2.*s),.62);s*=vec3(.94,.985,1.06);s+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)*.014;gl_FragColor=vec4(s,1.);}`;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); return o; }, pr = f => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, V)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); p.u = {}; const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); p.u[a.name.replace('[0]', '')] = g.getUniformLocation(p, a.name); } return p; };
    this.pc = pr(C); this.ps = pr(S); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    const tx = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); return t; };
    this.tx = { C: tx(), B: tx(), M: tx(), W: tx(), O: tx() }; this.fb = g.createFramebuffer();
  }
  put(t, c) { const g = this.gl; g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); }
  size(force) {
    const w = this.cv.clientWidth || innerWidth, h = this.cv.clientHeight || innerHeight, dpr = Math.min(2, devicePixelRatio || 1); if (!force && w === this.w && h === this.h) return; this.w = w; this.h = h;
    const q = Math.min(1, 1500 / (h * dpr)); this.cv.width = Math.round(w * dpr * q); this.cv.height = Math.round(h * dpr * q); this.over.width = Math.round(w * dpr); this.over.height = Math.round(h * dpr); this.od = dpr; if (!this.ok) return;
    const g = this.gl; this.cw = Math.max(96, Math.round(w * .42)); this.chh = Math.round(h * .42); g.bindTexture(g.TEXTURE_2D, this.tx.C); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, this.cw, this.chh, 0, g.RGBA, g.UNSIGNED_BYTE, null); this.look(this.view); this.boltCv = null;
  }
  look(v, far) { this.view = v; this.far = far === undefined ? this.far : far; if (!this.ok || !this.w) return; const a = Scenery.far(v, this.w, this.h, this.hz, this.far); this.put(this.tx.M, a.mask); this.put(this.tx.W, a.lights); this.put(this.tx.O, Scenery.front(v, this.w, this.h, this.hz)); this.dirty = 2; }
  /* metres to screen: the whole view is about 110 degrees wide, like standing on the ledge and turning your head */
  xy(p) { const a = Math.atan2(p[0], p[1]), e = Math.atan2(p[2], Math.hypot(p[0], p[1])); return [.5 + a / 1.9, this.hz + e / 1.02 * (1 - this.hz)]; }
  strike(b) {
    const n = performance.now(), W = Math.round(this.w || innerWidth), H = Math.round(this.h || innerHeight), c = this.boltCv || (this.boltCv = document.createElement('canvas')); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round'; x.globalCompositeOperation = 'lighter';
    const P = p => { const q = this.xy(p); return [q[0] * W, (1 - q[1]) * H]; }, near = Math.pow(700 / Math.max(160, b.o.dist), .5), ln = (pts, w, a, blur) => { x.beginPath(); let k = 0, l = null; for (const p of pts) { const s = P(p); if (l && Math.hypot(s[0] - l[0], s[1] - l[1]) < .7) continue; k++ ? x.lineTo(s[0], s[1]) : x.moveTo(s[0], s[1]); l = s; } x.lineWidth = w; x.strokeStyle = `rgba(255,255,255,${a})`; x.shadowBlur = blur; x.shadowColor = blur ? 'rgba(255,255,255,.9)' : 'transparent'; x.stroke(); };
    for (const h of b.ch) { const m = h.k === 'main', cl = h.k === 'cloud', w = (m ? 2.1 : h.k === 'branch' ? 1.1 : .75) * Math.min(2.3, Math.max(.5, near)); if (cl) { ln(h.p.slice(0, h.p.length * .5 | 0), w * 2.4, .05, 14); continue; } ln(h.p, w * 7, m ? .09 : .045, 26); ln(h.p, w * 2.6, m ? .3 : .15, 9); ln(h.p, w, m ? 1 : .55, 3); }
    const t = this.xy(b.top), g = this.xy([b.g[0], b.g[1], 1]), pw = Math.min(1.15, .34 + .85 * Math.pow(600 / Math.max(300, b.o.dist), .42)) * (b.o.cloud ? .8 : 1);
    if (this.ok) this.put(this.tx.B, c);
    this.fl.push({ t: n, b, x: t[0], y: Math.min(1.02, Math.max(this.hz + .1, t[1])), pw, w: b.o.dist < 800 ? 2.6 : b.o.dist < 3000 ? 7 : 16, bolt: !b.o.cloud, gx: g[0] }); if (this.fl.length > 3) this.fl.shift(); return pw;
  }
  lit(f, n) { const t = (n - f.t) / 1000; if (t > 2.2) return 0; if (this.soft) return Math.min(1, t / .16) * Math.exp(-Math.max(0, t - .16) / .42) * .62 * f.pw; let v = 0; for (const s of f.b.strokes) { const d = t - s.t; if (d >= 0) v = Math.max(v, s.a * (Math.exp(-d / .055) * .75 + Math.exp(-d / .24) * .32)); } return v * f.pw; }
  level() { const n = performance.now(); let v = 0; for (const f of this.fl) v = Math.max(v, this.lit(f, n)); return v; }
  bats(n, d) { const t = performance.now(), s = Math.random() < .5 ? 1 : -1, y0 = .2 + Math.random() * .22; for (let i = 0; i < n; i++) { const z = .35 + Math.pow(Math.random(), 1.6) * 1.1; this.flock.push({ t: t + Math.random() * d * 520, d: d * 1000 * (.34 + .3 * Math.random()) / Math.sqrt(z), s, y: y0 + (Math.random() - .5) * .22, a: .03 + Math.random() * .09, k: 2 + Math.random() * 3, p: Math.random() * 6.3, z, r: 15 + Math.random() * 8 }); } if (this.flock.length > 90) this.flock.splice(0, this.flock.length - 90); }
  frame(n, dim) {
    if (!this.w) this.size(); const T = (n - this.t0) / 1000; this.fl = this.fl.filter(f => n - f.t < 2300);
    if (this.ok) {
      const g = this.gl, F = new Float32Array(12); let bo = 0; this.fl.forEach((f, i) => { const v = this.lit(f, n) * dim; F.set([f.x, f.y, v, f.w], i * 4); if (f.bolt && i === this.fl.length - 1) { const t = (n - f.t) / 1000; let q = 0; for (const s of f.b.strokes) { const d = t - s.t; if (d >= 0) q = Math.max(q, s.a * Math.exp(-d / .11)); } bo = Math.min(1.2, q * 1.25) * Math.min(1, .5 + dim * .5) * (dim < .3 ? .5 : 1); } }); for (let i = this.fl.length; i < 3; i++) F[i * 4 + 3] = 5;
      const com = p => { g.useProgram(p); g.uniform1f(p.u.T, T % 4000); g.uniform1f(p.u.hz, this.hz); g.uniform4fv(p.u.F, F); };
      g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.tx.C, 0); g.viewport(0, 0, this.cw, this.chh); com(this.pc); g.uniform2f(this.pc.u.R, this.cw, this.chh); g.drawArrays(g.TRIANGLES, 0, 3);
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.cv.width, this.cv.height); const p = this.ps; com(p); g.uniform2f(p.u.R, this.cv.width, this.cv.height); g.uniform2f(p.u.B, bo, 0); g.uniform1f(p.u.rn, this.rain); g.uniform1f(p.u.wd, this.wind); g.uniform1f(p.u.gl, this.view === 'window' ? 1 : 0); g.uniform1f(p.u.ph, this.view === 'cave' ? 1 : 0); g.uniform1f(p.u.lv, this.view === 'cave' || this.view === 'grounds' ? .35 : 1); g.uniform1f(p.u.fs, this.quiet);
      ['C', 'B', 'M', 'W', 'O'].forEach((k, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, this.tx[k]); g.uniform1i(p.u['t' + k], i); }); g.activeTexture(g.TEXTURE0); g.drawArrays(g.TRIANGLES, 0, 3);
    }
    if (this.flock.length || this.drew) { const x = this.over.getContext('2d'), W = this.over.width, H = this.over.height, lv = this.level(); x.clearRect(0, 0, W, H); this.drew = false; x.fillStyle = `rgba(${2 + lv * 16 | 0},${3 + lv * 18 | 0},${5 + lv * 24 | 0},.93)`; this.flock = this.flock.filter(b => n < b.t + b.d); for (const b of this.flock) { const u = (n - b.t) / b.d; if (u < 0) continue; this.drew = true; const px = (b.s > 0 ? -.1 + 1.2 * u : 1.1 - 1.2 * u) * W, py = (b.y + Math.sin(u * b.k * 6.3 + b.p) * b.a - u * .05) * H, sz = b.z * 11 * this.od; wing(x, px, py, sz, Math.sin((n - b.t) / 1000 * b.r * 2 + b.p), b.s * (Math.cos(u * b.k * 6.3 + b.p) * .4)); } }
  }
}
function wing(x, X, Y, s, f, tilt) {   /* a small bat in flight: two bent, webbed wings on a short body */
  x.save(); x.translate(X, Y); x.rotate(tilt * .35); x.beginPath(); for (const k of [-1, 1]) { const u = -f * s * .75, e = f * s * .35; x.moveTo(0, -s * .12); x.quadraticCurveTo(k * s * .35, u * .9 - s * .2, k * s * .72, u - s * .1); x.quadraticCurveTo(k * s * 1.1, u * .8, k * s * 1.5, e); x.quadraticCurveTo(k * s * 1.12, e * .5 + s * .02, k * s * .98, e * .6 + s * .3); x.quadraticCurveTo(k * s * .74, s * .06 + u * .2, k * s * .52, s * .3); x.quadraticCurveTo(k * s * .3, s * .1, 0, s * .24); } x.fill(); x.beginPath(); x.ellipse(0, s * .04, s * .13, s * .27, 0, 0, 6.3); x.fill(); x.restore();
}
