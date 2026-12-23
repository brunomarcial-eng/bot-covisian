# Esculpe la mano (izquierda, extendida, en mm: x hacia el índice, y hacia los dedos, z hacia el dorso) y hornea su textura.
from mano import *
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
rng=np.random.default_rng(5); G3=rng.random((32,32,32))
def ruido(P,f,o=1,sem=0):
    s=0; a=1; t=0
    for i in range(o): s=s+a*map_coordinates(G3,((P*f*2**i+sem*7.3+i*11.1)%32).T,order=1,mode='grid-wrap'); t+=a; a*=.5
    return s/t*2-1
br=W0[:,[i for i,n in enumerate(N) if n.startswith('l_') and any(k in n for k in ('wrist','pinky','ring','middle','index','thumb'))]].sum(1)
X=np.stack([sd,fd,-nd],1); aP=lambda V:(V-mu)@X*ESC*1000; deP=lambda P:P/1000/ESC@X.T+mu
Q=[np.array([aP(J(n)) for n in DED[f]]) for f in range(5)]
DOR=[np.array([.70,-.70,.12])]+[np.array([0,0,1.])]*4
ANCHO_U=[15.0,11.6,12.2,11.4,9.4]; LARGO_U=[14.5,11.6,12.4,11.6,9.4]
IDX=[[N.index(n) for n in DED[f]] for f in range(5)]
def dedo(P,f): # recorrido s desde el nudillo, radio, vector radial, ángulo (0 = dorso) y eje
    q=Q[f]; mejor=np.full(len(P),1e9); s=np.zeros(len(P)); C=np.zeros_like(P); A=np.zeros_like(P); ac=0
    for j in range(3):
        a=q[j+1]-q[j]; L=np.linalg.norm(a); a=a/L; t=(P-q[j])@a; tc=np.clip(t,-30 if j==0 else 0,L if j<2 else 99); c=q[j]+tc[:,None]*a; e=np.linalg.norm(P-c,axis=1); k=e<mejor; mejor[k]=e[k]; s[k]=ac+tc[k]; C[k]=c[k]; A[k]=a; ac+=L
    r=P-C; n=DOR[f]-A*(A@DOR[f])[:,None]; n/=np.linalg.norm(n,axis=1,keepdims=True); l=np.cross(A,n); return s,mejor,r,np.arctan2((r*l).sum(1),(r*n).sum(1)),A,n,l
LS=[np.cumsum(np.linalg.norm(np.diff(Q[f],axis=0),axis=1)) for f in range(5)] # posiciones de media, distal y punta
g=lambda x,s:np.exp(-(x/s)**2)
def curva(pts,n=60): # Catmull-Rom
    p=np.array(pts,float); p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n//(len(p)-3)+2)[:-1]: a,b,c,e=p[i-1:i+3]; o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t*t+(-a+3*b-3*c+e)*t**3))
    return np.array(o+[p[-2]])
def dlin(xy,pts): # distancia a una polilínea y posición a lo largo (0..1)
    a=pts[:-1]; b=pts[1:]; ab=b-a; L=np.maximum((ab**2).sum(1),1e-9); d=np.full(len(xy),1e9); u=np.zeros(len(xy))
    for i in range(len(a)): t=np.clip(((xy-a[i])@ab[i])/L[i],0,1); e=np.hypot(*(xy-a[i]-t[:,None]*ab[i]).T); k=e<d; d[k]=e[k]; u[k]=(i+t[k])/len(a)
    return d,u
VENAS=[curva(v) for v in ([(10,90),(9,74),(3,58),(7,40),(15,20),(19,0),(20,-30)],[(-11,86),(-9,71),(3,58)],[(-31,78),(-28,62),(-17,47),(-13,29),(-15,8),(-12,-18),(-4,-40)],[(3,58),(-6,54),(-17,47)],[(36,60),(29,43),(19,24),(16,18)],[(-42,60),(-36,44),(-26,30),(-15,14)])]
GRUESO=[1.9,1.5,1.9,1.3,1.6,1.4]
LINEAS=[ # palma: corazón, cabeza, vida, destino y menores [puntos, hondo, ancho]
 (curva([(-41,58),(-28,63),(-12,68),(2,77),(9,84)]),.62,1.1),(curva([(27,66),(16,60),(0,51),(-16,44),(-30,37)]),.55,1.05),(curva([(27,67),(16,58),(8,44),(5,28),(8,12),(13,4)]),.75,1.2),(curva([(-4,14),(-3,30),(-2,48),(-3,62)]),.28,.8),(curva([(-40,50),(-30,52),(-22,50)]),.25,.7),(curva([(-24,72),(-14,78),(-6,86)]),.22,.7),(curva([(20,42),(12,30)]),.2,.7),(curva([(-34,24),(-20,28),(-10,24)]),.18,.7)]
MUN=[(curva([(-26,-2),(-10,1),(8,1),(24,-1)]),.45,1.0),(curva([(-26,-8),(-8,-5),(10,-5),(24,-8)]),.35,1.0)]
ph=lambda Nn:suave(.15,.6,Nn[:,2]); pal=lambda Nn:suave(.1,.55,-Nn[:,2])
def grande(P,Nn,wf): # relieve que va en la malla, en mm
    h=np.zeros(len(P)); do,pa=ph(Nn),pal(Nn); mano=1-np.clip(wf.sum(1),0,1)
    for f in range(5):
        s,r,rv,th,A,n,l=dedo(P,f); w=suave(.35,.95,wf[:,f]); m,di,fin=LS[f]; d=np.cos(th); la=np.abs(np.sin(th))
        if f: h+=w*(.45+.75*g(s-m,7.5)*(.55+.45*la+.35*np.maximum(d,0))+.55*g(s-di,5)*(.5+.6*la)-.25*g(s-(m+di)/2,6)*(1-.4*np.maximum(-d,0))+.45*np.maximum(-d,0)*(g(s-m*.55,9)+g(s-(m+di)/2,7))+.55*suave(di+3,fin-6,s)*np.maximum(-d*.6+.4,0))
        else: h+=w*(.9*g(s-m,8)*(.6+.5*np.maximum(d,0))+.7*g(s-di,7)*(.5+.6*la)+.7*suave(di+4,fin-6,s)*np.maximum(-d*.7+.4,0))
    for f in (1,2,3,4): # cabezas de los nudillos y valles
        c=Q[f][0]; e=np.hypot(P[:,0]-c[0],(P[:,1]-c[1]-1)*.85); h+=do*2.3*g(e,8.2)
        if f<4: c2=(c+Q[f+1][0])/2; h-=do*1.1*g(np.hypot(P[:,0]-c2[0],(P[:,1]-c2[1]-2)*.6),4.6)
    or_=[(9,2),(5,1),(0,0),(-5,1)]
    for f in (1,2,3,4): # tendones extensores
        d,u=dlin(P[:,:2],curva([or_[f-1],(np.array(or_[f-1])*.55+Q[f][0][:2]*.45),Q[f][0][:2]])); h+=do*mano*1.05*g(d,2.3)*suave(0,.22,u)*(1-suave(.86,1,u))*(1.15 if f<3 else .85)
    d,u=dlin(P[:,:2],curva([(17,4),(27,22),(38,42),(47,58)])); h+=do*.9*g(d,2.2)*suave(0,.2,u)*(1-suave(.8,1,u))
    for v,gr in zip(VENAS,GRUESO): d,u=dlin(P[:,:2]+np.stack([ruido(P,.09,2,1),ruido(P,.09,2,5)],1)*1.6,v); h+=do*mano*.62*g(d,gr)*(.55+.45*ruido(P,.05,1,3))*suave(0,.12,u)
    h+=pa*mano*(1.9*g(np.hypot(P[:,0]-25,P[:,1]-38),17)+1.7*g(np.hypot(P[:,0]+27,P[:,1]-34),17)+1.0*g(P[:,1]-79,9)-1.2*g(np.hypot(P[:,0]+2,P[:,1]-50),13))
    h-=.55*pa*mano*g(np.hypot(P[:,0]-2,P[:,1]-12),7)
    return h
def marco_una(f,P,wf): # centro, ejes y forma de la piel bajo la uña, medidos en la yema
    q=Q[f]; a=uni(q[3]-q[2]); n=uni(DOR[f]-a*(a@DOR[f])); L=np.linalg.norm(q[3]-q[2]); c=q[2]+a*(L*(.72 if f else .70)); k0=(wf[:,f]>.8)&(np.abs((P-c)@a)<LARGO_U[f]*.6)
    for _ in range(3):
        l=np.cross(a,n); e=P[k0]-c; x=e@l; c=c+l*(x.min()+x.max())/2; e=P[k0]-c; x,z=e@l,e@n; k=(z>0)&(np.abs(x)<ANCHO_U[f]*.30); s=np.polyfit(x[k],z[k],2)[1]; n=uni(n-l*s)
        l=np.cross(a,n)
    e=P[k0]-c; x,y,z=e@l,e@a,e@n; k=(z>0)&(np.abs(x)<ANCHO_U[f]*.56)&(y<LARGO_U[f]*.36)&(y>-LARGO_U[f]*.6); M=np.stack([np.ones(k.sum()),x[k],y[k],x[k]**2,x[k]**4],1); co=np.linalg.lstsq(M,z[k],rcond=None)[0]; return c,a,n,l,co
_u,_t=recorta(T0,(br>.4)&(V0[:,0]>.24),len(V0)); _P=aP(V0[_u]); _w=np.stack([W0[_u][:,IDX[f]].sum(1) for f in range(5)],1); UNA=[marco_una(f,_P,_w) for f in range(5)]
def zona_una(P,f): # coordenadas de la uña: a lo ancho y a lo largo, -1..1
    c,a,n,l,_=UNA[f]; e=P-c; return e@l/(ANCHO_U[f]/2),e@a/(LARGO_U[f]/2),(e@n)>0
def fino(P,Nn,wf,celda): # relieve de la textura (mm) y color
    h=np.zeros(len(P)); do,pa=ph(Nn),pal(Nn); mano=1-np.clip(wf.sum(1),0,1); col=np.ones((len(P),3)); sucio=np.zeros(len(P)); rojo=np.zeros(len(P)); yema=np.zeros(len(P)); una=np.zeros(len(P)); arr=np.zeros(len(P))
    jj=ruido(P,.22,2,9)
    for f in range(5):
        s,r,rv,th,A,n,l=dedo(P,f); w=suave(.3,.8,wf[:,f]); m,di,fin=LS[f]; lat=th*7.5; at=np.abs(th); D=suave(1.5,.9,at); Pm=suave(1.55,2.1,at); wv=ruido(P,.35,2,f)*.9
        for c,ks,R in ((m,(-7.5,-5.2,-3.2,-1.4,.6,2.6,4.8,7.),9.),(di,(-3.6,-1.7,.2,2.1,3.8),5.5)): # pliegues sobre la articulación: se abren en ojal
            for k in ks:
                t=s-c-k*(1+.10*(np.abs(lat)/6)**2)*(1 if abs(k)>.8 else 1)+wv*.8; q=w*D*g(lat,7.5 if R>6 else 6)*(.60 if abs(k)<4 else .38)*(.6 if R<6 else 1); h-=q*.50*g(t,.42)*(.6+.6*jj); arr+=q*g(t,.55)
            rojo+=w*D*g(s-c,R)*g(lat,7)*.9
        for c,k in ((m,(-.9,1.1)),(di,(0,)),(0 if not f else m*.50,(-.8,1.6))): # surcos de la cara interna
            for q in k: t=s-c-q+wv*.7; a=w*suave(1.5,2.6,at)*(.55+.45*suave(-.5,.3,ruido(P,.16,2,f+20+int(q*3))))*(.75 if c else .45); h-=a*(.30*g(t,.45)+.16*g(t,1.5)); arr+=.55*a*g(t,.5)
        yema+=w*suave(di+2,fin-8,s)*Pm; rojo+=.55*w*suave(di+2,fin-6,s)
        u,v,ar=zona_una(P,f); b=np.maximum(np.abs(u),np.where(v<0,-v,v*.0)); e=(np.abs(u)**3.2+np.where(v<0,np.abs(v)**3.0,0))**(1/3.1); wn=w*ar*suave(1.25,1.0,v); h+=wn*(.42*g((e-1.16)*ANCHO_U[f]/2,1.05)-.50*g((e-1.0)*ANCHO_U[f]/2,.42)); rojo+=.8*wn*g((e-1.14)*ANCHO_U[f]/2,1.4); arr+=1.1*wn*g((e-1.02)*ANCHO_U[f]/2,.5)
    for L,ho_,an in LINEAS: d,u=dlin(P[:,:2]+np.stack([ruido(P,.12,2,2),ruido(P,.12,2,4)],1)*1.2,L); fz=pa*suave(.7,.25,wf[:,1:].sum(1))*suave(0,.35,u)*suave(1,.6,u)*(.6+.4*suave(-.4,.4,ruido(P,.13,2,31))); h-=ho_*fz*(.42*g(d,an*.55)+.30*g(d,an*2.2)); arr+=fz*g(d,an*.6)*ho_*.75
    for L,ho_,an in MUN: d,u=dlin(P[:,:2]+jj[:,None]*.8,L); a=pa*suave(0,.3,u)*suave(1,.7,u)*(.5+.5*suave(-.4,.4,ruido(P,.12,2,33))); h-=ho_*a*(.35*g(d,an*.5)+.25*g(d,an*2)); arr+=a*g(d,an*.6)*.30
    # red de la piel del dorso: celdillas alargadas a lo ancho; en la palma, surcos más finos
    d1,d2=celda; cel=np.clip((d2-d1)/.55,0,1); red=(1-cel)**2; h-=red*(.042*do+.022)*(1+.7*mano); h+=.030*ruido(P,1.1,2,6)+.022*ruido(P,2.3,1,8); s1=(P[:,1]*.9+P[:,0]*.5+2.2*ruido(P,.10,2,41))/1.7; s2=(P[:,1]*.9-P[:,0]*.6+2.2*ruido(P,.10,2,43))/1.9; rr=np.maximum(1-np.abs((s1%1)*2-1)*5,0)+np.maximum(1-np.abs((s2%1)*2-1)*5,0); h-=rr*.030*do; red=np.maximum(red,rr*.5)
    fr=np.sin((P[:,1]*1.0+P[:,0]*.25+1.5*ruido(P,.08,2,1))*2*np.pi/.95); h+=.012*fr*pa
    vena=np.zeros(len(P))
    for v,gr in zip(VENAS,GRUESO): d,u=dlin(P[:,:2]+np.stack([ruido(P,.09,2,1),ruido(P,.09,2,5)],1)*1.6,v); vena=np.maximum(vena,do*mano*g(d,gr*1.05)*suave(0,.12,u))
    for f in (1,2,3,4): c=Q[f][0]; rojo+=do*.75*g(np.hypot(P[:,0]-c[0],P[:,1]-c[1]),8.5)*suave(.9,.3,wf[:,f]); t=ruido(P*[.55,1.7,.55],.55,2,f); a=do*g(np.hypot(P[:,0]-c[0],P[:,1]-c[1]+1),8)*suave(.05,.30,np.abs(t)); h-=.10*(1-suave(0,.16,np.abs(t)))*do*g(np.hypot(P[:,0]-c[0],P[:,1]-c[1]+1),9)
    m1,m2=ruido(P,.05,3,2),ruido(P,.30,3,7); base=1+.085*m1+.075*m2; pe=(ruido(P,.42,1,12)>.62)*do*mano*.5
    col=np.stack([base,base,base],1); mez=lambda c,k:col*(1+(np.array(c)-1)*np.clip(k,0,1)[:,None])
    col=mez((1.06,.80,.74),rojo*.75); col=mez((1.10,.95,.90),pa*.9); col=mez((1.05,.84,.78),yema*.7); col=mez((.86,.92,.93),vena*.6); col=mez((.84,.75,.68),pe); col=mez((.52,.42,.36),np.clip(arr*.85,0,1)); col=mez((.90,.86,.82),red*.35*do)
    mu_=suave(.35,.75,ruido(P,.045,3,15)+.35*ruido(P,.5,2,16)); col=mez((.80,.72,.63),mu_*.42) # mugre de batalla
    # cicatrices finas
    for a,b in (((-24,52),(-14,40)),((14,66),(22,58))): d,u=dlin(P[:,:2]+jj[:,None]*.5,np.array([a,b],float)); k=do*g(d,.55)*suave(0,.2,u)*suave(1,.8,u); h+=.10*k; col=mez((1.20,1.12,1.08),k*.9)
    return h,col,np.clip(arr,0,1)
