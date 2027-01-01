import sys; sys.path.insert(0,'.')
from common import *; from spec import panel
import os
from scipy.ndimage import uniform_filter1d
OUT='/home/claude/vigil/audio'; G='/home/claude/src/graphoflife_meditation-sounds/sounds/'
R=np.random.default_rng(1939); items=[]; tot=[0]
def put(name,x,kind='loop',br='160k',level=-25):
    x=np.atleast_2d(x)
    if kind=='loop':
        x=x*10**((level-lufs(x))/20); f=int(.02*SR)
    else: x=x/np.abs(x).max()*.9; f=int(.004*SR)
    x=np.clip(x,-.985,.985); x[:,:f]*=np.linspace(0,1,f); x[:,-f:]*=np.linspace(1,0,f); p=f'{OUT}/{name}.mp3'; save(p,x,br=br); tot[0]+=os.path.getsize(p)
    print(f'{name:14s} {x.shape[1]/SR:5.1f}s {os.path.getsize(p)//1024:5d}KB peak {db(np.abs(x).max()):5.1f} lufs {lufs(x):6.1f}'); items.append((name,x))
def ir(secs,lo,hi,seed,pre=.012,tilt=True):
    r=np.random.default_rng(seed); n=int(secs*SR); t=np.arange(n)/SR; out=[]
    for c in range(2):
        w=r.standard_normal(n); a=bp(w,lo,min(hi,700),2)*np.exp(-t*6.9/secs); b=bp(w,700,hi,2)*np.exp(-t*6.9/(secs*.55)) if hi>900 else 0
        h=a+b; k=int(pre*SR); h[:k]*=np.linspace(0,1,k)**2; out.append(h/np.sqrt((h**2).sum()))
    return np.array(out)
def conv(x,h,wet,dry=1.,tail=True):
    x=np.atleast_2d(x); x=np.repeat(x,2,0) if x.shape[0]==1 else x; N=x.shape[1]; L=N+h.shape[1]; y=np.array([np.fft.irfft(np.fft.rfft(x[c],L)*np.fft.rfft(h[c],L),L) for c in range(2)])
    d=np.zeros((2,L)); d[:,:N]=x; y=d*dry+y*wet; return y if tail else y[:,:N]
CAVE=ir(4.2,90,5200,7); HALL=ir(5.5,60,3200,9); STREET=ir(3.4,80,2200,11,pre=.05)
def even(x,win=3,lim=5):
    e=np.sqrt(uniform_filter1d((x**2).mean(0),int(win*SR))+1e-12); g=np.clip(np.median(e)/e,10**(-lim/20),10**(lim/20)); return x*g

# --- wind: two real recordings, a howl over moving air
w1=even(load(G+'wind-howling.mp3',ss=4,t=70),6,3); w2=even(load(G+'wind-trees.mp3',ss=6,t=70),6,3); n=min(w1.shape[1],w2.shape[1])
put('wind',w1[:,:n]/rms(w1)+.35*bp(w2[:,:n],60,2600,2)/rms(w2),br='128k')
# --- cave: real drips, kept sparse, in a bigger room than they were recorded in
c1=load(G+'cave-natural.mp3',ss=8,t=64); c2=load(G+'cave-echo.mp3',ss=3,t=64); n=min(c1.shape[1],c2.shape[1])
put('cave',conv(bp(c1[:,:n]/rms(c1)+.6*c2[:,:n]/rms(c2),90,None,2),CAVE,.5,.8,False),br='128k',level=-29)
wf=even(load(G+'waterfall.mp3',ss=5,t=52),3,3); put('falls',conv(bp(wf,55,6500,2),CAVE,.55,.6,False),br='128k')

# --- the city far below: tyres on wet streets, a low hum, no voices
n=int(56*SR); t=np.arange(n)/SR
def noise(k): return R.standard_normal((2,k))
base=bp(noise(n),38,210,2)*1.5+bp(noise(n),180,620,2)*.5; lfo=1+.25*np.interp(t,np.linspace(0,56,15),np.r_[R.uniform(-1,1,14),0]); city=base*lfo
for i in range(26):
    a=R.uniform(0,56); d=R.uniform(3.5,8); k=int(d*SR); e=np.exp(-((np.arange(k)/SR-d/2)/(d/5.2))**2); hiss=bp(R.standard_normal(k),500,R.uniform(1700,3600),2)*.55+bp(R.standard_normal(k),90,420,2)*.8
    p=np.linspace(-1,1,k)*R.choice([-1,1])*.85; g=R.uniform(.1,.42); i0=int(a*SR); idx=(i0+np.arange(k))%n
    city[0,idx]+=hiss*e*np.cos((p+1)*np.pi/4)*g; city[1,idx]+=hiss*e*np.sin((p+1)*np.pi/4)*g
for f0,g in((60,.018),(120,.012),(178.5,.005)): city+=np.sin(2*np.pi*f0*t+R.uniform(0,6))*g
put('city',conv(city,STREET,.45,.7,False),br='128k')

# --- sirens, blocks away and around a corner
def siren(kind,d,seed):
    r=np.random.default_rng(seed); n=int(d*SR); t=np.arange(n)/SR
    if kind=='wail': T=r.uniform(4.2,5.2); u=(t/T)%1; s=np.where(u<.42,(1-np.cos(np.pi*u/.42))/2,(1+np.cos(np.pi*(u-.42)/.58))/2); f=560+820*s**1.15
    elif kind=='old': T=7.4; u=(t/T)%1; s=np.where(u<.5,(1-np.cos(np.pi*u/.5))/2,(1+np.cos(np.pi*(u-.5)/.5))/2); f=300+470*s**.9
    dop=1+.018*np.tanh((d*.5-t)/(d*.22)); ph=2*np.pi*np.cumsum(f*dop)/SR; x=np.sin(ph)+.42*np.sin(2*ph+.4)+.3*np.sin(3*ph)+.12*np.sin(5*ph)
    x=np.tanh(x*1.2); e=np.exp(-((t-d*.5)/(d*.24))**2)*(1+.25*np.sin(2*np.pi*t*.37+1)); x=bp(x*e,260,1250,2); p=np.interp(t,[0,d],r.choice([[-.7,.5],[.7,-.4]]))
    y=np.array([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)]); return conv(y,STREET,1.5,.35)
put('siren-1',siren('wail',17,3),'shot','96k'); put('siren-2',siren('wail',13,8),'shot','96k'); put('siren-3',siren('old',15,5),'shot','96k')

# --- a cathedral bell, built from the partials of a real one (hum, prime, tierce, quint, nominal)
def bell(f,d=13,seed=1):
    r=np.random.default_rng(seed); n=int(d*SR); t=np.arange(n)/SR; x=np.zeros((2,n))
    for q,a,T in((.5,.62,11),(1,.8,7.5),(1.183,.72,6),(1.506,.34,4.2),(2,1,4.6),(2.514,.38,2.4),(2.662,.3,2.1),(3.011,.42,1.9),(4.166,.3,1.2),(5.43,.2,.8),(6.79,.14,.5),(8.21,.09,.34)):
        for c in range(2): b=1+r.uniform(-.0007,.0007); x[c]+=a*np.sin(2*np.pi*f*q*b*t+r.uniform(0,6))*np.exp(-t*3.2/T)
    k=int(.05*SR); hit=bp(r.standard_normal(k),900,5000,2)*np.exp(-np.arange(k)/SR/.006); x[:,:k]+=hit*.9; x*=np.minimum(1,t/.0015); return x
b=conv(bp(bell(98),45,2300,2),HALL,1.3,.5); put('bell',b[:,:int(15*SR)]*np.interp(np.arange(int(15*SR))/SR,[0,11,15],[1,1,0]),'shot','128k')

# --- bats
def chirp(r,big=0.):
    d=r.uniform(.014,.05)*(1+big*.6); n=int(d*SR); t=np.arange(n)/SR; u=t/d; hi=r.uniform(5200,10800)*(1-big*.35); lo=hi*r.uniform(.42,.68)
    s=r.choice(['down','vee','arch'],p=[.62,.2,.18]); f=lo+(hi-lo)*(np.exp(-3.2*u) if s=='down' else np.abs(1-2*u)**.8 if s=='vee' else np.sin(np.pi*u)**.7); f*=1+.02*np.sin(2*np.pi*r.uniform(90,240)*t)
    ph=2*np.pi*np.cumsum(f)/SR; x=np.sin(ph)+.3*np.sin(2*ph)*(f*2<19000)+.35*np.sin(.5*ph+1)*big; x*=1+.45*np.sin(2*np.pi*r.uniform(140,420)*t); x+=bp(r.standard_normal(n+64),5000,14000,2)[:n]*.22
    return x*np.minimum(1,t/.0018)*np.minimum(1,(d-t)/.006)*np.exp(-1.4*u)
def chatter(r,n,big=0.):
    x=np.zeros(n); i=int(r.uniform(0,.12)*SR); g=r.uniform(.5,1); m=r.integers(3,10); gap=r.uniform(.036,.085)
    for k in range(m):
        c=chirp(r,big); 
        if i+len(c)>=n: break
        x[i:i+len(c)]+=c*g*np.sin(np.pi*(k+1)/(m+1))**.6; i+=int(gap*r.uniform(.75,1.3)*SR)
    return x
def flap(r,n,rate,big=0.):
    x=np.zeros(n); i=int(r.uniform(0,1/rate)*SR); low=420*(1-big*.5)
    while i<n-int(.14*SR):
        d=int(r.uniform(.036,.052)*(1+big*.8)*SR); e=np.sin(np.pi*np.linspace(0,1,d))**1.4*np.linspace(.5,1,d); a=bp(r.standard_normal(d+200),90,low*r.uniform(1.6,2.4),2)[200:]*e
        x[i:i+d]+=a*1.5; s=int(.011*SR); q=i+int(d*.86); x[q:q+s]+=bp(r.standard_normal(s+200),900,4200,2)[200:]*np.exp(-np.arange(s)/SR/.0028)*.5   # the leathery snap
        u=i+d+int(.012*SR); h=int(d*.7); x[u:u+h]+=bp(r.standard_normal(h+200),160,1100,2)[200:]*np.sin(np.pi*np.linspace(0,1,h))*.4; i+=int(SR/rate*r.uniform(.93,1.08))
    return x
def fly(r,d,near,side,big=0.,t0=.5,voice=True,speed=None):
    n=int(d*SR); t=np.arange(n)/SR; v=speed or r.uniform(6.5,11); px=side*v*(t-d*t0); py=near*(1+.3*np.sin(2*np.pi*t*.6+r.uniform(0,6))); R_=np.hypot(px,py); g=near/R_
    src=flap(r,n,r.uniform(9.5,13.5)*(1-big*.35),big)
    if voice:
        for _ in range(r.integers(2,5)): a=int(r.uniform(.2,.72)*n); k=min(n-a,int(.9*SR)); src[a:a+k]+=chatter(r,k,big)*1.5
    tt=np.clip(t-R_/343+near/343,0,t[-1]); x=np.interp(tt,t,src)*g**1.15; lp=bp(x,None,1500,1); m=np.clip(g**.7,0,1); x=x*m+lp*(1-m); p=np.clip(px/np.maximum(R_,.1),-1,1)*.95; return np.array([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)])
for i,(d,near,s,big) in enumerate([(2.6,.9,1,0),(2.9,1.3,-1,0),(3.2,1.1,1,.7),(2.4,.8,-1,.3),(3.4,1.6,1,1.)],1): put(f'bat-{i}',conv(fly(np.random.default_rng(40+i),d,near,s,big),STREET,.18,1)[:,:int((d+1.1)*SR)],'shot','112k')
def swarm(d,count,seed,cave):
    r=np.random.default_rng(seed); n=int(d*SR); x=np.zeros((2,n)); t=np.arange(n)/SR; env=np.sin(np.pi*np.clip(t/d,0,1))**1.2
    for k in range(count):
        L=r.uniform(1.6,3.2); c=np.clip(r.normal(d*.47,d*.17),L/2,d-L/2); f=fly(r,L,r.uniform(1.1,6),r.choice([-1,1]),r.choice([0,0,.3,.6]),voice=r.random()<.8,speed=r.uniform(6,14))*r.uniform(.4,1); a=int((c-L/2)*SR); m=min(n-a,f.shape[1]); x[:,a:a+m]+=f[:,:m]
    rush=np.array([bp(r.standard_normal(n),240,2600,2) for _ in range(2)])*env**2*(1+.5*np.sin(2*np.pi*11*t+2*np.sin(2*np.pi*.7*t))); x=x/np.abs(x).max()+rush*.16/np.abs(rush).max()*1.6
    return conv(x,CAVE if cave else STREET,.5 if cave else .25,1)
put('bats-1',swarm(8.5,70,71,False)[:,:int(10.5*SR)],'shot','128k'); put('bats-2',swarm(11,110,72,True)[:,:int(13.5*SR)],'shot','128k')
n=int(44*SR); roost=np.zeros((2,n)); r=np.random.default_rng(99)
for k in range(150):
    c=chatter(r,int(1.1*SR),r.choice([0,0,.4])); a=int(r.uniform(0,44)*SR); p=r.uniform(-1,1); g=r.uniform(.08,1)**1.7; idx=(a+np.arange(len(c)))%n; roost[0,idx]+=c*np.cos((p+1)*np.pi/4)*g; roost[1,idx]+=c*np.sin((p+1)*np.pi/4)*g
for k in range(34):
    L=r.uniform(.5,1.3); c=flap(r,int(L*SR),r.uniform(9,13))*np.sin(np.pi*np.linspace(0,1,int(L*SR))); a=int(r.uniform(0,44)*SR); p=r.uniform(-1,1); g=r.uniform(.1,.5); idx=(a+np.arange(len(c)))%n; roost[0,idx]+=c*np.cos((p+1)*np.pi/4)*g; roost[1,idx]+=c*np.sin((p+1)*np.pi/4)*g
put('roost',conv(bp(roost,None,11500,2),CAVE,.9,.5,False),'loop','128k',level=-31)
print('KB',tot[0]//1024); panel(items,'ref/world.png',cols=4,vmin=-105)
