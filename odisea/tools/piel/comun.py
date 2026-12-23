import numpy as np, sys
import os
S=os.environ.get('TALLER','.')+'/' # carpeta de trabajo: mhr/ (modelo descargado) y taller/ (resultados)
from scipy.spatial import cKDTree
import scipy.sparse as sp
def uni(a): a=np.asarray(a,float); return a/max(np.linalg.norm(a),1e-12)
def eje(u,a):
    x,y,z=uni(u); c,s=np.cos(a),np.sin(a); t=1-c
    return np.array([[t*x*x+c,t*x*y-s*z,t*x*z+s*y],[t*x*y+s*z,t*y*y+c,t*y*z-s*x],[t*x*z-s*y,t*y*z+s*x,t*z*z+c]])
def deA(a,b): a,b=uni(a),uni(b); c=np.cross(a,b); s=np.linalg.norm(c); return np.eye(3) if s<1e-6 else eje(c,np.arctan2(s,a@b))
def bases(x,y,z,X,Y,Z): return np.outer(X,x)+np.outer(Y,y)+np.outer(Z,z)
def estira(u,k): u=uni(u); return np.eye(3)+(k-1)*np.outer(u,u)
def normales(V,T):
    n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); N=np.zeros_like(V)
    for i in range(3): N+=np.stack([np.bincount(T[:,i],n[:,c],len(V)) for c in range(3)],1)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def vecinos(T,n):
    a=np.concatenate([T[:,0],T[:,1],T[:,2],T[:,1],T[:,2],T[:,0]]); b=np.concatenate([T[:,1],T[:,2],T[:,0],T[:,0],T[:,1],T[:,2]])
    A=sp.csr_matrix((np.ones(len(a)),(a,b)),(n,n)); A.data[:]=1; return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def suaviza(X,A,n,k=.5):
    for _ in range(n): X=X+(A@X-X)*k
    return X
def subdivide(V,T,extra=()): # reparte en 4 (Loop) con atributos lineales
    n=len(V); E=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1); u,inv,cnt=np.unique(E,axis=0,return_inverse=True,return_counts=True); m=len(T); e=inv.reshape(3,m).T+n
    op=np.concatenate([T[:,2],T[:,0],T[:,1]]); so=np.stack([np.bincount(inv.ravel(),V[op,c],len(u)) for c in range(3)],1)
    me=(V[u[:,0]]+V[u[:,1]])/2; ok=cnt==2; em=me.copy(); em[ok]=me[ok]*.75+so[ok]*.125
    A=vecinos(T,n); val=np.zeros(n); np.add.at(val,u.ravel(),1); borde=np.zeros(n,bool); borde[u[cnt==1].ravel()]=True
    be=np.where(val==3,3/16,3/(8*np.maximum(val,1)))[:,None]; Vn=V*(1-val[:,None]*be)+(A@V)*val[:,None]*be; Vn[borde]=V[borde]
    T2=np.concatenate([np.stack([T[:,0],e[:,0],e[:,2]],1),np.stack([e[:,0],T[:,1],e[:,1]],1),np.stack([e[:,2],e[:,1],T[:,2]],1),e]); 
    ex=[np.concatenate([x,(x[u[:,0]]+x[u[:,1]])/2]) for x in extra]; return np.concatenate([Vn,em]),T2,ex
def recorta(T,ok,n): # triángulos con sus tres vértices en ok -> (usados, T nuevo)
    t=T[ok[T].all(1)]; u,inv=np.unique(t,return_inverse=True); return u,inv.reshape(-1,3)
def guarda(nom,V,T,N=None):
    N=normales(V,T) if N is None else N
    with open(S+'pruebas/crudo/%s.bin'%nom,'wb') as f: np.array([len(V),len(T)],'<u4').tofile(f); V.astype('<f4').tofile(f); N.astype('<f4').tofile(f); T.astype('<u4').tofile(f)
def lee(n,t='<f4'): return np.fromfile(S+'taller/'+n,t).reshape(-1,3)
def suave(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def aq(m):
    from scipy.spatial.transform import Rotation as R; return R.from_matrix(m).as_quat()
REP=dict(hombro=np.array([.196,1.414,.006]),codo=np.array([.3726,1.2036,-.001]),muneca=np.array([.5376,1.0047,.021]))
DA=uni(REP['muneca']-REP['codo']); NP=uni([DA[1],-DA[0],0]); SI=-np.cross(DA,NP)
