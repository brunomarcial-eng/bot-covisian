from cabeza import *
P0,_=forma('a')
for s in (1,): X=P0-OJO; r=np.linalg.norm(X,axis=1); k=(r<2.2)&(X[:,2]>-1); print('radios',np.histogram(r[k],bins=[.4,.8,1,1.1,1.2,1.25,1.3,1.35,1.4,1.5,1.7,2.2]))
for k in CARAS: P,R=forma(k); P,fu=ojo_encaja(P); t=T[~fu[T].any(1)]; guarda('c_'+k,aJ(P),t); print(k,'ancho',np.ptp(aJ(P)[:,0][P[:,1]>153]).round(3),'alto',aJ(P)[:,1].max().round(4),'barbilla',aJ(P[REF['barbilla']]).round(4),'quitados',fu.sum())
