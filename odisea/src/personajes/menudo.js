// Lo que cae en las manos de los hambrientos: un pez y una gaviota. Mallas pequeñas y lisas, hechas aquí mismo.
import * as THREE from '../../vendor/three.min.js';
import { suave, mezcla, limita } from '../nucleo/mates.js';

const mat = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0, side: THREE.DoubleSide, ...o });
// Una esfera estirada: f(x, y, z) mueve cada punto de la esfera de radio uno y devuelve [x, y, z]; c, su color
export function bulto(f, c, a = 28, b = 18) { const g = new THREE.SphereGeometry(1, a, b), p = g.attributes.position, K = new Float32Array(p.count * 3); g.rotateX(Math.PI / 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = f(x, y, z), k = c(x, y, z); p.setXYZ(i, ...q); K.set(k, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.computeVertexNormals(); return g; }
// Una lámina curva, con grosor de papel: f(u, v) → [x, y, z]
export function lamina(f, c, nu = 12, nv = 5) { const P = [], K = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(...f(i / nu, j / nv)); K.push(...c(i / nu, j / nv)); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }

export class Pez {
  constructor(padre, tam = 1) {
    this.g = new THREE.Group(); this.mat = mat({ roughness: 0.28, metalness: 0.25 }); const ancho = (z) => Math.pow(suave(-1.02, -0.30, z), 0.8) * Math.pow(limita(1.02 - Math.max(0, z)), 0.45), G = [];
    G.push(bulto((x, y, z) => { const w = ancho(z) * 0.9 + 0.10; return [x * 0.050 * w, y * 0.098 * w, z * 0.27]; }, (x, y, z) => { const l = suave(-0.35, 0.55, y), r = 0.85 + 0.15 * Math.sin(z * 40) * Math.sin(y * 34); return Math.abs(z - 0.80) < 0.055 && Math.abs(y - 0.18) < 0.16 ? [0.02, 0.02, 0.02] : [mezcla(0.82, 0.13, l) * r, mezcla(0.84, 0.22, l) * r, mezcla(0.80, 0.27, l) * r]; }, 32, 36));
    this.cola = new THREE.Mesh(lamina((u, v) => { const s = (v - 0.5) * 2, a = Math.abs(s); return [0, s * (0.020 + 0.105 * u), -u * (0.055 + 0.080 * a)]; }, () => [0.20, 0.27, 0.30], 8, 10), this.mat); this.cola.position.z = -0.262; G.push(lamina((u, v) => [0, 0.075 + v * 0.050 * Math.sin(Math.PI * Math.pow(u, 0.7)), mezcla(0.10, -0.13, u) - v * 0.03], () => [0.17, 0.24, 0.27]));
    for (const s of [-1, 1]) G.push(lamina((u, v) => [s * (0.038 + 0.040 * u), -0.020 - 0.045 * u + 0.014 * v, 0.10 - 0.065 * u - 0.030 * v], () => [0.45, 0.48, 0.44], 6, 3)); for (const q of G) { const m = new THREE.Mesh(q, this.mat); m.castShadow = true; this.g.add(m); } this.g.add(this.cola); this.G = G; this.g.scale.setScalar(tam); this.g.visible = false; padre.add(this.g); this.t = 0;
  }
  paso(dt, brio = 1) { this.t += dt; this.cola.rotation.y = 0.7 * brio * Math.sin(this.t * 17); this.g.rotation.y = (this.gy || 0) + 0.22 * brio * Math.sin(this.t * 17 + 1); }
  quita() { this.g.removeFromParent(); for (const q of this.G) q.dispose(); this.cola.geometry.dispose(); this.mat.dispose(); }
}

const BL = [0.88, 0.88, 0.85], GR = [0.42, 0.45, 0.48], NE = [0.06, 0.06, 0.065];
let GAV = null; // las geometrías del cuerpo son de todas
const gav = () => (GAV ||= {
  cuerpo: bulto((x, y, z) => { const w = Math.pow(suave(-1.05, -0.05, z), 0.6) * Math.pow(limita(1.03 - Math.max(0, z)), 0.55); return [x * 0.074 * (w + 0.06), y * 0.078 * (w + 0.06) + 0.018 * z * z, z * 0.215]; }, (x, y, z) => (y > 0.15 && z < 0.55 ? GR : BL)),
  testa: bulto((x, y, z) => [x * 0.040, y * 0.042 + 0.045, z * 0.052 + 0.225], (x, y, z) => (Math.abs(x) > 0.72 && Math.abs(y - 0.22) < 0.20 && Math.abs(z - 0.42) < 0.24 ? NE : BL), 20, 14),
  pico: bulto((x, y, z) => { const k = 1 - 0.85 * suave(-0.6, 1, z); return [x * 0.012 * k, y * 0.015 * k + 0.038 - 0.010 * suave(0.2, 1, z), z * 0.034 + 0.296]; }, (x, y, z) => (z > 0.35 && y < 0 ? [0.70, 0.12, 0.05] : [0.86, 0.58, 0.12]), 14, 10),
  cola: lamina((u, v) => { const s = (v - 0.5) * 2; return [s * (0.030 + 0.062 * u), 0.020 - 0.010 * s * s, -0.180 - u * (0.135 - 0.02 * s * s)]; }, () => BL, 8, 8),
});
const NU = 16, NV = 6;
export class Gaviota {
  constructor(padre, tam = 1.25) {
    this.g = new THREE.Group(); this.mat = mat({ roughness: 0.82 }); const G = gav(); for (const k in G) { const m = new THREE.Mesh(G[k], this.mat); m.castShadow = true; this.g.add(m); } this.alas = [1, -1].map((s) => { const g = lamina(() => [0, 0, 0], (u, v) => (u > 0.80 || u > 0.62 && v > 0.72 ? NE : v > 0.86 ? BL : GR), NU, NV), m = new THREE.Mesh(g, this.mat); m.castShadow = true; m.frustumCulled = false; this.g.add(m); return { s, g }; }); this.g.scale.setScalar(tam); this.f = Math.random() * 6.28; this.pl = 0; this.ab = 1; this.pinta(0); padre.add(this.g);
  }
  // a: ángulo de la aleteada; el ala se dobla por el codo, que va detrás del hombro
  pinta(a) {
    const b = -0.55 * a + 0.18, ab = this.ab; for (const { s, g } of this.alas) { const P = g.attributes.position; let o = 0; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, v = j / NV, L = 0.62 * u, c = 0.27, r1 = Math.min(L, c), r2 = Math.max(0, L - c), k = 1 - ab, x = Math.cos(a) * r1 * (1 - 0.4 * k) + Math.cos(a + b) * r2 * (1 - 0.85 * k), y = Math.sin(a) * r1 + Math.sin(a + b) * r2, cu = mezcla(0.155, 0.128, u / 0.45) * suave(1.03, 0.55, u) + 0.016, de = 0.055 * Math.sin(Math.min(1, u / 0.42) * Math.PI / 2) - 0.20 * Math.pow(Math.max(0, u - 0.40), 1.5) - r2 * k * 0.8; P.setXYZ(o++, s * (0.045 + x), 0.032 + y + 0.022 * Math.sin(v * Math.PI) * (1 - u), 0.070 + de - v * cu); } P.needsUpdate = true; g.computeVertexNormals(); }
  }
  // vigor: 0 planea, 1 bate con fuerza
  paso(dt, vigor) { this.f += dt * (6 + 9 * vigor); this.pl += (vigor - this.pl) * Math.min(1, dt * 4); this.pinta(0.16 + (0.10 + 0.62 * this.pl) * Math.sin(this.f)); }
  quita() { this.g.removeFromParent(); for (const a of this.alas) a.g.dispose(); this.mat.dispose(); }
}
