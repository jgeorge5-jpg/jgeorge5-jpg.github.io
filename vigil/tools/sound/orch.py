import sys,os,re,glob; sys.path.insert(0,'/home/claude/audio')
from common import *
from scipy.ndimage import map_coordinates
V='/home/claude/src/sgossner_VSCO-2-CE/'; C='/home/claude/src/sgossner_VCSL/'
NOTE={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def mid(n):
    m=re.match(r'([A-G])([#b]?)(-?\d)$',n); k=NOTE[m[1]]+(1 if m[2]=='#' else -1 if m[2]=='b' else 0); return k+12*(int(m[3])+1)
def hz(m): return 440*2**((m-69)/12)
def f0(x,guess):
    """true pitch: the octave names differ between folders, so listen for it"""
    m=x.mean(0); i=int(.6*SR); s=m[i:i+int(1.6*SR)]; s=s*np.hanning(len(s)); n=1<<18; S=np.abs(np.fft.rfft(s,n)); fr=SR/n; best=(-1,0)
    for o in(-1,0,1,2):
        for c in np.linspace(-.6,.6,49):
            f=hz(guess+12*o+c); v=0
            for h,w in((1,1.),(2,.9),(3,.8),(4,.6),(5,.5),(6,.4)):
                k=int(round(f*h/fr))
                if k+3>=len(S): break
                v+=w*np.log1p(S[max(0,k-2):k+3].max()/S.max()*200)
            v-=.35*np.log1p(S[int(round(f*.5/fr))]/S.max()*200)+.25*np.log1p(S[int(round(f*1.5/fr))]/S.max()*200)
            if v>best[0]: best=(v,f)
    return best[1]
class Inst:
    def __init__(s,pat,soft,loud,rx=r'_([A-G]#?\d)_',trim=True):
        s.z={}; fs=sorted(glob.glob(pat))
        for f in fs:
            m=re.search(rx,os.path.basename(f)); 
            if not m: continue
            lay='soft' if re.search(soft,os.path.basename(f)) else 'loud' if re.search(loud,os.path.basename(f)) else None
            if lay is None: continue
            s.z.setdefault((lay,mid(m[1])),[]).append(f)
        s.cache={}; s.trim=trim; s.off=None
    def get(s,lay,k,i=0):
        L=s.z[(lay,k)]; f=L[i%len(L)]
        if f not in s.cache:
            x=load(f); m=np.abs(x).max(0); a=np.argmax(m>m.max()*.03); x=x[:,max(0,a-int(.004*SR)):]
            s.cache[f]=x/np.abs(x).max()
        return s.cache[f]
    def tune(s):
        """offset between the folder's octave names and real pitch"""
        v=[]
        for lay,k in [q for q in s.z if 30<=q[1]<=76][::max(1,len(s.z)//7)]: v.append(12*np.log2(f0(s.get(lay,k),k)/440)+69-k)
        s.off=int(round(np.median(v)/12)*12); return s.off,[round(float(q),2) for q in v]
    def near(s,lay,m):
        ks=[k for l,k in s.z if l==lay]; 
        if not ks: return s.near('soft' if lay=='loud' else 'loud',m)
        k=min(ks,key=lambda q:abs(q+s.off-m)); return lay,k
    def raw(s,lay,m,i=0,cents=0):
        lay,k=s.near(lay,m); x=s.get(lay,k,i); r=2**((m+cents/100-k-s.off)/12); n=int(x.shape[1]/r)
        if abs(r-1)<1e-4: return x
        idx=np.arange(n)*r; return np.array([map_coordinates(c,[idx],order=3,mode='constant') for c in x])
    def hold(s,lay,m,n,rng,cents=0):
        """any length from one sample: its own attack, then overlapping pieces of its middle"""
        x=s.raw(lay,m,cents=cents); N=x.shape[1]; a=int(min(1.1*SR,N*.25)); b=int(N-min(1.6*SR,N*.25)); g=int(min(2.2*SR,(b-a)*.6)); xf=g//2
        out=np.zeros((2,n+g*2)); head=x[:,:a+xf].copy(); w=np.cos(np.linspace(0,np.pi/2,xf)); head[:,-xf:]*=w; k=min(head.shape[1],out.shape[1]); out[:,:k]+=head[:,:k]; p=a
        up=np.sin(np.linspace(0,np.pi/2,xf))
        while p<n:
            q=a+int(rng.random()*max(1,b-a-g)); c=x[:,q:q+g].copy()
            if c.shape[1]<g: break
            c[:,:xf]*=up; c[:,-xf:]*=up[::-1]; out[:,p:p+g]+=c; p+=g-xf
        return out[:,:n]
    def play(s,m,dur,dyn,rng,att=.4,rel=1.2,pan=0.,cents=0,width=1.):
        """dyn: list of (time 0..1, level 0..1). The tone brightens with the level, as in a real section"""
        n=int((dur+rel)*SR); t=np.arange(n)/SR; d=np.interp(t/dur,[p for p,_ in dyn],[v for _,v in dyn]); a=s.hold('soft',m,n,rng,cents); b=s.hold('loud',m,n,rng,cents)
        q=np.clip(d,0,1)**1.3; y=a*np.cos(q*np.pi/2)+b*np.sin(q*np.pi/2); e=np.minimum(1,t/att)**1.5*np.clip((dur+rel-t)/rel,0,1)**1.4; y=y*e*(.05+.95*d**1.5)
        mid_,sd=(y[0]+y[1])/2,(y[0]-y[1])/2*width; return np.array([(mid_+sd)*np.cos((pan+1)*np.pi/4),(mid_-sd)*np.sin((pan+1)*np.pi/4)])*1.3
def ir(secs,lo,hi,seed,pre=.018,bright=.55):
    r=np.random.default_rng(seed); n=int(secs*SR); t=np.arange(n)/SR; out=[]
    for c in range(2):
        w=r.standard_normal(n); h=sum(bp(w,a,b,2)*np.exp(-t*6.9/(secs*k))*g for a,b,k,g in((lo,300,1,1),(300,1200,.86,.9),(1200,3200,.6,.62*bright/.55),(3200,hi,.36,.34*bright/.55)))
        k=int(pre*SR); h[:k]*=np.linspace(0,1,k)**2
        for d,g in((.023,.5),(.041,.42),(.067,.36),(.093,.28),(.131,.2)): h[int((d+.003*c)*SR)]+=g*2.2
        out.append(h/np.sqrt((h**2).sum()))
    return np.array(out)
def conv(x,h,wet,dry=1.):
    N=x.shape[1]; L=N+h.shape[1]; y=np.array([np.fft.irfft(np.fft.rfft(x[c],L)*np.fft.rfft(h[c],L),L) for c in range(2)]); d=np.zeros((2,L)); d[:,:N]=x; return d*dry+y*wet
def add(buf,x,t,g=1.):
    i=int(t*SR); k=min(buf.shape[1]-i,x.shape[1]); 
    if k>0: buf[:,i:i+k]+=x[:,:k]*g
S=V+'Strings/'; B=V+'Brass/'
def orchestra():
    I={'cello':Inst(S+'Cello Section/susvib/*.wav','_v1_','_v3_'),'celt':Inst(S+'Cello Section/trem/*.wav','_v1_','_v2_'),'spic':Inst(S+'Cello Section/spic/*.wav','_v1_','_v2_'),
       'bass':Inst(S+'Solo Contrabass/SusNV/*.wav','_v1_','_v3_'),'vla':Inst(S+'Viola Section/susvib/*.wav','_v1_','_v2_'),'vlat':Inst(S+'Viola Section/trem/*.wav','_v1_','_v2_'),
       'vln':Inst(S+'Violin Section/susVib/*.wav','_v1','_v2'),'vlnt':Inst(S+'Violin Section/Trem/*.wav','_v1','_v2'),
       'horn':Inst(B+'F Horn/sus/*.wav','_v1_','_v3_'),'tbn':Inst(B+'Tenor Trombone/sus/*.wav','_v1_','_v3_'),'tuba':Inst(B+'Tuba/sus/*.wav','_v1_','_v3_'),
       'piano':Inst(C+'Chordophones/Zithers/Grand Piano, Steinway B/Sus/*.wav','_vl2_','_vl3_')}
    for k,i in I.items(): print(k,len(i.z),i.tune())
    return I
if __name__=='__main__': orchestra()
