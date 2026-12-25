# Ocho cabezas inventadas de rasgos mediterráneos sobre la base MHR, en la postura y con los huesos del juego.
from comun import *
import json
d=np.load(S+'mhr/l0.npz'); N=[str(n) for n in d['N']]; V0=d['V']; T0=d['T']; W0=d['W']; F=d['F']; uv=d['uv']; ui=d['ui']
ESC=1.06; OJO=np.array([3.13,162.47,10.60]); RO=1.60; OJ=np.array([.0332,1.6550,.1085]) # ojo en el juego (m)
aJ=lambda X:np.stack([X[...,0]*ESC/100,(X[...,1]-OJO[1])*ESC/100+OJ[1],(X[...,2]-OJO[2])*ESC/100+OJ[2]],-1); OJ[0]=OJO[0]*ESC/100
# formas de cada cara (número de forma de MHR: cuánto) y retoques propios
CARAS=dict(
 a=dict(f={24:-1.7,20:-.7,22:.9,26:-.9,25:-.5},edad=.12,puente=.62,ceja=.95,menton=.85,pomulo=.85,labio=.32,ancho=.30,baja=.86,parp=.17,fina=1.0),           # Odiseo: ceño firme, pómulo alto y mandíbula marcada
 b=dict(f={24:-1.0,20:.4,22:-.2,26:-1.8,25:.5,28:.6},edad=.35,puente=.2,ceja=.7,menton=.6,pomulo=.2,labio=.15,ancho=.5), # Diomedes
 c=dict(f={24:-1.4,20:-.9,21:1.5,22:.6,26:.3},edad=1.0,puente=.7,ceja=.35,menton=.1,pomulo=.7,labio=-.25),            # Epeo y los mayores
 d=dict(f={24:-.7,20:-.9,21:-.9,22:.5,25:-.8},edad=.0,puente=.25,ceja=.2,menton=.25,pomulo=.25,labio=.45),            # Neoptólemo, joven
 e=dict(f={24:-1.3,20:-.3,22:1.4,26:-.8,23:.8},edad=.4,puente=.75,ceja=.5,menton=.2,pomulo=.45,labio=.1),              # soldado de nariz larga
 f=dict(f={24:-.9,20:-.4,22:-.5,26:-.9,23:-.9,27:.6},edad=.25,puente=.1,ceja=.45,menton=.45,pomulo=.3,labio=.25),      # soldado de cara ancha
 g=dict(f={20:-1.0,21:-2.4,22:1.0,26:-1.0,25:-.6},edad=0,puente=.8,ceja=-.5,menton=0,pomulo=.8,labio=1.1,parp=.18,fina=1.3,baja=.25), # Circe
 h=dict(f={20:-1.1,21:-1.1,25:-.9,26:-.9},edad=0,puente=.6,ceja=.2,menton=.4,pomulo=.45,labio=.55,parp=.08,fina=.8,baja=.2))      # Hermes, muchacho
kr=(V0[:,1]>141.5)&(np.abs(V0[:,0])<17.5); T=T0[kr[T0].all(1)]; UI=ui[kr[T0].all(1)]
us,inv=np.unique(T,return_inverse=True); T=inv.reshape(-1,3); Vb=V0[us]; W=W0[us]; Fb=F[:,us]; iz=np.argmin
_kd=cKDTree(Vb); ESPEJO=_kd.query(Vb*[-1,1,1])[1] # vértice simétrico
A=vecinos(T,len(us))
def bulto(P,c,r,k): # empuja en la dirección de la normal con caída suave
    e=(P-np.array(c))/np.array(r); return k*np.exp(-(e**2).sum(-1)*1.6)
def pto(P,c): return np.argmin(np.linalg.norm(P-np.array(c),axis=1))
# puntos de referencia en la base (índices): sirven en todas las caras
REF={k:pto(Vb,c) for k,c in dict(nasion=(0,162.6,13.6),puente=(0,161.2,14.4),punta=(0,158.9,15.6),base=(0,157.3,14.2),labs=(0,156.1,14.2),labi=(0,155.0,14.0),comi=(2.6,155.6,12.6),menton=(0,152.4,13.8),barbilla=(0,150.9,12.6),ceja=(3.2,164.3,12.6),pomulo=(5.4,159.6,10.6),mandi=(5.8,154.2,6.6),oreja=(7.9,160,3.0)).items()}
def forma(k):
    c=CARAS[k]; P=Vb+sum(Fb[i]*q for i,q in c['f'].items()); P=(P+P[ESPEJO]*[-1,1,1])/2
    o=OJO[None]; R={n:P[i] for n,i in REF.items()}; ab=lambda c_:np.array([[abs(c_[0]),c_[1],c_[2]]])
    Pa=P*[1,1,1]; Pa=np.abs(P[:,:1]); Q=np.concatenate([Pa,P[:,1:]],1); Nn=normales(P,T); n0=Nn.copy()
    dz=np.zeros((len(P),3)); 
    def emp(c_,r,k_,dirn=None): w=bulto(Q,[abs(c_[0]),c_[1],c_[2]],r,k_)[:,None]; return w*(n0 if dirn is None else np.stack([np.sign(P[:,0])*dirn[0],np.full(len(P),dirn[1]),np.full(len(P),dirn[2])],1))
    na,pu,pt=R['nasion'],R['puente'],R['punta']
    # nariz griega: el puente baja recto desde la frente
    dz+=emp((0,na[1]+.2,na[2]),(.75,1.2,1.4),.42*c['puente']+.10,(0,0,1)); dz+=emp((0,(na[1]+pu[1])/2,pu[2]),(.62,1.5,1.4),.30*c['puente'],(0,0,1))
    dz+=emp((2.4,R['ceja'][1]+.05,R['ceja'][2]+.4),(2.2,.62,1.5),.26*c['ceja'],(0,-.15,1)) # arco de la ceja
    dz+=emp((R['pomulo'][0],R['pomulo'][1],R['pomulo'][2]),(1.9,1.2,2.0),.32*c['pomulo']); dz+=emp((4.6,156.4,10.0),(1.6,1.8,1.8),-.42*c['pomulo'],None) # pómulo y mejilla hundida
    dz+=emp((1.3,R['menton'][1],R['menton'][2]),(1.5,1.2,1.4),.36*c['menton'],(.25,-.1,1)); dz+=emp((R['mandi'][0],R['mandi'][1],R['mandi'][2]),(1.6,1.8,2.2),.45*(c['menton']+c.get('ancho',0)),(1,-.1,0))
    dz+=emp((0,R['labs'][1],R['labs'][2]),(1.9,.36,1.0),.16*c['labio']+.02,(0,.05,1)); dz+=emp((0,R['labi'][1],R['labi'][2]),(1.6,.42,1.0),.20*c['labio']+.04,(0,-.08,1))
    dz+=emp((2.62,155.55,12.6),(1.0,.55,1.3),.13,(.25,1,0)); dz+=emp((0,155.2,R['labi'][2]),(1.9,.50,1.2),.10,(0,-.10,1)); dz+=emp((0,156.05,R['labs'][2]),(1.7,.30,1.2),.07,(0,.12,1)); dz+=emp((0,pt[1],pt[2]),(1.25,1.0,1.6),-.22*c.get('corta',1),(0,-.18,1))
    if c.get('fina'): dz+=emp((1.45,pt[1]-.35,pt[2]-1.6),(.75,.95,1.7),.20*c['fina'],(-1,.05,0))+emp((.95,pu[1]-.2,pu[2]-.6),(.7,1.7,1.3),.13*c['fina'],(-1,0,0)) # nariz recta y estrecha
    if c.get('baja'): dz+=emp((1.35,R['ceja'][1]-.25,R['ceja'][2]+.6),(1.5,1.25,2.2),.46*c['baja'],(-.10,-1,.22))+emp((3.5,R['ceja'][1],R['ceja'][2]),(1.9,1.0,2.4),.30*c['baja'],(0,-1,.10))+emp((5.0,R['ceja'][1]-.6,R['ceja'][2]-1.2),(1.0,.9,2.0),.16*c['baja'],(.1,.5,.1)) # ceja baja por dentro y alzada por fuera: mirada resuelta
    P=P+dz; P=P+(suaviza(P,A,2,.4)-P)*suave(167,165,P[:,1])[:,None]*0
    e=c['edad'] # mejillas caídas, surcos y bolsas
    if e: Nn=normales(P,T); P=P+Nn*(bulto(Q,(3.0,158.0,12.3),(.5,1.5,1.2),-.10*e)+bulto(Q,(3.9,157.0,11.8),(1.0,1.2,1.2),.12*e)+bulto(Q,(3.0,161.1,12.2),(1.3,.30,1.0),.10*e)+bulto(Q,(4.6,154.0,10.4),(1.3,.9,1.6),.14*e))[:,None]
    return P,R
# cierre de párpados: ángulo que gira cada vértice alrededor del ojo en la expresión de parpadeo
def angulo(X): return np.arctan2(X[...,1]-OJO[1],X[...,2]-OJO[2])
_b=Vb+Fb[57]; _d=angulo(Vb)-angulo(_b); _z=(np.abs(Vb[:,0]-OJO[0])<2.4)&(np.abs(Vb[:,1]-OJO[1])<2.2)&(Vb[:,2]>9.5); PAR=np.where(_z&(_d>0),_d,0); print('parpadeo rad',PAR.max().round(3)); PAR=np.clip(PAR/np.percentile(PAR[PAR>0],98.5),0,1); PAR=np.maximum(PAR,PAR[ESPEJO]); PAR=suaviza(PAR[:,None],A,1)[:,0]; PAR[PAR<.02]=0
MAN=W[:,N.index('c_jaw')]
def bolsas(): # la superficie cerrada que trae la base bajo los párpados: casi una esfera, se ajusta y se marca
    from scipy.optimize import least_squares
    Nb=normales(Vb,T); sal=np.zeros(len(Vb),bool); AA=A.tocsr()
    for sg in (1,-1):
        c=np.array([3.21*sg,162.53,10.53]); R=1.62; X=Vb-c; m=(np.linalg.norm(X,axis=1)<1.66)&(np.abs(X[:,0])<.75)&(np.abs(X[:,1]+.1)<.6)&(Nb[:,2]>.93)&(X[:,2]>1)
        for v in range(14):
            q=least_squares(lambda p:np.linalg.norm(Vb[m]-p[:3],axis=1)-p[3],np.r_[c,R]); c,R=q.x[:3],q.x[3]; X=Vb-c; r=np.linalg.norm(X,axis=1); nr=np.einsum('ij,ij->i',Nb,X)/r; vale=(np.abs(r-R)<.045+.006*v)&(nr>.84)&(np.abs(X[:,1])<1.0)&(np.abs(X[:,0])<1.75); m=((AA@m.astype(float))>0)&vale|(m&vale)
        print('globo de la base',c.round(3),R.round(3),m.sum(),np.abs(q.fun).max().round(3)); sal|=m
    return sal
BOLSA=bolsas(); NB=normales(Vb,T)
for _ in range(3): # el pliegue donde el párpado toca la esfera también se esconde
    for sg in (1,-1): X=Vb-OJO*[sg,1,1]; r=np.linalg.norm(X,axis=1); nr=np.einsum('ij,ij->i',NB,X)/r; BOLSA|=((A@BOLSA.astype(float))>0)&(r<RO+.06)&(X[:,2]>0)&(np.abs(X[:,0])<1.9)&(nr<.9)&(r<2)
BORDE=np.where(((A@BOLSA.astype(float))>0)&~BOLSA)[0]
def ojo_encaja(P,c0): # el globo es una esfera: los párpados se apoyan en ella y lo de detrás se esconde dentro
    P=P.copy(); P0=P.copy()
    for sg in (1,-1):
        c=c0*[sg,1,1]; X=P-c; r=np.linalg.norm(X,axis=1); q=BOLSA&(P[:,0]*sg>0); P[q]=c+X[q]/r[q,None]*(RO-.22)
        nr=np.einsum('ij,ij->i',NB,X)/r; k=~BOLSA&(nr>.62)&(X[:,2]>0)&(r<RO+.045)&(np.abs(X[:,0])<1.9)&(np.abs(X[:,1])<1.2); P[k]=c+X[k]/r[k,None]*(RO+.045)
    return P
# ---- encaje con el cuerpo del juego
def _cuello():
    b=open(S+'taller/cuello.bin','rb').read(); l=int(np.frombuffer(b[:4],'<u4')[0]); h=json.loads(b[4:4+l]); o=4+l; n,t=h['n'],h['t']
    f=lambda k,ty='<f4',m=None:np.frombuffer(b,ty,(m or n)*k,o)
    p=f(3).reshape(-1,3); o+=n*12; nn=f(3).reshape(-1,3); o+=n*12; w=f(27).reshape(-1,27); return h,p.astype(float),nn.astype(float),w.astype(float)
BH,Bp,Bn,Bw=_cuello(); Hh=BH['H']
_ore=(np.abs(Bp[:,0])>.074)&(Bp[:,1]>1.585)&(Bp[:,1]<1.70)&(Bp[:,2]>-.03)&(Bp[:,2]<.062); _ok=~_ore; _bk=cKDTree(Bp[_ok]); _bi=np.where(_ok)[0]
Am=A.tocsr(); _gr=np.asarray(Am.sum(1)).ravel()
def difunde(D,c,n): # reparte D donde la confianza es baja
    D=D*c[:,None]; c=c.copy()
    for _ in range(n): D=.5*D+.5*(Am@D)/_gr[:,None]; c=.5*c+.5*(Am@c)/_gr
    return D/np.maximum(c,1e-9)[:,None]
def encaja(X): # cráneo y cuello van a la superficie del cuerpo del juego; la cara queda como está
    y,z=X[:,1],X[:,2]; dd,i=_bk.query(X); i=_bi[i]; D=Bp[i]-X; Nx=normales(X,T); dn=np.einsum('ij,ij->i',D,Bn[i]); ore=(np.abs(X[:,0])>.075)&(y>1.575)&(y<1.695)&(z>-.045)&(z<.06)
    conf=((np.einsum('ij,ij->i',Nx,Bn[i])>.4)&~ore).astype(float)*np.exp(-(dn/.012)**2)+1e-6; D=difunde(dn[:,None]*Bn[i],conf,110)
    fre=suave(1.672,1.728,y)*suave(-.02,.06,z)+suave(.06,-.02,z)*suave(1.60,1.68,y); det=suave(.075,.005,z)*suave(1.55,1.61,y); cue=suave(.006,-.036,y-(1.523+(.06-z)*.30)); w=1-(1-np.clip(fre,0,1))*(1-det)*(1-cue); w=difunde(w[:,None],np.ones(len(w)),25)[:,0]
    eo=((np.abs(X[:,0])>.071)&(y>1.578)&(y<1.70)&(z>-.045)&(z<.055)).astype(float); d_=D*w[:,None]
    for s_ in (1,-1): e1=eo*(X[:,0]*s_>0); m_=(d_[e1>0]).mean(0); e2=difunde(e1[:,None],np.ones(len(w)),14)[:,:1]; d_=d_*(1-e2)+m_*e2 # la oreja se mueve entera
    X=X+d_; li=suave(1.672,1.70,y)*(1-np.clip(eo*2,0,1)); X=X+(suaviza(X,A,10)-X)*li[:,None]
    # segunda vuelta para que el cuello quede exacto
    dd,i=cKDTree(Bp).query(X); dn=np.einsum('ij,ij->i',Bp[i]-X,Bn[i]); k=suave(1.50,1.47,X[:,1]); return X+dn[:,None]*Bn[i]*k[:,None]
def pesos(X):
    n=len(X); W_=np.zeros((n,27)); _,i=cKDTree(Bp).query(X,k=4); wb=Bw[i].mean(1); wb/=wb.sum(1,keepdims=True); y,z=X[:,1],X[:,2]
    pr=np.zeros((n,27)); pr[:,Hh['mandibula']]=MANs; pr[:,Hh['parpados']]=PARs; pr[:,Hh['cabeza']]=np.clip(1-MANs-PARs,0,1); cue=suave(.012,-.030,y-(1.523+(.06-z)*.30)); wb2=wb.copy(); wb2[:,Hh['parpados']]=0; wb2[:,Hh['mandibula']]*=.0; wb2/=np.maximum(wb2.sum(1,keepdims=True),1e-6)
    W_=pr*(1-cue[:,None])+wb2*cue[:,None]; return W_/W_.sum(1,keepdims=True)
# párpados: el peso 1 en el borde de arriba y el giro justo para que toque el de abajo
_b=Vb+Fb[59]+.35*Fb[57]; _d=(angulo(Vb)-angulo(_b)+np.pi)%(2*np.pi)-np.pi; _z=(np.abs(Vb[:,0]-OJO[0])<2.6)&(Vb[:,1]-OJO[1]<2.2)&(Vb[:,1]-OJO[1]>-.35)&(Vb[:,2]>10.3)&~BOLSA; _d=np.where(_z,np.clip(_d,0,1.2),0)
_bo=BORDE[Vb[BORDE,0]>0]; _an=angulo(Vb[_bo]); _x=Vb[_bo,0]; _s=_bo[Vb[_bo,1]>np.interp(_x,[1.9,4.7],[162.05,162.2])]; _i=_bo[~np.isin(_bo,_s)]
def _perfil(q): o=np.argsort(Vb[q,0]); from scipy.ndimage import gaussian_filter1d as g1; xs=np.linspace(1.9,4.8,30); return xs,g1(np.interp(xs,Vb[q,0][o],angulo(Vb[q])[o]),1.2)
xs,aS=_perfil(_s); _,aI=_perfil(_i); hueco=np.clip(aS-aI,0,1); _mg=np.interp(xs,np.sort(Vb[_s,0]),_d[_s][np.argsort(Vb[_s,0])]); _k=np.clip(hueco/.62/np.maximum(_mg,.12),0,3.2); print('hueco del ojo',hueco.max().round(2),'expresión',_mg.max().round(2))
PARs=_d*np.interp(np.abs(Vb[:,0]),xs,_k); PARs=np.clip(PARs,0,1); _q=np.zeros(len(Vb)); _q[_s]=np.interp(Vb[_s,0],xs,hueco/.62); PARs=np.maximum(PARs,_q); PARs=np.maximum(PARs,PARs[ESPEJO]); PARs=.4*PARs+.6*suaviza(PARs[:,None],A,1)[:,0]; PARs[PARs<.015]=0
MANs=np.clip((MAN+MAN[ESPEJO])/2,0,1); MANs[(Vb[:,2]<9)&(Vb[:,1]<152)]*=.6
def cabeza_final(k):
    P,R=forma(k); b=BOLSA&(Vb[:,0]>0); c0=OJO+(P[b]-Vb[b]).mean(0); P=ojo_encaja(P,c0); c1=aJ(c0); X=aJ(P); X[:,1:]+=OJ[1:]-c1[1:]; ojo=np.array([c1[0],OJ[1],OJ[2]]); X=parpado(X,ojo,CARAS[k].get('parp',.085)); X=encaja(X); pm=dict(ojo=ojo.round(5).tolist(),R=round(RO*ESC/100,5),boca=round(float(X[REF['boca'],1]),5),com=X[REF['comi']].round(5).tolist(),bar=X[REF['barbilla']].round(5).tolist(),nariz=X[REF['punta']].round(5).tolist(),ceja=X_en(X,CEJA_).round(5).tolist(),pest=X_en(X,PEST_[0]).round(5).tolist(),pesp=PEST_[1].round(3).tolist()); return X,pm
REF['boca']=pto(Vb,(0,155.74,14.0))

_fr=np.where((Vb[:,0]>0)&(Vb[:,2]>9.5)&(NB[:,2]>.15)&~BOLSA)[0]; _fk=cKDTree(Vb[_fr][:,:2])
def X_en(X,xy): d_,i=_fk.query(xy,k=5); w=1/(d_+.02)**2; w/=w.sum(1,keepdims=True); return (X[_fr[i]]*w[:,:,None]).sum(1)
def _pol(p,n): p=np.array(p,float); from scipy.interpolate import PchipInterpolator as PI; t=np.linspace(0,1,len(p)); u=np.linspace(0,1,n); return np.stack([PI(t,p[:,j])(u) for j in range(p.shape[1])],1)
CEJA_P=[(.95,163.45),(1.8,163.85),(2.8,164.12),(3.8,164.10),(4.9,163.45)]; CEJA_=_pol(CEJA_P,12)
_o=np.argsort(Vb[_s,0]); _px=np.linspace(2.05,4.72,14); PEST_=(np.stack([_px,np.interp(_px,Vb[_s,0][_o],Vb[_s,1][_o])],1),np.clip(np.interp(_px,Vb[_s,0][_o],PARs[_s][_o]),0,1))

def parpado(X,ojo,a): # mirada tranquila: el párpado de arriba, un poco caído
    X=X.copy(); g=a*PARs; y,z=X[:,1]-ojo[1],X[:,2]-ojo[2]; X[:,1]=ojo[1]+y*np.cos(g)-z*np.sin(g); X[:,2]=ojo[2]+y*np.sin(g)+z*np.cos(g); return X
