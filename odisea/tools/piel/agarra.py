# Cierra la mano sobre una empuñadura redonda: busca los ángulos con los que la carne toca sin atravesar
import mano as M, numpy as np, json, sys
from mano import *
from scipy.optimize import minimize
z=np.load('mano_esc.npz')
import esculpe_mano as E
nn=uni(E.deP(np.array([E.UNA[0][2]*1.0]))[0]-E.deP(np.array([[0,0,0.]]))[0]); ejep(nn); print('uña pulgar',nn.round(2),'eje',M.EJP.round(2))
V=E.deP(z['P']); W=z['W']; rng=np.random.default_rng(1)
IDXF=[[N.index(n) for n in DED[f]] for f in range(5)]; wf=np.stack([W[:,i].sum(1) for i in IDXF],1)
NV=normales(V,z['T'])
def puntos(f,j,n=260): # vértices de la falange j del dedo f, cara interna
    k=np.where(W[:,IDXF[f][j]]+(W[:,IDXF[f][3]] if j==2 else 0)>.75)[0]; return k if len(k)<n else rng.choice(k,n,replace=False)
SX=np.cross(DA,NP); LADO=SX if SX@SI>0 else -SX
def cilindro(r=.0128,a=.076,b=.036,inc=.30): return REP['muneca']+DA*a+NP*b,uni(LADO+DA*inc),r
def dist(X,C): c,u,r=C; e=X-c; e=e-np.outer(e@u,u); return np.linalg.norm(e,axis=1)-r
def mueve(g,k): 
    P,_=posa(g,V[k],W[k],None); return P
def cierra(nom,C,ini,sep,toca=.0007,lim=((0,95),(5,112),(5,75))):
    d_=[]
    for f in range(1,5):
        ks=[puntos(f,j) for j in range(3)]
        def ener(x):
            GES['_t']=dict(d=[list(x) if i==f-1 else [0,0,0] for i in range(4)],sep=sep,pul=GES['suelta']['pul']); e=0
            for j,k in enumerate(ks): m=np.percentile(dist(mueve('_t',k),C),1.5); e+=(1.0 if j else .5)*((m+toca)*1000)**2*(2.2 if m<-toca else 1)
            for q,(lo,hi) in zip(x,lim): e+=.02*(max(lo-q,0)+max(q-hi,0))**2
            e+=.0006*((x[2]-.62*x[1])**2)+.00015*(x[0]-ini[0])**2; return e
        r=min((minimize(ener,x0,method='Nelder-Mead',options=dict(maxiter=130,xatol=.4,fatol=.002)) for x0 in (ini,[ini[0]-14,ini[1]+10,ini[2]],[ini[0]+10,ini[1]-14,ini[2]-8])),key=lambda q:q.fun); d_.append([round(float(q),1) for q in r.x]); print(nom,'dedo',f,d_[-1],round(r.fun,2))
    return d_
def pulgar(nom,g,C,meta,x0,gira=0.): # la yema va a la meta sin meterse en la empuñadura ni en los dedos
    from scipy.spatial import cKDTree
    k=np.concatenate([puntos(0,j,220) for j in range(1,3)]); k3=puntos(0,2,400); otros=np.concatenate([puntos(f,j,420) for f in (1,2) for j in range(3)]+[np.where((wf.sum(1)<.02)&(((V-J('l_wrist'))@fd)>.03))[0][::9]]); Po=mueve(g,otros); GES['_n']=dict(GES[g]); To,_=huesos(g)
    No=np.zeros_like(Po); 
    for n,(Mm,o,q) in To.items(): No+=(NV[otros]@Mm.T)*W[otros][:,[N.index(n)]]
    No/=np.linalg.norm(No,axis=1,keepdims=True); kd=cKDTree(Po); yema=k3[np.argsort(-(NV[k3]@-nn)-.6*((V[k3]-J('l_thumb3'))@uni(M._u))/.03)[:14]]
    meta=np.asarray(meta)
    def ener(x,ver=False):
        GES['_p']=dict(d=GES[g]['d'],sep=GES[g]['sep'],pulg=list(x)); P=mueve('_p',k); dd=dist(P,C) if C else np.ones(len(P)); e1=(np.maximum(-dd-.0008,0)*1000)**2
        _,i=kd.query(P); s=((P-Po[i])*No[i]).sum(1); e2=(np.maximum(-s-.0010,0)*1000)**2; e2=np.where(np.linalg.norm(P-Po[i],axis=1)<.02,e2,0); Y=mueve('_p',yema).mean(0); e3=(np.linalg.norm(Y-meta)*1000)**2
        T_,_=huesos('_p'); t3=T_['l_thumb3']; ny=uni(t3[0]@-nn); tu=uni(meta-(C[0] if C else meta-NP)); 
        e=e1.mean()*6+e2.mean()*9+e3*.05+.012*(max(x[3]-62,0)**2+max(-6-x[3],0)**2+max(x[4]-70,0)**2+max(-12-x[4],0)**2)+.0016*np.sum((np.array(x[:3])-x0[:3])**2)+.0004*(x[3]-25)**2+.0004*(x[4]-25)**2
        if ver: print('   piel',e1.mean().round(2),'dedos',e2.mean().round(2),'meta mm',(e3**.5).round(1))
        return e
    r=min((minimize(ener,np.array(x0)+o,method='Nelder-Mead',options=dict(maxiter=420,xatol=.3,fatol=.003)) for o in ([0,0,0,0,0],[15,0,0,10,10],[0,15,0,-10,15],[0,0,18,5,0],[-15,-10,-10,10,0])),key=lambda q:q.fun); print(nom,'pulgar',r.x.round(1),round(r.fun,2)); ener(r.x,True); return [round(float(q),1) for q in r.x]
if __name__=='__main__':
    # giro del metacarpo que reproduce el pulgar suelto actual, de partida
    T,_=huesos('suelta'); from scipy.spatial.transform import Rotation as Ro
    x0=np.degrees(Ro.from_matrix(T['l_thumb1'][0]/ESC@RM.T).as_rotvec()); print('suelto',x0.round(1))
    sal={}; C=cilindro(); d_=cierra('puno',C,[60,78,45],[-1,0,0,1]); GES['puno']=dict(d=d_,sep=[-1,0,0,1],pul=GES['puno']['pul'])
    # la yema del pulgar cierra sobre la falange media del corazón
    Pm=mueve('puno',puntos(2,1,400)); c,u,r=C; e=Pm-c; e=e-np.outer(e@u,u); rad=np.linalg.norm(e,axis=1); j=np.argsort(-((Pm-c)@NP)+.0*rad); T,_=huesos('puno'); 
    med=(T['l_middle2'][2]+T['l_middle3'][2])/2; ind=(T['l_index2'][2]+T['l_index3'][2])/2; med=med*.5+ind*.5; ou=med-c; ou=uni(ou-u*(ou@u)); meta=med+ou*.0125; print('meta desde el eje mm',((med-c)*1000).round(1))
    GES['puno']['pulg']=pulgar('puno','puno',C,meta,np.concatenate([x0,[25,25]])); 
    # mano que rodea algo grueso (el odre)
    C2=cilindro(.052,.080,.068,.30); GES['abarca']=dict(d=cierra('abarca',C2,[28,38,28],[4,1,-2,-5]),sep=[4,1,-2,-5],pul=GES['suelta']['pul']); c,u,r=C2; meta=c-NP*.012-DA*.012+uni(LADO*1.0-DA*.75+NP*.45)*0; q=uni(-DA*.62+NP*.55); q=uni(q-u*(q@u)); meta=c+q*r+u*.045
    GES['abarca']['pulg']=pulgar('abarca','abarca',C2,meta,np.concatenate([x0,[5,10]]))
    # puño cerrado sin nada dentro y dedo que señala: el pulgar cruza por delante de los dedos doblados
    for g,(fa,fb) in (('cerrada',(1,2)),('indice',(2,2))):
        T,_=huesos(g); a=(T[DED[fa][1]][2]+T[DED[fa][2]][2])/2; b=(T[DED[fb][1]][2]+T[DED[fb][2]][2])/2; med=a*.45+b*.55; pr=(T[DED[fb][0]][2]+T[DED[fb][1]][2])/2; ou=uni(med-pr); k=puntos(fb,1,300); al=np.percentile((mueve(g,k)-med)@ou,96); meta=med+ou*al; print(g,'relieve mm',round(al*1000,1))
        GES[g]=dict(GES[g]); GES[g]['pulg']=pulgar(g,g,None,meta,np.concatenate([x0+[12,4,-4],[35,30]]))
    json.dump(dict(nn=nn.tolist(),ges={k:GES[k] for k in ('puno','abarca','cerrada','indice')}),open('gestos.json','w')); print(GES['puno'])
