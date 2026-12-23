import os
# npz (P,N,U,W,C,T[,A]) -> binario sencillo para compacta.mjs
import sys,numpy as np,json
def suelta(nombre,P,N,U,W,C,T,A=None,extra={}):
    n=len(P); o=np.argsort(-W,axis=1)[:,:4]; w=np.take_along_axis(W,o,1).astype('<f4'); w/=w.sum(1,keepdims=True)
    A=np.ones(n) if A is None else A
    with open(os.environ.get('TALLER','.')+'/taller/crudo_%s.bin'%nombre,'wb') as f:
        cab=json.dumps(dict(n=n,t=len(T),**extra)).encode(); cab+=b' '*(4-len(cab)%4); np.array([len(cab)],'<u4').tofile(f); f.write(cab)
        for a,t in ((P,'<f4'),(N,'<f4'),(U,'<f4'),(w,'<f4'),(np.column_stack([C,A]),'<f4'),(T,'<u4'),(o,'u1')): np.ascontiguousarray(a).astype(t).tofile(f)
    print(nombre,n,len(T))
if __name__=='__main__':
    import json as _j; MA=_j.load(open(os.environ.get('TALLER','.')+'/taller/mano.json'))
    z=np.load(os.environ.get('TALLER','.')+'/taller/brazo.npz'); suelta('brazo',z['P'],z['N'],z['U'],z['W'],z['C'],z['T'],extra=dict(mano=MA))
