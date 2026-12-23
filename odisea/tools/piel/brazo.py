# Une mano esculpida y brazo, los pone en la postura del juego y prepara la pieza (izquierda y derecha).
from esculpe_mano import *
import json
BR=[i for i,n in enumerate(N) if n.startswith('l_') and any(k in n for k in('wrist','pinky','ring','middle','index','thumb','lowarm','uparm'))]
todo=W0[:,BR].sum(1); ok=(todo>.35)&(V0[:,0]>.17); u,t=recorta(T0,ok,len(V0)); uv=d['uv']; UI=d['ui'][ok[T0].all(1)]
P0=aP(V0[u]); wf0=np.stack([W0[u][:,IDX[f]].sum(1) for f in range(5)],1); P1,t1,(wf1,W1)=subdivide(P0,t,(wf0,W0[u]))
def subuv(UI,uv): m=len(UI); a,b,c=uv[UI[:,0]],uv[UI[:,1]],uv[UI[:,2]]; ab,bc,ca=(a+b)/2,(b+c)/2,(c+a)/2; return np.concatenate([np.stack([a,ab,ca],1),np.stack([ab,b,bc],1),np.stack([ca,bc,c],1),np.stack([ab,bc,ca],1)])
tu=subuv(UI,uv); z=np.load('mano_esc.npz'); A=vecinos(t1,len(P1)); Ns=suaviza(normales(P1,t1),A,6); Ns/=np.linalg.norm(Ns,axis=1,keepdims=True); man=suave(-42,-14,P1[:,1])*suave(.4,.9,1-np.clip(W1[:,[N.index(n) for n in N if 'uparm' in n]].sum(1),0,1))
h=grande(P1,Ns,wf1)*man
for f in range(5): a,b,ar=zona_una(P1,f); e=(np.abs(a)**3.2+np.where(b<0,np.abs(b)**3,0))**(1/3.1); w=suave(.6,.95,wf1[:,f])*ar*suave(1.35,1.05,b); h+=w*(-.35*suave(1.05,.85,e)+.40*g((e-1.20)*ANCHO_U[f]/2,1.3))
P2=P1+Ns*h[:,None]; P2=P2+(suaviza(P2,A,1,.35)-P2)*man[:,None]
# a la postura de reposo
G,Wp=posa('suelta',deP(P2),W1,None); UNg,_=posa('suelta',deP(z['UN']),z['UW'],None)
# brazo y antebrazo sobre el cuerpo musculado
mp,mn=lee('mhbrazo.p').astype(float),lee('mhbrazo.n').astype(float); kd=cKDTree(mp); tb=(G-REP['muneca'])@DA
def pega(X): 
    Y=X.copy()
    for _ in range(3): dd,i=kd.query(Y,k=6); w=1/(dd+1e-5)**2; w/=w.sum(1,keepdims=True); q=(mp[i]*w[...,None]).sum(1); n=(mn[i]*w[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True); Y=Y-n*((Y-q)*n).sum(1,keepdims=True)
    return Y
Y=pega(G); D=Y-G; wa=suave(.016,-.012,tb); D=D*wa[:,None]; print('ajuste medio al músculo mm',np.abs((Y-G)[tb<-.06]).mean()*1000); Ds=suaviza(D,A,40); kb=suave(-.012,-.030,tb)[:,None]; G=G+Ds*(1-kb)+D*kb
# relieve del antebrazo: músculos, tendones de la muñeca y venas
Nn=normales(G,t1); Nn=suaviza(Nn,A,4); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True); L=np.linalg.norm(REP['muneca']-REP['codo']); s=(G-REP['codo'])@DA/L # 0 codo, 1 muñeca
r=G-REP['codo']-np.outer((G-REP['codo'])@DA,DA); an=np.arctan2(r@SI,-(r@NP)) # 0 dorso, + lado del pulgar, pi palma
antb=suave(.02,.12,s)*suave(1.05,.93,s); ang=lambda a:np.angle(np.exp(1j*(an-a))); h=np.zeros(len(G))
h+=antb*(1.5*g(ang(.95),.33)*g(s-.24,.24)-1.0*g(ang(.50),.13)*g(s-.36,.30)+1.1*g(ang(.05),.30)*g(s-.33,.25)-.8*g(ang(-.45),.13)*g(s-.40,.28)+.9*g(ang(-.95),.32)*g(s-.30,.25)-.6*g(ang(-1.45),.12)*g(s-.45,.4)) # supinador largo, extensores y surcos
for a0,a1,k in ((2.75,2.95,1.0),(-2.95,-3.05,1.15),(2.35,2.50,.7)): h+=antb*k*g(ang(a0+(a1-a0)*s),.085)*suave(.62,.86,s) # tendones de la cara interna
h+=1.6*g(np.linalg.norm(G-(REP['muneca']-DA*.012-NP*.012-SI*.022),axis=1),.0095)*(an<.2) # cabeza del cúbito
def helice(pts): # vena: lista de (s, ángulo)
    q=curva([(a,b) for a,b in pts],80); return q
vv=np.zeros(len(G)); xy=np.stack([s*L*1000,an*38],1); on=np.stack([ruido(G*1000,.05,2,51),ruido(G*1000,.05,2,53)],1)*3.2
for pts,gr,k in (([(1.02,.55),(.86,.75),(.66,1.15),(.46,1.55),(.25,1.95),(.05,2.35)],2.1,1.0),([(1.02,-.35),(.84,-.55),(.64,-.35),(.44,-.75),(.22,-1.15),(.04,-1.6)],1.9,.85),([(.66,1.15),(.52,.60),(.38,.25),(.20,.30)],1.5,.65),([(.98,2.75),(.78,2.5),(.55,2.75),(.35,2.55),(.12,2.75)],1.5,.6),([(.64,-.35),(.52,.05),(.38,.25)],1.4,.55),([(.46,1.55),(.36,2.1),(.35,2.55)],1.4,.5)):
    q=curva(pts,90)*[L*1000,38]; dd,uu=dlin(xy+on,q); f=k*g(dd,gr)*suave(0,.08,uu)*suave(1,.92,uu); vv=np.maximum(vv,f)
vv*=suave(-.04,.10,s)*suave(1.10,1.0,s); h+=.95*vv
# bíceps, tríceps y deltoides más marcados
Lb=np.linalg.norm(REP['codo']-REP['hombro']); DB=uni(REP['codo']-REP['hombro']); sb=(G-REP['hombro'])@DB/Lb; rb=G-REP['hombro']-np.outer((G-REP['hombro'])@DB,DB); ab=np.arctan2(rb[:,2],rb@uni([-DB[1],DB[0],0])); br_=suave(.12,.3,sb)*suave(1.02,.86,sb) # 0 fuera, + delante
A2=lambda a:np.angle(np.exp(1j*(ab-a))); h+=br_*(2.6*g(A2(1.75),.55)*g(sb-.66,.20)-1.5*g(A2(.75),.18)*g(sb-.62,.24)+2.0*g(A2(-1.0),.5)*g(sb-.52,.24)-1.1*g(A2(-.15),.16)*g(sb-.60,.22)+1.5*g(A2(.0),.7)*g(sb-.22,.16)-1.0*g(A2(2.9),.2)*g(sb-.6,.25))
q=curva([(.92,1.95),(.72,1.45),(.50,1.15),(.30,.85)],60)*[Lb*1000,45]; dd,uu=dlin(np.stack([sb*Lb*1000,ab*45],1)+on,q); vb=g(dd,2.0)*suave(0,.1,uu)*suave(1,.7,uu); h+=.8*vb*br_
G=G+Nn*(h/1000)[:,None]; Nf=normales(G,t1)
# color por vértice: el de la textura en la mano; aquí, el del brazo
m1,m2=ruido(G*1000,.012,3,61),ruido(G*1000,.06,3,63); base=1+.07*m1+.05*m2; vena=np.maximum(vv,vb*br_*.8); col=np.stack([base,base,base],1); mez=lambda c,k,col:col*(1+(np.array(c)-1)*np.clip(k,0,1)[:,None])
col=mez((.86,.93,.94),vena*.55,col); inte=suave(1.9,2.7,np.abs(an))*antb; col=mez((1.08,1.02,1.0),inte,col); codo=g(np.linalg.norm(G-(REP['codo']-np.array([0,0,.034])),axis=1),.022); col=mez((1.02,.84,.78),codo*.8,col); pe=(ruido(G*1000,.10,2,65)>.55)*.5; col=mez((.84,.74,.66),pe,col); col=mez((.80,.72,.63),suave(.35,.8,ruido(G*1000,.02,3,67)+.3*ruido(G*1000,.12,2,69))*.4,col)
col=1+(col-1)*(1-suave(-.02,.01,tb))[:,None]
# pesos del juego
HUE={'brazo':7-2,'ante':6,'mano':7}; HB,HA,HM,HD=5,6,7,39
Wg=np.zeros((len(G),HD+15)); 
for i,n in enumerate(N):
    w=W1[:,i]
    if not w.any(): continue
    if n.startswith('l_uparm'): Wg[:,HB]+=w
    elif n.startswith('l_lowarm'): Wg[:,HA]+=w
    elif n=='l_wrist_twist': Wg[:,HA]+=w*.5; Wg[:,HM]+=w*.5
    elif n in('l_wrist','l_pinky0','l_thumb0'): Wg[:,HM]+=w
    elif n.startswith('l_clav') or n.startswith('c_') : Wg[:,17]+=w
    elif n.startswith('l_'): f=[k for k in range(5) if n in DED[k]][0]; Wg[:,HD+f*3+min(DED[f].index(n),2)]+=w
Wg/=Wg.sum(1,keepdims=True); km=suave(-.016,.016,tb); am=Wg[:,HA]+Wg[:,HM]; zz=(np.abs(tb)<.05)&(am>.98); Wg[zz,HA]=(1-km[zz])*am[zz]; Wg[zz,HM]=km[zz]*am[zz]; Wu=np.zeros((len(UNg),HD+15)); 
for f in range(5): Wu[z['UW'][:,N.index(DED[f][2])]>0,HD+f*3+2]=1
# uv: un vértice por cada par (posición, uv); la isla de la mano se reescala como al hornear
lo,hi=np.array([.50931501,.51147002]),np.array([.99675202,.81006998]); isla=(tu[...,0]>.503).all(1)&(tu[...,1]>.5).all(1)&(tb[t1].min(1)>-.05); U2=np.where(isla[:,None,None],(tu-lo)/(hi-lo)*[.99,.90]+[.005,.005],0); print('isla',isla.sum(),'de',len(t1),U2[isla].min((0,1)),U2[isla].max((0,1)))
cl=np.concatenate([t1.reshape(-1,1),np.round(U2.reshape(-1,2)*65535)],1).astype(np.int64); un,inv=np.unique(cl,axis=0,return_inverse=True); ti=inv.reshape(-1,3); iv=un[:,0]; UV=un[:,1:]/65535
a=len(iv); VP=np.concatenate([G[iv],UNg]); VN=np.concatenate([Nf[iv],normales(UNg,z['UT'])]); VU=np.concatenate([UV,z['UU']]); VW=np.concatenate([Wg[iv],Wu]); VC=np.concatenate([col[iv],np.ones((len(UNg),3))]); VT=np.concatenate([ti,z['UT']+a]); print('pieza',len(VP),len(VT),'esc',z['esc'])
np.savez('brazo.npz',P=VP,N=VN,U=VU,W=VW,C=VC,T=VT,esc=z['esc'])
# gestos: posición de las articulaciones y giro respecto a la mano suelta
def junt(g_): T,_=huesos(g_); return [T[DED[f][j]] for f in range(5) for j in range(3)]
S0=junt('suelta'); MANO=dict(p=[[round(float(x),4) for x in t_[2]] for t_ in S0],q={g_:[round(float(x),4) for i,t_ in enumerate(junt(g_)) for x in aq(t_[0]/ESC@np.linalg.inv(S0[i][0]/ESC))] for g_ in GES}); json.dump(MANO,open('mano.json','w'))
guarda('brazo',VP,VT,VN)
