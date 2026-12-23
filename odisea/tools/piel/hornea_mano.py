from esculpe_mano import *
import time; t0=time.time()
ok=(br>.4)&(V0[:,0]>.24); u,t=recorta(T0,ok,len(V0)); uv=d['uv']; ui=d['ui']; tk=ok[T0].all(1); UI=ui[tk]
P0=aP(V0[u]); wf0=np.stack([W0[u][:,IDX[f]].sum(1) for f in range(5)],1); W1=W0[u]
P1,t1,(wf1,W1)=subdivide(P0,t,(wf0,W1)); 
# uv subdividido igual que la malla
def subuv(UI,uv): m=len(UI); a,b,c=uv[UI[:,0]],uv[UI[:,1]],uv[UI[:,2]]; ab,bc,ca=(a+b)/2,(b+c)/2,(c+a)/2; return np.concatenate([np.stack([a,ab,ca],1),np.stack([ab,b,bc],1),np.stack([ca,bc,c],1),np.stack([ab,bc,ca],1)])
tu=subuv(UI,uv)
A=vecinos(t1,len(P1)); N1=normales(P1,t1); Ns=suaviza(N1,A,6); Ns/=np.linalg.norm(Ns,axis=1,keepdims=True); h=grande(P1,Ns,wf1)
for f in range(5): # asiento de la uña y rodete de piel
    a,b,ar=zona_una(P1,f); e=(np.abs(a)**3.2+np.where(b<0,np.abs(b)**3,np.maximum(b-.75,0)*0)**1)**(1/3.1); w=suave(.6,.95,wf1[:,f])*ar*suave(1.35,1.05,b); h+=w*(-.35*suave(1.05,.85,e)+.40*g((e-1.20)*ANCHO_U[f]/2,1.3))
P2=P1+Ns*h[:,None]; P2=suaviza(P2,A,1,.35); N2=normales(P2,t1)
# uñas
UN=[];UT=[];UU=[];UW=[];ofs=0; kd=cKDTree(P2)
for f in range(5):
    c,a,n,l,co=UNA[f]; an,la=ANCHO_U[f],LARGO_U[f]; nu,nv=17,17; us=np.linspace(-1,1,nu); vs=np.linspace(0,1,nv)
    G=np.zeros((nv+1,nu,3)); C=np.zeros((nv+1,nu,2))
    for i,v in enumerate(vs):
        for j,x in enumerate(us):
            v0=.12*x*x-.02; v1=1.06-.20*x*x; vv=v0+(v1-v0)*v; y=(vv-.5)*la; xm=x*an*.485; z=co[0]+co[1]*xm+co[2]*y+co[3]*xm**2+co[4]*xm**4-.008*max(y,0)**2+.62-.80*suave(.14,0,v)-.42*suave(.80,1,abs(x)); G[i,j]=c+l*xm+a*y+n*z; C[i,j]=(x,vv)
    G[nv]=G[nv-1]-n*.55-a*.35; C[nv]=C[nv-1]; ix=np.arange((nv+1)*nu).reshape(nv+1,nu); q1,q2,q3,q4=ix[:-1,:-1].ravel(),ix[:-1,1:].ravel(),ix[1:,:-1].ravel(),ix[1:,1:].ravel(); tt=np.concatenate([np.stack([q1,q2,q4],1),np.stack([q1,q4,q3],1)]); g_=G.reshape(-1,3)
    if (np.cross(g_[tt[0,1]]-g_[tt[0,0]],g_[tt[0,2]]-g_[tt[0,0]])@n)<0: tt=tt[:,[0,2,1]]
    UN.append(g_); UT.append(tt+ofs); UU.append(C.reshape(-1,2)); w=np.zeros((len(g_),len(N))); w[:,N.index(DED[f][2])]=1; UW.append(w); ofs+=len(g_)
UN=np.concatenate(UN); UT=np.concatenate(UT); UU=np.concatenate(UU); UW=np.concatenate(UW)
print('malla',len(P2),len(t1),'uñas',len(UN),round(time.time()-t0,1),'s')
# ---- horneado
R_=1024; lo=uv[UI].reshape(-1,2).min(0); hi=uv[UI].reshape(-1,2).max(0); tu2=(tu-lo)/(hi-lo); tu2=tu2*[.99,.90]+[.005,.005]; print('uv',lo,hi)
def rasteriza(tri2,R): # para cada texel: triángulo y baricéntricas
    tid=np.full((R,R),-1,int); ba=np.zeros((R,R,3)); p=tri2*R-.5
    mn=np.floor(p.min(1)).astype(int); mx=np.ceil(p.max(1)).astype(int)
    for i in range(len(p)):
        x0,y0=np.maximum(mn[i]-1,0); x1,y1=np.minimum(mx[i]+1,R-1); 
        if x1<x0 or y1<y0: continue
        X_,Y_=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); a,b,c=p[i]; D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(D)<1e-9: continue
        l1=((X_-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y_-a[1]))/D; l2=((b[0]-a[0])*(Y_-a[1])-(X_-a[0])*(b[1]-a[1]))/D; l0=1-l1-l2; k=(l0>-.02)&(l1>-.02)&(l2>-.02); tid[Y_[k],X_[k]]=i; ba[Y_[k],X_[k]]=np.stack([l0,l1,l2],-1)[k]
    return tid,ba
tid,ba=rasteriza(tu2,R_); m=tid>=0; print('ocupa',m.mean().round(3),round(time.time()-t0,1),'s')
b=np.clip(ba[m],0,1); b/=b.sum(1,keepdims=True); tt=t1[tid[m]]; I=lambda A_:(A_[tt]*b[:,:,None]).sum(1); Pt=I(P1); Nt=I(Ns); wt=I(wf1)
cual=rng.choice(len(Pt),int(len(Pt)/14),replace=False); pc=Pt[cual]*[.8,1.15,1]; dd,_=cKDTree(pc).query(Pt*[.8,1.15,1],k=2,workers=2)
import multiprocessing as mp
_tr=np.array_split(np.arange(len(Pt)),12)
def _f(i): k=_tr[i]; return fino(Pt[k],Nt[k],wt[k],(dd[k,0],dd[k,1]))
with mp.get_context('fork').Pool(4) as po: R4=po.map(_f,range(12))
hh,col,arr=[np.concatenate([r[i] for r in R4]) for i in range(3)]; print('fino',np.percentile(hh,[1,50,99]).round(3),round(time.time()-t0,1),'s')
H=np.zeros((R_,R_)); H[m]=hh; C_=np.ones((R_,R_,3)); C_[m]=col; AR=np.zeros((R_,R_)); AR[m]=arr
from scipy.ndimage import distance_transform_edt
ind=distance_transform_edt(~m,return_distances=False,return_indices=True); H=H[tuple(ind)]; C_=C_[tuple(ind)]; AR=AR[tuple(ind)]
# baldosa de la uña arriba a la izquierda: [0,.25]x[.925,1]
y0,y1,x1=int(.925*R_),R_,int(.25*R_); yy,xx=np.mgrid[y0:y1,0:x1]; v=(yy-y0)/(y1-y0); x=(xx/x1*2-1); lun=suave(1.0,.6,np.hypot(x/.62,(v-.02)/.24)); punta=suave(.80,.90,v+.05*np.cos(x*2.2)); hu=.0022*np.sin(x*31+np.sin(x*9)*2)+.0016*np.sin(x*57+1)+.006*ruido(np.stack([xx*.5,yy*.02,xx*0],-1).reshape(-1,3),.5,2,3).reshape(xx.shape)
H[y0:y1,0:x1]=hu; base=np.array([1.16,.98,.93]); cu=np.ones(xx.shape+(3,))*base; cu=cu*(1-lun[...,None]*.5)+np.array([1.32,1.26,1.20])*lun[...,None]*.5; cu=cu*(1-punta[...,None])+np.array([1.36,1.38,1.22])*punta[...,None]; sm=suave(.94,1.0,np.abs(x))*.8+suave(.06,0,v)*.7+.28*g(v-.815+.05*(1-np.cos(x*2.2))*.0,.022)+suave(.965,1,v)*.55; cu*=(1-np.clip(sm,0,.75)[...,None]*np.array([.36,.48,.54])); cu*=(1+.05*ruido(np.stack([xx,yy,xx*0],-1).reshape(-1,3)*1.,.05,2,4).reshape(xx.shape))[...,None]; C_[y0:y1,0:x1]=cu; AR[y0:y1,0:x1]=0
UVu=np.stack([(UU[:,0]*.5+.5)*.235+.0075,.928+np.clip(UU[:,1],0,1)*.069],1)
gu=np.gradient(gaussian_filter(H,.45),axis=1)*R_; gv=np.gradient(gaussian_filter(H,.45),axis=0)*R_ # mm por unidad de uv
esc=float(np.percentile(np.abs(np.concatenate([gu[m],gv[m]])),99.7)); print('pendiente máx',esc)
im=np.stack([np.clip(gu/esc,-1,1)*127+128,np.clip(gv/esc,-1,1)*127+128,np.clip(1-AR,0,1)*255],-1).round().astype(np.uint8); Image.fromarray(im[::-1]).save(S+'taller/mano_n.png'); Image.fromarray((np.clip(C_/1.5,0,1)*255).round().astype(np.uint8)[::-1]).save(S+'taller/mano_c.png')
np.savez(S+'taller/mano_esc.npz',P=P2,T=t1,W=W1,UVt=tu2,UN=UN,UT=UT,UU=UVu,UW=UW,esc=esc); print(round(time.time()-t0,1),'s')
# para mirarla: malla con uv por esquina
import shutil
def vista(P,T,UVt,UN,UT,UU,nom='mano'):
    V=P[T].reshape(-1,3); Nn=normales(P,T)[T].reshape(-1,3); U=UVt.reshape(-1,2); a=len(V); V=np.concatenate([V,UN]); Nn=np.concatenate([Nn,normales(UN,UT)]); U=np.concatenate([U,UU]); I_=np.concatenate([np.arange(a).reshape(-1,3),UT+a])
    with open(S+'pruebas/crudo/%s.bin'%nom,'wb') as f: np.array([len(V),len(I_)],'<u4').tofile(f); V.astype('<f4').tofile(f); Nn.astype('<f4').tofile(f); U.astype('<f4').tofile(f); I_.astype('<u4').tofile(f)
vista(P2,t1,tu2,UN,UT,UVu); [shutil.copy(S+'taller/%s.png'%k,S+'pruebas/crudo/') for k in('mano_n','mano_c')]
