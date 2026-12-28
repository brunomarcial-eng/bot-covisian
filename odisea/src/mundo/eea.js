// La isla de Eea vista desde arriba: alturas, por dónde se anda y los lugares del canto séptimo.
// x: este(+)/oeste(-) · z: mar(+)/monte(-). Playa en z≈48, el otero al levante, el regato en z≈-25 y la casa de Circe en z≈-108.
import { mezcla, suave } from '../nucleo/mates.js';
import { vn } from './antro.js';

export const NIVEL = -2.35, ORILLA = 55.5, REGATO = 1.62, CASA = 6.8, ALTO = 13.2;
const cap = (ax, az, bx, bz, r) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1; return (x, z) => { let t = ((x - ax) * dx + (z - az) * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - ax - dx * t, z - az - dz * t) - r; }; };
const dis = (x0, z0, r) => cap(x0, z0, x0, z0, r), caja = (x0, x1, z0, z1) => (x, z) => { const a = Math.max(x0 - x, x - x1), b = Math.max(z0 - z, z - z1); return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };
const tira = (pts, r) => pts.slice(1).map((p, i) => cap(pts[i][0], pts[i][1], p[0], p[1], r)), minimo = (l, x, z) => { let m = 1e9; for (let i = 0; i < l.length; i++) { const d = l[i](x, z); if (d < m) m = d; } return m; };

// La senda va del agua a la casa; el ramal del levante sube al otero y vuelve a caer en el regato; el de poniente es por donde se vuelve con el ciervo
export const SENDA = [[0, 44], [2, 33], [-9, 22], [-18, 10], [-12, -3], [3, -9], [16, -18], [14, -33], [0, -41], [-14, -50], [-12, -64], [0, -74], [0, -88]];
export const SUBE = [[2, 35, 0], [14, 33, 0.8], [25, 27, 4.8], [34, 17, 9.4], [36, 5, ALTO], [30, -5, 10.6], [22, -11, 6.0], [16, -18, 2.6]];
export const RIBERA = [[14, -26], [4, -28], [-8, -27], [-21, -26]], VUELTA = [[-21, -26], [-25, -10], [-18, 10]], ARROYOS = { x: -29, z: -59, r: 7.4 }, ABREVADERO = { x: -21, z: -26, r: 6.4 }, OTERO = { x: 36, z: 4, r: 5.2 };
export const SALA7 = { x0: -10, x1: 10, z0: -120, z1: -102 }, PATIO7 = { x0: -16, x1: 16, z0: -101, z1: -84 }, CORRAL = { x0: -45, x1: -19, z0: -118, z1: -91 }, PORTAL = { x: 0, z: -102, w: 1.7 }, CANCELA = { x: -17.6, z: -97 };
export const CLAROS = [[-12, -3, 8], [16, -18, 7.2], [0, -41, 8.6], [-13, -57, 7.6], [2, 33, 7]];
// La gruta de la osa, al levante de la playa: el pasillo, la sala con dos pilares y la guarida
export const OSERA = { x: 45, z: 41.4, rx: 8.6, rz: 7.2, cub: { x: 55, z: 37.4, r: 3.5 }, paso: [[29.4, 43.0], [34, 42.4], [39, 41.8]], pilares: [[42.4, 38.0, 0.72], [47.4, 44.2, 0.78]], grieta: [46.2, 40.2] };
const oval = (cx, cz, rx, rz) => (x, z) => (Math.hypot((x - cx) / rx, (z - cz) / rz) - 1) * Math.min(rx, rz), GRU = [oval(OSERA.x, OSERA.z, OSERA.rx, OSERA.rz), dis(OSERA.cub.x, OSERA.cub.z, OSERA.cub.r), ...tira(OSERA.paso, 2.2), cap(49, 39.8, 55, 37.4, 2.3)];
export const enGruta = (x, z) => (x < 26 || z < 28 || z > 56 ? 99 : minimo(GRU, x, z)); // <0: dentro de la peña
const FUERA = [oval(OSERA.x, OSERA.z, OSERA.rx - 1.15, OSERA.rz - 1.15), dis(OSERA.cub.x, OSERA.cub.z, 2.3), cap(49, 39.8, 55, 37.4, 1.5), ...tira([[27, 43.2], ...OSERA.paso], 1.45), caja(-30, 30, 33, 53.5), ...tira(SENDA.slice(1), 5.6), ...tira(SUBE, 4.2), ...tira(RIBERA, 4.4), ...tira(VUELTA, 4.8), dis(OTERO.x, OTERO.z, OTERO.r), dis(ABREVADERO.x, ABREVADERO.z, ABREVADERO.r), dis(ARROYOS.x, ARROYOS.z, ARROYOS.r), cap(-14, -52, -29, -59, 3.6), ...CLAROS.map((c) => dis(...c)),
  caja(PATIO7.x0, PATIO7.x1, PATIO7.z0, PATIO7.z1), caja(CORRAL.x0, CORRAL.x1, CORRAL.z0, CORRAL.z1), cap(-15, -97, -21, -97, 1.7)], DENTRO = [caja(SALA7.x0 + 0.1, SALA7.x1 - 0.1, SALA7.z0 + 0.1, SALA7.z1 - 0.1), caja(-PORTAL.w, PORTAL.w, -104, -99)];
export const fuera = (x, z) => Math.min(minimo(FUERA, x, z), z < -98 ? minimo(DENTRO, x, z) : 1e9); // <0: se anda
const pisada = tira(SENDA, 0), pisE = [...tira(SUBE, 0), ...tira(VUELTA, 0), cap(-14, -52, -29, -59, 0), cap(0, -92, -30, -97, 0)];
export const aSenda = (x, z) => Math.min(minimo(pisada, x, z), minimo(pisE, x, z) + 0.8);
export const enObra = (x, z) => x > SALA7.x0 - 1.2 && x < SALA7.x1 + 1.2 && z > SALA7.z0 - 1.2 && z < SALA7.z1 + 0.6; // bajo techo
// El regato cruza la isla de poniente a levante, siempre al mismo nivel, y se ensancha en el abrevadero y en el claro de los arroyos
export const ejeA = (x) => -25.6 + 1.7 * Math.sin(x * 0.10 + 0.4) + 0.5 * Math.sin(x * 0.31), anchoA = (x) => 1.55 + 0.35 * Math.sin(x * 0.4 + 1) + 1.5 * suave(6, 1.5, Math.abs(x + 21));
export const enRegato = (x, z) => Math.abs(z - ejeA(x)) - anchoA(x);
export const POZA = { x: -33.4, z: -62.2, rx: 3.1, rz: 2.5, y: 4.72 }, enPoza = (x, z) => ((x - POZA.x) / POZA.rx) ** 2 + ((z - POZA.z) / POZA.rz) ** 2 + 0.10 * Math.sin(x * 1.7 + z * 1.4); // <1: agua

const ru = (x, z) => Math.sin(x * 0.13 + z * 0.07) * 0.5 + Math.sin(x * 0.051 - z * 0.11 + 2) * 0.6 + Math.sin(x * 0.31 + z * 0.23 + 1) * 0.2;
const cuesta = (x, z) => { let m = 1e9, h = 0; for (let i = 1; i < SUBE.length; i++) { const [ax, az, ah] = SUBE[i - 1], [bx, bz, bh] = SUBE[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < m) { m = d; h = ah + (bh - ah) * t; } } return [m, h]; };
// Metros hasta la costa (positivo: mar): la isla entera es baja y el ponto la rodea
export const costa = (x, z) => Math.max(z - ORILLA, Math.abs(x + 2) - (74 + 6 * Math.sin(z * 0.045) + 3 * Math.sin(z * 0.13)), -z - 168), COSTA_GLSL = 'max(max(vP.z-55.5,abs(vP.x+2.)-(74.+6.*sin(vP.z*.045)+3.*sin(vP.z*.13))),-vP.z-168.)';
export function altura(x, z) {
  let h = -2.62 * suave(17, 62, z) - 6.5 * suave(60, 122, z) + 2.6 * suave(20, -12, z) + 4.2 * suave(-34, -78, z); const f = fuera(x, z), s = aSenda(x, z);
  const ob = suave(9, 1, Math.max(Math.abs(x + 14) - 32, Math.abs(z + 102) - 19)); // el llano de la casa y el corral
  h += ru(x, z) * 0.36 * suave(1.0, 4.2, s) * suave(40, 26, z) * (1 - ob); if (f > 0.2 && z < 36) h += suave(0.2, 7, f) * (0.7 + 1.7 * vn(x * 0.17, z * 0.17)) * suave(36, 24, z) * (1 - ob * 0.6);
  if (z < -122) h += suave(-122, -144, z) * (6 + 9 * vn(x * 0.045 + 4, z * 0.05)); if (x < -34) h += suave(-34, -58, x) * 5 * vn(x * 0.05 + 2, z * 0.05) * suave(40, 14, z);
  { const [d, y] = cuesta(x, z); if (d < 17) { const k = suave(17, 4.4, d); h = mezcla(h, y + 0.14 * ru(x * 2, z * 2), k * suave(0.2, 3.2, y)); } }
  h = mezcla(h, CASA, ob);
  if (x > -48 && x < 40) { const d = Math.abs(z - ejeA(x)), a = anchoA(x), m = suave(40, 34, x) * suave(-48, -42, x); if (d < a + 4) h = mezcla(h, REGATO - 0.12 - 0.34 * suave(a, a - 1.3, d), suave(a + 3.4, a - 0.1, d) * m); }
  { const q = enPoza(x, z); if (q < 3.2) h = mezcla(h, POZA.y - 0.10 - 0.42 * suave(1.0, 0.3, q), suave(3.2, 1.05, q)); }
  { const e = costa(x, z); if (z < 40 && e > -26) h = mezcla(h, -8, suave(-26, 14, e) * suave(40, 26, z)); }
  { const d = enGruta(x, z); if (d < 2.6) h = mezcla(h, mezcla(-1.55, -1.15, suave(32, 54, x)) + 0.05 * Math.sin(x * 1.3) * Math.sin(z * 1.7), suave(2.6, 0.2, d)); }
  return h;
}
export const baseNav = (x, z) => [altura(x, z), 0.35, fuera(x, z) > -0.35];
export const cerco = { f: null }; // un límite más estrecho mientras dura una pelea (p => distancia fuera)
export function limite(p, r) { const F = cerco.f ? (x, z) => Math.max(fuera(x, z), cerco.f(x, z)) : fuera; for (let i = 0; i < 2; i++) { const d = F(p.x, p.z) + r; if (d <= 0) return; const e = 0.08, gx = F(p.x + e, p.z) - F(p.x - e, p.z), gz = F(p.x, p.z + e) - F(p.x, p.z - e), l = Math.hypot(gx, gz) || 1, q = Math.min(d, 0.6); p.x -= gx / l * q; p.z -= gz / l * q; } }
