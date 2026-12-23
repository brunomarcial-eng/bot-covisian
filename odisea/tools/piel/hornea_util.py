import numpy as np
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
