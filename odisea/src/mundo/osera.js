// La gruta de la osa: un peñón al levante de la playa de Eea, hueco por dentro. La peña entera (por fuera, el pasillo, la sala con sus dos
// pilares, la guarida y la grieta del techo) es una sola superficie sacada de una función de distancia.
import * as THREE from '../../vendor/three.min.js';
import { suave, limita, mezcla, TAU } from '../nucleo/mates.js';
import { ESCALA } from '../graficos/texturas.js';
import { quiebra, n3 } from './ciclope.js';
import { roca } from './ciudadela.js';
import { OSERA, altura, enGruta } from './eea.js';
import { Claros } from '../graficos/haces.js';

export const hyp = Math.hypot, smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }, smax = (a, b, k) => -smin(-a, -b, k);
export const eli = (x, y, z, cx, cy, cz, rx, ry, rz) => (hyp((x - cx) / rx, (y - cy) / ry, (z - cz) / rz) - 1) * Math.min(rx, ry, rz);
export const tramo = (x, y, z, a, b, r, ya, k) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = limita(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); return hyp(x - a[0] - dx * t, z - a[1] - dz * t, (y - ya) * k) - r; };
const { x: X, z: Z, rx, rz, cub: Q, paso: P, pilares: PIL, grieta: G } = OSERA;
const macizo = (x, y, z) => { let d = eli(x, y, z, X + 0.8, -1.5, Z + 0.2, rx + 4.6, 9.6, rz + 3.7); d = smin(d, eli(x, y, z, Q.x + 1.4, -1.8, Q.z + 0.6, 8.2, 7.6, 7.4), 2); d = smin(d, eli(x, y, z, 37.0, -1.8, 42.0, 6.9, 6.0, 7.2), 1.2); d = smin(d, eli(x, y, z, 48.6, 1.0, 37.6, 5.2, 10.6, 4.6), 1.0); d = smin(d, eli(x, y, z, 40.6, 1.0, 46.6, 4.2, 7.2, 3.6), 1.0); return smin(d, eli(x, y, z, 33.6, -1, 37.6, 3.6, 5.4, 3.2), 0.8); };
const hueco = (x, y, z) => { let d = eli(x, y, z, X, -2.0, Z, rx, 6.9, rz); d = smin(d, eli(x, y, z, Q.x, -2.0, Q.z, Q.r + 0.3, 4.9, Q.r + 0.2), 1); d = smin(d, tramo(x, y, z, [X + 4, Z - 1.6], [Q.x, Q.z], 2.5, -1.7, 0.72), 1); const l = (z - 42.6) * 0.16 * suave(37, 32, x); /* la boca, vencida hacia un lado */ for (let i = 1; i < P.length; i++) d = smin(d, tramo(x, y, z, P[i - 1], P[i], 2.4 + l, -1.7, 0.66), 0.8); if (y > 1.5) d = smin(d, hyp(x - G[0] - (y - 5) * 0.08, (z - G[1]) * 0.85) - 1.10 - 0.16 * Math.max(0, y - 3), 0.8); return d; };
const pilar = (x, y, z) => { let d = 1e9; for (const [px, pz, r] of PIL) d = Math.min(d, hyp(x - px + 0.10 * Math.sin(y * 0.9 + px), z - pz + 0.10 * Math.cos(y * 0.8)) - r - 0.42 * suave(1.6, 5.0, y) - 0.22 * suave(-0.6, -1.7, y)); return d; };
export const escalon = (y) => { const t = ((y * 0.44) % 1 + 1) % 1; return (t < 0.72 ? t / 0.72 : (1 - t) / 0.28) - 0.5; }; // repisas
function pena(x, y, z) {
  let a = macizo(x, y, z), b = hueco(x, y, z); if (a > 3) return a; if (Math.abs(a) < 3) a += (0.95 * quiebra(x + 7, y, z) + 1.5 * n3(x * 0.16 + 3, y * 0.10, z * 0.16) + 0.55 * escalon(y + 0.8 * n3(x * 0.2, 5, z * 0.2))) * suave(-2.6, -0.6, Math.max(a, -b)); if (Math.abs(b) < 2.4) b += (0.34 + 0.75 * suave(36.5, 32, x)) * quiebra(x * 1.25, y * 1.1 + 9, z * 1.25);
  let d = smax(a, -b, 0.5); if (b < 0.8) { const p = pilar(x, y, z); if (p < 2) d = smin(d, smax(p + 0.16 * quiebra(x * 1.6, y * 1.3, z * 1.6), a, 0.4), 0.7); } return d;
}
// Malla de una función de distancia: un vértice por celda que cruza la superficie (redes de superficie)
export function redes(f, mn, mx, e) {
  const nx = Math.ceil((mx[0] - mn[0]) / e) + 1, ny = Math.ceil((mx[1] - mn[1]) / e) + 1, nz = Math.ceil((mx[2] - mn[2]) / e) + 1, D = new Float32Array(nx * ny * nz), I = (i, j, k) => (k * ny + j) * nx + i; for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[I(i, j, k)] = f(mn[0] + i * e, mn[1] + j * e, mn[2] + k * e);
  const id = new Int32Array(D.length).fill(-1), pos = [], T = []; for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0; const v = (a, b, c) => D[I(i + a, j + b, k + c)], ar = (a, b, c, A, B, C_) => { const p = v(a, b, c), q = v(A, B, C_); if ((p < 0) === (q < 0)) return; const t = p / (p - q); n++; sx += a + (A - a) * t; sy += b + (B - b) * t; sz += c + (C_ - c) * t; };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { ar(0, a, b, 1, a, b); ar(a, 0, b, a, 1, b); ar(a, b, 0, a, b, 1); } if (!n) continue; id[I(i, j, k)] = pos.length / 3; pos.push(mn[0] + (i + sx / n) * e, mn[1] + (j + sy / n) * e, mn[2] + (k + sz / n) * e); }
  const cara = (a, b, c, d, inv) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (inv) T.push(a, c, b, a, d, c); else T.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = D[I(i, j, k)] < 0; if (o !== D[I(i + 1, j, k)] < 0) cara(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], !o); if (o !== D[I(i, j + 1, k)] < 0) cara(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], !o); if (o !== D[I(i, j, k + 1)] < 0) cara(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], !o); }
  return { pos, T };
}
// Lo alto de la peña en un punto, para que crezca algo encima
export const cima = (x, z) => { let y = 10; while (y > -2 && pena(x, y, z) > 0) y -= 0.15; return y; };

export function levantaOsera({ C, R, col, cal, raiz, Z: U }) {
  const e = cal.rango < 1 ? 0.60 : 0.48, { pos, T } = redes(pena, [26, -4.4, 27], [66, 10.4, 56], e), g = C.cubo('roca'), E = ESCALA.roca * 0.8, n = pos.length / 3, N = new Float32Array(n * 3), dn = new Float32Array(n), h = 0.12;
  for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], a = pena(x + h, y, z) - pena(x - h, y, z), b = pena(x, y + h, z) - pena(x, y - h, z), c = pena(x, y, z + h) - pena(x, y, z - h), l = hyp(a, b, c) || 1; N[i * 3] = a / l; N[i * 3 + 1] = b / l; N[i * 3 + 2] = c / l; dn[i] = suave(0.9, -0.6, hueco(x, y, z)) * suave(-0.4, 1.4, -macizo(x, y, z)); }
  const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(); for (let i = 0; i < T.length; i += 3) {
    const q = [T[i], T[i + 1], T[i + 2]]; let my = 0, mx = 0, mz = 0; for (const k of q) { mx += pos[k * 3] / 3; my += pos[k * 3 + 1] / 3; mz += pos[k * 3 + 2] / 3; } if (my < altura(mx, mz) - 0.75) continue; A.fromArray(pos, q[0] * 3); B.fromArray(pos, q[1] * 3).sub(A); D.fromArray(pos, q[2] * 3).sub(A); B.cross(D).normalize(); const ax = Math.abs(B.x), ay = Math.abs(B.y), az = Math.abs(B.z), o = g.p.length / 3;
    for (const k of q) { const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2]; D.set(N[k * 3] + B.x * 0.6, N[k * 3 + 1] + B.y * 0.6, N[k * 3 + 2] + B.z * 0.6).normalize(); g.p.push(x, y, z); g.n.push(D.x, D.y, D.z); g.u.push((ax > ay && ax > az ? z : x) / E, (ay > ax && ay > az ? z : y) / E);
      const v = 0.90 + 0.20 * n3(x * 0.35, y * 1.3, z * 0.35) + 0.10 * n3(x * 1.1, y * 0.4, z * 1.1), w = dn[k], ve = (1 - w) * suave(0.45, 0.85, N[k * 3 + 1]) * suave(1, 4, y), ba = mezcla(1, 0.70, suave(altura(x, z) + 0.9, altura(x, z), y)); g.t.push(mezcla(mezcla(0.86, 0.62, ve), 0.74, w) * v * ba, mezcla(mezcla(0.84, 0.76, ve), 0.64, w) * v * ba, mezcla(mezcla(0.74, 0.50, ve), 0.52, w) * v * ba); }
    g.i.push(o, o + 1, o + 2); }
  // ---- lo que para a los cuerpos, la vista y la luz: el techo, las paredes y los dos pilares
  const pared = (cx, cz, r, rr, m, y1) => { for (let i = 0; i < m; i++) { const a = (i + 0.5) / m * TAU, x = cx + Math.sin(a) * (r + 0.75), z = cz + Math.cos(a) * (rr + 0.75); if (enGruta(x, z) < 0.45) continue; const tx = Math.cos(a) * r, tz = -Math.sin(a) * rr; col.caja(x, z, hyp(tx, tz) * TAU / m / 2 + 0.25, 0.65, -3, y1, Math.atan2(-tz, tx)); } }; pared(X, Z, rx, rz, 20, 3); pared(Q.x, Q.z, Q.r, Q.r, 12, 2);
  for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], g_ = Math.atan2(b[0] - a[0], b[1] - a[1]), l = hyp(b[0] - a[0], b[1] - a[1]) / 2, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; for (const s of [-1, 1]) col.caja(mx + Math.cos(g_) * s * 2.75, mz - Math.sin(g_) * s * 2.75, 0.6, l, -3, 2.5, g_); col.caja(mx, mz, 2.6, l + 0.3, 1.75, 5, g_); }
  col.caja((X - rx - 1 + G[0] - 1.1) / 2, Z, (G[0] - 1.1 - X + rx + 1) / 2, rz + 1, 4.4, 8); col.caja((X + rx + 1 + G[0] + 1.1) / 2, Z, (X + rx + 1 - G[0] - 1.1) / 2, rz + 1, 4.4, 8); for (const s of [-1, 1]) { const a = G[1] + s * 1.2, b = Z + s * (rz + 1); col.caja(G[0], (a + b) / 2, 1.1, Math.abs(b - a) / 2, 4.4, 8); } col.caja(Q.x, Q.z, Q.r + 0.8, Q.r + 0.8, 2.7, 6);
  const pil = PIL.map(([x, z, r]) => col.caja(x, z, r * 0.86, r * 0.86, -3, 6, 0.6, { son: 'piedra' }));
  // ---- suelo: cantos, huesos y la cama de hojas de la guarida
  for (let i = 0; i < 46; i++) { const a = R() * TAU, r = Math.sqrt(R()), k = 0.80 + 0.17 * R(), x = X + Math.sin(a) * rx * (i < 26 ? k : r * 0.8), z = Z + Math.cos(a) * rz * (i < 26 ? k : r * 0.8), s = i < 26 ? R.entre(0.25, 0.62) : R.entre(0.05, 0.13); if (enGruta(x, z) > -0.2 || (x < X - rx * 0.6 && Math.abs(z - 41.8) < 2.3) || (x > X + rx * 0.55 && z < Z)) continue; roca(C, 'roca', x, altura(x, z) - 0.03, z, s, { grano: 0.45, hunde: 0.25, tinte: [0.62, 0.55, 0.46] }); }
  for (let i = 0; i < 26; i++) { const c = i < 17, a = R() * TAU, r = R() * (c ? Q.r * 0.85 : 4.5), x = (c ? Q.x : X + 3) + Math.sin(a) * r, z = (c ? Q.z : Z - 1) + Math.cos(a) * r, l = R.entre(0.12, 0.24), b = R() * TAU, y = altura(x, z) + 0.03; if (enGruta(x, z) > -0.4) continue; const p = [x - Math.sin(b) * l, y, z - Math.cos(b) * l], q = [x + Math.sin(b) * l, y + R.entre(0, 0.05), z + Math.cos(b) * l]; C.viga('estuco', p, q, 0.016, { lados: 7, tinte: [0.92, 0.84, 0.66] }); for (const w of [p, q]) C.torno('estuco', w[0], w[1] - 0.026, w[2], [[0, 0], [0.028, 0.012], [0.032, 0.03], [0.022, 0.05], [0, 0.056]], { lados: 8, tinte: [0.92, 0.84, 0.66] }); }
  { const y = altura(Q.x, Q.z); C.manto('paja', 22, 6, (u, v) => { const a = u * TAU, r = v * 2.1 * (0.9 + 0.12 * Math.sin(a * 3 + 1)); return [Q.x + 0.3 + Math.sin(a) * r, y + 0.02 + 0.20 * Math.sin(Math.min(1, v * 1.25) * Math.PI) + 0.03 * Math.sin(a * 7 + v * 9), Q.z - 0.2 + Math.cos(a) * r]; }, { cara: 1, tinte: [0.62, 0.48, 0.30], uv: (u, v) => [Math.sin(u * TAU) * v * 2, Math.cos(u * TAU) * v * 2] }); }
  // Lo que tapa el sol: una cáscara dentro de la piedra, sin color, que solo entra en el mapa de sombras
  { const q = redes((x, y, z) => Math.max(macizo(x, y, z) + 0.9, 0.55 - hueco(x, y, z)), [28, -4.4, 29], [66, 9.4, 55], 0.95), G3 = new THREE.BufferGeometry(); G3.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3)); G3.setIndex(q.T); const m = new THREE.Mesh(G3, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.castShadow = true; m.receiveShadow = false; m.name = 'sombraOsera'; m.renderOrder = -5; raiz.add(m); }
  const haz = new Claros(raiz, [[G[0] - 0.1, -1.2, G[1], 1.7, 7.4], [G[0] + 0.3, -1.2, G[1] + 0.2, 0.9, 7.4]]), HAZ = { dir: new THREE.Vector3(0.09, 0.99, -0.04).normalize(), actual: { luz: new THREE.Color(0.90, 0.95, 1), fza: 3.4 } }; haz.m.visible = false;
  void U; return { haz, HAZ, pilares: pil, tri: T.length / 3 };
}
