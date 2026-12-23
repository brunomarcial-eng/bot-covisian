// Troya: la plaza del caballo, la calle, las murallas y las Puertas Esceas.
// x: este(+)/oeste(-) · z: mar(+)/ciudadela(-) · la puerta está en z≈0 y la plaza en z≈-61.
import * as THREE from '../../vendor/three.min.js';
import { azar, mezcla, suave } from '../nucleo/mates.js';

const BARRO = [1.05, 0.60, 0.40], OSCURA = [0.42, 0.38, 0.36], PEZ = [0.20, 0.18, 0.17], BLANCO = [1.12, 1.08, 1.0];
const LADO = { s: 0, e: Math.PI / 2, n: Math.PI, o: -Math.PI / 2 };
export const FUEGO = { r: 1, g: 0.50, b: 0.185 };

export function levantaTroya(C, horno) {
  const R = azar(1184), T = { antorchas: [], escalas: [], ventanas: [], telas: [], paja: [], refugios: [] };
  const antorcha = (x, y, z, op = {}) => { const l = horno.luz({ x, y, z, ...FUEGO, fuerza: (op.fuerza ?? 3.4) * 1.55, radio: (op.radio ?? 13) * 1.15, on: op.on }); const a = { luz: l, x, y, z, tam: op.tam ?? 0.5, tipo: op.tipo || 'tea', apagable: !!op.apagable, nombre: op.nombre }; T.antorchas.push(a); return a; };

  // ------------------------------------------------------------ piezas sueltas
  const anfora = (x, z, e = 1, y = 0, tumbada = false) => {
    const p = [[0, 0], [0.05, 0.0], [0.09, 0.05], [0.19, 0.25], [0.235, 0.42], [0.21, 0.56], [0.12, 0.66], [0.075, 0.72], [0.07, 0.80], [0.105, 0.84], [0.10, 0.86], [0.06, 0.84], [0.05, 0.78]].map(([a, b]) => [a * e, b * e]);
    const t = [BARRO[0] * R.entre(0.8, 1.15), BARRO[1] * R.entre(0.8, 1.1), BARRO[2] * R.entre(0.8, 1.1)];
    if (tumbada) C.torno('adobe', x, y + 0.23 * e, z, p, { tinte: t, matriz: new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.PI / 2 - 0.12, 0, R.entre(0, 6.28), 'YXZ')) });
    else { C.torno('adobe', x, y, z, p, { tinte: t, radio: 0.2 * e, alto: 0.8 * e }); for (const s of [-1, 1]) C.cuerda('adobe', [[x + s * 0.07 * e, y + 0.79 * e, z], [x + s * 0.17 * e, y + 0.77 * e, z], [x + s * 0.18 * e, y + 0.62 * e, z]], 0.016 * e, { tinte: t, lados: 5 }); }
  };
  const tinaja = (x, z, e = 1) => C.torno('adobe', x, 0, z, [[0, 0], [0.22, 0], [0.42, 0.35], [0.50, 0.75], [0.44, 1.12], [0.30, 1.30], [0.36, 1.38], [0.34, 1.42], [0.26, 1.36], [0.2, 1.1]].map(([a, b]) => [a * e, b * e]), { tinte: [BARRO[0] * 0.8, BARRO[1] * 0.85, BARRO[2] * 0.9], radio: 0.48 * e, alto: 1.4 * e, lados: 18 });
  const cajon = (x, z, w, h, d, giro = 0, y = 0) => {
    C.caja('madera', x, y, z, w, h, d, { giro, r: 0.015, veta: 0, tinte: [0.85, 0.82, 0.8], sub: 2 });
    const K = Math.cos(giro), S = Math.sin(giro); for (const a of [-1, 1]) for (const b of [-1, 1]) { const px = a * (w / 2 - 0.03), pz = b * (d / 2 - 0.03); C.caja('madera', x + px * K + pz * S, y - 0.001, z - px * S + pz * K, 0.10, h + 0.02, 0.10, { giro, r: 0.012, veta: 0, tinte: OSCURA, sub: 2, col: false }); }
  };
  const mesa = (x, z, giro, w = 2.2) => { C.caja('madera', x, 0.70, z, w, 0.07, 0.85, { giro, r: 0.015, veta: 0, base: true, sub: 1, colOp: { vista: false } }); const K = Math.cos(giro), S = Math.sin(giro); for (const a of [-1, 1]) for (const b of [-1, 1]) { const px = a * (w / 2 - 0.18), pz = b * 0.30; C.viga('madera', [x + px * K + pz * S, 0, z - px * S + pz * K], [x + px * 0.9 * K + pz * S, 0.72, z - px * 0.9 * S + pz * K], 0.045, { tinte: OSCURA }); } };
  const banco = (x, z, giro, w = 1.8) => { C.caja('madera', x, 0.40, z, w, 0.07, 0.30, { giro, r: 0.015, veta: 0, base: true, sub: 1, colOp: { vista: false } }); const K = Math.cos(giro), S = Math.sin(giro); for (const a of [-1, 1]) C.caja('madera', x + a * (w / 2 - 0.2) * K, 0, z - a * (w / 2 - 0.2) * S, 0.09, 0.41, 0.26, { giro, col: false, tinte: OSCURA, sub: 2 }); };
  const rueda = (x, y, z, r, giro, g = 0.10) => { const M = new THREE.Matrix4().makeRotationY(giro).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)); C.torno('madera', x, y, z, [[0, -g * 0.9], [r * 0.22, -g * 0.9], [r * 0.22, -g * 0.5], [r, -g * 0.5], [r, g * 0.5], [r * 0.22, g * 0.5], [r * 0.22, g * 0.9], [0, g * 0.9]], { lados: 20, matriz: M, tinte: OSCURA }); };
  const carro = (x, z, giro, paja = true) => {
    const K = Math.cos(giro), S = Math.sin(giro), P = (a, b) => [x + a * K + b * S, z - a * S + b * K];
    C.caja('madera', x, 0.62, z, 1.7, 0.10, 2.7, { giro, veta: 2, r: 0.015, base: true, col: false });
    for (const s of [-1, 1]) { const q = P(s * 0.86, 0); C.caja('madera', q[0], 0.68, q[1], 0.07, 0.48, 2.7, { giro, veta: 2, r: 0.01, col: false }); const r = P(s * 1.02, 0.1); rueda(r[0], 0.58, r[1], 0.58, giro); const t = P(s * 0.62, 1.3), u = P(s * 0.5, 3.0); C.viga('madera', [t[0], 0.62, t[1]], [u[0], 0.30, u[1]], 0.05, { tinte: OSCURA }); }
    const fr = P(0, -1.33); C.caja('madera', fr[0], 0.68, fr[1], 1.7, 0.48, 0.07, { giro, veta: 0, r: 0.01, col: false });
    C.col.caja(x, z, 0.95, 1.4, 0, paja ? 0.9 : 1.1, giro, { vista: false });
    if (paja) { C.caja('paja', x, 0.70, z, 1.66, 1.0, 2.6, { giro, r: 0.42, sub: 0.35, amp: 0.13, base: false, col: false }); C.col.caja(x, z, 0.8, 1.25, 0.8, 1.55, giro, { paso: false }); }
  };
  const pajar = (x, z, r, h) => { C.torno('paja', x, 0, z, [[r * 1.12, 0], [r * 1.05, h * 0.25], [r * 0.85, h * 0.6], [r * 0.5, h * 0.9], [0, h]], { lados: 16 }); C.col.caja(x, z, r * 0.75, r * 0.75, 0, h * 0.8, 0.4); };
  const escala = (x, z, y0, y1, giro, sep = 0.28) => { // escalera de mano apoyada; giro = hacia dónde mira quien baja de espaldas a la pared
    const K = Math.cos(giro), S = Math.sin(giro), out = sep, L = y1 - y0 + 0.75; for (const s of [-1, 1]) C.viga('madera', [x + s * 0.27 * K + (out + 0.18) * S, y0, z - s * 0.27 * S + (out + 0.18) * K], [x + s * 0.25 * K + out * 0.35 * S, y0 + L, z - s * 0.25 * S + out * 0.35 * K], 0.042, { tinte: [0.75, 0.7, 0.66] });
    for (let y = 0.3; y < L - 0.1; y += 0.34) { const o = mezcla(out + 0.18, out * 0.35, y / L); C.viga('madera', [x - 0.29 * K + o * S, y0 + y, z + 0.29 * S + o * K], [x + 0.29 * K + o * S, y0 + y, z - 0.29 * S + o * K], 0.026, { tinte: [0.85, 0.8, 0.74], lados: 6 }); }
    T.escalas.push({ x: x + 0.42 * S, z: z + 0.42 * K, y0, y1, giro });
  };
  const brasero = (x, z, op = {}) => {
    const y = op.y || 0, h = 1.02; C.torno('bronce', x, y + h - 0.12, z, [[0, 0], [0.14, 0.01], [0.27, 0.10], [0.33, 0.22], [0.355, 0.23], [0.34, 0.25], [0.30, 0.22], [0.0, 0.16]], { lados: 16 });
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; C.viga('bronce', [x + Math.cos(a) * 0.32, y, z + Math.sin(a) * 0.32], [x + Math.cos(a) * 0.17, y + h - 0.08, z + Math.sin(a) * 0.17], 0.022, { lados: 6 }); }
    C.col.caja(x, z, 0.24, 0.24, y, y + h, 0, { vista: false }); return antorcha(x, y + h + 0.24, z, { tam: 0.72, fuerza: 4.6, radio: 15, tipo: 'brasero', ...op });
  };
  const tea = (x, y, z, giro, op = {}) => { const S = Math.sin(giro), K = Math.cos(giro); C.viga('bronce', [x, y - 0.28, z], [x + 0.20 * S, y - 0.22, z + 0.20 * K], 0.018, { lados: 6 }); C.viga('madera', [x + 0.12 * S, y - 0.55, z + 0.12 * K], [x + 0.24 * S, y, z + 0.24 * K], 0.022, { r2: 0.035, tinte: PEZ, lados: 6 }); return antorcha(x + 0.26 * S, y + 0.10, z + 0.26 * K, { tam: 0.46, ...op }); };
  const hoguera = (x, z, op = {}) => { for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28; C.caja('sillar', x + Math.cos(a) * 0.72, -0.05, z + Math.sin(a) * 0.72, 0.34, R.entre(0.2, 0.32), 0.28, { giro: -a + 1.57, r: 0.07, col: false, sub: 1 }); } for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + 0.2; C.viga('madera', [x + Math.cos(a) * 0.55, 0.05, z + Math.sin(a) * 0.55], [x - Math.cos(a) * 0.08, 0.50, z - Math.sin(a) * 0.08], 0.055, { tinte: PEZ }); } C.col.caja(x, z, 0.6, 0.6, 0, 0.4, 0, { vista: false }); return antorcha(x, 0.55, z, { tam: 1.15, fuerza: 7.5, radio: 19, tipo: 'hoguera', ...op }); };
  const columna = (x, z, h, y = 0) => { C.caja('sillar', x, y, z, 0.86, 0.22, 0.86, { r: 0.04, sub: 1 }); C.torno('adobe', x, y + 0.22, z, [[0.255, 0], [0.265, 0.02], [0.36, h - 0.62], [0.37, h - 0.58], [0.50, h - 0.44], [0.52, h - 0.36], [0.46, h - 0.28]], { lados: 18, tinte: [0.62, 0.20, 0.13], radio: 0.33, alto: h }); C.caja('adobe', x, y + h - 0.08, z, 1.06, 0.20, 1.06, { r: 0.03, tinte: [0.16, 0.16, 0.18], sub: 1.2, col: false, base: true }); };
  const toldo = (x, z, giro, w, prof, y, tin) => { // tela tensada con caída
    const K = Math.cos(giro), S = Math.sin(giro), nu = 9, nv = 6, P = (u, v) => { const a = (u - 0.5) * w, b = v * prof, c = y - v * 0.62 - 0.20 * Math.sin(v * Math.PI) * (0.6 + 0.4 * Math.sin(u * 9.4)) + 0.05 * Math.sin(u * 17); return [x + a * K + b * S, c, z - a * S + b * K]; };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv, e = [w / 2.4, prof / 2.4]; C.cuad('tela', [P(u0, v0), P(u0, v1), P(u1, v1), P(u1, v0)], [[u0 * e[0], v0 * e[1]], [u0 * e[0], v1 * e[1]], [u1 * e[0], v1 * e[1]], [u1 * e[0], v0 * e[1]]], { tinte: tin }); }
    for (const s of [-0.5, 0.5]) { const q = [x + s * w * 0.98 * K + prof * S, z - s * w * 0.98 * S + prof * K]; C.viga('madera', [q[0], 0, q[1]], [q[0], y - 0.55, q[1]], 0.05, { tinte: OSCURA }); C.col.caja(q[0], q[1], 0.06, 0.06, 0, y - 0.6, 0, { vista: false }); }
  };

  // ------------------------------------------------------------ casas
  function casa(x0, z0, x1, z1, h, op = {}) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, y = op.y || 0, tin = op.tinte || [R.entre(0.86, 1.06), R.entre(0.86, 1.02), R.entre(0.84, 1.0)];
    C.caja('adobe', cx, y - 0.2, cz, w, h + 0.2, d, { r: 0.09, amp: 0.055, tinte: tin, sub: op.sub, mundo: true });
    if (op.zocalo !== false) C.caja('sillar', cx, y - 0.2, cz, w + 0.18, R.entre(0.85, 1.05), d + 0.18, { r: 0.05, amp: 0.05, sub: op.sub, mundo: true, colOp: { paso: false } });
    if (op.pretil !== false) { const p = 0.42; for (const [a, b, c, e, l] of [[cx, z0 + 0.14, w, 0.28, 'n'], [cx, z1 - 0.14, w, 0.28, 's'], [x0 + 0.14, cz, 0.28, d - 0.56, 'o'], [x1 - 0.14, cz, 0.28, d - 0.56, 'e']]) if (!(op.sinPretil || '').includes(l)) C.caja('adobe', a, y + h - 0.02, b, c, p, e, { r: 0.08, amp: 0.05, tinte: tin, mundo: true }); }
    const en = (lado, t) => { const g = LADO[lado], S = Math.sin(g), K = Math.cos(g); return [lado === 'e' ? x1 : lado === 'o' ? x0 : x0 + w * t, lado === 's' ? z1 : lado === 'n' ? z0 : z0 + d * t, g, S, K]; };
    for (const l of op.vigas || 'nseo') { const n = Math.floor(((l === 'n' || l === 's') ? w : d) / 0.95); for (let i = 1; i < n; i++) { const [px, pz, , S, K] = en(l, i / n + R.entre(-0.01, 0.01)); C.viga('madera', [px - 0.1 * S, y + h - 0.34, pz - 0.1 * K], [px + R.entre(0.26, 0.46) * S, y + h - 0.35, pz + R.entre(0.26, 0.46) * K], 0.075, { tinte: OSCURA, lados: 7 }); } }
    for (const [l, t, aw = 1.15, ah = 2.05] of op.puertas || []) {
      const [px, pz, g, S, K] = en(l, t), q = (a, b) => [px + a * K + b * S, pz - a * S + b * K];
      C.caja('madera', ...ins(q(0, 0.03), y), aw, ah, 0.14, { giro: g, veta: 1, r: 0.01, tinte: [0.7, 0.66, 0.62], col: false, sub: 1 });
      for (const s of [-1, 1]) C.caja('madera', ...ins(q(s * (aw / 2 + 0.09), 0.06), y), 0.20, ah + 0.02, 0.24, { giro: g, veta: 0, r: 0.02, tinte: OSCURA, col: false, sub: 1.5 });
      C.caja('madera', ...ins(q(0, 0.07), y + ah), aw + 0.75, 0.24, 0.30, { giro: g, veta: 0, r: 0.025, tinte: OSCURA, col: false, sub: 1.5, base: true }); C.caja('sillar', ...ins(q(0, 0.26), y - 0.05), aw + 0.5, 0.19, 0.6, { giro: g, r: 0.05, col: false, sub: 1 });
      for (const yy of [0.45, 1.55]) C.caja('bronce', ...ins(q(0, 0.105), y + yy), aw - 0.02, 0.07, 0.03, { giro: g, r: 0.005, col: false, sub: 2, base: true });
    }
    for (const [l, t, wy = 2.2, luz = false, vw = 0.62, vh = 0.72] of op.ventanas || []) {
      const [px, pz, g, S, K] = en(l, t), q = (a, b) => [px + a * K + b * S, pz - a * S + b * K];
      if (luz) { const c = q(0, 0.045); T.ventanas.push({ x: c[0], y: y + wy + vh / 2, z: c[1], giro: g, w: vw, h: vh }); const e = q(0, 0.55); horno.luz({ x: e[0], y: y + wy + 0.3, z: e[1], ...FUEGO, fuerza: 0.9, radio: 6.5 }); } else C.caja('madera', ...ins(q(0, 0.02), y + wy), vw, vh, 0.05, { giro: g, tinte: [0.05, 0.05, 0.06], col: false, sub: 2, r: 0, base: true });
      for (const s of [-1, 1]) C.caja('madera', ...ins(q(s * (vw / 2 + 0.05), 0.04), y + wy - 0.04), 0.11, vh + 0.08, 0.16, { giro: g, veta: 0, r: 0.015, tinte: OSCURA, col: false, sub: 2 });
      for (const e of [-0.10, vh]) C.caja('madera', ...ins(q(0, 0.05), y + wy + e), vw + 0.36, 0.11, 0.19, { giro: g, veta: 0, r: 0.015, tinte: OSCURA, col: false, sub: 2, base: true });
      for (let i = 1; i < 4; i++) C.caja('madera', ...ins(q((i / 4 - 0.5) * vw, 0.06), y + wy), 0.035, vh, 0.035, { giro: g, veta: 0, r: 0, tinte: PEZ, col: false, sub: 2 });
    }
    return { x0, z0, x1, z1, h, en };
  }
  const ins = (p, y) => [p[0], y, p[1]];

  // ------------------------------------------------------------ suelo de la ciudad
  {
    const paso = 0.58, X0 = -40, X1 = 40, Z0 = -84, Z1 = 3.2, nx = Math.ceil((X1 - X0) / paso), nz = Math.ceil((Z1 - Z0) / paso);
    const losa = (x, z) => (Math.abs(x) < 20.5 && z < -43.4) || (Math.abs(x) < 5.4 && z < 3.4) || (z > -27 && Math.abs(x) < 13.6);
    const hh = (x, z) => -0.03 - 0.035 * Math.sin(x * 0.9 + z * 0.35) * Math.sin(z * 0.7 - x * 0.2);
    for (const mat of ['losas', 'tierra']) {
      const id = new Map(), g = C.cubo(mat), v = (i, j) => { const k = i * 4096 + j; let q = id.get(k); if (q === undefined) { q = g.p.length / 3; id.set(k, q); const x = X0 + i * paso, z = Z0 + j * paso, e = mat === 'losas' ? 4.4 : 3.6; g.p.push(x, hh(x, z), z); g.n.push(0, 1, 0); g.u.push(x / e, z / e); g.t.push(1, 1, 1); } return q; };
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (losa(X0 + (i + 0.5) * paso, Z0 + (j + 0.5) * paso) === (mat === 'losas')) { const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), d = v(i + 1, j + 1); g.i.push(a, c, b, b, c, d); }
    }
  }

  // ------------------------------------------------------------ murallas
  const muro = (xa, xb) => {
    const cx = (xa + xb) / 2, w = xb - xa; C.caja('sillar', cx, -0.4, -3.15, w, 7.4, 4.7, { r: 0.05, amp: 0.05, sub: 1.05, mundo: true }); C.caja('losas', cx, 6.98, -3.2, w, 0.05, 4.4, { r: 0, sub: 1.2, mundo: true, col: false });
    const n = Math.round(w / 1.6), g = C.cubo('sillar'), o = g.p.length / 3; for (let j = 0; j <= 5; j++) for (let i = 0; i <= n; i++) { const x = xa + w * i / n, y = mezcla(-2.2, 6.0, j / 5), z = mezcla(2.4, -0.78, j / 5); g.p.push(x, y, z); g.n.push(0, 0.36, 0.93); g.u.push(x / 4, y / 4); g.t.push(0.95, 0.95, 0.95); } for (let j = 0; j < 5; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i; g.i.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
    C.caja('adobe', cx, 7.0, -1.15, w, 1.05, 0.7, { r: 0.07, amp: 0.05, mundo: true }); const m = Math.floor(w / 1.95); for (let i = 0; i < m; i++) C.caja('adobe', xa + (i + 0.5) * w / m, 8.0, -1.15, 1.12, 0.92, 0.66, { r: 0.12, amp: 0.05 });
    C.caja('sillar', cx, 6.95, -5.32, w, 0.30, 0.34, { r: 0.05, amp: 0.03, colOp: { vista: false } });
  };
  muro(10.2, 33); muro(-33, -10.2);
  const almenas = (cx, cz, w, d, y, hueco) => {
    for (const [a, b, ww, dd, eje] of [[cx, cz + d / 2 - 0.32, w, 0.64, 0], [cx, cz - d / 2 + 0.32, w, 0.64, 0], [cx + w / 2 - 0.32, cz, 0.64, d - 1.28, 1], [cx - w / 2 + 0.32, cz, 0.64, d - 1.28, 1]]) {
      const L = eje ? dd : ww, n = Math.max(2, Math.round(L / 1.75)), corte = hueco && hueco(a, b); if (!corte) C.caja('adobe', a, y, b, ww, 0.92, dd, { r: 0.07, amp: 0.04, mundo: true }); else for (const s of [-1, 1]) { const l = (L - corte) / 2, off = s * (corte / 2 + l / 2); C.caja('adobe', a + (eje ? 0 : off), y, b + (eje ? off : 0), eje ? ww : l, 0.92, eje ? l : dd, { r: 0.07, amp: 0.04, mundo: true }); }
      for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n - 0.5) * L; if (corte && Math.abs(t) < corte / 2 + 0.55) continue; C.caja('adobe', a + (eje ? 0 : t), y + 0.88, b + (eje ? t : 0), eje ? 0.6 : 1.05, 0.86, eje ? 1.05 : 0.6, { r: 0.12, amp: 0.04 }); }
    }
  };
  for (const s of [1, -1]) { // torres de la puerta
    C.caja('sillar', s * 7.0, -0.5, -2.6, 6.6, 7.7, 10.0, { r: 0.06, amp: 0.05, sub: 0.95, mundo: true }); C.caja('sillar', s * 7.0, -2.6, -2.4, 7.6, 5.2, 10.9, { r: 0.05, talud: 0.0, amp: 0.05, sub: 1.1, mundo: true, colOp: { paso: false, vista: false }, sin: s > 0 ? [0] : [1] });
    C.caja('adobe', s * 7.0, 7.2, -2.6, 6.3, 3.8, 9.7, { r: 0.10, amp: 0.06, sub: 0.95, mundo: true }); C.caja('madera', s * 7.0, 7.05, -2.6, 6.75, 0.26, 10.15, { r: 0.03, veta: 2, tinte: OSCURA, col: false, base: true }); C.caja('losas', s * 7.0, 10.98, -2.6, 5.4, 0.05, 8.8, { r: 0, sub: 1, mundo: true, col: false });
    almenas(s * 7.0, -2.6, 6.5, 9.9, 11.0, s > 0 ? (a, b) => (Math.abs(a - 10) < 0.4 ? 1.1 : b < -7 ? 1.3 : 0) : null);
    for (let i = 0; i < 6; i++) { C.viga('madera', [s * 3.95, 10.3, -6.2 + i * 1.45], [s * (3.6 - R.entre(0.1, 1.1)), 10.25 + R.entre(-0.25, 0.1), -6.2 + i * 1.45 + R.entre(-0.1, 0.1)], 0.14, { tinte: OSCURA, r2: 0.10 }); } // dintel arrancado
    for (const [y, z] of [[4.2, 2.45], [8.6, 2.3], [8.6, -7.5]]) C.caja('madera', s * 7, y, z, 0.35, 1.1, 0.12, { tinte: [0.04, 0.04, 0.04], col: false, r: 0, sub: 2 });
    casaTorre(s);
  }
  function casaTorre(s) { C.caja('sillar', s * 37, -0.5, -3, 8, 12, 10, { r: 0.06, amp: 0.05, sub: 1.6, mundo: true }); almenas(s * 37, -3, 8.2, 10.2, 11.5); }
  // escombros del dintel derribado para meter el caballo
  for (const s of [1, -1]) for (let i = 0; i < 16; i++) { const e = R.entre(0.25, 0.85), q = i < 10; C.caja('sillar', s * R.entre(3.9, 6.6), q ? -0.08 : -0.6, q ? -8.1 - R() * 1.6 : 3.2 + R() * 3, e * 1.3, e * 0.75, e, { giro: R() * 6.28, r: 0.09, amp: 0.03, sub: 0.5, col: e > 0.5 }); }
  C.viga('madera', [-5.2, 0.18, -8.6], [-10.6, 0.30, -10.6], 0.24, { tinte: OSCURA }); C.col.caja(-7.9, -9.6, 3, 0.25, 0, 0.45, 0.35, { vista: false });
  // quicialeras y marco
  for (const s of [1, -1]) C.caja('madera', s * 3.52, 0, -2.1, 0.34, 8.7, 0.55, { r: 0.03, veta: 0, tinte: PEZ, sub: 1.2, col: false });
  // escalera de piedra a la muralla (este) y otra derruida (oeste)
  const N = 28; for (let i = 0; i < N; i++) { const y = (i + 1) * 7 / N, x = 26 - (i + 0.5) * 12 / N; C.caja('sillar', x, -0.1, -6.5, 12 / N + 0.01, y + 0.1, 1.95, { r: 0.022, sub: 1.3, mundo: true, sin: [0] }); }
  C.caja('sillar', 13.4, -0.1, -6.5, 1.25, 7.1, 1.95, { r: 0.03, sub: 1, mundo: true });
  for (let i = 0; i < 11; i++) C.caja('sillar', -26 + (i + 0.5) * 12 / N * 1.1, -0.1, -6.5, 12 / N * 1.1, (i + 1) * 0.25 + 0.1, 1.95, { r: 0.03, sub: 1.3, mundo: true }); for (let i = 0; i < 9; i++) { const e = R.entre(0.4, 1.0); C.caja('sillar', -20.5 + R() * 5, -0.1, -6.8 + R(), e * 1.3, e * 0.8, e, { giro: R() * 6, r: 0.1, sub: 0.6 }); }
  escala(10.25, -3.0, 7, 11, LADO.e);

  // ------------------------------------------------------------ manzanas de la calle
  const A = {};
  A.O1 = casa(-13, -43, -4.8, -35, 4.6, { puertas: [['e', 0.35], ['n', 0.6]], ventanas: [['e', 0.75, 2.5, true], ['n', 0.2, 2.6], ['n', 0.85, 2.7, true], ['o', 0.5, 2.4]] });
  A.O2 = casa(-12.5, -33.6, -4.8, -27, 3.4, { puertas: [['e', 0.55]], ventanas: [['s', 0.3, 1.6], ['o', 0.4, 1.8]], sinPretil: 's' });
  A.E1 = casa(4.8, -43, 13, -34.2, 3.6, { puertas: [['o', 0.6]], ventanas: [['o', 0.2, 1.9, true], ['n', 0.7, 1.9]], sinPretil: 'n' });
  A.E2 = casa(4.8, -33, 13, -27, 5.6, { puertas: [['o', 0.35], ['s', 0.6]], ventanas: [['o', 0.75, 3.4, true], ['s', 0.25, 3.3], ['e', 0.5, 3.2, true], ['n', 0.3, 4.2]] });
  A.E3 = casa(16, -43, 25, -33, 5.0, { puertas: [['o', 0.5]], ventanas: [['o', 0.2, 2.6], ['o', 0.8, 2.7], ['n', 0.3, 2.8, true]] });
  A.E4 = casa(16.2, -32.4, 27, -21, 3.9, { puertas: [['o', 0.7]], ventanas: [['o', 0.3, 2.1, true]] });
  A.E5 = casa(16.0, -20.2, 26, -11, 4.8, { puertas: [['s', 0.4], ['o', 0.35]], ventanas: [['s', 0.75, 2.6, true], ['o', 0.75, 2.5]] });
  A.E6 = casa(27.5, -43, 38, -12, 6.2, { sub: 1.6, ventanas: [['s', 0.4, 3.2]] });
  A.O3 = casa(-26, -43, -16, -32, 5.4, { puertas: [['e', 0.35]], ventanas: [['e', 0.75, 2.8, true], ['n', 0.6, 2.9]] });
  A.O4 = casa(-27, -31.2, -16.3, -20, 4.0, { puertas: [['e', 0.5]], ventanas: [['e', 0.2, 2.0]] });
  A.O5 = casa(-27, -19, -15.8, -9.5, 5.2, { puertas: [['s', 0.7], ['e', 0.5]], ventanas: [['e', 0.2, 2.9, true], ['s', 0.3, 2.8]] });
  A.O6 = casa(-39, -43, -27.8, -9, 6.6, { sub: 1.6 });
  // segundas plantas retranqueadas
  casa(-12.2, -42.2, -7.6, -36.6, 2.6, { y: 4.6, zocalo: false, ventanas: [['e', 0.5, 0.9, true]] }); casa(18, -42, 24, -35, 2.7, { y: 5.0, zocalo: false, ventanas: [['o', 0.5, 0.9, true], ['n', 0.5, 1.0]] }); casa(-25, -42, -19, -34, 2.8, { y: 5.4, zocalo: false, ventanas: [['e', 0.4, 1.0]] });
  casa(19, -19, 25, -12.4, 2.4, { y: 4.8, zocalo: false, ventanas: [['s', 0.5, 0.8, true]] });

  // ------------------------------------------------------------ plaza
  A.P1 = casa(-32, -56, -20, -44.2, 4.8, { puertas: [['e', 0.35], ['e', 0.8]], ventanas: [['e', 0.58, 2.5, true]] }); A.P2 = casa(-31, -67.5, -20.4, -56.8, 3.7, { puertas: [['e', 0.5]], ventanas: [['e', 0.2, 1.9], ['e', 0.82, 1.9, true]], sinPretil: 'n' }); A.P3 = casa(-32, -80, -20, -68.4, 5.8, { puertas: [['e', 0.6]], ventanas: [['e', 0.25, 3.2, true]], sinPretil: 'n' });
  casa(-30.5, -55, -22.5, -46, 2.6, { y: 4.8, zocalo: false, ventanas: [['e', 0.3, 0.9], ['e', 0.7, 0.9, true]] });
  // pórtico este: columnas que se estrechan hacia abajo
  for (let i = 0; i < 7; i++) columna(17.6, -78.2 + i * 5.0, 3.9); C.caja('madera', 17.6, 4.02, -63.2, 0.62, 0.42, 32, { veta: 2, r: 0.03, tinte: OSCURA, base: true, colOp: {} }); C.caja('adobe', 18.9, 4.40, -63.2, 3.7, 0.30, 32.4, { r: 0.06, amp: 0.04, base: true, mundo: true }); for (let i = 0; i < 30; i++) C.viga('madera', [16.75, 4.34, -78.7 + i * 1.07], [20.4, 4.34, -78.7 + i * 1.07], 0.085, { tinte: OSCURA, lados: 6 });
  A.P4 = casa(20.4, -80, 33, -46.8, 6.4, { puertas: [['o', 0.2], ['o', 0.5, 1.7, 2.6], ['o', 0.82]], ventanas: [['o', 0.35, 1.9], ['o', 0.66, 1.9, true], ['o', 0.3, 4.9, true], ['o', 0.7, 4.9]] }); casa(20.4, -46.2, 30, -43.8, 4.2, { zocalo: true });
  // ciudadela al norte: muro, gradas y propileo cerrado
  C.caja('sillar', -13, -0.2, -81.4, 15, 5.2, 2.6, { r: 0.05, amp: 0.05, mundo: true }); C.caja('sillar', 13, -0.2, -81.4, 15, 5.2, 2.6, { r: 0.05, amp: 0.05, mundo: true });
  for (let i = 0; i < 16; i++) C.caja('losas', 0, -0.1, -80.4 - i * 0.42, 11, (i + 1) * 0.30 + 0.1, 0.43, { r: 0.02, sub: 1.1, mundo: true }); C.caja('losas', 0, -0.1, -91, 40, 4.9, 8.0, { r: 0.03, sub: 1.6, mundo: true });
  for (const x of [-4.6, -1.7, 1.7, 4.6]) columna(x, -88.4, 4.6, 4.8); C.caja('madera', 0, 9.35, -88.4, 11.6, 0.5, 0.75, { veta: 0, tinte: OSCURA, base: true, r: 0.03 }); C.caja('adobe', 0, 9.8, -90.2, 12.6, 0.9, 5, { r: 0.08, amp: 0.04, base: true, tinte: [0.75, 0.36, 0.25] }); for (const q of [-1, 1]) C.caja('adobe', q * 4.1, 4.8, -92.6, 4.8, 5, 1.2, { r: 0.05, amp: 0.04 }); C.caja('adobe', 0, 9.0, -92.6, 3.6, 0.8, 1.2, { r: 0.04, amp: 0.03, base: true });
  for (const [x, z, w, h, d, y] of [[-23, -99, 15.6, 9, 12, 4], [23.6, -100, 17, 7.5, 13, 4], [0, -126, 27, 13, 12, 5], [-25, -114, 19, 11, 16, 5], [25, -116, 20, 13, 16, 5], [4, -138, 20, 19, 14, 8]]) { C.caja('adobe', x, y, z, w, h, d, { r: 0.15, amp: 0.1, sub: 2.6, mundo: true, tinte: [0.92, 0.86, 0.8] }); for (let i = 0; i < Math.floor(w / 1.7); i++) C.caja('adobe', x - w / 2 + 0.8 + i * 1.7, y + h - 0.02, z + d / 2 - 0.4, 0.95, 0.8, 0.7, { r: 0.1, sub: 2, col: false }); for (let i = 0; i < 4; i++) if (R() < 0.62) T.ventanas.push({ x: x + R.entre(-0.4, 0.4) * w, y: y + h * R.entre(0.5, 0.85), z: z + d / 2 + 0.06, giro: 0, w: 0.7, h: 1.0 }); }
  C.caja('sillar', 0, -1, -128, 120, 5, 90, { r: 0, sub: 8, mundo: true, sin: [0, 1, 4] });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) C.caja('adobe', s * R.entre(44, 60), 0, -20 - i * 17, R.entre(12, 18), R.entre(4, 9), R.entre(11, 15), { r: 0.12, amp: 0.1, sub: 3, mundo: true });
  C.caja('tierra', 0, -0.6, -40, 150, 0.5, 90, { r: 0, sub: 12, mundo: true, sin: [0, 1, 4, 5], col: false });

  // ------------------------------------------------------------ vida de la plaza: el banquete ya terminó
  A.brasero1 = brasero(-6.6, -46.6, { apagable: true, nombre: 'brasero' }); A.brasero2 = brasero(6.6, -46.6, { apagable: true, nombre: 'brasero' });
  A.brasero3 = brasero(-15.5, -74.5, { apagable: true, nombre: 'brasero' }); hoguera(11.2, -54.2); brasero(-3.9, -86.2, { y: 4.8 }); brasero(3.9, -86.2, { y: 4.8 });
  mesa(12.6, -58.4, 0.25); banco(12.4, -59.5, 0.25); banco(12.9, -57.3, 0.2); mesa(9.0, -57.6, 1.1, 1.9); banco(7.9, -57.9, 1.1); mesa(-13.6, -52.2, 1.45); banco(-12.5, -52.2, 1.5); banco(-14.7, -52.0, 1.45);
  for (const [x, z, e, t] of [[12.1, -58.3, 0.45, 0], [13.2, -58.6, 0.4, 0], [9.1, -57.2, 0.42, 0], [-13.5, -51.6, 0.45, 0], [-13.7, -52.8, 0.4, 0]]) anfora(x, z, e, 0.77);
  for (const [x, z, e, t] of [[14.7, -56.2, 1, 0], [15.1, -56.9, 1.1, 0], [15.0, -55.4, 0.9, 1], [8.2, -55.0, 0.9, 1], [-15.8, -50.3, 1.1, 0], [-16.3, -51.0, 1, 0], [-16.1, -53.8, 1, 1], [-11, -56.4, 0.9, 1], [4.6, -52, 0.8, 1], [-18.6, -62.6, 1.1, 0], [-18.9, -61.8, 0.95, 0], [18.8, -52.5, 1.1, 0], [18.7, -60.7, 1.1, 0], [19.3, -61.3, 1, 0], [19, -70.7, 1.1, 0], [10.4, -71, 0.9, 1]]) anfora(x, z, e, 0, !!t);
  tinaja(-19.0, -58.4); tinaja(-18.9, -59.6, 0.9); tinaja(19.3, -65.4, 1.05); tinaja(-14.4, -42.4, 0.9); tinaja(13.9, -31.4, 0.95);
  carro(-14.5, -66.5, 0.5, true); carro(13.0, -47.6, 1.45, false); pajar(-17.2, -71.0, 1.7, 1.9);
  toldo(-20.0, -61.8, LADO.e, 5.2, 2.7, 3.0, [1, 1, 1]); toldo(-20.0, -47.6, LADO.e, 3.8, 2.4, 3.1, [0.9, 0.8, 0.55]); toldo(-4.8, -30.6, LADO.e, 3.6, 1.7, 2.75, [1, 0.95, 0.9]); toldo(4.8, -39.6, LADO.o, 4.0, 1.7, 2.8, [0.75, 0.85, 1.0]);
  // altar
  C.caja('sillar', -9.5, 0, -69.5, 2.6, 0.45, 2.6, { r: 0.05, amp: 0.02 }); C.caja('sillar', -9.5, 0.45, -69.5, 1.7, 0.85, 1.7, { r: 0.05, amp: 0.02 }); C.torno('sillar', -9.5, 1.3, -69.5, [[0.8, 0], [0.86, 0.1], [0.8, 0.2], [0.6, 0.12], [0, 0.10]], { lados: 16 });
  for (const s of [-1, 1]) C.cuerda('sillar', [[-9.5 + s * 0.75, 1.45, -69.5], [-9.5 + s * 1.0, 1.75, -69.5], [-9.5 + s * 0.85, 2.05, -69.5]], 0.09, { lados: 8, tinte: BLANCO });
  // cajas y escalas: caminos a los tejados
  cajon(-3.9, -42.6, 0.95, 0.85, 0.95, 0.12); cajon(13.8, -44.6, 1.3, 1.2, 1.3, 0.1); cajon(12.3, -44.0, 1.25, 1.35, 1.2, -0.05); cajon(13.9, -44.7, 0.9, 0.8, 0.9, 0.5, 1.2);
  cajon(-14.2, -27.6, 1.2, 1.15, 1.2, 0.1); cajon(-13.1, -26.4, 0.9, 0.8, 0.9, 0.4); cajon(14.9, -29.0, 1.0, 1.0, 1.0, 0.1); cajon(6.2, -25.9, 1.1, 1.05, 1.1, 0.2); cajon(7.4, -26.1, 0.9, 0.8, 0.9, -0.2);
  escala(13.0, -30.4, 0, 5.6, LADO.e); escala(-4.8, -37.0, 0, 4.6, LADO.e, 0.3); escala(-20.4, -65.6, 0, 3.7, LADO.e); escala(16.0, -17.0, 0, 4.8, LADO.o);
  C.caja('madera', 14.6, 3.58, -36.0, 3.6, 0.09, 0.55, { veta: 0, r: 0.01, base: true, giro: -0.02, sub: 1, colOp: { vista: false } }); // tablón entre tejados
  C.caja('madera', 14.6, 4.82, -28.4, 0.01, 0.01, 0.01, { col: false });

  // ------------------------------------------------------------ calle
  tea(-4.72, 2.35, -41.6, LADO.e, { apagable: true, nombre: 'antorcha' }); tea(4.72, 2.35, -33.4, LADO.o, { apagable: true, nombre: 'antorcha' }); A.teaCalle = tea(-4.72, 2.35, -28.0, LADO.e, { apagable: true, nombre: 'antorcha' });
  anfora(4.2, -30.2, 1.1); anfora(3.9, -30.8, 0.95); tinaja(-4.0, -33.2, 0.8); banco(4.1, -36.6, 1.57, 1.6); pajar(-14.5, -38.5, 1.1, 1.3);
  tea(-15.92, 2.2, -29.0, LADO.e, { fuerza: 2.2, radio: 9, apagable: true, nombre: 'antorcha' }); tea(16.1, 2.3, -24.4, LADO.o, { fuerza: 2.4, radio: 10, apagable: true, nombre: 'antorcha' });

  // ------------------------------------------------------------ patio de la puerta
  A.braseroPatio = brasero(-9.8, -13.6, { apagable: true, nombre: 'brasero' }); brasero(9.6, -20.6, { apagable: true, nombre: 'brasero' });
  tea(3.62, 3.2, -7.75, LADO.n, { fuerza: 4.2, radio: 15 }); tea(-3.62, 3.2, -7.75, LADO.n, { fuerza: 4.2, radio: 15 }); tea(20.6, 2.5, -10.9, LADO.s, { fuerza: 2.2, radio: 9, apagable: true, nombre: 'antorcha' });
  carro(7.0, -10.9, 0.0, true); pajar(7.0, -13.3, 1.15, 1.1); T.salto = { x: 7.0, z: -10.9, r: 1.9 };
  mesa(-11.4, -21.8, 0.1); banco(-11.3, -22.8, 0.1); anfora(-11.0, -21.7, 0.45, 0.77); anfora(-14.4, -23.7, 1.1); anfora(-13.8, -24.3, 0.95); tinaja(-14.7, -11.2, 1); cajon(-14.6, -15.2, 1.2, 1.1, 1.2, 0.1); cajon(-14.7, -16.5, 1.0, 0.9, 1.0, -0.1);
  // armero con lanzas y escudos
  C.viga('madera', [11.5, 0, -14.2], [11.5, 1.5, -14.2], 0.06, { tinte: OSCURA }); C.viga('madera', [11.5, 0, -17.4], [11.5, 1.5, -17.4], 0.06, { tinte: OSCURA }); C.viga('madera', [11.5, 1.35, -17.6], [11.5, 1.35, -14.0], 0.05, { tinte: OSCURA }); C.col.caja(11.6, -15.8, 0.35, 1.8, 0, 1.5, 0, { vista: false });
  for (let i = 0; i < 6; i++) { const z = -17 + i * 0.5; C.viga('madera', [11.0, 0, z], [11.58, 2.3, z + R.entre(-0.06, 0.06)], 0.018, { lados: 5 }); C.torno('bronce', 11.58, 2.28, z, [[0.0, 0.0], [0.03, 0.02], [0.035, 0.10], [0, 0.32]], { lados: 4 }); }
  // ------------------------------------------------------------ adarve y torre de la señal
  tea(10.35, 9.0, -5.6, LADO.e, { fuerza: 2.8, radio: 11 }); A.brasAdarve = brasero(29.6, -3.4, { y: 7, fuerza: 3.6, radio: 13 }); anfora(12.2, -2.2, 0.9, 7); cajon(24.4, -2.2, 0.9, 0.8, 0.9, 0.2, 7); cajon(25.4, -2.3, 0.8, 0.7, 0.8, -0.2, 7);
  tea(4.12, 12.1, -6.3, LADO.e, { fuerza: 2.0, radio: 9 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; C.caja('sillar', 7 + Math.cos(a) * 1.0, 11, -1.6 + Math.sin(a) * 1.0, 0.50, 0.55, 0.36, { giro: -a + 1.57, r: 0.06, col: false, sub: 1 }); } C.col.caja(7, -1.6, 1.0, 1.0, 11, 12.0, 0, { vista: false });
  for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) { const t = (i - 1.5) * 0.34, y = 11.35 + c * 0.24, e = 0.78 - c * 0.08; c % 2 ? C.viga('madera', [7 - e, y, -1.6 + t], [7 + e, y, -1.6 + t], 0.105, { tinte: PEZ }) : C.viga('madera', [7 + t, y, -1.6 - e], [7 + t, y, -1.6 + e], 0.105, { tinte: PEZ }); }
  A.senal = antorcha(7, 13.1, -1.6, { tam: 3.0, fuerza: 26, radio: 34, on: false, tipo: 'senal' });
  C.caja('madera', 7, 10.98, -8.4, 0.62, 0.10, 2.4, { veta: 2, r: 0.01, base: true, sub: 1 }); // viga del salto

  // Resplandores del asalto final (se encienden al acabar)
  A.incendios = [[-22, 7.5, -50], [24, 8.5, -38], [-20, 7, -26], [2, 16, -98]].map(([x, y, z]) => antorcha(x, y, z, { tam: 5.5, fuerza: 22, radio: 34, on: false, tipo: 'incendio' }));
  void suave; T.zonas = A; T.util = { R, antorcha, anfora, tinaja, cajon, mesa, banco, carro, pajar, escala, brasero, tea, hoguera, columna, toldo, casa }; return T;
}

// Puertas Esceas: dos hojas que giran. Cada una es un grupo propio.
export function hojasPuerta(Cons, col) {
  return [1, -1].map((s) => {
    const C = new Cons({ caja() {} }), w = 3.52, h = 8.3;
    for (let i = 0; i < 6; i++) C.caja('madera', -s * (i + 0.5) * w / 6, 0.12, 0, w / 6 - 0.015, h - (i % 2) * 0.05, 0.22, { r: 0.02, veta: 0, tinte: [0.62 + (i % 3) * 0.08, 0.58 + (i % 3) * 0.08, 0.55 + (i % 3) * 0.08], col: false, base: true });
    for (const y of [0.9, 2.7, 4.5, 6.3, 7.9]) { C.caja('madera', -s * w / 2, y, -0.17, w - 0.1, 0.30, 0.14, { r: 0.02, veta: 0, tinte: OSCURA, col: false, base: true }); C.caja('bronce', -s * w / 2, y + 0.03, 0.13, w - 0.04, 0.24, 0.05, { r: 0.012, col: false, base: true }); for (let i = 0; i < 9; i++) for (const c of [0.17, -0.26]) C.torno('bronce', -s * (i + 0.5) * w / 9, y + 0.15, c, [[0.055, 0], [0.045, 0.03], [0, 0.045]], { lados: 8, matriz: new THREE.Matrix4().makeRotationX(c > 0 ? Math.PI / 2 : -Math.PI / 2) }); }
    C.viga('madera', [-s * 0.35, 1.0, -0.20], [-s * (w - 0.3), 6.2, -0.20], 0.11, { tinte: OSCURA });
    return { s, geos: C.termina(), col: col.caja(s * 3.5 - s * w / 2, -2.1, w / 2, 0.2, 0, h) };
  });
}
