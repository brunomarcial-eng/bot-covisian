# Brazo y mano izquierdos de MHR en la postura de reposo del juego, y giros de los dedos en cada gesto.
from comun import *
d=np.load(S+'mhr/l0.npz'); N=[str(n) for n in d['N']]; B=d['B'][:,:3,3]/100; J=lambda n:B[N.index(n)].copy()
F=d['F']/100; cuerpo={0:-.5,1:-1.1,2:-1.4}; mano={}
V0=d['V']/100+sum(F[i]*k for i,k in cuerpo.items()); T0=d['T']; W0=d['W']
ESC=1.085
# gestos: [flexión nudillo, media, punta], separación, pulgar (dirección de cada hueso en dedos, palma, lado del índice) y giro del pulgar sobre sí mismo
GES=dict(
 suelta=dict(d=[[12,18,10],[16,23,13],[21,27,15],[27,29,16]],sep=[2,0,-1.5,-3],pul=[[.70,.34,.63],[.86,.32,.40],[.90,.36,.24]]),
 puno=dict(d=[[72,78,50],[76,82,52],[79,84,52],[82,82,50]],sep=[-1,0,0,1],pul=[[.42,.76,.40],[.74,.60,-.30],[.90,-.04,-.42]]),
 cerrada=dict(d=[[70,96,56],[74,98,58],[77,98,58],[80,96,54]],sep=[0,0,0,0],pul=[[.62,.62,.48],[.66,.70,-.28],[.20,.42,-.88]]),
 abierta=dict(d=[[-4,6,3],[-2,7,4],[0,8,5],[3,10,6]],sep=[7,1,-5,-11],pul=[[.58,.22,.78],[.78,.14,.60],[.86,.06,.50]]),
 indice=dict(d=[[4,8,4],[66,92,52],[72,94,54],[76,92,52]],sep=[0,0,0,0],pul=[[.62,.62,.48],[.70,.70,-.16],[.28,.62,-.73]]),
 cuerda=dict(d=[[22,78,48],[26,80,48],[32,80,46],[62,84,44]],sep=[2,0,0,0],pul=[[.70,.52,.48],[.86,.50,.10],[.92,.38,.05]]))
DED=[['l_thumb1','l_thumb2','l_thumb3','l_thumb_null'],['l_index1','l_index2','l_index3','l_index_null'],['l_middle1','l_middle2','l_middle3','l_middle_null'],['l_ring1','l_ring2','l_ring3','l_ring_null'],['l_pinky1','l_pinky2','l_pinky3','l_pinky_null']]
ho,co,mu=J('l_uparm'),J('l_lowarm'),J('l_wrist'); fd=uni(J('l_middle1')-mu); s0=J('l_index1')-J('l_pinky1'); sd=uni(s0-fd*(s0@fd)); nd=np.cross(sd,fd)
# la palma mira al lado contrario del dorso: el pulgar cae hacia la palma
if (J('l_thumb3')-mu)@nd<0: nd=-nd
RM=bases(fd,nd,np.cross(fd,nd),DA,NP,np.cross(DA,NP)); 
if np.linalg.det(RM)<0: raise SystemExit('mano reflejada')
def huesos(g):
    G=GES[g]; T={}; U1=REP['codo']-REP['hombro']; u1=co-ho; R1=deA(u1,U1); e1=np.linalg.norm(U1)/np.linalg.norm(u1); M1=estira(U1,e1/ESC)@R1*ESC
    for n in ['l_uparm']+['l_uparm_twist%d_proc'%i for i in range(5)]: T[n]=(M1,ho,REP['hombro'])
    u2=R1@(mu-co); R2=deA(u2,DA)@R1; k2=np.linalg.norm(REP['muneca']-REP['codo'])/np.linalg.norm(u2)
    g0=R2@nd; g0=uni(g0-DA*(g0@DA)); giro=np.arctan2(np.cross(g0,NP)@DA,g0@NP)
    for n,f in (('l_lowarm',0),('l_lowarm_twist1_proc',.18),('l_lowarm_twist2_proc',.36),('l_lowarm_twist3_proc',.58),('l_lowarm_twist4_proc',.80)): T[n]=(estira(DA,k2/ESC)@eje(DA,giro*f)@R2*ESC,co,REP['codo'])
    H=(RM*ESC,mu,REP['muneca'])
    for n in ('l_wrist_twist','l_wrist','l_pinky0'): T[n]=H
    ap=lambda t,p:t[2]+t[0]@(p-t[1])
    for f in range(1,5):
        L=DED[f]; a=G['d'][f-1]; dd=uni(RM@(J(L[1])-J(L[0]))); rest=np.degrees(np.arcsin(np.clip(dd@NP,-1,1))); cx=uni(np.cross(dd,NP)); t=H; M=eje(NP,np.radians(G['sep'][f-1]))@RM*ESC; r2=a[0]-rest*.6
        for j,an in enumerate((r2,a[1]-FL[f][0],a[2]-FL[f][1])): p=J(L[j]); P=ap(t,p); M=eje(cx,np.radians(an))@M; t=(M,p,P); T[L[j]]=t
        T[L[3]]=t
    SX=np.cross(DA,NP); sN=SX if SX@SI>0 else -SX; t=H; M=RM*ESC
    if 'pulg' in G: # metacarpo: giro libre; las otras dos articulaciones solo doblan
        rv=G['pulg']; L=DED[0]; from scipy.spatial.transform import Rotation as Ro
        p=J(L[0]); P=ap(t,p); M=Ro.from_rotvec(np.radians(rv[:3])).as_matrix()@RM*ESC; t=(M,p,P); T[L[0]]=t
        for j,an in ((1,rv[3]),(2,rv[4])): p=J(L[j]); P=ap(t,p); cx=uni(M@EJP); M=eje(cx,np.radians(an))@M; t=(M,p,P); T[L[j]]=t
        T[L[3]]=t; T['l_thumb0']=H; return T,giro
    for j,p3 in enumerate(G['pul']): L=DED[0]; p=J(L[j]); P=ap(t,p); di=uni(M@(J(L[j+1])-p)); ob=uni(DA*p3[0]+NP*p3[1]+sN*p3[2]); M=deA(di,ob)@M; t=(M,p,P); T[L[j]]=t
    T[DED[0][3]]=t; T['l_thumb0']=H
    return T,giro
_t=J('l_thumb3')-J('l_thumb2'); _u=J('l_thumb_null')-J('l_thumb3'); EJP=None
def ejep(nn): # eje de bisagra del pulgar: perpendicular al hueso y al dorso de la uña
    global EJP; EJP=uni(np.cross(nn,_u)); return EJP
import os,json as _js
def carga_gestos():
    f=S+'taller/gestos.json'
    if os.path.exists(f):
        z=_js.load(open(f)); ejep(np.array(z['nn'])); GES.update(z['ges'])
# flexión natural que ya trae la base en las articulaciones media y distal
FL={}
for f in range(1,5):
    L=DED[f]; q=[uni(J(L[i+1])-J(L[i])) for i in range(3)]; FL[f]=[np.degrees(np.arccos(np.clip(q[i]@q[i+1],-1,1))) for i in range(2)]
carga_gestos()
def posa(g,V,W,idx):
    T,_=huesos(g); sal=np.zeros_like(V); tot=np.zeros(len(V))
    for n,(M,o,q) in T.items():
        w=W[:,N.index(n)]; k=w>0; sal[k]+=((V[k]-o)@M.T+q)*w[k,None]; tot+=w
    return sal/np.maximum(tot,1e-9)[:,None],tot
if __name__=='__main__':
    T,giro=huesos('suelta'); print('giro',np.degrees(giro),'flex',{k:np.round(v,1).tolist() for k,v in FL.items()})
    br=W0[:,[N.index(n) for n in T]].sum(1); ok=(br>.999)&(V0[:,0]>.24); u,t=recorta(T0,ok,len(V0)); print('verts',len(u),len(t))
    for g in GES: P,_=posa(g,V0[u],W0[u],None); guarda('mn_'+g,P,t)
