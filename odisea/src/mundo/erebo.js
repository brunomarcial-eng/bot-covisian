// El país de los muertos visto desde arriba: alturas, por dónde se anda y los lugares del canto octavo.
// x: este(+)/oeste(-) · z: mar(+)/tierra adentro(-). La orilla del Océano en z≈50, el bosque de Perséfone en medio, los dos ríos en z≈-47
// (a poniente el Cocito, helado; a levante el Piriflegetón, de fuego), el prado de asfódelos detrás y la cuesta de Sísifo cerrando el círculo por levante.
import { mezcla, suave } from '../nucleo/mates.js';
import { vn } from './antro.js';

export const NIVEL = -2.35, ORILLA = 55.5, RIO = 0.95, LLANO = 3.3, CIMA = 17.5;
const cap = (ax, az, bx, bz, r) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1; return (x, z) => { let t = ((x - ax) * dx + (z - az) * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - ax - dx * t, z - az - dz * t) - r; }; };
const dis = (x0, z0, r) => cap(x0, z0, x0, z0, r), caja = (x0, x1, z0, z1) => (x, z) => { const a = Math.max(x0 - x, x - x1), b = Math.max(z0 - z, z - z1); return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };
const tira = (pts, r) => pts.slice(1).map((p, i) => cap(pts[i][0], pts[i][1], p[0], p[1], r)), minimo = (l, x, z) => { let m = 1e9; for (let i = 0; i < l.length; i++) { const d = l[i](x, z); if (d < m) m = d; } return m; };

// De la nave al foso, del foso al prado por las pasaderas del Cocito, y la vuelta por lo alto de la cuesta
export const SENDA = [[0, 44], [-3, 33], [-12, 22], [-8, 8], [5, -3], [3, -16], [0, -28]], PASO = [[0, -28], [-11, -36], [-17, -43], [-17, -53], [-9, -66], [0, -78]];
export const CUESTA = [[6, -84, 4.3], [22, -84, 5.4], [33, -74, 8.6], [38, -60, 13.4], [38, -47, CIMA], [34, -34, 15.6], [28, -20, 8.4], [18, -8, 5.0], [5, -3, 3.4]];
export const FOSO = { x: 0, z: -30, r: 13 }, PENA = { x: 0.6, z: -55 }, PRADO = { x: -4, z: -84, rx: 27, rz: 19 }, VADO = { x: -17, z: -47.4 }, CLAROS = [[-11, 20, 7.5], [-7, 6, 7], [5, -4, 7.5]];
// La puerta del Hades, al pie de la bajada: una explanada con tres piedras hincadas, el perro encadenado delante y el portón al bosque
export const PATIO = { x: 22.5, z: -9, r: 10.2, y: 5.3 }, PORTON = { x: 12.3, z: -5.8, dx: -0.933, dz: 0.359 }, HITOS = [[21.4, -13.6], [23.6, -4.6], [27.6, -9.4]], ARGOLLA = [15.2, -9.6];
const patio = dis(PATIO.x, PATIO.z, PATIO.r), prado = (x, z) => (Math.hypot((x - PRADO.x) / PRADO.rx, (z - PRADO.z) / PRADO.rz) - 1) * PRADO.rz;
const FUERA = [caja(-30, 30, 33, 53.5), ...tira(SENDA.slice(1), 4.8), ...tira(PASO, 3.6), ...tira(CUESTA, 3.4), dis(CUESTA[4][0], CUESTA[4][1], 5.2), dis(FOSO.x, FOSO.z, FOSO.r), ...CLAROS.map((c) => dis(...c)), prado], FUERA1 = [...FUERA, patio];
const rios = (x, z) => (x < 30 && x > -46 && Math.abs(x - VADO.x) > 2.1 ? 0.35 - enRio(x, z) : -9); // al río no se entra, salvo por las pasaderas
export const fuera0 = (x, z) => Math.max(minimo(FUERA, x, z), rios(x, z)), fuera = (x, z) => Math.max(minimo(FUERA1, x, z), rios(x, z)); // <0: se anda. La 0, sin contar la explanada: la siembra del bosque sigue siendo la misma
const pisada = [...tira(SENDA, 0), ...tira(PASO, 0), ...tira(CUESTA, 0)]; export const aSenda = (x, z) => minimo(pisada, x, z);
// Los dos ríos corren hacia la peña y se hunden juntos en la grieta que hay a su pie
export const ejeR = (x) => -47 + 1.1 * Math.sin(x * 0.16 + 0.8) * suave(3, 12, Math.abs(x)), anchoR = (x) => 2.5 + 0.5 * Math.sin(x * 0.37 + 1) + 1.5 * suave(9, 1, Math.abs(x - PENA.x));
export const enRio = (x, z) => Math.abs(z - ejeR(x)) - anchoR(x); // <0: dentro
export const deFuego = (x) => suave(-1.2, 2.6, x);

const ru = (x, z) => Math.sin(x * 0.13 + z * 0.07) * 0.5 + Math.sin(x * 0.051 - z * 0.11 + 2) * 0.6 + Math.sin(x * 0.31 + z * 0.23 + 1) * 0.2;
export const enCuesta = (x, z) => { let m = 1e9, h = 0, k = 0; for (let i = 1; i < CUESTA.length; i++) { const [ax, az, ah] = CUESTA[i - 1], [bx, bz, bh] = CUESTA[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < m) { m = d; h = ah + (bh - ah) * t; k = i - 1 + t; } } return [m, h, k]; };
export const costa = (x, z) => z - ORILLA, COSTA_GLSL = 'vP.z-55.5';
export function altura(x, z) {
  const f = fuera(x, z), s = aSenda(x, z), [d, y] = enCuesta(x, z), c = suave(15, 4.2, d) * suave(3.3, 5.8, y);
  let h = -2.62 * suave(17, 62, z) - 6.5 * suave(60, 122, z) + LLANO * suave(24, -8, z) + 1.0 * suave(-56, -78, z);
  h += ru(x, z) * 0.34 * suave(1.0, 4.2, s) * suave(40, 26, z) * suave(-2, 4, Math.hypot(x - FOSO.x, z - FOSO.z) - 8);
  const sube = (f > 0.4 ? suave(0.4, 11, f) * mezcla(1.1, 9.5, suave(-26, -44, z)) * (0.35 + 1.1 * vn(x * 0.075 + 7, z * 0.075)) * suave(36, 22, z) : 0) + suave(32, 56, Math.abs(x + 2)) * 10 * vn(x * 0.05 + 2, z * 0.05) * suave(34, 4, z) + suave(-106, -130, z) * (10 + 12 * vn(x * 0.04, z * 0.05));
  h = mezcla(h + sube, y + 0.13 * ru(x * 2, z * 2), c);
  { const D = Math.hypot(x - PATIO.x, z - PATIO.z); if (D < PATIO.r + 4.5) h = mezcla(h, PATIO.y + 0.16 * ru(x * 2, z * 2), suave(PATIO.r + 4.5, PATIO.r - 2, D)); }
  if (x < 32 && x > -60) { const q = enRio(x, z), m = suave(32, 24, x) * suave(-60, -48, x); if (q < 9.5) h = mezcla(h, RIO + 0.30 * suave(0.2, 2.4, q) - 0.95 * suave(0.6, -1.1, q), suave(9.5, 1.2, q) * m); }
  return h;
}
export const baseNav = (x, z) => [altura(x, z), 0.35, fuera(x, z) > -0.35];
export const cerco = { f: null };
export function limite(p, r) { const F = cerco.f ? (x, z) => Math.max(fuera(x, z), cerco.f(x, z)) : fuera; for (let i = 0; i < 2; i++) { const d = F(p.x, p.z) + r; if (d <= 0) return; const e = 0.08, gx = F(p.x + e, p.z) - F(p.x - e, p.z), gz = F(p.x, p.z + e) - F(p.x, p.z - e), l = Math.hypot(gx, gz) || 1, q = Math.min(d, 0.6); p.x -= gx / l * q; p.z -= gz / l * q; } }
