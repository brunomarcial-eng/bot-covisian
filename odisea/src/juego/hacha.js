// El hacha doble de bronce que Calipso le da a Odiseo (V, 234-236): dos filos y astil de olivo.
// Ocupa el sitio de la espada, con el mismo botón. Pega más tarde y más fuerte, y los escudos que la paran se parten.
import * as THREE from '../../vendor/three.min.js';
import { Taller, geoArma, sumaArma } from '../personajes/armas.js';
import { mezcla, suave, TAU } from '../nucleo/mates.js';

const CUERO = 4, BRONCE = 5, HUESO = 7, ORO = 9, ZC = 0.44; // ZC: dónde está el hierro, contado desde la mano de arriba
sumaArma('hacha', () => {
  const t = new Taller(), curva = (z) => 0.006 * Math.sin((z + 0.34) * 5.2);
  const P = []; for (let i = 0; i <= 14; i++) { const z = mezcla(-0.375, 0.515, i / 14); P.push([curva(z), 0, z]); }
  t.tubo(HUESO, P, (u) => 0.0142 + 0.0034 * suave(0.12, 0, u) + 0.0012 * Math.sin(u * 9), { ey: 0.86, tramos: 60, lados: 16, s: [0.74, 0.47, 0.27] });
  t.torno(HUESO, [[0, -0.394], [0.012, -0.392], [0.0205, -0.383], [0.0215, -0.372], [0.0165, -0.360]], { x: curva(-0.375), s: 1.1 });
  for (const [a, b] of [[-0.300, -0.150], [-0.045, 0.060]]) { const Q = []; const n = 9; for (let i = 0; i <= n * 14; i++) { const u = i / (n * 14), w = u * TAU * n, z = mezcla(a, b, u); Q.push([curva(z) + Math.cos(w) * 0.0160, Math.sin(w) * 0.0140, z]); } t.tubo(CUERO, Q, 0.0030, { tramos: n * 26, lados: 6, s: 0.55 }); }
  // el ojo: un cubo de bronce con tres cercos
  t.torno(BRONCE, [[0.0155, ZC - 0.066], [0.0275, ZC - 0.063], [0.0290, ZC - 0.050], [0.0255, ZC - 0.040], [0.0265, ZC], [0.0255, ZC + 0.040], [0.0290, ZC + 0.050], [0.0275, ZC + 0.063], [0.0155, ZC + 0.066]], { ey: 0.94, lados: 20 });
  t.torno(BRONCE, [[0, ZC + 0.094], [0.011, ZC + 0.090], [0.0165, ZC + 0.080], [0.0158, ZC + 0.064]].reverse(), { lados: 16 });
  // las dos hojas: estrechas en el ojo y abiertas en media luna, con el filo batido y un cordón de oro
  for (const s of [1, -1]) {
    const H = (u, v) => { const x = mezcla(0.018, 0.182, u), w = mezcla(0.040, 0.142, Math.pow(u, 1.85)), q = (v - 0.5) * 2; return [s * (x - 0.052 * q * q * u * u), ZC + q * w]; };
    for (const c of [1, -1]) { const o = t.p.length / 3, nu = 22, nv = 22, g = (u) => mezcla(0.0165, 0.0056, Math.pow(u, 0.65)) * (1 - suave(0.90, 1, u)) + 0.0003; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, q = Math.abs(v - 0.5) * 2, p = H(u, v), y = c * (g(u) * (1 - 0.86 * suave(0.80, 1, q)) + 0.0014 * suave(0.84, 0.80, u) * suave(0.76, 0.80, u)), e = 0.02, gx = (g(Math.min(1, u + e)) - g(Math.max(0, u - e))) / (0.164 * 2 * e); const nx = -gx * s, nz = 0.9 * suave(0.80, 1, q) * Math.sign(v - 0.5), l = Math.hypot(nx, 1, nz); t.v(p[0], y, p[1], nx / l, c / l, nz / l, BRONCE, u > 0.90 ? 1.95 : 1.18 + 0.22 * u, 0.6 + 0.4 * suave(0, 0.25, u)); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, d = a + nu + 1, f = d + 1; s * c > 0 ? t.i.push(a, d, b, b, d, f) : t.i.push(a, b, d, b, f, d); } }
    for (const c of [1, -1]) { for (const k of [0.40, 0.72]) { const L = []; for (let i = 0; i <= 18; i++) { const v = mezcla(0.10, 0.90, i / 18), p = H(k, v); L.push([p[0], c * (mezcla(0.0165, 0.0056, Math.pow(k, 0.65)) + 0.0006), p[1]]); } t.tubo(BRONCE, L, 0.0021, { tramos: 30, lados: 6, s: 0.42 }); } const L = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, p = H(0.56, 0.5); L.push([p[0] + Math.cos(a) * 0.013, c * 0.0098, ZC + Math.sin(a) * 0.013]); } t.tubo(BRONCE, L, 0.0019, { tramos: 34, lados: 6, s: 0.5 }); }
  }
  return t.geo();
});

// dur, golpe… como en ATAQUES de la espada. parte: el escudo que la pare se hace astillas
export const ATAQUES_H = {
  hTajo: { dur: 1.00, golpe: 0.44, enlaza: 0.74, alcance: 2.75, arco: 1.05, dano: 64, res: 17, lado: 0.75, parte: true, sig: 'hReves' },
  hReves: { dur: 1.04, golpe: 0.42, enlaza: 0.78, alcance: 2.75, arco: 1.45, dano: 58, res: 17, lado: -1.0, parte: true, sig: 'hHiende' },
  hHiende: { dur: 1.24, golpe: 0.50, enlaza: 0.98, alcance: 2.85, arco: 0.75, dano: 104, res: 23, pesado: true, parte: true, sig: 'hTajo' },
  hBrutal: { dur: 1.32, golpe: 0.31, enlaza: 1.08, alcance: 3.1, arco: 1.05, dano: 175, res: 32, pesado: true, brutal: true, parte: true, sig: 'hTajo' },
  hEmpuja: { dur: 0.62, golpe: 0.18, enlaza: 0.44, alcance: 1.95, arco: 0.9, dano: 8, res: 16, escudazo: true, sig: 'hTajo' },
};
export const DE_ESPADA = { tajo: 'hTajo', reves: 'hReves', estocada: 'hHiende', mazazo: 'hHiende', brutal: 'hBrutal', escudazo: 'hEmpuja' };
export const CAM_H = {
  hTajo: [[0, 0, 0, 0, 0, 0], [0.30, -0.075, 0.055, -0.055, -0.06, -0.02], [0.50, 0.075, -0.085, 0.075, 0.12, 0.09], [0.68, 0.055, -0.060, 0.050, 0.08, 0.07], [1.00, 0, 0, 0, 0, 0]],
  hReves: [[0, 0.03, -0.02, 0.03, 0, 0.02], [0.27, 0.110, 0.015, 0.060, -0.04, 0.03], [0.50, -0.120, -0.020, -0.085, 0.12, 0.05], [0.70, -0.080, -0.015, -0.055, 0.08, 0.04], [1.04, 0, 0, 0, 0, 0]],
  hHiende: [[0, 0, 0.02, 0, -0.02, 0], [0.36, 0.01, 0.120, 0.015, -0.09, -0.05], [0.53, 0, -0.160, -0.010, 0.26, 0.20], [0.80, 0, -0.130, -0.005, 0.22, 0.18], [1.24, 0, 0, 0, 0, 0]],
  hBrutal: [[0, 0, 0.07, 0, -0.06, -0.03], [0.15, 0.01, 0.14, 0.02, -0.11, -0.06], [0.33, 0, -0.20, -0.015, 0.36, 0.28], [0.66, 0, -0.17, -0.01, 0.32, 0.26], [1.32, 0, 0, 0, 0, 0]],
  hEmpuja: [[0, 0, 0, 0, 0, 0], [0.09, 0, 0.01, 0, -0.06, 0.02], [0.20, 0, -0.015, 0, 0.20, 0.04], [0.62, 0, 0, 0, 0, 0]],
};
// Las posturas, vistas desde el ojo [derecha, arriba, delante]. La izquierda no se escribe: agarra siempre el mismo astil, más abajo
export const BASE_H = { md: [0.150, -0.175, 0.500], wd: [0.36, 0.74, 0.57], pd: [1.0, -0.6, -0.3] };
export const CUBRE_H = { md: [0.205, -0.085, 0.430], wd: [0.95, 0.24, 0.16], pd: [1.0, -0.8, -0.2] };
export const CARGA_H = [{ md: [0.185, -0.205, 0.470], wd: [0.20, 0.96, 0.16], pd: [1, -0.5, -0.2] }, { md: [0.200, -0.180, 0.455], wd: [0.26, 0.95, 0.02], pd: [1, -0.4, -0.2] }];
export const GOLPES_H = {
  hTajo: [[0, null], [0.20, { md: [0.255, 0.030, 0.400], wd: [0.42, 0.86, -0.28] }], [0.32, { md: [0.265, 0.075, 0.390], wd: [0.34, 0.80, -0.50] }], [0.39, { md: [0.225, 0.040, 0.470], wd: [0.16, 0.88, 0.44] }], [0.46, { md: [0.115, -0.080, 0.545], wd: [-0.50, 0.18, 0.85] }], [0.53, { md: [-0.040, -0.215, 0.510], wd: [-0.72, -0.34, 0.61] }], [0.68, { md: [-0.110, -0.350, 0.440], wd: [-0.72, -0.36, 0.60] }], [1.00, null]],
  hReves: [[0, { md: [-0.110, -0.330, 0.440], wd: [-0.72, -0.20, 0.66] }], [0.16, { md: [-0.165, -0.150, 0.440], wd: [-0.66, 0.60, 0.44] }], [0.29, { md: [-0.185, -0.110, 0.430], wd: [-0.55, 0.82, -0.14] }], [0.36, { md: [-0.115, -0.105, 0.520], wd: [-0.62, 0.44, 0.65] }], [0.43, { md: [0.070, -0.125, 0.545], wd: [0.26, 0.10, 0.96] }], [0.52, { md: [0.225, -0.140, 0.440], wd: [0.92, 0.12, 0.36] }], [0.68, { md: [0.260, -0.140, 0.390], wd: [0.94, 0.30, 0.10] }], [1.04, null]],
  hHiende: [[0, { md: [0.200, -0.060, 0.430], wd: [0.44, 0.78, 0.40] }], [0.24, { md: [0.150, 0.110, 0.370], wd: [0.10, 0.92, -0.38] }], [0.38, { md: [0.125, 0.155, 0.350], wd: [0.03, 0.62, -0.78] }], [0.45, { md: [0.110, 0.090, 0.460], wd: [0.00, 0.90, 0.44] }], [0.51, { md: [0.095, -0.090, 0.540], wd: [-0.10, 0.12, 0.99] }], [0.58, { md: [0.085, -0.190, 0.510], wd: [-0.16, -0.30, 0.94] }], [0.84, { md: [0.085, -0.195, 0.500], wd: [-0.16, -0.26, 0.95] }], [1.24, null]],
  hBrutal: [[0, { md: [0.175, 0.095, 0.350], wd: [0.06, 0.72, -0.69] }], [0.14, { md: [0.125, 0.180, 0.340], wd: [0.02, 0.50, -0.86] }], [0.23, { md: [0.110, 0.100, 0.460], wd: [0.00, 0.88, 0.48] }], [0.31, { md: [0.095, -0.090, 0.550], wd: [-0.08, 0.04, 1.00] }], [0.38, { md: [0.085, -0.205, 0.510], wd: [-0.14, -0.40, 0.90] }], [0.78, { md: [0.085, -0.210, 0.500], wd: [-0.14, -0.36, 0.92] }], [1.32, null]],
  hEmpuja: [[0, { md: [0.205, -0.085, 0.400], wd: [0.95, 0.24, 0.16] }], [0.08, { md: [0.190, -0.120, 0.330], wd: [0.96, 0.20, 0.10] }], [0.17, { md: [0.170, -0.090, 0.600], wd: [0.97, 0.14, 0.12] }], [0.30, { md: [0.175, -0.100, 0.560], wd: [0.97, 0.16, 0.12] }], [0.62, null]],
};
// Qué filo deja la estela en cada golpe: [desde, hasta, lado]
export const ESTELA_H = { hTajo: [0.35, 0.56, 1], hReves: [0.32, 0.56, 1], hHiende: [0.42, 0.62, 1], hBrutal: [0.20, 0.42, 1] };
export const ZH = ZC;
// Hacia dónde va el filo en cada golpe [derecha, arriba, delante]: el astil gira en las manos para que corte y no abofetee
export const FILO_H = { hTajo: [-0.72, -0.70, 0.05], hReves: [1, -0.05, 0.05], hHiende: [0, -1, 0.35], hBrutal: [0, -1, 0.35], hEmpuja: [0, 0.3, 1] }, FILO0 = [1, -0.25, 0.1];

// ------------------------------------------------------------ el escudo que se parte
const MIT = {}; // cada escudo, cortado en dos por una línea quebrada
function mitades(n) {
  if (MIT[n]) return MIT[n]; const g = geoArma(n), P = g.attributes.position, I = g.index, L = [[], []]; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2), x = (P.getX(a) + P.getX(b) + P.getX(c)) / 3, z = (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3; L[x + 0.10 * z + 0.022 * Math.sin(z * 34) + 0.012 * Math.sin(z * 81 + 1) > 0 ? 0 : 1].push(a, b, c); }
  return (MIT[n] = L.map((l) => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(l); q.computeBoundingSphere(); return q; }));
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _r = new THREE.Matrix4();
class Pedazo { // una mitad que cae dando vueltas y se queda en el suelo
  constructor(J, geo, mat, M, v, w) { this.J = J; this.m = new THREE.Mesh(geo, mat); this.m.matrixAutoUpdate = false; this.m.castShadow = true; this.m.frustumCulled = false; this.p = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.s = new THREE.Vector3(); M.decompose(this.p, this.q, this.s); this.v = v; this.w = w; this.t = 0; J.M.escena.add(this.m); this.pon(); }
  pon() { this.m.matrix.compose(this.p, this.q, this.s); this.m.matrixWorldNeedsUpdate = true; }
  paso(dt) {
    this.t += dt; if (this.fin) return; const { J, p, v } = this; v.y -= 11 * dt; p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt; _q.setFromEuler(_e.set(this.w.x * dt, this.w.y * dt, this.w.z * dt)); this.q.premultiply(_q); const y = J.col.suelo(p.x, p.z, p.y + 0.4, 0.05, 0.4) + 0.045; if (p.y < y) { p.y = y; if (v.y < -1.2) J.son.toca('crujido', { x: p.x, y, z: p.z, vol: 0.5, tono: 1.2 }); v.y = Math.abs(v.y) > 1.2 ? -v.y * 0.22 : 0; v.x *= 0.45; v.z *= 0.45; this.w.multiplyScalar(0.4); this.toca = (this.toca || 0) + 1; } if (this.toca > 1) { _r.makeRotationFromQuaternion(this.q); _p.setFromMatrixColumn(_r, 1); const s = _p.y < 0 ? -1 : 1; _s.set(0, s, 0); _q.setFromUnitVectors(_p, _s); this.q.premultiply(_q.slerp(new THREE.Quaternion(), 1 - Math.min(1, dt * 9))); if (_p.dot(_s) > 0.995 && Math.abs(v.y) < 0.3) this.fin = true; } this.pon();
  }
}
// g: el que lo llevaba; sx, sz: de dónde viene el golpe
export function parteEscudo(g, sx, sz) {
  const { J } = g, m = g.per.armas?.find((q) => q.visible && !q.userData.suelta && /^(escudo|pelta)/.test(q.userData.nombre || '')); if (!m) return false; const c = g.p, r = g.per.raiz; r.updateMatrixWorld(true); const M = new THREE.Matrix4().multiplyMatrices(r.matrixWorld, m.matrix), lx = sz, lz = -sx; m.visible = false; m.userData.suelta = true; g.sinEscudo = true; g.k = { ...g.k, escudo: 0 };
  J.trozos ||= []; mitades(m.userData.nombre).forEach((geo, i) => { const e = i ? -1 : 1; J.trozos.push(new Pedazo(J, geo, m.material, M, new THREE.Vector3(lx * e * 1.9 - sx * 1.2, 1.6 + Math.random() * 0.8, lz * e * 1.9 - sz * 1.2), new THREE.Vector3((Math.random() - 0.5) * 9, e * 5, (Math.random() - 0.5) * 9))); });
  J.son.toca('hachazo', { x: c.x, y: c.y + 1.2, z: c.z, vol: 1.1, tono: 0.72 }); J.son.toca('crujido', { x: c.x, y: c.y + 1.2, z: c.z, vol: 1, tono: 0.8 }); J.son.toca('escudo', { x: c.x, y: c.y + 1.2, z: c.z, vol: 0.8, tono: 0.7 }); for (let i = 0; i < 26; i++) J.fx.una(c.x + sx * 0.5, c.y + 1.25, c.z + sz * 0.5, sx * 1.2 + (Math.random() - 0.5) * 5, 0.6 + Math.random() * 2.6, sz * 1.2 + (Math.random() - 0.5) * 5, 0.8, 0.012 + Math.random() * 0.022, 0.60, 0.45, 0.26, 1, 9);
  J.cuenta.escudos = (J.cuenta.escudos || 0) + 1; return true;
}
export const pasaTrozos = (J, dt) => { const l = J.trozos; if (!l?.length) return; for (const q of l) q.paso(dt); while (l.length > 24 || l[0]?.t > 40) { const q = l.shift(); q.m.removeFromParent(); } };
export const quitaTrozos = (J) => { for (const q of J.trozos || []) q.m.removeFromParent(); J.trozos = []; };
