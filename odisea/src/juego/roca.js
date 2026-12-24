// La roca de la entrada la mueve quien la mueve: Polifemo se agarra a sus salientes y tira o empuja, tirón a tirón. La roca
// rueda lo que él anda, las manos van pegadas a la piedra mientras dura el tirón y solo la sueltan para volver a agarrarse.
import * as THREE from '../../vendor/three.min.js';
import { pose, mezclaPose, OFS, TAM } from '../personajes/esqueleto.js';
import { TAM_CICLOPE } from '../personajes/ciclope.js';
import { limita, mezcla, suave, difAng } from '../nucleo/mates.js';
import { PISO } from '../mundo/antro.js';

const V = () => new THREE.Vector3(), E = TAM_CICLOPE, _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), RAYO = new THREE.Raycaster();
const BR = { wi: [-1, 0, 0], pi: [1, -0.7, -0.2], wd: [1, 0, 0], pd: [-1, -0.7, -0.2], mi: [0.24, 0.12, 0.44], md: [-0.24, 0.12, 0.44] };
// Antes de cada tirón se planta; durante el tirón deja caer todo el peso
const CARGA = pose({ ...BR, cad: [0, -0.10, -0.03], cr: [0.16, 0, 0], er: [0.12, 0, 0], pr: [0.08, 0, 0], hr: [0, 0, 0], ti: [0.15, 0.085, 0.16], td: [-0.15, 0.085, -0.20] });
const EMPUJA = pose({ ...BR, cad: [0, -0.20, 0.10], cr: [0.50, 0, 0], er: [0.16, 0, 0], pr: [0.10, 0, 0], hr: [-0.34, 0, 0], ti: [0.16, 0.085, 0.10], td: [-0.16, 0.10, -0.46], rd: [0.35, -0.15] });
const TIRA = pose({ ...BR, cad: [0, -0.24, -0.16], cr: [-0.06, 0, 0], er: [0.16, 0, 0], pr: [0.14, 0, 0], hr: [0.06, 0, 0], ti: [0.17, 0.085, 0.22], td: [-0.17, 0.085, 0.02] });

// Por dónde anda mientras tanto: [k, x, z, hacia dónde mira]
export const senda = (L) => (k) => { let i = 0; while (i < L.length - 2 && k > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], u = limita((k - a[0]) / (b[0] - a[0])); return [mezcla(a[1], b[1], u), mezcla(a[2], b[2], u), mezcla(a[3], b[3], u)]; };
// op: { de, a: por dónde empieza y acaba la roca (0 abierta, 1 encajada); n: tirones; t0: cuándo empieza; dura, para: cada tirón y su resuello;
//       lugar(k) → [x, z, g]: dónde se planta para tener la roca a mano; tira: true si se la trae hacia sí; ruido(i) }
export class Roca {
  constructor(J, q, op) {
    this.J = J; this.q = q; this.op = { t0: 0.5, dura: 1.15, para: 0.55, n: 4, ...op }; this.P = J.M.puerta; this.k = op.de; this.buf = pose(); this.Q = new Float32Array(TAM); this.i = -1; this.t = 0; this.f = 0; this.lance = op.lance || Array.from({ length: this.op.n }, () => 1);
    const s = this.lance.reduce((a, b) => a + Math.max(0, b), 0); let k = op.de; this.L = this.lance.map((w) => { const a = k; k += (op.a - op.de) * Math.max(0, w) / s; return [a, k, w]; }); // un tirón de peso 0 no la mueve: solo la hace temblar
    this.m = [0, 1].map((s) => ({ s, on: false, u: 1, w: 0, l: V(), n: V(), p: V(), de: V(), dn: V() })); this.P.pon(op.de); const [x, z, g] = this.op.lugar(op.de); q.p.x = x; q.p.z = z; q.g = g; q.vx = q.vz = 0; q.coloca(); q.control = (o, dt) => this.manda(dt); q.ani.objetivo = this.buf; q.ani.nomPos = 'cicRoca'; mezclaPose(this.buf, CARGA, CARGA, 0); q.ani.s.set(this.buf);
    this.ac = 0; this.ux = Math.sin(g); this.uz = Math.cos(g); this.ciclo = this.op.dura + this.op.para; q.ani.foco = null; for (let n = 0; n < 36; n++) { if (n % 12 === 0) for (const h of [0, 1]) this.agarra(h, true); for (const m of this.m) m.w = 1; q.p.x = x + this.ux * this.ac; q.p.z = z + this.uz * this.ac; q.coloca(); q.ani.paso(0.03); this.manos(0.03); this.arrima(0.12); }
  }
  get fin() { return this.t > this.op.t0 + this.ciclo * this.L.length; }
  // En qué punto del tirón va: τ<0 toma aire; 0..dura empuja; después, resuello
  donde() { const { t0, dura } = this.op, c = this.ciclo, u = this.t - t0, i = Math.floor(u / c), n = this.L.length; if (u < 0) return [0, u, u > -0.28]; if (i >= n) return [n - 1, dura + 1, false]; return [i, u - i * c, true]; }
  manda(dt) {
    const { q } = this, { dura, tira } = this.op; this.t += dt; const [i, u] = this.donde(), [a, b, w] = this.L[i], nx = i + 1 < this.L.length ? this.ciclo - u : 9; const v = limita(u / dura), e = v < 1 ? (v * v * (3 - 2 * v)) : 1; this.k = mezcla(a, b, e);
    // el cuerpo carga un instante antes de que la piedra ceda
    const f = this.f = Math.max(suave(-0.30, 0.12, u) * suave(dura + 0.18, dura - 0.25, u), suave(0.30, 0, nx) * 0.7); mezclaPose(this.buf, CARGA, tira ? TIRA : EMPUJA, f); q.ani.objetivo = this.buf;
    if (w <= 0 && u > 0 && u < dura) this.tem = Math.sin(this.t * 47) * 0.012 * Math.sin(Math.PI * v); else this.tem = 0;
    this.P.pon(this.k); if (this.tem) this.P.g.position.x += this.tem;
    this.arrima(dt); let [x, z, g] = this.op.lugar(this.k); const T = Math.max(dt, 1 / 120); x += this.ux * this.ac; z += this.uz * this.ac; q.vx = limita((x - q.p.x) / T, -4.5, 4.5); q.vz = limita((z - q.p.z) / T, -4.5, 4.5); q.g += difAng(q.g, g) * Math.min(1, dt * 4);
    if (i !== this.i && u >= 0 && u < dura) { this.i = i; this.op.ruido?.(i, w); } // se agarra de nuevo entre tirón y tirón, una mano detrás de otra
    if (this.re !== i && u > dura + 0.05 && i + 1 < this.L.length) { this.re = i; this.agarra(0); } if (this.rd !== i && u > dura + 0.22 && i + 1 < this.L.length) { this.rd = i; this.agarra(1); }
  }
  // Si los brazos no le llegan, se arrima; si le sobran, se aparta un poco
  arrima(dt) { let e = 0, x = 0, z = 0, n = 0; for (const m of this.m) if (m.on && m.u > 0.9) { e = Math.max(e, this.err[m.s] || 0); x += m.p.x; z += m.p.z; n++; } if (!n) return; const dx = x / n - this.q.p.x, dz = z / n - this.q.p.z, l = Math.hypot(dx, dz) || 1, k = 1 - Math.exp(-4 * dt); this.ux += (dx / l - this.ux) * k; this.uz += (dz / l - this.uz) * k; this.ac = limita(this.ac + (e > 0.07 ? Math.min(1.2, e * 2.6) : l < 2.0 ? -0.9 : -0.12) * dt, 0, 2.2); }
  // Busca con la mano la piedra que tiene delante; si por ahí no hay, algo más adentro
  agarra(s, ya = false) {
    const { q, P } = this, m = this.m[s], sg = s ? -1 : 1, sn = Math.sin(q.g), cs = Math.cos(q.g), alto = this.op.alto ?? 4.5; P.g.updateMatrixWorld(true); let r = null; const f = this.op.hacia?.(this.k) ?? q.g;
    for (const da of [0, 0.16, -0.16, 0.34, -0.34, 0.55, -0.55, 0.8, -0.8]) { const a = f - sg * da, h = alto + (s ? 0.30 : -0.10) + (Math.random() - 0.5) * 0.4; _a.set(q.p.x + sg * 1.0 * cs - sn * 0.6, PISO + h, q.p.z - sg * 1.0 * sn - cs * 0.6); RAYO.set(_a, _b.set(Math.sin(a), 0, Math.cos(a))); RAYO.far = 6; const l = RAYO.intersectObject(P.g, true); if (l.length) { r = l[0]; break; } }
    if (m.on) { m.de.copy(m.p); m.dn.copy(m.n); } if (!r) { m.on = false; return; } const n = r.face.normal.clone().transformDirection(r.object.matrixWorld); P.g.worldToLocal(m.l.copy(r.point)); m.nl = P.g.worldToLocal(_c.copy(r.point).add(n)).sub(m.l).clone(); if (!m.on || ya) { m.de.copy(r.point).addScaledVector(n, 0.9); m.dn.copy(n); } m.on = true; m.u = ya ? 1 : 0;
  }
  // Después de animar el cuerpo: las palmas, sobre la piedra
  manos(dt) {
    const { q, P } = this, e = q.per.esq, Q = this.Q; Q.set(q.ani.pose); P.g.updateMatrixWorld(true); const sn = Math.sin(q.g), cs = Math.cos(q.g); _q.copy(e.q[2]).invert(); const alPecho = (v, dir) => { if (!dir) v.set((v.x - q.p.x) / E, (v.y - q.p.y) / E, (v.z - q.p.z) / E); const x = v.x * cs - v.z * sn, z = v.x * sn + v.z * cs; v.x = x; v.z = z; if (!dir) v.sub(e.p[2]); return v.applyQuaternion(_q); };
    for (const m of this.m) {
      m.w = limita(m.w + (m.on ? dt * 5 : -dt * 3)); if (!m.on) continue; const d = m.s; m.u = Math.min(1, m.u + dt / 0.34); const u = m.u * m.u * (3 - 2 * m.u); P.g.localToWorld(m.p.copy(m.l)); _b.copy(m.l).add(m.nl); P.g.localToWorld(_b).sub(m.p).normalize(); m.n.copy(_b); if (m.u < 1) { m.p.lerpVectors(m.de, m.p, u).addScaledVector(m.n, Math.sin(Math.PI * m.u) * 0.55); m.n.lerpVectors(m.dn, m.n, u).normalize(); }
      _a.copy(m.p).addScaledVector(m.n, 0.036 * E); alPecho(_a); const o = OFS[d ? 'md' : 'mi'], w = m.w; Q[o] = mezcla(Q[o], _a.x, w); Q[o + 1] = mezcla(Q[o + 1], _a.y, w); Q[o + 2] = mezcla(Q[o + 2], _a.z, w);
      // la palma mira a la piedra: el pulgar, hacia la otra mano
      _b.set(0, 1, 0).cross(m.n).multiplyScalar(d ? -1 : 1); if (_b.lengthSq() < 0.01) _b.set(d ? cs : -cs, 0, 0); _b.normalize(); alPecho(_b, true); const c = OFS[d ? 'wd' : 'wi']; for (let i = 0; i < 3; i++) Q[c + i] = [_b.x, _b.y, _b.z][i];
    }
    e.dobla[0] = this.m[0].w * 1.05; e.dobla[1] = this.m[1].w * 1.05; e.aplica(Q, 0, 0); this.err = this.m.map((m) => (m.on ? q.mano(m.s, {}) : null)).map((h, i) => (h ? Math.hypot(h.x - this.m[i].p.x, h.y - this.m[i].p.y, h.z - this.m[i].p.z) - 0.036 * E : null));
  }
  suelta() { this.q.control = null; this.q.per.esq.dobla[0] = this.q.per.esq.dobla[1] = 0; }
}
