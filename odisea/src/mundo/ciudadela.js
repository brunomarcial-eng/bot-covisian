// Lo que añade el canto segundo: el patio del palacio, los muros de la ciudadela y, solo en la noche del saqueo,
// barricadas, callejones cortados por el fuego, escombros y la empalizada de las gradas.
import * as THREE from '../../vendor/three.min.js';
import { azar, mezcla } from '../nucleo/mates.js';
import { ESCALA } from '../graficos/texturas.js';
import { Cuerpo, aro } from './cuerpos.js';

const OSCURA = [0.42, 0.38, 0.36], PEZ = [0.20, 0.18, 0.17], CARBON = [0.10, 0.09, 0.085], OCRE = [1.06, 0.80, 0.50], GRANA = [0.80, 0.24, 0.16], AZUL = [0.30, 0.42, 0.66];
const LADO = { s: 0, e: Math.PI / 2, n: Math.PI, o: -Math.PI / 2 };
export const PATIO = { x0: -13.4, x1: 13.4, z0: -116, z1: -94, y: 4.8, hogar: { x: 0, z: -104, r: 1.9 } };

// Piedra suelta: un icosaedro abollado, con las normales suavizadas. Nada de cajas.
const RUIDO = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
const base = {};
export function roca(C, mat, x, y, z, s, op = {}) {
  const det = op.det ?? (s > 0.5 ? 2 : 1), g = base[det] || (base[det] = new THREE.IcosahedronGeometry(1, det)), P = g.attributes.position, n = P.count, sem = op.sem ?? x * 3.1 + z * 7.7, q = new Float32Array(n * 3), nor = new Map(), clave = (i) => `${Math.round(P.getX(i) * 50)},${Math.round(P.getY(i) * 50)},${Math.round(P.getZ(i) * 50)}`;
  const ex = op.ex ?? 1.15, ey = op.ey ?? 0.72, ez = op.ez ?? 0.95, a = op.giro ?? sem * 2.3, K = Math.cos(a), S = Math.sin(a), planos = [0, 1, 2, 3, 4, 5, 6].map((k) => { const u = RUIDO(k, sem, 1) * 6.28, v = RUIDO(k, sem, 2) * 1.6 - 0.8, c = Math.sqrt(Math.max(0, 1 - v * v)); return [Math.cos(u) * c, v, Math.sin(u) * c, (op.plano ?? 0.54) + 0.26 * RUIDO(k, sem, 3)]; });
  for (let i = 0; i < n; i++) { let X = P.getX(i), Y = P.getY(i), Z = P.getZ(i); const o = 1 + 0.10 * Math.sin(X * 3.1 + sem) * Math.sin(Y * 2.7 + sem * 1.7) + 0.06 * Math.sin(Z * 5.3 + sem * 0.6 + X * 2.1); X *= o; Y *= o; Z *= o; for (const [a1, b1, c1, d] of planos) { const h = X * a1 + Y * b1 + Z * c1 - d; if (h > 0) { X -= a1 * h * 0.86; Y -= b1 * h * 0.86; Z -= c1 * h * 0.86; } } X *= s * ex; Y *= s * ey; Z *= s * ez; q[i * 3] = X * K + Z * S; q[i * 3 + 1] = Y; q[i * 3 + 2] = -X * S + Z * K; }
  const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), N = new Float32Array(n * 3), U = new Float32Array(n * 2), E = ESCALA[mat] * (op.grano || 1);
  for (let i = 0; i < n; i += 3) { A.fromArray(q, i * 3); B.fromArray(q, i * 3 + 3).sub(A); D.fromArray(q, i * 3 + 6).sub(A); B.cross(D); for (let k = 0; k < 3; k++) { const c = clave(i + k), v = nor.get(c) || new THREE.Vector3(); v.add(B); nor.set(c, v); } const ax = Math.abs(B.x), ay = Math.abs(B.y), az = Math.abs(B.z); for (let k = 0; k < 3; k++) { const j = i + k, X = q[j * 3], Y = q[j * 3 + 1], Z = q[j * 3 + 2]; U[j * 2] = (ax > ay && ax > az ? Z : X) / E + sem; U[j * 2 + 1] = (ay > ax && ay > az ? Z : Y) / E; } }
  for (let i = 0; i < n; i++) { const v = nor.get(clave(i)), l = v.length() || 1, t = i - i % 3; A.fromArray(q, t * 3); B.fromArray(q, t * 3 + 3).sub(A); D.fromArray(q, t * 3 + 6).sub(A); B.cross(D).normalize(); B.set(v.x / l + B.x * 0.75, v.y / l + B.y * 0.75, v.z / l + B.z * 0.75).normalize(); B.toArray(N, i * 3); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(q, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.BufferAttribute(U, 2)); C.malla(mat, G, new THREE.Matrix4().makeTranslation(x, y + s * ey * (op.hunde ?? 0.55), z), { tinte: op.tinte || [0.95, 0.92, 0.88] });
  if (op.col) C.col.caja(x, z, s * ex * 0.72, s * ez * 0.72, y, y + s * ey * 1.3, -a);
}

// ------------------------------------------------------------ obra permanente
export function levantaCiudadela(C, horno, T) {
  const { columna, brasero, tea, hoguera, antorcha, anfora, tinaja, escala } = T.util, R = azar(77), A = T.zonas, Y = PATIO.y;
  // muros con paso de ronda: enlazan los tejados del oeste con la terraza
  C.caja('sillar', -24.2, -0.2, -81.4, 7.4, 5.2, 2.6, { r: 0.05, amp: 0.05, mundo: true }); for (const s of [-1, 1]) { C.caja('losas', s * 13, -0.2, -84.85, 15, 5.0, 4.5, { r: 0.03, sub: 1.6, mundo: true });
    for (let i = 0; i < 6; i++) C.caja('adobe', s * (6.6 + i * 2.35), 4.95, -80.42, 1.25, 1.0, 0.55, { r: 0.12, amp: 0.05 }); }
  C.caja('losas', -24.2, -0.2, -84.85, 7.4, 5.0, 4.5, { r: 0.03, sub: 1.6, mundo: true }); for (let i = 0; i < 3; i++) C.caja('adobe', -22.2 - i * 2.3, 4.95, -80.42, 1.25, 1.0, 0.55, { r: 0.12, amp: 0.05 });
  C.caja('sillar', -28.3, -0.2, -88, 1.2, 8.2, 16, { r: 0.06, amp: 0.05, mundo: true }); C.caja('sillar', 20.8, -0.2, -87.6, 1.2, 8.2, 15, { r: 0.06, amp: 0.05, mundo: true }); C.caja('losas', -24, 0, -91, 8, 4.8, 8, { r: 0.03, sub: 1.6, mundo: true });
  // pilares de la entrada, a los lados de las gradas
  for (const s of [-1, 1]) { C.caja('sillar', s * 6.1, 4.7, -87.9, 1.1, 3.9, 1.1, { r: 0.07, amp: 0.03, sub: 0.8 }); C.caja('sillar', s * 6.1, 8.5, -87.9, 1.45, 0.34, 1.45, { r: 0.06, sub: 0.8, base: true }); for (const q of [-1, 1]) C.cuerda('sillar', [[s * 6.1 + q * 0.34, 8.8, -87.9], [s * 6.1 + q * 0.52, 9.2, -87.9], [s * 6.1 + q * 0.42, 9.62, -87.9]], 0.10, { lados: 9, tinte: [1.1, 1.06, 1] }); }
  // tabla y escala entre los dos tejados del oeste, y escala al pórtico del este
  C.caja('madera', -24, 3.66, -67.9, 1.6, 0.09, 1.5, { veta: 2, r: 0.012, base: true, sub: 1, colOp: { vista: false } }); escala(-24, -68.4, 3.72, 5.85, LADO.s, 0.26); escala(17.02, -52.6, 0, 4.7, LADO.o, 0.3);

  // ---------------------------------------------------------- patio del palacio
  C.caja('losas', 0, 3.6, -105.3, 28.6, 1.2, 24.6, { r: 0.02, sub: 1.25, mundo: true });
  const muro = (x, z, w, d, h) => { C.caja('adobe', x, Y - 0.1, z, w, h, d, { r: 0.07, amp: 0.05, mundo: true, tinte: OCRE }); C.caja('sillar', x, Y - 0.1, z, w + 0.16, 0.95, d + 0.16, { r: 0.05, amp: 0.03, mundo: true, colOp: { paso: false } }); C.caja('adobe', x, Y + 2.55, z, w + 0.05, 0.42, d + 0.05, { r: 0.03, amp: 0.05, mundo: true, tinte: AZUL, base: true, col: false }); C.caja('adobe', x, Y + 2.97, z, w + 0.07, 0.12, d + 0.07, { r: 0.02, amp: 0.05, mundo: true, tinte: GRANA, base: true, col: false }); };
  muro(-14.2, -105.3, 1.0, 24.4, 6.6); muro(14.2, -105.3, 1.0, 24.4, 6.6); for (const s of [-1, 1]) muro(s * 8.4, -93.7, 12.6, 1.0, 6.6);
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { C.caja('adobe', s * 14.2, Y + 6.45, -94.6 - i * 2.0, 0.9, 0.8, 1.15, { r: 0.12, amp: 0.04 }); if (i < 6) C.caja('adobe', s * (3.0 + i * 2.05), Y + 6.45, -93.7, 1.15, 0.8, 0.9, { r: 0.12, amp: 0.04 }); }
  // jambas y dintel del paso
  for (const s of [-1, 1]) C.caja('madera', s * 1.95, Y, -92.6, 0.34, 4.25, 1.32, { r: 0.03, veta: 0, tinte: PEZ, sub: 1, col: false }); C.caja('madera', 0, Y + 4.1, -92.6, 4.6, 0.34, 1.4, { r: 0.03, veta: 0, tinte: PEZ, sub: 1, col: false, base: true }); C.caja('adobe', 0, Y + 4.4, -93.7, 4.3, 2.1, 1.0, { r: 0.05, amp: 0.04, tinte: OCRE, base: true });
  // pórticos laterales: columnas, viga, friso de discos y azotea transitable
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) columna(s * 10.3, -96.6 - i * 4.3, 4.1, Y);
    C.caja('madera', s * 10.3, Y + 4.22, -105.2, 0.62, 0.42, 21.6, { veta: 2, r: 0.03, tinte: OSCURA, base: true }); C.caja('adobe', s * 12.0, Y + 4.62, -105.2, 4.0, 0.34, 22.2, { r: 0.06, amp: 0.04, base: true, mundo: true, tinte: OCRE });
    for (let i = 0; i < 20; i++) { const z = -95.2 - i * 1.06; C.torno(i % 2 ? 'bronce' : 'adobe', s * 9.97, Y + 4.44, z, [[0.17, 0], [0.165, 0.05], [0.10, 0.075], [0, 0.08]], { lados: 9, tinte: i % 2 ? [1, 1, 1] : AZUL, matriz: new THREE.Matrix4().makeRotationZ(s * Math.PI / 2) }); }
    for (let i = 0; i < 9; i++) C.caja('adobe', s * 10.35, Y + 4.94, -96.0 - i * 2.3, 0.5, 0.62, 1.1, { r: 0.1, amp: 0.03 });
    for (let i = 0; i < 4; i++) tea(s * 13.68, Y + 2.0, -98.6 - i * 4.4, s > 0 ? LADO.o : LADO.e, { fuerza: 2.6, radio: 10, tipo: 'palacio', on: false });
    for (const [z, e] of [[-96.2, 1.15], [-97.1, 0.95], [-113.6, 1.2]]) anfora(s * 13.0, z, e, Y); tinaja2(s * 12.7, -110.4);
  }
  function tinaja2(x, z) { C.torno('adobe', x, Y, z, [[0, 0], [0.24, 0], [0.46, 0.38], [0.55, 0.82], [0.48, 1.2], [0.33, 1.42], [0.40, 1.5], [0.37, 1.55], [0.28, 1.46]], { tinte: [0.95, 0.52, 0.34], radio: 0.52, alto: 1.5, lados: 18 }); }
  // hogar redondo en el centro
  { const { x, z } = PATIO.hogar; C.torno('sillar', x, Y, z, [[1.95, 0], [1.95, 0.30], [1.88, 0.40], [1.45, 0.42], [1.38, 0.34], [1.36, 0.10], [0, 0.10]], { lados: 26, tinte: [1.08, 0.98, 0.88] }); C.col.caja(x, z, 1.45, 1.45, Y, Y + 0.75, 0, { vista: false }); C.col.caja(x, z, 1.45, 1.45, Y, Y + 0.75, Math.PI / 4, { vista: false });
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.2; C.viga('madera', [x + Math.cos(a) * 1.05, Y + 0.12, z + Math.sin(a) * 1.05], [x - Math.cos(a) * 0.12, Y + 0.85, z - Math.sin(a) * 0.12], 0.075, { tinte: PEZ }); } A.hogar = antorcha(x, Y + 0.75, z, { tam: 1.9, fuerza: 13, radio: 24, tipo: 'palacio', on: false }); }
  A.brPalacio = [[-6.6, -97.2], [6.6, -97.2], [-6.8, -111.0], [6.8, -111.0]].map(([x, z]) => brasero(x, z, { y: Y, tipo: 'palacio', on: false, fuerza: 4.2 }));
  // fachada del mégaron: escalones, porche, puerta y piso alto
  for (let i = 0; i < 3; i++) C.caja('losas', 0, Y - 0.1, -114.75 - i * 0.24, 10 - i * 0.5, 0.1 + (i + 1) * 0.2, 4.5 - i * 0.48, { r: 0.03, sub: 1.1, mundo: true });
  C.caja('adobe', 0, Y - 0.1, -118.4, 29, 5.3, 2.6, { r: 0.06, amp: 0.05, mundo: true, tinte: OCRE, sub: 0.9 }); C.caja('adobe', 0, Y + 5.2, -119.4, 26, 4.2, 3.0, { r: 0.08, amp: 0.05, mundo: true, tinte: [0.98, 0.72, 0.5] }); C.caja('sillar', 0, Y - 0.1, -117.15, 29.1, 0.9, 0.3, { r: 0.05, amp: 0.03, mundo: true, col: false }); C.caja('adobe', 0, Y + 4.55, -117.02, 29, 0.36, 0.2, { r: 0.03, tinte: AZUL, mundo: true, base: true, col: false });
  for (const s of [-1, 1]) { columna(s * 2.9, -114.4, 4.0, Y + 0.6); C.caja('madera', s * 1.75, Y + 0.5, -117.0, 0.4, 4.0, 0.5, { r: 0.03, veta: 0, tinte: PEZ, col: false }); for (let i = 0; i < 3; i++) { const x = s * (4.2 + i * 3.1); T.ventanas.push({ x, y: Y + 7.2, z: -117.86, giro: 0, w: 1.0, h: 1.4 }); C.caja('madera', x, Y + 6.35, -117.86, 1.4, 0.16, 0.3, { veta: 0, tinte: OSCURA, col: false, base: true }); C.caja('madera', x, Y + 7.92, -117.86, 1.5, 0.18, 0.3, { veta: 0, tinte: OSCURA, col: false, base: true }); } }
  C.caja('madera', 0, Y + 4.5, -115.7, 7.4, 0.42, 3.4, { r: 0.03, veta: 0, tinte: OSCURA, base: true }); C.caja('adobe', 0, Y + 4.92, -115.7, 7.8, 0.4, 3.7, { r: 0.06, tinte: GRANA, base: true }); C.caja('bronce', 0, Y + 0.55, -117.06, 3.1, 3.9, 0.16, { r: 0.02, sub: 0.6, col: false });
  for (const y of [0.4, 1.5, 2.6, 3.7]) for (let i = 0; i < 7; i++) C.torno('bronce', -1.35 + i * 0.45, Y + 0.55 + y, -116.97, [[0.07, 0], [0.055, 0.035], [0, 0.05]], { lados: 8, matriz: new THREE.Matrix4().makeRotationX(Math.PI / 2) });
  for (let i = 0; i < 9; i++) for (const q of [-1, 1]) C.cuerda('sillar', [[-10.4 + i * 2.6 + q * 0.3, Y + 9.35, -118.2], [-10.4 + i * 2.6 + q * 0.46, Y + 9.75, -118.2], [-10.4 + i * 2.6 + q * 0.36, Y + 10.15, -118.2]], 0.10, { lados: 7, tinte: [1.1, 1.06, 1] });
  for (let i = 0; i < 26; i++) C.torno(i % 2 ? 'bronce' : 'adobe', -10.8 + i * 0.864, Y + 5.35, -117.0, [[0.16, 0], [0.155, 0.05], [0.09, 0.075], [0, 0.08]], { lados: 8, tinte: i % 2 ? [1, 1, 1] : GRANA, matriz: new THREE.Matrix4().makeRotationX(Math.PI / 2) });
  void R; void hoguera; void mezcla;

  // ---------------------------------------------------------- fuegos del saqueo: apagados en el canto primero
  const f = (x, y, z, tam, fuerza, radio, ancho = 1) => Object.assign(antorcha(x, y, z, { tam, fuerza, radio, on: false, tipo: 'guerra' }), { ancho });
  A.fuegos = [f(-14.5, 1.0, -36.6, 1.9, 9, 17), f(14.5, 1.0, -37.2, 1.9, 9, 17), f(13.2, 1.3, -47.8, 1.5, 8, 17), f(-17.2, 1.5, -71.0, 2.0, 10, 19), f(4.62, 3.75, -28.4, 1.3, 6, 14, 0.4), f(-4.6, 3.0, -39.6, 1.3, 6, 14, 0.4), f(20.2, 3.0, -57.6, 2.2, 10, 19), f(-11.9, 1.0, -21.4, 1.4, 7, 15), f(-20.1, 3.6, -74.4, 1.6, 7, 16), f(9.4, 0.8, -9.6, 1.1, 6, 14), f(16.5, 6.0, -91.0, 1.8, 8, 17), f(-13.9, 11.2, -108.0, 2.6, 11, 21), f(9.6, 12.4, -118.4, 3.4, 13, 24), f(-9.0, 14.2, -119.2, 2.8, 11, 22)];
}

// ------------------------------------------------------------ lo que solo existe esa noche
// Devuelve grupos sueltos; `cuelga` los viste de material y los apunta para hornear su luz.
export function levantaGuerra(Constructor, col, cuelga) {
  const cajas = [], reg = { caja(...a) { const c = col.caja(...a); cajas.push(c); return c; } }, R = azar(4242), C = new Constructor(reg), mudo = { caja() {} }, grupo = new THREE.Group(); C.sub = 1.1;
  const viga = (a, b, r, t = CARBON) => C.viga('madera', a, b, r, { tinte: t, lados: 7 });
  // montones de cascotes: piedras, ladrillo, vigas quemadas
  const monton = (x, z, rx, rz, h, n, y = 0) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.pow(R(), 0.7), px = x + Math.cos(a) * d * rx, pz = z + Math.sin(a) * d * rz, s = R.entre(0.16, 0.52) * (1.2 - d * 0.6); roca(C, s < 0.3 ? 'tierra' : R() < 0.55 ? 'sillar' : 'adobe', px, y + Math.max(0, h * (1 - d * d)) * R.entre(0.45, 1) - s * 0.2, pz, s, { sem: i * 1.37 + x, tinte: [0.7, 0.66, 0.62].map((v) => v * R.entre(0.6, 1.1)) }); } };
  const cascote = (x, z, r, n, y = 0) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, d = R() * r, s = R.entre(0.05, 0.20); roca(C, R() < 0.5 ? 'tierra' : 'arena', x + Math.cos(a) * d, y, z + Math.sin(a) * d, s, { sem: i * 2.1 + z, tinte: [0.8, 0.76, 0.7].map((v) => v * R.entre(0.6, 1.1)) }); } };
  // callejones cortados
  for (const [x, z] of [[-14.45, -36.6], [14.45, -37.2]]) { monton(x, z, 1.7, 1.3, 1.9, 34); for (let i = 0; i < 7; i++) viga([x + R.entre(-1.4, 1.4), 0.1, z + R.entre(-1.2, 1.2)], [x + R.entre(-1.5, 1.5), R.entre(1.9, 3.3), z + R.entre(-0.8, 0.8)], R.entre(0.06, 0.12)); reg.caja(x, z, 1.8, 1.0, 0, 3.4, 0, { vista: false }); }
  monton(-27.2, -39, 0.9, 1.4, 1.6, 14); reg.caja(-27.1, -39, 1.0, 1.0, 0, 3.4, 0, { vista: false }); viga([-27.6, 0.2, -38], [-26.8, 2.8, -39.6], 0.11);
  monton(-20, -43.7, 1.4, 0.5, 1.2, 12); reg.caja(-19.6, -43.6, 1.2, 0.6, 0, 3.2, 0, { vista: false });
  // la calle y la plaza después del primer choque
  cascote(-2.8, -31, 2.2, 16); cascote(3.0, -29.5, 1.8, 12); cascote(3.4, -41.5, 1.6, 12); cascote(-3.2, -45.5, 2.2, 14); cascote(9.5, -66.5, 2.6, 16); cascote(-16.8, -57, 2.0, 12); cascote(15.5, -74.5, 2.4, 14); cascote(1.5, -78.3, 3.2, 16); cascote(-3, -20, 2.4, 10); cascote(8, -84.9, 2.6, 12, 4.8); cascote(-12, -90, 3, 12, 4.8); cascote(5, -99, 2.6, 12, 4.8); cascote(-7, -108, 2.8, 14, 4.8);
  monton(16.6, -76.4, 1.6, 1.4, 1.0, 20); reg.caja(16.6, -76.4, 1.1, 0.9, 0, 0.9, 0.3, { vista: false }); monton(-18.6, -49.6, 1.1, 1.0, 0.8, 14);
  // columna derribada en el pórtico y vigas caídas
  { const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.PI / 2 - 0.05, 0, 0.5, 'YXZ')); C.torno('adobe', 13.6, 0.36, -70.6, [[0, 0], [0.255, 0], [0.265, 0.02], [0.35, 2.6], [0.33, 2.66], [0, 2.7]], { lados: 16, tinte: [0.5, 0.17, 0.11], matriz: M }); reg.caja(13.0, -69.4, 0.35, 1.35, 0, 0.7, -0.5, { vista: false }); }
  for (const [a, b, r] of [[[9.8, 0.12, -44.4], [12.4, 0.9, -46.0], 0.13], [[10.4, 0.1, -47.2], [13.4, 1.0, -45.6], 0.11], [[-3.9, 0.1, -29.9], [-1.2, 0.18, -28.9], 0.10], [[-11.6, 4.9, -86.0], [-8.2, 5.05, -84.2], 0.13], [[7.0, 4.9, -101.0], [9.2, 6.6, -102.4], 0.14], [[-8.9, 4.9, -99.6], [-6.4, 5.0, -101.7], 0.12]]) viga(a, b, r, PEZ);
  // flechas clavadas por todas partes
  for (let i = 0; i < 74; i++) { const z = i < 34 ? R.entre(-42, -18) : i < 58 ? R.entre(-79, -45) : R.entre(-86, -80.5), en = Math.abs(z) < 43 ? 4.3 : z < -80 ? 5 : 15, x = R.entre(-en, en), y = z < -80.2 ? Math.min(4.8, 0.3 + Math.floor((-80.2 - z) / 0.42) * 0.3) : 0, a = R() * 6.283, q = R.entre(0.14, 0.34); C.viga('madera', [x, y - 0.04, z], [x + Math.cos(a) * q, y + 0.56, z + Math.sin(a) * q], 0.006, { lados: 4, tinte: [1.3, 1.15, 0.95], sub: 2 }); C.viga('paja', [x + Math.cos(a) * q * 0.86, y + 0.48, z + Math.sin(a) * q * 0.86], [x + Math.cos(a) * q, y + 0.58, z + Math.sin(a) * q], 0.017, { lados: 4, tinte: [1.3, 1.3, 1.3], sub: 2 }); }
  // manteletes de los griegos en el patio de la puerta
  for (const [x, z, g] of [[-2.7, -13.4, 0.12], [2.9, -14.2, -0.18]]) { const K = Math.cos(g), S = Math.sin(g); for (let i = 0; i < 6; i++) { const u = (i - 2.5) * 0.31; C.viga('madera', [x + u * K, 0.05, z - u * S], [x + u * K + 0.32 * S, 1.75 + (i % 3) * 0.05, z - u * S + 0.32 * K], 0.085, { tinte: [0.8 + (i % 2) * 0.12, 0.74, 0.66], lados: 6 }); } for (const q of [-1, 1]) C.viga('madera', [x + q * 0.6 * K + 0.95 * S, 0, z - q * 0.6 * S + 0.95 * K], [x + q * 0.6 * K + 0.28 * S, 1.35, z - q * 0.6 * S + 0.28 * K], 0.05, { tinte: OSCURA }); reg.caja(x + 0.14 * S, z + 0.14 * K, 0.95, 0.2, 0, 1.7, g); }
  cuelga(C.termina(), grupo);

  // piezas con movimiento propio: cada una se modela alrededor de su centro
  const pieza = (x, y, z, f) => { const g = new THREE.Group(), q = new Constructor(mudo); q.sub = 1; f(q); cuelga(q.termina(), g); g.position.set(x, y, z); return g; };
  // barricada de la calle: un muro de carros empinados, puertas y vigas que se vence por su canto y cae de plano
  const Z = -36.4, MURO = { x: 0, z: Z - 0.12, ang: 0, vel: 0, ancho: 4.32, alto: 2.02, cara: 0.20 }, bar = { g: new THREE.Group(), x: 0, y: 1.2, z: Z, muro: MURO, sueltos: [], astillas: [], puntales: [] };
  const w = bar.pared = pieza(0, 0, MURO.z, (q) => {
    const tab = (x0, x1, y0, y1, z, dir, t, n, semilla) => { for (let i = 0; i < n; i++) { const a = RUIDO(i * 3.1 + semilla, 2.3, 1.7), k = t * (0.86 + 0.28 * a), T = [k, k * 0.94, k * 0.87], e = 0.05 + 0.012 * RUIDO(i, semilla, 4); if (dir) { const h = (y1 - y0) / n; q.caja('madera', (x0 + x1) / 2 + 0.02 * a, y0 + i * h + 0.006, z, x1 - x0 - 0.03 * Math.abs(a), h - 0.012, e, { r: 0.012, veta: 0, base: true, tinte: T }); } else { const l = (x1 - x0) / n; q.caja('madera', x0 + (i + 0.5) * l, y0 + 0.02 * Math.abs(a), z, l - 0.014, y1 - y0 + 0.10 * a, e, { r: 0.012, veta: 1, base: true, tinte: T }); } } };
    // dos cajas de carro puestas de pie, con su bastidor; entre ellas una puerta vieja y tablones
    for (const [x0, x1, y1, s] of [[-4.28, -1.62, 1.78, 3], [1.36, 4.24, 1.90, 8]]) { tab(x0, x1, 0.02, y1, 0.115, 1, 0.98, 8, s); for (const x of [x0 + 0.05, x1 - 0.05]) q.caja('madera', x, 0, 0.13, 0.12, y1 + 0.08, 0.14, { r: 0.018, veta: 1, base: true, tinte: OSCURA }); for (const y of [0, y1 - 0.02]) q.caja('madera', (x0 + x1) / 2, y, 0.13, x1 - x0 + 0.06, 0.11, 0.13, { r: 0.018, veta: 0, base: true, tinte: OSCURA }); q.viga('madera', [(x0 + x1) / 2 - 0.5, y1 - 0.2, 0.05], [(x0 + x1) / 2 - 0.42, y1 + 0.62, 0.02], 0.052, { tinte: OSCURA }); }
    tab(-1.55, -0.12, 0.01, 2.00, 0.10, 0, 0.72, 6, 15); for (const y of [0.32, 1.02, 1.66]) { q.caja('madera', -0.835, y, 0.155, 1.40, 0.13, 0.05, { r: 0.012, veta: 0, base: true, tinte: OSCURA }); for (const x of [-1.42, -0.95, -0.72, -0.25]) q.torno('bronce', x, y + 0.065, 0.178, [[0.022, 0], [0.016, 0.012], [0, 0.017]], { lados: 8, matriz: new THREE.Matrix4().makeRotationX(Math.PI / 2) }); }
    tab(-0.10, 1.34, 0.04, 1.74, 0.09, 1, 1.12, 6, 27); q.viga('madera', [-0.18, 0.28, 0.155], [1.44, 1.62, 0.155], 0.048, { tinte: [0.8, 0.72, 0.62] });
    // las dos vigas que lo cosen todo, atadas con soga, y las estacas de atrás
    for (const [y, d] of [[0.62, 0.05], [1.50, -0.06]]) q.viga('madera', [-4.34, y + d, 0.03], [4.34, y - d, 0.03], 0.072, { tinte: OSCURA, sub: 0.8 }); for (const [x, y] of [[-3.3, 0.66], [-1.6, 1.46], [0.62, 0.62], [1.38, 1.50], [3.1, 1.48], [-3.0, 1.45]]) q.torno('soga', x, y, 0.045, [[0.085, -0.10], [0.112, -0.06], [0.104, -0.03], [0.116, 0.01], [0.105, 0.045], [0.088, 0.09]], { lados: 12, matriz: new THREE.Matrix4().makeRotationZ(Math.PI / 2), tinte: [0.95, 0.88, 0.72] });
    for (let i = 0; i < 9; i++) { const x = -4.0 + i * 1.0 + 0.10 * RUIDO(i, 3, 9), l = 2.30 + 0.24 * RUIDO(i, 8, 2), d = 0.10 * RUIDO(i, 5, 5); q.viga('madera', [x, 0, 0.0], [x + d, l, 0.0], 0.062, { tinte: [0.75, 0.7, 0.62] }); q.viga('madera', [x + d, l - 0.01, 0.0], [x + d * 1.15, l + 0.30, 0.0], 0.060, { r2: 0.007, tinte: [1.1, 1.0, 0.84] }); }
  }); bar.g.add(w);
  // puntales: clavados arriba, resbalan por el suelo cuando el muro se vence
  for (const [x, y, l] of [[-3.0, 1.40, 1.95], [0.3, 1.52, 2.05], [2.7, 1.40, 1.9]]) { const g = pieza(x, y, 0, (q) => q.viga('madera', [0, 0, 0], [0, -l, 0], 0.07, { tinte: OSCURA })); bar.g.add(g); bar.puntales.push({ g, x, y, l }); }
  // lo que hay apoyado delante: rueda, tablones y cajones, cada uno con su peso
  const suelto = (x, y, z, medio, op, f, rot) => { const g = pieza(x, y, z, f); if (rot) g.rotation.set(...rot, 'YXZ'); bar.g.add(g); g.updateMatrix(); const c = new Cuerpo(g, medio, op); bar.sueltos.push(c); return c; };
  suelto(-2.72, 0.60, Z + 0.30, [0.06, 0.42, 0.42], { m: 24, puntos: aro(0.585, 0.055, 14) }, (q) => { const M = new THREE.Matrix4().makeRotationZ(Math.PI / 2); q.torno('madera', 0, 0, 0, [[0.50, -0.05], [0.585, -0.05], [0.59, 0], [0.585, 0.05], [0.50, 0.05], [0.49, 0], [0.50, -0.05]], { lados: 26, matriz: M, tinte: OSCURA }); q.torno('madera', 0, 0, 0, [[0, -0.12], [0.10, -0.12], [0.12, 0], [0.10, 0.12], [0, 0.12]], { lados: 14, matriz: M, tinte: OSCURA }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; q.viga('madera', [0, Math.cos(a) * 0.09, Math.sin(a) * 0.09], [0, Math.cos(a) * 0.51, Math.sin(a) * 0.51], 0.026, { tinte: [0.8, 0.72, 0.62] }); } }, [0, Math.PI / 2 - 0.02, 0.17]);
  const cajon = (x, y, z, s, a) => suelto(x, y, z, [s / 2, s / 2, s / 2], { m: 60 * s }, (q) => { q.caja('madera', 0, -s / 2, 0, s - 0.03, s, s - 0.03, { r: 0.015, veta: 0, base: true, tinte: [0.85, 0.82, 0.8] }); for (const e of [-1, 1]) for (const o of [-1, 1]) { q.caja('madera', e * (s / 2 - 0.045), -s / 2, o * (s / 2 - 0.045), 0.09, s, 0.09, { r: 0.012, veta: 1, tinte: OSCURA, base: true }); q.caja('madera', 0, e * (s / 2 - 0.045) - 0.045, o * (s / 2 - 0.045), s, 0.09, 0.09, { r: 0.012, veta: 0, tinte: OSCURA, base: true }); q.caja('madera', e * (s / 2 - 0.045), o * (s / 2 - 0.045) - 0.045, 0, 0.09, 0.09, s, { r: 0.012, veta: 2, tinte: OSCURA, base: true }); } }, [0, a, 0]);
  cajon(3.62, 0.36, Z + 0.62, 0.72, 0.12); cajon(3.70, 1.00, Z + 0.56, 0.54, -0.25); cajon(-4.20, 0.33, Z + 0.66, 0.66, -0.18);
  for (const [x, l, a, r] of [[2.10, 2.25, 0.16, 0.10], [-3.72, 2.05, -0.12, 0.09]]) suelto(x, l / 2 * Math.cos(0.17) + 0.02, Z + 0.10 + l / 2 * Math.sin(0.17), [r, l / 2, 0.025], { m: 16 }, (q) => q.caja('madera', 0, -l / 2, 0, r * 2, l, 0.05, { r: 0.01, veta: 1, base: true, tinte: [0.95, 0.88, 0.78] }), [-0.17, 0, a]);
  for (let i = 0; i < 9; i++) { const l = R.entre(0.16, 0.42), g = pieza(0, -3, 0, (q) => q.viga('madera', [-l / 2, 0, 0], [l / 2, 0, 0], R.entre(0.012, 0.024), { r2: 0.004, tinte: [1.3, 1.12, 0.86], lados: 5 })); bar.g.add(g); g.visible = false; bar.astillas.push(new Cuerpo(g, [l / 2, 0.02, 0.02], { m: 0.4, bote: 0.35 })); }
  for (const s of [-1, 1]) { const x = s * 4.72; bar.g.add(pieza(x, 0, Z, (q) => { q.caja('paja', 0, -0.02, 0.10, 0.66, 0.56, 0.95, { r: 0.22, sub: 0.3, amp: 0.08, giro: 0.1 * s }); q.caja('paja', s * 0.03, 0.50, 0.02, 0.60, 0.48, 0.84, { r: 0.20, sub: 0.3, amp: 0.08, giro: -0.16 * s }); })); reg.caja(x, Z + 0.10, 0.33, 0.46, 0, 0.95); }
  reg.caja(3.62, Z + 0.62, 0.36, 0.36, 0, 0.72, 0.12); reg.caja(-4.20, Z + 0.66, 0.33, 0.33, 0, 0.66, -0.18);
  bar.caja = reg.caja(0, Z, 4.95, 0.28, 0, 2.05); bar.piso = reg.caja(0, MURO.z - 1.0, 4.30, 1.02, 0, 0.26, 0, { vista: false, mat: 'madera' }); bar.piso.activa = false;

  // empalizada en lo alto de las gradas: gira por la base al caer
  const emp = { g: new THREE.Group(), x: 0, y: 6.3, z: -87.45, a: 0, v: 0 }; { const q = new Constructor(mudo); q.sub = 1; for (let i = 0; i < 25; i++) { const x = -5.28 + i * 0.44, h = 3.2 + 0.28 * Math.sin(i * 2.7), t = 0.78 + 0.2 * RUIDO(i, 1, 1); q.viga('madera', [x, 0, 0], [x + 0.02 * Math.sin(i * 5), h, 0], 0.205, { r2: 0.185, tinte: [t, t * 0.93, t * 0.85], lados: 7 }); q.viga('madera', [x + 0.02 * Math.sin(i * 5), h - 0.01, 0], [x + 0.02 * Math.sin(i * 5), h + 0.5, 0], 0.185, { r2: 0.012, tinte: [1.1, 1.0, 0.86], lados: 7 }); } for (const y of [0.8, 2.3]) q.viga('madera', [-5.4, y, -0.26], [5.4, y + 0.06, -0.26], 0.13, { tinte: OSCURA }); for (let i = 0; i < 12; i++) for (const y of [0.8, 2.3]) q.torno('soga', -5.05 + i * 0.92, y - 0.14, -0.13, [[0.27, 0], [0.31, 0.07], [0.31, 0.21], [0.27, 0.28]], { lados: 9, tinte: [0.95, 0.88, 0.72] }); cuelga(q.termina(), emp.g); emp.g.position.set(0, 4.7, -87.45); }
  emp.caja = reg.caja(0, -87.45, 5.5, 0.3, 4.6, 8.4); // y las dos sogas que la sostienen, atadas a los pilares
  emp.sogas = [-1, 1].map((s) => { const g = new THREE.Group(), q = new Constructor(mudo), pts = [[s * 5.0, 7.05, -87.75], [s * 5.36, 6.62, -88.45], [s * 5.74, 6.08, -89.22], [s * 6.1, 5.36, -89.93]]; q.soga('soga', pts, 0.045, { tinte: [1.7, 1.52, 1.18] }); q.viga('madera', [s * 6.1, 4.7, -89.95], [s * 6.1, 5.45, -90.05], 0.11, { tinte: OSCURA }); cuelga(q.termina(), g); return { g, s, pts, r: 0.045, x: s * 5.75, y: 5.9, z: -89.3, on: true }; });
  return { grupo, cajas, barricada: bar, empalizada: emp };
}

// Hojas de bronce del palacio: cerradas en el canto primero, se abren ante el comandante
export function puertaPalacio(Constructor, col, cuelga) {
  return [1, -1].map((s) => { const q = new Constructor({ caja() {} }), g = new THREE.Group(), w = 1.8, h = 4.1; q.caja('madera', -s * w / 2, 0.03, 0, w - 0.02, h, 0.12, { r: 0.02, veta: 0, tinte: PEZ, base: true }); for (const c of [0.075, -0.075]) { q.caja('bronce', -s * w / 2, 0.05, c, w - 0.06, h - 0.06, 0.03, { r: 0.012, base: true, sub: 0.5 }); for (const y of [0.35, 1.45, 2.55, 3.65]) for (let i = 0; i < 4; i++) q.torno('bronce', -s * (0.25 + i * 0.43), y, c * 1.25, [[0.075, 0], [0.06, 0.035], [0, 0.055]], { lados: 9, matriz: new THREE.Matrix4().makeRotationX(c > 0 ? Math.PI / 2 : -Math.PI / 2) }); } cuelga(q.termina(), g); g.position.set(s * w, PATIO.y, -92.15); return { g, s, col: col.caja(s * w / 2, -92.15, w / 2, 0.15, PATIO.y, PATIO.y + h, 0, { son: 'madera' }) }; });
}
