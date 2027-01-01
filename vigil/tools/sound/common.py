import numpy as np, subprocess, sys
SR=44100
def load(path,sr=SR,ch=2,ss=None,t=None):
    cmd=['ffmpeg','-v','error']
    if ss is not None: cmd+=['-ss',str(ss)]
    if t is not None: cmd+=['-t',str(t)]
    cmd+=['-i',path,'-f','f32le','-ac',str(ch),'-ar',str(sr),'-']
    b=subprocess.run(cmd,capture_output=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,ch).T.astype(np.float64)
def save(path,x,sr=SR,br='192k'):
    x=np.asarray(x); 
    if x.ndim==1: x=x[None]
    b=x.T.astype(np.float32).tobytes()
    cmd=['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac',str(x.shape[0]),'-i','-']
    if path.endswith('.mp3'): cmd+=['-c:a','libmp3lame','-b:a',br,'-compression_level','0']
    elif path.endswith('.wav'): cmd+=['-c:a','pcm_s24le']
    cmd+=[path]; p=subprocess.run(cmd,input=b,capture_output=True)
    if p.returncode: print(p.stderr.decode()[-400:])
def db(x): return 20*np.log10(np.maximum(np.abs(x),1e-12))
def rms(x): return np.sqrt(np.mean(np.asarray(x)**2))
from scipy.signal import lfilter,butter,sosfilt,sosfiltfilt,welch
def lufs(x):
    """ITU-R BS.1770 integrated loudness, no gating (fine for steady beds)"""
    b1=[1.53512485958697,-2.69169618940638,1.19839281085285]; a1=[1,-1.69065929318241,0.73248077421585]   # 48k coefficients, close enough at 44.1k
    b2=[1,-2,1]; a2=[1,-1.99004745483398,0.99007225036621]
    return -0.691+10*np.log10(sum(np.mean(lfilter(b2,a2,lfilter(b1,a1,c))**2) for c in np.atleast_2d(x))+1e-20)
def bp(x,lo,hi,o=4):
    if lo and hi: s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo: s=butter(o,lo,'high',fs=SR,output='sos')
    else: s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x)
BANDS=[(40,80),(80,160),(160,315),(315,630),(630,1250),(1250,2500),(2500,5000),(5000,10000),(10000,16000),(16000,20000)]
def ltas(x):
    f,P=welch(np.atleast_2d(x).mean(0),SR,nperseg=8192); v=[10*np.log10(P[(f>=a)&(f<c)].mean()+1e-20) for a,c in BANDS]; return [round(q-max(v),1) for q in v]
def air(x,src=(5200,11000),shift=7600,lo=13200,slope_db=-9):
    """give a lossy recording its top octave back: move the band below up, keep its drops in time"""
    t=np.arange(x.shape[1])/SR; out=x.copy()
    for c in range(x.shape[0]):
        b=bp(x[c],*src); h=bp(b*np.cos(2*np.pi*shift*t)*2,lo,None,6); ref=rms(bp(x[c],9000,12500)); out[c]+=h*ref/max(rms(h),1e-9)*10**(slope_db/20)
    return out
