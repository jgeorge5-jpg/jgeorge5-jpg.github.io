"""Four original pieces for the app, played by real orchestra samples. Written as phrases, so the app can string them together differently every night."""
import sys; sys.path.insert(0,'/home/claude/audio')
from orch import *; from spec import panel
I=orchestra(); OUT='/home/claude/vigil/audio'; rng=np.random.default_rng(77)
HALL=ir(5.6,55,7000,21); DARK=ir(7.5,45,3600,22,pre=.03,bright=.35); ROOM=ir(3.2,70,7500,23,bright=.5)
PAN={'cello':.28,'celt':.3,'spic':.2,'bass':.45,'vla':.05,'vlat':.1,'vln':-.35,'vlnt':-.38,'horn':-.22,'tbn':.3,'tuba':.38}
GAIN={'cello':.8,'celt':.7,'bass':.8,'vla':.62,'vlat':.55,'vln':.5,'vlnt':.42,'horn':.62,'tbn':.55,'tuba':.7}
SW=[(0,.06),(.5,.78),(.68,.74),(1,.06)]; SOFT=[(0,.05),(.45,.42),(.65,.4),(1,.04)]; RISE=[(0,.05),(.9,1),(1,.9)]; FLAT=[(0,.3),(.5,.38),(1,.3)]
def M(n): return mid(n) if isinstance(n,str) else n
def sec(buf,who,notes,t,dur,dyn=SW,g=1.,att=.9,rel=2.,two=False):
    for n in notes:
        for k,c in enumerate((-5,5) if two or who=='bass' else (0,)):
            add(buf,I[who].play(M(n),dur,dyn,rng,att=att,rel=rel,pan=PAN[who]+(k-.5)*.25*(two or who=='bass'),cents=c),t+rng.uniform(0,.05),g*GAIN[who]*(.7 if (two or who=='bass') else 1))
def key(buf,n,t,vel=.4,ring=7.,pan=None):
    m=M(n); x=I['piano'].raw('soft' if vel<.62 else 'loud',m); k=min(x.shape[1],int(ring*SR)); x=x[:,:k].copy(); f=min(k,int(1.1*SR)); x[:,-f:]*=np.cos(np.linspace(0,np.pi/2,f))**1.5
    x=bp(x,None,min(15000,1400+9000*vel**1.2),1); p=(m-60)/60 if pan is None else pan; add(buf,np.array([x[0]*np.cos((p+1)*np.pi/4),x[1]*np.sin((p+1)*np.pi/4)])*1.3,t+rng.uniform(0,.012),vel)
def one(buf,path,t,g=1.,st=0,lo=None,hi=None,rev=False,fade=None,n=None):
    x=load(path); m=np.abs(x).max(0); x=x[:,np.argmax(m>m.max()*.02):]
    if st: r=2**(st/12); idx=np.arange(int(x.shape[1]/r))*r; x=np.array([map_coordinates(c,[idx],order=1) for c in x])
    if n: x=x[:,:int(n*SR)].copy()
    if rev: x=x[:,::-1].copy()
    if lo or hi: x=bp(x,lo,hi,2)
    x=x/np.abs(x).max()
    if fade: a,b=int(fade[0]*SR),int(fade[1]*SR); x[:,:a]*=np.linspace(0,1,a)**1.5; x[:,-b:]*=np.linspace(1,0,b)**1.5
    add(buf,x,t,g)
def sub(n,f,g,per,ph=0.): t=np.arange(n)/SR; e=.55+.45*np.sin(2*np.pi*t/per+ph); return np.repeat((np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t))[None]*e*g,2,0)
def warm(x): x=np.tanh(x*1.15)/1.15; return x
def out(name,x,lv,hall,wet,dry,keep,loop=None,br='160k'):
    y=conv(x,hall,wet,dry); y=bp(y,28,None,2)
    if loop: N=int(loop*SR); z=y[:,:N].copy(); r=y[:,N:2*N]; z[:,:r.shape[1]]+=r; y=z
    else: y=y[:,:int(keep*SR)]; f=int(2.2*SR); y[:,-f:]*=np.cos(np.linspace(0,np.pi/2,f))**1.6
    y=warm(y*10**((lv-lufs(y))/20)); pk=np.abs(y).max(); 
    if pk>.95: y*=.95/pk
    f=int(.01*SR); y[:,:f]*=np.linspace(0,1,f); p=f'{OUT}/{name}.mp3'; save(p,y,br=br); print(f'{name:12s} {y.shape[1]/SR:5.1f}s peak {db(np.abs(y).max()):5.1f} lufs {lufs(y):6.1f} {os.path.getsize(p)//1024}KB',flush=True); ALL.append((name,y)); return y
Z=lambda s: np.zeros((2,int(s*SR))); ALL=[]
G=V+'VSCO 1 Percussion/varMetal/Gong/'; CY=V+'VSCO 1 Percussion/varMetal/Cymbals/susp/'; BD=C+'Membranophones/Struck Membranophones/Bass Drum 2/'; TI=V+'Percussion/Timpani/'; TB=C+'Idiophones/Struck Idiophones/Tubular Bells 1/'

def vigil():
    L=44; b=Z(L+4); n=b.shape[1]
    for k in range(4): d=[(0,.16),(.5,.34),(1,.16)]; sec(b,'bass',['C2'],k*11,12,d,.8,2,2); sec(b,'cello',['C2','G2'] if k%2==0 else ['C2','C3'],k*11+2,12,d,.55,3,3)
    sec(b,'vlnt',['G5'],3,15,[(0,.05),(.5,.25),(1,.05)],.22,5,5); sec(b,'vlnt',['C6'],24,15,[(0,.05),(.5,.2),(1,.05)],.16,5,5); sec(b,'horn',['G2'],15,11,[(0,.05),(.5,.22),(1,.05)],.5,4,4)
    b[:,:int(L*SR)]+=sub(int(L*SR),hz(24),.05,22)+sub(int(L*SR),hz(36),.03,11,1.); out('vigil-bed',b,-27,HALL,.75,.6,0,loop=L)
    b=Z(15); sec(b,'bass',['C2'],0,11,SW,.9); sec(b,'cello',['C3','G3'],.1,11,SW); sec(b,'vla',['Eb4'],.6,10.4,SW,1.1); sec(b,'vln',['G4','D5'],1.3,9.6,SW,.9); out('vigil-1',b,-21,HALL,.7,.75,17)
    b=Z(15); sec(b,'bass',['Ab1'],0,11.5,SW,.9); sec(b,'cello',['Ab2','Eb3'],.1,11.5,SW); sec(b,'vla',['C4'],.5,11,SW,1.1); sec(b,'vln',['G4','C5'],1,10.4,SW,.8); sec(b,'horn',['Eb4'],4.5,6.5,SOFT,1.1); out('vigil-2',b,-21,HALL,.7,.75,17.5)
    b=Z(15); sec(b,'bass',['F1'],0,11,SW,.9); sec(b,'cello',['F2','C3'],.1,11,SW); sec(b,'vla',['Ab3','Eb4'],.5,10.5,SW); sec(b,'vln',['G4'],2,9,SOFT,1.1); out('vigil-3',b,-21.5,HALL,.7,.75,17)
    b=Z(15); sec(b,'bass',['G1'],0,11.5,SW,.9); sec(b,'cello',['G2','D3'],.1,11.5,SW); sec(b,'vla',['C4'],.5,5.6,SW,1.1); sec(b,'vla',['Bb3'],5.6,6,SOFT,1.2); sec(b,'vln',['F4'],.9,5.2,SW); sec(b,'vln',['D4'],5.7,5.8,SOFT,1.1); out('vigil-4',b,-21.5,HALL,.7,.75,17.5)
    b=Z(18); D=[(0,.25),(.35,.62),(1,.3)]; t=0
    for nt,d in(('Eb4',3.3),('D4',1.7),('C4',3.3),('G3',5.2)): sec(b,'horn',[nt],t,d,D,1.35,.25,.9,two=True); t+=d
    sec(b,'cello',['C3'],0,8.3,SOFT,.9); sec(b,'cello',['Eb3'],8.2,5,SOFT,.9); sec(b,'tbn',['C3','G2'],0,13,SOFT,.6); sec(b,'bass',['C2'],0,13,SOFT,.8); out('vigil-5',b,-21,HALL,.8,.7,19)
    b=Z(18); t=.4
    for nt,d in(('G3',2.5),('C4',2.5),('D4',1.25),('Eb4',1.25),('F4',4.6)): sec(b,'horn',[nt],t,d,D,1.3,.2,.8,two=True); t+=d
    sec(b,'cello',['Ab2','Eb3'],0,7.4,SW,.9); sec(b,'cello',['Bb2','F3'],7.3,5.4,SW,.9); sec(b,'bass',['Ab1'],0,7.4,SW,.8); sec(b,'bass',['Bb1'],7.3,5.4,SW,.8); sec(b,'vla',['C4'],1,6.4,SOFT); sec(b,'vla',['D4'],7.4,5.2,SOFT); out('vigil-6',b,-20.5,HALL,.8,.7,19)
    b=Z(14); 
    for who,ns,g in(('tuba',['C2'],1.),('tbn',['G2','C3','Eb3'],.95),('horn',['G3','C4'],.95),('cello',['C2','C3'],.8),('bass',['C2'],1.)): sec(b,who,ns,0,6.6,RISE,g,2.2,.5)
    one(b,TI+'Rolls/Timpani1_Roll_v3_rr1_Sum.wav',2.2,.5,-5.5,None,1500,fade=(3.6,.5),n=5.9); one(b,BD+'bassdrum_hit_ff.wav',6.62,1.5,-3); one(b,G+'gong_hit_mp.wav',6.62,.5,-7,None,2600); out('vigil-7',b,-19,DARK,.85,.7,15.5)
    b=Z(16); sec(b,'vln',['G5'],0,4.6,SOFT,1.1,1.4,1.4); sec(b,'vln',['Ab5'],4.3,3,SOFT,1.2,.9,1.2); sec(b,'vln',['G5'],7,5.5,SOFT,1.1,1,2.4); sec(b,'vlat',['C5'],.5,11.5,SOFT,.8); sec(b,'vla',['Eb4'],3,9,SOFT,.6); out('vigil-8',b,-25,HALL,1.,.5,18)
    b=Z(16); key(b,'C2',0,.62,12); key(b,'C3',.02,.4,12); key(b,'G5',1.9,.3,9); key(b,'Eb5',3.4,.26,9); key(b,'C6',5.6,.22,8); one(b,G+'gong_hit_p.wav',0,.22,-4,None,1800); out('vigil-9',b,-23.5,HALL,.9,.6,16)

def cavern():
    L=46; b=Z(L+5)
    for k in range(4): sec(b,'bass',['E1'],k*11.5,13,[(0,.14),(.5,.3),(1,.14)],1.,3,3); sec(b,'cello',['E2'] if k%2 else ['B2'],k*11.5+4,10,[(0,.06),(.5,.24),(1,.06)],.5,3,3)
    sec(b,'celt',['E2','F2'],8,13,[(0,.04),(.5,.22),(1,.04)],.34,5,5); sec(b,'vlat',['B3'],28,13,[(0,.04),(.5,.16),(1,.04)],.26,5,5)
    for t,f,s in((2,'bassdrum_rub12.wav',-5),(17,'bassdrum_rub10.wav',-7),(33,'bassdrum_rub12.wav',-8)): one(b,BD+f,t,.5,s,None,420,fade=(2.5,3))
    one(b,G+'gong_roll_medium_f.wav',12,.2,-10,None,900,fade=(4,4)); b[:,:int(L*SR)]+=sub(int(L*SR),hz(28),.09,23)+.03*bp(rng.standard_normal((2,int(L*SR))),50,170,2)*(1+.6*np.sin(2*np.pi*np.arange(int(L*SR))/SR/15.333)); out('cavern-bed',b,-27,DARK,.9,.5,0,loop=L)
    b=Z(14); one(b,G+'gong_roll_medium_f.wav',0,1,-5,None,3000,fade=(5,4),n=12); out('cavern-1',b,-23.5,DARK,.9,.6,17)
    b=Z(15); key(b,'E1',0,.7,13); key(b,'B1',.03,.5,13); key(b,'F2',.06,.34,11); key(b,'E4',3.2,.16,8); out('cavern-2',b,-22.5,DARK,1.,.6,17)
    b=Z(12); one(b,BD+'bassdrum_hit_ff.wav',0,1.4,-5); one(b,TI+'Timpani1_Hit_v3_rr1_Sum.wav',.01,.7,-6,None,1200); key(b,'E1',0,.9,9); one(b,G+'gong_hit_f.wav',.02,.35,-12,None,1500); out('cavern-3',b,-20,DARK,1.1,.7,15)
    b=Z(14); sec(b,'celt',['E3','F3'],0,9.5,SW,1.1,2.5,2.5); sec(b,'vlat',['B3','C4'],1.5,8,SW,.9,2.5,2.5); sec(b,'bass',['E1'],0,10,SW,.9); out('cavern-4',b,-23,DARK,.9,.6,16)
    b=Z(15); one(b,CY+'susp_hit_softmall_roll2_cresc.wav',0,.8,-7,None,4200,fade=(4,.6)); one(b,BD+'bassdrum_hit_mf1.wav',9.9*2**(7/12)*.66,1.,-6); out('cavern-5',b,-23.5,DARK,.9,.6,16)
    b=Z(13); one(b,G+'gong_scrape_1.wav',0,.7,-14,None,1900,fade=(1.5,4)); one(b,G+'gong_scrape_2.wav',3.5,.6,-17,None,1500,fade=(1.5,4)); out('cavern-6',b,-25,DARK,1.,.5,16)
    b=Z(15); one(b,TB+'chimes_E3_pp_rr1.wav',0,.9,-12,None,2400); sec(b,'cello',['E2','B2'],.4,11,SOFT,.8,2.5,3); out('cavern-7',b,-23.5,DARK,1.,.6,17)
    b=Z(14); sec(b,'horn',['F3'],0,4.6,SOFT,1.3,1.2,1.2,two=True); sec(b,'horn',['E3'],4.3,6.4,SOFT,1.3,.8,3,two=True); sec(b,'bass',['E1'],0,11,SOFT,1.); sec(b,'tbn',['B2'],4.5,6,SOFT,.6); out('cavern-8',b,-23,DARK,1.2,.35,17)

def pursuit():
    q=60/96/4; BAR=16*q; BL=8*BAR; prog=['E','E','C','D','E','E','A','B']
    R={'E':('E2',['E2','G2','B2','F#2']),'C':('C2',['C2','E2','G2','D2']),'D':('D2',['D2','F#2','A2','E2']),'A':('A1',['A2','C3','E3','B2']),'B':('B1',['B2','D3','F#3','C3'])}
    def spic(b,m,t,v,pan=.2): x=I['spic'].raw('loud' if v>.55 else 'soft',m,i=int(rng.integers(0,2)),cents=rng.uniform(-4,4)); x=x[:,:int(1.1*SR)].copy(); f=int(.5*SR); x[:,-f:]*=np.linspace(1,0,f)**2; add(b,np.array([x[0]*np.cos((pan+1)*np.pi/4),x[1]*np.sin((pan+1)*np.pi/4)])*1.3,t+rng.uniform(0,.006),v)
    P1=[0,None,0,0, 1,None,0,None, 2,None,0,0, 3,1,0,None]; P2=[0,0,None,2, 0,None,1,0, None,0,3,None, 0,2,1,3]
    def ost(pat,oc,name,lv,acc=(0,4,8,12)):
        b=Z(BL+1.5)
        for k,c in enumerate(prog):
            for s,d in enumerate(pat):
                if d is None: continue
                v=(.62 if s in acc else .4)*rng.uniform(.9,1.08)*(1+.06*(k%4)); spic(b,M(R[c][1][d])+oc,k*BAR+s*q,v,.28 if oc==0 else -.15)
        return out(name,b,lv,ROOM,.34,.9,BL+3,br='144k')
    ost(P1,0,'pursuit-a1',-23.5); ost(P2,0,'pursuit-a2',-23.5,(0,3,6,10,12)); ost(P2,12,'pursuit-b1',-26,(0,3,6,10,12)); ost([0,None,None,0,None,None,2,None,0,None,None,1,None,None,3,None],12,'pursuit-b2',-26,(0,6,11))
    def low(name,hits,roll,lv):
        b=Z(BL+3)
        for k in range(8):
            for s,g in hits: one(b,BD+('bassdrum_hit_f.wav' if g>.8 else 'bassdrum_hit_mf2.wav'),k*BAR+s*q,g,-2,None,2600,n=2.4,fade=(.001,1.4))
            root=M(R[prog[k]][0]); sec(b,'bass',[root],k*BAR,BAR*.92,[(0,.55),(.3,.35),(1,.25)],.7,.05,.25)
        if roll: one(b,TI+'Rolls/Timpani1_Roll_v3_rr1_Sum.wav',6*BAR,.8,4.6,None,2200,n=2*BAR,fade=(2*BAR*.95,.12))
        return out(name,b,lv,ROOM,.45,.85,BL+3.5,br='144k')
    low('pursuit-c1',[(0,1.),(6,.6),(8,.75)],False,-22.5); low('pursuit-c2',[(0,1.),(3,.55),(6,.7),(10,.8),(14,.5)],True,-21.5)
    b=Z(BL+3)
    for k,(ns,r) in enumerate((('E3','B3'),('C3','G3'),('E3','B3'),('A2','E3'))) if False else enumerate([(('E3','B3'),'E2'),(('C3','G3'),'C2'),(('E3','B3'),'E2'),(('A2','E3'),'A1')]): sec(b,'tbn',list(ns),k*2*BAR,2*BAR*.92,[(0,.1),(.75,.8),(1,.3)],.9,.8,.6); sec(b,'horn',[M(ns[1])+5 if k%2 else M(ns[1])],k*2*BAR,2*BAR*.92,[(0,.1),(.8,.8),(1,.3)],.9,1,.6); sec(b,'tuba',[r],k*2*BAR,2*BAR*.9,[(0,.15),(.75,.7),(1,.2)],.8,.6,.5)
    out('pursuit-d1',b,-21.5,HALL,.6,.8,BL+4.5,br='144k')
    b=Z(BL+3); t=0
    for nt,d in(('B4',3),('G4',1),('A4',2),('B4',2),('E5',3),('D5',1),('C5',2),('B4',2)): sec(b,'vln',[nt],t*BAR/2,d*BAR/2,[(0,.35),(.5,.72),(1,.4)],1.1,.18,.5,two=True); sec(b,'vla',[M(nt)-12],t*BAR/2,d*BAR/2,[(0,.35),(.5,.66),(1,.4)],1.,.18,.5); t+=d
    out('pursuit-d2',b,-22.5,HALL,.7,.75,BL+4.5,br='144k')
    b=Z(BL+3)
    for k,ns in enumerate((('E4','G4'),('E4','G4'),('E4','A4'),('D#4','F#4'))): sec(b,'vlat',[ns[0]],k*2*BAR,2*BAR,[(0,.15),(.8,.7),(1,.3)],1.1,.8,.6); sec(b,'vlnt',[M(ns[1])+12],k*2*BAR,2*BAR,[(0,.15),(.8,.6),(1,.3)],.9,.8,.6)
    out('pursuit-d3',b,-25,HALL,.6,.7,BL+4.5,br='144k')
    print('block',BL)

def manor():
    u=60/58.; 
    def ph(name,ch,mel,st,lv=-22.5):
        b=Z(17.5); 
        for k,(lh,pad) in enumerate(ch):
            t=k*8*u+.05; 
            for j,(n,dt) in enumerate(zip(lh,(0,1,2,3.5,5))): key(b,n,t+dt*u*rng.uniform(.97,1.03),(.44 if j==0 else .27)*rng.uniform(.92,1.08),7.4*u-dt*u+1.2)
            if st: sec(b,'vla',[pad[0]],t,7.6*u,SOFT,.55,2,1.6); sec(b,'cello',[pad[1]],t,7.6*u,SOFT,.6,2,1.6); sec(b,'bass',[pad[2]],t,7.6*u,SOFT,.5,2,1.6)
        for n,bt,v in mel: key(b,n,bt*u+rng.uniform(0,.03),v,4.6)
        out(name,b,lv,HALL,.62,.85,20)
    F=(['F2','C3','Ab3','G3','C3'],('Ab3','C3','F2')); DB=(['Db2','Ab2','F3','Eb3','Ab2'],('F3','Ab2','Db2')); AB=(['Ab2','Eb3','C4','Bb3','Eb3'],('C4','Eb3','Ab1')); EB=(['Eb2','Bb2','G3','F3','Bb2'],('G3','Bb2','Eb2')); BB=(['Bb1','F2','Db3','C3','F2'],('Db4','F3','Bb1')); C_=(['C2','G2','F3','E3','G2'],('G3','C3','C2')); FC=(['C2','Ab2','F3','C3','Ab2'],('Ab3','F3','C2'))
    ph('manor-1',(F,DB),[('C5',1,.42),('Ab4',3,.34),('G4',4.5,.36),('F4',8.5,.38),('Ab4',10.5,.33),('C5',12,.4)],True)
    ph('manor-2',(AB,EB),[('Eb5',1,.42),('C5',2.5,.34),('Bb4',4,.36),('G4',8.5,.36),('Bb4',10,.33),('F4',12,.34)],True)
    ph('manor-3',(BB,FC),[('Db5',.5,.42),('C5',2,.36),('Bb4',3,.34),('Ab4',5,.36),('G4',8.5,.33),('Ab4',11,.34)],True)
    ph('manor-4',(DB,C_),[('F5',1,.44),('Eb5',3,.36),('Db5',4.5,.36),('C5',8,.4),('G4',11,.3)],True)
    ph('manor-5',(F,BB),[('G5',2,.26),('F5',4,.28),('C5',5.5,.28),('Db5',9,.32),('F4',12,.3)],False,-24)
    ph('manor-6',(DB,AB),[('Ab4',.5,.36),('Db5',2,.4),('Eb5',3,.38),('C5',8,.4),('Eb4',11,.3)],True)
    ph('manor-7',(EB,C_),[('Bb4',1,.38),('G4',3,.34),('Eb5',5,.4),('E4',9,.3),('C4',12,.32)],True)
    ph('manor-8',((['F1','F2','C3','Ab3','C4'],('Ab3','C3','F2')),),[('C5',5,.26),('F5',6.5,.2)],False,-25)
if __name__=='__main__':
    which=sys.argv[1:] or ['vigil','cavern','pursuit','manor']
    for w in which: globals()[w]()
    panel(ALL,f'ref/score-{"-".join(which)}.png',cols=4,vmin=-100,vmax=-25)
