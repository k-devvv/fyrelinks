# Cuts the game's sounds from CC0 / public-domain recordings. python -I bake.py <folder with src and lib> <output folder>
import sys;R,OUT=sys.argv[1:3];sys.path.append(R+'/lib')
import soundfile as sf,numpy as np,glob
SR=44100;rng=np.random.default_rng(7)
def rs(y,r):return np.interp(np.arange(0,len(y)-1,r),np.arange(len(y)),y).astype(np.float32)
def L(n,s=0,e=None,r=1):
    g=glob.glob(R+'/src/*'+glob.escape(n)+'*');assert len(g)==1,(n,g)
    y,sr=sf.read(g[0],dtype='float32',always_2d=True);y=y.mean(1);y=y[int(s*sr):int(e*sr) if e else None];return rs(y,r*sr/SR)
def filt(y,lo=0,hi=20000):
    n=len(y);f=np.fft.rfftfreq(n*2,1/SR);h=1/np.sqrt(1+(np.maximum(lo,1e-6)/np.maximum(f,1e-3))**6)/np.sqrt(1+(f/hi)**6);return np.fft.irfft(np.fft.rfft(y,n*2)*h)[:n].astype(np.float32)
def fade(y,a=.005,b=.05):
    y=y.copy();i=max(1,int(a*SR));j=max(1,int(b*SR));y[:i]*=np.linspace(0,1,i);y[-j:]*=np.linspace(1,0,j)**1.5;return y
def pk(y,v=.9):return y/np.abs(y).max()*v
def mix(d,*p):
    o=np.zeros(int(d*SR),np.float32)
    for t,g,y in p:
        i=int(t*SR);k=min(len(y),len(o)-i);o[i:i+k]+=y[:k]*g
    return o
def loop(y,x=.6):   # seamless body of length n, plus a wrapped margin so any window of length n loops
    k=int(x*SR);n=len(y)-k;w=np.linspace(0,1,k);b=y[:n].copy();b[:k]=y[:k]*np.sqrt(w)+y[n:]*np.sqrt(1-w);m=int(.15*SR);return np.concatenate([b[-m:],b,b[:m]])
def clean(y,q=.25,over=2.2):  # spectral gate for hissy recordings
    N=1024;H=256;w=np.hanning(N);F=[np.fft.rfft(y[i:i+N]*w) for i in range(0,len(y)-N,H)];M=np.abs(F);fl=np.quantile(M,q,axis=0)
    o=np.zeros(len(y));z=np.zeros(len(y))
    for i,f in enumerate(F):g=np.clip(1-over*fl/(M[i]+1e-9),.03,1);o[i*H:i*H+N]+=np.fft.irfft(f*g)*w;z[i*H:i*H+N]+=w*w
    return (o/np.maximum(z,.1)).astype(np.float32)
def save(n,y,v=.9):sf.write(f'{OUT}/{n}.mp3',pk(y,v),SR,format='MP3',subtype='MPEG_LAYER_III',compression_level=.45);print(f'{n:9s}{len(y)/SR:5.1f}s')
for i in range(5):save(f'step{i}',mix(.3,(0,1,fade(filt(L(f'footstep_concrete_00{i}'),40,5000),.001,.04)),(.012,.16,fade(filt(L('RPG-SFX__stones_04',0,.12),500,7000),.002,.06))))
for i,(n,a,b,r) in enumerate([('Chair_Roll_1',.45,1.05,.82),('Chair_Roll_2',2.75,3.35,.8),('Chair_Roll_2',3.35,3.95,.86),('Chair_Roll_3',.44,.95,.78)]):
    y=pk(filt(L(n,a,b,r),70,6500));save(f'drag{i}',mix(len(y)/SR+.18,(0,1,fade(y,.05,.12)),(len(y)/SR-.09,.55,fade(pk(filt(L('RPG-SFX__item_stone_01',.15,.6,.7),60,2500)),.002,.1))))
hb=L('pd_Heavy_breathing_2',0,60);c=clean(filt(hb,120,5200));
def br(a,b,r):return fade(rs(c[int(a*SR):int(b*SR)],r),.15,.3)
save('breath',br(10.4,13.3,.84));save('winded',mix(4.2,(0,1,pk(br(10.4,13.1,1.45))),(1.95,.8,pk(br(17.2,20,1.45)))))
a3=lambda r:fade(L('A3_-_Sforzando_2',0,2.6,r),.004,.5);c2=lambda r:fade(L('C2_-_Sforzando_1',0,4.5,r),.003,.8)
hit=fade(pk(L('dramatic-hit',0,3.5)),.001,.6)
save('spot',mix(2.6,(0,.55,pk(a3(1))),(.0,.5,pk(a3(1.0595))),(.01,.4,pk(a3(1.4142))),(0,.7,pk(c2(1))),(.05,.5,hit)))
shr=pk(fade(filt(L('Scrape_02',.45,3.2),300,9000),.002,.6))
save('scare',np.tanh(1.7*mix(3.4,(0,.8,hit),(0,.7,shr),(.02,.5,rs(shr,1.12)),(0,.6,pk(a3(2))),(0,.6,pk(a3(2.119))),(0,.5,pk(a3(2.83))),(0,.6,pk(c2(1))),(0,.5,pk(c2(1.0595))),(.45,.35,pk(a3(1.06))))),.97)
cel=L('C2_-_Sustain_1',9.6,12.9);save('dread',loop(pk(cel)+.8*pk(rs(np.concatenate([cel,cel[::-1]]),1.0595)[:len(cel)]),.8))
save('room',loop(pk(L('Air_Vent',5,17))+.7*pk(L('Refridgerator',5,17)),1.2),.6)
save('eerie',loop(L('eerie_ambience',4,24),2.5),.7)
tube=fade(filt(L('Computer_Monitor_1',1,1.6),90,7000),.004,.12)
save('dark',mix(1.2,(0,.9,pk(fade(L('100-CC0-SFX__switch_02'),.001,.05))),(.02,.35,pk(tube)),(.03,.5,fade(pk(L('metal_button_press1',0,None,.6)),.002,.3))))
save('lit',mix(.8,(0,.35,pk(tube)),(0,.5,pk(L('100-CC0-SFX__switch_01'))),(.24,.25,pk(tube)[:int(.08*SR)]),(.36,.3,pk(tube)[:int(.3*SR)])))
save('keys',mix(1.5,*[(t,g,pk(fade(L(f'keys_0{k}'),.002,.08))) for t,g,k in [(0,.7,4),(.2,.9,6),(.55,.6,7),(.85,.35,3)]]))
save('power',mix(2.2,(0,.6,pk(L('wood-metal-SFX__lock_open_01'))),(.45,1,pk(L('metal_slam_01',0,None,.8))),(.47,.5,pk(L('100-CC0-SFX__metal_08',0,None,.7))),(.75,.3,pk(tube)),(1.2,.25,pk(tube)),(1.5,.3,pk(tube))))
p=[(0,.33,pk(filt(L('loop_machine_04',0,4.5),50,2600)))];t=0
while t<4.1:p.append((t,.22+.3*rng.random(),pk(fade(filt(L(f'metal_sheet_0{rng.integers(1,7)}',0,None,.7+.25*rng.random()),80,6500),.004,.1))));t+=.13+.05*rng.random()
for t in (.4,1.7,2.9,3.6):p.append((t,.16,pk(L(f'RPG-SFX__chain_0{rng.integers(1,4)}'))))
save('shutter',loop(mix(4.5,*p),.5))
save('stop',mix(1.4,(0,1,pk(L('metal_slam_01',0,None,.62))),(.02,.7,pk(L('100-CC0-SFX__metal_07',0,None,.7))),(.12,.3,pk(L('metal_sheet_06',0,None,.7)))))
th=lambda r:fade(pk(filt(L('Tapping_2',.33,.62,r),25,170)),.004,.14);save('heart',mix(.6,(0,1,th(1)),(.2,.65,th(1.12))))
save('outside',fade(L('Outside',8,17),.8,3),.8)
