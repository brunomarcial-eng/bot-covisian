# vista de frente (sin perspectiva) con cuadrícula en cm, para situar rasgos
from cabeza import *
from PIL import Image, ImageDraw
def pinta(P,T,x0,x1,y0,y1,esc,sal,paso=.5,lineas=(),eje=0):
    W_,H_=int((x1-x0)*esc),int((y1-y0)*esc); Nn=normales(P,T); a,b=(0,2) if eje==0 else (2,0); X=(P[:,a]-x0)*esc if eje==0 else (P[:,2]-x0)*esc; Y=(y1-P[:,1])*esc; pr=P[:,2] if eje==0 else P[:,0]; im=np.zeros((H_,W_)); zb=np.full((H_,W_),-1e9); L=uni([-.5,.6,.65]) if eje==0 else uni([.65,.6,.4])
    q=np.stack([X,Y],1)
    for t in T:
        p=q[t]; 
        if p[:,0].max()<0 or p[:,0].min()>W_ or p[:,1].max()<0 or p[:,1].min()>H_: continue
        i0,i1=int(max(0,np.floor(p[:,0].min()))),int(min(W_-1,np.ceil(p[:,0].max()))); j0,j1=int(max(0,np.floor(p[:,1].min()))),int(min(H_-1,np.ceil(p[:,1].max())))
        if i1<i0 or j1<j0: continue
        D=(p[1,0]-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(p[1,1]-p[0,1])
        if abs(D)<1e-9: continue
        X_,Y_=np.meshgrid(np.arange(i0,i1+1),np.arange(j0,j1+1)); l1=((X_-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(Y_-p[0,1]))/D; l2=((p[1,0]-p[0,0])*(Y_-p[0,1])-(X_-p[0,0])*(p[1,1]-p[0,1]))/D; l0=1-l1-l2; z=l0*pr[t[0]]+l1*pr[t[1]]+l2*pr[t[2]]
        k=(l0>-1e-3)&(l1>-1e-3)&(l2>-1e-3)&(z>zb[Y_,X_]); n=(l0[...,None]*Nn[t[0]]+l1[...,None]*Nn[t[1]]+l2[...,None]*Nn[t[2]]); s=np.clip(n@L,0,1)*.8+.15; zb[Y_[k],X_[k]]=z[k]; im[Y_[k],X_[k]]=s[k]
    I=Image.fromarray((np.clip(im,0,1)**.6*255).astype(np.uint8)).convert('RGB'); D_=ImageDraw.Draw(I)
    v=np.ceil(x0/paso)*paso
    while v<x1: D_.line([((v-x0)*esc,0),((v-x0)*esc,H_)],fill=(255,80,80) if abs(v)<1e-6 else (90,130,200)); D_.text(((v-x0)*esc+2,2),'%g'%v,fill=(255,255,0)); v+=paso
    v=np.ceil(y0/paso)*paso
    while v<y1: D_.line([(0,(y1-v)*esc),(W_,(y1-v)*esc)],fill=(90,130,200)); D_.text((2,(y1-v)*esc+1),'%g'%v,fill=(255,255,0)); v+=paso
    I.save(S+'pruebas/'+sal)
if __name__=='__main__':
    pinta(Vb,T,-.5,6,153.5,166,95,'fr1.png')
