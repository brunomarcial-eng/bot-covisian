// Una soga que se corta: tres cabos que saltan uno a uno, hebras sueltas en la punta y, al final,
// dos mitades que dan el latigazo y se quedan colgando. Mueve la misma malla que levantó el albañil.
import * as THREE from '../../vendor/three.min.js';
import { Constructor } from './constructor.js';
import { suave, limita } from '../nucleo/mates.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), K = 18, G = 9.8, _a = V(), _b = V(), _t = V(), _n = V(), _m = new THREE.Matrix4(), _o = V(), _q = new THREE.Quaternion();

export class Cabo {
  // malla y puntos con los que se hizo la soga; u: por dónde se corta (0..1); suelo: altura del piso
  constructor(malla, pts, r, u, suelo = -99) {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), L = this.L = c.getLength(), n = this.n = Math.ceil(L / (r * 6.6) * 12); this.g = malla.geometry; this.malla = malla; this.r = r; this.suelo = suelo; this.lc = L * u; this.ic = Math.round(n * u); this.lc = this.ic / n * L; const M = [11, 11], h = [this.lc / M[0], (L - this.lc) / M[1]];
    this.P0 = this.g.attributes.position.array.slice(); this.I0 = this.g.index.array.slice(); this.h = h; this.reposo = [0, 1].map((k) => Array.from({ length: M[k] + 1 }, (_, i) => c.getPointAt(limita((k ? this.lc + i * h[1] : i * h[0]) / L)))); const f = c.computeFrenetFrames(n, false); this.N0 = f.normals[0].clone(); this.T0 = f.tangents[0].clone();
    const R = (a) => { const f2 = ((a * 3 / 6.28319) % 1 + 1) % 1 * 2 * Math.PI / 3 - Math.PI / 3, d = r * 0.5, s = r * 0.52; return d * Math.cos(f2) + Math.sqrt(s * s - (d * Math.sin(f2)) ** 2); }; this.w = Array.from({ length: K + 1 }, (_, j) => R(j / K * 2 * Math.PI)); this.punto = c.getPointAt(this.ic / n); this.eje = c.getTangentAt(this.ic / n).negate(); // hacia arriba
    this.hebras = [0, 1].map((k) => this.penacho(k)); this.nuevo();
  }
  penacho(k) { // tres cabos deshilachados y un puñado de hebras, abiertos como una flor
    const r = this.r, az = (i) => { const s = Math.sin(i * 12.9 + k * 7.7) * 43758.5; return s - Math.floor(s); }, g = [0, 1, 2].map(() => new THREE.Group()); const G2 = new THREE.Group(); for (let s = 0; s < 3; s++) { const D = new Constructor({ caja() {} }), a0 = (s + 0.5) / 3 * 6.283; D.cuerda('soga', [0, 0.35, 0.7, 1].map((t) => { const a = a0 + t * 1.1, d = r * (0.46 + 0.75 * t * t); return [Math.cos(a) * d, t * r * 1.5, Math.sin(a) * d]; }), r * 0.42, { tramos: 6, lados: 7, fibra: true, r2: r * 0.16, tinte: [1.25, 1.14, 0.92] }); for (let i = 0; i < 9; i++) { const a = a0 + (az(i + s * 9) - 0.5) * 2.4, l = r * (1.5 + 2.4 * az(i + 31 + s * 9)), ab = r * (0.6 + 1.7 * az(i + 57 + s * 9)); D.cuerda('soga', [0, 0.4, 0.75, 1].map((t) => [Math.cos(a + t * 0.7) * (r * 0.4 + ab * t * t), l * t - 0.35 * l * t * t * az(i + 80), Math.sin(a + t * 0.7) * (r * 0.4 + ab * t * t)]), r * 0.055, { tramos: 6, lados: 4, fibra: true, r2: r * 0.02, tinte: [1.5, 1.38, 1.12] }); } const m = new THREE.Mesh(D.termina().soga, this.malla.material); this.alumbra(m.geometry); g[s].add(m); G2.add(g[s]); } G2.matrixAutoUpdate = false; G2.visible = false; this.malla.parent.add(G2); return { g: G2, s: g }; }
  alumbra(q) { const o = this.g.attributes, i = this.ic * (K + 1) + 4; for (const n of ['aLuz', 'aDir']) if (o[n] && q.attributes[n]) { const A = q.attributes[n], B = o[n]; for (let v = 0; v < A.count; v++) for (let c = 0; c < 4; c++) A.array[v * 4 + c] = B.array[i * 4 + c]; A.needsUpdate = true; } } // la luz horneada de la soga, prestada
  nuevo() { this.p = 0; this.roto = false; this.vivo = false; this.t = 0; this.cabos = [0, 0, 0]; this.x = this.reposo.map((l) => l.map((v) => v.clone())); this.a = this.reposo.map((l) => l.map((v) => v.clone())); this.g.attributes.position.array.set(this.P0); this.g.attributes.position.needsUpdate = true; this.g.index.array.set(this.I0); this.g.index.needsUpdate = true; for (const h of this.hebras) h.g.visible = false; this.malla.frustumCulled = true; }
  // p 0..1: cuánto se ha cortado; (fx, fy, fz): tirón de la hoja sobre la soga. Devuelve cuántos cabos han saltado en este paso
  corta(p, fx, fy, fz) { let n = 0; this.vivo = true; this.p = Math.max(this.p, p); for (let s = 0; s < 3; s++) if (!this.cabos[s] && this.p >= (s + 1) / 3 - 1e-3) { this.cabos[s] = 1e-3; n++; } const q = this.x[0].length - 1; for (const v of [this.x[0][q], this.x[1][0]]) { v.x += fx; v.y += fy; v.z += fz; } if (n && this.p < 1) for (const [k, i] of [[0, q], [1, 0]]) { this.a[k][i].y += 0.010; } return n; }
  rompe() { // la tensión se suelta de golpe: cada mitad sale disparada hacia su amarre
    this.roto = true; this.vivo = true; this.t = 0; const I = this.g.index.array, o = (this.ic - 1) * K * 6; for (let i = 0; i < K * 6; i++) I[o + i] = 0; this.g.index.needsUpdate = true; this.malla.frustumCulled = false;
    for (const k of [0, 1]) { const l = this.x[k], a = this.a[k], n = l.length; for (let i = 0; i < n; i++) { const f = (k ? 1 - i / (n - 1) : i / (n - 1)) ** 1.5, s = k ? -1 : 1; _t.copy(this.eje).multiplyScalar(s * 5.2 * f / 120); a[i].copy(l[i]).sub(_t); a[i].x += (k ? 0.022 : -0.016) * f; a[i].y -= 0.018 * f; } }
  }
  // atado: función que da el extremo de arriba (puede moverse con lo que sujeta)
  paso(dt, atado = null) {
    if (!this.vivo) return; this.t += dt; const h = 1 / 120, N = Math.max(1, Math.min(6, Math.round(dt / h))); if (atado) atado(_o); else _o.copy(this.reposo[0][0]);
    for (let s = 0; s < 3; s++) if (this.cabos[s]) this.cabos[s] = Math.min(1, this.cabos[s] + dt * 7);
    for (let it = 0; it < N; it++) {
      for (const k of [0, 1]) { const l = this.x[k], a = this.a[k], R = this.reposo[k]; for (let i = 0; i < l.length; i++) { const v = l[i], b = a[i], am = this.roto ? 0.992 : 0.93; _a.subVectors(v, b).multiplyScalar(am); b.copy(v); v.add(_a); if (this.roto) { v.y -= G * h * h; if (v.y < this.suelo + this.r) { v.y = this.suelo + this.r; b.x += (v.x - b.x) * 0.4; b.z += (v.z - b.z) * 0.4; } } else v.lerp(R[i], 0.10); } }
      for (let j = 0; j < 10; j++) { for (const k of [0, 1]) { const l = this.x[k], L = this.h[k]; for (let i = 1; i < l.length; i++) { _a.subVectors(l[i], l[i - 1]); const d = _a.length() || 1e-6; _a.multiplyScalar((d - L) / d * 0.5); l[i - 1].add(_a); l[i].sub(_a); } for (let i = 2; i < l.length; i++) { _a.subVectors(l[i], l[i - 2]); const d = _a.length() || 1e-6, m = L * 1.72; if (d < m) { _a.multiplyScalar((d - m) / d * 0.22); l[i - 2].add(_a); l[i].sub(_a); } } } this.x[0][0].copy(_o); const f = this.x[1]; f[f.length - 1].copy(this.reposo[1][f.length - 1]); if (!this.roto) { const e = this.x[0][this.x[0].length - 1]; _a.addVectors(e, f[0]).multiplyScalar(0.5); e.copy(_a); f[0].copy(_a); } }
    }
    if (this.roto && this.t > 9 && !atado) this.vivo = false; this.dibuja();
  }
  en(k, s, sal, tan) { const l = this.x[k], u = limita(s / this.h[k], 0, l.length - 1), i = Math.min(l.length - 2, Math.floor(u)), f = u - i, p1 = l[i], p2 = l[i + 1], p0 = l[i - 1] || _p0.copy(p1).multiplyScalar(2).sub(p2), p3 = l[i + 2] || _p3.copy(p2).multiplyScalar(2).sub(p1), f2 = f * f, f3 = f2 * f; for (const c of ['x', 'y', 'z']) { const A = p0[c], B = p1[c], C = p2[c], D = p3[c]; sal[c] = 0.5 * (2 * B + (C - A) * f + (2 * A - 5 * B + 4 * C - D) * f2 + (3 * B - A - 3 * C + D) * f3); tan[c] = 0.5 * ((C - A) + 2 * (2 * A - 5 * B + 4 * C - D) * f + 3 * (3 * B - A - 3 * C + D) * f2); } tan.normalize(); return sal; }
  dibuja() {
    const P = this.g.attributes.position, A = P.array, n = this.n, ic = this.ic, paso = this.r * 6.6; let ta = _ta.copy(this.T0); _n.copy(this.N0);
    for (let i = 0; i <= n; i++) {
      const k = i < ic ? 0 : 1, s = i / n * this.L; this.en(k, k ? s - this.lc : s, _o, _t); _n.applyQuaternion(_q.setFromUnitVectors(ta, _t)); _n.addScaledVector(_t, -_n.dot(_t)).normalize(); ta = _ta.copy(_t); _b.crossVectors(_t, _n); const g = s / paso * 6.28319, dc = Math.abs(s - this.lc) / this.r;
      for (let j = 0; j <= K; j++) { const a = j / K * 6.28319; let w = this.w[j]; if (dc < 5) { const q = Math.min(2, Math.floor((j % K) / 6)), c = this.cabos[q]; if (c) w *= suave(0.15, 0.9 + 2.0 * c, dc) * (1 - 0.0 * c) + 0.02; else { const z = limita(this.p * 3 - q); w *= 1 - 0.55 * z * suave(0.75, 0.1, dc); } } const m = a + g, x = Math.cos(m) * w, y = Math.sin(m) * w, o = (i * (K + 1) + j) * 3; A[o] = _o.x + _n.x * x + _b.x * y; A[o + 1] = _o.y + _n.y * x + _b.y * y; A[o + 2] = _o.z + _n.z * x + _b.z * y; }
      if (i === ic - 1 || i === ic) { const H = this.hebras[k], on = this.cabos.some((c) => c > 0); H.g.visible = on; if (on) { const sg = k ? -1 : 1; _a.copy(_t).multiplyScalar(sg); _m.makeBasis(_n, _a, _b.clone().multiplyScalar(-sg)); H.g.matrix.copy(_m).multiply(_g.makeRotationY(g * (k ? 1 : -1))); H.g.matrix.setPosition(_o.x - _a.x * this.r * 1.1, _o.y - _a.y * this.r * 1.1, _o.z - _a.z * this.r * 1.1); H.g.matrixWorldNeedsUpdate = true; for (let q = 0; q < 3; q++) { const c = this.cabos[q]; H.s[q].visible = c > 0; H.s[q].scale.set(0.5 + 0.5 * c, 0.35 + 0.65 * c, 0.5 + 0.5 * c); } } }
    }
    P.needsUpdate = true; this.g.boundingSphere = null; this.g.computeBoundingSphere();
  }
}
const _p0 = V(), _p3 = V(), _ta = V(), _g = new THREE.Matrix4();
