// Dos cosas pesadas del país de los muertos: la peña de Sísifo, que rueda, y la tumba de Elpénor, con su pira y su remo.
import * as THREE from '../../vendor/three.min.js';
import { roca } from '../mundo/ciudadela.js';

export const R_PENA = 1.32;
const _q = new THREE.Quaternion(), _e = new THREE.Vector3(), hyp = Math.hypot, az = (k) => (Math.random() - 0.5) * k;
export function creaPena(J, r = R_PENA) {
  const { M } = J, g = M.pieza(0, -50, 0, (C) => { roca(C, 'roca', 0, 0, 0, r * 1.12, { ex: 1.0, ey: 0.97, ez: 1.0, hunde: 0, sem: 4.2, det: 3, plano: 0.74, /* rueda: casi redonda */ grano: 0.6, tinte: [0.78, 0.76, 0.74] }); }), o = {
    g, r, x: 0, y: 0, z: 0, tS: 0, pon(x, z, y = M.altura(x, z)) { this.x = x; this.z = z; this.y = y + r; g.position.set(x, this.y, z); },
    // Rodar hasta otro punto: gira lo que avanza, y donde pesa, suena
    rueda(x, z, dt, y = M.altura(x, z), ruido = 0.8) { const dx = x - this.x, dz = z - this.z, d = hyp(dx, dz); if (d > 1e-5) { _q.setFromAxisAngle(_e.set(dz / d, 0, -dx / d), d / r); g.quaternion.premultiply(_q); } this.x = x; this.z = z; this.y = y + r; g.position.set(x, this.y, z); this.v = d / Math.max(dt, 1e-3); if ((this.tS -= d) <= 0 && ruido) { this.tS = 1.1; const v = Math.min(1, this.v / 6); J.son.toca('pisoton', { x, y, z, vol: ruido * (0.25 + 0.75 * v), tono: 0.75 + Math.random() * 0.3, ref: 10 }); if (this.v > 1.5) J.fx.polvo(x, y + 0.1, z, Math.round(2 + 4 * v), 0.6 + v); } },
    // Se rompe contra lo que no cede
    parte() { J.son.toca('derrumbe', { x: this.x, y: this.y, z: this.z, vol: 1, tono: 1.1, ref: 12 }); for (let i = 0; i < 46; i++) J.fx.una(this.x + az(2), this.y + az(2), this.z + az(2), az(6), 1 + Math.random() * 4, az(6), 1 + Math.random() * 0.8, 0.03 + Math.random() * 0.07, 0.30, 0.29, 0.28, 1, 8); J.fx.polvo(this.x, this.y - 0.6, this.z, 18, 2.4); g.visible = false; }, quita() { g.removeFromParent(); g.traverse((m) => m.geometry?.dispose()); } }; return o;
}
// El túmulo de Elpénor: un cerco de piedras y tierra amontonada. k: 0 la pira sin encender, 1 el remo clavado
const remo = (C, y0, inc = 0) => { const T = { tinte: [0.80, 0.70, 0.56] }; C.viga('madera', [0, y0, 0], [inc, y0 + 2.35, 0.02], 0.034, { ...T, lados: 10 }); C.caja('madera', inc * 1.12, y0 + 2.28, 0.02, 0.19, 0.78, 0.035, { r: 0.012, veta: 1, ...T, col: false, base: true, sub: 2 }); };
export function REMO(J, x, z, k = 1) {
  const { M } = J, y = M.altura(x, z), L = [], G = [], n = (g) => { L.push(g); return g; };
  n(M.pieza(x, y, z, (C) => { for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + 0.12 * Math.sin(i * 5); roca(C, 'roca', Math.cos(a) * 1.45, 0, Math.sin(a) * 1.15, 0.24 + 0.05 * (i % 3), { grano: 0.3, hunde: 0.35, sem: i * 1.7 + 2, tinte: [0.62, 0.60, 0.58] }); } }));
  const pira = n(M.pieza(x, y, z, (C) => { const T = (i) => ({ tinte: [0.62 - 0.05 * (i % 3), 0.50 - 0.04 * (i % 3), 0.40] }); for (let c = 0; c < 4; c++) for (let i = 0; i < 6; i++) { const u = (i - 2.5) * 0.30, h = 0.12 + c * 0.17; c % 2 ? C.viga('madera', [u * 1.25, h, -0.72], [u * 1.25 + 0.03, h + 0.01, 0.72], 0.075, T(i + c)) : C.viga('madera', [-0.98, h, u * 0.82], [0.98, h + 0.01, u * 0.82 + 0.03], 0.075, T(i + c)); } }));
  const tum = n(M.pieza(x, y, z, (C) => { roca(C, 'roca', 0, 0, 0, 1.15, { ex: 1.10, ey: 0.44, ez: 0.86, hunde: 0.10, sem: 7.7, grano: 0.35, tinte: [0.60, 0.55, 0.48] }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.25 + 0.75 * (i / 16); roca(C, 'roca', Math.cos(a) * r, 0.42 * (1 - r * 0.55), Math.sin(a) * r * 0.8, 0.13 + 0.05 * (i % 3), { grano: 0.3, hunde: 0.3, sem: i * 2.9, tinte: [0.66, 0.63, 0.60] }); } }));
  const re = n(M.pieza(x, y, z, (C) => remo(C, 0.28, 0.05))); const o = { x, y, z, pira, tum, re, estado(q) { pira.visible = q < 1; tum.visible = q >= 1; re.visible = q >= 1; }, quita() { for (const g of L) { g.removeFromParent(); g.traverse((m) => m.geometry?.dispose()); } } }; void G; o.estado(k); return o;
}
