// Descomprime las piezas esculpidas, las combina en modelos y les da material.
import { uBlason } from '../graficos/blasones.js';
import * as THREE from '../../vendor/three.min.js';
import { PARTES, BIN } from '../datos/personajes.js';
import { Esqueleto } from './esqueleto.js';

let piezas = null;
const integra = (b, o, n, c, dos) => { // deshace la codificación por diferencias
  const m = n * c, sal = dos ? new Uint16Array(m) : new Uint8Array(m);
  for (let k = 0; k < c; k++) { let v = 0; for (let i = 0; i < n; i++) { const q = o + k * n + i; if (dos) { const z = b[q] | (b[q + m] << 8); v = (v + ((z >>> 1) ^ -(z & 1))) & 0xffff; } else v = (v + b[q]) & 255; sal[i * c + k] = v; } }
  return sal;
};
export async function cargaPiezas() {
  if (piezas) return;
  const crudo = Uint8Array.from(atob(BIN), (c) => c.charCodeAt(0));
  const b = new Uint8Array(await new Response(new Blob([crudo]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  piezas = {};
  for (const p of PARTES) {
    const q = integra(b, p.p, p.v, 3, true), pos = new Float32Array(p.v * 3), n = integra(b, p.no, p.v, 3, true), nor = new Int16Array(p.v * 3);
    for (let i = 0; i < pos.length; i++) { pos[i] = p.min[i % 3] + q[i] / 65535 * (p.max[i % 3] - p.min[i % 3]); nor[i] = (n[i] - 1023) * 32; }
    piezas[p.n] = { v: p.v, mat: p.mat, pos, nor, x: p.x, col: integra(b, p.c, p.v, 4, false), idx: integra(b, p.i, p.v, 4, false), pes: integra(b, p.w, p.v, 4, false), t: p.t.map((n2, k) => integra(b, p.k[k], n2, 1, true)) };
  }
}

// Une varias piezas en una sola malla (una llamada de dibujo) con tres niveles de detalle.
const modelos = new Map();
export function geometria(lista) {
  const clave = lista.join('|'); if (modelos.has(clave)) return modelos.get(clave);
  const ps = lista.map((n) => { if (!piezas[n]) throw new Error('No existe la pieza ' + n); return piezas[n]; });
  const n = ps.reduce((a, p) => a + p.v, 0);
  const pos = new Float32Array(n * 3), nor = new Int16Array(n * 4), col = new Uint8Array(n * 4), idx = new Uint8Array(n * 4), pes = new Uint8Array(n * 4), mat = new Uint8Array(n * 4);
  const ind = [0, 1, 2].map((k) => new (n > 65535 ? Uint32Array : Uint16Array)(ps.reduce((a, p) => a + p.t[k].length, 0))), oi = [0, 0, 0]; let o = 0;
  for (const p of ps) {
    pos.set(p.pos, o * 3); col.set(p.col, o * 4); idx.set(p.idx, o * 4); pes.set(p.pes, o * 4);
    for (let i = 0; i < p.v; i++) for (let c = 0; c < 4; c++) { const q = (o + i) * 4 + c; if (c < 3) nor[q] = p.nor[i * 3 + c]; mat[q] = c ? (p.x ? p.x[i * 3 + c - 1] : 128) : p.mat; }
    for (let k = 0; k < 3; k++) { const t = p.t[k], s = ind[k]; for (let i = 0; i < t.length; i++) s[oi[k]++] = t[i] + o; }
    o += p.v;
  }
  const at = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nor, 4, true), aColor: new THREE.BufferAttribute(col, 4, true), aMat: new THREE.BufferAttribute(mat, 4), skinIndex: new THREE.BufferAttribute(idx, 4), skinWeight: new THREE.BufferAttribute(pes, 4, true) }; at.aMat.gpuType = THREE.FloatType;
  const r = ind.map((l) => { if (!l.length) return null; const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new THREE.BufferAttribute(l, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.5); return g; });
  r[1] ||= r[0]; r[2] ||= r[1]; modelos.set(clave, r); return r;
}

// ------------------------------------------------------------------ material
// Paleta por material: color, rugosidad y metal. Orden: piel, pelo, tela, tela2, cuero, bronce, iris, hueso, escamas, oro.
const RM = [[0.56, 0], [0.55, 0], [0.92, 0], [0.86, 0], [0.60, 0], [0.33, 1], [0.05, 0], [0.42, 0], [0.38, 1], [0.25, 0.80]];
const COL = ['#a37050', '#1a1210', '#6d6252', '#4a1a14', '#3a2417', '#8f6338', '#4a2c16', '#b9a884', '#80592f', '#d9ad5c'];
// Las rellena materiales.js para no crear una dependencia circular.
export const uMundoRef = {};
export const uGlobal = { uBorde: { value: 1 }, uTiempo: { value: 0 }, uDetalle: { value: 1 }, uRelleno: { value: 1 } };

// Ruido en una textura 3D con mipmaps: valor en alfa y pendiente en rgb. Al no calcular el relieve
// comparando píxeles vecinos no salen bloques, y de lejos se difumina solo en vez de centellear.
const uRuido = { get value() { return (this.t ||= hazRuido()); } };
function hazRuido() {
  const N = 48, C = 12, R = new Float32Array(C * C * C * 2); let s = 7; for (let i = 0; i < R.length; i++) { s = (s * 1103515245 + 12345) >>> 0; R[i] = (s >>> 8) / 16777216; }
  const v = new Float32Array(N * N * N), F = N / C, sv = (t) => t * t * t * (t * (t * 6 - 15) + 10), en = (x, y, z, o) => R[((z % C) * C + (y % C)) * C + (x % C) + o];
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) for (let c = 0; c < 2; c++) { const k = c ? 1 : F, X = x / k, Y = y / k, Z = z / k; if (c) { v[i] = v[i] * 0.86 + 0.14 * en(x * 5 + y * 7 + z, y * 3 + z * 11 + x, z * 7 + x * 3, C * C * C); break; } const a = X | 0, b = Y | 0, d = Z | 0, f = sv(X - a), g = sv(Y - b), h = sv(Z - d), l = (p, q, t) => p + (q - p) * t; v[i] = l(l(l(en(a, b, d, 0), en(a + 1, b, d, 0), f), l(en(a, b + 1, d, 0), en(a + 1, b + 1, d, 0), f), g), l(l(en(a, b, d + 1, 0), en(a + 1, b, d + 1, 0), f), l(en(a, b + 1, d + 1, 0), en(a + 1, b + 1, d + 1, 0), f), g), h); }
  const D = new Uint8Array(N * N * N * 4), V = (x, y, z) => v[(((z + N) % N) * N + ((y + N) % N)) * N + ((x + N) % N)], e8 = (q) => Math.max(0, Math.min(255, Math.round(q * 127 + 128)));
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) { D[i] = e8((V(x + 1, y, z) - V(x - 1, y, z)) * F / 4); D[i + 1] = e8((V(x, y + 1, z) - V(x, y - 1, z)) * F / 4); D[i + 2] = e8((V(x, y, z + 1) - V(x, y, z - 1)) * F / 4); D[i + 3] = V(x, y, z) * 255; }
  const t = new THREE.Data3DTexture(D, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const RUIDO = /* glsl */`
uniform highp sampler3D uRuido;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec4 r4(vec3 p){ vec4 t=texture(uRuido,p/12.); return vec4((t.rgb*2.-1.)*2.,t.a); } // xyz: pendiente, w: valor
float n3(vec3 p){ return texture(uRuido,p/12.).a; }
float escama(vec3 q,out float id,out float den){ // escamas de bronce cosidas en filas solapadas
  float a=atan(q.x,q.z+.02)*8.6, f=q.y/.0235, fi=floor(f); vec2 e=vec2(fract(a+.5*mod(fi,2.))-.5,fract(f));
  float d=e.y>.62?abs(e.x)*1.02:length(vec2(e.x*1.02,(e.y-.62)*.86)); den=smoothstep(.535,.455,d); id=h31(vec3(fi,floor(a+.5*mod(fi,2.)),3.)); return den*(.0024+.0022*(1.-e.y)+.0012*(1.-4.*e.x*e.x)); }
`;
const PATRON = /* glsl */`
 int mt=int(vMat+.5); vec3 q=vRest; float rug=uRM[mt].x, met=uRM[mt].y; vec3 bas=uPal[mt]*vCol.rgb; vec3 gr=vec3(0.); vec2 hh=vec2(0.); float espec=1.;
 vec3 qx=dFdx(q), qy=dFdy(q); float pie=length(qx)+length(qy); // tamaño del píxel sobre la superficie
 if(vOjo.x>.9&&mt==3){ // cara del escudo: emblema pintado, desconchado por los golpes
  vec2 e=vec2(q.x,-q.z)*1.2375+.5, ce=vec2(mod(uEsc,4.),floor(uEsc*.25+.01)); float m=texture(uBlason,(ce+clamp(e,.01,.99))*vec2(.25,.5)).r; vec4 g=r4(q*70.),h=r4(q*22.); float us=smoothstep(.70,.60,g.w*.5+h.w*.5), tj=smoothstep(.022,.0,abs(n3(vec3(q.x*9.+q.z*31.,q.z*7.,2.))-.52))*smoothstep(.5,.7,h.w);
  bas=mix(bas*(.72+.5*h.w),vec3(.80,.66,.42)*(.72+.4*g.w),m*us); bas=mix(bas,vec3(.20,.125,.07),tj*.7); bas*=1.-.45*smoothstep(.30,.40,length(q.xz)); rug=mix(.62,.80,m); gr=g.xyz*(70.*.0005)+h.xyz*(22.*.0012); mt=10; }
 else if(vOjo.x>.9&&mt==4){ // por dentro, tablas
  float tb=q.x/.082, fi=floor(tb), fr=fract(tb), ra=smoothstep(0.,.05,fr)*smoothstep(1.,.95,fr); vec4 v=r4(vec3(q.x*110.,q.y*20.,q.z*7.+fi*3.7)), h=r4(q*16.); bas=mix(vec3(.135,.078,.040),vec3(.40,.255,.140),v.w)*(.72+.5*h31(vec3(fi,4.,9.)))*(.75+.45*h.w)*mix(.30,1.,ra); rug=.74; gr=v.xyz*vec3(110.,20.,7.)*.0004; espec=.7; mt=11; }
 if(mt==6){ // ojo: blanco húmedo, limbo, iris con fibras y pupila
  vec3 o=normalize(vOjo*2.-1.); float r=acos(clamp(o.z,-1.,1.)), w=max(fwidth(r),.012), a=atan(o.y,o.x); float fib=.55+.75*n3(vec3(cos(a)*5.,sin(a)*5.,r*14.))+.35*(n3(vec3(cos(a)*17.,sin(a)*17.,2.))-.5);
  vec3 iris=uPal[6]*fib*mix(1.7,.85,smoothstep(.17,.36,r)); iris=mix(iris,iris*.18,smoothstep(.31,.395,r)); vec3 esc=mix(vec3(.60,.55,.50),vec3(.46,.20,.15),.55*smoothstep(.55,1.15,r)*(.6+.6*n3(o*9.)));
  bas=mix(iris,esc,smoothstep(.375-w,.375+w,r)); bas*=smoothstep(.165-w,.165+w,r)*.985+.015; bas*=vCol.a; rug=.06; }
 #ifdef DETALLE
 float cerca=uDetalle*clamp(1.5-length(vViewPosition)*.16,0.,1.);
 if(mt==0){ vec4 p=r4(q*430.),g=r4(q*150.); gr=p.xyz*(430.*.000050)+g.xyz*(150.*.00007); rug+=(n3(q*46.)-.5)*.16+(p.w-.5)*.10; float man=n3(q*31.)*.6+n3(q*83.)*.4; bas*=mix(vec3(.90,.88,.87),vec3(1.09,1.06,1.05),man)*(.95+.10*g.w); espec=.72+.4*g.w; }
 else if(mt==1){ vec4 p=r4(vec3(q.x*430.,q.y*60.,q.z*430.)); gr=p.xyz*vec3(430.,60.,430.)*.00028; bas*=.55+.9*p.w; rug+=.12*(p.w-.5); espec=.8; }
 else if(mt==2||mt==3){ float k=1500.,tr=clamp(1.7-pie*1400.,0.,1.); vec2 s=vec2(q.y,q.x+q.z)*k; vec4 p=r4(q*120.),g=r4(q*24.); gr=p.xyz*(120.*.00034)+g.xyz*(24.*.0010)+tr*.00010*k*vec3(sin(s.x)*cos(s.y),cos(s.x)*sin(s.y),sin(s.x)*cos(s.y)); bas*=(.80+.40*g.w)*(1.-.10*tr*(1.-sin(s.x)*sin(s.y)))*(.92+.16*p.w); espec=.5;
  // cenefas: greca en el bajo de la túnica, dos franjas en el de la capa
  float br=0.; if(mt==2&&q.y<.60&&vOjo.x<.9){ float a=atan(q.x,q.z)*.21/.036, f=clamp(1.6-pie*260.,0.,1.); vec2 e=vec2(fract(a)*6.,(q.y-.523)/.0062); float in1=step(0.,e.y)*step(e.y,5.); vec2 k=floor(e); float g1=(k.y>3.5||k.y<.5)?1.:(k.x<.5||(k.x>3.5&&k.x<4.5&&k.y>1.5)||(k.y<2.5&&k.y>1.5&&k.x>1.5&&k.x<4.5))?1.:0.; br=in1*mix(.55,g1,f); br=max(br,smoothstep(.0022,.0012,abs(q.y-.564))); }
  if(mt==3&&q.y<.47&&q.z<.03) br=max(smoothstep(.006,.004,abs(q.y-.400)),smoothstep(.0035,.002,abs(q.y-.424))); bas=mix(bas,vec3(.74,.57,.30)*(.7+.5*p.w),br*.85*smoothstep(.75,.35,p.w*.5+g.w*.4)); }
 else if(mt==4){ vec4 s=r4(q*150.),c=r4(q*390.); gr=s.xyz*(150.*.00034)+c.xyz*(390.*.00010); bas*=.66+.62*s.w; rug+=.20*(c.w-.5)+.10*(n3(q*30.)-.5); }
 else if(mt==5||mt==9){ vec4 s=r4(q*75.),m=r4(q*19.),e=r4(vec3(q.x*60.,q.y*620.,q.z*60.)); gr=s.xyz*(75.*.00032)+m.xyz*(19.*.0008)+e.xyz*vec3(60.,620.,60.)*.000004; float hueco=1.-vCol.a, pat=smoothstep(.42,.95,hueco*1.5+m.w*.40+.16*s.w); bas=mix(bas*(.86+.28*m.w),vec3(.040,.042,.032),pat*(mt==5?.75:.5)); rug=mix(rug+.05*(e.w-.5)+.14*(s.w-.4),.72,pat); met=mix(met,.35,pat); }
 else if(mt==7){ vec4 s=r4(vec3(q.x*300.,q.y*60.,q.z*300.)); gr=s.xyz*vec3(300.,60.,300.)*.00016; bas*=vec3(.62,.55,.45)*(.62+.6*n3(q*46.)); rug+=.12; }
 else if(mt==8){ float id,den,i2,d2; float al=escama(q,id,den); id=mix(.5,id,clamp(1.8-pie*230.,.08,1.)); float k=clamp(1.5-pie*130.,0.,1.); hh=k*vec2(escama(q+qx,i2,d2)-al,escama(q+qy,i2,d2)-al); hh=clamp(hh,-pie*1.6,pie*1.6); float pat=smoothstep(.45,.95,n3(q*24.)*.6+id*.45+.5*(1.-vCol.a));
  bas=mix(bas*(.60+.70*id),vec3(.040,.040,.032),pat*.55)*mix(1.,mix(.16,1.,den),k); rug=mix(rug+.16*id,.72,pat); met=mix(met,.5,pat); }
 #else
 float cerca=0.;
 if(mt==0) bas*=.90+.18*n3(q*36.); else if(mt==1) bas*=.60+.75*n3(vec3(q.x*300.,q.y*40.,q.z*300.)); else if(mt==5||mt==9) bas*=.82; else if(mt!=6&&mt!=8) bas*=.82+.36*n3(q*30.);
 if(mt==8){ float id,den; escama(q,id,den); id=mix(.5,id,clamp(1.8-pie*230.,.08,1.)); bas*=(.55+.65*id)*mix(1.,mix(.25,1.,den),clamp(1.5-pie*130.,0.,1.)); }
 #endif
`;
const PIEL = /* glsl */`
// La piel deja pasar algo de luz: la sombra propia se suaviza y se tiñe de rojo.
void RE_Direct_Piel(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
 vec3 esp=reflectedLight.directSpecular; RE_Direct_Physical(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); reflectedLight.directSpecular=mix(esp,reflectedLight.directSpecular,gEspec);
 if(vMat<.5){ float nl=dot(geometryNormal,directLight.direction); vec3 k=vec3(.34,.18,.12), w=clamp((nl+k)/(1.+k),0.,1.); w=w*w*(1.+k*.5); reflectedLight.directDiffuse+=max(w-clamp(nl,0.,1.),0.)*directLight.color*BRDF_Lambert(material.diffuseColor)*.85; }
 else if(vMat>1.5&&vMat<3.5){ float b=1.-clamp(dot(geometryNormal,geometryViewDir),0.,1.); reflectedLight.directDiffuse+=b*b*b*.35*clamp(dot(geometryNormal,directLight.direction)*.6+.4,0.,1.)*directLight.color*BRDF_Lambert(material.diffuseColor); }
}
#undef RE_Direct
#define RE_Direct RE_Direct_Piel
`;

export function materialPersonaje({ paleta = {}, detalle = true, manchas = 0 } = {}) {
  const pal = COL.map((c, i) => new THREE.Color(paleta[i] || c));
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 1, envMapIntensity: 1 });
  m.defines = { ...(detalle ? { DETALLE: '' } : {}) };
  const luces = { uLuzP: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uLuzC: { value: [new THREE.Vector3(), new THREE.Vector3()] } };
  const u = { ...luces, uPal: { value: pal }, uRM: { value: RM.map((r) => new THREE.Vector2(...r)) }, uSangre: { value: manchas }, uFlash: { value: 0 }, uTiempo: uGlobal.uTiempo, uDetalle: uGlobal.uDetalle, uBorde: uGlobal.uBorde, uRelleno: uGlobal.uRelleno, uRuido, uBlason, uEsc: { value: 0 } };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, uMundoRef);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aColor; attribute vec4 aMat; varying vec4 vCol; varying float vMat; varying vec3 vRest; varying vec3 vMunP; varying vec3 vOjo;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vMunP=(modelMatrix*vec4(transformed,1.)).xyz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vCol=vec4(aColor.rgb*1.992,aColor.a); vMat=aMat.x; vOjo=aMat.yzw/255.; vRest=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uBlason; uniform float uEsc; uniform vec3 uPal[10]; uniform vec2 uRM[10]; uniform float uSangre,uFlash,uTiempo,uDetalle,uBorde,uRelleno; varying vec4 vCol; varying float vMat; varying highp vec3 vRest; varying vec3 vMunP; varying vec3 vOjo; float gEspec=1.; uniform vec3 uLuzP[2],uLuzC[2],uDinP[3],uDinC[3];\n${RUIDO}`)
      .replace('#include <color_fragment>', `${PATRON}
        float sg=smoothstep(.62-.3*uSangre,.70-.3*uSangre,n3(q*14.)*.7+n3(q*47.)*.3)*step(.01,uSangre)*(mt>9?.35:1.); bas=mix(bas,vec3(.055,.004,.003),sg*.9); rug=mix(rug,.28,sg);
        diffuseColor.rgb=bas; gEspec=espec;`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${PIEL}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rug,.06,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
      .replace('#include <normal_fragment_maps>', `#ifdef DETALLE
        { vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition); float hx=dot(gr,qx)+hh.x,hy=dot(gr,qy)+hh.y; vec3 r1=cross(dpy,normal),r2=cross(normal,dpx); float det=dot(dpx,r1); normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2)*cerca*1.3); }
        #endif`)
      .replace('#include <lights_fragment_end>', `{ IncidentLight hz; hz.visible=true; irradiance*=uRelleno;
          for(int i=0;i<2;i++){ if(uLuzC[i].r<=0.) continue; vec3 dp=uLuzP[i]-vMunP; hz.direction=normalize((viewMatrix*vec4(dp,0.)).xyz); hz.color=uLuzC[i]*PI*(.9+.12*sin(uTiempo*9.+uLuzP[i].x)); RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); irradiance+=uLuzC[i]*.30; }
          for(int i=0;i<3;i++){ if(uDinC[i].r<=0.) continue; vec3 dp=uDinP[i]-vMunP; float d2=dot(dp,dp); hz.direction=normalize((viewMatrix*vec4(dp,0.)).xyz); hz.color=uDinC[i]*PI/(1.+d2*.55)*clamp(1.-d2/196.,0.,1.); RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); } }
        #include <lights_fragment_end>`)
      .replace('#include <aomap_fragment>', `float ao=vCol.a; reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(1.,ao,.55); reflectedLight.directSpecular*=mix(1.,ao,.75);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.,.72,.4)*uFlash;\n { float bo=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.); vec3 nw=inverseTransformDirection(normal,viewMatrix); totalEmissiveRadiance+=vec3(.030,.043,.066)*bo*bo*bo*(.35+.65*clamp(nw.y*.7+.5,0.,1.))*uBorde*vCol.a*smoothstep(1.2,3.,length(vViewPosition)); }');
  };
  m.customProgramCacheKey = () => 'personaje' + (detalle ? 1 : 0);
  return m;
}

// ------------------------------------------------------------------ vestuario
const cara = (k, ...o) => ['cabeza_' + k, 'ojos_' + k, 'cejas_' + k, ...o.map((n) => n + '_' + k)], CUERPO = ['brazos', 'piernas', 'sandalias', 'tunica'], HOPLITA = ['cinturon', 'tiras', 'munequeras', 'grebas', 'correas'];
export const VESTUARIO = {
  // Griegos: nombres homéricos, caras inventadas
  odiseo: { piezas: [...CUERPO, ...cara('a', 'pelo', 'barba'), 'coraza_placas', ...HOPLITA, 'capa'], paleta: { 0: '#a06c4b', 2: '#4d4a44', 3: '#20242a', 5: '#6a4c2b', 6: '#4b5a4e' } },
  diomedes: { piezas: [...CUERPO, ...cara('b', 'pelo', 'barba'), 'coraza_placas', 'hombreras', ...HOPLITA], paleta: { 0: '#8f5d40', 1: '#120d0b', 2: '#54483a', 5: '#634628' } },
  epeo: { piezas: [...CUERPO, ...cara('c', 'pelo', 'barba'), 'cinturon', 'munequeras'], paleta: { 0: '#ab7858', 1: '#6b635a', 2: '#5e4f3c', 6: '#55656b' } },
  neoptolemo: { piezas: [...CUERPO, ...cara('d', 'pelo'), 'coraza_placas', ...HOPLITA], paleta: { 0: '#b17d5c', 1: '#3a2415', 2: '#6a5d4a', 5: '#74512c', 6: '#5f4a22' } },
  griego: { piezas: [...CUERPO, ...cara('d', 'barba'), 'casco_colmillos', 'casco_colmillos_borde', 'coraza_placas', ...HOPLITA, 'capa'], paleta: { 2: '#8e2318', 3: '#861c13', 5: '#8d6430' }, otro: 'griegoB' },
  griegoB: { piezas: [...CUERPO, ...cara('b', 'barba'), 'casco_colmillos', 'casco_colmillos_borde', 'coraza_placas', 'hombreras', ...HOPLITA], paleta: { 0: '#8b5a3e', 1: '#1a110c', 2: '#a02c1c', 3: '#7d1a12', 5: '#7c5628' } },
  menelao: { piezas: [...CUERPO, ...cara('c', 'pelo', 'barba'), 'coraza_placas', 'hombreras', ...HOPLITA, 'capa'], paleta: { 0: '#b98463', 1: '#7a3c17', 2: '#7a2418', 3: '#8c1f15', 5: '#a2762f' } },
  comandante: { piezas: [...CUERPO, ...cara('a', 'barba'), 'casco_capitan', 'porta_penacho', 'penacho_capitan', 'coraza_escamas', 'hombreras', ...HOPLITA, 'capa'], paleta: { 0: '#935f43', 1: '#0f0c0b', 2: '#17335f', 3: '#1d4b92', 5: '#c08a2e', 6: '#3f4a4d' } },
  // Troyanos
  guardia: { piezas: [...CUERPO, ...cara('a'), 'barba_e', 'casco_troyano', 'porta_penacho', 'penacho', 'coraza_escamas', ...HOPLITA], paleta: { 0: '#986548', 2: '#26466f', 3: '#1d3c6c' }, otro: 'guardiaB' },
  guardiaB: { piezas: [...CUERPO, ...cara('d', 'barba'), 'casco_troyano', 'porta_penacho', 'penacho', 'coraza_escamas', ...HOPLITA], paleta: { 0: '#a57150', 1: '#2b1b10', 2: '#2f4c63', 3: '#1a3560' } },
  guardia2: { piezas: [...CUERPO, ...cara('b', 'barba'), 'casco_troyano', 'coraza_escamas', 'hombreras', 'cinturon', 'tiras', 'munequeras', 'correas', 'capa'], paleta: { 0: '#83553b', 2: '#2c4a5e', 3: '#1f3f70' } },
  arquero: { piezas: [...CUERPO, ...cara('c', 'pelo', 'barba'), 'cinturon', 'tiras', 'munequeras', 'capa'], paleta: { 0: '#9d6a4b', 1: '#2a1d15', 2: '#3f5a70', 3: '#22405f' }, otro: 'arqueroB' },
  arqueroB: { piezas: [...CUERPO, ...cara('d', 'pelo', 'barba'), 'cinturon', 'tiras', 'munequeras', 'capa'], paleta: { 0: '#8f5e42', 1: '#17100c', 2: '#46596a', 3: '#28415a' } },
  capitan: { piezas: [...CUERPO, ...cara('c', 'barba'), 'casco_capitan', 'porta_penacho', 'penacho_capitan', 'coraza_placas', 'hombreras', ...HOPLITA, 'capa'], paleta: { 0: '#935f43', 1: '#15100e', 2: '#16294a', 3: '#1f4684', 5: '#8f6a30', 6: '#3f4a4d' } },
  aldeano: { piezas: [...CUERPO, ...cara('a', 'pelo', 'barba'), 'cinturon'], paleta: { 2: '#8a7756' } },
  aldeano2: { piezas: [...CUERPO, ...cara('d', 'pelo'), 'cinturon'], paleta: { 0: '#a87455', 2: '#7a5a34' } },
  brazosPV: { piezas: ['brazos_pv', 'munequeras'], paleta: { 4: '#33221a' } },
};

// Emblemas del escudo (ver blasones.js): delfín, estrella, espirales y toro para los griegos; caballo, luna y rosa para Troya
const GRECIA = [0, 1, 0, 2, 3], TROYA = [4, 5, 4, 6], EMBLEMA = { odiseo: [0], diomedes: [3], neoptolemo: [2], menelao: [1], griego: GRECIA, griegoB: GRECIA, capitan: [6], comandante: [7], brazosPV: [0] };
let turno = 0, turnoE = 0;
export function creaPersonaje(nombre, { detalle = true, sombra = true } = {}) {
  const v0 = VESTUARIO[nombre], par = v0.otro ? turno++ : 0, v = par % 2 ? VESTUARIO[v0.otro] : v0, g = geometria(v.piezas), e = new Esqueleto(); e.conCapa = v.piezas.includes('capa');
  const mat = materialPersonaje({ paleta: v.paleta, detalle }), malla = new THREE.SkinnedMesh(g[0], mat); // material propio: cada uno recibe su luz
  if (v0.otro) { const k = 0.86 + 0.28 * ((turno * 0.618) % 1); mat.userData.u.uPal.value[0].multiplyScalar(k); mat.userData.u.uPal.value[2].multiplyScalar(1.7 - k * 0.7); } // nadie es idéntico a otro
  const L = EMBLEMA[nombre] || TROYA; mat.userData.u.uEsc.value = L[turnoE++ % L.length];
  malla.castShadow = sombra; // la sombra se dibuja con la malla ligera: no se nota y cuesta la mitad
  malla.onBeforeShadow = (_r, _o, _c, _s, ge) => { malla.userData.ix = ge.index; ge.index = g[Math.min(2, nivel + 1)].index; }; malla.onAfterShadow = (_r, _o, _c, _s, ge) => { ge.index = malla.userData.ix; }; malla.receiveShadow = true; malla.frustumCulled = true; malla.bindMode = 'detached';
  malla.bind(e.esqueleto, new THREE.Matrix4());
  malla.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.7); malla.computeBoundingSphere = () => {};
  e.raiz.add(malla); let nivel = 0;
  // Nivel 0 cerca, 1 a media distancia, 2 de lejos. Con margen para que no salte entre dos.
  const per = { raiz: e.raiz, malla, mat, u: mat.userData.u, esq: e, geo: g, nombre, nivel: 0, pon(n) { if (n !== nivel) { nivel = per.nivel = n; malla.geometry = g[n]; } }, detalle(d, cal) { const a = cal.lodCerca, b = cal.lodMedio; per.pon(d < a * (nivel === 0 ? 1.08 : 1) ? 0 : d < b * (nivel < 2 ? 1.08 : 1) ? 1 : 2); } };
  return per;
}
