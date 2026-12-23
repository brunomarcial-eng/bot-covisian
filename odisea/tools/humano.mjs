// Cuerpos humanos a partir de la malla base CC0: formas, postura de reposo, manos y campo de distancia.
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { clamp, mix, smooth } from './sdf.mjs';

const B = JSON.parse(gunzipSync(readFileSync(new URL('./base/humano.json.gz', import.meta.url))));
const N = B.v.length / 3, hyp = Math.hypot;
export const CARAS = B.caras, NV = N;

// ---- simetría: vértice gemelo al otro lado
const GEMELO = (() => {
  const m = new Map(), k = (x, y, z) => `${Math.round(x * 250)},${Math.round(y * 250)},${Math.round(z * 250)}`;
  for (let i = 0; i < N; i++) { const q = k(B.v[i * 3], B.v[i * 3 + 1], B.v[i * 3 + 2]); m.set(q, [...(m.get(q) || []), i]); }
  const g = new Int32Array(N).fill(-1);
  for (let i = 0; i < N; i++) {
    const x = -B.v[i * 3], y = B.v[i * 3 + 1], z = B.v[i * 3 + 2]; let mejor = 0.02;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (const j of m.get(`${Math.round(x * 250) + a},${Math.round(y * 250) + b},${Math.round(z * 250) + c}`) || []) { const d = hyp(B.v[j * 3] - x, B.v[j * 3 + 1] - y, B.v[j * 3 + 2] - z); if (d < mejor) { mejor = d; g[i] = j; } }
  }
  return g;
})();

// ---- formas: { nombre: peso }. Las que empiezan por l- (o llevan -left-) se copian al lado derecho.
export function forma(pesos) {
  const v = Float64Array.from(B.v);
  for (const [n, w] of Object.entries(pesos)) {
    const q = B.formas[n]; if (!q) throw new Error('No existe la forma ' + n); if (!w) continue; const par = /(^|\/)l-|-left-/.test(n);
    for (let i = 0; i < q.length; i += 4) { const a = q[i]; v[a * 3] += q[i + 1] * w; v[a * 3 + 1] += q[i + 2] * w; v[a * 3 + 2] += q[i + 3] * w; if (par) { const b = GEMELO[a]; if (b >= 0 && b !== a) { v[b * 3] -= q[i + 1] * w; v[b * 3 + 1] += q[i + 2] * w; v[b * 3 + 2] += q[i + 3] * w; } } }
  }
  return v;
}
export const punto = (v, d) => { const l = d.c ? B.cubos[d.c] : Array.isArray(d.v) ? d.v : [d.v], s = [0, 0, 0]; for (const i of l) for (let c = 0; c < 3; c++) s[c] += v[i * 3 + c] / l.length; return s; };
export const hueso = (v, n, e = 'head') => punto(v, B.huesos[n][e]);
export { B as BASE };

// ---- álgebra mínima
const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cruz: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], uni: (a) => { const l = hyp(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, por: (a, k) => [a[0] * k, a[1] * k, a[2] * k] };
export { V };
const eje = (u, a) => { const [x, y, z] = V.uni(u), c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const mm = (a, b) => { const r = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return r; };
const mv = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const deA = (a, b) => { a = V.uni(a); b = V.uni(b); const c = V.cruz(a, b), s = hyp(...c), d = V.dot(a, b); return s < 1e-6 ? ID : eje(c, Math.atan2(s, d)); };
// matriz que lleva la base (x, y, z) a (X, Y, Z)
const bases = (x, y, z, X, Y, Z) => { const r = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = X[i] * x[j] + Y[i] * y[j] + Z[i] * z[j]; return r; };
// estira a lo largo de u
const estira = (u, k) => { const [x, y, z] = V.uni(u), q = k - 1; return [1 + q * x * x, q * x * y, q * x * z, q * x * y, 1 + q * y * y, q * y * z, q * x * z, q * y * z, 1 + q * z * z]; };

// ---- postura de reposo del juego (mismas cifras que src/personajes/esqueleto.js)
export const REP = { cadera: [0, 0.955, -0.008], espalda: [0, 1.08, -0.012], pecho: [0, 1.26, -0.015], cuello: [0, 1.485, -0.005], cabeza: [0, 1.605, 0.030], hombro: [0.196, 1.414, 0.006], codo: [0.3726, 1.2036, -0.001], muneca: [0.5376, 1.0047, 0.021], muslo: [0.100, 0.945, -0.016], rodilla: [0.108, 0.512, 0.012], tobillo: [0.112, 0.078, -0.012], dedos: [0.118, 0.022, 0.112] };
export const DA = V.uni(V.sub(REP.muneca, REP.codo)), NP = V.uni([DA[1], -DA[0], 0]), SI = V.por(V.cruz(DA, NP), -1); // antebrazo, palma y lado del índice

// Manos. Dedos: flexión en grados de nudillo, media y punta (índice, corazón, anular, meñique) y separación.
// Pulgar: hacia dónde apunta cada hueso en (dedos, palma, lado del índice).
export const MANOS = {
  suelta: { d: [[10, 17, 9], [15, 22, 12], [20, 26, 14], [25, 28, 15]], sep: [2, 0, -1.5, -3], pul: [[0.70, 0.34, 0.63], [0.86, 0.32, 0.40], [0.90, 0.36, 0.24]] },
  puno: { d: [[72, 78, 50], [76, 82, 52], [79, 84, 52], [82, 82, 50]], sep: [-1, 0, 0, 1], pul: [[0.42, 0.76, 0.40], [0.74, 0.60, -0.30], [0.90, -0.04, -0.42]] },
  cerrada: { d: [[70, 96, 56], [74, 98, 58], [77, 98, 58], [80, 96, 54]], sep: [0, 0, 0, 0], pul: [[0.62, 0.62, 0.48], [0.66, 0.70, -0.28], [0.20, 0.42, -0.88]] },
  abierta: { d: [[-4, 6, 3], [-2, 7, 4], [0, 8, 5], [3, 10, 6]], sep: [7, 1, -5, -11], pul: [[0.58, 0.22, 0.78], [0.78, 0.14, 0.60], [0.86, 0.06, 0.50]] },
  indice: { d: [[4, 8, 4], [66, 92, 52], [72, 94, 54], [76, 92, 52]], sep: [0, 0, 0, 0], pul: [[0.62, 0.62, 0.48], [0.70, 0.70, -0.16], [0.28, 0.62, -0.73]] },
  cuerda: { d: [[22, 78, 48], [26, 80, 48], [32, 80, 46], [62, 84, 44]], sep: [2, 0, 0, 0], pul: [[0.70, 0.52, 0.48], [0.86, 0.50, 0.10], [0.92, 0.38, 0.05]] },
};
export const DEDOS = []; for (let f = 1; f <= 5; f++) for (let j = 1; j <= 3; j++) DEDOS.push(`finger${f}-${j}`);
// v: vértices en unidades de la base. Devuelve posiciones en metros con los brazos y piernas en su sitio.
export function postura(v, { mano = 'suelta', escala = null, soloDedos = false } = {}) {
  let suelo = 1e9; for (const f of CARAS.body) for (const i of f) suelo = Math.min(suelo, v[i * 3 + 1]);
  const ojo = hueso(v, 'eye.L'), e = escala ?? 1.6555 / (ojo[1] - suelo), m = new Float64Array(v.length); for (let i = 0; i < N; i++) { m[i * 3] = v[i * 3] * e; m[i * 3 + 1] = (v[i * 3 + 1] - suelo) * e; m[i * 3 + 2] = v[i * 3 + 2] * e - 0.014; }
  const h = (n, x = 'head') => hueso(m, n, x), T = {}; // T[hueso] = { M, o, d }: p' = M (p - o) + d
  const pon = (n, M, o, d) => { T[n + '.L'] = { M, o, d }; const S = (q) => [-q[0], q[1], q[2]], F = [1, -1, -1, -1, 1, 1, -1, 1, 1]; T[n + '.R'] = { M: M.map((q, i) => q * F[i]), o: S(o), d: S(d) }; };
  // brazo
  const ho = h('upperarm01.L'), co = h('lowerarm01.L'), mu = h('wrist.L');
  const u1 = V.sub(co, ho), U1 = V.sub(REP.codo, REP.hombro), R1 = deA(u1, U1), M1 = mm(estira(U1, hyp(...U1) / hyp(...u1)), R1);
  for (const n of ['upperarm01', 'upperarm02']) pon(n, M1, ho, REP.hombro);
  const u2 = mv(R1, V.sub(mu, co)), R2 = mm(deA(u2, DA), R1), k2 = hyp(...V.sub(REP.muneca, REP.codo)) / hyp(...u2);
  // orientación de la mano: nudillos en línea con el antebrazo, índice hacia delante
  const nud = h('finger3-1.L'), ind = h('finger2-1.L'), men = h('finger5-1.L'), fd = V.uni(V.sub(nud, mu)), sd0 = V.uni(V.sub(ind, men)), sd = V.uni(V.add(sd0, fd, -V.dot(sd0, fd))), nd = V.cruz(sd, fd); // nd: hacia la palma o hacia el dorso
  const pulg = h('finger1-3.L'), haciaPalma = V.dot(V.sub(h('finger3-3.L', 'tail'), nud), nd) > 0 ? nd : V.por(nd, -1); void pulg;
  const RM = bases(fd, haciaPalma, V.cruz(fd, haciaPalma), DA, NP, V.cruz(DA, NP));
  const dif = mm(RM, [R2[0], R2[3], R2[6], R2[1], R2[4], R2[7], R2[2], R2[5], R2[8]]); // giro que falta del antebrazo a la mano
  const g0 = V.uni(mv(R2, haciaPalma)), gp = V.uni(V.add(g0, DA, -V.dot(g0, DA))), giro = Math.atan2(V.dot(V.cruz(gp, NP), DA), V.dot(gp, NP)); void dif;
  pon('lowerarm01', mm(estira(DA, k2), mm(eje(DA, giro * 0.30), R2)), co, REP.codo); pon('lowerarm02', mm(estira(DA, k2), mm(eje(DA, giro * 0.75), R2)), co, REP.codo); pon('wrist', RM, mu, REP.muneca);
  // dedos: cadena de falanges con flexión alrededor del eje perpendicular a la palma
  const Q = MANOS[mano], sig = (o0, p) => V.add(REP.muneca, mv(RM, V.sub(p, mu))); void sig;
  for (let k = 1; k <= 4; k++) pon('metacarpal' + k, RM, mu, REP.muneca);
  const cadena = (dedo, angs, previo) => {
    let M = previo.M, o = previo.o, d = previo.d; const inv = (R) => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]; void inv;
    angs.forEach(([ejeP, a], j) => { const n = `finger${dedo}-${j + 1}`, p = h(n + '.L'), P = V.add(d, mv(M, V.sub(p, o))); const dir = V.uni(mv(M, V.sub(h(n + '.L', 'tail'), p))); const ax = typeof ejeP === 'function' ? ejeP(dir) : ejeP; M = mm(eje(ax, a * Math.PI / 180), M); o = p; d = P; pon(n, M, o, d); });
  };
  const base0 = { M: RM, o: mu, d: REP.muneca };
  for (let f = 0; f < 4; f++) { const a = Q.d[f], dirs = V.sub(h(`finger${f + 2}-2.L`), h(`finger${f + 2}-1.L`)), dd = V.uni(mv(RM, dirs)), rest = Math.asin(clamp(V.dot(dd, NP), -1, 1)) * 180 / Math.PI, cx = V.uni(V.cruz(dd, NP)); cadena(f + 2, [[cx, a[0] - rest * 0.6], [cx, a[1] - 12], [cx, a[2] - 8]], { ...base0, M: mm(eje(NP, Q.sep[f] * Math.PI / 180), RM) }); }
  { // pulgar: cada hueso se lleva a su dirección con el giro más corto
    const SX = V.cruz(DA, NP), sN = V.dot(SX, SI) > 0 ? SX : V.por(SX, -1); let M = RM, o = mu, d = REP.muneca;
    Q.pul.forEach((p, j) => { const n = 'finger1-' + (j + 1), a = h(n + '.L'), P = V.add(d, mv(M, V.sub(a, o))), dir = V.uni(mv(M, V.sub(h(n + '.L', 'tail'), a))); const obj = V.uni(V.add(V.add(V.por(DA, p[0]), NP, p[1]), sN, p[2])); M = mm(deA(dir, obj), M); o = a; d = P; pon(n, M, o, d); });
  }
  if (soloDedos) return DEDOS.map((n) => T[n + '.L']);
  // pierna
  const ms = h('upperleg01.L'), ro = h('lowerleg01.L'), to = h('foot.L'), a1 = V.sub(ro, ms), A1 = V.sub(REP.rodilla, REP.muslo), a2 = V.sub(to, ro), A2 = V.sub(REP.tobillo, REP.rodilla);
  const L1 = mm(estira(A1, hyp(...A1) / hyp(...a1)), deA(a1, A1)), L2 = mm(estira(A2, hyp(...A2) / hyp(...a2)), deA(a2, A2)); for (const n of ['upperleg01', 'upperleg02']) pon(n, L1, ms, REP.muslo); for (const n of ['lowerleg01', 'lowerleg02']) pon(n, L2, ro, REP.rodilla);
  const pd = V.sub(h('toe3-1.L'), to), yaw = Math.atan2(pd[0], pd[2]), PM = eje([0, 1, 0], -yaw); pon('foot', PM, to, REP.tobillo); for (let k = 1; k <= 5; k++) for (let j = 1; j <= 3; j++) if (B.huesos[`toe${k}-${j}.L`]) pon(`toe${k}-${j}`, PM, to, REP.tobillo);
  // mezcla por pesos
  const sal = new Float64Array(m.length), tot = new Float64Array(N);
  for (const [n, w] of Object.entries(B.pesos)) { const t = T[n]; for (let i = 0; i < w.length; i += 2) { const a = w[i], q = w[i + 1], p = [m[a * 3], m[a * 3 + 1], m[a * 3 + 2]], r = t ? V.add(t.d, mv(t.M, V.sub(p, t.o))) : p; tot[a] += q; sal[a * 3] += r[0] * q; sal[a * 3 + 1] += r[1] * q; sal[a * 3 + 2] += r[2] * q; } }
  for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) sal[i * 3 + c] = tot[i] > 0 ? sal[i * 3 + c] / tot[i] : m[i * 3 + c];
  return sal;
}
// Articulaciones de los dedos y giro de cada una en cada gesto, respecto a la mano suelta (mano izquierda).
export function gestos(v) {
  const S = postura(v, { soloDedos: true }), aQ = (m) => { const t = m[0] + m[4] + m[8]; let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; } else if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; } else if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; } else { const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s]; } return q.map((x) => +x.toFixed(4)); };
  const sal = { p: S.map((t) => t.d.map((q) => +q.toFixed(4))), q: {} };
  for (const g in MANOS) sal.q[g] = postura(v, { mano: g, soloDedos: true }).flatMap((t, i) => { const s = S[i].M, inv = [s[0], s[3], s[6], s[1], s[4], s[7], s[2], s[5], s[8]]; return aQ(mm(t.M, inv)); });
  return sal;
}
void mix; void smooth;

// ---------------------------------------------------------------- huesos del juego
// Mismo orden que HUESOS en src/personajes/esqueleto.js
export const H = Object.fromEntries(['cadera', 'espalda', 'pecho', 'cuello', 'cabeza', 'brazoI', 'anteI', 'manoI', 'brazoD', 'anteD', 'manoD', 'musloI', 'piernaI', 'pieI', 'musloD', 'piernaD', 'pieD', 'claviI', 'claviD', 'parpados', 'mandibula', 'ojoI', 'ojoD', 'faldaA', 'faldaT', 'faldaI', 'faldaD'].map((n, i) => [n, i]));
export const CAPA0 = 27, DEDOI0 = 39, DEDOD0 = 54;
const destino = (n) => {
  const s = /\.R$/.test(n) ? 1 : 0, b = n.replace(/\.[LR]$/, ''), L = (a, c) => (s ? c : a); let m;
  if ((m = b.match(/^finger(\d)-(\d)$/))) return (s ? DEDOD0 : DEDOI0) + (m[1] - 1) * 3 + (m[2] - 1);
  if (/^(root|pelvis|spine05)$/.test(b)) return H.cadera; if (/^spine0[43]$/.test(b)) return H.espalda; if (/^(spine0[12]|breast)$/.test(b)) return H.pecho;
  if (/^(clavicle|shoulder01)$/.test(b)) return L(H.claviI, H.claviD); if (/^upperarm/.test(b)) return L(H.brazoI, H.brazoD); if (/^lowerarm/.test(b)) return L(H.anteI, H.anteD); if (/^(wrist|metacarpal)/.test(b)) return L(H.manoI, H.manoD);
  if (/^upperleg/.test(b)) return L(H.musloI, H.musloD); if (/^lowerleg/.test(b)) return L(H.piernaI, H.piernaD); if (/^(foot|toe)/.test(b)) return L(H.pieI, H.pieD);
  if (/^neck0[12]$/.test(b)) return H.cuello; if (/^orbicularis03$/.test(b)) return H.parpados; if (/^(jaw|special04|oris01|oris02|oris06|oris07|tongue)/.test(b)) return n === 'oris06' ? H.cabeza : H.mandibula;
  if (/^eye$/.test(b)) return L(H.ojoI, H.ojoD); return H.cabeza;
};
export const PESOS = (() => { const w = Array.from({ length: N }, () => new Map()); for (const [n, l] of Object.entries(B.pesos)) { const d = destino(n); for (let i = 0; i < l.length; i += 2) w[l[i]].set(d, (w[l[i]].get(d) || 0) + l[i + 1]); } return w; })();

// ---------------------------------------------------------------- subdivisión de Catmull-Clark (caras de 4 lados)
// m = { p: Float64Array, w: [Map], c: [[a,b,c,d]] }
export function subdivide(m) {
  const n = m.p.length / 3, ar = new Map(), K = (a, b) => (a < b ? a * 1e6 + b : b * 1e6 + a), P = (i) => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]], cen = [], p = [], w = [], c = [];
  const mezcla = (l) => { const o = new Map(); for (const [i, q] of l) for (const [h, v] of m.w[i]) o.set(h, (o.get(h) || 0) + v * q); return o; };
  m.c.forEach((f, fi) => { const s = [0, 0, 0]; for (const i of f) { const q = P(i); for (let k = 0; k < 3; k++) s[k] += q[k] / f.length; } cen.push(s); f.forEach((a, k) => { const b = f[(k + 1) % f.length], q = K(a, b); if (!ar.has(q)) ar.set(q, { a, b, f: [] }); ar.get(q).f.push(fi); }); });
  const F = Array.from({ length: n }, () => [0, 0, 0, 0]), E = Array.from({ length: n }, () => [0, 0, 0, 0]), Bo = Array.from({ length: n }, () => [0, 0, 0, 0]);
  m.c.forEach((f, fi) => { for (const i of f) { for (let k = 0; k < 3; k++) F[i][k] += cen[fi][k]; F[i][3]++; } });
  for (const e of ar.values()) { const a = P(e.a), b = P(e.b), h = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; for (const i of [e.a, e.b]) { for (let k = 0; k < 3; k++) E[i][k] += h[k]; E[i][3]++; if (e.f.length < 2) { for (let k = 0; k < 3; k++) Bo[i][k] += h[k]; Bo[i][3]++; } } }
  for (let i = 0; i < n; i++) { const o = P(i), q = [0, 0, 0], v = F[i][3]; for (let k = 0; k < 3; k++) q[k] = Bo[i][3] ? (Bo[i][k] / Bo[i][3] + o[k]) / 2 : v ? (F[i][k] / v + 2 * E[i][k] / E[i][3] + (v - 3) * o[k]) / v : o[k]; p.push(...q); w.push(m.w[i]); }
  const cf = m.c.map((f, fi) => { p.push(...cen[fi]); w.push(mezcla(f.map((i) => [i, 1 / f.length]))); return p.length / 3 - 1; });
  for (const e of ar.values()) { const a = P(e.a), b = P(e.b), q = [0, 0, 0]; for (let k = 0; k < 3; k++) q[k] = e.f.length === 2 ? (a[k] + b[k] + cen[e.f[0]][k] + cen[e.f[1]][k]) / 4 : (a[k] + b[k]) / 2; p.push(...q); w.push(mezcla([[e.a, 0.5], [e.b, 0.5]])); e.i = p.length / 3 - 1; }
  m.c.forEach((f, fi) => f.forEach((a, k) => { const L = f.length; c.push([a, ar.get(K(a, f[(k + 1) % L])).i, cf[fi], ar.get(K(f[(k + L - 1) % L], a)).i]); }));
  return { p: Float64Array.from(p), w, c };
}
// Se queda con las caras cuyo centro cumple la condición y renumera.
export function recorta(m, f) {
  const id = new Map(), p = [], w = [], c = []; for (const q of m.c) { let x = 0, y = 0, z = 0; for (const i of q) { x += m.p[i * 3] / q.length; y += m.p[i * 3 + 1] / q.length; z += m.p[i * 3 + 2] / q.length; } if (!f(x, y, z)) continue; c.push(q.map((i) => { if (!id.has(i)) { id.set(i, w.length); p.push(m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]); w.push(m.w[i]); } return id.get(i); })); }
  return { p: Float64Array.from(p), w, c };
}
export const triangula = (c) => c.flatMap((f) => (f.length === 4 ? [f[0], f[1], f[2], f[0], f[2], f[3]] : f));
export function normales(p, tri) {
  const n = new Float64Array(p.length); for (let t = 0; t < tri.length; t += 3) { const [a, b, c] = [tri[t] * 3, tri[t + 1] * 3, tri[t + 2] * 3], u = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], v = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]], q = V.cruz(u, v); for (const i of [a, b, c]) for (let k = 0; k < 3; k++) n[i + k] += q[k]; }
  for (let i = 0; i < n.length; i += 3) { const l = hyp(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; } return n;
}
