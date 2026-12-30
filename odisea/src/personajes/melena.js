// El pelo del león: capa corta que sigue la forma del cuerpo y melena de tiras con las hebras dibujadas una a una.
// Cada tira (tools/melena.mjs) trae lo ancho y lo largo en aHeb; aquí se reparte en hebras con su tono, su punta y su brillo.
import * as THREE from '../../vendor/three.min.js';
import { materialBestia } from './bestia.js';
const C = (c) => ({ value: new THREE.Color(c) });
// gr: relieve · gA: hueco entre hebras · gT: dirección de la hebra (para el brillo) · gP: cuánto brilla
const PINTA = `vec4 g=r4(q*4.),h=r4(q*24.); vec3 nR=normalize(cross(dFdx(vRest),dFdy(vRest))+1e-9); float cl=vHeb.w;
 if(cl>.25&&cl<.75){ /* tira de pelo */
  float u=vHeb.x, v=vHeb.y, sk=step(.56,cl), se=floor(vHeb.z*255.+.5), bo=abs(2.*u-1.); vec4 on=r4(vec3(se*1.7,v*1.5+se*.37,3.)), of=r4(vec3(u*5.+se*2.3,v*1.1,se*.91)); float s=(u+(on.w-.5)*.60*v)*17.+(of.w-.5)*2.6, fi=floor(s), fs=fract(s)-.5, a=h31(vec3(se,fi,1.)), b=h31(vec3(se,fi,5.)), s2=(u+(on.w-.5)*.60*v)*53.+a*9., f2=fract(s2)-.5, c=h31(vec3(se,floor(s2),9.));
  float sg=(u+(on.w-.5)*.60*v)*5.+(of.w-.5)*1.5+se*.31, ag=h31(vec3(se,floor(sg),13.)), lag=.60+.46*ag, vg=v/lag, ang=mix(.62,.08,smoothstep(.12,1.,vg)), heg=smoothstep(ang,ang*.55,abs(fract(sg)-.5))*smoothstep(1.,.90,vg); heg=max(heg,smoothstep(.46,.16,v+bo*bo*.22)); heg=mix(heg,smoothstep(1.02,.74,v+bo*bo*bo*.40+(ag-.5)*.22),clamp(fwidth(sg)*1.6-.45,0.,1.)); /* de lejos, el mechón entero: sin puntos sueltos */
  float pf=fwidth(u)*17., lj=clamp(1.5-pf*1.6,0.,1.), l2=clamp(1.4-pf*5.,0.,1.), lar=.50+.52*b, an=mix(.62,.10,smoothstep(.25,1.,v/(lar+.04))), he=smoothstep(an,an*.45,abs(fs)), den=smoothstep(.80,.40,v+bo*bo*.34+(of.w-.5)*.5);
  gA=mix(heg,max(he*smoothstep(lar,lar-.10,v),den*smoothstep(1.05,.80,bo+.3*(of.w-.5)))*smoothstep(-.25,.30,heg+(a-.5)*.7+.25*(1.-v)),lj)*smoothstep(0.,mix(.10,.22,sk),v-.02-mix(.12,.42,sk)*mix(ag,a,lj)); if(gA<.30) discard;
  float k=clamp(vCol.g+(a-.5)*.26*lj+(g.w-.5)*.30,0.,1.); bas=k<.5?mix(uCro,uCri,k*2.):mix(uCri,uCrc,k*2.-1.); bas=mix(bas,uCla*1.05,sk*smoothstep(.78,.96,k)); bas*=min(ma,1.5)*mix(.74,1.24,ag)*mix(1.,mix(.60,1.42,a),lj*.8)*mix(1.,mix(.72,1.26,c),l2)*mix(mix(.45,1.,sk),1.10,smoothstep(0.,.45,v))*(.80+.4*h.w); bas=mix(bas,bas*1.5+uCrc*.05,step(.84,b)*.55*lj); float me=smoothstep(.75,.69,q.y); bas=mix(bas,mix(uMan,uCla,clamp(vCol.g*2.-1.,0.,1.)*mix(.10,.55,me))*mix(.88,1.,me)*(.78+.24*g.w)*(.84+.3*a)*(.86+.30*k),sk*mix(mix(.80,.62,me),1.,smoothstep(.90,.30,v))); gC=sk; /* el corto nace del color de la piel y apenas se aclara en la punta */
  vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition); float ux=dFdx(u),uy=dFdy(u),de=ux*dFdy(v)-uy*dFdx(v); gT=normalize((py*ux-px*uy)*sign(de)+vec3(1e-9)); hB=vec2(dFdx(s),dFdy(s))*(-fs)*.0024*lj; rug=.70; gP=mix(1.,.35+1.3*b,lj)*smoothstep(.05,.5,v)*(1.-.6*sk); }
 else if(cl>.75){ bas=vec3(.50,.47,.41); rug=.5; } /* bigotes */
 else if(mt<1.5){ /* pelo corto: las hebras se alargan en la dirección en que crece */
  vec3 fl; float me=step(.5,mt); if(me>.5) fl=vec3(sign(vRest.x)*0.+.15,-1.,-.35); else { float cb=smoothstep(.44,.54,q.z)*smoothstep(.46,.54,q.y), pa=smoothstep(.42,.30,q.y); fl=mix(mix(vec3(.10,-.42,-1.),vec3(0.,-1.,-.12),pa),normalize(q-vec3(0.,.690,.860))+vec3(.25*step(.02,q.x),0.,-.25),cb); }
  fl=normalize(fl-nR*dot(fl,nR)); const float F=520.; float cr=clamp(1.6-length(fwidth(q))*150.,0.,1.); vec4 p=vec4(0.); for(int i=0;i<3;i++) p+=r4((q+h.xyz*.0016+fl*(float(i)-1.)*.0056)*F); p*=.3333; vec4 w=vec4(0.); for(int i=0;i<2;i++) w+=r4((q+h.xyz*.0040+fl*(float(i)-.5)*.0190)*95.); w*=.5; float st=(p.w-.5)*2.1*cr, mz=(w.w-.5)*1.9;
  if(me>.5){ float le=smoothstep(.0022,.0055,length(fwidth(q))), k=clamp(vCol.g*(1.+1.1*le)+(w.w-.5)*.8,0.,1.); /* de lejos ya no hay tiras: el volumen toma su color */ bas=(k<.5?mix(uCro,uCri,k*2.):mix(uCri,uCrc,k*2.-1.))*(.42+.40*le+.38*st+.3*mz); gr=w.xyz*95.*.0016+p.xyz*F*.0003; rug=.85; }
  else { float k=clamp(vCol.g+(g.w-.5)*.14+mz*.09+st*.07,0.,1.); bas=k<.5?mix(uOsc,uMan,k*2.):mix(uMan,uCla,k*2.-1.); bas*=mix(1.,min(ma,1.25),.55)*(.80+.36*g.w)*(1.+.46*st+.24*mz)*(1.+.22*(h.w-.5)); gr=p.xyz*F*.00046+w.xyz*95.*.00072+h.xyz*24.*.0009; rug=.80; vec4 e=r4(q*190.);
   float nz=smoothstep(.44,.56,vHeb.x), lb=smoothstep(.42,.60,vHeb.y+(p.w-.5)*.2), rj=smoothstep(.40,.62,vHeb.z+(p.w-.5)*.25); bas=mix(bas,vec3(.020,.015,.013),max(lb,rj)*.94); rug=mix(rug,.42,max(lb,rj)); /* labio y borde del ojo */
   if(nz>0.){ bas=mix(bas,mix(vec3(.030,.021,.019),vec3(.088,.050,.044),smoothstep(.35,.7,g.w))*(.62+.7*e.w)*min(ma,1.2),nz); gr=mix(gr,e.xyz*190.*.00060,nz); rug=mix(rug,.46,nz); } /* trufa */ gT=normalize((viewMatrix*vec4(fl,0.)).xyz); gP=0.; } }
 else if(mt<2.5){ float tr=smoothstep(.15,.6,vCol.g); vec4 e=r4(q*170.); bas=mix(vec3(.030,.021,.020),vec3(.40,.105,.090),tr)*min(ma,1.3)*(.66+.5*h.w)*(.75+.5*e.w); gr=h.xyz*24.*.0006+e.xyz*170.*.00038*(1.-tr); rug=mix(.44,.20,tr); }
 else if(mt<3.5){ vec4 p=r4(vec3(q.x*300.,q.y*190.,q.z*90.)); bas=mix(vec3(.70,.60,.42),vec3(.32,.22,.12),clamp((1.02-ma)*3.,0.,1.))*(.75+.4*p.w); rug=.26; }
 else { vec3 d=q-uOjo.xyz-uMira*uOjo.w*.95; float r=length(d)/uOjo.w; vec4 fb=r4(normalize(d+1e-6)*14.); bas=mix(uIri*(.55+.9*fb.w),uIri*vec3(1.35,1.15,.7),smoothstep(.75,.38,r)); bas=mix(bas,uIri*.16,smoothstep(.70,.86,r)); bas=mix(bas,vec3(.006,.005,.004),smoothstep(uPup*1.10,uPup*.92,r)); bas=mix(bas,vec3(.012,.008,.006),smoothstep(.90,1.02,r)); bas*=mix(1.,.45,smoothstep(.1,.8,d.y/uOjo.w)); gr=vec3(0.); rug=.04; bas+=uIri*uHechizo*smoothstep(.9,.5,r)*3.; }`;
const DECL = `uniform vec3 uMan,uOsc,uCla,uCri,uCro,uCrc,uIri,uMira; uniform vec4 uOjo; uniform float uPup,uHechizo; varying highp vec4 vHeb; float gA=1.,gP=0.,gC=0.; vec3 gT=vec3(0.); vec2 hB=vec2(0.); float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }`;
// Brillo de pelo: una raya clara que cruza la melena y otra ancha del color de la hebra; y la luz que la atraviesa a contraluz
const LUZ = `#include <lights_physical_pars_fragment>
void RE_Direct_Crin(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
 vec3 esp=reflectedLight.directSpecular; RE_Direct_Physical(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 if(gP>0.){ reflectedLight.directSpecular=esp; float nl=dot(geometryNormal,directLight.direction), wr=clamp(nl*.70+.30,0.,1.); vec3 hv=normalize(directLight.direction+geometryViewDir), dif=directLight.color*BRDF_Lambert(material.diffuseColor); reflectedLight.directDiffuse+=max(wr*wr-clamp(nl,0.,1.),0.)*dif*.9*(1.-.7*gC);
  float t1=dot(gT,hv)-.08+(gP-.8)*.10, s1=pow(max(1.-t1*t1,0.),90.), t2=dot(gT,hv)+.14, s2=pow(max(1.-t2*t2,0.),16.); reflectedLight.directSpecular+=directLight.color*wr*gP*(s1*.016+s2*.34*material.diffuseColor); float tl=pow(clamp(dot(-geometryViewDir,directLight.direction),0.,1.),5.); reflectedLight.directDiffuse+=directLight.color*tl*.34*(1.-.8*gC)*material.diffuseColor; } }
#undef RE_Direct
#define RE_Direct RE_Direct_Crin
`;
export function pelajeLeon({ man, osc, cla, cri, cro, crc, iri, ojo, mira, pup }) {
  const u = { uMan: C(man), uOsc: C(osc), uCla: C(cla), uCri: C(cri), uCro: C(cro), uCrc: C(crc), uIri: C(iri), uOjo: { value: new THREE.Vector4(...ojo) }, uMira: { value: new THREE.Vector3(...mira).normalize() }, uPup: { value: pup }, uHechizo: { value: 0 }, uMece: { value: new THREE.Vector3() } }, m = materialBestia('leon', u, DECL, PINTA), antes = m.onBeforeCompile; m.alphaToCoverage = true;
  m.onBeforeCompile = (s, r) => { antes(s, r); const v = (a, b) => { s.vertexShader = s.vertexShader.replace(a, b); }, f = (a, b) => { s.fragmentShader = s.fragmentShader.replace(a, b); };
    v('attribute vec4 aColor;', 'attribute vec4 aColor; attribute vec4 aHeb; varying highp vec4 vHeb; uniform vec3 uMece; uniform float uTiempo;');
    v('vCol=aColor;', 'vCol=aColor; vHeb=aHeb; if(aHeb.w>.25&&aHeb.w<.75){ float k=aHeb.y*aHeb.y, se=aHeb.z*40.; transformed+=k*(uMece*(.7+.6*fract(se*7.3))+vec3(sin(uTiempo*1.7+se+position.y*9.),0.,cos(uTiempo*1.3+se*1.7+position.y*7.))*.0045); }');
    f('diffuseColor.rgb=bas;', 'diffuseColor.rgb=bas; diffuseColor.a=clamp((gA-.30)*1.9,0.,1.);');
    f('#include <lights_physical_pars_fragment>', LUZ);
    f('gr*=uDetalle*', 'if(vHeb.w>.25){ vec3 r1=cross(dpy,normal),r2=cross(normal,dpx); float det=dot(dpx,r1); normal=normalize(abs(det)*normal-sign(det)*(hB.x*r1+hB.y*r2)); gr=vec3(0.); } gr*=uDetalle*');
  }; return m;
}
