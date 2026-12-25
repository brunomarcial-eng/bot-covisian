// Donde crece la hierba de los dioses: un hoyo entre piedras, tres terrones que tapan la raíz negra y las zarzas que la guardan.
// Todo se hornea con la isla en el primer sitio; si la raíz se parte, el mismo rodal se lleva a la mata siguiente.
import * as THREE from '../../vendor/three.min.js';
import { roca } from './ciudadela.js';
import { azar, mezcla } from '../nucleo/mates.js';

const TAU = Math.PI * 2, HUMUS = [0.36, 0.27, 0.19], NEGRA = [0.075, 0.060, 0.055], VARA = [0.80, 0.52, 0.42], PUA = [1.25, 0.72, 0.50], MUSGO = [0.72, 0.80, 0.58];
// Las matas del claro, y por dónde salen las zarzas alrededor de quien tira: [giro, distancia, alto, vuelta]
export const MOLYS = [{ x: -28.9, z: -55.4 }, { x: -25.6, z: -61.2 }, { x: -30.8, z: -65.4 }];
export const enMoly = (x, z) => Math.min(...MOLYS.map((m) => Math.hypot(x - m.x, z - m.z)));
export const TERRONES = [[0.15, 0.155], [2.25, 0.150], [4.30, 0.160]];
const GUARDIA = [[1.05, 1.02, 1.00], [-1.10, 1.06, 0.95], [0.42, 1.15, 1.12], [-0.50, 1.12, 1.05], [1.75, 0.98, 0.90], [-1.80, 1.00, 0.92], [0.0, 1.30, 1.18]];

// Una vara de zarza que sale del suelo, sube y se vence hacia +x. Se parte por la mitad: el pie y la punta van aparte
const curva = (R) => new THREE.CatmullRomCurve3([[0, -0.12, 0], [-0.07, 0.30, 0.02], [0.03, 0.62, R.entre(-0.05, 0.05)], [0.25, 0.86, R.entre(-0.08, 0.08)], [0.56, 0.88, R.entre(-0.06, 0.06)], [0.86, 0.72, R.entre(-0.08, 0.08)], [1.03, 0.52, 0]].map((p) => new THREE.Vector3(...p)));
const CORTE = 0.50;
function vara(q, c, a, b, R, o) {
  const P = [], n = 9, r = (u) => mezcla(0.024, 0.0075, u); for (let i = 0; i <= n; i++) { const v = c.getPointAt(mezcla(a, b, i / n)); P.push([v.x - o.x, v.y - o.y, v.z - o.z]); } for (let i = 0; i < 3; i++) { const s = P.slice(i * 3, i * 3 + 4); q.cuerda('corteza', s, r(mezcla(a, b, (i + 0.5) / 3)), { tinte: VARA, tramos: 8, lados: 7 }); }
  const e = new THREE.Vector3(), f = new THREE.Vector3(); // púas curvas y hojas aserradas de tres en tres
  for (let u = Math.max(a, 0.12); u < b - 0.01; u += 0.030) { const v = c.getPointAt(u), t = c.getTangentAt(u), g = R() * TAU; e.set(Math.cos(g), 0.2, Math.sin(g)).cross(t).normalize(); f.copy(e).addScaledVector(t, -0.45).normalize(); const L = R.entre(0.032, 0.048), p = v.clone().sub(o); q.viga('corteza', [p.x, p.y, p.z], [p.x + f.x * L, p.y + f.y * L, p.z + f.z * L], 0.0072, { r2: 0.0005, tinte: PUA, lados: 5 }); }
  for (let u = Math.max(a, 0.20); u < b; u += 0.085) { const v = c.getPointAt(u).sub(o), g = R() * TAU, tin = [0.30, 0.42, 0.17].map((k) => k * R.entre(0.75, 1.15)); for (const d of [-0.75, 0, 0.75]) { const L = R.entre(0.075, 0.105) * (d ? 0.8 : 1), x = Math.cos(g + d), z = Math.sin(g + d); q.manto('tela', 5, 3, (h, w) => { const s = (w - 0.5) * 2, an = 0.40 * L * Math.sin(Math.min(1, h * 0.9 + 0.1) * Math.PI) ** 0.8 * (1 + 0.14 * Math.sin(h * 34)), l = L * h; return [v.x + x * l - z * s * an, v.y + 0.018 * Math.sin(h * 2.6) - 0.045 * h * h + 0.012 * s * s, v.z + z * l + x * s * an]; }, { tinte: tin }); } }
}

export function levantaRodal(pieza, altura) {
  const { x, z } = MOLYS[0], R = azar(411), g = pieza(x, altura(x, z), z, () => { }), dentro = (X, Y, Z, f, giro = 0) => pieza(X, Y, Z, f, giro, g);
  // el hoyo: tierra negra y húmeda, y las piedras entre las que baja la raíz
  dentro(0, 0, 0, (q) => {
    q.torno('tierra', 0, 0, 0, [[0.74, -0.10], [0.58, 0.030], [0.42, 0.070], [0.31, 0.062], [0.20, 0.030], [0.10, 0.020], [0, 0.018]], { lados: 20, tinte: HUMUS });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + R.entre(-0.18, 0.18), r = R.entre(0.40, 0.55); if (Math.sin(a) > 0.80) continue; roca(q, 'roca', Math.cos(a) * r, 0.02, Math.sin(a) * r, R.entre(0.10, 0.17), { ey: R.entre(0.6, 0.95), hunde: 0.2, grano: 0.9, sem: i * 3.7, tinte: MUSGO.map((c) => c * R.entre(0.8, 1.05)) }); }
    for (let i = 0; i < 26; i++) { const a = R() * TAU, r = R.entre(0.24, 0.66), s = R.entre(0.014, 0.034); roca(q, 'tierra', Math.cos(a) * r, 0.05, Math.sin(a) * r, s, { ey: 0.8, sem: i, tinte: HUMUS.map((c) => c * R.entre(0.7, 1.2)) }); }
  });
  // los tres terrones, y debajo de cada uno un brazo de la raíz
  const terrones = TERRONES.map(([a, r], i) => dentro(Math.cos(a) * r, 0.030, Math.sin(a) * r, (q) => { for (const [dx, dz, s] of [[0, 0, 0.115], [0.07, 0.05, 0.075], [-0.06, 0.06, 0.070], [0.01, -0.08, 0.072]]) roca(q, 'tierra', dx, 0.01, dz, s, { ey: 0.62, ex: 1.1, sem: i * 7 + s * 90, grano: 0.5, tinte: HUMUS.map((c) => c * R.entre(1.0, 1.3)) }); }));
  const raices = dentro(0, 0, 0, (q) => { for (const [a, r] of TERRONES) { const c = Math.cos(a), s = Math.sin(a), t = 0.35; for (const [f, k, w] of [[0, 1, 0.017], [t, 0.72, 0.009], [-t, 0.66, 0.008]]) { const C = Math.cos(a + f), S = Math.sin(a + f); q.cuerda('corteza', [[0, 0.050, 0], [c * r * 0.45, 0.066, s * r * 0.45], [C * r * 1.05 * k, 0.050, S * r * 1.05 * k], [C * r * 1.75 * k, 0.020, S * r * 1.75 * k], [C * r * 2.1 * k, -0.05, S * r * 2.1 * k]], w, { tinte: NEGRA, tramos: 18, lados: 9 }); } } q.torno('corteza', 0, 0, 0, [[0, -0.04], [0.026, -0.02], [0.032, 0.03], [0.028, 0.065], [0.016, 0.095], [0, 0.10]].reverse(), { lados: 12, tinte: NEGRA }); });
  // las zarzas: cada una en su pie, mirando hacia dentro
  const zarzas = GUARDIA.map(([a, d, e], i) => { const rr = azar(500 + i * 13), c = curva(rr), o = new THREE.Vector3(), m = c.getPointAt(CORTE), pie = dentro(Math.sin(a) * d, 0, -Math.cos(a) * d, (q) => vara(q, c, 0, CORTE, rr, o), -a - Math.PI / 2), punta = pieza(m.x, m.y, m.z, (q) => vara(q, c, CORTE, 1, rr, m), 0, pie); pie.rotation.order = 'YZX'; return { pie, punta, m, a, e, giro: pie.rotation.y }; });
  return { g, terrones, raices, zarzas, alla(i, giro) { const p = MOLYS[i % MOLYS.length]; g.position.set(p.x, altura(p.x, p.z), p.z); g.rotation.y = giro; return p; } };
}
