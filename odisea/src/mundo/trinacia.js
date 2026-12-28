// La isla del Sol vista desde arriba: alturas, por dónde se anda y los lugares del canto noveno en tierra.
// x: este(+)/oeste(-) · z: mar(+)/tierra adentro(-). La playa y la gruta de la nave al sur, el prado de las vacas en medio, su cercado al norte y el monte a poniente.
// En alta mar (x cerca de XM) mandan las medidas de la nave, que son las del canto sexto.
import { mezcla, suave } from '../nucleo/mates.js';
import { vn, monte } from './antro.js';
import { XM, alturaM, fueraM, baseM } from './telepilo.js';

export const NIVEL = 0, LLANO = 6.2, CIMA = 17.0;
const cap = (ax, az, bx, bz, r) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1; return (x, z) => { let t = ((x - ax) * dx + (z - az) * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - ax - dx * t, z - az - dz * t) - r; }; };
const dis = (x0, z0, r) => cap(x0, z0, x0, z0, r), caja = (x0, x1, z0, z1) => (x, z) => { const a = Math.max(x0 - x, x - x1), b = Math.max(z0 - z, z - z1); return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };
const tira = (pts, r) => pts.slice(1).map((p, i) => cap(pts[i][0], pts[i][1], p[0], p[1], r)), minimo = (l, x, z) => { let m = 1e9; for (let i = 0; i < l.length; i++) { const d = l[i](x, z); if (d < m) m = d; } return m; };
const senda = (pts) => { const s = [0, 0]; return (x, z) => { let m = 1e9, h = 0; for (let i = 1; i < pts.length; i++) { const [ax, az, ah] = pts[i - 1], [bx, bz, bh] = pts[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < m) { m = d; h = ah + (bh - ah) * t; } } s[0] = m; s[1] = h; return s; }; };

// Del campamento al prado, del prado al cercado, y la subida al monte donde Odiseo se lava las manos y reza
export const SUBE = [[-2, 34, 1.7], [3, 26, 2.6], [8, 16, 3.9], [5, 4, 5.1], [0, -8, 5.9], [0, -18, LLANO]];
export const MONTE = [[-22, -34, LLANO], [-31, -40, 8.2], [-37, -50, 11.4], [-36, -60, 14.4], [-30, -67, CIMA]];
export const MUELA = [[10, 37, 1.4], [18, 42, 1.8], [27, 46.5, 1.6], [35, 51, 1.4]]; // la lengua de roca desde la que se pesca
export const FUEGO9 = { x: -5, z: 33.5 }, GRUTA = { x: -25, z: 31, r: 6.2 }, PRADO = { x: 0, z: -33, rx: 27, rz: 17 }, CERCA = { x: 4, z: -67, r: 10.5, boca: -56.8 }, ALTAR = { x: -29.5, z: -68, r: 4.6 }, AMARRE9 = { x: -14, z: 50.2 };
const sube = senda(SUBE), alMonte = senda(MONTE), muela = senda(MUELA), prado = (x, z) => (Math.hypot((x - PRADO.x) / PRADO.rx, (z - PRADO.z) / PRADO.rz) - 1) * PRADO.rz;
const cercado = (x, z) => Math.hypot(x - CERCA.x, z - CERCA.z) - CERCA.r;
export const orilla = (x) => 46.5 + 1.8 * Math.sin(x * 0.085 + 0.6) + 1.1 * Math.sin(x * 0.23) - 4.5 * suave(26, 40, Math.abs(x + 2));
export const costa = (x, z) => z - orilla(x), COSTA_GLSL = 'vP.z-(46.5+1.8*sin(vP.x*.085+.6)+1.1*sin(vP.x*.23)-4.5*smoothstep(26.,40.,abs(vP.x+2.)))';
const FUERA = [caja(-24, 12, 27, 43.5), dis(GRUTA.x, GRUTA.z, GRUTA.r), ...tira(SUBE, 4.6), ...tira(MONTE, 2.5), ...tira(MUELA, 2.6), dis(35, 51, 3.4), prado, ...tira([[1, -46], [3, -52], [4, -60]], 4.4), dis(CERCA.x, CERCA.z, CERCA.r - 0.7), dis(ALTAR.x, ALTAR.z, ALTAR.r), dis(8, 15, 7), dis(1, -5, 6)];
export const fuera = (x, z) => minimo(FUERA, x, z); // <0: se anda
const pisada = [...tira(SUBE, 0), ...tira(MONTE, 0), ...tira([[0, -18], [2, -44], [4, -60]], 0), ...tira([[-2, 34], [10, 37], [35, 51]], 0)]; export const aSenda = (x, z) => minimo(pisada, x, z);
const ru = (x, z) => Math.sin(x * 0.13 + z * 0.07) * 0.5 + Math.sin(x * 0.051 - z * 0.11 + 2) * 0.6 + Math.sin(x * 0.31 + z * 0.23 + 1) * 0.2;
export function alturaT(x, z) {
  const c = costa(x, z), f = fuera(x, z), s = aSenda(x, z), [dS, hS] = sube(x, z), [dM, hM] = alMonte(x, z), [dR, hR] = muela(x, z), cr = cercado(x, z);
  let h = -5.5 * suave(-1.0, 26, c) + 1.55 * suave(1.2, -7, c) + 1.1 * suave(33, 22, z); h = mezcla(h, 2.4 + (LLANO - 2.4) * suave(20, -16, z), suave(30, 14, z)); // la playa y la cuesta
  h += 0.30 * ru(x, z) * suave(1.0, 5, s) * suave(40, 24, z);
  const alto = f > 0.4 ? suave(0.4, 12, f) * suave(-1, -9, c) * (1.2 + 8.5 * monte(x * 0.9 + 60, z * 0.9 + 12)) + suave(8, 46, f) * suave(-6, -26, c) * 18 * monte(x * 0.6 + 20, z * 0.6) : 0; h += alto;
  h = mezcla(hS + 0.05 * ru(x * 3, z * 3), h, suave(3.2, 6.5, dS)); h = mezcla(LLANO + 0.22 * ru(x * 0.8, z * 0.8), h, suave(-1.5, 5, prado(x, z)) * suave(3.4, 6.5, Math.max(Math.abs(x - 2.5) - 1, z + 40, -62 - z)));
  h = mezcla(LLANO + 0.10, h, suave(-0.5, 3.5, cr)); h = mezcla(hM + 0.06 * ru(x * 3, z * 3), h, suave(1.7, 4.6, dM)); const al = Math.hypot(x - ALTAR.x, z - ALTAR.z); h = mezcla(CIMA, h, suave(ALTAR.r - 0.4, ALTAR.r + 3, al));
  if (dR < 7) { const k = suave(4.4, 2.3, dR); h = mezcla(Math.min(h, dR > 2.6 ? h : hR), hR + 0.10 * ru(x * 4, z * 4), k); }
  { const d = Math.hypot(x - GRUTA.x, z - GRUTA.z); h = mezcla(1.45, h, suave(GRUTA.r - 0.6, GRUTA.r + 2.2, d) ); }
  return h;
}
export const baseT = (x, z) => [alturaT(x, z), 0.35, fuera(x, z) > -0.35];
export const enMar = (x) => x < -750;
export const altura = (x, z) => (enMar(x) ? alturaM(x - XM, z) : alturaT(x, z)), bases9 = (x, z) => (enMar(x) ? baseM(x - XM, z) : baseT(x, z));
// cerco.f > 0: lo que en ese momento está vedado. cerco.pasillo estrecha la cubierta cuando los hombres van sentados al remo
export const cerco = { f: null, pasillo: 0 };
const deriva = (f, p, r, tope = 0.6) => { for (let i = 0; i < 2; i++) { const d = f(p.x, p.z) + r; if (d <= 0) return; const e = 0.08, gx = f(p.x + e, p.z) - f(p.x - e, p.z), gz = f(p.x, p.z + e) - f(p.x, p.z - e), l = Math.hypot(gx, gz) || 1, q = Math.min(d, tope); p.x -= gx / l * q; p.z -= gz / l * q; } };
export function limite(p, r) { if (enMar(p.x)) deriva((x, z) => fueraM(x - XM, z, cerco.pasillo), p, r * 0.4); else deriva(cerco.f ? (x, z) => Math.max(fuera(x, z), cerco.f(x, z)) : fuera, p, r); }
export { XM, vn };
