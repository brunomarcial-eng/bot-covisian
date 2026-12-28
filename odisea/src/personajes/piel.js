// Una piel de vaca desollada que anda sola. No tiene huesos: una rejilla con forma de cuero tendido que ondula, se alza y se enrolla.
// Por fuera, el pelo de las vacas del Sol; por dentro, el cuero. alz: 0 tendida, 1 alzada de la mitad para arriba · env: 1, cerrada alrededor de alguien
import * as THREE from '../../vendor/three.min.js';
import { pelaje, RESES } from './fieras.js';
import { suave, mezcla, limita, acerca } from '../nucleo/mates.js';

const PI = Math.PI, LARGO = 2.15, GRUESO = 0.016, gau = (x, c, a) => Math.exp(-(((x - c) / a) ** 2));
// Medio ancho del cuero a lo largo: cuello, manos, tronco, patas y el rabo
const ancho = (v) => 0.035 + (0.13 + 0.34 * suave(0.06, 0.20, v)) * suave(1.0, 0.88, v) * suave(-0.03, 0.03, v) + 0.33 * gau(v, 0.215, 0.050) + 0.36 * gau(v, 0.800, 0.055);
const h3 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, nu2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = suave(0, 1, x - i), v = suave(0, 1, y - j); return mezcla(mezcla(h3(i, j), h3(i + 1, j), u), mezcla(h3(i, j + 1), h3(i + 1, j + 1), u), v); };

export class CuerpoPiel {
  constructor(tam = 1, capa = 0, fina = true) {
    const NU = this.NU = fina ? 16 : 10, NV = this.NV = fina ? 40 : 24, W = NU + 1, n = W * (NV + 1); this.n = n; this.tam = tam; this.capa = capa; this.W = Float32Array.from({ length: NV + 1 }, (_, j) => ancho(j / NV));
    const P = this.P = new Float32Array(n * 6), N = this.N = new Float32Array(n * 6), R = new Float32Array(n * 6), K = new Uint8Array(n * 8), I = []; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const o = j * W + i, u = i / NU * 2 - 1, v = j / NV, x = u * this.W[j], z = LARGO * (0.5 - v), man = suave(0.52, 0.60, nu2(x * 3.1 + capa * 7.3 + 9, z * 2.7 + capa * 3.1) * 0.75 + 0.25 * nu2(x * 11 + 40, z * 11)), ma = 0.92 + 0.16 * nu2(x * 9 + 5, z * 9 + 2), ori = suave(0.80, 1, Math.abs(u));
      for (const [q, y, g, b] of [[o, GRUESO, mezcla(0.86, 0.10, man) - 0.10 * ori, 0], [o + n, 0, 0.30 + 0.45 * nu2(x * 6, z * 5) + 0.25 * ori, 1]]) { R[q * 3] = x + 0.6; R[q * 3 + 1] = y + b; R[q * 3 + 2] = z; K[q * 4] = ma / 1.992 * 255; K[q * 4 + 1] = limita(g) * 255; K[q * 4 + 2] = b / 4 * 255; K[q * 4 + 3] = 255; }
    }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; I.push(a, c, b, b, c, d, a + n, b + n, c + n, b + n, d + n, c + n); }
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', this.aP = new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', this.aN = new THREE.BufferAttribute(N, 3)); g.setAttribute('aResto', new THREE.BufferAttribute(R, 3)); g.setAttribute('aColor', new THREE.BufferAttribute(K, 4, true)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 1.7);
    const m = this.mat = pelaje('piel', { ...RESES[capa % 3], osc: ['#4a2f1c', '#3a2a20', '#5b3a20'][capa % 3], cri: '#9c6248', iri: '#000000', ojo: [0, 90, 0, 0.01], mira: [0, 0, 1], veta: 0.30 }), antes = m.onBeforeCompile; m.onBeforeCompile = (s) => { antes(s); s.vertexShader = s.vertexShader.replace('attribute vec4 aColor;', 'attribute vec4 aColor; attribute vec3 aResto;').replace('vRest=position;', 'vRest=aResto;'); }; // el dibujo del pelo va con el cuero, no con el sitio
    this.malla = new THREE.Mesh(g, m); this.malla.castShadow = this.malla.receiveShadow = true; this.raiz = new THREE.Group(); this.raiz.scale.setScalar(tam); this.raiz.add(this.malla); this.M = Array.from({ length: 12 }, () => new THREE.Matrix4());
    this.t = Math.random() * 20; this.f = Math.random(); this.alz = this.alzQ = this.env = this.envQ = 0; this.abre = 0; this.brio = 1; this.on = 0; this.R = 0.36; this.fuerza = 1; this.accion = null; this.lado = 1; this.cabQ = this.oreQ = this.bocaQ = this.giraQ = 0; this.C = new Float32Array((NV + 1) * 5); this.forma();
  }
  // Los centros de cada fila, de la cola a la cabeza, y después el ancho curvado alrededor
  forma() {
    const { NU, NV, C, P, N, n, alz: a, env: e, t, on } = this, W = NU + 1, ds = LARGO / NV * mezcla(1, 0.84, e), am = this.amp = 0.15 * on * (1 - e) * (1 - 0.7 * a); let y = 0.02, z = mezcla(-LARGO / 2, -this.R, e);
    for (let j = NV; j >= 0; j--) { const s = 1 - j / NV, al = PI / 2 * (a * (0.98 * suave(0.26, 0.62, s) + 0.55 * suave(0.80, 1.0, s) * (0.7 + 0.3 * Math.sin(t * 5)))), th = mezcla(al, PI / 2 + 0.05 * Math.sin(t * 9 + s * 7), e), w = 2 * PI * (s * 1.25 - this.f), on_ = Math.pow(Math.max(0, Math.sin(w)), 1.4), o = j * 5; C[o] = y; C[o + 1] = z; C[o + 2] = Math.cos(th); C[o + 3] = Math.sin(th); C[o + 4] = am * on_ * suave(0, 0.08, s) + 0.10 * a * Math.sin(t * 4 - s * 5) * suave(0.5, 1, s); y += Math.sin(th) * ds; z += Math.cos(th) * ds; }
    const ca = 1.15 * a * (1 - e), kE = e / this.R * (1 - 0.62 * this.abre) * this.fuerza;
    for (let j = 0; j <= NV; j++) {
      const s = 1 - j / NV, o = j * 5, cy = C[o], cz = C[o + 1], co = C[o + 2], si = C[o + 3], ho = C[o + 4], k = Math.max(0.0001, ca * suave(0.3, 0.7, s) + kE * (1 + 0.10 * Math.sin(t * 11 + s * 9) + 0.06 * Math.sin(t * 17 - s * 15))), an = mezcla(this.W[j], 0.74 + 0.34 * this.W[j], e);
      for (let i = 0; i <= NU; i++) {
        const u = i / NU * 2 - 1, x = u * an, au = Math.abs(u), q = k * x, X = Math.sin(q) / k, D = (1 - Math.cos(q)) / k, r = (1 - e) * (0.030 * Math.sin(t * 6 * on + x * 13 + j * 0.7) + 0.022) * au * au * (0.4 + on) + ho * (1 - 0.55 * au * au), h = r - D, p = (j * W + i) * 3; // a lo largo del cuero hacia arriba de la fila: normal (0, co, -si)
        P[p] = X; P[p + 1] = Math.max(0.004, cy + co * h); P[p + 2] = cz - si * h;
      }
    }
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const p = (j * W + i) * 3, a1 = (j * W + Math.max(0, i - 1)) * 3, a2 = (j * W + Math.min(NU, i + 1)) * 3, b1 = (Math.max(0, j - 1) * W + i) * 3, b2 = (Math.min(NV, j + 1) * W + i) * 3, ax = P[a2] - P[a1], ay = P[a2 + 1] - P[a1 + 1], az = P[a2 + 2] - P[a1 + 2], bx = P[b1] - P[b2], by = P[b1 + 1] - P[b2 + 1], bz = P[b1 + 2] - P[b2 + 2]; let x = by * az - bz * ay, y2 = bz * ax - bx * az, z2 = bx * ay - by * ax; const l = Math.hypot(x, y2, z2) || 1; x /= l; y2 /= l; z2 /= l; // de la cola a la cabeza por el ancho: hacia fuera
      N[p] = x; N[p + 1] = y2; N[p + 2] = z2; const q = p + n * 3; N[q] = -x; N[q + 1] = -y2; N[q + 2] = -z2; P[q] = P[p]; P[q + 1] = P[p + 1]; P[q + 2] = P[p + 2]; P[p] += x * GRUESO; P[p + 1] += y2 * GRUESO; P[p + 2] += z2 * GRUESO;
    }
    this.aP.needsUpdate = this.aN.needsUpdate = true;
  }
  sobre(h, x, y, z, v) { return v.set(x, y, z); }
  haz(n) { this.accion = n; } cae() { this.muerta = true; this.alzQ = 0; this.envQ = 0; } detalle() { }
  paso(dt, v = 0) { const mv = Math.min(1, Math.abs(v) / 1.6); this.t += dt * (this.muerta ? 0.1 : 1); this.f = (this.f + dt * (0.25 + 0.55 * Math.abs(v)) * (this.muerta ? 0 : 1)) % 1; this.on = acerca(this.on, this.muerta ? 0.05 : (0.30 + 0.70 * mv) * this.brio, this.muerta ? 2.5 : 5, dt); this.alz = acerca(this.alz, this.alzQ, this.alzQ > this.alz ? 6 : 13, dt); this.env = acerca(this.env, this.envQ, this.envQ > this.env ? 12 : 7, dt); if (this.quietas > 1.5) return; if (this.muerta && this.on < 0.06 && this.alz < 0.01 && this.env < 0.01) this.quietas = (this.quietas || 0) + dt; this.forma(); }
  quita() { this.raiz.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
