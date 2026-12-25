// La nave en alta mar: el casco de siempre, agrandado para poder andar por él, con cubierta corrida, mástil, vela viva y dos timones.
// La nave no se mueve de su sitio. Todo lo que hay fuera (Ítaca, los piratas, los hombres al agua) cuelga del mar y sube y baja con él.
import * as THREE from '../../vendor/three.min.js';
import { mezcla, suave, azar } from '../nucleo/mates.js';
import { Constructor } from './constructor.js';
import { nave, L2 } from './nave.js';
import { naves } from './playa.js';
import { vn, monte } from './antro.js';
import { Oceano } from './oceano.js';
import { Vela, Cabo } from '../graficos/vela.js';
import { XM, NE, YC, YP, HUNDE, CUB, NAVE, medio } from './telepilo.js';

const mudo = { caja() {} }, MAD = [0.78, 0.70, 0.62], OSC = [0.50, 0.44, 0.40];
export function levantaAltaMar({ raiz, mats, mallas, col, tex, Z, C }) {
  const S = {}, cuelga = (geos, padre) => { for (const [k, g] of Object.entries(geos)) { const m = new THREE.Mesh(g, mats[k]); m.castShadow = m.receiveShadow = true; m.name = k; padre.add(m); mallas.push(m); } return padre; };
  const barco = new THREE.Group(); { const q = new Constructor(mudo); q.sub = 1; nave(q, { cubierta: CUB }); cuelga(q.termina(), barco); } barco.scale.set(...NE); barco.position.set(XM, -HUNDE, 0); raiz.add(barco); S.barco = barco;
  // lo que se añade a medida, ya en metros
  const X = (x) => XM + x, zm = NAVE.mastil; C.viga('madera', [X(0), YC - 0.3, zm], [X(0), 9.6, zm - 0.10], 0.155, { r2: 0.085, tinte: [0.75, 0.68, 0.60] }); C.caja('madera', X(0), YC, zm, 0.62, 0.16, 0.72, { r: 0.03, tinte: OSC, veta: 0, col: false }); for (const y of [0.55, 1.05, 1.65]) C.torno('soga', X(0), YC + y, zm, [[0.150, 0], [0.185, 0.03], [0.185, 0.10], [0.150, 0.13]], { lados: 14 }); col.caja(X(0), zm, 0.15, 0.15, YC - 1, 9, 0, { son: 'madera' });
  // obenques y estays; los tres cabos que habrá que cortar van aparte
  S.jarcia = [[[0.02, 9.2, zm], [-1.95, 1.05, -2.2]], [[-0.02, 9.2, zm], [1.95, 1.05, -2.2]], [[0, 9.3, zm], [0, 2.3, NAVE.proa - 0.4]], [[0, 9.3, zm], [0, 3.4, NAVE.popa + 0.5]]]; const jar = new THREE.Group(); { const q = new Constructor(mudo); for (const [a, b] of S.jarcia) q.cuerda('soga', [a, [mezcla(a[0], b[0], 0.5), mezcla(a[1], b[1], 0.5) - 0.10, mezcla(a[2], b[2], 0.5)], b], 0.024, { tramos: 16, lados: 6 }); cuelga(q.termina(), jar); } jar.position.set(XM, 0, 0); raiz.add(jar); S.cabos = jar;
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const z = -5.4 + i * 1.75, x = s * (medio(z) - 0.10); if (Math.abs(z - zm) < 0.5) continue; C.viga('madera', [X(x), YC, z], [X(x - s * 0.02), YC + 0.62, z], 0.04, { tinte: OSC, lados: 7 }); } // cornamusas y barraganetes
  for (const s of [-1, 1]) for (const [z, l] of [[-4.6, 2.2], [-1.6, 2.2], [3.0, 2.2]]) { const x = s * (medio(z) * 0.93 - 0.18); C.caja('madera', X(x), YC + 0.30, z, 0.30, 0.055, l, { veta: 2, r: 0.012, tinte: MAD, col: false, base: true, sub: 1 }); for (const k of [-1, 1]) C.caja('madera', X(x), YC, z + k * (l / 2 - 0.2), 0.24, 0.31, 0.07, { r: 0.01, tinte: OSC, col: false, sub: 2 }); } // bancos corridos contra la borda
  for (const [x, z, e] of [[-0.55, 5.9, 0.9], [-0.15, 6.4, 0.8], [0.55, 6.1, 0.95], [1.15, -6.2, 0.8]]) Z.anfora(X(x), z, e, YC); Z.cajon(X(-1.05), -6.1, 0.7, 0.42, 0.5, 0.2, YC);
  for (const [x, z] of [[1.0, 5.2], [-1.2, 2.0]]) for (let i = 0; i < 4; i++) C.torno('soga', X(x), YC + i * 0.045, z, [[0.30 - i * 0.012, 0], [0.34 - i * 0.012, 0.022], [0.30 - i * 0.012, 0.045], [0.22, 0.03]], { lados: 18 }); // rollos de cabo
  for (const s of [-1, 1]) { const z = NAVE.popa + 1.0; C.viga('madera', [X(s * 0.95), YP + 0.95, z + 0.55], [X(s * 1.55), -0.9, z - 1.1], 0.055, { tinte: OSC }); C.caja('madera', X(s * 1.62), -1.55, z - 1.22, 0.07, 1.1, 0.42, { r: 0.02, veta: 1, tinte: OSC, col: false, sub: 1, base: true }); C.viga('madera', [X(s * 0.98), YP + 0.88, z + 0.48], [X(s * 0.42), YP + 0.92, z + 0.62], 0.032, { tinte: MAD }); } // las dos espadillas
  S.candil = Z.antorcha(X(0), YC + 2.15, zm - 0.24, { tam: 0.30, fuerza: 2.6, radio: 9, tipo: 'tea', on: false }); C.torno('bronce', X(0), YC + 2.0, zm - 0.24, [[0, 0], [0.07, 0.02], [0.10, 0.08], [0.09, 0.09], [0, 0.05]], { lados: 12 });
  // el mar, y lo que lleva encima
  const mar = S.oceano = new Oceano(raiz, XM, 0); mar.m.name = 'oceano'; const bal = mar.bal;
  S.vela = null; S.montaVela = () => { S.vela?.quita(); S.vela = new Vela(jar, tex, { y: 8.55, z: zm + 0.20, L: 4.7, H: 4.7 }); return S.vela; }; S.montaVela(); S.escota = new Cabo(jar, tex, 0.024, 18); S.braza = [0, 1].map(() => new Cabo(jar, tex, 0.016, 12)); S.cabo = (r, n) => new Cabo(jar, tex, r, n);
  // Ítaca: el Nérito con sus bosques, y las hogueras de quien guarda el rebaño
  { const g = new THREE.Group(), R = azar(66), alto = (u, v) => { const x = (u - 0.5) * 2, m = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), 2.3)), 0.8), d = Math.sin(Math.PI * Math.min(1, v * 0.72 + 0.02)); return m * Math.pow(Math.max(0, d), 0.8) * (0.30 + 1.05 * monte(u * 260 + 30, v * 150 + 80) + 0.42 * suave(0.22, 0.02, Math.abs(u - 0.62)) + 0.20 * suave(0.16, 0.02, Math.abs(u - 0.24))) - 0.03; }, N = 120, V = 26, P = [], K = [], I = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= N; i++) { const u = i / N, v = j / V, h = alto(u, v) * 74; P.push((u - 0.5) * 460, h - 1.5, v * 150); const b = vn(u * 90, v * 30), c = h < 3 ? [0.58, 0.52, 0.42] : b > 0.5 - h * 0.002 ? [0.13, 0.17, 0.09] : [0.38, 0.34, 0.26]; K.push(...c); } for (let j = 0; j < V; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); q.setIndex(I); q.computeVertexNormals(); { const n = q.attributes.normal; if (n.getY(N * 3) < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } q.setIndex(I); q.computeVertexNormals(); } } const m = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); m.name = 'itaca'; g.add(m);
    const lum = new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, map: halo() }); g.hogueras = [[0.44, 0.20, 7], [0.60, 0.16, 6], [0.71, 0.26, 5], [0.33, 0.24, 4.6], [0.52, 0.10, 4]].map(([u, v, s]) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), lum.clone()); b.position.set((u - 0.5) * 460, alto(u, v) * 74 + 1.2, v * 150 - 1); b.scale.setScalar(s); b.rotation.y = Math.PI; b.userData.s = s; g.add(b); return b; }); for (let i = 0; i < 40; i++) void R(); g.position.set(-30, 0, 900); g.visible = false; bal.add(g); S.itaca = g; }
  // la nave de los piratas, con vela parda
  { const g = new THREE.Group(), q = new Constructor(mudo); naves(q); for (const [k, ge] of Object.entries(q.termina())) { const m = new THREE.Mesh(ge, mats[k]); m.castShadow = m.receiveShadow = true; m.name = k; g.add(m); } g.position.set(-60, 0.1, -80); g.visible = false; bal.add(g); S.pirata = g; }
  return S;
}
let HALO = null;
export function halo() { if (HALO) return HALO; const S = 64, D = new Uint8Array(S * S * 4); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const r = Math.hypot(i - 31.5, j - 31.5) / 31.5, k = Math.max(0, 1 - r), v = Math.pow(k, 2.2) * 0.55 + Math.pow(k, 9) * 1.4, o = (j * S + i) * 4; D[o] = Math.min(255, 255 * v * 1.25); D[o + 1] = Math.min(255, 150 * v); D[o + 2] = Math.min(255, 60 * v); D[o + 3] = 255; } HALO = new THREE.DataTexture(D, S, S); HALO.magFilter = HALO.minFilter = THREE.LinearFilter; HALO.colorSpace = THREE.SRGBColorSpace; HALO.needsUpdate = true; return HALO; }
void L2;
