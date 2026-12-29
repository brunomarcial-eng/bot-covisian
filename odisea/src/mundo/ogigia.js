// Ogigia, la isla de Calipso, vista desde arriba: alturas, por dónde se anda y los lugares del canto décimo en tierra.
// x: este(+)/oeste(-) · z: mar(+)/tierra adentro(-). La cueva al norte con sus cuatro fuentes, el bosque en medio, el cañaveral y la cala al sur;
// a levante, el soto de los árboles altos; a poniente, la punta de rocas donde Odiseo se sienta a llorar.
// En alta mar (x cerca de XM) mandan las medidas de la balsa.
import { mezcla, suave } from '../nucleo/mates.js';
import { vn, monte } from './antro.js';
import { XM } from './telepilo.js';
import { PISO_A } from './almadia.js';

export const NIVEL = 0, SUELO = 8.4; // SUELO: el de la cueva
const cap = (ax, az, bx, bz, r) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1; return (x, z) => { let t = ((x - ax) * dx + (z - az) * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - ax - dx * t, z - az - dz * t) - r; }; };
const dis = (x0, z0, r) => cap(x0, z0, x0, z0, r), caja = (x0, x1, z0, z1) => (x, z) => { const a = Math.max(x0 - x, x - x1), b = Math.max(z0 - z, z - z1); return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };
const tira = (pts, r) => pts.slice(1).map((p, i) => cap(pts[i][0], pts[i][1], p[0], p[1], r)), minimo = (l, x, z) => { let m = 1e9; for (let i = 0; i < l.length; i++) { const d = l[i](x, z); if (d < m) m = d; } return m; };
const senda = (pts) => { const s = [0, 0]; return (x, z) => { let m = 1e9, h = 0; for (let i = 1; i < pts.length; i++) { const [ax, az, ah] = pts[i - 1], [bx, bz, bh] = pts[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < m) { m = d; h = ah + (bh - ah) * t; } } s[0] = m; s[1] = h; return s; }; };

// De la cueva al mar
export const BAJA = [[0, -50, SUELO], [0, -42, 8.2], [-5, -34, 7.5], [-9, -25, 6.7], [-3, -16, 5.9], [6, -9, 5.1], [7, 0, 4.2], [1, 8, 3.2], [-1, 18, 2.3], [0, 28, 1.75]];
export const PUNTA = [[-16, 37, 1.5], [-23, 41, 2.2], [-29, 45, 2.7], [-34, 49.5, 2.9]]; // las rocas del llanto
export const ANTRO = { x: 0, z: -65, rx: 8.0, rz: 6.6, boca: -52.4 }, LECHO = { x: -8.4, z: -68.2, r: 3.3 }, TELAR10 = { x: 8.0, z: -66.0, r: 3.1 }, HOGAR10 = { x: 0, z: -65.4 };
export const FUENTES = [[-9.4, -47.6], [-5.6, -45.2], [5.8, -45.0], [9.6, -47.2]].map(([x, z], i) => ({ x, z, r: 1.35, i })); // las cuatro, «unas junto a otras y corriendo cada una hacia un lado»
export const SOTO = { x: 24, z: 7, r: 9.5 }, ASTILLERO = { x: 0, z: 35.5 }, CANAS = { x: 1.5, z: 9, r: 10.5 };
// Los tres árboles que se talan: dónde están y hacia dónde conviene que caigan
export const TALA10 = [{ x: 20.5, z: 3.5, h: 9.5, tipo: 'chopo' }, { x: 27.5, z: 9.5, h: 9.0, tipo: 'aliso' }, { x: 17.5, z: 14.5, h: 13.0, tipo: 'abeto' }];
// Troncos secos donde se posan los búhos de la ninfa (hacia dónde tiran la rama), cedros huecos con su guardián dentro y matas donde agazaparse
export const PERCHAS = [[-10.2, -41.5, 1.3], [9.6, -38.0, -1.5], [-15.6, -27.5, 1.5], [0.6, -24.0, -0.6], [12.4, -15.5, -1.6], [-4.8, -8.8, 1.2], [13.0, 1.0, -1.7], [-7.6, 8.2, 1.4], [10.2, 14.6, -1.9]];
export const CEDROS = [[-14.2, -35.0, 1.0], [1.4, -31.4, -1.1], [-8.2, -15.6, 0.9], [13.4, -8.0, -1.3], [-3.6, 2.6, 1.4], [10.8, 6.6, -1.6]];
export const MATAS10 = [[-6.2, -39.6, 1.8], [5.4, -40.2, 1.7], [-2.2, -36.6, 1.7], [-12.2, -30.2, 2.0], [-6.6, -21.4, 1.9], [-2.4, -28.0, 1.7], [2.6, -18.6, 1.9], [8.8, -12.0, 1.8], [-0.4, -11.4, 1.7], [3.6, -4.0, 1.9], [9.8, -2.2, 1.7], [-3.6, 7.4, 2.1], [4.8, 5.6, 2.3], [-0.6, 12.8, 2.1], [6.6, 12.4, 2.1], [-6.0, 14.6, 1.9]];
const baja = senda(BAJA), punta = senda(PUNTA);
export const orilla = (x) => 45.5 + 1.6 * Math.sin(x * 0.11 + 0.9) + 0.9 * Math.sin(x * 0.27 + 2) - 6.5 * suave(17, 32, Math.abs(x - 1));
export const costa = (x, z) => z - orilla(x), COSTA_GLSL = 'vP.z-(45.5+1.6*sin(vP.x*.11+.9)+.9*sin(vP.x*.27+2.)-6.5*smoothstep(17.,32.,abs(vP.x-1.)))';
const eli = (o) => (x, z) => (Math.hypot((x - o.x) / o.rx, (z - o.z) / o.rz) - 1) * Math.min(o.rx, o.rz), sala = eli({ ...ANTRO, rx: ANTRO.rx - 0.5, rz: ANTRO.rz - 0.5 }), paso = cap(0, -61, 0, -51, 2.25), lecho = dis(LECHO.x, LECHO.z, LECHO.r - 0.6), telar = dis(TELAR10.x, TELAR10.z, TELAR10.r - 0.6);
export const enAntro = (x, z) => Math.min(sala(x, z), paso(x, z), lecho(x, z), telar(x, z)); // <0: dentro de la cueva
export const enFuente = (x, z) => { let m = 1e9; for (const f of FUENTES) m = Math.min(m, Math.hypot(x - f.x, z - f.z) - f.r); return m; };
const FUERA = [enAntro, dis(0, -44, 12), ...tira(BAJA, 4.4), dis(-7.5, -28, 10.5), dis(4, -13, 10.5), dis(6, -1, 8.5), dis(CANAS.x, CANAS.z, CANAS.r), caja(-17, 17, 20, 42.5), ...tira(PUNTA, 2.2), dis(-34, 49.5, 2.8), dis(SOTO.x, SOTO.z, SOTO.r), ...tira([[8, 3], [18, 5]], 3.2), ...tira([[24, 14], [16, 22], [12, 28]], 3.6)];
const PENAL = [caja(-19, -3.4, -76, -52.6), caja(3.4, 19, -76, -52.6), caja(-19, 19, -78, -71)]; // la peña de la cueva no se anda por fuera
export const fuera = (x, z) => { const f = minimo(FUERA, x, z); return z < -50 ? Math.max(f, Math.min(enAntro(x, z), -minimo(PENAL, x, z))) : f; }; // <0: se anda
const pisada = [...tira(BAJA, 0), ...tira([[0, -66], [0, -50]], 0), ...tira([[6, -1], [18, 5], [24, 7]], 0), ...tira([[24, 14], [16, 22], [6, 32]], 0), ...tira(PUNTA, 0), ...tira([[-1, 30], [-16, 37]], 0)]; export const aSenda = (x, z) => minimo(pisada, x, z);
const ru = (x, z) => Math.sin(x * 0.13 + z * 0.07) * 0.5 + Math.sin(x * 0.051 - z * 0.11 + 2) * 0.6 + Math.sin(x * 0.31 + z * 0.23 + 1) * 0.2;
const cuesta = (z) => 1.75 + 6.65 * suave(30, -42, z + 0) ;
export function alturaO(x, z) {
  const c = costa(x, z), f = fuera(x, z), s = aSenda(x, z), [dB, hB] = baja(x, z), [dP, hP] = punta(x, z);
  let h = cuesta(z); h = mezcla(h, -5.5 * suave(-1, 24, c) + 1.55 * suave(1.2, -7, c), suave(-15, -5, c)); // la cala
  h += 0.34 * ru(x, z) * suave(1, 5, s) * suave(34, 20, z);
  if (f > 0.4) h += suave(0.4, 11, f) * suave(-1, -8, c) * (1.0 + 7.5 * monte(x * 0.9 + 33, z * 0.9 + 71)) + suave(8, 44, f) * suave(-6, -24, c) * 16 * monte(x * 0.6 + 9, z * 0.6 + 40);
  h = mezcla(hB + 0.05 * ru(x * 3, z * 3), h, suave(2.6, 7.5, dB));
  const a = enAntro(x, z), q = z < -44 ? suave(-0.4, 3.2, a) : 1; h = mezcla(SUELO, h, q);
  if (z < -36 && z > -56) for (const u of FUENTES) { const d = Math.hypot(x - u.x, z - u.z); if (d < 3.4) h = mezcla(h, mezcla(8.05, 8.42, suave(0.6, u.r, d)), suave(3.4, 1.9, d)); }
  { const d = Math.hypot(x - SOTO.x, z - SOTO.z); h = mezcla(3.9 + 0.10 * ru(x * 2, z * 2), h, suave(SOTO.r - 2.5, SOTO.r + 4, d)); }
  if (dP < 6.5) { const k = suave(4.0, 2.1, dP); h = mezcla(dP > 2.4 ? h : Math.min(h, hP), hP + 0.10 * ru(x * 4, z * 4), k); }
  return h;
}
export const baseO = (x, z) => [alturaO(x, z), 0.35, fuera(x, z) > -0.35];

// ------------------------------------------------------------ la balsa en alta mar (coordenadas propias, sin XM)
export const CUBIERTA = PISO_A, BORDA = { x: 1.18, z: 1.98 };
export const enMar = (x) => x < -750, balsa = { modo: 0 }; // modo 1: a caballo de un madero, sin sitio por donde andar
export const fueraB = (x, z) => (balsa.modo ? Math.max(Math.abs(x) - 0.16, Math.abs(z) - 0.16) : Math.max(Math.abs(x) - BORDA.x, Math.abs(z) - BORDA.z));
export const alturaB = (x, z) => (balsa.modo ? 0.1 : Math.abs(x) > 1.75 || Math.abs(z) > 2.6 ? -5 : CUBIERTA), baseB = (x, z) => [alturaB(x, z), 0.35, fueraB(x, z) > -0.08];

export const altura = (x, z) => (enMar(x) ? alturaB(x - XM, z) : alturaO(x, z)), bases10 = (x, z) => (enMar(x) ? baseB(x - XM, z) : baseO(x, z));
// cerco.f > 0: lo que en ese momento está vedado
export const cerco = { f: null };
const deriva = (f, p, r, tope = 0.6) => { for (let i = 0; i < 2; i++) { const d = f(p.x, p.z) + r; if (d <= 0) return; const e = 0.08, gx = f(p.x + e, p.z) - f(p.x - e, p.z), gz = f(p.x, p.z + e) - f(p.x, p.z - e), l = Math.hypot(gx, gz) || 1, q = Math.min(d, tope); p.x -= gx / l * q; p.z -= gz / l * q; } };
export function limite(p, r) { if (enMar(p.x)) deriva((x, z) => fueraB(x - XM, z), p, r * 0.25); else deriva(cerco.f ? (x, z) => Math.max(fuera(x, z), cerco.f(x, z)) : fuera, p, r); }
export { XM, vn };
