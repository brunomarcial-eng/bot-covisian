// Caídas: al morir, el cuerpo pasa de la animación a un muñeco de física (puntos unidos por huesos)
// que conserva el movimiento que llevaba, cede por las rodillas y se amolda al suelo. Las armas se sueltan.
import * as THREE from '../../vendor/three.min.js';
import { REPOSO } from './esqueleto.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// Puntos: [hueso, desplazamiento desde su articulación, radio, ligereza]
const P = [[11, [0, 0, 0], 0.100, 0.55], [14, [0, 0, 0], 0.100, 0.55], [1, [0, 0, 0], 0.105, 0.5], [5, [0, 0, 0], 0.075, 0.6], [8, [0, 0, 0], 0.075, 0.6], [3, [0, 0, 0], 0.075, 0.55], [4, [0, 0.105, 0.005], 0.105, 0.75], [6, [0, 0, 0], 0.045, 1], [9, [0, 0, 0], 0.045, 1], [7, [0, 0, 0], 0.030, 1.3], [10, [0, 0, 0], 0.030, 1.3], [12, [0, 0, 0], 0.058, 0.8], [15, [0, 0, 0], 0.058, 0.8], [13, [0, 0, 0], 0.050, 1], [16, [0, 0, 0], 0.050, 1], [13, [0.004, -0.052, 0.150], 0.018, 1.4], [16, [-0.004, -0.052, 0.150], 0.018, 1.4], [2, [0, 0.080, 0.125], 0.020, 0.7], [0, [0, -0.02, 0.105], 0.020, 0.7]];
const N = P.length, R0 = P.map(([b, d]) => REPOSO[b].clone().add(V(...d))), dist = (a, b) => R0[a].distanceTo(R0[b]);
const RIG = [[0, 1], [0, 2], [1, 2], [0, 18], [1, 18], [2, 18], [3, 4], [3, 5], [4, 5], [3, 17], [4, 17], [5, 17], [2, 5], [2, 3], [2, 4], [2, 17], [5, 6], [3, 7], [7, 9], [4, 8], [8, 10], [0, 11], [11, 13], [1, 12], [12, 14], [13, 15], [14, 16]].map(([a, b]) => [a, b, dist(a, b)]);
const LIM = [[0, 3, 0.84, 1.05], [1, 4, 0.84, 1.05], [0, 4, 0.88, 1.04], [1, 3, 0.88, 1.04], [18, 17, 0.70, 1.10], [6, 17, 0.80, 1.16], [6, 3, 0.74, 1.22], [6, 4, 0.74, 1.22], [6, 2, 0.88, 1.01], [11, 15, 0.90, 1.10], [12, 16, 0.90, 1.10], [0, 13, 0.42, 1], [1, 14, 0.42, 1], [11, 2, 0.62, 1.02], [12, 2, 0.62, 1.02], [3, 9, 0.40, 1.15], [4, 10, 0.40, 1.15]].map(([a, b, m, M]) => [a, b, dist(a, b) * m, dist(a, b) * M]).concat([[11, 12, 0.15, 0.85], [13, 14, 0.12, 1.0], [7, 2, 0.20, 9], [8, 2, 0.20, 9], [9, 2, 0.17, 9], [10, 2, 0.17, 9], [9, 18, 0.13, 9], [10, 18, 0.13, 9], [11, 1, 0.42, 9], [12, 0, 0.42, 9]]);
const _a = V(), _b = V(), _c = V(), _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const marco = (x, y, q) => { _x.copy(x).normalize(); _y.copy(y).addScaledVector(_x, -y.dot(_x)).normalize(); _z.crossVectors(_x, _y); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
const invR = (x, y) => marco(x, y, new THREE.Quaternion()).invert();
const mid = (a, b) => a.clone().add(b).multiplyScalar(0.5), PEL0 = mid(R0[0], R0[1]);
const iPel = invR(R0[0].clone().sub(R0[1]), R0[2].clone().sub(PEL0)), iTor = invR(R0[3].clone().sub(R0[4]), R0[5].clone().sub(R0[2])), iCab = invR(V(1, 0, 0), R0[6].clone().sub(R0[5]));
const iPie = [0, 1].map((s) => invR(R0[15 + s].clone().sub(R0[13 + s]), V(1, 0, 0)));

// Dónde está cada punto ahora mismo, en el mundo
export function puntos(per, sal) { const E = per.esq, r = per.raiz, e = r.scale.x || 1, g = r.rotation.y, c = Math.cos(g), s = Math.sin(g); for (let i = 0; i < N; i++) { const [b, d] = P[i]; _a.set(d[0], d[1], d[2]).applyQuaternion(E.q[b]).add(E.p[b]); sal[i * 3] = r.position.x + e * (_a.x * c + _a.z * s); sal[i * 3 + 1] = r.position.y + e * _a.y; sal[i * 3 + 2] = r.position.z + e * (-_a.x * s + _a.z * c); } return sal; }
export const NPUNTOS = N;

export class Caida {
  // dx, dz: hacia dónde empuja el golpe; f: fuerza; lento: el cuerpo se deja caer sin golpe
  constructor(ani, col, { dx = 0, dz = 0, f = 1, lento = false, baja = 0, antes = null, dt = 0.016 } = {}) {
    this.per = ani.per; this.col = col; this.t = 0; this.fin = false; this.toco = false; this.resto = 0; this.T = lento ? 0.75 : 0.34; const e = this.e = this.per.raiz.scale.x || 1, w = this.w = puntos(this.per, new Float32Array(N * 3)), a = this.a = new Float32Array(N * 3), h = 1 / 120; this.suelo = new Float32Array(N); this.s0 = Math.random() - 0.5;
    const k = [0.45, 0.45, 0.9, 1.5, 1.5, 1.6, 1.9, 1.3, 1.3, 1.1, 1.1, 0.7, 0.7, 0, 0, 0, 0, 1.4, 0.5], g = this.per.raiz.rotation.y, lx = Math.cos(g), lz = -Math.sin(g), gi = this.s0 * 1.5 * f; this.lx = lx; this.lz = lz; const adel = dx * Math.sin(g) + dz * Math.cos(g);
    for (let i = 0; i < N; i++) { let vx = 0, vy = 0, vz = 0; if (antes) { const c = (q) => Math.max(-5, Math.min(5, q)); vx = c((w[i * 3] - antes[i * 3]) / dt) * 0.8; vy = c((w[i * 3 + 1] - antes[i * 3 + 1]) / dt) * 0.6; vz = c((w[i * 3 + 2] - antes[i * 3 + 2]) / dt) * 0.8; } vx += dx * k[i] * f * 1.25; vz += dz * k[i] * f * 1.25; vy -= baja * k[i]; const tw = i === 3 || i === 7 ? gi : i === 4 || i === 8 ? -gi : 0; vx += Math.sin(g) * tw; vz += Math.cos(g) * tw; if (i === 11 || i === 12) { const q = adel > -0.2 ? 1.2 : 0.7; vx += Math.sin(g) * q; vz += Math.cos(g) * q; } vx += lx * this.s0 * 0.5 * k[i]; vz += lz * this.s0 * 0.5 * k[i]; a[i * 3] = w[i * 3] - vx * h; a[i * 3 + 1] = w[i * 3 + 1] - vy * h; a[i * 3 + 2] = w[i * 3 + 2] - vz * h; }
  }
  paso(dt) {
    if (this.fin) return; const { w, a, col, e } = this, h = 1 / 120; this.resto = Math.min(0.06, this.resto + dt);
    for (let i = 0; i < N; i++) this.suelo[i] = col ? col.suelo(w[i * 3], w[i * 3 + 2], w[i * 3 + 1], 0.02, 0.30) : 0;
    let mov = 0; while (this.resto >= h) {
      this.resto -= h; this.t += h; const g = 9.8 * h * h * (this.t < this.T ? 0.30 + 0.70 * (this.t / this.T) ** 1.5 : 1), am = this.t > 1.3 ? 0.955 : 0.992; mov = 0;
      for (let i = 0; i < N * 3; i += 3) { const x = w[i], y = w[i + 1], z = w[i + 2]; let vx = (x - a[i]) * am, vy = (y - a[i + 1]) * am, vz = (z - a[i + 2]) * am; const l = Math.hypot(vx, vy, vz), M = 9 * h; if (l > M) { vx *= M / l; vy *= M / l; vz *= M / l; } mov += l; a[i] = x; a[i + 1] = y; a[i + 2] = z; w[i] = x + vx; w[i + 1] = y + vy - g; w[i + 2] = z + vz; }
      if (this.t > this.T && this.t < 2) { const q = 7 * h * h * (this.s0 < 0 ? -1 : 1); for (const o of [33, 36]) { w[o] += this.lx * q; w[o + 2] += this.lz * q; } } // las rodillas acaban venciéndose hacia un lado
      for (let it = 0; it < 7; it++) { for (const [p, q, l] of RIG) this.une(p, q, l * e, 1); for (const [p, q, m, M] of LIM) this.tope(p, q, m * e, M * e); this.rodillas(); this.piso(it === 6); }
    }
    if (col && this.t < 2.4) { const q = this._q || (this._q = { x: 0, y: 0, z: 0 }); for (const i of [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14]) { const r = P[i][2] * e; q.x = w[i * 3]; q.y = w[i * 3 + 1] - 0.10; q.z = w[i * 3 + 2]; if (col.empuja(q, r, 0.22, 0.14)) { a[i * 3] += (q.x - w[i * 3]) * 0.9; a[i * 3 + 2] += (q.z - w[i * 3 + 2]) * 0.9; w[i * 3] = q.x; w[i * 3 + 2] = q.z; } } }
    const cx = (w[0] + w[3]) / 2, cz = (w[2] + w[5]) / 2, r = this.per.raiz; r.position.x = cx; r.position.z = cz; r.position.y = Math.min(this.suelo[0], this.suelo[1], (w[1] + w[4]) / 2); this.vuelca(dt);
    if ((this.t > 1.9 && mov / N < 0.00022) || this.t > 4) this.fin = true;
  }
  une(p, q, l, k) { const w = this.w, i = p * 3, j = q * 3, x = w[j] - w[i], y = w[j + 1] - w[i + 1], z = w[j + 2] - w[i + 2], d = Math.hypot(x, y, z) || 1e-6, wa = P[p][3], wb = P[q][3], m = (d - l) / d * k / (wa + wb), A = m * wa, B = m * wb; w[i] += x * A; w[i + 1] += y * A; w[i + 2] += z * A; w[j] -= x * B; w[j + 1] -= y * B; w[j + 2] -= z * B; }
  tope(p, q, m, M) { const w = this.w, i = p * 3, j = q * 3, d = Math.hypot(w[j] - w[i], w[j + 1] - w[i + 1], w[j + 2] - w[i + 2]); if (d < m) this.une(p, q, m, 0.5); else if (d > M) this.une(p, q, M, 0.5); }
  v(i, s) { return s.set(this.w[i * 3], this.w[i * 3 + 1], this.w[i * 3 + 2]); }
  rodillas() { // la rodilla solo dobla hacia atrás
    const w = this.w; _x.set(w[0] - w[3], w[1] - w[4], w[2] - w[5]).normalize(); for (let s = 0; s < 2; s++) { const c = s * 3, k = (11 + s) * 3, t = (13 + s) * 3; _a.set(w[k] - w[c], w[k + 1] - w[c + 1], w[k + 2] - w[c + 2]); _b.crossVectors(_a, _x).normalize(); _a.set(w[t] - w[k], w[t + 1] - w[k + 1], w[t + 2] - w[k + 2]); const d = _a.dot(_b) - 0.02; if (d > 0) { const q = d * 0.35; w[t] -= _b.x * q; w[t + 1] -= _b.y * q; w[t + 2] -= _b.z * q; w[k] += _b.x * q * 0.6; w[k + 1] += _b.y * q * 0.6; w[k + 2] += _b.z * q * 0.6; } }
  }
  piso(roza) { const { w, a, e } = this; for (let i = 0; i < N; i++) { const o = i * 3, y = this.suelo[i] + P[i][2] * e; if (w[o + 1] < y) { if (!this.toco && i < 7 && a[o + 1] - w[o + 1] > 0.004) this.toco = true; w[o + 1] = y; if (roza) { const m = i > 12 ? (this.t < 0.6 ? 0.30 : 0.05) : 0.22; a[o] += (w[o] - a[o]) * m; a[o + 2] += (w[o + 2] - a[o + 2]) * m; a[o + 1] = Math.max(a[o + 1], w[o + 1] - 0.0004); } } } }
  // De los puntos a los huesos, en el espacio del personaje
  vuelca(dt) {
    const E = this.per.esq, r = this.per.raiz, e = this.e, g = r.rotation.y, c = Math.cos(g), s = Math.sin(g), w = this.w, L = this.L || (this.L = P.map(() => V())), p = E.p, q = E.q, R = REPOSO;
    for (let i = 0; i < N; i++) { const x = (w[i * 3] - r.position.x) / e, y = (w[i * 3 + 1] - r.position.y) / e, z = (w[i * 3 + 2] - r.position.z) / e; L[i].set(x * c - z * s, y, x * s + z * c); }
    _c.addVectors(L[0], L[1]).multiplyScalar(0.5); marco(_a.subVectors(L[0], L[1]), _b.subVectors(L[2], _c), q[0]).multiply(iPel); p[0].subVectors(R[0], PEL0).applyQuaternion(q[0]).add(_c);
    marco(_a.subVectors(L[3], L[4]), _b.subVectors(L[5], L[2]), q[2]).multiply(iTor); q[1].copy(q[0]).slerp(q[2], 0.5); p[1].copy(L[2]); p[3].copy(L[5]); p[2].subVectors(R[2], R[3]).applyQuaternion(q[2]).add(p[3]);
    _b.subVectors(L[6], L[5]); _a.set(1, 0, 0).applyQuaternion(q[2]); marco(_a.addScaledVector(_y.copy(_b).normalize(), -_a.dot(_y)), _b, q[4]).multiply(iCab); q[4].multiply(_q.setFromAxisAngle(_y.set(0, 1, 0), this.s0 * 1.5 * Math.min(1, this.t * 1.6))); q[3].copy(q[2]).slerp(q[4], 0.5); p[4].subVectors(R[4], R[3]).applyQuaternion(q[3]).add(p[3]);
    for (let k = 0; k < 2; k++) {
      const cl = 17 + k, b = k ? 8 : 5, m = k ? 14 : 11; q[cl].copy(q[2]); p[cl].subVectors(R[cl], R[2]).applyQuaternion(q[2]).add(p[2]);
      p[b].copy(L[3 + k]); p[b + 1].copy(L[7 + k]); p[b + 2].copy(L[9 + k]); _a.addVectors(p[b], p[b + 2]).multiplyScalar(0.5); _a.subVectors(p[b + 1], _a); const l = _a.length(); _b.set(k ? -0.35 : 0.35, 0, -1).applyQuaternion(q[2]); if (l > 0.02) _b.lerp(_a.divideScalar(l), Math.min(1, l * 9)); E.brazoDe(k, _c.copy(_b)); q[b + 2].copy(q[b + 1]);
      p[m].copy(L[k]); p[m + 1].copy(L[11 + k]); p[m + 2].copy(L[13 + k]); _x.subVectors(L[0], L[1]).normalize(); _a.subVectors(p[m + 1], p[m]); _c.crossVectors(_a, _x).normalize(); E.piernaDe(k, _c); _a.set(1, 0, 0).applyQuaternion(q[m + 1]); marco(_b.subVectors(L[15 + k], L[13 + k]), _c.copy(_a), q[m + 2]).multiply(iPie[k]);
    }
    const C = E.cara; C.par += (0.80 - C.par) * Math.min(1, dt * 4); C.boca += (0.35 - C.boca) * Math.min(1, dt * 5); C.ox *= 0.95; C.oy = 0; E.termina(dt, 0);
  }
}
void _q2;

// ---------------------------------------------------------------- armas que caen de la mano
const VARA = { lanza: [-1.05, 1.42, 0.018], espada: [-0.09, 0.66, 0.022], punal: [-0.07, 0.28, 0.018], arco: [-0.62, 0.62, 0.02], tea: [-0.26, 0.42, 0.045], escudo: [-0.39, 0.39, 0.035] };
export class ArmaSuelta {
  constructor(per, m, nombre, col, padre, vel = [0, 0, 0]) {
    const r = per.raiz; r.updateMatrixWorld(true); const M = new THREE.Matrix4().multiplyMatrices(r.matrix, m.matrix); padre.add(m); m.matrix.copy(M); m.matrixAutoUpdate = false; m.matrixWorldNeedsUpdate = true; m.userData.suelta = true; m.frustumCulled = false;
    const [z0, z1, ra] = VARA[nombre] || VARA.espada; this.m = m; this.col = col; this.e = r.scale.x || 1; this.z0 = z0; this.z1 = z1; this.r = ra; this.a = V(0, 0, z0).applyMatrix4(M); this.b = V(0, 0, z1).applyMatrix4(M); this.l = this.a.distanceTo(this.b); this.x = V(1, 0, 0).transformDirection(M); const h = 1 / 90, g = () => (Math.random() - 0.5) * 0.9; const tumba = 1.7 * Math.abs(this.b.y - this.a.y) / this.l, vh = Math.hypot(vel[0], vel[2]) || 1, tx = (vel[0] || g()) / vh * tumba, tz = (vel[2] || g()) / vh * tumba; this.pa = this.a.clone().sub(V(vel[0] + g(), vel[1] + 0.3, vel[2] + g()).multiplyScalar(h)); this.pb = this.b.clone().sub(V(vel[0] + g() + tx, vel[1] - 0.2, vel[2] + g() + tz).multiplyScalar(h)); this.t = 0; this.resto = 0; this.fin = false; this.sono = false;
  }
  paso(dt) {
    if (this.fin) return; const h = 1 / 90; this.resto = Math.min(0.06, this.resto + dt); const { a, b, pa, pb, col } = this, sa = col.suelo(a.x, a.z, a.y, 0.02, 0.25) + this.r, sb = col.suelo(b.x, b.z, b.y, 0.02, 0.25) + this.r;
    while (this.resto >= h) { this.resto -= h; this.t += h; for (const [p, o] of [[a, pa], [b, pb]]) { _a.subVectors(p, o).multiplyScalar(0.995); o.copy(p); p.add(_a); p.y -= 9.8 * h * h; } for (let i = 0; i < 4; i++) { _a.subVectors(b, a); const d = _a.length() || 1, k = (d - this.l) / d * 0.5; a.addScaledVector(_a, k); b.addScaledVector(_a, -k); for (const [p, o, s] of [[a, pa, sa], [b, pb, sb]]) if (p.y < s) { if (o.y - p.y > 0.012) this.golpe = true; p.y = s; o.x += (p.x - o.x) * 0.25; o.z += (p.z - o.z) * 0.25; if (i === 3) { o.y = p.y - Math.max(0, (o.y - p.y) * 0.25) * 0.5; if (p.y - o.y < 0.002) o.y = p.y; } this.toca = true; } } }
    _z.subVectors(b, a).normalize(); _y.set(0, 1, 0); _x.crossVectors(_y, _z); if (_x.lengthSq() > 0.05) { _x.normalize(); if (this.toca || this.z1 < 0.4) this.x.lerp(_x, 1 - Math.exp(-(this.toca ? 14 : 4) * dt)); } _x.copy(this.x).addScaledVector(_z, -this.x.dot(_z)).normalize(); _y.crossVectors(_z, _x); const M = this.m.matrix.makeBasis(_x, _y, _z); M.scale(_b.setScalar(this.e)); _c.copy(a).addScaledVector(_z, -this.z0 * this.e); M.setPosition(_c); this.m.matrixWorldNeedsUpdate = true; if (this.t > 2.6) this.fin = true;
  }
}
