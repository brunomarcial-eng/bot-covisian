// Las seis cabezas de Escila: cráneo esculpido (tools/escila.mjs) y un cuello larguísimo que sale y entra de la cueva como una morena.
// El cuello no se estira: mide siempre lo mismo, y lo que no asoma se queda dentro de la roca.
import * as THREE from '../../vendor/three.min.js';
import { despliega, materialBestia, suave, mezcla, TAU } from './bestia.js';
const V3 = THREE.Vector3; let G = null;
export const cargaEscila = async () => { if (G) return; const d = await import('../datos/escila.js'); G = { h: d.HUESOS, g: await despliega(d.MALLA, d.BIN, 0, 1.3), n: tubo() }; };
export const TALLA = 1.42; // de la nuca al hocico, dos metros
const LARGO = 21, NH = 22, UNE = 0.44; // en medidas de la cabeza
const RAD = (s) => mezcla(0.196, 0.150, suave(0, 1.0, s)) + 0.150 * suave(5, 17, s), ZH = Array.from({ length: NH }, (_, i) => -UNE - (LARGO - 0.3) * Math.pow(i / (NH - 1), 1.22));
// El tubo en reposo: recto hacia atrás, con dos huesos por anillo
function tubo() {
  const R = 96, L = 14, P = [], N = [], C = [], I = [], W = [], T = []; let h = 0;
  for (let j = 0; j <= R; j++) { const z = -UNE + 0.02 - LARGO * Math.pow(j / R, 1.22), s = -z - UNE, r = RAD(Math.max(0, s)), e = 0.012; while (h < NH - 2 && z < ZH[h + 1]) h++; const t = Math.min(1, Math.max(0, (ZH[h] - z) / (ZH[h] - ZH[h + 1]))), dr = (RAD(s + e) - RAD(Math.max(0, s - e))) / (2 * e);
    for (let i = 0; i <= L; i++) { const a = i / L * TAU, c = Math.cos(a), q = Math.sin(a), m = Math.sin(z * 3.1 + a * 2) * Math.sin(z * 1.3 - a), k = 1 + 0.045 * m; P.push(c * r * k * 1.02, q * r * k * 0.98, z); const l = Math.hypot(1, dr); N.push(c / l * 32000, q / l * 32000, dr / l * 32000, 0); C.push(128 * (1 + 0.12 * m), 255 * Math.min(1, Math.max(0, 0.30 + 0.48 * suave(0.15, -0.85, q) - 0.20 * suave(0.35, 1, q))), 0, 255); W.push(h, h + 1, 0, 0); T.push(Math.round((1 - t) * 255), 255 - Math.round((1 - t) * 255), 0, 0); } }
  for (let j = 0; j < R; j++) for (let i = 0; i < L; i++) { const a = j * (L + 1) + i, b = a + L + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int16Array(N), 4, true)); g.setAttribute('aColor', new THREE.BufferAttribute(new Uint8Array(C), 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(W), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(T), 4, true)); g.setIndex(I); return g;
}
// Piel mojada de cosa de cueva: pliegues en el cuello, manchas, el vientre pálido y la boca encarnada
const PINTA = `vec4 g=r4(q*2.6),h=r4(q*13.),p=r4(q*46.); float cu=smoothstep(.06,-.12,q.z);
 if(mt<.5){ float k=clamp(vCol.g+(g.w-.5)*.55+(h.w-.5)*.28,0.,1.); bas=k<.45?mix(uOsc,uMan,k/.45):mix(uMan,uCla,(k-.45)/.55); float s=sin(q.z*62.); bas*=min(ma,1.3)*(.66+.42*p.w)*mix(1.,.60+.40*smoothstep(-1.,.1,s),cu); gr=h.xyz*13.*.0030+p.xyz*46.*.0011; gr.z+=.50*cos(q.z*62.)*cu; rug=mix(.30,.52,p.w); }
 else if(mt<2.5){ bas=mix(vec3(.060,.010,.012),vec3(.46,.100,.085),smoothstep(.0,.75,vCol.g))*min(ma,1.3)*(.62+.6*h.w); gr=h.xyz*13.*.0034; rug=.20; }
 else if(mt<3.5){ bas=mix(vec3(.26,.17,.07),vec3(.82,.74,.54),smoothstep(.0,.42,vCol.g))*(.8+.3*p.w); rug=.24; }
 else { vec3 d=q-uOjo.xyz, m=normalize(uMira), t=normalize(cross(m,vec3(0.,1.,0.))); float u=dot(d,t)/uOjo.w,v=d.y/uOjo.w; float ra=smoothstep(.20,.10,abs(u)+.10*v*v); bas=mix(uIri*(.55+.6*p.w),vec3(.006),ra); bas=mix(bas,vec3(.02,.010,.006),smoothstep(.72,.95,length(vec2(u,v)))); gr=vec3(0.); rug=.06; bas+=uIri*uAscua*(1.-ra)*2.; }`;
const DECL = 'uniform vec3 uMan,uOsc,uCla,uIri,uMira; uniform vec4 uOjo; uniform float uAscua;', c3 = (c) => ({ value: new THREE.Color(c) });
let MAT = null;
const piel = () => (MAT ||= materialBestia('escila', { uMan: c3('#74786a'), uOsc: c3('#272c2b'), uCla: c3('#cabf9b'), uIri: c3('#e59a1c'), uOjo: { value: new THREE.Vector4(0.196, 0.118, 0.215, 0.036) }, uMira: { value: new V3(0.86, 0.06, 0.5) }, uAscua: { value: 0.6 } }, DECL, PINTA));

const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _x = new V3(), _y = new V3(), _z = new V3(), _t = new V3(), _m = new THREE.Matrix4(), _r = new THREE.Matrix4();
const MU = 44, CA = Array.from({ length: MU + 1 }, () => new V3()), LA = new Float32Array(MU + 1);
export class Cuello {
  constructor(padre, i = 0) {
    this.i = i; this.t = i * 1.7; const m = piel(); this.mat = m; this.P = new V3(); this.D = new V3(0, 0, 1); this.U = new V3(0, 1, 0); this.boca = 0; this.bocaQ = 0; this.giro = 0; this.onda = 0.35; this.E = TALLA * (1 + 0.05 * Math.sin(i * 2.3)); this.raiz = new THREE.Group(); this.raiz.name = 'escila' + i;
    const une = (geo, pos) => { const M = pos.map(() => new THREE.Matrix4()), h = M.map((q) => { const b = new THREE.Bone(); b.matrixWorld = q; return b; }), s = new THREE.SkinnedMesh(geo, m), e = new THREE.Skeleton(h, pos.map((p) => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2]))); s.bindMode = 'detached'; s.bind(e, new THREE.Matrix4()); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; this.raiz.add(s); return { s, M, e }; };
    this.ca = une(G.g[0], G.h); this.cu = une(G.n, ZH.map((z) => [0, 0, z])); this.nivel = 0; padre.add(this.raiz);
  }
  detalle(d) { const n = d < 11 ? 0 : d < 30 ? 1 : 2; if (n !== this.nivel) { this.nivel = n; this.ca.s.geometry = G.g[n]; } }
  // Un punto de la cabeza (en sus medidas) en el mundo
  punto(x, y, z, o = new V3()) { return o.set(x, y, z).applyMatrix4(this.ca.M[0]); }
  // C: por dónde entra en la roca; I: hacia dónde sigue el túnel. P, D: la cabeza y hacia dónde mira
  coloca(C, I, dt = 0) {
    this.t += dt; this.boca += (this.bocaQ - this.boca) * (1 - Math.exp(-dt * 14)); const { P, D, E } = this, t = this.t; _z.copy(D).normalize(); _x.crossVectors(_t.set(0, 1, 0), _z); if (_x.lengthSq() < 1e-4) _x.set(1, 0, 0); _x.normalize(); _y.crossVectors(_z, _x); if (this.giro) { const c = Math.cos(this.giro), s = Math.sin(this.giro); _t.copy(_x); _x.multiplyScalar(c).addScaledVector(_y, s); _y.multiplyScalar(c).addScaledVector(_t, -s); }
    const H = this.ca.M; H[0].makeBasis(_a.copy(_x).multiplyScalar(E), _b.copy(_y).multiplyScalar(E), _c.copy(_z).multiplyScalar(E)).setPosition(P); _r.makeRotationX(this.boca * 0.86); _r.setPosition(0, -0.050, 0.030); H[1].multiplyMatrices(H[0], _r);
    // la curva, de la nuca a la boca de la cueva
    const p0 = _a.copy(P).addScaledVector(_z, -UNE * E), l = p0.distanceTo(C), t0 = l * 1.15, t1 = l * 0.95; let L = 0, n = 0; CA[0].copy(p0);
    for (let k = 1; k <= MU; k++) { const u = k / MU, u2 = u * u, u3 = u2 * u, q = CA[k]; q.set(0, 0, 0).addScaledVector(p0, 2 * u3 - 3 * u2 + 1).addScaledVector(_z, -(u3 - 2 * u2 + u) * t0).addScaledVector(C, -2 * u3 + 3 * u2).addScaledVector(I, (u3 - u2) * t1); const w = Math.sin(Math.PI * u) * this.onda, f = l * u * 0.55 - t * 1.9 + this.i; q.addScaledVector(_x, w * Math.sin(f)); q.y += w * 0.7 * Math.cos(f * 0.8 + 1); L += q.distanceTo(CA[k - 1]); LA[k] = L; } LA[0] = 0;
    // cada hueso, a su distancia de la nuca; los que no caben, túnel adentro
    const B = this.cu.M; for (let i = 0; i < NH; i++) { const s = (-ZH[i] - UNE) * E; if (s >= L) { _d.copy(C).addScaledVector(I, s - L); _t.copy(I).negate(); } else { while (n < MU - 1 && LA[n + 1] < s) n++; const k = (s - LA[n]) / Math.max(1e-5, LA[n + 1] - LA[n]); _d.lerpVectors(CA[n], CA[n + 1], k); _t.copy(CA[Math.max(0, n - 1)]).sub(CA[Math.min(MU, n + 2)]).normalize(); if (i === 0) _t.copy(_z); }
      _x.addScaledVector(_t, -_x.dot(_t)).normalize(); _y.crossVectors(_t, _x); B[i].makeBasis(_a.copy(_x).multiplyScalar(E), _b.copy(_y).multiplyScalar(E), _c.copy(_t).multiplyScalar(E)).setPosition(_d); }
  }
  quita() { this.raiz.removeFromParent(); this.ca.e.dispose(); this.cu.e.dispose(); }
}
void _m;
