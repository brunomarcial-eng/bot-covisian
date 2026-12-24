// La isla del loto vista desde arriba: alturas, costa, barranco, laguna y por dónde se puede andar.
// x: este(+)/oeste(-) · z: mar(+)/monte(-). Playa en z≈50, barranco en z≈-36, laguna en z≈-63, recinto en z≈-104.
// El regreso va por la cornisa del este (x≈32), separada de la selva por una cresta de roca.
import { mezcla, suave } from '../nucleo/mates.js';

export const NIVEL = -2.35, ORILLA = 55.5, LAGUNA = { x: -9.5, z: -63, rx: 15.5, rz: 9, y: 2.12 }, ARROYO = -2.05, RECINTO = 4.4;
export const PUENTE = { x: 2, z0: -30.7, largo: 11.6 }, CASCADA = { x: 22.6 };
const h2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return mezcla(mezcla(h2(i, j), h2(i + 1, j), a), mezcla(h2(i, j + 1), h2(i + 1, j + 1), a), b); };
const monte = (x, z) => { let s = 0, a = 0.5, f = 1 / 58; for (let i = 0; i < 5; i++) { const v = 1 - Math.abs(vn(x * f + i * 7.3, z * f - i * 3.1) * 2 - 1); s += a * v * (i ? 1 : v); a *= 0.47; f *= 2.07; } return s; };
// Distancia con signo a una cápsula, a un disco y a un rectángulo
const cap = (ax, az, bx, bz, r) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1; return (x, z) => { let t = ((x - ax) * dx + (z - az) * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - ax - dx * t, z - az - dz * t) - r; }; };
const dis = (x0, z0, r) => cap(x0, z0, x0, z0, r), caja = (x0, x1, z0, z1) => (x, z) => { const a = Math.max(x0 - x, x - x1), b = Math.max(z0 - z, z - z1); return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };
const tira = (pts, r) => pts.slice(1).map((p, i) => cap(...pts[i], ...p, r));

export const costaE = (z) => 40.5 + 1.6 * Math.sin(z * 0.13) + 0.9 * Math.sin(z * 0.31 + 1), COSTA_GLSL = '(max(vP.z-55.5, vP.x-(40.5+1.6*sin(vP.z*.13)+.9*sin(vP.z*.31+1.))))';
export const ejeB = (x) => -35.6 + 1.5 * Math.sin(x * 0.11 + 0.6) + 0.45 * Math.sin(x * 0.37);
const enX = (x) => suave(-27, -24, x) * suave(24.6, 22.4, x), RA = { x0: -21, x1: -8 }, rampa = (x) => suave(RA.x0 - 1.6, RA.x0, x) * suave(RA.x1 + 1.2, RA.x1 - 0.4, x);

// Caminos de la isla. El eje de la senda sirve también para pintar el suelo pisado.
export const SENDA = [[0, 46], [1, 35], [7, 25], [5, 13], [-3, 4], [-5, -6], [1, -16], [2, -26], [2, -44], [-1, -52], [8, -56], [9, -67], [4, -77], [0, -90]], CORNISA = [[24, -101], [30, -94], [33, -80], [31.5, -62], [33.5, -46], [31, -30], [33, -12], [31.5, 4], [32, 16], [24, 32]];
const DESVIO = [[2, 10], [-6, 11], [-14, 8]], OESTE = [[-1, -51], [-24, -53], [-26, -67], [-16, -76], [4, -77]], LAZO = [[-14, 8], [-16, -6], [-5, -10]], ACAMPADA = [[-3, -4], [10, -4]];
export const CLAROS = { manantial: [-14, 8, 6.5], acampada: [11, -4, 5.6], aldea: [-1, -51, 8], chozas: [-25, -55, 6.5], arboleda: [-18, -75, 5.6], recodo: [32, -62, 4.6], mirador: [33, -12, 4.4] };
const ARRIBA = [
  caja(-33, 33, 29, 53.5), ...tira(SENDA.slice(1, 6), 5.6), cap(-5, -6, 1, -13, 4.6), cap(1, -13, 1.4, -19, 3.2), cap(2, -21, 2, -26, 5.5), ...tira(DESVIO, 3.8), ...tira(LAZO, 3.4), ...tira(ACAMPADA, 3.2), ...Object.values(CLAROS).map((c) => dis(...c)),
  cap(-9, -27.4, 13, -27.4, 4.7), cap(-6, -44, 13, -44, 3.6), cap(1, -44, -1, -52, 5.5), ...tira(SENDA.slice(9, 13), 5), cap(4, -77, 0, -90, 4.2), ...tira(OESTE, 4.4), dis(-4.5, -63, 8.8), dis(-14.5, -63, 8.8), caja(-16, 16, -121, -88),
  cap(15, -100, 24, -101, 2.4), ...tira(CORNISA, 3.3), cap(-19.4, -31.9, -8, -29.6, 1.3),
];
const minimo = (l, x, z) => { let m = 1e9; for (let i = 0; i < l.length; i++) { const d = l[i](x, z); if (d < m) m = d; } return m; };
export const fuera = (x, z) => minimo(ARRIBA, x, z); // <0: se anda
const pisada = tira(SENDA, 0), pisE = [...tira(DESVIO, 0), ...tira(OESTE, 0), ...tira(LAZO, 0), ...tira(ACAMPADA, 0), ...tira(CORNISA, 0)];
export const aSenda = (x, z) => Math.min(minimo(pisada, x, z), minimo(pisE, x, z) + 0.7);
export const enLaguna = (x, z) => ((x - LAGUNA.x) / LAGUNA.rx) ** 2 + ((z - LAGUNA.z) / LAGUNA.rz) ** 2 + 0.10 * Math.sin(x * 0.7 + z * 0.4) + 0.06 * Math.sin(z * 1.3 - x * 0.5); // <1: agua

const ru = (x, z) => Math.sin(x * 0.13 + z * 0.07) * 0.5 + Math.sin(x * 0.051 - z * 0.11 + 2) * 0.6 + Math.sin(x * 0.31 + z * 0.23 + 1) * 0.2;
const cornisaY = (z) => mezcla(mezcla(-1.2, 5.2, suave(33, -6, z)), mezcla(6.9, RECINTO, suave(-66, -95, z)), suave(-8, -50, z));
// La meseta sin barranco: es la altura a la que queda su borde
export function meseta(x, z) {
  let h = -2.62 * suave(17, 62, z) - 6.5 * suave(60, 122, z) + 3.0 * suave(19, -25, z) - 0.55 * suave(-42, -54, z); h = mezcla(h, RECINTO, suave(-78.5, -87.5, z));
  const f = fuera(x, z); h += ru(x, z) * 0.34 * suave(1.0, 4.2, aSenda(x, z)) * suave(40, 26, z) * suave(-86, -80, z); if (f > 0.2 && z < 34) h += suave(0.2, 7, f) * (0.7 + 1.5 * vn(x * 0.17, z * 0.17)) * suave(34, 24, z);
  { const q = enLaguna(x, z); if (q < 1.7) h = mezcla(h, 2.42, suave(1.7, 1.15, q)) - 0.95 * suave(1.12, 0.45, q); }
  const e = suave(23.5, 27.5, x); if (e > 0 && z < 40) h = mezcla(h, cornisaY(z) + 0.12 * ru(x * 2, z * 2), e * suave(40, 27, z));
  h += (5.4 + 2.6 * vn(3, z * 0.13)) * suave(21.2, 24.2, x) * suave(28.6, 26.0, x) * suave(19, 12, z) * suave(-96.5, -90.5, z);
  return h;
}
export function altura(x, z) {
  let h = meseta(x, z);
  if (z < -28 && z > -45 && x > -29 && x < 26) { const s = z - ejeB(x), m = enX(x), fondo = ARROYO - 0.10 - 0.38 * suave(1.5, 0.6, Math.abs(s + 0.3 * Math.sin(x * 0.5))) + 0.16 * vn(x * 0.9, z * 0.9); // cauce
    if (s < 2.35 || rampa(x) < 0.01) h = mezcla(h, fondo, suave(4.05, 2.85, Math.abs(s)) * m); else { const r = rampa(x), t = Math.min(1, Math.max(0, (x - RA.x0) / (RA.x1 - RA.x0))), y = mezcla(fondo, h, t); h = mezcla(mezcla(h, fondo, suave(4.05, 2.85, s) * m), mezcla(y, h, suave(5.1, 6.3, s)), r * m); } }
  // poniente: cerros; mediodía: el monte; levante: el mar
  if (x < -37) h += suave(-37, -66, x) * suave(112, 52, z) * (3 + 15 * monte(x, z) + 14 * suave(-74, -190, x) * monte(x + 90, z));
  if (z < -121) h = mezcla(h, 9 + 20 * monte(x, z) + 58 * suave(-140, -230, z) * monte(x * 0.62 + 40, z * 0.62), suave(-122, -139, z) * suave(60, 34, x)); if (z < -84 && Math.abs(x) > 17 && x < 30) h += suave(17, 23, Math.abs(x)) * suave(30, 23, x) * suave(-86, -92, z) * (x > 0 ? suave(-97, -92, z) + suave(-105, -110, z) : 1) * 3.4 * vn(x * 0.2, z * 0.2);
  { const e = x - costaE(z); if (e > -8) h = mezcla(mezcla(h, -9.5, suave(0.1, 2.4, e)), mezcla(h, -8, suave(-7, 20, e)), suave(27, 38, z)); }
  return h;
}
const enBarranco = (x, z) => x > -26.5 && x < 24 && Math.abs(z - ejeB(x)) < (rampa(x) > 0.5 && z > ejeB(x) ? 6.4 : 4.7);
export const fondoDe = (p) => enBarranco(p.x, p.z) && p.y < meseta(p.x, p.z) - 0.75;
// La ribera de la laguna se puede pisar entera: del agua se sale por cualquier lado
const ribera = (x, z) => (z < -51 && z > -75.5 && x < 8.5 ? (Math.sqrt(Math.max(0, enLaguna(x, z))) - 1.14) * 9 : 9);
const cerrado = (x, z) => Math.min(fuera(x, z), ribera(x, z));
// Suelo para la rejilla de caminos: [altura, escalón, vedado]
export const baseNav = (x, z) => {
  const y = altura(x, z), f = cerrado(x, z); let no = f > -0.35; if (enBarranco(x, z)) { const s = z - ejeB(x), r = rampa(x) > 0.6 && s > 2.3 && s < 5.1; no = !(Math.abs(s) < 2.4 && x > -22.5 && x < 21) && !r; if (r && x > RA.x1 - 0.8) no = false; }
  return [y, 0.35, no];
};
// Por dónde no se pasa: la maleza cerrada, el filo de la cornisa y, abajo, las paredes del barranco
export function limite(p, r) {
  if (fondoDe(p)) { const e = ejeB(p.x), s = p.z - e, ra = rampa(p.x); if (ra > 0.5 && s > 1.9 && p.y > ARROYO + 0.1) { if (s > 5.25) p.z = Math.max(e + 5.25, p.z - 0.12); return; } const t = ra > 0.5 ? 5.1 : 2.75; if (s > t) p.z = Math.max(e + t, p.z - 0.12); if (s < -2.75) p.z = Math.min(e - 2.75, p.z + 0.12); if (p.x < -22.8) p.x = -22.8; if (p.x > 21.2) p.x = 21.2; return; }
  if (enBarranco(p.x, p.z) && p.x > -10 && p.x < 14) return; // por el borde se puede caer
  for (let i = 0; i < 2; i++) { const d = cerrado(p.x, p.z) + r; if (d <= 0) return; const e = 0.08, gx = cerrado(p.x + e, p.z) - cerrado(p.x - e, p.z), gz = cerrado(p.x, p.z + e) - cerrado(p.x, p.z - e), l = Math.hypot(gx, gz) || 1, q = Math.min(d, 0.6); p.x -= gx / l * q; p.z -= gz / l * q; }
}
