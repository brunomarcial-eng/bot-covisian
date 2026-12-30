// Lo común a los animales esculpidos con tools/bestia.mjs: abrir la malla, material de pelo y esqueleto de cuatro patas.
// Los cascos se apoyan de verdad: cada pata sigue su huella y las articulaciones se resuelven solas.
import * as THREE from '../../vendor/three.min.js';
import { uRuido, uGlobal, uMundoRef, CUEVA } from './modelo.js';
import { limita as acota, suave, mezcla, TAU } from '../nucleo/mates.js';
const V3 = THREE.Vector3;
const integra = (b, o, n, c, dos) => { const m = n * c, sal = dos ? new Uint16Array(m) : new Uint8Array(m); for (let k = 0; k < c; k++) { let v = 0; for (let i = 0; i < n; i++) { const q = o + k * n + i; if (dos) { const z = b[q] | (b[q + m] << 8); v = (v + ((z >>> 1) ^ -(z & 1))) & 0xffff; } else v = (v + b[q]) & 255; sal[i * c + k] = v; } } return sal; };
export async function despliega(C, BIN, y, r) {
  const crudo = Uint8Array.from(atob(BIN), (c) => c.charCodeAt(0)), b = new Uint8Array(await new Response(new Blob([crudo]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const q = integra(b, C.p, C.v, 3, true), pos = new Float32Array(C.v * 3), n = integra(b, C.no, C.v, 3, true), nor = new Int16Array(C.v * 4); for (let i = 0; i < pos.length; i++) { pos[i] = C.min[i % 3] + q[i] / 65535 * (C.max[i % 3] - C.min[i % 3]); nor[(i / 3 | 0) * 4 + i % 3] = (n[i] - 1023) * 32; }
  const at = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nor, 4, true), aColor: new THREE.BufferAttribute(integra(b, C.c, C.v, 4, false), 4, true), skinIndex: new THREE.BufferAttribute(integra(b, C.i, C.v, 4, false), 4), skinWeight: new THREE.BufferAttribute(integra(b, C.w, C.v, 4, false), 4, true) }; if (C.h) at.aHeb = new THREE.BufferAttribute(integra(b, C.h, C.v, 4, false), 4, true);
  return C.t.map((l, k) => { const g = new THREE.BufferGeometry(); for (const a in at) g.setAttribute(a, at[a]); const ix = integra(b, C.k[k], l, 1, true); if (C.h) ix.reverse().forEach((v, i) => { if (i % 3 === 0) { ix[i] = ix[i + 2]; ix[i + 2] = v; } }); /* con melena, el pelo primero: la piel que tapa ya no se pinta */ g.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere = new THREE.Sphere(new V3(0, y, 0.1), r); return g; });
}
// pinta: GLSL que parte de q (punto en reposo, x en valor absoluto), mt (materia), ma (tono) y vCol, y deja bas, gr y rug
export function materialBestia(nombre, u, decl, pinta) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: THREE.DoubleSide, shadowSide: THREE.FrontSide }); Object.assign(u, { uRuido, uDetalle: uGlobal.uDetalle, uRelleno: uGlobal.uRelleno, uSangre: { value: 0 }, uTiempo: uGlobal.uTiempo, uLuzP: { value: [new V3(), new V3()] }, uLuzC: { value: [new V3(), new V3()] } }); m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, uMundoRef);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aColor; varying vec4 vCol; varying vec3 vRest,vMunP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vCol=aColor; vRest=position;').replace('#include <project_vertex>', '#include <project_vertex>\n vMunP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${CUEVA} uniform highp sampler3D uRuido; uniform float uDetalle,uRelleno,uSangre,uTiempo; uniform vec3 uDinP[3],uDinC[3],uLuzP[2],uLuzC[2]; varying vec4 vCol; varying highp vec3 vRest; varying vec3 vMunP; vec4 r4(vec3 p){ vec4 t=texture(uRuido,p/12.); return vec4((t.rgb*2.-1.)*2.,t.a); } ${decl}`)
      .replace('#include <color_fragment>', `vec3 q=vRest; q.x=abs(q.x); float met=0.,rug=.62,mt=vCol.b*4.,ma=vCol.r*1.992; vec3 bas,gr=vec3(0.); ${pinta} { float s=smoothstep(.62,.80,r4(vRest*7.+3.).w+uSangre*.42-.10)*step(.01,uSangre)*step(mt,2.5); bas=mix(bas,vec3(.060,.006,.004),s*.85); rug=mix(rug,.28,s); } diffuseColor.rgb=bas;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rug;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;') // las cerdas sueltas se ven por las dos caras con la misma luz que la piel
      .replace('#include <normal_fragment_maps>', `{ vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition),qx=dFdx(vRest),qy=dFdy(vRest); gr*=uDetalle*clamp(1.5-length(vViewPosition)*.12,0.,1.); gr.x*=sign(vRest.x); vec3 r1=cross(dpy,normal),r2=cross(normal,dpx); float det=dot(dpx,r1); normal=normalize(abs(det)*normal-sign(det)*(dot(gr,qx)*r1+dot(gr,qy)*r2)); }`)
      .replace('#include <lights_fragment_end>', `{ IncidentLight hz; hz.visible=true; irradiance*=uRelleno; float kC=enCueva(vMunP); reflectedLight.directDiffuse*=1.-kC; reflectedLight.directSpecular*=1.-kC; irradiance*=1.-.80*kC; radiance*=1.-.72*kC; for(int i=0;i<2;i++){ if(uLuzC[i].r<=0.) continue; vec3 dp=uLuzP[i]-vMunP; hz.direction=normalize((viewMatrix*vec4(dp,0.)).xyz); hz.color=uLuzC[i]*PI*(.9+.12*sin(uTiempo*9.+uLuzP[i].x)); RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); irradiance+=uLuzC[i]*.30; } for(int i=0;i<3;i++){ if(uDinC[i].r<=0.) continue; vec3 dp=uDinP[i]-vMunP; float d2=dot(dp,dp); hz.direction=normalize((viewMatrix*vec4(dp,0.)).xyz); hz.color=uDinC[i]*PI/(1.+d2*.55)*clamp(1.-d2/196.,0.,1.); RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); } }\n#include <lights_fragment_end>`)
      .replace('#include <aomap_fragment>', 'float ao=vCol.a; reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(1.,ao,.5); { float bo=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.); reflectedLight.directDiffuse+=reflectedLight.directDiffuse*bo*bo*.7; }');
  };
  m.customProgramCacheKey = () => nombre; return m;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _u = new V3(1, 1, 1);
export const FASE = { galope: [0, 0.12, 0.42, 0.54], trote: [0, 0.5, 0.5, 0], paso: [0, 0.5, 0.75, 0.25] }; // trasera izq., trasera der., delantera izq., delantera der.
// HUESOS: 0 cadera, 1 pecho, 2-3 cuello, 4 cabeza, 5-6 cola, 7-10 y 11-14 patas delanteras, 15-18 y 19-22 traseras; después, lo propio de cada animal
export class Bestia {
  constructor(geos, HUESOS, mat, y, r) {
    this.geos = geos; this.mat = mat; this.R = HUESOS.map((h) => new V3(h[0], h[1], h[2])); this.PA = HUESOS.map((h) => h[3]); const { R } = this; this.M = R.map(() => new THREE.Matrix4()); this.raiz = new THREE.Group(); const huesos = this.M.map((m) => { const b = new THREE.Bone(); b.matrixWorld = m; return b; });
    const ma = this.malla = new THREE.SkinnedMesh(geos[0], mat); this.esqueleto = new THREE.Skeleton(huesos, R.map((p) => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z))); ma.bindMode = 'detached'; ma.bind(this.esqueleto, new THREE.Matrix4()); ma.castShadow = ma.receiveShadow = true; ma.boundingSphere = new THREE.Sphere(new V3(0, y, 0.1), r); ma.computeBoundingSphere = () => {}; this.raiz.add(ma);
    ma.onBeforeShadow = (_r, _o, _c, _s, ge) => { this.ix = ge.index; ge.index = geos[Math.max(1, this.nivel)].index; }; ma.onAfterShadow = (_r, _o, _c, _s, ge) => { ge.index = this.ix; };
    this.patas = [15, 19, 7, 11].map((i, k) => { const a = R[i], b = R[i + 1], c = R[i + 2], d = R[i + 3]; return { i, tras: k < 2, L1: Math.hypot(c.z - b.z, c.y - b.y), L2: Math.hypot(d.z - c.z, d.y - c.y), r1: Math.atan2(c.z - b.z, b.y - c.y), r2: Math.atan2(d.z - c.z, c.y - d.y), a, b, d }; });
    this.o = new V3(); this.f = Math.random(); this.t = Math.random() * 9; this.v = 0; this.nivel = 0;
  }
  detalle(d) { const n = d < 9 ? 0 : d < 26 ? 1 : 2; if (n !== this.nivel) { this.nivel = n; this.malla.geometry = this.geos[n]; } }
  // Gira el hueso i sobre su sitio de reposo, dentro de su padre; el 0 se coloca en this.o
  hueso(i, x, y = 0, z = 0) { const p = this.PA[i], r = this.R[i]; _q.setFromEuler(_e.set(x, y, z)); if (p < 0) _p.copy(this.o); else _p.copy(r).sub(this.R[p]); _m.compose(_p, _q, _u); if (p < 0) this.M[i].copy(_m); else this.M[i].multiplyMatrices(this.M[p], _m); }
  // Lleva la pata P hasta la huella (z, y) del suelo; dob: cuánto dobla la pezuña
  apoya(P, x, y, z, dob, cab, hombro = P.tras ? 0.60 : 0.52) {
    const pa = this.PA[P.i]; _p.set(x, y, z).applyMatrix4(_m.copy(this.M[pa]).invert()).add(this.R[pa]); const hz = _p.z - P.a.z, hy = P.a.y - _p.y, bal = Math.atan2(hz, hy) - Math.atan2(P.d.z - P.a.z, P.a.y - P.d.y), a0 = -acota(bal, -1.5, 1.2) * hombro, c0 = Math.cos(a0), s0 = Math.sin(a0), by = P.b.y - P.a.y, bz = P.b.z - P.a.z, jy = P.a.y + by * c0 - bz * s0, jz = P.a.z + by * s0 + bz * c0; // el hombro o la cadera acompañan
    let dz = _p.z - jz, dy = jy - _p.y; const D = acota(Math.hypot(dz, dy), Math.abs(P.L1 - P.L2) + 0.03, (P.L1 + P.L2) * 0.9985), be = Math.atan2(dz, dy), co = Math.acos(acota((P.L1 * P.L1 + D * D - P.L2 * P.L2) / (2 * P.L1 * D), -1, 1)), t1 = be + (P.tras ? -co : co), kz = P.L1 * Math.sin(t1), ky = P.L1 * Math.cos(t1); dz = Math.sin(be) * D - kz; dy = Math.cos(be) * D - ky; const A1 = P.r1 - t1, A2 = P.r2 - Math.atan2(dz, dy);
    this.hueso(P.i, a0); this.hueso(P.i + 1, A1 - a0); this.hueso(P.i + 2, A2 - A1); this.hueso(P.i + 3, -dob - A2 - cab);
  }
  sobre(i, x, y, z, sal) { return sal.set(x, y, z).sub(this.R[i]).applyMatrix4(this.M[i]); } // punto del cuerpo en reposo → ya movido (en coordenadas del animal)
  quita() { this.raiz.removeFromParent(); this.mat.dispose(); this.esqueleto.dispose(); }
}
const _p = new V3();
export { acota, suave, mezcla, TAU };
