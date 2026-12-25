// La copa de Circe en las propias manos: el puño se cierra en pezuña y las cerdas suben por el brazo, de la muñeca al codo y del codo al hombro.
// Todo cuelga de los brazos en primera persona. cuanto[s]: 0, una mano de hombre; 0,35, el cambio en la muñeca; 1, en el hombro.
import * as THREE from '../../vendor/three.min.js';
import { Taller, cuelga, geoArma, sumaArma } from './armas.js';
import { materialPersonaje } from './modelo.js';
import { REPOSO } from './esqueleto.js';
import { limita, mezcla, suave, acerca, TAU } from '../nucleo/mates.js';

const PIEL = 0, CERDA = 1, CASCO = 7;
// La pata: caña, menudillo, dos uñas hendidas y los dos espolones de atrás. La caña corre por x (del codo a la punta), las uñas se separan en z
function pata(lado) {
  const t = new Taller(), B = (u) => mezcla(0.0445, 0.0365, suave(0, 0.5, u)) + 0.0125 * Math.exp(-(((u - 0.70) / 0.13) ** 2)) - 0.006 * suave(0.82, 1, u);
  t.lamina(PIEL, (u, v) => { const a = u * TAU, r = B(v) * (1 + 0.035 * Math.sin(a * 3 + v * 9)), k = suave(0.80, 1, v); return [mezcla(-0.115, 0.066, v), Math.cos(a) * r * (1 - 0.16 * k) - 0.004 * k, -Math.sin(a) * r * (1 + 0.10 * k)]; }, 40, 26, 0.002, { s: 1.0 });
  for (const s of [1, -1]) { // cada uña: ancha arriba, roma en la punta y plana por dentro
    t.lamina(CASCO, (u, v) => { const a = u * TAU, c = Math.cos(a), z = -Math.sin(a), den = z * s < 0 ? 0.55 : 1, r = 0.0275 * Math.pow(Math.max(0, 1 - (Math.max(0, v - 0.10) / 0.90) ** 5), 0.45) * (0.90 + 0.16 * suave(0, 0.3, v)); return [0.050 + 0.050 * v - 0.012 * c * v, c * r * 0.94 - 0.006 * v, s * (0.0205 + 0.003 * v) + z * r * 0.78 * den]; }, 26, 18, 0.0016, { s: 0.34, ao: (u, v) => mezcla(0.55, 1, suave(0, 0.35, v)) });
    t.lamina(CASCO, (u, v) => { const a = u * TAU, r = 0.0115 * Math.sqrt(Math.max(0, 1 - v ** 2.4)); return [0.012 + 0.030 * v, -lado * (0.043 + 0.010 * v) + Math.cos(a) * r, s * 0.022 - Math.sin(a) * r]; }, 14, 9, 0.0012, { s: 0.36 });
  }
  const g = t.geo(); return g;
}
// Cerdas: cuchillas finas que nacen de la piel. d: cuánto brazo hay hasta la muñeca, para que broten en orden
class Cepillo {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.r = []; this.i = []; this.sI = []; this.sW = []; }
  pelo(P, N, T, l, w, d, tono, hu) {
    const o = this.p.length / 3, B = N.clone().cross(T).normalize(), q = new THREE.Vector3(); const F = N.clone().multiplyScalar(0.62).add(T.clone().multiplyScalar(0.78)).normalize();
    for (const [u, a] of [[0, 1], [0, -1], [0.55, 0.62], [0.55, -0.62], [1, 0]]) { q.copy(P).addScaledVector(F, l * u).addScaledVector(T, l * 0.30 * u * u).addScaledVector(B, w * a); this.p.push(q.x, q.y, q.z); this.n.push(N.x + B.x * a * 0.6, N.y + B.y * a * 0.6, N.z + B.z * a * 0.6); const s = Math.min(255, tono * mezcla(0.55, 1.35, u) * 128); this.c.push(s, s, s, 255); this.m.push(CERDA, 0, 0, 0); this.r.push(P.x, P.y, P.z, d); if (hu) { this.sI.push(...hu[0]); this.sW.push(...hu[1]); } }
    this.i.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4);
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('aColor', new THREE.BufferAttribute(new Uint8Array(this.c), 4, true)); const m = new THREE.BufferAttribute(new Uint8Array(this.m), 4); m.gpuType = THREE.FloatType; g.setAttribute('aMat', m); g.setAttribute('aRaiz', new THREE.Float32BufferAttribute(this.r, 4)); if (this.sI.length) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(this.sI), 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sW, 4)); } g.setIndex(this.i); return g; }
}
const semilla = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
// El pelo de la pata, sobre la propia lámina
function pelaje(geo, R, n) {
  const C = new Cepillo(), P = geo.attributes.position, N = geo.attributes.normal, M = geo.attributes.aMat, I = geo.index, tri = []; for (let i = 0; i < I.count; i += 3) if (M.getX(I.getX(i)) === PIEL) tri.push(i); const p = new THREE.Vector3(), q = new THREE.Vector3(), T = new THREE.Vector3(1, 0, 0);
  for (let k = 0; k < n; k++) { const i = tri[Math.floor(R() * tri.length)], a = I.getX(i); p.fromBufferAttribute(P, a); q.fromBufferAttribute(N, a); if (p.y * p.y + p.z * p.z > 1e-9 && q.y * p.y + q.z * p.z < 0) continue; p.x += (R() - 0.5) * 0.008; p.z += (R() - 0.5) * 0.004; C.pelo(p, q, T, mezcla(0.016, 0.030, R()), 0.0009, 0, mezcla(0.6, 1.3, R())); } return C.geo();
}
// Las del brazo salen de la piel de verdad, y se mueven con ella
function vello(malla, s, R, n) {
  const g = malla.geometry, P = g.attributes.position, N = g.attributes.normal, M = g.attributes.aMat, X = g.attributes.skinIndex, W = g.attributes.skinWeight, I = g.index, C = new Cepillo(), ho = REPOSO[s ? 8 : 5], co = REPOSO[s ? 9 : 6], mu = REPOSO[s ? 10 : 7], L1 = mu.distanceTo(co), L2 = co.distanceTo(ho), tri = [], p = new THREE.Vector3(), q = new THREE.Vector3(), T = new THREE.Vector3(), e = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let ar = 0;
  for (let i = 0; i < I.count; i += 3) { const v = I.getX(i); if (Math.round(M.getX(v)) !== 0 || (P.getX(v) > 0) === !!s) continue; a.fromBufferAttribute(P, v); if (a.distanceTo(mu) < 0.03) continue; const u = e.copy(a).sub(co).dot(b.copy(mu).sub(co)) / L1; if (u > L1 - 0.005) continue; b.fromBufferAttribute(P, I.getX(i + 1)).sub(a); c.fromBufferAttribute(P, I.getX(i + 2)).sub(a); ar += b.cross(c).length(); tri.push([i, ar]); }
  for (let k = 0; k < n && tri.length; k++) {
    const x = R() * ar; let lo = 0, hi = tri.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; tri[m][1] < x ? lo = m + 1 : hi = m; } const i = tri[lo][0], v = [0, 1, 2].map((j) => I.getX(i + j)); let u1 = R(), u2 = R(); if (u1 + u2 > 1) { u1 = 1 - u1; u2 = 1 - u2; } const w = [1 - u1 - u2, u1, u2];
    p.set(0, 0, 0); q.set(0, 0, 0); for (let j = 0; j < 3; j++) { p.addScaledVector(a.fromBufferAttribute(P, v[j]), w[j]); q.addScaledVector(b.fromBufferAttribute(N, v[j]), w[j]); } q.normalize(); const f = e.copy(p).sub(co).dot(T.copy(mu).sub(co).normalize()), d = f > 0 ? L1 - f : L1 + Math.min(L2, p.distanceTo(co)); if (f <= 0) T.copy(co).sub(ho).normalize(); T.addScaledVector(q, -T.dot(q)).normalize();
    const m = w.indexOf(Math.max(...w)); C.pelo(p, q, T, mezcla(0.013, 0.030, R()), 0.0010, d / (L1 + L2), mezcla(0.55, 1.35, R()), [[0, 1, 2, 3].map((j) => X.getComponent(v[m], j)), [0, 1, 2, 3].map((j) => W.getComponent(v[m], j))]);
  }
  return C.geo();
}
const brota = (mat, u) => { const antes = mat.onBeforeCompile; mat.side = THREE.DoubleSide; mat.onBeforeCompile = (s, r) => { antes(s, r); s.uniforms.uBrota = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aRaiz; uniform float uBrota;').replace('#include <begin_vertex>', '#include <begin_vertex>\n { float br=smoothstep(0.,.13,uBrota*1.14-aRaiz.w); transformed=mix(aRaiz.xyz,transformed,br*(.75+.35*smoothstep(.13,.0,uBrota*1.14-aRaiz.w-.10))); }'); }; const k = mat.customProgramCacheKey(); mat.customProgramCacheKey = () => k + 'brota'; return mat; };

export class Pezunas {
  constructor(B) {
    const per = B.per, R = semilla(4711), pal = { 0: '#8d5f52', 1: '#4a3226', 7: '#2a211c' }; this.B = B; this.cuanto = [0, 0]; this.k = [0, 0]; this.piel0 = per.u.uPal.value[0].clone(); this.m = [];
    this.mPata = materialPersonaje({ paleta: pal, detalle: 2, manchas: -1 });
    for (const s of [0, 1]) {
      const n = 'pata' + s; sumaArma(n, () => pata(s ? -1 : 1)); const g = cuelga(per, n, s); g.material = this.mPata; const uP = { value: 1 }, pelo = new THREE.Mesh(pelaje(geoArma(n), R, 1500), brota(materialPersonaje({ paleta: pal, detalle: 0, manchas: -1 }), uP)); g.add(pelo);
      const uV = { value: 0 }, v = new THREE.SkinnedMesh(vello(per.malla, s, R, 2600), brota(materialPersonaje({ paleta: pal, detalle: 0, manchas: -1 }), uV)); v.bindMode = 'detached'; v.bind(per.esq.esqueleto, new THREE.Matrix4()); per.raiz.add(v); for (const o of [g, pelo, v]) { o.frustumCulled = false; o.castShadow = o.receiveShadow = false; } g.visible = v.visible = false; g.userData.suelta = true; this.m.push({ g, pelo, uP, v, uV, base: g.userData.base });
    }
    this.mats = [this.mPata, ...this.m.flatMap((q) => [q.pelo.material, q.v.material])];
  }
  // La mano ya no agarra nada
  tapa(s) { return this.k[s] > 0.07; }
  paso(dt) {
    const { B } = this; let mx = 0; for (const s of [0, 1]) {
      const q = this.m[s], v = this.k[s] = acerca(this.k[s], this.cuanto[s], this.cuanto[s] > this.k[s] ? 7 : 5, dt), ver = v > 0.05; mx = Math.max(mx, v); q.g.visible = ver; q.v.visible = v > 0.10; if (!ver) continue; const e = suave(0.03, 0.115, v), t = B.reloj, tem = 1 + 0.05 * Math.sin(t * 31 + s) * Math.sin(Math.min(1, v / 0.11) * Math.PI);
      _M.compose(_o, _q.identity(), _s.set(mezcla(0.42, 1.06, e), mezcla(0.40, 1.08, e) * tem, mezcla(0.40, 1.08, e) * tem)); q.g.matrix.multiplyMatrices(B.per.esq.huesos[s ? 10 : 7].matrix, q.base).multiply(_M); q.g.matrixWorldNeedsUpdate = true; q.uP.value = 1.2 * suave(0.03, 0.14, v); q.uV.value = limita((v - 0.12) / 0.88);
    }
    if (mx > 0.01) { const u = B.per.u; for (const m of this.mats) { const w = m.userData.u; for (let i = 0; i < 2; i++) { w.uLuzP.value[i].copy(u.uLuzP.value[i]); w.uLuzC.value[i].copy(u.uLuzC.value[i]); } } }
    B.per.u.uPal.value[0].copy(this.piel0).lerp(_c, 0.42 * suave(0.10, 0.9, mx));
  }
}
const _M = new THREE.Matrix4(), _o = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color('#9a6353');
