# Mesa de mezclas de las voces de Odiseo y Polifemo: del grabado en seco (Qwen3-TTS, 24 kHz) a la voz de cine.
# cine(onda, frecuencia, quién, fuerza) con fuerza de 0 (susurro) a 4 (grito); el resultado va a $VOCES/elenco y lo empaqueta voces.py.
# Los gritos demasiado agudos se bajan antes con baja(onda, k), k = min(1, 285 / tono medio).
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample
from scipy.ndimage import uniform_filter1d, minimum_filter1d
def campana(x,fs,f,db,q=.9):
    A=10**(db/40); w=2*np.pi*f/fs; al=np.sin(w)/2/q; c=np.cos(w); b=np.array([1+al*A,-2*c,1-al*A]); a=np.array([1+al/A,-2*c,1-al/A]); return sosfilt(np.concatenate([b/a[0],a/a[0]])[None],x)
def estante(x,fs,f,db): # refuerza los graves por debajo de f
    y=sosfiltfilt(butter(1,f,'lp',fs=fs,output='sos'),x); return x+(10**(db/20)-1)*y
nivel=lambda x: np.sqrt(np.mean(x[np.abs(x)>.08*np.abs(x).max()]**2))
def recorta(x,fs,hueco=.5): # fuera silencios de los extremos y pausas eternas
    e=uniform_filter1d(np.abs(x),int(fs*.02)); m=e>.012*e.max(); i=np.where(m)[0]; a,b=max(0,i[0]-int(.03*fs)),min(len(x),i[-1]+int(.16*fs)); x=x[a:b].copy(); m=m[a:b]; r=[]; k=0; H=int(hueco*fs); n=int(.02*fs)
    while k<len(x):
        if m[k]: j=k+np.argmin(m[k:]) if not m[k:].all() else len(x); r.append(x[k:j]); k=j; continue
        j=k+np.argmax(m[k:]) if m[k:].any() else len(x); s=x[k:j]
        if len(s)>H and j<len(x): p,q=s[:H//2].copy(),s[-H//2:].copy(); p[-n:]*=np.linspace(1,0,n); q[:n]*=np.linspace(0,1,n); s=np.concatenate([p,q])
        r.append(s); k=j
    return np.concatenate(r)
def baja(x,k): return x if k==1 else resample(x,int(round(len(x)/k))) # tono y timbre a la vez: k<1, garganta más grande
def compresor(x,fs,umbral=-22,razon=2.5):
    x=x/nivel(x)*.1; e=np.sqrt(uniform_filter1d(x**2,int(.03*fs))+1e-9); d=20*np.log10(e); g=np.minimum(0,(umbral-d)*(1-1/razon)); g=uniform_filter1d(g,int(.05*fs)); return x*10**(g/20)
def satura(x,q): r=nivel(x)*2.4; return (1-q)*x+q*r*np.tanh(x/r)*1.2
def sala(x,fs,mez,cola,banda=(180,3600),pre=.011,sem=7):
    n=int(cola*5*fs); e=np.random.default_rng(sem); h=e.normal(size=n)*np.exp(-np.arange(n)/fs/cola); h[:int(pre*fs)]=0; h=sosfilt(butter(1,banda,'bp',fs=fs,output='sos'),h); h/=np.sqrt((h**2).sum()); y=np.concatenate([x,np.zeros(int(cola*2.6*fs))]); y=y+mez*fftconvolve(y,h)[:len(y)]; m=int(cola*2*fs); y[-m:]*=np.linspace(1,0,m)**1.5; return y
NIV={0:-20,1:-19.5,2:-17,3:-14.8,4:-12.6}
def sube(x,fs,db): # al volumen de su intensidad, con limitador
    x=x/nivel(x)*10**(db/20); T=.92; w=int(.004*fs); g=np.minimum(1,T/np.maximum(np.abs(x),1e-9)); g=uniform_filter1d(minimum_filter1d(g,2*w+1),w); return np.clip(x*g,-T,T)
def cine(x,fs,q,fuerza):
    x=np.asarray(x,float); x=recorta(x,fs,.55 if q=='na' else .42); giga=q in('pf','cc'); x=baja(x,{'od':.96,'pf':.80,'cc':.84}.get(q,1)); x=sosfiltfilt(butter(2,38 if giga else 60,'hp',fs=fs,output='sos'),x)
    grito=fuerza>=3
    if q=='od': x=estante(x,fs,160,4.5 if grito else 3); x=campana(x,fs,350,-1.5,1); x=campana(x,fs,2600,1.5 if grito else 2.5)
    elif q=='na': x=estante(x,fs,150,3); x=campana(x,fs,320,-1,1); x=campana(x,fs,3000,2)
    elif giga: x=estante(x,fs,140,6); x=campana(x,fs,260,-2,1); x=campana(x,fs,2200,3,.8)
    else: x=estante(x,fs,170,2); x=campana(x,fs,2800,1.5)
    x=campana(x,fs,7000,-2.5,1.2); x=compresor(x,fs,razon=3 if fuerza<2 else 2.2); x=satura(x,.35 if giga else .3 if grito else .15)
    if giga:
        b=sosfiltfilt(butter(2,170,'lp',fs=fs,output='sos'),x); s=np.sign(b); c=np.cumsum(np.concatenate([[0],(s[1:]>0)&(s[:-1]<=0)]))%2*2-1; x=x+.4*sosfiltfilt(butter(2,[36,105],'bp',fs=fs,output='sos'),b*c); x=sala(x,fs,.42 if q=='cc' else .22,.19,(120,2600),.024,11)
    elif grito: x=sala(x,fs,.10,.10)
    elif q=='od': x=sala(x,fs,.07,.07)
    n=int(.006*fs); x[:n]*=np.linspace(0,1,n); return sube(x,fs,NIV[fuerza])
