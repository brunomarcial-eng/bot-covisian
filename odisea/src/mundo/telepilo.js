// El canto sexto visto desde arriba: por dónde se anda y a qué altura en sus tres sitios, que viven lejos unos de otros en el mismo mundo.
//  · El puerto de Telépilo, alrededor del origen: ensenada cerrada por un acantilado corrido, boca estrecha al sur (z+), prado al levante,
//    la fuente Artacia y la casa de Antífates al norte.
//  · La isla de Eolo, en x = XE: una terraza redonda a doce metros sobre el mar, con el palacio detrás y una bajada al muelle.
//  · Alta mar, en x = XM: la nave está quieta y lo que se mueve es el mar.
import { mezcla, suave } from '../nucleo/mates.js';
import { vn, monte } from './antro.js';

export const XE = 1500, XM = -1500, NIVEL = 0, TERRAZA = 12, MUELLE = 1.15, PLAZA = 16;
const cap = (ax, az, bx, bz, r) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1; return (x, z) => { let t = ((x - ax) * dx + (z - az) * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - ax - dx * t, z - az - dz * t) - r; }; };
const dis = (x0, z0, r) => cap(x0, z0, x0, z0, r), caja = (x0, x1, z0, z1) => (x, z) => { const a = Math.max(x0 - x, x - x1), b = Math.max(z0 - z, z - z1); return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };
const tira = (pts, r) => pts.slice(1).map((p, i) => cap(pts[i][0], pts[i][1], p[0], p[1], r)), minimo = (l, x, z) => { let m = 1e9; for (let i = 0; i < l.length; i++) { const d = l[i](x, z); if (d < m) m = d; } return m; };
// Un camino con alturas: [distancia al eje, altura del eje]
const _s = [0, 0], senda = (pts) => (x, z) => { let m = 1e9, h = 0; for (let i = 1; i < pts.length; i++) { const [ax, az, ah] = pts[i - 1], [bx, bz, bh] = pts[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < m) { m = d; h = ah + (bh - ah) * t; } } _s[0] = m; _s[1] = h; return _s; };
const deriva = (f, p, r, tope = 0.6) => { for (let i = 0; i < 2; i++) { const d = f(p.x, p.z) + r; if (d <= 0) return; const e = 0.08, gx = f(p.x + e, p.z) - f(p.x - e, p.z), gz = f(p.x, p.z + e) - f(p.x, p.z - e), l = Math.hypot(gx, gz) || 1, q = Math.min(d, tope); p.x -= gx / l * q; p.z -= gz / l * q; } };

// ------------------------------------------------------------ Telépilo
export const SALA6 = { x0: -9.5, x1: 9.5, z0: -78, z1: -50 }, FUENTE = { x: 27, z: -13 }, REPISA = { x: 13.2, z: 57.6, r: 4.9 }, OTERO = { x: 12.5, z: 37.5 }, AMARRE = { x: 5.6, z: 64.2 };
// La despensa, pegada al muro del fondo: dos vigas, cuatro postes y cuatro poleas. z de las vigas, x de postes y poleas
export const DESPENSA = { x0: -9.5, x1: 9.5, z0: -93, z1: -79.08 }, HUECO = { x: -3.6, w: 2.6, h: 4.9 }, PORTON = { z: -86.2, w: 3.4, h: 5.3 }, VIGAS = [-83.6, -88.8], POSTE_D = 7.0, POLEA = 2.5, ALTO_V = 6.75;
export const SUBIDA = [[13.2, 57.4, 0.95], [18.6, 57.2, 2.7], [24.4, 54.2, 5.5], [27.0, 48.6, 8.2], [23.2, 43.4, 11.2], [16.5, 39.8, 14.2]];
export const BORDE = [[12.5, 37.5], [6.4, 31], [4.6, 20], [4.4, 6], [4.6, -8], [4.0, -20], [2.5, -32]], CARROS = [[13.5, 38], [22, 29], [25, 14], [24, 0], [25.5, -12], [17, -27], [6, -37], [0.5, -47]];
const subida = senda(SUBIDA), bahia = (x, z) => { const u = (x + 20.5) / 19.5, v = (z - 3) / 25.5, a = Math.atan2(v, u), e = (Math.hypot(u, v) / (1 + 0.045 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 9)) - 1) * 21, c = boca(x, z); return e < c - 5 ? e : c < e - 5 ? c : (() => { const h = Math.max(0, 5 - Math.abs(e - c)) / 5; return Math.min(e, c) - h * h * 1.25; })(); }, boca = cap(-14.5, 22, -9.5, 62, 5.2);
const orilla = (x) => 50.5 + 2.2 * Math.sin(x * 0.075 + 1) + 1.4 * Math.sin(x * 0.21 + 0.4) + 7 * suave(40, 120, Math.abs(x));
// Metros tierra adentro (negativo: agua)
export const tierra = (x, z) => { const [d] = subida(x, z); return Math.max(Math.min(bahia(x, z), orilla(x) - z), 2.5 - d, REPISA.r + 0.6 - Math.hypot(x - REPISA.x, z - REPISA.z)); };
const llano = (x, z) => { const pl = suave(20, 8, Math.max(Math.abs(x - 2) - 6, Math.abs(z + 52) - 20)); return mezcla(14.4 + 1.6 * suave(20, -30, z) + 0.75 * (vn(x * 0.075, z * 0.075) - 0.5) * 2 + 0.35 * Math.sin(x * 0.23 + z * 0.11), PLAZA, pl); };
const FUERA = [dis(REPISA.x, REPISA.z, REPISA.r - 0.5), ...tira(SUBIDA, 1.5), dis(OTERO.x, OTERO.z, 6.6), ...tira(BORDE, 3.7), ...tira([[25, -14], [21.5, -20.5], [17, -27], [11, -32.6], [6, -37]], 3.6), caja(9, 34, -24, 33), caja(4, 14, 14, 34), dis(2, -37, 11.5), caja(-7, 14, -42, -30), caja(-2.3, 2.3, -52, -44), caja(SALA6.x0, SALA6.x1, SALA6.z0, SALA6.z1), caja(DESPENSA.x0, DESPENSA.x1, DESPENSA.z0, DESPENSA.z1), caja(HUECO.x - HUECO.w / 2, HUECO.x + HUECO.w / 2, -81, -76), caja(8, 14.5, PORTON.z - PORTON.w / 2, PORTON.z + PORTON.w / 2)], TRAS = caja(-12, 15, -95, -78);
export const fueraP = (x, z) => Math.max(minimo(FUERA, x, z), 0.9 - tierra(x, z));
const cam = tira(CARROS, 0), cam2 = tira(BORDE, 0); export const aCamino = (x, z) => Math.min(minimo(cam, x, z), minimo(cam2, x, z) + 0.9);
// El suelo sin cortarlo en el agua: lo usa quien dibuja el acantilado
export function relieveP(x, z, ag = tierra(x, z)) {
  const L = subida(x, z), dS = L[0], hS = L[1]; let h = llano(x, z); if (z < 60) { const ax = Math.max(0, Math.abs(x - 5) - 34), nz = Math.max(0, -84 - z), l = Math.hypot(ax, nz); h += suave(0, 34, l) * (2 + 15 * monte(x + 40, z)) + suave(30, 120, l) * 34 * monte(x * 0.7 + 90, z * 0.7); const f = fueraP(x, z); if (f > 0.3) h += suave(0.3, 6, f) * 1.5 * vn(x * 0.16 + 4, z * 0.16) * suave(1, 5, ag); }
  if (z > 36) { const dr = Math.hypot(x - REPISA.x, z - REPISA.z) - REPISA.r, k = suave(1.7, 3.6, dS), q = suave(0.2, 2.2, dr); h = mezcla(hS, h, k); h = mezcla(0.95 + 0.06 * Math.sin(x * 2 + z), h, dS < 1.8 ? 1 : q); }
  if (z < -72) { const q = TRAS(x, z); if (q < 6) h = mezcla(PLAZA - 0.02, h, suave(0.6, 6, q)); }
  return h;
}
export const alturaP = (x, z) => { const ag = tierra(x, z); return ag > 1.1 ? relieveP(x, z, ag) : ag < -1.6 ? -6 : mezcla(-6, relieveP(x, z, ag), suave(-1.6, 1.1, ag)); };
export const baseP = (x, z) => [alturaP(x, z), 0.35, fueraP(x, z) > -0.35];

// ------------------------------------------------------------ la isla de Eolo (coordenadas propias, sin XE)
export const RT = 15.5, BAJADA = [[13.2, 6.2, TERRAZA], [19.4, 9.4, TERRAZA - 0.6], [21.6, 15.4, 8.6], [18.4, 22.6, 5.0], [11.6, 26.4, 2.0], [7.6, 27.0, MUELLE]], AMARRE_E = { x: 2.5, z: 33.4 };
const bajada = senda(BAJADA), PORCHE = caja(-8.6, 8.6, -20.4, -8), MUE = caja(-5.4, 9.2, 24.4, 30.8), FE = [dis(0, 0, RT), ...tira(BAJADA, 1.7), PORCHE, MUE];
export const fueraE = (x, z) => minimo(FE, x, z);
export function alturaE(x, z) { const r = Math.hypot(x, z); if (r < RT + 0.4 || PORCHE(x, z) < 0.6) return TERRAZA; const [d, h] = bajada(x, z); if (d < 1.9) return h; if (MUE(x, z) < 0.05) return MUELLE; return -5; }
export const baseE = (x, z) => [alturaE(x, z), 0.35, fueraE(x, z) > -0.4];

// ------------------------------------------------------------ la nave en alta mar (coordenadas propias, sin XM). Escala del casco: ancho, alto y eslora
export const NE = [1.5, 1.28, 1.32], CUB = 0.62, HUNDE = 0.52, YC = CUB * NE[1] - HUNDE, YP = 1.29 * NE[1] - HUNDE; // cubierta corrida y castillete de popa y proa
const L2 = 8.5, ZP = -0.655 * L2 * NE[2], ZR = 0.635 * L2 * NE[2];
export const medio = (z) => { const t = Math.abs(z / (L2 * NE[2])); return t > 0.96 ? 0 : 1.52 * NE[0] * Math.pow(Math.max(0, 1 - Math.pow(t, 2.5)), 0.62); };
export const NAVE = { zp: ZP, zr: ZR, mastil: 0.4 * NE[2], popa: -0.9 * L2 * NE[2], proa: 0.88 * L2 * NE[2] };
// Anda por la cubierta; con los hombres sentados al remo queda libre solo el pasillo
export const fueraM = (x, z, pasillo = 0) => (libre.balsa ? Math.max(Math.abs(x) - 0.56, Math.abs(z) - 2.2) : Math.max(Math.abs(x) - Math.max(0.12, medio(z) * (z < ZP || z > ZR ? 0.86 : 0.80) - (z > ZP && z < ZR ? pasillo : 0)), Math.abs(z) - 0.90 * L2 * NE[2]));
export const alturaM = (x, z) => (libre.balsa ? (Math.abs(x) > 0.95 || Math.abs(z) > 2.8 ? -5 : 0.34) : Math.abs(x) > medio(z) + 0.05 || Math.abs(z) > L2 * NE[2] ? -5 : z < ZP || z > ZR ? YP : YC);
export const baseM = (x, z) => [alturaM(x, z), 0.35, fueraM(x, z) > -0.10];

// ------------------------------------------------------------ todo junto
export const zona = (x) => (x > 750 ? 'eolia' : x < -750 ? 'mar' : 'puerto');
export const altura = (x, z) => (x > 750 ? alturaE(x - XE, z) : x < -750 ? alturaM(x - XM, z) : alturaP(x, z));
export const libre = { pasillo: 0, borde: true, balsa: false }; // estrecha la cubierta, y deja o no asomarse al vacío en la terraza
export function limite(p, r) {
  if (p.x > 750) { const f = (x, z) => fueraE(x - XE, z); if (p.y > TERRAZA - 0.5 && Math.hypot(p.x - XE, p.z) > RT - 1.2 && libre.borde && f(p.x, p.z) > -0.02 && p.z - 0.45 * (p.x - XE) > -6 && bajada(p.x - XE, p.z)[0] > 2.6) return; if (p.y < 0) return; deriva(f, p, r); }
  else if (p.x < -750) deriva((x, z) => fueraM(x - XM, z, libre.pasillo), p, r * 0.4); else deriva(fueraP, p, r);
}
