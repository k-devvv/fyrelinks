# Cuts the game's sounds from real recordings (sources in CREDITS.md). python -I bake.py <folder with src and lib> <output folder>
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
bro=lambda a,b:filt(L('bronco.opus',a,b),35,7000)
save('idle',loop(bro(51.2,58.8),1.2));save('drive',loop(bro(9.8,13.4),1.0));save('start',fade(bro(7,9.8),.02,.7))
save('wind',loop(L('eerie_wind'),1.5));save('sea',loop(filt(L('rn_waves'),60,5200),1.6));save('rain',loop(filt(L('slime-sfx_loop_rain'),120,9000),1.0))
roll=[L(f'RPG-SFX__stones_0{k}') for k in (1,2,3)];p=[];t=0
while t<4.4:y=roll[rng.integers(3)];p.append((t,.35+.4*rng.random(),pk(fade(filt(rs(y,.62+.3*rng.random()),90,5200),.01,.15))));t+=.05+.05*rng.random()
save('gravel',loop(mix(4.6,*p),.6))
save('thunder0',fade(filt(L('rn_th1'),25,3000),.01,3));save('thunder1',fade(filt(L('rn_th2',0,13),25,3000),.01,3));save('crack',mix(5,(0,1,pk(L('rn_th3',.35))),(.15,.7,pk(fade(L('rn_th1',0,4.6),.05,2)))))
save('bump0',mix(.7,(0,1,pk(fade(L('100-CC0-SFX__slam_03',0,None,.8),.001,.2))),(.02,.25,pk(L('metal_sheet_02',0,None,.7)))));save('bump1',mix(.7,(0,1,pk(fade(L('100-CC0-SFX__slam_05',0,None,.75),.001,.2))),(.03,.3,pk(L('RPG-SFX__stones_02')))))
save('door',mix(.9,(0,1,pk(L('door-close-1')))));save('splash',L('splash_05'))
save('fall',mix(2.2,(0,.8,pk(L('100-CC0-wood-metal-SFX__wood_squeak_01',0,None,.6))),(.5,.5,pk(fade(L('RPG-SFX__stones_03',0,None,.6),.05,.4))),(1.35,1,pk(fade(L('100-CC0-SFX__slam_05',0,None,.55),.001,.4)))))
save('crate',mix(.8,(0,1,pk(fade(L('100-CC0-SFX__slam_02',0,None,1.1),.001,.15))),(.05,.5,pk(L('wood_squeak_02',0,None,1.2)))))
save('siren',fade(filt(L('siren.ogg',0,16.8),90,5000),.05,2.2),.8)
save('roar',loop(mix(9,(0,1,pk(filt(L('rn_waves',0,None,.55),30,3200))),(0,.6,pk(filt(L('rn_th1',0,None,.7),25,900))),(4.2,.6,pk(filt(L('rn_th2',0,8,.7),25,900)))),1.6))
