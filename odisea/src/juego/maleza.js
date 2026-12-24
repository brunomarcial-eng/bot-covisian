// Maleza que se corta de verdad. Cada tajo de la espada, usada como machete, siega lo que toca: las hojas salen
// despedidas y revolotean, las lianas se parten por donde pasa el filo, los tallos se tronchan, y todo queda en el suelo.
import * as THREE from '../../vendor/three.min.js';
import { limita, mezcla, suave } from '../nucleo/mates.js';

const PI = Math.PI, az = (k) => (Math.random() * 2 - 1) * k, _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _d = new THREE.Quaternion(), _v = new THREE.Vector3(), TUMBA = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -PI / 2), Y = new THREE.Vector3(0, 1, 0);
// Altura del filo al entrar y al salir en cada tajo. El último repasa el hueco entero.
// cuelga: cae lo que queda por debajo del corte (lianas). crece: cae lo que queda por encima (zarzas)
export const TAJOS = { cuelga: [[2.05, 1.05], [2.05, 1.00], [2.55, 1.75], [2.60, 2.35]], crece: [[1.55, 0.80], [1.45, 0.72], [0.95, 0.42], [0.85, 0.36], [0.30, 0.20]] };
const FONDO = { cuelga: 9, crece: [1.7, 1.7, 2.3, 2.3, 4] };

export class Maleza {
  // g: el grupo, con sus hojas repetidas y sus tallos macizos; suelo(x, z): altura del terreno en el mundo
  constructor(J, g, suelo, modo) {
    this.J = J; this.g = g; this.modo = modo; this.n = 0; this.hojas = []; this.tallos = []; this.vivas = []; this.trozos = []; const o = g.position; this.suelo = (x, z) => suelo(x + o.x, z + o.z) - o.y;
    const S = []; g.traverse((m) => { if (m.isInstancedMesh) this.hojas.push({ m, M: m.instanceMatrix.array.slice(), est: new Uint8Array(m.count) }); else if (m.isMesh) S.push(m); });
    for (const m of S) {
      const I = m.geometry.index.array, n = m.geometry.attributes.position.count, U = new Int32Array(n).map((_, i) => i), raiz = (i) => { while (U[i] !== i) i = U[i] = U[U[i]]; return i; }; for (let i = 0; i < I.length; i += 3) { const a = raiz(I[i]); U[raiz(I[i + 1])] = a; U[raiz(I[i + 2])] = a; }
      const C = new Int32Array(I.length / 3).map((_, i) => raiz(I[i * 3])), v = m.geometry; m.geometry = v.toNonIndexed(); m.geometry.boundingSphere = v.boundingSphere?.clone() || null; if (m.geometry.boundingSphere) m.geometry.boundingSphere.radius += 3; v.dispose(); const P = m.geometry.attributes.position; P.setUsage(THREE.DynamicDrawUsage); this.tallos.push({ m, P, P0: P.array.slice(), C, est: new Uint8Array(C.length) });
    }
  }
  repone() { this.n = 0; this.vivas.length = this.trozos.length = 0; for (const h of this.hojas) { h.m.instanceMatrix.array.set(h.M); h.m.instanceMatrix.needsUpdate = true; h.est.fill(0); } for (const t of this.tallos) { t.P.array.set(t.P0); t.P.needsUpdate = true; t.est.fill(0); } }
  get tajos() { return TAJOS[this.modo].length; }
  // c: { x, z, g } quien corta, en el mundo, y hacia dónde mira; s: 1 de derecha a izquierda, -1 del revés; k: qué tajo es
  taja(c, s, k) {
    const { J, modo } = this, T = TAJOS[modo], u = Math.min(k, T.length - 1), fin = k >= T.length - 1, [hA, hB] = T[u], S = Math.sin(c.g), K = Math.cos(c.g), o = this.g.position, fondo = (modo === 'crece' ? FONDO.crece[u] : FONDO.cuelga) + (c.dist || 0), ra = fin ? 1.3 : 0.98, rb = fin ? 1.3 : 0.52, ys = c.y - o.y; let n = 0;
    // si el punto cae: r es lo lateral desde el que corta, contado hacia el lado del que viene el filo
    const cae = (x, y, z, m = 0) => { const dx = x + o.x - c.x, dz = z + o.z - c.z, r = (-dx * K + dz * S) * s, d = dx * S + dz * K; if (r > ra + m || r < -rb - m || d < -0.4 || d > fondo) return false; const h = ys + mezcla(hB, hA, limita((r + rb) / (ra + rb))); return modo === 'cuelga' ? y < h + 0.12 : y > h - 0.10; };
    const vx = K * s, vz = -S * s, lanza = (f) => { const e = 1.1 + Math.random() * 1.9; return new THREE.Vector3(vx * e * f + S * 0.5 + az(0.7), 0.5 + Math.random() * 1.5 * f, vz * e * f + K * 0.5 + az(0.7)); };
    for (const h of this.hojas) { const A = h.m.instanceMatrix.array; for (let i = 0; i < h.est.length; i++) { if (h.est[i]) continue; const j = i * 16, x = A[j + 12], y = A[j + 13], z = A[j + 14]; if (!cae(x, y, z, 0.16)) continue; h.est[i] = 1; _m.fromArray(A, j).decompose(_p, _q, _s); this.vivas.push({ h, i, p: _p.clone(), q: _q.clone(), e: _s.x, v: lanza(1), w: new THREE.Vector3(az(1), az(1), az(1)).normalize(), a: 2 + Math.random() * 5, t: 0, f: az(3), y: 0.04 + Math.random() * 0.10, en: 0 }); n++; } }
    for (const t of this.tallos) { const P = t.P.array, L = new Map(); for (let i = 0; i < t.C.length; i++) { if (t.est[i]) continue; const j = i * 9; if (!cae((P[j] + P[j + 3] + P[j + 6]) / 3, (P[j + 1] + P[j + 4] + P[j + 7]) / 3, (P[j + 2] + P[j + 5] + P[j + 8]) / 3)) continue; t.est[i] = 1; let l = L.get(t.C[i]); if (!l) L.set(t.C[i], l = []); l.push(i); } for (const l of L.values()) { this.trozos.push(this.trozo(t, l, lanza(modo === 'cuelga' ? 0.35 : 0.8), vx + S, vz + K)); n++; } }
    return n;
  }
  trozo(t, l, v, vx, vz) { const P = t.P.array, c = new THREE.Vector3(); for (const i of l) for (let k = 0; k < 9; k++) c.setComponent(k % 3, c.getComponent(k % 3) + P[i * 9 + k]); c.divideScalar(l.length * 3); const R = new Float32Array(l.length * 9); let alto = 0; l.forEach((i, a) => { for (let k = 0; k < 9; k++) R[a * 9 + k] = P[i * 9 + k] - c.getComponent(k % 3); for (let k = 1; k < 9; k += 3) alto = Math.max(alto, Math.abs(R[a * 9 + k])); }); const e = new THREE.Vector3(vz + az(0.4), 0, -vx + az(0.4)).normalize(); /* se vence hacia donde va el filo y lejos de quien corta */ return { t, l, R, p: c, v, e, alto, a: 0, w: 0.6 + Math.random(), quieto: false }; }
  paso(dt) {
    if (this.vivas.length) { for (let i = this.vivas.length - 1; i >= 0; i--) { const q = this.vivas[i]; if (this.hoja(q, dt)) this.vivas.splice(i, 1); } for (const h of this.hojas) h.m.instanceMatrix.needsUpdate = true; }
    if (this.trozos.length) { for (let i = this.trozos.length - 1; i >= 0; i--) if (this.cae(this.trozos[i], dt)) this.trozos.splice(i, 1); for (const t of this.tallos) t.P.needsUpdate = true; }
  }
  // Una rama con hojas: pesa poco, así que el aire la frena, la mece y la hace girar; al tocar suelo se tumba
  hoja(q, dt) {
    q.t += dt; const { p, v } = q, y = this.suelo(p.x, p.z) + q.y; let fin = false;
    if (!q.en) { const k = Math.exp(-2.3 * dt); v.y -= 9.8 * dt; v.multiplyScalar(k); p.addScaledVector(v, dt); p.x += Math.sin(q.t * 6 + q.f) * 0.5 * dt; p.z += Math.cos(q.t * 5 + q.f) * 0.5 * dt; q.q.premultiply(_d.setFromAxisAngle(q.w, q.a * dt)); if (p.y < y + 0.22 * q.e) q.en = 0.001; } else { q.en += dt; const u = limita(q.en / 0.34); p.y += (y - p.y) * Math.min(1, dt * 12); v.multiplyScalar(Math.exp(-7 * dt)); p.x += v.x * dt; p.z += v.z * dt; q.q.slerp(_d.setFromAxisAngle(Y, q.f * 2).multiply(TUMBA), Math.min(1, dt * 11)); if (u >= 1) { p.y = y; fin = true; } }
    _s.setScalar(q.e * mezcla(1, 0.80, suave(0, 0.3, q.en))); _m.compose(p, q.q, _s).toArray(q.h.m.instanceMatrix.array, q.i * 16); return fin;
  }
  // Un tallo o un trozo de liana: cae a plomo, y se vence sobre un lado en cuanto apoya
  cae(q, dt) {
    const { p, v } = q; v.y -= 9.8 * dt; v.x *= 1 - 1.2 * dt; v.z *= 1 - 1.2 * dt; p.addScaledVector(v, dt); const y = this.suelo(p.x, p.z) + 0.03 + q.alto * Math.max(0.03, Math.cos(q.a)); q.w += (p.y <= y + 0.05 ? 9 : 1.2) * Math.sin(q.a + 0.15) * dt; q.a = Math.min(PI / 2, q.a + q.w * dt); let fin = false; if (p.y <= y) { p.y = y; v.y = 0; v.x *= 1 - 5 * dt; v.z *= 1 - 5 * dt; fin = q.a >= PI / 2; }
    _q.setFromAxisAngle(q.e, q.a); const P = q.t.P.array, { R } = q; for (let a = 0; a < q.l.length; a++) { const j = q.l[a] * 9; for (let k = 0; k < 9; k += 3) { _v.set(R[a * 9 + k], R[a * 9 + k + 1], R[a * 9 + k + 2]).applyQuaternion(_q); P[j + k] = _v.x + p.x; P[j + k + 1] = _v.y + p.y; P[j + k + 2] = _v.z + p.z; } } return fin;
  }
}
