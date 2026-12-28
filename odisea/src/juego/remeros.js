// Los que reman en alta mar: cada uno en su banco, de cara a popa, con su remo de verdad. Las manos llevan la caña y la caña gira en el tolete:
// se echan adelante con la pala fuera, la clavan y tiran con todo el cuerpo. Quien se levanta deja el remo recogido.
import * as THREE from '../../vendor/three.min.js';
import { XM, YC, medio } from '../mundo/telepilo.js';
import { HUESOS, pose, OFS, TAM } from '../personajes/esqueleto.js';
import { POSTURAS } from '../personajes/animacion.js';
import { mezcla, suave, acerca } from '../nucleo/mates.js';

export const PI = Math.PI, BANCOS9 = [[1, 3.75], [-1, 3.75], [1, 2.25], [-1, 2.25], [1, -1.75], [-1, -1.75]], TRIPULA = [['Perimedes', 'perimedes'], ['Polites', 'polites'], ['Euríbates', 'euribates'], ['Elato', 'griego'], ['Anfíalo', 'griegoB'], ['Hipaso', 'griego']];
const MI = HUESOS.indexOf('manoI'), MD = HUESOS.indexOf('manoD'), LR = 4.35, DEN = 0.30, _d = new THREE.Vector3(), _h = new THREE.Vector3(), _k = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), TOL = YC + 0.47;
let gRemo = null;
function remo() {
  if (gRemo) return gRemo; const P = [], N = [], I = [], L = 10, F = [[0, 0.019, 0.019], [0.32, 0.021, 0.021], [0.36, 0.027, 0.027], [2.4, 0.026, 0.026], [3.35, 0.024, 0.022], [3.55, 0.062, 0.015], [3.85, 0.090, 0.013], [4.25, 0.088, 0.010], [LR, 0.060, 0.006]]; F.forEach(([y, a, b]) => { for (let j = 0; j <= L; j++) { const t = j / L * 2 * PI, c = Math.cos(t), s = Math.sin(t), l = Math.hypot(c / a, s / b); P.push(c * a, y, s * b); N.push(c / a / l, 0, s / b / l); } }); const W = L + 1; for (let i = 0; i < F.length - 1; i++) for (let j = 0; j < L; j++) { const a = i * W + j, b = a + W; I.push(a, b, a + 1, a + 1, b, b + 1); } for (const e of [0, F.length - 1]) { const o = P.length / 3; P.push(0, F[e][0], 0); N.push(0, e ? 1 : -1, 0); for (let j = 0; j < L; j++) e ? I.push(e * W + j, o, e * W + j + 1) : I.push(j, j + 1, o); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return (gRemo = g);
}
const A = pose({}, POSTURAS.remaA), B = pose({}, POSTURAS.remaB);
export class Remeros {
  // n: cuántos; faltan: los que ya no están
  constructor(S, { n = 6, faltan = [], pose: po = 'remaA' } = {}) {
    const { J } = S, M = S.mundo; this.S = S; this.J = J; this.f = 0; this.ritmo = 0; this.k = 0; this.mat = new THREE.MeshStandardMaterial({ color: 0x8d6b45, roughness: 0.82 });
    this.g = M.pieza(XM, YC, 0, (C) => { for (const [s, z] of BANCOS9.slice(0, n)) { const w = medio(z); C.caja('madera', s * (w - 0.70), 0.355, z, 1.12, 0.055, 0.27, { veta: 0, r: 0.012, tinte: [0.80, 0.70, 0.60], col: false, base: true, sub: 1 }); for (const q of [0.28, 1.12]) C.caja('madera', s * (w - q), 0, z, 0.07, 0.36, 0.22, { r: 0.01, tinte: [0.52, 0.45, 0.40], col: false, sub: 2 }); for (const q of [0.985, 0.90]) C.torno('cuero', s * w * q, 0.47, z, [[0.036, -0.03], [0.075, -0.02], [0.080, 0], [0.075, 0.02], [0.036, 0.03]], { lados: 14, tinte: [0.45, 0.32, 0.24], matriz: new THREE.Matrix4().makeRotationZ(PI / 2) }); } });
    this.l = BANCOS9.slice(0, n).map(([s, z], i) => { const [nom, mod] = TRIPULA[i], q = { i, s, z, nom, x: s * (medio(z) - 0.80), est: faltan.includes(i) ? 'falta' : 'banco', P: new Float32Array(TAM), lag: (i >> 1) * 0.02 + 0.01 * (i & 1), alza: 0, rec: 1 }; q.m = new THREE.Mesh(remo(), this.mat); q.m.castShadow = true; q.m.frustumCulled = false; M.escena.add(q.m); if (q.est !== 'falta') { q.f = S.fig(mod, { x: XM + q.x, y: YC, z, g: PI, pose: po, papel: null }); q.f.p.y = YC; q.f.coloca(); q.c = J.col.caja(XM + q.x, z, 0.42, 0.26, YC, YC + 1.2, 0, { son: 'carne' }); } return q; });
  }
  get enBanco() { return this.l.filter((q) => q.est === 'banco'); }
  // Se levanta del banco: el remo se queda recogido
  suelta(q, pose = 'libre') { q.est = 'pie'; q.f.ani.postura(pose); if (q.c) q.c.activa = false; }
  sienta(q) { q.est = 'banco'; Object.assign(q.f.p, { x: XM + q.x, y: YC, z: q.z }); q.f.vx = q.f.vz = 0; q.f.g = PI; if (q.c) q.c.activa = true; q.f.ani.postura('remaA'); }
  // ritmo: paladas por segundo (0, remos en alto y quietos); de: -1..1, más fuerza a una banda
  paso(dt, ritmo = 0) {
    this.ritmo = acerca(this.ritmo, ritmo, 3, dt); this.k = acerca(this.k, ritmo > 0.02 ? 1 : 0, 3, dt); const f0 = this.f; this.f += dt * this.ritmo; const { J } = this;
    for (const q of this.l) {
      const u = (((this.f - q.lag) % 1) + 1) % 1, tira = suave(0.02, 0.42, u) - suave(0.50, 0.97, u), hun = suave(-0.02, 0.06, u) * suave(0.46, 0.38, u) + suave(0.97, 1.02, u), boga = q.est === 'banco' ? this.k : 0; q.rec = acerca(q.rec, q.est === 'banco' ? 0 : 1, 4, dt);
      if (q.est === 'banco' && q.f) { const w = mezcla(0.35 + 0.02 * Math.sin(this.f + q.i + J.t), tira, boga), y = mezcla(-0.07, -0.085 + 0.125 * hun, boga); for (let k = 0; k < TAM; k++) q.P[k] = A[k] + (B[k] - A[k]) * w; q.P[OFS.mi + 1] += y; q.P[OFS.md + 1] += y; if (q.f.ani.objetivo !== q.P && !q.ocupa) q.f.ani.postura(q.P); }
      if (q.est === 'banco' && q.f) { const e = q.f.per.esq.huesos, a = e[MI].matrix.elements, b = e[MD].matrix.elements, x = (a[12] + b[12]) / 2, y = (a[13] + b[13]) / 2, z = (a[14] + b[14]) / 2 + 0.05, s = Math.sin(q.f.g), c = Math.cos(q.f.g); _h.set(q.f.p.x + x * c + z * s, q.f.p.y + y, q.f.p.z - x * s + z * c); } if (q.rec > 0.001 || q.est !== 'banco') { _k.set(XM + q.s * (medio(q.z) - 1.30), YC + 0.60, q.z + 0.02); q.est === 'banco' ? _h.lerp(_k, q.rec) : _h.copy(_k); }
      const px = XM + q.s * medio(q.z) * 0.97; _d.set(px - _h.x, TOL - _h.y, q.z - _h.z).normalize(); q.m.quaternion.setFromUnitVectors(Y, _d); q.m.position.copy(_h).addScaledVector(_d, -DEN - 0.5 * q.rec);
      if (boga > 0.5 && ((this.f - q.lag) % 1 + 1) % 1 < ((f0 - q.lag) % 1 + 1) % 1) { const e = LR - DEN - 0.2, X = _h.x + _d.x * e, Z = _h.z + _d.z * e; for (let i = 0; i < 5; i++) J.fx.una(X + (Math.random() - 0.5) * 0.5, 0.1, Z + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 1.4, 0.9 + Math.random() * 1.3, (Math.random() - 0.5) * 1.4 - 0.8, 0.55, 0.03 + Math.random() * 0.05, 0.70, 0.76, 0.78, 0.5, 9.8); if (q.i < 2) J.son.toca('chapoteo', { x: X, y: 0, z: Z, vol: 0.28, tono: 1.15 + 0.1 * Math.random() }); }
    }
  }
  quita() { for (const q of this.l) { q.m.removeFromParent(); if (q.c) q.c.activa = false; } this.mat.dispose(); this.g.removeFromParent(); this.g.traverse((m) => m.geometry?.dispose()); }
}
