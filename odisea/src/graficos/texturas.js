// Texturas del mundo pintadas en la GPU al cargar: piedra, adobe, madera, losas, tierra...
// Cada una da dos mapas: color+rugosidad y normal+cavidad. No hay ni un archivo de imagen.
import * as THREE from '../../vendor/three.min.js';

export const COMUN = /* glsl */`precision highp float; varying vec2 vUv; uniform float uSem;
float h1(vec2 p,float P){p=mod(p,P)+uSem; vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p,float P){return vec2(h1(p,P),h1(p+17.3,P));}
float n(vec2 p,float P){vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h1(i,P),h1(i+vec2(1,0),P),f.x),mix(h1(i+vec2(0,1),P),h1(i+vec2(1,1),P),f.x),f.y);}
float fbm(vec2 u,float P,int o){float s=0.,a=.5,t=0.; for(int i=0;i<8;i++){ if(i>=o)break; s+=a*n(u*P,P); t+=a; P*=2.; a*=.5;} return s/t;}
// voronoi repetible: x = distancia al borde, y = id de celda, z = distancia al centro
vec3 vor(vec2 u,float P,float J){vec2 x=u*P,i=floor(x),f=fract(x); float d=9.; vec2 mr,mg; for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 g=vec2(b,a); vec2 r=g+.5+(h2(i+g,P)-.5)*J-f; float q=dot(r,r); if(q<d){d=q;mr=r;mg=g;}}
 float e=9.; for(int a=-2;a<=2;a++)for(int b=-2;b<=2;b++){vec2 g=mg+vec2(b,a); vec2 r=g+.5+(h2(i+g,P)-.5)*J-f; if(dot(mr-r,mr-r)>1e-5) e=min(e,dot(.5*(mr+r),normalize(r-mr)));} return vec3(e,h1(i+mg+5.,P),sqrt(d));}
float S(float a,float b,float x){return smoothstep(a,b,x);}
`;
// Cada textura define: float H(vec2 u) altura 0..1  y  vec4 A(vec2 u) color lineal + rugosidad
export const DEFS = {
  sillar: { esc: 4.0, fuerza: 7, glsl: `
   vec4 blo(vec2 u){ u+= (vec2(fbm(u,6.,3),fbm(u+.37,6.,3))-.5)*.022; float F=6.; float y=u.y*F, fi=floor(y); float N=3.+floor(h1(vec2(fi,3.),F)*2.); float x=u.x*N+h1(vec2(fi,9.),F); float ci=floor(x); vec2 f=vec2(fract(x),fract(y)); vec2 b=vec2(min(f.x,1.-f.x)/N*F,min(f.y,1.-f.y)); float r=.055; float d=length(max(vec2(.10)-b,0.)); return vec4(1.-S(.0,.10,d),mod(ci,N)+fi*7.,min(b.x,b.y),fi);}
   float H(vec2 u){vec4 b=blo(u); float g=fbm(u,24.,5),gr=fbm(u+.2,7.,3); float pic=S(.60,.75,fbm(u+.6,40.,3)); return b.x*(.62+.22*h1(vec2(b.y,1.),97.)+.16*gr)-.10*pic*b.x+.14*g;}
   vec4 A(vec2 u){vec4 b=blo(u); float id=h1(vec2(b.y,2.),97.); vec3 c=mix(vec3(.30,.262,.208),vec3(.40,.352,.278),id); c=mix(c,vec3(.255,.245,.225),S(.4,.8,h1(vec2(b.y,8.),97.))*.7); c*=.62+.72*fbm(u,16.,5); float hum=S(.52,.75,fbm(u+.11,3.,4)); c=mix(c,vec3(.085,.088,.066),hum*.55); c*=mix(.34,1.,b.x); return vec4(c,.90-.10*id);}` },
  adobe: { esc: 3.4, fuerza: 2.5, glsl: `
   float caida(vec2 u){return S(.585,.625,fbm(u+.31,4.,5)+.05*fbm(u,30.,2));}
   vec3 lad(vec2 u){float F=20.; float fi=floor(u.y*F),x=u.x*8.+.5*mod(fi,2.); vec2 f=vec2(fract(x),fract(u.y*F)); vec2 b=vec2(min(f.x,1.-f.x)*2.5,min(f.y,1.-f.y)); return vec3(S(.03,.20,min(b.x,b.y)+.06*(fbm(u,40.,3)-.5)),mod(floor(x),8.)+fi*9.,0.);}
   float grie(vec2 u){vec2 w=u+(vec2(fbm(u,9.,3),fbm(u+.5,9.,3))-.5)*.10; float v=vor(w,5.,.95).x; return (1.-S(0.,.020,v))*S(.45,.62,fbm(u+.7,3.,3));}
   float H(vec2 u){float c=caida(u); vec3 l=lad(u); float y=.72+.16*fbm(u,7.,4)+.07*fbm(u,60.,3)-.16*grie(u); return mix(y,.30+.20*l.x+.12*fbm(u,50.,3),c);}
   vec4 A(vec2 u){float c=caida(u); vec3 l=lad(u); vec3 y=mix(vec3(.47,.395,.292),vec3(.60,.52,.40),fbm(u,5.,5)); y*=.74+.5*fbm(u+.2,28.,4); y=mix(y,vec3(.30,.225,.15),S(.5,.75,fbm(u+.63,3.,4))*.65); y*=1.-.55*grie(u);
    float ch=S(.5,.78,fbm(vec2(u.x,u.y*.125+.4),16.,3)); y*=1.-.28*ch; vec3 b=mix(vec3(.25,.158,.095),vec3(.36,.24,.15),h1(vec2(l.y,4.),211.))*mix(.42,1.,l.x)*(.7+.6*fbm(u,40.,3)); return vec4(mix(y,b,c),.94);}` },
  madera: { esc: 1.6, fuerza: 3.2, glsl: `
   float H(vec2 u){float N=5.; float x=u.x*N,ci=floor(x),f=fract(x); float b=min(f,1.-f); vec2 g=vec2(u.x*1.,u.y)+vec2(h1(vec2(ci,1.),N),h1(vec2(ci,2.),N)); float v=fbm(vec2(g.x,g.y*.03125),64.,3); float w=fbm(vec2(g.x+.02*fbm(g,5.,2),g.y*.0625),32.,3); float gri=S(.66,.74,fbm(vec2(g.x+.5,g.y*.0625),32.,4)); return S(.0,.055,b)*(.72+.12*h1(vec2(ci,3.),N))+.17*(v-.5)+.12*(w-.5)-.30*gri;}
   vec4 A(vec2 u){float N=5.; float x=u.x*N,ci=floor(x),f=fract(x); float b=min(f,1.-f); vec2 g=vec2(u.x,u.y)+vec2(h1(vec2(ci,1.),N),h1(vec2(ci,2.),N)); float v=fbm(vec2(g.x,g.y*.03125),64.,3),w=fbm(vec2(g.x+.02*fbm(g,5.,2),g.y*.0625),32.,3); float gri=S(.66,.74,fbm(vec2(g.x+.5,g.y*.0625),32.,4)); vec3 c=mix(vec3(.105,.066,.040),vec3(.285,.195,.122),S(.25,.75,w*.6+v*.4)); c=mix(c,vec3(.23,.205,.175),.42*fbm(u+.3,4.,4)); c*=.72+.5*h1(vec2(ci,7.),N); c*=1.-.65*gri; c*=mix(.2,1.,S(0.,.05,b)); return vec4(c,.72+.18*v);}` },
  losas: { esc: 4.4, fuerza: 3.6, glsl: `
   vec3 lo(vec2 u){vec2 w=u+(vec2(fbm(u,8.,3),fbm(u+.5,8.,3))-.5)*.045; return vor(w,7.,.66);}
   float tie(vec2 u){return S(.40,.62,fbm(u+.77,4.,5));}
   float H(vec2 u){vec3 v=lo(u); float l=S(.02,.105,v.x)*(.60+.26*v.y+.10*fbm(u,14.,4))+.05*fbm(u,70.,2); float t=.50+.18*fbm(u,18.,5); return mix(l,max(l*.75,t),tie(u))+.05*S(.62,.7,fbm(u,90.,2));}
   vec4 A(vec2 u){vec3 v=lo(u); vec3 p=mix(vec3(.235,.215,.180),vec3(.365,.325,.262),v.y)*(.62+.72*fbm(u,18.,5)); p*=mix(.52,1.,S(.01,.07,v.x)); vec3 t=mix(vec3(.215,.165,.112),vec3(.325,.255,.175),fbm(u+.2,22.,5)); float k=max(tie(u),1.-S(.0,.05,v.x)); return vec4(mix(p,t,k*.85),mix(.66+.2*v.y,.97,k));}` },
  tierra: { esc: 3.6, fuerza: 4, glsl: `
   float pie(vec2 u){vec3 v=vor(u,22.,.9); float s=step(.72,v.y); return s*S(.42,.12,v.z)*(.5+.5*v.y);}
   float H(vec2 u){return .42+.26*fbm(u,6.,6)+.10*fbm(u,64.,3)+.30*pie(u);}
   vec4 A(vec2 u){vec3 c=mix(vec3(.245,.185,.122),vec3(.40,.318,.218),fbm(u,5.,6)); c*=.70+.6*fbm(u+.4,48.,4); float p=pie(u); c=mix(c,vec3(.36,.33,.28)*(.6+.6*h1(floor(u*22.),22.)),S(.02,.2,p)); return vec4(c,.97-.12*p);}` },
  arena: { esc: 5.0, fuerza: 2.6, glsl: `
   float on(vec2 u){float w=fbm(u,4.,4); return .5+.5*sin((u.y*26.+w*4.2+.6*sin(u.x*6.2832))*6.2832);}
   float H(vec2 u){return .4+.055*on(u)*S(.45,.7,fbm(u+.2,2.,3))+.30*fbm(u,5.,5)+.06*fbm(u,100.,2);}
   vec4 A(vec2 u){vec3 c=mix(vec3(.42,.345,.245),vec3(.56,.475,.350),fbm(u,4.,5)); c*=.82+.34*fbm(u,90.,2); c=mix(c,vec3(.27,.235,.18),S(.66,.72,fbm(u+.5,50.,3))*.6); return vec4(c,.96);}` },
  bronce: { esc: 1.0, fuerza: 1.6, glsl: `
   float H(vec2 u){return .5+.30*fbm(u,7.,2)+.05*fbm(u,50.,2);}
   vec4 A(vec2 u){float p=S(.46,.80,fbm(u,4.,6)); vec3 c=mix(vec3(.50,.315,.145),vec3(.130,.100,.062),p*.75); c=mix(c,vec3(.12,.18,.14),S(.66,.80,fbm(u+.3,9.,5))*.5); return vec4(c*(.80+.4*fbm(u,40.,3)),mix(.38,.66,p));}` },
  tela: { esc: 1.2, fuerza: 1.4, glsl: `
   float H(vec2 u){return .5+.10*sin(u.x*6.2832*90.)*sin(u.y*6.2832*90.)+.5*fbm(u,6.,4);}
   vec4 A(vec2 u){float f=fract(u.x*3.); float r=S(.10,.13,f)*S(.36,.33,f)+.6*S(.42,.44,f)*S(.50,.48,f); vec3 c=mix(vec3(.44,.355,.245),vec3(.235,.070,.040),r); c*=.62+.7*fbm(u,8.,5); c*=.9+.2*n(u*200.,200.); return vec4(c,.95);}` },
  paja: { esc: 1.3, fuerza: 4, glsl: `
   float H(vec2 u){float a=fbm(vec2(u.x+.15*fbm(u,4.,2),u.y*.0625),64.,3),b=fbm(vec2(u.x*.0625,u.y+.15*fbm(u+.3,4.,2)),64.,3); return max(a,b*.95)+.3*fbm(u,5.,3)*.5;}
   vec4 A(vec2 u){float h=H(u); vec3 c=mix(vec3(.17,.115,.055),vec3(.52,.40,.215),S(.42,.85,h)); return vec4(c*(.75+.5*fbm(u,9.,3)),.93);}` },
};
// Las de campo solo se pintan si la partida llega a Ísmaro
export const DEFS3 = {
  hierba: { esc: 2.3, fuerza: 3.4, glsl: `
   float bri(vec2 u,float P,float a){ vec2 w=vec2(u.x+a*u.y+.05*fbm(u,6.,2),u.y); return fbm(vec2(w.x,w.y*.125),P,2); }
   float H(vec2 u){float a=bri(u,96.,1.),b=bri(u+.37,96.,-1.),c=bri(u+.61,64.,0.); return .30+.50*max(a,max(b,c))+.35*(fbm(u,7.,4)-.5);}
   vec4 A(vec2 u){float h=H(u); float g=fbm(u+.2,5.,5); vec3 v=mix(vec3(.085,.115,.030),vec3(.235,.270,.085),S(.45,.80,h)); vec3 s=mix(vec3(.20,.150,.075),vec3(.47,.395,.205),S(.45,.80,h)); vec3 c=mix(v,s,S(.42,.66,g)); c=mix(c,vec3(.175,.130,.085),S(.60,.72,fbm(u+.71,8.,4))*.75); return vec4(c*(.75+.5*fbm(u,30.,2)),.95);}` },
  roca: { esc: 4.2, fuerza: 9, glsl: `
   float gri(vec2 u,float P){vec2 w=u+(vec2(fbm(u,5.,4),fbm(u+.41,5.,4))-.5)*.20; return vor(vec2(w.x,w.y),P,.95).x;}
   float est(vec2 u){return fbm(vec2(u.x*.25+.0,u.y+.12*fbm(u,4.,3)),16.,4);}
   float H(vec2 u){float a=S(0.,.10,gri(u,4.)),b=S(0.,.06,gri(u+.3,9.)); return .20+.15*a+.05*b+.46*fbm(u,6.,6)+.42*(est(u)-.5)+.05*fbm(u,80.,2);}
   vec4 A(vec2 u){vec3 c=mix(vec3(.225,.205,.175),vec3(.435,.400,.345),fbm(u,5.,6)); c=mix(c,vec3(.36,.285,.20),S(.52,.74,fbm(u+.33,3.,5))*.7); c*=mix(.62,1.,S(0.,.06,gri(u,4.)))*mix(.84,1.,S(0.,.05,gri(u+.3,9.)))*(.72+.56*est(u)); float l=S(.58,.66,fbm(u+.8,11.,5)); c=mix(c,vec3(.33,.335,.235),l*.55); c=mix(c,vec3(.46,.30,.10),S(.68,.72,fbm(u+.15,17.,4))*.6); return vec4(c*(.75+.5*fbm(u,50.,3)),.90);}` },
  cana: { esc: 1.7, fuerza: 5, glsl: `
   float heb(vec2 u){vec2 w=vec2(u.x+.030*fbm(u,3.,3),u.y); return .55*fbm(vec2(w.x,w.y*.03125),96.,2)+.45*fbm(vec2(w.x+.4,w.y*.0625),48.,3);}
   float haz(vec2 u){float N=9.; float x=u.x*N+.35*sin(u.y*6.2832+h1(vec2(floor(u.x*N),2.),N)*6.); float f=fract(x); return sqrt(max(0.,1.-pow(abs(f*2.-1.),3.)));}
   float H(vec2 u){return .62*heb(u)+.22*haz(u)+.22*fbm(u,6.,3);}
   vec4 A(vec2 u){float h=heb(u); vec3 c=mix(vec3(.125,.095,.055),vec3(.50,.405,.245),S(.30,.72,h)); c=mix(c,vec3(.29,.275,.235)*(.55+.9*h),S(.40,.68,fbm(u+.5,3.,4))*.75); c*=mix(.55,1.05,haz(u)); return vec4(c*(.72+.55*fbm(u,8.,4)),.96);}` },
};
// La isla del loto: cortezas, sillares con musgo, suelo de hojas y hierba tierna
export const DEFS4 = {
  corteza: { esc: 1.3, fuerza: 6, glsl: `
   float gri(vec2 u){vec2 w=vec2(u.x+.05*fbm(u,5.,4),u.y*.25); return vor(w,9.,.95).x;}
   float H(vec2 u){float g=S(0.,.16,gri(u)); return .18+.44*g+.26*fbm(vec2(u.x,u.y*.25),24.,5)+.10*fbm(u,60.,2);}
   vec4 A(vec2 u){float g=S(0.,.14,gri(u)); vec3 c=mix(vec3(.21,.165,.115),vec3(.40,.345,.265),fbm(vec2(u.x,u.y*.5),12.,5)); c*=mix(.42,1.,g); float m=S(.50,.70,fbm(u+.37,3.,5)); c=mix(c,vec3(.135,.180,.060)*(.6+.8*fbm(u,40.,3)),m*.80); c=mix(c,vec3(.42,.43,.36),S(.66,.72,fbm(u+.71,9.,4))*.6); return vec4(c,.92);}` },
  palmera: { esc: 1.3, fuerza: 6, glsl: `
   float ani(vec2 u){return fract(u.y*7.+.10*sin(u.x*6.2832*2.)+.30*fbm(u,6.,3));}
   float H(vec2 u){float a=ani(u); return .22+.42*S(0.,.14,a)*(1.-.55*a)+.22*fbm(vec2(u.x,u.y*.25),48.,4)+.08*fbm(u,70.,2);}
   vec4 A(vec2 u){float a=ani(u); vec3 c=mix(vec3(.235,.190,.140),vec3(.415,.360,.280),fbm(vec2(u.x,u.y*.25),32.,4)); c*=mix(.40,1.,S(0.,.16,a))*(1.05-.25*a); c=mix(c,vec3(.17,.20,.085),S(.56,.74,fbm(u+.4,3.,4))*.55); return vec4(c,.93);}` },
  musgo: { esc: 4.0, fuerza: 5.5, glsl: `
   vec4 blo(vec2 u){ u+= (vec2(fbm(u,6.,3),fbm(u+.37,6.,3))-.5)*.035; float F=5.; float y=u.y*F, fi=floor(y); float N=2.+floor(h1(vec2(fi,3.),F)*2.); float x=u.x*N+h1(vec2(fi,9.),F); float ci=floor(x); vec2 f=vec2(fract(x),fract(y)); vec2 b=vec2(min(f.x,1.-f.x)/N*F,min(f.y,1.-f.y)); float d=length(max(vec2(.12)-b,0.)); return vec4(1.-S(.0,.12,d),mod(ci,N)+fi*7.,min(b.x,b.y),fi);}
   float mu(vec2 u){vec4 b=blo(u); return S(.46,.62,fbm(u+.21,4.,5)+.20*(1.-b.x));}
   float H(vec2 u){vec4 b=blo(u); float s=b.x*(.56+.20*h1(vec2(b.y,1.),97.)+.20*fbm(u+.2,7.,4))-.16*S(.60,.75,fbm(u+.6,30.,3))*b.x; float m=mu(u); return mix(s,max(s*.8,.34)+.24*fbm(u,40.,4),m*.8)+.08*fbm(u,60.,2);}
   vec4 A(vec2 u){vec4 b=blo(u); vec3 c=mix(vec3(.245,.232,.200),vec3(.375,.352,.300),h1(vec2(b.y,2.),97.)); c*=.60+.76*fbm(u,14.,5); c=mix(c,vec3(.10,.10,.082),S(.50,.76,fbm(u+.11,3.,4))*.45); c*=mix(.34,1.,b.x); c=mix(c,vec3(.43,.42,.35),S(.66,.70,fbm(u+.5,12.,4))*.35); vec3 g=mix(vec3(.075,.105,.028),vec3(.200,.250,.070),fbm(u,36.,4)); return vec4(mix(c,g,mu(u)*.88),.92);}` },
  hojarasca: { esc: 2.6, fuerza: 3.6, glsl: `
   // hojas caídas: cada celda suelta una, con su giro y su tamaño; x = altura, y = tono, z = dentro
   vec3 capa(vec2 u,float P,float s){ vec2 q=u*P,i=floor(q),f=fract(q); vec3 r=vec3(0.); for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){ vec2 g=vec2(b,a); float k=h1(i+g+s,P); vec2 c=g+.5+(h2(i+g+s+3.,P)-.5)*.9-f; float an=h1(i+g+s+7.,P)*6.2832; vec2 l=vec2(cos(an)*c.x+sin(an)*c.y,cos(an)*c.y-sin(an)*c.x); float L=.52+.36*h1(i+g+s+11.,P),x=l.x/L,w=.24*L*(1.-x*x)*(1.+.5*x)*1.5; float d=1.-abs(l.y)/max(w,.001); if(abs(x)<1.&&d>0.&&k>r.x&&k>.30){ float ner=S(.0,.10,abs(l.y)/L); r=vec3(k,h1(i+g+s+19.,P),S(0.,.22,d)*(.55+.45*ner)); } } return r; }
   float sue(vec2 u){return fbm(u,7.,6);}
   float H(vec2 u){vec3 a=capa(u,15.,0.),b=capa(u+.13,21.,31.); float s=.22+.22*sue(u)+.06*fbm(u,80.,2); float k=S(.34,.60,fbm(u+.6,4.,4)+.10); s=mix(s,max(s,.30+.16*b.x*b.z),step(.01,b.x)*k); return mix(s,max(s,.42+.20*a.x*a.z),step(.01,a.x)*k);}
   vec4 A(vec2 u){vec3 a=capa(u,15.,0.),b=capa(u+.13,21.,31.); vec3 t=mix(vec3(.120,.088,.056),vec3(.235,.178,.115),sue(u)); t*=.75+.5*fbm(u+.4,50.,3); t=mix(t,vec3(.100,.130,.040),S(.52,.72,fbm(u+.13,4.,5))*.7); float k=S(.34,.60,fbm(u+.6,4.,4)+.10);
    vec3 h=mix(vec3(.190,.118,.058),vec3(.390,.285,.145),b.y); h=mix(h,vec3(.180,.200,.070),step(.80,b.y)); t=mix(t,h*mix(.40,1.,b.z),step(.01,b.x)*k*.92); h=mix(vec3(.230,.140,.066),vec3(.450,.340,.180),a.y); h=mix(h,vec3(.215,.235,.085),step(.82,a.y)); t=mix(t,h*mix(.42,1.,a.z),step(.01,a.x)*k*.95); return vec4(t*(.85+.3*fbm(u,24.,3)),.93);}` },
  verde: { esc: 2.3, fuerza: 3.4, glsl: `
   float bri(vec2 u,float P,float a){ vec2 w=vec2(u.x+a*u.y+.05*fbm(u,6.,2),u.y); return fbm(vec2(w.x,w.y*.125),P,2); }
   float H(vec2 u){float a=bri(u,96.,1.),b=bri(u+.37,96.,-1.),c=bri(u+.61,64.,0.); return .30+.50*max(a,max(b,c))+.35*(fbm(u,7.,4)-.5);}
   vec4 A(vec2 u){float h=H(u); float g=fbm(u+.2,5.,5); vec3 v=mix(vec3(.050,.078,.020),vec3(.185,.255,.065),S(.45,.80,h)); vec3 s=mix(vec3(.090,.110,.030),vec3(.300,.320,.105),S(.45,.80,h)); vec3 c=mix(v,s,S(.42,.66,g)); c=mix(c,vec3(.120,.095,.060),S(.62,.74,fbm(u+.71,8.,4))*.7); return vec4(c*(.75+.5*fbm(u,30.,2)),.93);}` },
};
// Lo que solo hace falta en la cueva del cíclope: la corteza de un queso curado, con sus poros, sus manchas y la huella del cesto
export const DEFS5 = {
  queso: { esc: 1.0, fuerza: 1.5, glsl: `
   float poro(vec2 u){vec3 v=vor(u,26.,.9); return (1.-S(.10,.26,v.z))*step(.62,v.y);}
   float H(vec2 u){float ces=.5+.5*sin(u.x*6.2832*24.)*sin(u.y*6.2832*14.); return .62+.10*fbm(u,8.,4)+.05*fbm(u,40.,3)+.05*ces-.30*poro(u);}
   vec4 A(vec2 u){vec3 c=mix(vec3(.42,.36,.27),vec3(.60,.53,.41),fbm(u,5.,5)); c*=.80+.40*fbm(u+.3,22.,4); c=mix(c,vec3(.33,.21,.10),S(.54,.76,fbm(u+.6,6.,4))*.55); c=mix(c,vec3(.66,.63,.55),S(.58,.74,fbm(u+.15,9.,4))*.45); c*=1.-.50*poro(u); return vec4(c,.72+.16*fbm(u,12.,3));}` },
};
// La casa de Circe: piedra labrada y pulida, estuco fino, mármol veteado y plata
export const DEFS6 = {
  canteria: { esc: 3.6, fuerza: 3.0, glsl: `
   vec4 blo(vec2 u){ float F=6.; float y=u.y*F, fi=floor(y); float x=u.x*3.+.5*mod(fi,2.); float ci=floor(x); vec2 f=vec2(fract(x),fract(y)); vec2 b=vec2(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y)); float d=min(b.x,b.y); return vec4(S(.008,.030,d),mod(ci,3.)+fi*7.,d,fi);}
   float H(vec2 u){vec4 b=blo(u); return b.x*(.60+.05*h1(vec2(b.y,1.),97.))+.08*fbm(u,10.,5)-.05*S(.68,.80,fbm(u+.6,34.,3));}
   vec4 A(vec2 u){vec4 b=blo(u); float id=h1(vec2(b.y,2.),97.); vec3 c=mix(vec3(.46,.42,.345),vec3(.56,.52,.44),id); c=mix(c,vec3(.50,.42,.36),S(.55,.85,h1(vec2(b.y,8.),97.))*.6); float ve=abs(fbm(u+.2*id,5.,6)-.5); c*=.90+.22*fbm(u,16.,5); c*=1.-.20*(1.-S(.0,.035,ve)); c*=mix(.50,1.,b.x); return vec4(c,.60+.14*fbm(u,9.,3));}` },
  estuco: { esc: 3.0, fuerza: 1.3, glsl: `
   float raya(vec2 u){return 1.-S(.0,.010,abs(fbm(u+.4,3.,6)-.5));}
   float H(vec2 u){return .62+.16*fbm(u,5.,4)+.05*fbm(u,42.,3)-.10*raya(u)*S(.50,.62,fbm(u,2.,3));}
   vec4 A(vec2 u){vec3 c=mix(vec3(.50,.455,.375),vec3(.60,.555,.465),fbm(u,4.,5)); c*=.90+.22*fbm(u+.3,20.,4); c=mix(c,vec3(.40,.33,.25),S(.60,.82,fbm(u+.7,3.,5))*.35); c*=1.-.30*raya(u)*S(.50,.62,fbm(u,2.,3)); return vec4(c,.66+.14*fbm(u,8.,3));}` },
  marmol: { esc: 2.4, fuerza: 0.5, glsl: `
   float ven(vec2 u){float w=fbm(u+.21,3.,6); return 1.-S(.0,.030,abs(fbm(u+vec2(w*.35,w*.2),3.,6)-.5));}
   float H(vec2 u){return .60+.05*fbm(u,6.,4)+.02*fbm(u,50.,2);}
   vec4 A(vec2 u){vec3 c=mix(vec3(.54,.52,.47),vec3(.64,.62,.57),fbm(u,5.,5)); c=mix(c,vec3(.33,.315,.30),ven(u)*.60); c=mix(c,vec3(.46,.42,.35),S(.55,.8,fbm(u+.5,4.,4))*.35); return vec4(c,.26+.24*fbm(u+.1,7.,4));}` },
  plata: { esc: 1.0, fuerza: 1.2, glsl: `
   float H(vec2 u){return .5+.26*fbm(u,7.,2)+.04*fbm(u,50.,2);}
   vec4 A(vec2 u){float p=S(.50,.84,fbm(u,4.,6)); vec3 c=mix(vec3(.64,.66,.70),vec3(.20,.20,.22),p*.7); return vec4(c*(.86+.28*fbm(u,40.,3)),mix(.26,.52,p));}` },
};
export const ESCALA = Object.fromEntries(Object.entries({ ...DEFS, ...DEFS3, ...DEFS4, ...DEFS5, ...DEFS6 }).map(([k, d]) => [k, d.esc]));

// Con la imagen nueva no se pinta nada de esto: cada textura es solo un nombre, y real.js pone en su sitio la fotografía
export const NUEVA = { on: false }, DE = {}; for (const [c, D] of [['', DEFS], [true, DEFS3], ['isla', DEFS4], ['queso', DEFS5], ['palacio', DEFS6]]) for (const k in D) DE[k] = c;
const YA = {}, NOM = {}, vacia = (k) => { const t = new THREE.Texture(); t.name = k; return t; }; // las de campo sirven a varios cantos: se pintan una vez
const JUEGO = (campo) => (campo === 'isla' ? DEFS4 : campo === 'queso' ? DEFS5 : campo === 'palacio' ? DEFS6 : campo ? DEFS3 : DEFS);
export function pintaTexturas(renderer, tam, campo = false, aqui = false) {
  if (NUEVA.on && !aqui) return NOM[campo] ||= Object.fromEntries(Object.keys(JUEGO(campo)).map((k) => [k, { color: vacia(k), normal: vacia(k) }]));
  if (YA[campo]) return YA[campo];
  const esc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; esc.add(q);
  const vs = 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}';
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()), sal = {}, antes = renderer.getRenderTarget(), tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  let sem = campo === 'isla' ? 31 : campo ? 11 : 1;
  for (const [k, d] of Object.entries(JUEGO(campo))) {
    const T = k === 'bronce' || k === 'tela' || k === 'plata' ? tam / 2 : tam;
    const hacer = (main, srgb) => {
      const rt = new THREE.WebGLRenderTarget(T, T, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: aniso, depthBuffer: false });
      q.material = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: COMUN + d.glsl + main, uniforms: { uSem: { value: sem * 3.7 }, uPx: { value: 1 / T } }, depthTest: false, depthWrite: false });
      renderer.setRenderTarget(rt); renderer.render(esc, cam); q.material.dispose(); return rt.texture;
    };
    // El color se guarda con raíz cuadrada para no perder tonos oscuros; el material lo deshace.
    const color = hacer('void main(){vec4 c=A(vUv); gl_FragColor=vec4(sqrt(clamp(c.rgb,0.,1.)),c.a);}');
    const normal = hacer(`uniform float uPx; void main(){float e=uPx*1.5; float a=H(vUv+vec2(e,0.)),b=H(vUv-vec2(e,0.)),c=H(vUv+vec2(0.,e)),f=H(vUv-vec2(0.,e)),h=H(vUv);
      vec3 N=normalize(vec3((b-a),(f-c),e*2.*${(24 / d.fuerza).toFixed(3)})); float cav=clamp(.5+(h-.25*(a+b+c+f))*6.+.6*(h-.55),0.,1.); gl_FragColor=vec4(N*.5+.5,cav);}`);
    color.name = normal.name = k; sal[k] = { color, normal }; sem++; /* el nombre dice qué fotografía le toca en la imagen nueva */
  }
  renderer.setRenderTarget(antes); renderer.toneMapping = tm; q.geometry.dispose(); YA[campo] = sal;
  return sal;
}
