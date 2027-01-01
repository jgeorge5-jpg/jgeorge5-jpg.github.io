import sys; sys.path.insert(0,'.')
from common import *; from spec import panel
import os
from scipy.ndimage import uniform_filter1d
OUT='/home/claude/vigil/audio'; S='/home/claude/src/'
def syn(n): return np.fromfile(f'ref/bed_{n}.f32',np.float32).reshape(-1,2).T.astype(float)
def rec(p,ss,t): return load(S+p,ss=ss,t=t)
def n0(x): return x*10**((-27-lufs(x))/20)
def even(x,win=2.5,lim=3.5):
    """hold a field recording at one level so a loop never swells"""
    e=np.sqrt(uniform_filter1d((x**2).mean(0),int(win*SR))+1e-12); g=np.clip(np.median(e)/e,10**(-lim/20),10**(lim/20)); return x*g
def tame(x,k=9):
    """soften single huge drops that would poke out of a loop"""
    r=rms(x)*k; return np.where(np.abs(x)>r,np.sign(x)*(r+np.tanh((np.abs(x)-r)/r)*r*.5),x)
def mix(*a):
    n=min(x.shape[1] for _,x in a); return sum(10**(g/20)*n0(x[:,:n]) for g,x in a)
H='graphoflife_meditation-sounds/sounds/rain-heavy.mp3'; F='graphoflife_meditation-sounds/sounds/rain-forest.mp3'; T='graphoflife_meditation-sounds/sounds/rain-tent.mp3'; D='Muges_ambientsounds/heavy-rain.ogg'; AM='graphoflife_meditation-sounds/sounds/storm-downpour.mp3'; CE='graphoflife_meditation-sounds/sounds/cave-echo.mp3'
heavy=even(rec(H,30,46)); dw=even(rec(D,2,46)); forest=even(rec(F,20,46)); tent=tame(even(rec(T,40,46))); ama=even(bp(rec(AM,80,46),160,None)); cave=rec(CE,10,46)
from scipy.signal import iirnotch,filtfilt
for c in range(2):
    for f0 in (7558,): b,a=iirnotch(f0,18,SR); ama[c]=filtfilt(b,a,ama[c])
heavy=air(heavy); ama=air(ama,slope_db=-8)
def room(x,secs=2.6,dark=2600,seed=3):
    r=np.random.default_rng(seed); n=int(secs*SR); t=np.arange(n)/SR; out=[]
    for c in range(2):
        h=r.standard_normal(n)*np.exp(-t*6.9/secs); h=bp(h,120,dark,2); h[:int(.01*SR)]*=np.linspace(0,1,int(.01*SR)); N=x.shape[1]; L=N+n; y=np.fft.irfft(np.fft.rfft(x[c],L)*np.fft.rfft(h,L),L); y[:n]+=y[N:N+n]; out.append(y[:N])
    return np.array(out)
B={
 'downpour': mix((0,dw),(-2,heavy),(-5,ama)),
 'street':   mix((-3,syn('street')),(0,heavy),(-9,dw)),
 'glass':    mix((0,syn('glass')),(-7,bp(heavy,None,900,2)),(-19,syn('drizzle'))),
 'steel':    mix((0,syn('steel')),(-9,bp(dw,None,2600,2)),(-15,heavy)),
 'cape':     mix((0,tent),(-3,syn('cape')),(-9,bp(heavy,None,1400,2))),
 'leaves':   mix((0,forest),(-5,syn('leaves')),(-12,dw)),
 'stone':    mix((0,syn('stone')),(-5,dw),(-10,heavy)),
 'drizzle':  mix((0,tame(syn('drizzle'),12)),(-1,tame(syn('drizzle2'),12)),(-9,bp(heavy,500,None,2))),
 'cavemouth':mix((0,room(bp(heavy,None,1500,2))),(-4,even(cave)),(-10,bp(heavy,None,700,2))),
}
items=[]; tot=0
for n,x in B.items():
    x=bp(x,70 if n!='cavemouth' else 45,None,2)
    x=x*10**((-25-lufs(x))/20); pk=np.abs(x).max()
    if pk>.97: x=tame(x,.97/rms(x)*.6); x=np.clip(x,-.98,.98)
    f=int(.02*SR); x[:,:f]*=np.linspace(0,1,f); x[:,-f:]*=np.linspace(1,0,f)
    p=f'{OUT}/rain-{n}.mp3'; save(p,x,br='192k'); tot+=os.path.getsize(p)
    print(f'{n:10s} {x.shape[1]/SR:5.1f}s peak {db(np.abs(x).max()):5.1f} lufs {lufs(x):5.1f}',[float(v) for v in ltas(x)]); items.append((n,x[:,:int(4*SR)]))
print('KB',tot//1024); panel(items,'ref/rainfinal.png',cols=3)
