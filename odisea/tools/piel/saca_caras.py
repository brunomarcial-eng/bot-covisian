import sys
from cabeza import *
from hornea_cara import uv_cara
from suelta_crudo import suelta
from comun import *
cual=sys.argv[1:] or list(CARAS); uvT=uv_cara(uv[UI]); cl=np.concatenate([T.reshape(-1,1),np.round(uvT.reshape(-1,2)*1e5).astype(np.int64)],1); un,iu,inv=np.unique(cl,axis=0,return_index=True,return_inverse=True); Tn=inv.reshape(-1,3); vi=un[:,0].astype(int); Un=uvT.reshape(-1,2)[iu]
for k in cual:
    X,pm=cabeza_final(k); Nn=normales(X,T); Wp=pesos(X); t=Tn[~(X[T][...,1]<1.385).any(1)&~(np.abs(X[T][...,0])>.155).any(1)]; t=t[~(BOLSA[vi[t]].all(1))]
    us_,iv=np.unique(t,return_inverse=True); t2=iv.reshape(-1,3); q=vi[us_]; Un_=np.clip(Un[us_],0.0,1); guarda('n_'+k,X[q],t2); suelta('cara_'+k,X[q],Nn[q],Un_,Wp[q],np.ones((len(q),3)),t2,extra=dict(pm=pm)); print(k,pm)
