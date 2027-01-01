import http.server,threading,functools
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.webmanifest':'application/manifest+json','.js':'text/javascript','.mp3':'audio/mpeg'}
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/www',**k)
    def log_message(s,*a): pass
def serve(port=8810):
    import os; os.makedirs('/home/claude/www',exist_ok=True)
    if not os.path.islink('/home/claude/www/vigil'): os.symlink('/home/claude/vigil','/home/claude/www/vigil')
    s=http.server.ThreadingHTTPServer(('127.0.0.1',port),H); threading.Thread(target=s.serve_forever,daemon=True).start(); return f'http://localhost:{port}/vigil/'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']
REC='''async()=>{const c=__vigil.storm.ctx,src=`class Rec extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0}process(i){const x=i[0];if(x.length){this.b.push([x[0].slice(),(x[1]||x[0]).slice()]);if(++this.n%200===0){this.port.postMessage(this.b);this.b=[]}}return true}}registerProcessor('rec',Rec)`;await c.audioWorklet.addModule(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));const r=new AudioWorkletNode(c,'rec');window.__rec=[];r.port.onmessage=e=>__rec.push(...e.data);__vigil.storm.out.connect(r);window.__recn=r}'''
GET='''()=>{const a=__rec;window.__rec=[];const n=a.length*128,o=new Int16Array(n*2);a.forEach((p,i)=>{for(let j=0;j<128;j++){o[(i*128+j)*2]=Math.max(-1,Math.min(1,p[0][j]))*32767;o[(i*128+j)*2+1]=Math.max(-1,Math.min(1,p[1][j]))*32767}});let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}'''
