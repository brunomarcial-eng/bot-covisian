// La tierra de los cíclopes vista desde arriba: alturas, por dónde se anda y la forma de la cueva.
// x: este(+)/oeste(-) · z: mar(+)/monte(-). Playa en z≈50, quebrada en z≈25, aprisco en z≈8, boca de la cueva en z≈-20 y sala en z≈-46.
import { mezcla, suave } from '../nucleo/mates.js';

export const NIVEL = -2.35, ORILLA = 55.5, PISO = 8, SALA = { x: 0, z: -46, a: 19, b: 21.5, h: 13.5 }, ARCO = { a: 3.9, h: 8.2 };
const h2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return mezcla(mezcla(h2(i, j), h2(i + 1, j), a), mezcla(h2(i, j + 1), h2(i + 1, j + 1), a), b); };
export const monte = (x, z) => { let s = 0, a = 0.5, f = 1 / 58; for (let i = 0; i < 5; i++) { const v = 1 - Math.abs(vn(x * f + i * 7.3, z * f - i * 3.1) * 2 - 1); s += a * v * (i ? 1 : v); a *= 0.47; f *= 2.07; } return s; };
const cap = (ax, az, bx, bz, r) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1; return (x, z) => { let t = ((x - ax) * dx + (z - az) * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - ax - dx * t, z - az - dz * t) - r; }; };
const dis = (x0, z0, r) => cap(x0, z0, x0, z0, r), caja = (x0, x1, z0, z1) => (x, z) => { const a = Math.max(x0 - x, x - x1), b = Math.max(z0 - z, z - z1); return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };
const tira = (pts, r) => pts.slice(1).map((p, i) => cap(...pts[i], ...p, r));

export const SENDA = [[0, 47], [1, 38], [8, 28], [8, 19], [1, 10], [-1, 0], [0, -10], [0, -20]];
const RODEO = [[1, 10], [-14, 11], [-15, -1], [-6, -8]], LEVANTE = [[8, 19], [17, 8], [14, -4], [5, -9]]; // dos maneras de llegar sin cruzar el claro
// 0 en el borde de la sala, negativo dentro. La pared ondula un poco para que no parezca un huevo
const onda = (a) => 1 + 0.035 * Math.sin(a * 3 + 0.8) + 0.022 * Math.sin(a * 7 + 2.1);
export const enSala = (x, z) => { const u = (x - SALA.x) / SALA.a, v = (z - SALA.z) / SALA.b; return Math.hypot(u, v) / onda(Math.atan2(v, u)); }; // <1: dentro de la sala
export const radioSala = (a) => onda(a);
const sala = (x, z) => (enSala(x, z) - 1) * 18;
const FUERA = [caja(-30, 30, 31, 53.5), ...tira(SENDA.slice(1, 4), 5), dis(1, 9, 9.5), dis(-13, 8, 10), dis(15, 7, 8.5), caja(-18.5, 18.5, -14.5, 6)], CUEVA = [cap(0, -12, 0, -28, 3.25), sala];
const minimo = (l, x, z) => { let m = 1e9; for (let i = 0; i < l.length; i++) { const d = l[i](x, z); if (d < m) m = d; } return m; };
export const fuera = (x, z) => Math.min(minimo(FUERA, x, z), z < -8 ? minimo(CUEVA, x, z) : 1e9); // <0: se anda
const pisada = tira(SENDA, 0), pisE = [...tira(RODEO, 0), ...tira(LEVANTE, 0)];
export const aSenda = (x, z) => Math.min(minimo(pisada, x, z), minimo(pisE, x, z) + 0.8);
// 0 al aire libre, 1 al fondo de la cueva (junto a la boca, a medias)
export const interior = (x, y, z) => (z > -17 || y > PISO + 15 || (enSala(x, z) > 1.12 && !(Math.abs(x) < 4.9 && z > -30)) ? 0 : suave(-19, -31, z));

const ru = (x, z) => Math.sin(x * 0.13 + z * 0.07) * 0.5 + Math.sin(x * 0.051 - z * 0.11 + 2) * 0.6 + Math.sin(x * 0.31 + z * 0.23 + 1) * 0.2;
export const pieRisco = (x) => -20 + 15 * suave(17, 40, Math.abs(x)) + 0.8 * Math.sin(x * 0.21 + 1);
// El monte que cubre la cueva
export const cumbre = (x, z) => { const s = suave(-18, -120, z), ax = Math.abs(x + 6); return PISO + 19 + 4 * vn(x * 0.09, z * 0.09) - 9 * suave(20, 52, Math.abs(x)) + 74 * s * (0.35 + 0.65 * monte(x * 0.6 + 20, z * 0.6)) * suave(210, 20, ax) + 10 * monte(x, z); };
export function altura(x, z) {
  if (z < -13) { const f = minimo(CUEVA, x, z); if (f < 1.6 || (z < -17 && Math.abs(x) < 40)) return PISO + 0.05 * ru(x * 3, z * 3) * suave(0, -2, f); }
  let h = PISO - (PISO + 0.6) * suave(-1, 39, z) - 2.4 * suave(40, 62, z) - 6.5 * suave(60, 122, z);
  const f = fuera(x, z); h += ru(x, z) * 0.30 * suave(1.0, 4.2, aSenda(x, z)) * suave(40, 28, z) * suave(-14, -6, z);
  if (f > 0.1) h += suave(0.1, 6, f) * (1.6 + 3.2 * vn(x * 0.15, z * 0.15)) * suave(36, 27, z) + suave(4, 26, f) * 7 * suave(40, 18, z) * vn(x * 0.06 + 9, z * 0.06);
  const ax = Math.abs(x); if (ax > 27) h += suave(27, 62, ax) * suave(112, 48, z) * (3 + 17 * monte(x, z) + 16 * suave(70, 190, ax) * monte(x + 90, z));
  return h;
}
export const baseNav = (x, z) => [altura(x, z), 0.35, fuera(x, z) > -0.35, true];
export function limite(p, r) { for (let i = 0; i < 2; i++) { const d = fuera(p.x, p.z) + r; if (d <= 0) return; const e = 0.08, gx = fuera(p.x + e, p.z) - fuera(p.x - e, p.z), gz = fuera(p.x, p.z + e) - fuera(p.x, p.z - e), l = Math.hypot(gx, gz) || 1, q = Math.min(d, 0.6); p.x -= gx / l * q; p.z -= gz / l * q; } }

// El arco de la boca: norma homogénea, vale 1 justo en el borde
export const enArco = (x, y) => Math.pow(Math.pow(Math.abs(x) / ARCO.a, 2.6) + Math.pow(Math.max(0, y - PISO + 0.6) / (ARCO.h + 0.6), 2.6), 1 / 2.6);
