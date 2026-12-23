# Relieve y color de la cara (comunes a todas): poros, arrugas, labios, cejas, párpados. Sale cara_n.png y cara_c.png
import time; t0=time.time()
from cabeza import *
from esculpe_mano import ruido,g,curva,dlin
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt
R_=1024; LO=np.array([0,.5137]); HI=np.array([.5,1.0]) # isla de la cabeza en la base
CEJA=curva(CEJA_P,60)
LABS=curva([(0,156.30),(.42,156.46),(.9,156.32),(1.7,155.93),(2.6,155.46)],60); BOCA=curva([(0,155.74),(.5,155.71),(.9,155.78),(1.7,155.66),(2.6,155.45)],60); LABI=curva([(0,154.84),(.8,154.90),(1.6,155.08),(2.6,155.44)],60)
def uv_cara(q): return (q-LO)/(HI-LO)*[.99,.99]+[.005,.005]
def fino(P,Nn,borde): # P en cm (base), devuelve relieve en mm, color y hueco
    x=np.abs(P[:,0]); y,z=P[:,1],P[:,2]; mm=P*10.6; fr=suave(.05,.45,Nn[:,2])*suave(6,9,z); h=np.zeros(len(P)); col=np.ones((len(P),3)); hue=np.zeros(len(P))
    mez=lambda c,k,co:co*(1+(np.array(c)-1)*np.clip(k,0,1)[:,None]); xy=np.stack([x,y],1); B=lambda c,r:np.exp(-(((np.stack([x,y,z],1)-c)/r)**2).sum(1)); on=.10*ruido(P,1.1,2,3)
    cara=suave(150.5,152,y)*suave(5.5,8.5,z); cuello=suave(152.5,150.5,y)
    # grano, poros
    gr=ruido(mm,.55,2,5); po=ruido(mm,1.15,1,7); poro=np.clip(po-.25,0,1); dens=.45+.9*np.maximum(B((0,159.2,15),(1.5,1.6,3)),B((2.9,159.6,12.5),(1.6,1.5,2.5)))+.4*B((0,152,13),(1.8,1.4,2)); h+=.020*gr-.085*poro*dens*cara; hue+=.45*poro*dens*cara
    cru=ruido(mm*[1,1.5,1],.32,2,9); h+=.022*cru*(.5+.5*cuello)
    # frente, entrecejo, patas de gallo, ojeras, surcos
    def linea(c,an,ho,k=1.,ap=.12):
        d_,u=dlin(xy+np.stack([on*.35,on*.5],1),c if isinstance(c,np.ndarray) else curva(c,50)); w=fr*suave(0,ap,u)*suave(1,1-ap,u)*k; w=w*(.65+.5*ruido(P,.9,2,13)); return w*g(d_,an),w*g(d_,an*3)
    for c,ho in (([(0,165.75),(1.3,165.95),(2.9,166.25),(4.2,166.0)],.20),([(0,166.65),(1.5,166.95),(3.1,167.1),(4.4,166.7)],.17),([(0,167.6),(1.4,167.85),(3.0,167.85)],.11),([(.42,163.4),(.36,164.1),(.55,164.9)],.22),([(.95,163.9),(.80,164.5),(1.0,165.0)],.10)):
        a,b=linea(c,.045,ho); h-=ho*a-.35*ho*b*0; h-=ho*.45*b; hue+=ho*1.6*a
    for i,(dx,dy) in enumerate(((1.0,.42),(1.12,.12),(1.1,-.22),(.95,-.55))): a,b=linea([(4.95,162.25+.10*(1.5-i)),(4.95+dx*.5,162.3+dy*.42),(4.95+dx,162.3+dy)],.032,.12); h-=.13*a+.05*b; hue+=.22*a
    for c,ho in (([(2.0,161.35),(3.1,160.95),(4.3,161.2)],.10),([(1.9,161.0),(2.8,160.45),(3.9,160.5)],.07),([(1.95,158.7),(2.5,157.6),(2.95,156.4),(3.15,155.3)],.20),([(2.75,155.3),(3.0,154.7),(2.95,154.2)],.10)): a,b=linea(c,.05,ho); h-=ho*(a+.4*b); hue+=ho*1.2*a
    fi=ruido(np.stack([x*4,y*26,z*4],1),.55,2,17); ojr=np.exp(-((x-3.2)/1.5)**2-((y-161.2)/.55)**2)*fr; h+=.045*fi*ojr
    yy=(y-147.0+.5*ruido(P,.25,2,19)); 
    for c in (147.6,149.3): h-=.14*cuello*g(y-c-.18*x*0-.4*ruido(P,.22,2,int(c)),.045)
    # labios
    Ls=np.interp(x,LABS[:,0],LABS[:,1]); Lm=np.interp(x,BOCA[:,0],BOCA[:,1]); Li=np.interp(x,LABI[:,0],LABI[:,1]); al=.045+.02*ruido(P,1.4,1,21); lab=suave(-al,al,Ls-y)*suave(-al,al,y-Li)*suave(2.68,2.45,x)*suave(11,12,z); vr=ruido(np.stack([x*16,y*3,z*2],1),.55,2,23); h=h*(1-.7*lab)+lab*(.075*vr); rib=g(y-Ls,.05)*suave(2.6,2.2,x)*suave(11,12.5,z); h+=.06*rib
    lin=g(y-Lm,.05)*suave(2.75,2.5,x)*suave(11,12,z)
    # ceja: pelos dibujados, por debajo de los de verdad
    d_,u=dlin(xy,CEJA); gro=.27*suave(0,.16,u)*(1-.62*suave(.45,1,u))+.03; ce=suave(1.15,.55,d_/gro)*suave(0,.03,u)*fr; sg=np.where(u<.5,1,1); tr=np.stack([(x*.55+(y-164)*1.0*(1-1.5*u))*9,(x-(y-164)*.5)*1.6,x*0],1); pl=ruido(tr,.9,2,29); ce=np.clip(ce*(.62+.75*pl),0,1); h+=.05*ce*pl
    # color
    m1,m2,m3=ruido(P,.30,3,31),ruido(P,1.4,2,33),ruido(P,3.2,1,35); col=col*(1+.055*m1+.045*m2+.03*m3)[:,None]
    roj=np.clip(.55*B((0,159.0,15.4),(1.15,1.1,2.2))+.62*B((3.7,159.3,12),(1.7,1.4,2.6))+.75*suave(7.1,7.8,x)*suave(155.5,157,y)*suave(163.5,162.5,y)+.30*B((0,152,13),(1.3,1,2))+.25*B((1.5,158.2,13.6),(.6,.6,1.2)),0,1)*(.75+.4*m2); col=mez((1.06,.80,.74),roj,col)
    col=mez((1.02,1.0,.94),.6*suave(163.5,167.5,y)*suave(172,168,y)*fr,col) # frente más dorada
    par=np.maximum(np.exp(-((x-3.2)/1.75)**2-((y-162.35)/.95)**2),0)*fr; col=mez((.84,.74,.73),.75*par,col); col=mez((.80,.72,.74),.55*np.exp(-((x-2.6)/.9)**2-((y-161.25)/.45)**2)*fr,col)
    dorso=suave(.85,1.0,1-np.abs(ruido(P,.42,2,37)))*suave(5.0,6.5,x)*suave(163.5,165,y); col=mez((.88,.93,.96),.35*dorso,col)
    col=mez((.93,.60,.58),lab*(.80+.25*vr),col); col=mez((.52,.34,.34),.85*lin,col); col=mez((1.05,1.02,1.0),rib*.6,col)
    pe=suave(.50,.66,ruido(P,2.1,2,39))*(.3+.7*suave(.1,.5,ruido(P,.35,1,41)))*fr; col=mez((.80,.68,.58),pe*.55,col)
    col=mez((.17,.13,.11),ce*.86,col); col=mez((.72,.60,.55),np.clip(hue,0,1)*.55,col)
    # borde de los párpados: línea de las pestañas arriba, borde húmedo abajo
    bs,bi=borde; col=mez((.16,.11,.10),g(bs,.050)*.95,col); col=mez((.45,.30,.27),g(bs-.10,.10)*.5,col); col=mez((.62,.40,.36),g(bi,.045)*.65,col); col=mez((1.10,.72,.68),B((1.86,162.02,11.3),(.16,.14,.5)),col)
    return h,col,np.clip(hue,0,1)
if __name__=='__main__':
    from hornea_util import rasteriza
    Nb=NB; tv=uv_cara(uv[UI]); keep=(tv[...,1]>0).all(1)&(tv[...,0]<=1.001).all(1); T1=T[keep]; tv=tv[keep]; print('uv',tv.min((0,1)).round(3),tv.max((0,1)).round(3),keep.sum())
    tid,ba=rasteriza(tv,R_); m=tid>=0; print('ocupa',m.mean().round(3),round(time.time()-t0,1),'s'); b=np.clip(ba[m],0,1); b/=b.sum(1,keepdims=True); tt=T1[tid[m]]; I=lambda A_:(A_[tt]*b[:,:,None]).sum(1); Pt=I(Vb); Nt=I(Nb)
    # distancia al borde de cada párpado
    sup=BORDE[(Vb[BORDE,1]>162.30)]; inf=BORDE[(Vb[BORDE,1]<=162.30)]; ar=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0); ar=ar[np.isin(ar,BORDE).all(1)]
    den=lambda q:np.concatenate([Vb[a_]*(1-t_)+Vb[b_]*t_ for a_,b_ in [ar[np.isin(ar,q).all(1)].T] for t_ in np.linspace(0,1,14)]); bs,_=cKDTree(den(sup)).query(Pt); bi,_=cKDTree(den(inf)).query(Pt)
    import multiprocessing as mp
    tr=np.array_split(np.arange(len(Pt)),12)
    def f_(i): k=tr[i]; return fino(Pt[k],Nt[k],(bs[k],bi[k]))
    with mp.get_context('fork').Pool(4) as po: R4=po.map(f_,range(12))
    hh,co,hu=[np.concatenate([r[i] for r in R4]) for i in range(3)]; H=np.zeros((R_,R_)); H[m]=hh; C_=np.ones((R_,R_,3)); C_[m]=co; AR=np.zeros((R_,R_)); AR[m]=hu
    ind=distance_transform_edt(~m,return_distances=False,return_indices=True); H=H[tuple(ind)]; C_=C_[tuple(ind)]; AR=AR[tuple(ind)]
    # el relieve se apaga hacia el cuello, donde manda la malla
    gu=np.gradient(gaussian_filter(H,.45),axis=1)*R_; gv=np.gradient(gaussian_filter(H,.45),axis=0)*R_; esc=float(np.percentile(np.abs(np.concatenate([gu[m],gv[m]])),99.7)); print('pendiente máx',round(esc,1))
    im=np.stack([np.clip(gu/esc,-1,1)*127+128,np.clip(gv/esc,-1,1)*127+128,np.clip(1-AR,0,1)*255],-1).round().astype(np.uint8); Image.fromarray(im[::-1]).save('cara_n.png'); Image.fromarray((np.clip(C_/1.5,0,1)*255).round().astype(np.uint8)[::-1]).save('cara_c.png'); open('cara_esc.txt','w').write(str(esc)); print(round(time.time()-t0,1),'s')
