// Descomprime las piezas esculpidas, las combina en modelos y les da material.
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
    const q = integra(b, p.p, p.v, 3, true), pos = new Float32Array(p.v * 3);
    for (let i = 0; i < pos.length; i++) pos[i] = p.min[i % 3] + q[i] / 65535 * (p.max[i % 3] - p.min[i % 3]);
    piezas[p.n] = { v: p.v, mat: p.mat, pos, nor: new Int8Array(integra(b, p.no, p.v, 3, false).buffer), col: integra(b, p.c, p.v, 4, false), idx: integra(b, p.i, p.v, 4, false), pes: integra(b, p.w, p.v, 4, false), i0: integra(b, p.i0, p.t0, 1, true), i1: integra(b, p.i1, p.t1, 1, true) };
  }
}

// Une varias piezas en una sola malla (una llamada de dibujo) con dos niveles de detalle.
const modelos = new Map();
export function geometria(lista) {
  const clave = lista.join('|'); if (modelos.has(clave)) return modelos.get(clave);
  const ps = lista.map((n) => { if (!piezas[n]) throw new Error('No existe la pieza ' + n); return piezas[n]; });
  const n = ps.reduce((a, p) => a + p.v, 0), g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4), idx = new Uint8Array(n * 4), pes = new Uint8Array(n * 4), mat = new Uint8Array(n * 4);
  const i0 = [], i1 = []; let o = 0;
  for (const p of ps) {
    pos.set(p.pos, o * 3); col.set(p.col, o * 4); idx.set(p.idx, o * 4); pes.set(p.pes, o * 4);
    for (let i = 0; i < p.v; i++) { nor[(o + i) * 4] = p.nor[i * 3]; nor[(o + i) * 4 + 1] = p.nor[i * 3 + 1]; nor[(o + i) * 4 + 2] = p.nor[i * 3 + 2]; mat[(o + i) * 4] = p.mat; }
    for (const k of p.i0) i0.push(k + o); for (const k of p.i1) i1.push(k + o);
    o += p.v;
  }
  const pon = (geo, ind) => {
    geo.setAttribute('position', aP); geo.setAttribute('normal', aN); geo.setAttribute('aColor', aC); geo.setAttribute('aMat', aM); geo.setAttribute('skinIndex', aI); geo.setAttribute('skinWeight', aW);
    geo.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(ind, 1) : new THREE.Uint16BufferAttribute(ind, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.5); return geo;
  };
  const aP = new THREE.BufferAttribute(pos, 3), aN = new THREE.BufferAttribute(nor, 4, true), aC = new THREE.BufferAttribute(col, 4, true), aM = new THREE.BufferAttribute(mat, 4), aI = new THREE.BufferAttribute(idx, 4), aW = new THREE.BufferAttribute(pes, 4, true);
  aM.gpuType = THREE.FloatType;
  const r = { alta: pon(g, i0), baja: i1.length ? pon(new THREE.BufferGeometry(), i1) : null };
  modelos.set(clave, r); return r;
}

// ------------------------------------------------------------------ material
// Paleta por material: color, rugosidad y metal. Orden: piel, pelo, tela, tela2, cuero, bronce, ojo, hueso, escamas, oro.
const RM = [[0.52, 0], [0.62, 0], [0.92, 0], [0.88, 0], [0.62, 0], [0.36, 1], [0.08, 0], [0.42, 0], [0.42, 1], [0.28, 1]];
const COL = ['#8a5a3e', '#1a1210', '#6d6252', '#4a1a14', '#3a2417', '#8a5f35', '#ffffff', '#b9a884', '#77532f', '#b88a3e'];
// Las rellena materiales.js para no crear una dependencia circular.
export const uMundoRef = {};
export const uGlobal = { uBorde: { value: 1 }, uTiempo: { value: 0 }, uDetalle: { value: 1 } };

const RUIDO = /* glsl */`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const PATRON = /* glsl */`
 int mt=int(vMat+.5); vec3 q=vRest; float alt=0.; float rug=uRM[mt].x, met=uRM[mt].y; vec3 bas=uPal[mt]*vCol.rgb;
 #ifdef DETALLE
 float dist=length(vViewPosition); float cerca=uDetalle*clamp(1.4-dist*.22,0.,1.);
 if(mt==0){ float p=n3(q*620.); alt=p*.00010; rug+=(n3(q*60.)-.5)*.22-.06; bas*=.92+.16*n3(q*210.); }
 else if(mt==1){ float s=n3(vec3(q.x*520.,q.y*46.,q.z*520.)); alt=s*.0009; bas*=.45+1.1*s; rug-=.15*s; }
 else if(mt==2||mt==3){ float s=sin(q.y*1500.)*sin((q.x+q.z)*1500.); alt=(s*.00012)*clamp(1.6-dist*1.1,0.,1.)+n3(q*130.)*.0006; bas*=.82+.36*n3(q*36.); }
 else if(mt==4){ float s=n3(q*170.),c=n3(q*420.); alt=s*.0006+c*.0002; bas*=.62+.7*s; rug+=.18*(c-.5); }
 else if(mt==5||mt==9){ float s=n3(q*105.),r=n3(q*17.),e=n3(vec3(q.x*70.,q.y*900.,q.z*70.)); alt=s*.0011; float pat=smoothstep(.50,.78,r+.28*n3(q*60.)); bas=mix(bas*(.8+.4*s),vec3(.030,.034,.027),pat*(mt==5?.72:.35)); rug=mix(rug+.10*e,.74,pat); met=mix(met,.45,pat); }
 else if(mt==7){ float s=n3(vec3(q.x*300.,q.y*60.,q.z*300.)); alt=s*.0003; bas*=vec3(.62,.55,.45)*(.55+.7*n3(q*46.)); rug+=.12; }
 else if(mt==8){ // escamas de bronce cosidas en filas solapadas
  float a=atan(q.x,q.z+.02), f=q.y/.0235; float fi=floor(f); vec2 e=vec2(fract(a*8.6+.5*mod(fi,2.))-.5, fract(f));
  float bor=length(vec2(e.x*1.02,(e.y-.62)*.86)); float d=e.y>.62?abs(e.x)*1.02:bor; float dentro=smoothstep(.53,.47,d);
  float id=h31(vec3(fi,floor(a*8.6+.5*mod(fi,2.)),3.)); alt=dentro*(.0024+.0022*(1.-e.y)); float pat=smoothstep(.45,.85,n3(q*24.)*.7+id*.45);
  bas=mix(bas*(.55+.75*id),vec3(.035,.036,.030),pat*.7)*mix(.16,1.,dentro); rug=mix(rug+.15*id,.75,pat); met=mix(met,.5,pat); }
 alt*=cerca;
 #else
 if(mt==8){ float f=q.y/.0235; bas*=.5+.6*fract(f); }
 if(mt==5||mt==8) bas*=.75;
 #endif
`;

export function materialPersonaje({ paleta = {}, detalle = true, manchas = 0 } = {}) {
  const pal = COL.map((c, i) => new THREE.Color(paleta[i] || c));
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 1, envMapIntensity: 1 });
  m.defines = { ...(detalle ? { DETALLE: '' } : {}) };
  const luces = { uLuzP: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uLuzC: { value: [new THREE.Vector3(), new THREE.Vector3()] } };
  const u = { ...luces, uPal: { value: pal }, uRM: { value: RM.map((r) => new THREE.Vector2(...r)) }, uSangre: { value: manchas }, uFlash: { value: 0 }, uTiempo: uGlobal.uTiempo, uDetalle: uGlobal.uDetalle, uBorde: uGlobal.uBorde };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, uMundoRef);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aColor; attribute vec4 aMat; varying vec4 vCol; varying float vMat; varying vec3 vRest; varying vec3 vMunP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vMunP=(modelMatrix*vec4(transformed,1.)).xyz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vCol=vec4(aColor.rgb*1.992,aColor.a); vMat=aMat.x; vRest=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uPal[10]; uniform vec2 uRM[10]; uniform float uSangre,uFlash,uTiempo,uDetalle,uBorde; varying vec4 vCol; varying float vMat; varying vec3 vRest; varying vec3 vMunP; uniform vec3 uLuzP[2],uLuzC[2],uDinP[3],uDinC[3];\n${RUIDO}`)
      .replace('#include <color_fragment>', `${PATRON}
        float sg=smoothstep(.62-.3*uSangre,.70-.3*uSangre,n3(q*14.)*.7+n3(q*47.)*.3)*step(.01,uSangre); bas=mix(bas,vec3(.055,.004,.003),sg*.9); rug=mix(rug,.28,sg);
        diffuseColor.rgb=bas;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rug,.06,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
      .replace('#include <normal_fragment_maps>', `#ifdef DETALLE
        { vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition); float hx=dFdx(alt),hy=dFdy(alt); vec3 r1=cross(dpy,normal),r2=cross(normal,dpx); float det=dot(dpx,r1); vec3 gr=sign(det)*(hx*r1+hy*r2); normal=normalize(abs(det)*normal-gr*1.6); }
        #endif`)
      .replace('#include <lights_fragment_end>', `{ IncidentLight hz; hz.visible=true;
          for(int i=0;i<2;i++){ if(uLuzC[i].r<=0.) continue; vec3 dp=uLuzP[i]-vMunP; hz.direction=normalize((viewMatrix*vec4(dp,0.)).xyz); hz.color=uLuzC[i]*PI*(.9+.12*sin(uTiempo*9.+uLuzP[i].x)); RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); irradiance+=uLuzC[i]*.16; }
          for(int i=0;i<3;i++){ if(uDinC[i].r<=0.) continue; vec3 dp=uDinP[i]-vMunP; float d2=dot(dp,dp); hz.direction=normalize((viewMatrix*vec4(dp,0.)).xyz); hz.color=uDinC[i]*PI/(1.+d2*.55)*clamp(1.-d2/196.,0.,1.); RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); } }
        #include <lights_fragment_end>`)
      .replace('#include <aomap_fragment>', `float ao=vCol.a; reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(1.,ao,.55); reflectedLight.directSpecular*=mix(1.,ao,.75);
        if(mt==0) reflectedLight.directDiffuse*=mix(vec3(.94,1.05,1.12),vec3(1.),smoothstep(0.,.40,reflectedLight.directDiffuse.r));`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.,.72,.4)*uFlash;\n { float bo=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.); vec3 nw=inverseTransformDirection(normal,viewMatrix); totalEmissiveRadiance+=vec3(.030,.043,.066)*bo*bo*bo*(.35+.65*clamp(nw.y*.7+.5,0.,1.))*uBorde*vCol.a*smoothstep(1.2,3.,length(vViewPosition)); }');
  };
  m.customProgramCacheKey = () => 'personaje' + (detalle ? 1 : 0);
  return m;
}

// ------------------------------------------------------------------ vestuario
const BASE = ['brazos', 'piernas', 'sandalias', 'tunica', 'ojos'];
export const VESTUARIO = {
  // Griegos: nombres homéricos, caras inventadas
  odiseo: { piezas: [...BASE, 'cabeza_a', 'cejas_a', 'barba_a', 'pelo_a', 'coraza_placas', 'cinturon', 'tiras', 'munequeras', 'grebas', 'correas', 'capa'], paleta: { 2: '#4d4a44', 3: '#20242a', 5: '#5f4427' } },
  diomedes: { piezas: [...BASE, 'cabeza_b', 'cejas_b', 'barba_b', 'pelo_b', 'coraza_placas', 'hombreras', 'cinturon', 'tiras', 'munequeras', 'grebas', 'correas'], paleta: { 0: '#7a4c33', 2: '#54483a', 5: '#5a4025', 1: '#120d0b' } },
  epeo: { piezas: [...BASE, 'cabeza_c', 'cejas_c', 'barba_c', 'pelo_c', 'cinturon', 'munequeras'], paleta: { 0: '#8d5f45', 2: '#5e4f3c', 1: '#5b534b' } },
  neoptolemo: { piezas: [...BASE, 'cabeza_d', 'cejas_d', 'pelo_d', 'coraza_placas', 'cinturon', 'tiras', 'munequeras', 'grebas', 'correas'], paleta: { 0: '#9a6a4c', 2: '#6a5d4a', 1: '#3a2415', 5: '#6b4a28' } },
  griego: { piezas: [...BASE, 'cabeza_d', 'cejas_d', 'barba_d', 'casco_colmillos', 'casco_colmillos_borde', 'coraza_placas', 'cinturon', 'tiras', 'munequeras', 'grebas', 'correas', 'capa'], paleta: { 2: '#4d4a44', 3: '#1d2228', 5: '#54402a' } },
  // Troyanos
  guardia: { piezas: [...BASE, 'cabeza_a', 'cejas_a', 'barba_d', 'casco_troyano', 'penacho', 'coraza_escamas', 'cinturon', 'tiras', 'munequeras', 'grebas', 'correas'], paleta: { 0: '#805339', 2: '#7a3f22', 3: '#571a12' } },
  guardia2: { piezas: [...BASE, 'cabeza_b', 'cejas_b', 'barba_b', 'casco_troyano', 'coraza_escamas', 'hombreras', 'cinturon', 'tiras', 'munequeras', 'correas', 'capa'], paleta: { 0: '#6f4630', 2: '#6b4a22', 3: '#6a2a14' } },
  arquero: { piezas: [...BASE, 'cabeza_c', 'cejas_c', 'barba_c', 'pelo_c', 'cinturon', 'tiras', 'munequeras', 'capa'], paleta: { 0: '#85583d', 2: '#6e5a35', 3: '#4c3318', 1: '#2a1d15' } },
  capitan: { piezas: [...BASE, 'cabeza_c', 'cejas_c', 'barba_c', 'casco_capitan', 'penacho_capitan', 'coraza_placas', 'hombreras', 'cinturon', 'tiras', 'munequeras', 'grebas', 'correas', 'capa'], paleta: { 0: '#7d5138', 1: '#15100e', 2: '#3a1512', 3: '#8a1a12', 5: '#5a4427' } },
  aldeano: { piezas: [...BASE, 'cabeza_a', 'cejas_a', 'barba_a', 'pelo_a', 'cinturon'], paleta: { 2: '#8a7756' } },
  aldeano2: { piezas: [...BASE, 'cabeza_d', 'cejas_d', 'pelo_d', 'cinturon'], paleta: { 2: '#7a5a34', 0: '#8f6044' } },
  brazosPV: { piezas: ['brazos_pv', 'munequeras'], paleta: { 4: '#33221a' } },
};

export function creaPersonaje(nombre, { detalle = true, sombra = true } = {}) {
  const v = VESTUARIO[nombre], g = geometria(v.piezas), e = new Esqueleto();
  const mat = materialPersonaje({ paleta: v.paleta, detalle }), malla = new THREE.SkinnedMesh(g.alta, mat); // material propio: cada uno recibe su luz
  malla.castShadow = sombra; malla.receiveShadow = true; malla.frustumCulled = true;
  malla.bind(e.esqueleto, new THREE.Matrix4());
  malla.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.7); malla.computeBoundingSphere = () => {};
  e.raiz.add(malla);
  return { raiz: e.raiz, malla, mat, u: mat.userData.u, esq: e, geo: g, nombre, detalle(cerca) { const q = cerca || !g.baja ? g.alta : g.baja; if (malla.geometry !== q) malla.geometry = q; } };
}
