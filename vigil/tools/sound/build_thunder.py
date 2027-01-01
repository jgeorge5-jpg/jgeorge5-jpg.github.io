import sys; sys.path.insert(0,'.')
from common import *; from spec import panel
from scipy.signal import stft,istft,butter,sosfiltfilt
import os
OUT='/home/claude/vigil/audio'; os.makedirs(OUT,exist_ok=True)
G='/home/claude/src/graphoflife_meditation-sounds/sounds/'; H='/home/claude/src/Muges_ambientsounds/thunderstorm.ogg'
def gate(x,noise,red=.04,over=1.9):
    """take the rain hiss out from under a strike, leaving the strike"""
    n=2048; hop=512; out=[]
    for c in range(2):
        f,t,N=stft(noise[c],SR,nperseg=n,noverlap=n-hop); prof=np.sqrt(np.mean(np.abs(N)**2,axis=1))[:,None]
        f,t,X=stft(x[c],SR,nperseg=n,noverlap=n-hop); m=np.abs(X)
        # smooth in time and frequency so nothing chirps
        from scipy.ndimage import uniform_filter
        ms=np.sqrt(np.maximum(uniform_filter(m**2,size=(5,5)),0)); g=np.clip(1-(over*prof/np.maximum(ms,1e-9))**2,0,1)
        g=uniform_filter(g,size=(3,5)); g=red+(1-red)*g
        _,y=istft(X*g,SR,nperseg=n,noverlap=n-hop); out.append(y[:x.shape[1]])
    return np.array(out)
def onset(x):
    m=np.abs(x).max(0); w=int(.01*SR); e=np.convolve(m,np.ones(w)/w,'same'); pk=e.max(); i=np.argmax(e>pk*.22); return i
def finish(x,pre=.06,length=20,tail=6):
    i=max(0,onset(x)-int(pre*SR)); x=x[:,i:i+int(length*SR)].copy(); n=x.shape[1]
    f=int(.012*SR); x[:,:f]*=np.linspace(0,1,f)**2; k=min(n,int(tail*SR)); x[:,-k:]*=np.cos(np.linspace(0,np.pi/2,k))**1.5
    x=sosfiltfilt(butter(2,22,'high',fs=SR,output='sos'),x); return x/np.abs(x).max()*.97
h=load(H); items=[]
noise=h[:,int(64*SR):int(80*SR)]
for name,a,b in [('h1',14.2,40.5),('h2',82.2,96.5),('h3',152.8,179.5),('h4',41.2,55),('h5',96.4,117),('h6',1.2,14)]:
    x=gate(h[:,int(a*SR):int(b*SR)],noise); items.append((name,finish(x,length=min(22,b-a-.5))))
for i,L in [(1,12),(2,9),(3,13),(4,11),(5,26),(6,22)]:
    x=load(G+f'thunder-{i}.mp3'); 
    if i==6: x=gate(x,x[:,int(20*SR):int(26*SR)],over=1.3)
    items.append((f'g{i}',finish(x,pre=.12,length=L)))
tot=0
for k,(n,x) in enumerate(items,1):
    p=f'{OUT}/thunder-{n}.mp3'; save(p,x,br='160k'); tot+=os.path.getsize(p); print(n,f'{x.shape[1]/SR:.1f}s rms {db(rms(x)):.1f} centroid', end=' ')
    X=np.abs(np.fft.rfft(x.mean(0)[:int(1.2*SR)]))**2; f=np.fft.rfftfreq(int(1.2*SR),1/SR); print(f'{(X*f).sum()/X.sum():.0f}Hz first 1.2s')
print('total KB',tot//1024)
panel(items,'ref/bank.png',cols=4)
