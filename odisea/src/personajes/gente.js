// Gente nueva: articulaciones que giran repartiendo el esfuerzo, músculo que se marca, dedos del pie que doblan,
// y piel, ojos, pelo, tela y cuero con otra luz. Todo cuelga de un interruptor (GENTE.on) y de la marca REAL del material.
import { REPOSO as R } from '../datos/personajes.js';

export const GENTE = { on: false };
const f = (x) => x.toFixed(5), v = (a) => `vec3(${a.map(f).join(',')})`;

// ------------------------------------------------------------------ articulaciones, vértice a vértice
// uArt: [brazo izq, brazo der, pierna izq, pierna der]. Brazo: giro de muñeca, giro de hombro, flexión de codo, flexión de muñeca.
// Pierna: dedos del pie, giro de cadera, flexión de rodilla, gemelo.
export const ART_PARS = /* glsl */`
#ifdef REAL
uniform vec4 uArt[4],uFalda; varying vec3 vVol;
const vec3 rHO=${v(R.hombro)},rCO=${v(R.codo)},rMU=${v(R.muneca)},rMS=${v(R.muslo)},rRO=${v(R.rodilla)},rTO=${v(R.tobillo)},rDE=${v(R.dedos)};
mat4 torno(vec3 c,vec3 a,float g){ float s=sin(g),k=cos(g),t=1.-k; mat3 m=mat3(t*a.x*a.x+k,t*a.x*a.y+s*a.z,t*a.x*a.z-s*a.y, t*a.x*a.y-s*a.z,t*a.y*a.y+k,t*a.y*a.z+s*a.x, t*a.x*a.z+s*a.y,t*a.y*a.z-s*a.x,t*a.z*a.z+k); vec3 d=c-m*c; return mat4(vec4(m[0],0.),vec4(m[1],0.),vec4(m[2],0.),vec4(d,1.)); }
vec3 enTramo(vec3 p,vec3 a,vec3 b,out float t){ vec3 d=b-a; t=clamp(dot(p-a,d)/dot(d,d),0.,1.); return a+d*t; }
float cerca2(vec3 p,vec3 c){ vec3 d=p-c; return dot(d,d); }
bool es(float a,float b){ return abs(a-b)<.5; }
#endif
`;
export const ART_NORMAL = /* glsl */`
#if defined(REAL)&&defined(USE_SKINNING)
 float ld=position.x>=0.?1.:-1.; vec3 pos0=position; float hb=ld>0.?5.:8., hm=ld>0.?11.:14.; vec4 aB=ld>0.?uArt[0]:uArt[1], aP=ld>0.?uArt[2]:uArt[3]; vec3 esq=vec3(ld,1.,1.);
 vec4 kB=vec4(0.),kP=vec4(0.),kT=vec4(0.); float kM=0.; mat4 G[4]; float tB,tA,tM,tP; vec3 cA,cL; {
  vec3 q=vec3(abs(position.x),position.yz); vec3 c1=enTramo(q,rHO,rCO,tB),c2=enTramo(q,rCO,rMU,tA); cA=cerca2(q,c1)<cerca2(q,c2)?c1:c2; if(tA>=1.){ float tt; cA=enTramo(q,rMU,rMU+(rMU-rCO)*.5,tt); }
  vec3 c3=enTramo(q,rMS,rRO,tM),c4_=enTramo(q,rRO,rTO,tP); cL=q.y>rRO.y?c3:c4_; cA*=esq; cL*=esq; }
 vec3 eB=normalize((rCO-rHO)*esq), eA=normalize((rMU-rCO)*esq), eM=normalize((rRO-rMS)*esq);
 for(int i=0;i<4;i++){ float b=skinIndex[i],w=skinWeight[i]; G[i]=mat4(1.); if(w<=0.) continue;
  if(es(b,hb+1.)){ kB[i]=w; G[i]=torno(rCO*esq,eA,aB.x*(smoothstep(0.,1.,tA*.94+.03)-.55)); }
  else if(es(b,hb)){ kB[i]=w; G[i]=torno(rHO*esq,eB,aB.y*(mix(.12,1.,smoothstep(.02,.85,tB))-1.)); }
  else if(es(b,hb+2.)) kB[i]=w;
  else if(es(b,hm)){ kP[i]=w; G[i]=torno(rMS*esq,eM,aP.y*(mix(.25,1.,smoothstep(.0,.8,tM))-1.)); }
  else if(es(b,hm+1.)) kP[i]=w;
  else if(es(b,hm+2.)){ kP[i]=w; if(aP.x!=0.) G[i]=torno(rDE*vec3(ld,1.,1.)+vec3(0.,.006,-.020),vec3(1.,0.,0.),aP.x*smoothstep(-.034,.012,position.z-rDE.z+.012)); }
  else if(b<4.5||(b>16.5&&b<18.5)) kT[i]=w;
  else if(b>22.5&&b<24.5){ float de=b<23.5?1.:0.; vec2 d=de>.5?uFalda.xy:uFalda.zw; G[i]=torno(vec3(0.,1.02,mix(-.072,.120,de)),vec3(1.,0.,0.),-mix(d.y,d.x,smoothstep(-.11,.11,position.x))); } } /* cada muslo empuja su lado de la falda */
 mat4 skinMatrix=boneMatX*G[0]*skinWeight.x+boneMatY*G[1]*skinWeight.y+boneMatZ*G[2]*skinWeight.z+boneMatW*G[3]*skinWeight.w;
 mat3 giroP=mat3(skinMatrix); if(max(max(skinWeight.x,skinWeight.y),max(skinWeight.z,skinWeight.w))<.995){ for(int k=0;k<3;k++) giroP=giroP*(mat3(1.5)-.5*(transpose(giroP)*giroP)); }
 if(aMat.x>.5&&aMat.x<1.5&&aUv.x+aUv.y>.002&&position.y>1.46){ vec3 cv=vec3(0.,clamp(position.y,1.585,1.675),.018); vVol=normalize((position-cv)*vec3(1.,.8,1.)); objectNormal=normalize(mix(objectNormal,vVol,.62)); } else vVol=objectNormal;
 float pli=0.; if(aMat.x>2.5&&aMat.x<3.5&&skinIndex.x>26.5&&skinIndex.x<38.5){ /* pliegues que nacen en el hombro y se abren al caer */
  float ba=smoothstep(1.46,.75,position.y), fx=position.x*mix(1.25,1.,ba), f1=fx*46.+1.3*sin(position.y*3.1), f2=fx*83.+2.+.9*sin(position.y*5.3+1.); pli=ba*(.0125*sin(f1)+.0050*sin(f2)); objectNormal=normalize(objectNormal-vec3(1.,0.,0.)*ba*(.0125*46.*cos(f1)+.0050*83.*cos(f2))*.85); }
 vec3 nor0=objectNormal; objectNormal=giroP*objectNormal; vVol=normalMatrix*(giroP*vVol);
#else
 #ifdef REAL
 vVol=normalMatrix*objectNormal;
 #endif
#include <skinnormal_vertex>
#endif
`;
export const ART_POSICION = /* glsl */`
#if defined(REAL)&&defined(USE_SKINNING)
 { float b=kB.x+kB.y+kB.z+kB.w, l=kP.x+kP.y+kP.z+kP.w, t=kT.x+kT.y+kT.z+kT.w, r=max(0.,1.-b-l-t); vec3 cT=vec3(0.,position.y,-.008); if(b>0.) cT=mix(cT,cA,smoothstep(0.,.12,b)); if(l>0.) cT=mix(cT,cL,smoothstep(0.,.12,l));
  vec3 c=cA*b+cL*l+cT*t+position*r, p=position+normal*pli;
  if(aMat.x<.5){ // el músculo se marca al doblar
   float fx=smoothstep(.35,1.9,aB.z), fr=nor0.z; p+=nor0*(.0085*fx*sin(3.1416*clamp((tB-.18)/.78,0.,1.))*smoothstep(.0,.8,fr)*min(1.,b))*step(1.,b+.02);
   float ge=aP.w; p+=nor0*(.0055*ge*sin(3.1416*clamp((tP-.02)/.52,0.,1.))*smoothstep(.0,.8,-nor0.z))*step(1.,l+.02); }
  transformed=(skinMatrix*vec4(c,1.)).xyz+giroP*(p-c); }
#else
#include <skinning_vertex>
#endif
`;

// ------------------------------------------------------------------ piel, ojos, pelo, tela y cuero (dentro de PATRON, en modelo.js)
export const PIEL_REAL = /* glsl */`
  #ifdef REAL
  { vec3 a=vec3(abs(q.x),q.y,q.z), k1=(a-vec3(0.,1.622,.140))/vec3(.018,.022,.030), k2=(a-vec3(.047,1.626,.095))/vec3(.028,.024,.045), k3=(a-vec3(.080,1.645,.010))/vec3(.016,.040,.034), k4=(a-vec3(0.,1.70,.11))/vec3(.05,.030,.06); float cb=smoothstep(1.50,1.56,q.y), nar=exp(-dot(k1,k1)), mej=exp(-dot(k2,k2)), ore=exp(-dot(k3,k3)), fre=exp(-dot(k4,k4)); gOre=ore*cb;
   float rj=cb*(nar*.42+mej*.34*(.4+1.1*m.w)+ore*.55); bas*=mix(vec3(1.),vec3(1.08,.84,.78),rj*.62); bas*=mix(vec3(1.),vec3(1.05,1.02,.90),fre*cb*.5);
   float gr1=cb>.5?0.:miembro; vec4 pc=r4(q*vec3(52.,38.,52.)); bas*=mix(vec3(1.),mix(vec3(1.03,.94,.91),vec3(.95,1.0,.99),smoothstep(.35,.65,pc.w)),.7); /* rojeces y claros bajo la piel */
   float ba=vOjo.y*cb; vec4 pu=c4(q*vec3(760.,760.,760.)); bas=mix(bas,bas*vec3(.46,.43,.43)+uPal[1]*.30,ba*(.55+.45*smoothstep(.55,.25,pu.w))); /* la raíz de la barba y del pelo oscurece la piel */
   #if DETALLE>1
   vec4 p1=c4(q*vec3(560.)+m.xyz*.3); float cp=cb>.5?1.:.55; gr+=p1.xyz*(560.*.000055*cp); bas*=.93+.09*p1.w; rug+=.10*(1.-p1.w)-.04;
   #endif
   rug-=cb*(nar*.13+fre*.12+mej*.03)+.02; rug=max(rug+.06+.20*ba-.02*cb,.34); espec=min(espec*1.10,1.2)*(1.-.85*ba)*(.72+.45*m.w); }
  #endif
`;
export const OJO_REAL = /* glsl */`
  #ifdef REAL
  { float bl=smoothstep(.375-w,.375+w,r); bas*=mix(1.,.80,bl); bas=mix(bas,bas*vec3(1.05,.86,.80),bl*smoothstep(.45,1.0,abs(o.x))); /* el blanco no es blanco, y el párpado le hace sombra */
   bas*=mix(1.,.30,smoothstep(.10,.52,o.y))*mix(1.,.62,smoothstep(.45,1.05,abs(o.x))); gOjo=mix(1.,.25,smoothstep(.22,.55,o.y)); rug=.045; }
  #endif
`;
export const PELO_REAL = /* glsl */`
 else if(mt==1&&vPiel.x+vPiel.y>.002){ // mechón de hebras sueltas: cada una con su tono, su largo y su punta
  float X=vPiel.x*32., id=floor(X), u=clamp((X-id-.04)/.92,0.,1.), v=vPiel.y; const float N=8.; float lj=clamp(1.7-fwidth(u)*N*1.3,0.,1.), bo=abs(2.*u-1.);
  vec4 on=r4(vec3(id*3.7,v*2.6+id,id*1.3)), od=r4(vec3(q.x*42.,q.y*30.,q.z*42.)); float s=u*N+.42*sin(u*19.+id*2.7)+.22*sin(u*47.+id*5.1+v*3.)+(on.w-.5)*2.8*v, fi=floor(s), fs=fract(s)-.5, a=h31(vec3(id,fi,1.)), a2=h31(vec3(id,fi,7.));
  float an=mix(.52,.14,smoothstep(.30,1.,v)), lar=.62+.42*a, he=smoothstep(an,an*.40,abs(fs))*smoothstep(lar,lar-.14,v), re=smoothstep(.86,.42,v+bo*bo*.45);
  gAlfa=mix(smoothstep(1.02,.62,v*.72+bo*bo*.42),max(he,re),lj); float hu=mix(1.,.34,(1.-he)*lj);
  bas*=hu*mix(1.,mix(.62,1.45,a),lj)*mix(.50,1.12,smoothstep(0.,.55,v))*mix(.62,1.25,od.w); bas=mix(bas,bas*1.45+vec3(.016,.009,.004),step(.78,a2)*.55*lj);
  hh=vec2(dFdx(s),dFdy(s))*(-8.*fs)*.00024*lj*medio; gHebra=normalize(vOjo+vec3(1e-5)+(od.xyz*.10+(a-.5)*.16*lj)); rug=.62; espec=.12; gPelo=mix(1.,.45+1.1*a2,lj)*hu; }
`;
export const PIELES_REAL = /* glsl */`
  #ifdef REAL
  { vec4 a1=r4(vec3(q.x*150.,q.y*46.,q.z*150.)), a2=r4(vec3(q.x*620.,q.y*120.,q.z*620.)+a1.xyz*.6), a3=r4(q*26.); float lu=dot(bas,vec3(.3,.6,.1)); bas=mix(vec3(lu)*vec3(1.10,1.,.86),bas,.60)*mix(.28,1.05,smoothstep(.30,.72,a1.w*.45+a2.w*.35+a3.w*.2)); gr=a2.xyz*vec3(620.,120.,620.)*.00016; gm=a1.xyz*vec3(150.,46.,150.)*.0011+a3.xyz*26.*.0018; rug=.9; espec=.25; } /* pelo corto de animal: gorros y penachos */
  #endif
`;
export const TELA_REAL = /* glsl */`
  #ifdef REAL
  if(vOjo.x<.9){ float lim=uSangre<0.?1.:0., so=smoothstep(.20,.62,a.w*.7+g.w*.3); bas*=mix(mix(.60,.94,lim),mix(1.10,1.04,lim),so); /* las diosas y los recién lavados, sin ronchas */ float lu=dot(bas,vec3(.3,.6,.1)); bas=mix(vec3(lu)*vec3(1.05,1.,.90),bas,.66)*.84; gm*=1.35; vec4 mo=r4(q*4.3+2.); bas*=mix(vec3(1.),vec3(1.10,1.03,.88),smoothstep(.45,.7,mo.w)*.8*(1.-lim*.8)); rug=min(rug+.03,1.); espec=.35; }
  #endif
`;
export const LUZ_PIEL = /* glsl */`
 #ifdef REAL
 if(vMat<.5){ // la luz entra, se tiñe y sale un poco más allá; brillo doble (piel y grasa) y vello a contraluz
  float nl=dot(geometryNormal,directLight.direction), nv=clamp(dot(geometryNormal,geometryViewDir),0.,1.); vec3 k=vec3(.32,.20,.14), w=clamp((nl+k)/(1.+k),0.,1.); w=w*w; vec3 dif=directLight.color*BRDF_Lambert(material.diffuseColor);
  reflectedLight.directDiffuse+=max(w-clamp(nl,0.,1.),vec3(0.))*dif*vec3(.95,.70,.58);
  vec3 hv=normalize(directLight.direction+geometryViewDir); float nh=clamp(dot(geometryNormal,hv),0.,1.), fr=.028+.972*pow(1.-clamp(dot(hv,geometryViewDir),0.,1.),5.); reflectedLight.directSpecular+=directLight.color*clamp(nl,0.,1.)*pow(nh,96.)*fr*1.3*gEspec;
  reflectedLight.directDiffuse+=pow(1.-nv,4.)*.22*clamp(nl*.6+.4,0.,1.)*dif; reflectedLight.directDiffuse+=gOre*clamp(-nl*.8+.2,0.,1.)*dif*vec3(1.6,.34,.16); }
 else if(vMat<1.5){ float gh=dot(gHebra,gHebra); vec3 nn=normalize(vVol); float nl=dot(nn,directLight.direction), wr=clamp(nl*.72+.28,0.,1.);
  if(gh>.5){ vec3 hv=normalize(directLight.direction+geometryViewDir); float th=dot(gHebra,hv)-.10+(gPelo-.8)*.10, s1=pow(max(1.-th*th,0.),110.), th2=dot(gHebra,hv)+.13, s2=pow(max(1.-th2*th2,0.),20.); reflectedLight.directSpecular+=directLight.color*wr*gPelo*(s1*.022+s2*.42*material.diffuseColor);
   float tl=pow(clamp(dot(-geometryViewDir,directLight.direction),0.,1.),6.); reflectedLight.directDiffuse+=directLight.color*tl*.30*material.diffuseColor; } }
 else
 #else
`;
