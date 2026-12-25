// El caballo: hecho con el maderamen de las naves desguazadas. Diseño propio.
// Origen en el suelo, bajo la trampilla. Mira hacia -z (hacia la ciudadela).
import * as THREE from '../../vendor/three.min.js';
import { azar, mezcla, suave, TAU } from '../nucleo/mates.js';

export const SUELO_VIENTRE = 4.42, TRAMPILLA = { x: 0, z: 0, w: 0.96 };
const OSC = [0.46, 0.41, 0.38], PEZ = [0.17, 0.155, 0.15], CUERDA = [0.85, 0.74, 0.55];

export function construyeCaballo(C) {
  const R = azar(907);
  // Tablazón: tablas que recorren un cuerpo definido por secciones [x,y,z, rx, ry]
  function tablazon(sec, op) {
    const N = op.tablas, T = op.tramos, hueco = op.hueco ?? 0.02, gr = op.grueso ?? 0.055, g = C.cubo('madera');
    const cP = new THREE.CatmullRomCurve3(sec.map((s) => new THREE.Vector3(s[0], s[1], s[2]))), rad = (t) => { const f = t * (sec.length - 1), i = Math.min(sec.length - 2, Math.floor(f)), u = f - i, q = (k) => sec[Math.max(0, Math.min(sec.length - 1, k))], c = (a, b, d, e) => { const u2 = u * u, u3 = u2 * u; return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u2 + (3 * b - a - 3 * d + e) * u3); }; return [c(q(i - 1)[3], q(i)[3], q(i + 1)[3], q(i + 2)[3]), c(q(i - 1)[4], q(i)[4], q(i + 1)[4], q(i + 2)[4])]; };
    const marcos = []; for (let j = 0; j <= T; j++) { const t = j / T, p = cP.getPoint(t), d = cP.getTangent(t), la = new THREE.Vector3(1, 0, 0), up = new THREE.Vector3().crossVectors(la, d).normalize(); if (up.y < 0 && !op.vertical) up.negate(); if (op.vertical && up.z > 0) up.negate(); marcos.push({ p, la, up, r: rad(t), t }); }
    const pt = (m, a, e) => { const n = op.exp ?? 2.5, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n); const x = (m.r[0] + e) * c * k, y = (m.r[1] + e) * s * k; return new THREE.Vector3().copy(m.p).addScaledVector(m.la, x).addScaledVector(m.up, y); };
    for (let k = 0; k < N; k++) {
      const a0 = k / N * TAU + (op.fase || 0), a1 = (k + 1) / N * TAU + (op.fase || 0), am = (a0 + a1) / 2; let ini = 0; const cortes = [0]; let q = R.entre(0.2, 0.7) * T; while (q < T - 1.5) { cortes.push(Math.round(q)); q += R.entre(0.35, 0.7) * T; } cortes.push(T);
      for (let c = 0; c < cortes.length - 1; c++) {
        ini = cortes[c]; const fin = cortes[c + 1]; if (fin <= ini) continue; const ancha = op.rendijas && R() < op.rendijas ? R.entre(0.008, 0.024) : 0, e = R.entre(-0.012, 0.018), v = R.entre(0.62, 1.12), pez = op.pez && Math.sin(am) < op.pez && R() < 0.85, tin = pez ? PEZ.map((z) => z * R.entre(0.8, 1.5)) : [v, v * R.entre(0.92, 1.0), v * R.entre(0.85, 0.98)], uo = R() * 9, vo = R() * 9;
        const filas = []; for (let j = ini; j <= fin; j++) { const m = marcos[j], rm = (m.r[0] + m.r[1]) / 2, h = (hueco + ancha) / Math.max(0.15, rm) * (0.6 + 0.8 * R()); filas.push([pt(m, a0 + h, e), pt(m, am, e), pt(m, a1 - h, e), pt(m, a0 + h, e - gr), pt(m, am, e - gr), pt(m, a1 - h, e - gr)]); }
        const salta = (j) => op.salta && op.salta(marcos[ini + j], am, filas[j]);
        const cara = (ia, ib, sig) => { const o = g.p.length / 3; filas.forEach((f, j) => { const A = f[ia], B = f[ib], s = filas[Math.min(filas.length - 1, j + 1)], r = filas[Math.max(0, j - 1)], d = s[ia].clone().sub(r[ia]), n = B.clone().sub(A).cross(d).normalize().multiplyScalar(sig); const L = (ini + j) / T * op.largo / 1.6; for (const [P, w] of [[A, 0], [B, 1]]) { g.p.push(P.x, P.y, P.z); g.n.push(n.x, n.y, n.z); g.u.push(uo + w * 0.10, vo + L); g.t.push(...tin); } }); for (let j = 0; j < filas.length - 1; j++) { if (salta(j) || salta(j + 1)) continue; const a = o + j * 2; sig > 0 ? g.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) : g.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } };
        cara(0, 1, 1); cara(1, 2, 1); cara(3, 4, -1); cara(4, 5, -1); cara(3, 0, 1); cara(2, 5, 1);
      }
    }
    return { marcos, pt };
  }
  const costilla = (m, pt, r, desde = 0, hasta = TAU, e = -0.13) => { const p = []; for (let i = 0; i <= 22; i++) { const q = pt(m, mezcla(desde, hasta, i / 22), e); p.push([q.x, q.y, q.z]); } C.cuerda('madera', p, r, { lados: 6, tramos: 40, tinte: OSC }); };

  // ---------------------------------------------- vientre: casco de nave
  const B = 5.85, cuerpo = [[0, B + 0.25, 3.75, 0.75, 0.85], [0, B + 0.12, 3.1, 1.30, 1.32], [0, B, 2.2, 1.55, 1.50], [0, B - 0.02, 1.0, 1.58, 1.53], [0, B - 0.02, -0.4, 1.56, 1.52], [0, B + 0.04, -1.6, 1.58, 1.56], [0, B + 0.16, -2.6, 1.46, 1.52], [0, B + 0.36, -3.3, 1.05, 1.22]];
  const h = TRAMPILLA.w / 2 + 0.03;
  const cu = tablazon(cuerpo, { tablas: 34, tramos: 26, hueco: 0.0045, rendijas: 0.30, largo: 7.1, pez: -0.35, exp: 2.7, salta: (m, a, f) => f[1].y < B - 1.15 && Math.abs(f[1].x) < h + 0.12 && Math.abs(m.p.z) < h + 0.16 });
  for (const j of [2, 5, 8, 11, 15, 18, 21, 24]) costilla(cu.marcos[j], cu.pt, 0.075, -0.95, Math.PI + 0.95);
  for (const j of [1, 25]) costilla(cu.marcos[j], cu.pt, 0.09);
  C.viga('madera', [0, B + 1.36, 3.2], [0, B + 1.46, -3.0], 0.10, { tinte: OSC }); for (const s of [-1, 1]) C.viga('madera', [s * 1.37, B - 0.15, 3.0], [s * 1.37, B - 0.1, -2.7], 0.065, { tinte: OSC });
  // cubierta interior con hueco de trampilla
  const Y = SUELO_VIENTRE; for (let i = 0; i < 11; i++) { const x = (i - 5) * 0.225, v = R.entre(0.6, 1.0), t = [v, v * 0.95, v * 0.9]; const dentro = Math.abs(x) < h - 0.02; const tr = dentro ? [[-2.75, -h], [h, 2.95]] : [[-2.75 + Math.abs(x) * 0.3, 2.95 - Math.abs(x) * 0.3]]; for (const [a, b] of tr) C.caja('madera', x, Y - 0.07, (a + b) / 2, 0.215, 0.07, b - a, { r: 0.008, veta: 2, tinte: t, base: true, col: false, sub: 0.7 }); }
  for (const s of [-1, 1]) { C.caja('madera', s * (h + 0.05), Y - 0.02, 0, 0.11, 0.09, h * 2 + 0.2, { r: 0.012, veta: 2, tinte: OSC, base: true, col: false }); C.caja('madera', 0, Y - 0.02, s * (h + 0.05), h * 2, 0.09, 0.11, { r: 0.012, veta: 0, tinte: OSC, base: true, col: false }); C.caja('madera', s * (h + 0.07), Y - 0.30, 0, 0.12, 0.26, 2.6, { veta: 2, tinte: OSC, base: true, col: false, r: 0.02 }); }
  // mamparos de proa y popa del vientre
  for (const [z, ry] of [[3.02, 1.30], [-2.92, 1.42]]) for (let i = 0; i < 13; i++) { const x = (i - 6) * 0.215, q = Math.sqrt(Math.max(0, 1 - (x / 1.42) ** 2)) * ry; if (q < 0.15) continue; const v = R.entre(0.55, 0.95); C.caja('madera', x, B - q, z + R.entre(-0.012, 0.012), R.entre(0.194, 0.21), q * 2, 0.05, { r: 0.008, veta: 1, tinte: [v, v * 0.95, v * 0.9], col: false, sub: 0.8, base: true }); }
  // bancos corridos donde esperan los griegos
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) C.caja('madera', s * (0.98 + i * 0.17), Y + 0.40, 0.1, 0.16, 0.05, 4.6, { r: 0.01, veta: 2, tinte: [0.75, 0.7, 0.66], base: true, col: false, sub: 0.8 });
  for (const s of [-1, 1]) for (const z of [-1.9, -0.6, 0.9, 2.1]) C.caja('madera', s * 1.06, Y, z, 0.28, 0.40, 0.07, { tinte: OSC, col: false, sub: 2, r: 0.01 });

  // ---------------------------------------------- cuello y cabeza
  const cl = tablazon([[0, 6.2, -2.4, 1.02, 1.25], [0, 7.15, -3.15, 0.86, 1.10], [0, 8.2, -3.75, 0.68, 0.92], [0, 9.2, -4.15, 0.54, 0.74], [0, 9.95, -4.35, 0.46, 0.62]], { tablas: 20, tramos: 12, hueco: 0.018, largo: 4.6, exp: 2.4 });
  for (const j of [3, 7, 11]) { const p = []; for (let i = 0; i <= 24; i++) { const q = cl.pt(cl.marcos[j], i / 24 * TAU, 0.035); p.push([q.x, q.y, q.z]); } C.cuerda('paja', p, 0.045, { lados: 6, tramos: 44, tinte: CUERDA }); }
  tablazon([[0, 10.25, -3.98, 0.40, 0.42], [0, 10.12, -4.45, 0.50, 0.60], [0, 9.72, -5.15, 0.44, 0.52], [0, 9.22, -5.85, 0.33, 0.37], [0, 8.86, -6.35, 0.30, 0.31], [0, 8.70, -6.58, 0.22, 0.22]], { tablas: 14, tramos: 12, hueco: 0.012, largo: 3.1, exp: 2.6 });
  tablazon([[0, 9.45, -4.75, 0.34, 0.24], [0, 8.95, -5.4, 0.25, 0.20], [0, 8.52, -6.0, 0.20, 0.15], [0, 8.38, -6.25, 0.12, 0.10]], { tablas: 10, tramos: 6, hueco: 0.012, largo: 2, exp: 2.6, pez: 2 });
  for (const s of [-1, 1]) {
    C.caja('madera', s * 0.30, 10.45, -4.22, 0.16, 0.62, 0.24, { r: 0.05, giro: s * 0.3, talud: 0.4, col: false, tinte: OSC, sub: 1 });
    const M = new THREE.Matrix4().makeRotationZ(-s * Math.PI / 2 + s * 0.12); C.torno('bronce', s * 0.47, 9.98, -4.86, [[0.0, 0.05], [0.10, 0.045], [0.155, 0.02], [0.175, -0.03]], { lados: 18, matriz: M }); C.torno('madera', s * 0.50, 9.985, -4.86, [[0, 0.045], [0.065, 0.03], [0.075, 0]], { lados: 12, matriz: M, tinte: [0.04, 0.04, 0.04] });
    C.caja('madera', s * 0.39, 10.16, -4.90, 0.14, 0.10, 0.62, { r: 0.03, giro: s * 0.12, tinte: OSC, col: false, base: true }); C.torno('madera', s * 0.20, 8.90, -6.50, [[0, 0.02], [0.06, 0.01], [0.07, -0.03]], { lados: 10, matriz: new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-1.9, 0, -s * 0.6)), tinte: [0.05, 0.05, 0.05] });
    C.cuerda('paja', [[s * 0.36, 9.05, -6.0], [s * 0.55, 8.6, -5.3], [s * 0.86, 7.9, -4.4], [s * 1.12, 7.35, -3.2]], 0.036, { tinte: CUERDA, tramos: 24 });
  }
  { const p = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU; p.push([Math.cos(a) * 0.39, 9.05 + Math.sin(a) * 0.36, -6.02 + Math.sin(a) * 0.24]); } C.cuerda('bronce', p, 0.035, { tramos: 36 }); }
  // crines y cola de cabo de barco
  for (let i = 0; i < 46; i++) { const t = i / 45, y = mezcla(10.45, 7.0, t), z = mezcla(-4.05, -2.05, Math.pow(t, 0.8)), s = i % 2 ? 1 : -1, l = R.entre(0.7, 1.35), w = mezcla(0.42, 0.72, t); C.cuerda('paja', [[s * 0.02, y + 0.12, z + 0.02], [s * w * 0.75, y + 0.06, z + 0.02], [s * (w + 0.12), y - l * 0.5, z + R.entre(-0.1, 0.1)], [s * (w + 0.10 + R() * 0.08), y - l, z + R.entre(-0.2, 0.2)]], R.entre(0.026, 0.044), { tramos: 8, lados: 5, tinte: CUERDA.map((v) => v * R.entre(0.5, 0.95)) }); }
  for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = R() * 0.17, k = R.entre(0.7, 1); C.cuerda('paja', [[Math.cos(a) * r * 0.4, 6.75, 3.75], [Math.cos(a) * r, 6.85, 4.35 + Math.sin(a) * r], [Math.cos(a) * r * 1.5, 5.6, 4.75 + Math.sin(a) * r * 1.5], [Math.cos(a) * r * 2.3, 6.4 - 3.4 * k, 4.6 + Math.sin(a) * r * 2.4]], R.entre(0.03, 0.05), { tramos: 12, lados: 5, tinte: CUERDA.map((v) => v * R.entre(0.45, 0.9)) }); }
  for (const y of [6.62, 5.4]) C.torno('sillar', 0, y - 0.05, y > 6 ? 4.36 : 4.76, [[0.20, 0], [0.24, 0.05], [0.20, 0.14]], { lados: 14, tinte: CUERDA });

  // ---------------------------------------------- patas y plataforma
  const P0 = 1.22, pata = (s, z, del) => {
    const k = del ? -0.12 : 0.30, sec = [[s * 1.02, 5.7, z, 0.50, del ? 0.62 : 0.78], [s * 1.10, 4.5, z + k * 0.5, 0.40, del ? 0.46 : 0.56], [s * 1.12, 3.3, z + k, 0.29, 0.33], [s * 1.12, 2.35, z + (del ? 0 : 0.12), 0.22, 0.25], [s * 1.12, 1.62, z - (del ? 0.02 : 0.06), 0.24, 0.28], [s * 1.12, P0, z - 0.06, 0.32, 0.36]];
    tablazon(sec, { tablas: 11, tramos: 10, hueco: 0.012, largo: 4.6, exp: 2.6, vertical: true, grueso: 0.05 });
    for (const y of [3.3, 1.7]) C.torno('bronce', s * 1.12, y, z + (y > 3 ? k : -0.04), [[y > 3 ? 0.36 : 0.29, 0], [y > 3 ? 0.375 : 0.305, 0.05], [y > 3 ? 0.36 : 0.29, 0.13]], { lados: 16 });
    C.caja('bronce', s * 1.12, P0, z - 0.06, 0.74, 0.26, 0.82, { r: 0.10, talud: 0.1, col: false, sub: 1 }); C.viga('madera', [s * 1.35, P0, z + 1.0], [s * 1.12, 3.0, z + 0.15], 0.075, { tinte: OSC });
    C.col.caja(s * 1.12, z, 0.34, 0.38, P0, 5.2, 0, { son: 'madera' });
  };
  for (const s of [-1, 1]) { pata(s, -2.35, true); pata(s, 2.35, false); }
  for (const s of [-1, 1]) { C.caja('madera', s * 1.55, 0.78, 0, 0.42, 0.46, 9.4, { r: 0.04, veta: 2, amp: 0.02, tinte: OSC, base: true, col: false }); C.caja('madera', s * 0.72, 0.80, 0, 0.30, 0.40, 9.0, { r: 0.04, veta: 2, tinte: OSC, base: true, col: false }); }
  for (let i = 0; i < 32; i++) { const z = -4.35 + i * 0.281, v = R.entre(0.6, 1.05); C.caja('madera', R.entre(-0.04, 0.04), 1.17, z, 3.7, 0.07, 0.262, { r: 0.01, veta: 0, tinte: [v, v * 0.95, v * 0.9], base: true, col: false, sub: 1 }); }
  C.col.caja(0, 0, 1.86, 4.7, 0, 1.24, 0, { son: 'madera' });
  for (const z of [-3.5, -1.15, 1.15, 3.5]) { C.viga('madera', [-2.35, 0.66, z], [2.35, 0.66, z], 0.12, { tinte: PEZ }); for (const s of [-1, 1]) { const M = new THREE.Matrix4().makeRotationZ(Math.PI / 2), r = 0.66; C.torno('madera', s * 2.08, r, z, [[0, -0.20], [0.17, -0.20], [0.17, -0.12], [r - 0.03, -0.12], [r, -0.09], [r, 0.09], [r - 0.03, 0.12], [0.17, 0.12], [0.17, 0.20], [0, 0.20]], { lados: 24, matriz: M, tinte: [0.7, 0.64, 0.6] }); C.caja('madera', s * 2.21, r, z, 0.05, 0.10, r * 1.5, { base: true, col: false, tinte: PEZ, sub: 1 }); } }
  // maromas de arrastre abandonadas
  for (const s of [-1, 1]) { const p = []; for (let i = 0; i < 9; i++) p.push([s * (1.2 + Math.sin(i * 1.3 + s) * 0.7), i ? 0.05 : 0.85, -4.6 - i * 1.1]); C.cuerda('paja', p, 0.05, { tinte: CUERDA, tramos: 60 }); }
  // peldaños laterales para poder bajar de la plataforma
  C.caja('madera', 2.75, 0, 0, 0.7, 0.62, 1.1, { r: 0.02, veta: 2, tinte: OSC });
}


// Colisiones del vientre (solo cuando el jugador está dentro)
export function colisionesVientre(col, x, z) {
  const Y = SUELO_VIENTRE, h = TRAMPILLA.w / 2, l = [], pon = (a, b, c, d, y0, y1) => l.push(col.caja(x + a, z + b, c, d, y0, y1, 0, { vista: false, son: 'madera' }));
  pon(0, -(h + 1.25), 1.2, 1.25, Y - 0.1, Y); pon(0, h + 1.25, 1.2, 1.25, Y - 0.1, Y); pon(-(h + 0.4), 0, 0.4, h, Y - 0.1, Y); pon(h + 0.4, 0, 0.4, h, Y - 0.1, Y);
  for (const s of [-1, 1]) { pon(s * 1.15, 0, 0.36, 3, Y - 0.1, Y + 2.6); pon(0, s * 2.75, 1.4, 0.3, Y - 0.1, Y + 2.6); }
  const tapa = col.caja(x, z, h, h, Y - 0.1, Y, 0, { vista: false, son: 'madera' }); return { cajas: l, tapa };
}
