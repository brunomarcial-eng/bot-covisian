// Esculpe los personajes (cuerpos, caras inventadas, ropa, armaduras y pelo) y los guarda ya mallados.
//   cd odisea/tools && npm install && node esculpir.mjs            (todo, medio minuto)
//   node esculpir.mjs cabeza barba                                  (solo las piezas cuyo nombre contenga eso)
// La piel sale de una base anatómica CC0 (tools/base); lo demás se esculpe encima con campos de distancia.
// Sale src/datos/personajes.js: binario comprimido en base64 + índice de piezas.
import { gzipSync } from 'node:zlib';
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { serialize, deserialize } from 'node:v8';
import { tmpdir, availableParallelism } from 'node:os';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import { clamp, mix, smooth, smin, smax, elipsoide, capsula, espejo, union, ruido, fbm, gradiente, mallar } from './sdf.mjs';
import { forma, postura, hueso, CARAS as MALLA, PESOS, H, CAPA0, DEDOI0, REP, DA, NP, V, subdivide, recorta, triangula, normales } from './humano.mjs';
import { campo, alisa, lector } from './campo.mjs';
import { base, bucles, junta, aligera, azar } from './pelo.mjs';
import { CARAS } from './caras.mjs';
import { leePiel } from './piel.mjs';

await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
const PIEL = 0, PELO = 1, TELA = 2, TELA2 = 3, CUERO = 4, BRONCE = 5, OJO = 6, HUESO = 7, ESCAMAS = 8, ORO = 9; // orden de la paleta en src/personajes/modelo.js

// ------------------------------------------------------------------ cuerpos
const FORMA = Object.fromEntries(Object.entries(CARAS).map(([k, f]) => [k, forma(f)]));
const CUERPO = Object.fromEntries(Object.entries(FORMA).map(([k, v]) => [k, postura(v)]));
const triCuerpo = triangula(MALLA.body);
// Musculatura de la pierna: gemelos, sóleo, tendón de Aquiles, tibial, rótula y vastos, alrededor del eje de cada altura
const EJE = (() => { const s = Array.from({ length: 36 }, () => [1e9, -1e9, 1e9, -1e9]), p = CUERPO.a; for (const i of new Set(MALLA.body.flat())) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; if (x < 0.01 || y < 0.06 || y > 0.76) continue; for (const k of [-1, 0, 1]) { const q = s[Math.floor(y / 0.02) + k - 2]; if (q) { q[0] = Math.min(q[0], x); q[1] = Math.max(q[1], x); q[2] = Math.min(q[2], z); q[3] = Math.max(q[3], z); } } } return s.map((q) => [(q[0] + q[1]) / 2, (q[2] + q[3]) / 2]); })();
const relievePierna = (x, y, z, fino) => {
  if (y < 0.085 || y > 0.72) return 0; const s = clamp(y / 0.02 - 2.5, 0, 34.99), k = Math.floor(s), e = EJE[k], e2 = EJE[k + 1], f = Math.atan2(Math.abs(x) - mix(e[0], e2[0], s - k), z - mix(e[1], e2[1], s - k));
  const g = (c, a) => { let d = Math.abs(f - c); if (d > Math.PI) d = 2 * Math.PI - d; return Math.exp(-((d / a) ** 2)); }, B = (a, b, c, d) => smooth(a, b, y) * smooth(d, c, y), H1 = (c, a) => Math.exp(-(((y - c) / a) ** 2)), P = Math.PI; // f: 0 delante, positivo por fuera
  if (fino) return 0.0010 * g(P, 0.28) * B(0.10, 0.13, 0.20, 0.27) + 0.0016 * g(-0.12, 0.14) * B(0.15, 0.20, 0.40, 0.45) - 0.0015 * g(1.05, 0.12) * B(0.18, 0.24, 0.36, 0.42) - 0.0016 * g(P, 0.10) * B(0.31, 0.35, 0.42, 0.47) + 0.0007 * g(-1.45 + 0.30 * Math.sin(y * 23), 0.045) * B(0.12, 0.16, 0.36, 0.44) + 0.0006 * g(1.8 + 0.22 * Math.sin(y * 31), 0.04) * B(0.10, 0.14, 0.26, 0.32);
  return 0.0095 * g(-2.45, 0.60) * B(0.280, 0.335, 0.400, 0.480) + 0.0075 * g(2.55, 0.52) * B(0.300, 0.355, 0.410, 0.480) - 0.0045 * g(P, 0.22) * B(0.30, 0.34, 0.42, 0.47) + 0.0035 * g(1.75, 0.5) * B(0.16, 0.22, 0.29, 0.35) + 0.0035 * g(-1.8, 0.5) * B(0.15, 0.20, 0.26, 0.32) - 0.0065 * (g(2.25, 0.42) + g(-2.25, 0.42)) * B(0.088, 0.115, 0.16, 0.25)
    + 0.0035 * g(0.55, 0.45) * B(0.20, 0.27, 0.38, 0.45) - 0.0022 * g(-0.75, 0.4) * B(0.14, 0.20, 0.38, 0.44) + 0.0045 * g(0, 0.5) * H1(0.515, 0.028) + 0.0028 * g(0, 0.3) * H1(0.455, 0.020) - 0.0045 * (g(0.95, 0.35) + g(-0.95, 0.35)) * H1(0.495, 0.030) + 0.0065 * g(-0.8, 0.5) * B(0.525, 0.56, 0.61, 0.70) + 0.0045 * g(0.9, 0.5) * B(0.55, 0.60, 0.65, 0.71) - 0.0055 * g(P, 0.35) * H1(0.505, 0.035);
};
const musculo = (p, idx, fino) => { const n = normales(p, idx); for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i]) < 0.3) { const d = relievePierna(p[i], p[i + 1], p[i + 2], fino); if (d) for (let k = 0; k < 3; k++) p[i + k] += n[i + k] * d * 1.5; } return p; };
musculo(CUERPO.a, triCuerpo, false);
// Caras: vienen esculpidas de tools/piel sobre el modelo anatómico MHR; cada una trae malla, pesos, textura y medidas
const LISTA = leePiel(), siete = !!process.env.SIETE, K = siete ? ['a', 'g', 'h'] : ['a', 'b', 'c', 'd', 'e', 'f'];
const campos = isMainThread ? (() => {
  const q = { cuerpo: campo(CUERPO.a, triCuerpo, [-0.02, -0.02, -0.20], [0.66, 1.86, 0.26], 0.004) }; q.suave = alisa(q.cuerpo, 1.1); q.liso = alisa(q.cuerpo, 3.4); q.muyLiso = alisa(q.cuerpo, 6);
  for (const k of K) { const c = LISTA['cara_' + k]; q['cab_' + k] = alisa(campo(c.pos, c.idx, [-0.01, 1.42, -0.12], [0.13, 1.83, 0.20], 0.0028, 0.02), 0.8); }
  return q;
})() : workerData;
const F = Object.fromEntries(Object.entries(campos).map(([k, c]) => [k, lector(c)]));
const cu = F.cuerpo, su = F.suave, li = F.liso, ml = F.muyLiso;

// ------------------------------------------------------------------ ropa y armadura
const ho = REP.hombro, co = REP.codo, mu = REP.muneca, dB = V.uni(V.sub(co, ho));
const tBrazo = (ax, y) => (ax - ho[0]) * dB[0] + (y - ho[1]) * dB[1]; // distancia a lo largo del brazo desde el hombro
const cresta = (v) => 1 - Math.abs(v) * 2; // pliegue: lomo afilado y valle ancho
const zc = (y) => mix(0.030, 0.012, smooth(1.05, 0.75, y)); // centro del tronco (el vientre va adelantado)
const cono = (extra, plie) => (x, y, z) => { // falda
  const t = clamp((1.03 - y) / 0.51, 0, 1), c = zc(y), a = Math.atan2(x, z - c), rx = mix(0.158, 0.236, Math.pow(t, 0.72)) + extra, rz = mix(0.114, 0.200, Math.pow(t, 0.75)) + extra;
  let r = Math.hypot(x / rx, (z - c) / rz); const e = (r - 1) * Math.min(rx, rz) * 1.08; if (!plie || Math.abs(e) > 0.06) return e * 0.85;
  const w = 0.55 * Math.sin(a * 3 + 1.1) + 0.35 * Math.sin(a * 5 + y * 3.1) + 0.5 * ruido(a * 1.7, y * 2.2, 3); const on = Math.sin(a * 13 + w * 2.2) * 0.62 + Math.sin(a * 21 + w * 3.1 + y * 2) * 0.28 + Math.sin(a * 34 + w * 2) * 0.16;
  return (e - plie * (0.0030 + 0.0165 * smooth(0.05, 1, t)) * on - 0.004 * plie * ruido(x * 16, y * 9, z * 16)) * 0.8;
};
const falda = cono(0, 1), faldaLisa = cono(0.004, 0);
const bajo = (x, z) => 0.525 + 0.012 * Math.sin(Math.atan2(x, z) * 5 + 1) + 0.006 * Math.sin(Math.atan2(x, z) * 13);
const escote = (x, y, z) => elipsoide([0, 1.556, 0.040], [0.092, 0.098, 0.098])(x, y, z);
const arrugas = (x, y, z) => { // tela del torso: caída desde los hombros, ablusado sobre el cinto y tensiones
  const a = Math.atan2(x, z - 0.01), cin = smooth(0.13, 0.0, y - 1.035) * smooth(-0.01, 0.015, y - 1.03), w = 1.4 * ruido(x * 7 + 3, y * 5, z * 7);
  const v = cresta(ruido(a * 4.6 + w * 0.6, y * 2.3 + w * 0.5, 1.5)), d = cresta(ruido(a * 3 + y * 7 + w, y * 3 - a * 1.5, 7.2));
  const u = cresta(ruido(y * 11 + x * x * 46 + 0.4 * w, x * 2.2, 4.1)) * smooth(0.02, 0.06, z) * smooth(1.20, 1.30, y) * smooth(1.50, 1.42, y); // seno de tela que cuelga entre los hombros
  const ce = smooth(0.040, 0.022, Math.abs(y - 1.024)); // el cinto la aprieta
  return (0.0078 * v * smooth(1.47, 1.30, y) + 0.0042 * d + 0.0045 * u + 0.013 * cin + 0.0052 * cin * Math.sin(a * 24 + w * 3) + 0.0018 * ruido(x * 30, y * 22, z * 30)) * (1 - ce) - 0.004 * ce + 0.0016 * smooth(0.013, 0.009, escote(x, y, z));
};
let AJ = 0; // 1: la manga va recogida bajo la hombrera
const cuerpoTela = (x, y, z) => {
  const ax = Math.abs(x), t = tBrazo(ax, y), man = smooth(0.02, 0.15, t) * smooth(0.17, 0.21, ax); let d = li(x, y, z) - 0.0105;
  if (d > 0.05) return d; const g = arrugas(x, y, z) * (1 - man) + man * (0.011 + 0.013 * smooth(0.03 + 0.06 * AJ, 0.15, t) * (1 - 0.3 * AJ) + (0.0075 - 0.004 * AJ) * cresta(ruido(t * 9 + x * 3, Math.atan2(z, y - 1.3) * 2.7, 5)) * smooth(0.0, 0.1, t) + 0.0035 * cresta(ruido(t * 26 + x * 6, Math.atan2(z, y - 1.3) * 1.6, 9)) + 0.002 * ruido(x * 34, y * 34, z * 34) + 0.0016 * smooth(0.016, 0.012, 0.152 - t)); return d - g * 0.9;
};
const corteManga = (x, y, z) => tBrazo(Math.abs(x), y) - 0.158 - 0.005 * Math.sin(Math.atan2(z, y - 1.32) * 3 + 1) - 0.002 * Math.sin(Math.atan2(z, y - 1.32) * 8);
const tunicaSolida = (x, y, z) => {
  let d = smax(cuerpoTela(x, y, z), 0.96 - y, 0.03); d = smax(d, Math.min(corteManga(x, y, z), Math.abs(x) - 0.215), 0.005);
  const f = smax(falda(x, y, z), Math.max(y - 1.035, bajo(x, z) - y), 0.008), h = Math.abs(y - 1.024); d = smin(d, f, 0.028); if (h < 0.05) d = smax(d, ml(x, y, z) - 0.0140 - 2.0 * Math.max(0, h - 0.023), 0.004); // el cinto la ciñe por fuera
  return smax(d, -escote(x, y, z), 0.008);
};
const tunica = (x, y, z) => {
  let d = tunicaSolida(x, y, z); if (y < 0.88) d = smax(d, -(falda(x, y, z) + 0.0105), 0.003);
  const t = tBrazo(Math.abs(x), y); return t > 0.07 && Math.abs(x) > 0.205 ? smax(d, -(cuerpoTela(x, y, z) + 0.0098 + 0.02 * Math.max(smooth(0.115, 0.07, t), smooth(0.235, 0.205, Math.abs(x)))), 0.003) : d;
};
// Bajo la coraza solo se conserva lo que asoma: así no la atraviesa al moverse ni de lejos
const tunicaBajo = (x, y, z) => { AJ = 1; const d = tunica(x, y, z); AJ = 0; return y > 1.03 ? smax(d, -(corazaEscamas(x, y, z) + 0.0045), 0.002) : d; };
// Coraza
const sisa = (x, y, z) => capsula([0.214, 1.400, 0.004], [0.37, 1.215, 0.0], 0.076, 0.092)(Math.abs(x), y, z);
const cuelloHueco = (x, y, z) => elipsoide([0, 1.560, 0.034], [0.108, 0.112, 0.104])(x, y, z);
const corazaBase = (extra) => (x, y, z) => {
  const s = sisa(x, y, z), c = cuelloHueco(x, y, z), lab = 0.0045 * Math.max(smooth(0.014, 0.004, s), smooth(0.014, 0.004, c), 0); // reborde
  let d = mix(li(x, y, z), ml(x, y, z), 0.45) - 0.0215 - extra - lab; if (y < 1.25) d = smin(d, cuerpoTela(x, y, z) - 0.004, 0.012); d = smax(d, 1.028 - y, 0.004); d = smax(d, -c, 0.006); return Math.max(smax(d, -s, 0.006), Math.abs(x) - 0.228 - 0.05 * smooth(1.30, 1.38, y));
};
const corazaPlacas = (x, y, z) => { // láminas solapadas en el vientre y peto repujado
  const alt = 0.054, v = (y - 0.998 + 0.010 * Math.cos(x * 9)) / alt, f = v - Math.floor(v), faja = y < 1.225 ? (0.0060 * (1 - smooth(0.08, 1.0, f)) + 0.0016 * smooth(0.22, 0.14, f)) * smooth(0, 0.08, f) : 0;
  let d = corazaBase(faja)(x, y, z); if (y > 1.19) d = smin(d, smax(corazaBase(0.0085)(x, y, z), 1.232 - y - 0.7 * x * x, 0.007), 0.003);
  const ax = Math.abs(x); if (y > 1.22) { const s = sisa(x, y, z), c = cuelloHueco(x, y, z), m = Math.min(s, c); d -= 0.0016 * smooth(0.0042, 0.0008, Math.abs(m - 0.024)) + 0.0016 * smooth(0.0042, 0.0008, Math.abs(m - 0.034)); // cordones que siguen cuello y sisas
    if (z > 0.02) { const p = 1.262 + 0.022 * smooth(0.03, 0.0, ax) + 1.1 * (ax - 0.075) ** 2; d -= 0.0055 * smooth(0.0, 0.055, y - p) * smooth(0.125, 0.06, Math.hypot(ax - 0.078, y - 1.345)) - 0.0014 * smooth(0.012, 0.0, Math.abs(y - p)) * smooth(0.14, 0.10, ax); } } return d; // volumen del pecho
};
const corazaEscamas = corazaBase(0.004);
const hombreras = espejo((x, y, z) => { // tres láminas articuladas sobre el hombro
  const t = tBrazo(x, y); let r = 1e9; for (const [a, b, e] of [[-0.075, 0.022, 0.0310], [0.008, 0.062, 0.0285], [0.048, 0.100, 0.0265]]) { const d = ml(x, y, z) - e - 0.0035 * smooth(b - 0.014, b - 0.003, t); r = Math.min(r, smax(Math.max(d, -(d + 0.0055)), Math.max(a - t, t - b), 0.003)); }
  const c = elipsoide([0.215, 1.440, 0.006], [0.112, 0.112, 0.114])(x, y, z); return smax(smax(r, c, 0.004), 0.118 - x, 0.004);
});
const tiras = (x, y, z) => { // faldellín de tiras de cuero
  const a = Math.atan2(x, z - zc(y)), n = 21, k = Math.floor(a / (2 * Math.PI) * n), u = a / (2 * Math.PI) * n - k - 0.5, h = Math.sin(k * 12.9898) * 43758.5453, az = h - Math.floor(h), s = faldaLisa(x, y, z) - 0.0195 - 0.004 * az + 0.012 * u * u, b = 0.735 + 0.022 * az + 0.05 * u * u;
  let d = Math.max(s, -(s + 0.0048)); d = Math.max(d, y - 1.02); d = smax(d, b - y, 0.004); return smax(d, (Math.abs(u) - 0.455) * 0.046, 0.0022);
};
const cinto = (sep) => (x, y, z) => { // correa con dos cordones, bajo la que mueren coraza y túnica
  const h = Math.abs(y - 1.026), b = sep ? mix(li(x, y, z), ml(x, y, z), 0.45) - sep : ml(x, y, z) - 0.0215, d = b - 0.0018 * smooth(0.005, 0.0, Math.abs(h - 0.0205)), c = smax(smax(d, h - 0.026, 0.004), -(d + 0.012), 0.002); if (z < 0) return c;
  const heb = Math.hypot(x, y - 1.026); return smin(c, smax(d - 0.0055 + 0.0022 * smooth(0.004, 0.0, Math.abs(heb - 0.017)), heb - 0.028, 0.004), 0.003);
};
const grebas = espejo((x, y, z) => { // espinillera batida que copia la pantorrilla
  if (y > 0.62) return 0.1; const top = 0.545 + 0.018 * smooth(0.045, 0, Math.abs(x - 0.110)), ab = z + 0.020 - 0.012 * smooth(0.2, 0.4, y), lab = 0.0032 * Math.max(smooth(0.012, 0.003, top - y), smooth(0.012, 0.003, y - 0.118), smooth(0.012, 0.003, ab)), d = li(x, y, z) - 0.0085 - lab - 0.0024 * smooth(0.007, 0, Math.abs(x - 0.112 - 0.01 * (0.3 - y))) * smooth(0.1, 0.2, y);
  return smax(smax(Math.max(d, -(d + 0.0058)), Math.max(y - top, 0.118 - y), 0.003), -ab, 0.003);
});
const correas = espejo((x, y, z) => { if (y > 0.6) return 0.1; const d = su(x, y, z) - 0.0052; let q = 1e9; for (const h of [0.17, 0.31, 0.44]) q = Math.min(q, Math.abs(y - h - 0.02 * z) - 0.0075); return smax(d, q, 0.003); });
const muneq = espejo((x, y, z) => {
  const r = V.sub([x, y, z], co), t = V.dot(r, DA) / 0.2593; if (t < 0.2 || t > 1.05) return 0.05; const p = V.add(r, DA, -V.dot(r, DA)), a = Math.atan2(p[2], V.dot(p, NP)); // cordón cruzado por la cara interna
  const c = Math.min(Math.abs(Math.sin(t * 34 + a * 1.6)), Math.abs(Math.sin(t * 34 - a * 1.6))) , cor = smooth(1.0, 0.75, Math.abs(a)) * smooth(0.28, 0.08, c) * 0.0022, bor = 0.0016 * smooth(0.02, 0.008, Math.min(Math.abs(t - 0.385), Math.abs(t - 0.915)));
  const d = su(x, y, z) - 0.0048 - cor - bor + 0.0005 * ruido(x * 120, y * 120, z * 120); return smax(d, Math.max(0.36 - t, t - 0.94) * 0.2593, 0.002);
});
const sandalias = espejo((x, y, z) => {
  if (y > 0.22) return 0.1; const suela = smax(smax(li(x, 0.026, z) - 0.0045, y - 0.0125, 0.003), -0.0075 - y, 0.003); const d = su(x, y, z) - 0.0034; let q = 1e9;
  for (const [zz, inc] of [[0.098, 0.25], [0.052, 0.55], [0.008, 0.85]]) q = Math.min(q, Math.abs(z - zz + (y - 0.05) * inc) - 0.0070);
  q = Math.min(q, Math.max(Math.abs(x - 0.116 - (z - 0.05) * 0.10) - 0.0055, 0.0 - z, z - 0.11)); let s = smax(d, Math.max(q, y - 0.150 + z * 0.18), 0.002); for (const h of [0.108, 0.148]) s = Math.min(s, smax(d, Math.abs(y - h + z * 0.18) - 0.0062, 0.002)); return Math.min(suela, Math.max(s, -y));
});

// ------------------------------------------------------------------ cascos (diseños propios sobre tipología de la Edad del Bronce)
const CZ = 0.036, domo = (r) => elipsoide([0, 1.690, CZ - 0.002], [0.0885 + r, 0.108 + r, 0.1155 + r]);
const bordeCasco = (x, y, z) => mix(1.612, 1.690 + 0.008 * smooth(0.05, 0, Math.abs(x)), smooth(-0.045, 0.055, z - 0.010 - CZ)) - y; // >0 fuera del casco por abajo
const cascoTroyano = (alto) => {
  const s = domo(0.006), pico = capsula([0, 1.785, CZ - 0.014], [0, 1.828 + alto, CZ - 0.024], 0.030, 0.0085);
  const carr = espejo((x, y, z) => { // carrilleras pegadas a la cara
    const lz = z - CZ - 0.018, ly = y - 1.655; if (x < 0.03 || Math.abs(ly + 0.03) > 0.12) return 0.05; const w = mix(li(x, y, z), ml(x, y, z), 0.6) - 0.0135, f = (Math.hypot((lz - 0.022 + 0.05 * ly) / (0.034 - 0.10 * Math.max(0, -ly - 0.03)), (ly + 0.030) / 0.078) - 1) * 0.030;
    return smax(Math.abs(w - 0.0022 * smooth(0.0, -0.006, f) * smooth(-0.014, -0.004, f)) - 0.0030, f, 0.003);
  });
  return (x, y, z) => {
    let d = smin(s(x, y, z), pico(x, y, z), 0.03); const e = bordeCasco(x, y, z), sd = s(x, y, z); d = smax(Math.max(d, -(d + 0.0085)), e, 0.003);
    const cerco = smax(Math.abs(sd - 0.0005) - 0.0045, Math.abs(e + 0.0085) - 0.0085, 0.003); d = smin(d, cerco, 0.002); const banda = smax(Math.abs(sd) - 0.0028, Math.abs(e + 0.030) - 0.0022, 0.001); d = smin(d, banda, 0.002);
    const nervio = smax(sd - 0.0062, Math.max(Math.abs(x) - 0.0045, e), 0.002); d = smin(d, nervio, 0.005); return Math.min(d, carr(x, y, z));
  };
};
const portaPenacho = (x, y, z) => { const cy = 1.698, cz = CZ - 0.008, r = Math.hypot(y - cy, z - cz), a = Math.atan2(z - cz, y - cy); return smax(Math.max(Math.abs(x) - 0.0075, Math.abs(r - 0.130) - 0.011), Math.max(-2.2 - a, a - 0.62) * 0.12, 0.003); };
const cuernos = espejo((x, y, z) => { let d = 1e9, ant = [0.055, 1.755, CZ + 0.028]; for (let i = 1; i <= 9; i++) { const t = i / 9, p = [0.055 + 0.075 * Math.sin(t * 1.9), 1.755 + 0.122 * t * t + 0.03 * t, CZ + 0.028 + 0.05 * t]; d = smin(d, capsula(ant, p, mix(0.0165, 0.0035, t - 1 / 9), mix(0.0165, 0.0035, t))(x, y, z), 0.004); ant = p; } return d; });
const cascoColmillos = (x, y, z) => { // casco de colmillos de jabalí (Ilíada, canto X)
  const s = domo(0.010)(x, y, z), a = Math.atan2(x, z - CZ), e = bordeCasco(x, y, z), v = (y - 1.612) / 0.034, fila = Math.floor(v), fy = v - fila, n = Math.round(21 - fila * 1.6), u = ((a / (2 * Math.PI) * n + (fila % 2) * 0.5) % 1 + 1) % 1, cu2 = Math.abs(u - 0.5 + 0.10 * Math.sin(fy * 3.1) * (fila % 2 ? 1 : -1)) * 2;
  const placa = 0.0058 * Math.sqrt(Math.max(0, 1 - cu2 * cu2 * 1.05)) * smooth(0, 0.14, fy) * smooth(1, 0.84, fy); let d = s - placa; d = Math.max(d, -(s + 0.010), e); return Math.min(d, elipsoide([0, 1.810, CZ - 0.002], [0.020, 0.018, 0.020])(x, y, z));
};
const fieltro = (x, y, z) => { const s = domo(0.010)(x, y, z), e = bordeCasco(x, y, z); return smax(Math.max(s - 0.0035, -(s + 0.012)), Math.abs(e + 0.002) - 0.0065, 0.003); };
// Tracia: gorro de piel de zorro con orejeras (alopecis), botas altas de piel vuelta y corona de laurel de oro
const vello = (x, y, z, k) => k * (Math.abs(ruido(x * 80, y * 16, z * 80)) * 0.8 + 0.5 * ruido(x * 230, y * 34, z * 230));
const gorro = (x, y, z) => {
  const s = domo(0.0145)(x, y, z), pico = capsula([0, 1.775, CZ - 0.020], [0, 1.812, CZ - 0.088], 0.056, 0.026)(x, y, z), a = Math.atan2(Math.abs(x), z - CZ), e = mix(1.700, 1.628, smooth(0.75, 1.15, a)) - y; let d = smin(s, pico, 0.035) - vello(x, y, z, 0.0050); d = smax(Math.max(d, -(d + 0.012)), e, 0.004);
  const vuelta = smax(Math.abs(s - 0.001) - 0.0075 - vello(x, y, z, 0.0030), Math.abs(e + 0.012) - 0.013, 0.005); d = smin(d, vuelta, 0.003); // vuelta de piel en el borde
  const ax = Math.abs(x); if (y < 1.70 && y > 1.40) { const l = mix(li(ax, y, z), ml(ax, y, z), 0.7) - 0.013, tr = smooth(1.62, 1.47, y), an = Math.hypot((z - CZ + 0.022 - 0.012 * tr) / mix(0.036, 0.016, tr), 1) - 1, cola = smax(Math.abs(l - 0.004) - 0.0050 - vello(x, y, z, 0.0032), Math.max((Math.abs(z - CZ + 0.020 - 0.018 * tr) - mix(0.034, 0.012, tr)), 1.468 - y, y - 1.665), 0.005); void an; if (ax > 0.03) d = Math.min(d, cola);
    const nuca = smax(Math.abs(l - 0.004) - 0.0055 - vello(x, y, z, 0.0036), Math.max(z + 0.012, ax - 0.066, 1.515 - y, y - 1.665), 0.006); d = Math.min(d, nuca); }
  return d;
};
const botas = espejo((x, y, z) => {
  if (y > 0.5) return 0.1; const bo = 0.395 + 0.020 * Math.sin(Math.atan2(z, x - 0.12) * 3 + 1), arr = 0.0016 * Math.sin(y * 95 + 3 * ruido(x * 30, y * 9, z * 30)) * smooth(0.30, 0.12, y), d = mix(su(x, y, z), li(x, y, z), 0.6) - 0.0075 - arr; let r = smax(d, y - bo, 0.004);
  const suela = smax(smax(li(x, 0.026, z) - 0.0070, y - 0.0080, 0.003), -0.0085 - y, 0.003); r = Math.min(smax(r, -0.002 - y, 0.003), suela); let q = 1e9; for (const h of [0.105, 0.165, 0.225, 0.285]) q = Math.min(q, Math.abs(y - h - 0.05 * Math.sin((z + x) * 22)) - 0.0050); r = Math.min(r, smax(d - 0.0040, q, 0.002)); // cordones
  const piel = smax(d - 0.0075 - vello(x, y, z, 0.0045), Math.abs(y - bo + 0.022) - 0.026, 0.006); return smin(r, piel, 0.003);
});
const corona = (x, y, z) => { // dos ramas de hojas que se juntan sobre la frente
  const ax = Math.abs(x), a = Math.atan2(ax, z - CZ), yy = 1.716 - 0.020 * a * 0.5, n = 13, k = Math.max(0, Math.min(n - 1, Math.floor(a / Math.PI * n))); let d = 1e9; const E = (t) => { const s = Math.sin(t), c = Math.cos(t); return [0.0985 * s, 1.716 - 0.010 * t, CZ - 0.002 + 0.1255 * c]; };
  for (let i = Math.max(0, k - 2); i <= Math.min(n - 1, k + 2); i++) for (const h of [-1, 0, 1]) { const t = (i + 0.5 + h * 0.2) / n * Math.PI, p = E(t), q = E(Math.max(0, t - 0.20)), dir = V.uni(V.sub(q, p)), up = [0, 1, 0], ou = V.uni([p[0], 0, p[2] - CZ]), dd = V.uni(V.add(V.add(dir, up, h * 0.75), ou, 0.10 + 0.12 * Math.abs(h))), la = V.uni(V.cruz(dd, ou)), r = V.sub([ax, y, z], V.add(p, dd, 0.017)), u = V.dot(r, dd), v = V.dot(r, la), w = V.dot(r, V.uni(V.cruz(la, dd))); if (Math.abs(u) > 0.04) continue; const an = 0.0088 * Math.sqrt(Math.max(0.02, 1 - (u / 0.0215) ** 2)); d = Math.min(d, smax(Math.max(Math.abs(v) - an, Math.abs(u) - 0.0215) * 0.7, Math.abs(w - 6 * v * v) - 0.0013, 0.0008)); }
  const c = E(a); void yy; return Math.min(d, Math.hypot(ax - c[0], y - c[1], z - c[2]) - 0.0024);
};

// La isla del loto: guirnalda de flores, máscara de madera de los guardianes y la de Leteo, con su corona de pétalos
const petalo = (c, eje, ra, abre, largo, an) => { const d = V.uni(V.add(V.por(eje, Math.cos(abre)), ra, Math.sin(abre))), la = V.uni(V.cruz(eje, ra)), no = V.cruz(la, d), m = V.add(c, d, largo * 0.55); return (x, y, z) => { const p = [x - m[0], y - m[1], z - m[2]], u = V.dot(p, d) / largo, v = V.dot(p, la), w = V.dot(p, no); if (Math.abs(u) > 1.4 || Math.abs(v) > an * 3) return Math.hypot(...p) - largo * 0.9; const a = an * Math.sqrt(Math.max(0.01, 1 - (u / 0.60) ** 2)) * mix(1, 0.72, smooth(-0.2, 0.6, u)); return smax(Math.max(Math.abs(v) - a, (Math.abs(u) - 0.60) * largo) * 0.75, Math.abs(w - 14 * v * v * (1 - u) + 0.05 * largo * u) - 0.0011, 0.0008); }; };
const florDe = (c, eje, r) => { const e = V.uni(eje), a = V.uni(V.cruz(e, Math.abs(e[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), b = V.cruz(e, a), P = []; for (const [n, ab, l, w, f] of [[7, 1.15, 1, 0.42, 0], [6, 0.72, 0.92, 0.40, 0.5], [4, 0.30, 0.72, 0.36, 0.2]]) for (let i = 0; i < n; i++) { const t = (i + f) / n * Math.PI * 2; P.push(petalo(c, e, V.add(V.por(a, Math.cos(t)), b, Math.sin(t)), ab, r * l, r * w)); } return (x, y, z) => { if (Math.hypot(x - c[0], y - c[1], z - c[2]) > r * 1.7) return Math.hypot(x - c[0], y - c[1], z - c[2]) - r * 1.3; let d = Math.hypot(x - c[0] - e[0] * r * 0.12, y - c[1] - e[1] * r * 0.12, z - c[2] - e[2] * r * 0.12) - r * 0.22; for (const p of P) d = Math.min(d, p(x, y, z)); return d; }; };
const aroG = (t) => [0.0985 * Math.sin(t), 1.722 - 0.012 * Math.abs(t) + 0.004 * Math.sin(t * 3), CZ - 0.002 + 0.1255 * Math.cos(t)], FLORES = [0, 0.62, -0.62, 1.25, -1.25, 1.95, -1.95, 2.7, -2.7].map((t, i) => { const p = aroG(t); return florDe(V.add(p, [Math.sin(t), 0.35, Math.cos(t)], 0.004), [Math.sin(t), 0.55, Math.cos(t)], i ? 0.0215 : 0.0270); });
const flores = (x, y, z) => { let d = 1e9; for (const f of FLORES) d = Math.min(d, f(x, y, z)); return d; }, HOJAS_G = Array.from({ length: 22 }, (_, i) => { const t = (i + 0.5) / 22 * Math.PI * 2 - Math.PI, p = aroG(t), s = i % 2 ? 1 : -1; return petalo(p, V.uni([Math.cos(t) * s, 0.25 * (i % 3 - 1), -Math.sin(t) * s]), V.uni([Math.sin(t), 0.5 - (i % 3) * 0.45, Math.cos(t)]), 0.55, 0.030, 0.0085); });
const verdes = (x, y, z) => { const a = Math.atan2(x, z - CZ), c = aroG(a); let d = Math.hypot(x - c[0], y - c[1], z - c[2]) - 0.0042 - 0.001 * Math.sin(a * 60 + y * 900); for (const f of HOJAS_G) d = Math.min(d, f(x, y, z) - 0.0012); return d; }, guirnalda = (x, y, z) => Math.min(flores(x, y, z), verdes(x, y, z));
const MC = [0, 1.652, CZ - 0.004], maskO = (ax, y, g) => { const h = y - 1.650, w = h > 0 ? 0.099 + g * 0.012 : 0.099 - 0.030 * smooth(0, -0.135, h), H = h > 0 ? 0.142 + g * 0.018 : 0.146 + g * 0.030; return (Math.pow(Math.pow(ax / w, 2.4) + Math.pow(Math.abs(h) / H, 2.4), 1 / 2.4) - 1) * 0.10; };
const ojoM = (ax, y) => { const u = (ax - 0.0385) * 0.985 + (y - 1.6830) * 0.17, v = (y - 1.6830) * 0.985 - (ax - 0.0385) * 0.17; return [u, v, v - 34 * u * u * 0.9 + 0.0040]; }; // párpado caído: la rendija es un arco hacia abajo
const cejaM = (ax, y) => y - 1.7165 - 0.012 * Math.sin(clamp((ax - 0.010) / 0.080, 0, 1) * Math.PI * 0.8), labio = (ax, y) => y - 1.5790 - 7.5 * ax * ax * smooth(0, 0.03, ax);
const mascara = (g) => (x, y, z) => { // rostro sereno de madera encalada: ojos entornados y sonrisa arcaica. g 0: guardianes; 1: Leteo
  if (z < CZ - 0.012) return Math.max(0.03, CZ - z); const ax = Math.abs(x), s = elipsoide(MC, [0.112 + g * 0.008, 0.170 + g * 0.02, 0.150])(x, y, z), o = maskO(ax, y, g); let r = 0; const [u, v, w] = ojoM(ax, y), eo = Math.hypot(u / 0.0275, v / 0.0165);
  r += 0.0085 * smooth(1.15, 0.35, eo) - 0.0030 * smooth(0.35, 0, Math.abs(eo - 1.25)); r += 0.0024 * smooth(0.0030, 0, Math.abs(w - 0.0042)) * smooth(0.0290, 0.0240, Math.abs(u)); // globo, cuenca y borde del párpado
  r += 0.0058 * smooth(0.0095, 0.0010, Math.abs(cejaM(ax, y))) * smooth(0.090, 0.070, ax);
  const tn = clamp((1.716 - y) / 0.092, 0, 1), an = mix(0.0068, 0.0150, tn ** 2.2); r += (y < 1.735 && y > 1.612 ? mix(0.0065, 0.0270, tn ** 1.25) * smooth(an + 0.0085, an - 0.0055, ax) * smooth(1.6120, 1.6265, y) * smooth(1.735, 1.710, y) : 0); r += 0.0045 * smooth(0.011, 0.002, Math.hypot(ax - 0.0155, (y - 1.6265) * 1.1)); // nariz recta y aletas
  const l = labio(ax, y), lw = smooth(0.0335, 0.0200, ax); r += (0.0072 * smooth(0.0085, 0, Math.abs(l - 0.0062 + 0.0022 * smooth(0.007, 0, ax))) + 0.0082 * smooth(0.0105, 0, Math.abs(l + 0.0078))) * lw; r -= 0.0045 * smooth(0.0022, 0, Math.abs(l)) * smooth(0.0350, 0.0300, ax); r += 0.0060 * smooth(0.040, 0.0, Math.hypot(ax - 0.052, (y - 1.628) * 1.1)) + 0.0065 * smooth(0.026, 0, Math.hypot(ax, y - 1.533)); r += 0.0005 * fbm(x * 40, y * 9, z * 40, 3); // labios, pómulos y barbilla
  let d = smax(Math.max(s - r, -(s + 0.0065)), o, 0.004); d = smax(d, -Math.max(Math.abs(w) - 0.0024, Math.abs(u) - 0.0215), 0.0012); d = Math.max(d, CZ + 0.030 - z - 0.02 * smooth(1.70, 1.78, y));
  return Math.min(d, crestaM[g](x, y, z)); };
const abanico = (n, a0, l, w, c, inc) => { const P = []; for (let i = 0; i < n; i++) { const t = (i / (n - 1) - 0.5) * a0, r = V.uni([Math.sin(t), Math.cos(t), inc]); P.push(petalo(V.add(c, [Math.sin(t) * 0.080, (Math.cos(t) - 1) * 0.10, 0], 1), r, [0, 0, 1], 0.10, l * (1 - 0.22 * Math.abs(t)), w)); } return (x, y, z) => { let d = 1e9; for (const p of P) d = Math.min(d, p(x, y, z)); return d - 0.0021; }; };
const crestaM = [abanico(5, 1.15, 0.062, 0.0165, [0, 1.770, CZ + 0.088], -0.05), union(abanico(11, 2.35, 0.120, 0.0205, [0, 1.772, CZ + 0.070], -0.20), abanico(8, 1.85, 0.078, 0.0180, [0, 1.774, CZ + 0.088], 0.02))];
const pinta = (g) => (x, y, z) => { const ax = Math.abs(x), gr = fbm(x * 60, y * 11, z * 60, 3), v = 1 + 0.25 * gr, n = 0.5 + 0.5 * fbm(x * 38, y * 30, z * 38, 4), W = [0.34 * v, 0.20 * v, 0.12 * v], mz = (a, b, t) => a.map((q, i) => mix(q, b[i], t)), cal = [1.05 + 0.10 * gr, 1.02 + 0.10 * gr, 0.98 + 0.10 * gr];
  if (crestaM[g](x, y, z) < 0.0022) { const h = smooth(1.775, 1.850 + g * 0.05, y); return mz(mz([0.70, 0.24, 0.40], [1.12, 0.86, 0.98], h), W, 0.55 * smooth(0.62, 0.74, n)); }
  const borde = maskO(ax, y, g); let c = mz(cal, W, Math.max(smooth(0.60, 0.72, n) * 0.85, smooth(-0.010, -0.001, borde) * 0.9)); const us = smooth(0.70, 0.58, n), [u, vv, w] = ojoM(ax, y); void vv; // cal descascarillada: asoma la madera
  c = mz(c, [0.26, 0.10, 0.36], us * smooth(0.0052, 0.0034, Math.abs(w)) * smooth(0.0300, 0.0260, Math.abs(u))); c = mz(c, g ? [0.86, 0.58, 0.18] : [0.36, 0.15, 0.50], us * smooth(0.0052, 0.0036, Math.abs(cejaM(ax, y))) * smooth(0.090, 0.078, ax)); const l = labio(ax, y); c = mz(c, [0.62, 0.17, 0.22], us * smooth(0.0145, 0.0115, Math.abs(l + 0.0010)) * smooth(0.0330, 0.0280, ax));
  c = mz(c, [0.42, 0.18, 0.58], us * smooth(0.0034, 0.0022, Math.abs(ax - 0.0385 - 0.004 * Math.sin((1.67 - y) * 60))) * smooth(1.6700, 1.6640, y) * smooth(1.585, 1.605, y)); for (const [q, e] of [[0, 1], [0.55, 0.82], [-0.55, 0.82]]) { const h = clamp((y - 1.7300) / (0.034 * e), 0, 1), cx = Math.sin(q) * 0.030 * h; c = mz(c, g ? [0.86, 0.58, 0.18] : [0.66, 0.24, 0.42], us * (h > 0 && h < 1 ? smooth(0.0068 * Math.sin(h * Math.PI) ** 0.8 + 0.0008, 0.0068 * Math.sin(h * Math.PI) ** 0.8 - 0.0008, Math.abs(x - cx)) : 0)); } return c; }; // lágrima violeta y un loto pintado en la frente
const pintaG = (x, y, z) => { if (flores(x, y, z) < verdes(x, y, z)) { let m = 1e9; for (let i = 0; i < 9; i++) { const t = [0, 0.62, -0.62, 1.25, -1.25, 1.95, -1.95, 2.7, -2.7][i], p = V.add(aroG(t), [Math.sin(t), 0.35, Math.cos(t)], 0.004); m = Math.min(m, Math.hypot(x - p[0], y - p[1], z - p[2]) / (i ? 0.0215 : 0.027)); } const h = smooth(0.25, 1.05, m); return m < 0.30 ? [1.3, 0.95, 0.35] : [mix(1.45, 1.35, h), mix(1.35, 0.55, h), mix(1.35, 0.95, h)]; } const v = 0.8 + 0.4 * ruido(x * 60, y * 60, z * 60); return [0.18 * v, 0.34 * v, 0.12 * v]; };

// Lo que distingue a Odiseo: cinta de oro en el pelo, tahalí con su vaina y dos fíbulas que prenden el manto púrpura
const cinta = (x, y, z) => { const yc = mix(1.674, 1.7115, smooth(-0.05, 0.115, z)), pl = smooth(0.0, 1.2, zonaPelo(0)(x, y, z)), d = F.cab_a(x, y, z) - mix(0.0026, 0.0150, pl), h = Math.abs(y - yc), tr = Math.atan2(x, z - CZ) * 46, b = 0.0009 * Math.max(0, Math.cos(tr + (y - yc) * 700)) + 0.0010 * smooth(0.0016, 0, Math.abs(h - 0.0046)); return smax(Math.abs(d - b * 0.5) - 0.0015 - b * 0.5, h - 0.0056, 0.0012); };
const tahali = (x, y, z) => { const s = (x + 0.098) * 0.866 + (y - 1.50) * 0.502, d = corazaPlacas(x, y, z) - 0.0030, h = Math.abs(s), t = (x + 0.098) * 0.502 - (y - 1.50) * 0.866, bot = Math.hypot(((t / 0.045) % 1 + 1) % 1 - 0.5, s / 0.045) * 0.045; let q = smax(Math.max(d - 0.0010 * smooth(0.0030, 0, Math.abs(h - 0.0135)), -(d + 0.0045)), h - 0.0175, 0.002); q = smin(q, smax(d - 0.0022, bot - 0.0042, 0.002), 0.001); return smax(q, Math.max(1.032 - y, y - 1.52), 0.003); };
const EV = [[0.212, 1.035, 0.004], [0.282, 0.555, -0.120]], ejeV = V.uni(V.sub(EV[1], EV[0])), planoV = V.uni(V.cruz(ejeV, [1, 0.15, 0.1])), vaina = (r, a, b) => (x, y, z) => { const p = V.sub([x, y, z], EV[0]), t = V.dot(p, ejeV), u = V.dot(p, planoV), w = Math.hypot(...V.sub(V.sub(p, V.por(ejeV, t)), V.por(planoV, u))); const an = mix(0.026, 0.017, smooth(0, 0.48, t)) + r; return smax((Math.hypot(u / an, w / (0.0085 + r)) - 1) * 0.008, Math.max(a - t, t - b), 0.003); };
const fibulas = (() => { const G = (q) => gradiente(corazaPlacas, ...q, 0.004); let c = [0.128, 1.485, 0.045]; for (let i = 0; i < 12; i++) c = V.add(c, V.uni(G(c)), 0.0105 - corazaPlacas(...c)); const n = V.uni(G(c)); return espejo((x, y, z) => { const p = V.sub([x, y, z], c), h = V.dot(p, n), q = V.add(p, n, -h), r = Math.hypot(...q), an = Math.atan2(q[0], q[1]); if (r > 0.05) return r - 0.03; const bor = 0.0016 * smooth(0.0022, 0, Math.abs(r - 0.0185)) + 0.0012 * smooth(0.0016, 0, Math.abs(r - 0.0125)) + 0.0009 * Math.max(0, Math.cos(an * 12)) * smooth(0.0035, 0, Math.abs(r - 0.0155)); return smin(smax(Math.abs(h) - 0.0032 - bor, r - 0.0215, 0.002), Math.hypot(r, h - 0.0010) - 0.0072, 0.002); }); })();

// ------------------------------------------------------------------ pesos de huesos
const P1 = (h) => () => [[h, 1]];
// Los pesos de la ropa se copian de la piel de debajo: así tela y cuerpo se doblan igual.
const vecinos = (() => { const g = new Map(), p = CUERPO.a, q = 0.03, k = (x, y, z) => `${Math.floor(x / q)},${Math.floor(y / q)},${Math.floor(z / q)}`; for (const i of new Set(MALLA.body.flat())) { const n = k(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); g.get(n)?.push(i) ?? g.set(n, [i]); } return (x, y, z) => { const a = Math.floor(x / q), b = Math.floor(y / q), c = Math.floor(z / q), l = []; for (let R = 1; R < 5 && l.length < 8; R++) { l.length = 0; for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) for (let m = -R; m <= R; m++) for (const v of g.get(`${a + i},${b + j},${c + m}`) || []) l.push([v, (p[v * 3] - x) ** 2 + (p[v * 3 + 1] - y) ** 2 + (p[v * 3 + 2] - z) ** 2]); } return l.sort((m, n) => m[1] - n[1]).slice(0, 18); }; })();
const pesoCuerpo = (x, y, z) => { const l = vecinos(x, y, z), d0 = l[0][1], o = new Map(); for (const [i, d] of l) { const w = Math.exp(-(d - d0) / 0.0009); for (const [h0, v] of PESOS[i]) { const h = h0 >= H.parpados && h0 <= H.ojoD ? H.cuello : h0; o.set(h, (o.get(h) || 0) + v * w); } } return [...o]; };
const pesoTorso = (x, y) => { const p = smooth(1.12, 1.27, y), e = smooth(0.98, 1.10, y); return [[H.pecho, p], [H.espalda, (1 - p) * e], [H.cadera, (1 - p) * (1 - e)]]; };
const pesoFalda = (x, y, z) => { // cada sector cuelga de su hueso de tela y, en parte, del muslo de ese lado
  const t = smooth(1.00, 0.80, y), a = Math.atan2(x, z - 0.02), c = Math.cos(a), s = Math.sin(a), A = Math.max(0, c) ** 2, T = Math.max(0, -c) ** 2, I = Math.max(0, s) ** 2, D = Math.max(0, -s) ** 2, m = 0.34 * t * smooth(0.02, 0.09, Math.abs(x)); return [[H.cadera, 1 - t], [H.faldaA, A * (t - m)], [H.faldaT, T * (t - m)], [H.faldaI, I * (t - m)], [H.faldaD, D * (t - m)], [x > 0 ? H.musloI : H.musloD, m]];
};
const pesoTunica = (x, y, z) => { if (y < 1.0) return pesoFalda(x, y, z); if (y < 1.06) { const k = smooth(1.0, 1.06, y); return [...pesoFalda(x, y, z).map(([h, w]) => [h, w * (1 - k)]), ...pesoTorso(x, y).map(([h, w]) => [h, w * k])]; } return pesoCuerpo(x, y, z); };
const pesoHombrera = (x, y) => { const t = smooth(-0.03, 0.09, tBrazo(Math.abs(x), y)); return [[x > 0 ? H.brazoI : H.brazoD, 0.15 + 0.6 * t], [x > 0 ? H.claviI : H.claviD, 0.55 - 0.35 * t], [H.pecho, 0.30 - 0.25 * t]]; };

// ------------------------------------------------------------------ piel
const PM = {}; // medidas de cada cara
for (const k of K) PM[k] = LISTA['cara_' + k].extra.pm;
const cara = (k) => { const m = PM[k], e = 0.072 / (m.ojo[1] - m.boca), b = 0.052 / (m.boca - m.bar[1]); return (x, y, z) => { const l = y - m.boca; return [Math.abs(x), l > 0 ? l * e : l * b, z]; }; }; // alturas medidas desde la boca, iguales para todas las caras
const colorPiel = (k) => {
  if (!k) return (x, y, z) => { const s = 0.10 * fbm(x * 24, y * 24, z * 24, 3), suc = smooth(0.35, 0.02, y) * 0.30 + 0.10 * Math.max(0, fbm(x * 9, y * 9, z * 9)); const r = V.sub([Math.abs(x), y, z], mu), nud = smooth(0.018, 0.004, Math.abs(V.dot(r, DA) - 0.113)) * (V.dot(r, NP) < 0.006 ? 1 : 0) * 0.5; return [(1 + s) * (1 - suc), (1 + s * 1.1) * (1 - suc * 1.05) * (1 - 0.16 * nud), (1 + s * 1.1) * (1 - suc * 1.15) * (1 - 0.18 * nud)]; };
  const C = cara(k), ed = { a: 0.7, b: 0.5, c: 1.2, d: 0, e: 0.6, f: 0.4 }[k] ?? 0, som = { a: 0.42, b: 0.24, c: 0.12, d: 0.05, e: 0.24, f: 0.22 }[k] ?? 0, zb = zonaBarba(k), zp = zonaPelo(k === 'a' ? -0.005 : 0);
  return (x, y, z) => { // la textura lleva poros, labios y cejas; aquí van el sol, la sombra del afeitado y la raíz del pelo
    const [ax, l, zz] = C(x, y, z), s = 0.06 * fbm(x * 20, y * 20, z * 20, 3); let r = 1 + s, g = 1 + s * 1.1, b = 1 + s * 1.1; const sol = ed * 0.10 * smooth(0.05, 0.10, zz) * smooth(-0.03, 0.03, l); r *= 1 - sol * 0.4; g *= 1 - sol; b *= 1 - sol * 1.1;
    const br = smooth(k === 'a' ? -1.5 : -0.6, 0.9, zb(x, y, z)), q = som * br * (1 - 0.35 * smooth(0.04, 0.07, ax)); r *= 1 - q; g *= 1 - q * 0.90; b *= 1 - q * 0.78; if (k === 'a') { const la = smooth(1.04, 0.90, Math.hypot(ax / 0.0275, l / 0.0100)) * smooth(0.105, 0.115, zz); r *= 1 - 0.13 * la; g *= 1 - 0.12 * la; b *= 1 - 0.08 * la; } if (k === 'g') { const m = PM.g, la = smooth(1.05, 0.85, Math.hypot(ax / 0.0270, l / 0.0100)) * smooth(0.105, 0.115, zz), pa = smooth(1.0, 0.55, Math.hypot((ax - m.ojo[0]) / 0.021, (y - m.ojo[1] - 0.005) / 0.0125)) * smooth(0.09, 0.10, zz), me = smooth(1, 0.2, Math.hypot((ax - 0.046) / 0.022, (l - 0.030) / 0.018)); g *= 1 - 0.30 * la - 0.05 * me; b *= 1 - 0.26 * la - 0.04 * me; r *= 1 - 0.06 * la; r *= 1 - 0.30 * pa; g *= 1 - 0.34 * pa; b *= 1 - 0.30 * pa; }
    const cab = 0.62 * smooth(-0.4, 0.7, zp(x, y, z)); return [r * (1 - cab), g * (1 - cab), b * (1 - cab)];
  };
};
const cacheM = {};
const mete = (c) => { // la base del cuello queda siempre por dentro de la ropa
  const p = c.pos, mov = []; for (let i = 0; i < p.length; i += 3) { if (p[i + 1] > 1.555) continue; for (let r = 0; r < 3; r++) { const q = [p[i], p[i + 1], p[i + 2]], e = smooth(-0.016, 0.006, escote(...q)), d = cuerpoTela(...q) + 0.006; if (e <= 0 || d <= 0 || d > 0.05) break; const g = gradiente(cuerpoTela, ...q, 0.004); for (let k = 0; k < 3; k++) p[i + k] -= g[k] * d * e; if (!r) mov.push([i, e]); } }
  const n = normales(p, c.idx); for (const [i, e] of mov) { let l = 0; for (let k = 0; k < 3; k++) { c.nor[i + k] = mix(c.nor[i + k], n[i + k], e); l += c.nor[i + k] ** 2; } l = Math.sqrt(l) || 1; for (let k = 0; k < 3; k++) c.nor[i + k] /= l; }
};
const mallaCabeza = (k) => cacheM[k] ||= (() => {
  const c = LISTA['cara_' + k], w = []; mete(c); for (let i = 0; i < c.pos.length / 3; i++) w.push([0, 1, 2, 3].map((j) => [c.hue[i * 4 + j], c.pes[i * 4 + j]]).filter((q) => q[1] > 0)); return { p: c.pos, n: c.nor, w, tri: c.idx, uv: Array.from(c.uv, (v, i) => (i % 2 ? v : 0.5 + v * 0.5)), c: Array.from(c.col) };
})();
const mallaMiembros = (f, f2, veces = 2) => { let m = recorta({ p: CUERPO.a, w: PESOS, c: MALLA.body }, f); for (let i = 0; i < veces; i++) m = subdivide(m); m = recorta(m, f2); const tri = triangula(m.c); musculo(m.p, tri, true); return { p: m.p, w: m.w, tri, n: normales(m.p, tri) }; };

const simplifica3 = (ind, pos, nor, t, err) => (ind.length <= t * 3 ? ind : MeshoptSimplifier.simplifyWithAttributes(ind, pos, 3, nor, 3, [0.35, 0.35, 0.35], null, t * 3, err, ['ErrorAbsolute'])[0]);
// ------------------------------------------------------------------ pelo
const lineaBarba = [[0, 0.0185], [0.012, 0.0175], [0.022, 0.0125], [0.031, 0.0040], [0.040, 0.0045], [0.052, 0.0130], [0.062, 0.0330], [0.070, 0.0600], [0.080, 0.0820]], lineaOdiseo = [[0, 0.0185], [0.012, 0.0175], [0.022, 0.0125], [0.031, 0.0025], [0.040, -0.0030], [0.052, 0.0010], [0.060, 0.0120], [0.067, 0.0360], [0.074, 0.0680], [0.080, 0.0820]], lineaDe = (k) => (k === 'a' ? lineaOdiseo : lineaBarba); // la de Odiseo, perfilada: deja ver el pómulo
const interp = (l, x) => { let i = 0; while (i < l.length - 2 && x > l[i + 1][0]) i++; const t = clamp((x - l[i][0]) / (l[i + 1][0] - l[i][0]), 0, 1); return mix(l[i][1], l[i + 1][1], t * t * (3 - 2 * t) * 0.5 + t * 0.5); };
const zonaBarba = (k, sub = 0) => { const C = cara(k); return (x, y, z) => { const [ax, l, zz] = C(x, y, z), n = 0.0025 * ruido(x * 170, y * 90, z * 170); const arriba = (interp(lineaDe(k), ax) - sub - l + n) / 0.0075, lab = (Math.hypot(ax / 0.0285, (l + 0.0008) / (l > 0 ? 0.0088 : 0.0118)) - 1) * 3.2, atras = (zz - 0.036 - 0.10 * Math.max(0, l) + n) / 0.008, abajo = (l + 0.063 - 0.62 * Math.max(0, 0.108 - zz) + n * 2) / 0.012; return Math.min(arriba, lab, atras, abajo, ax > 0.0785 ? -1 : 9); }; };
const lineaPelo = [[-0.10, 1.562], [-0.045, 1.566], [-0.018, 1.585], [0.002, 1.640], [0.012, 1.660], [0.030, 1.664], [0.044, 1.655], [0.0475, 1.628], [0.060, 1.630], [0.066, 1.685], [0.085, 1.708], [0.112, 1.716], [0.135, 1.722]];
const zonaPelo = (baja) => (x, y, z) => { const ax = Math.abs(x), n = 0.0030 * ruido(x * 120, y * 90, z * 120); if (ax > 0.0785 && z > 0.002 && z < 0.050 && y < 1.657 && y > 1.585) return -1; const pico = 0.008 * smooth(0.022, 0, ax) * smooth(0.10, 0.13, z) - 0.008 * smooth(0.030, 0.055, ax) * smooth(0.07, 0.11, z); return (y - interp(lineaPelo, z) + pico - baja + n) / 0.010; };
const barba = (k, { largo, grosor, n, ancho, abre = 0.10, onda = 0.35, giro = 0, punta = 0.004, semilla }) => () => { // muy corta en el carrillo, larga en la barbilla
  const M = mallaCabeza(k), C = cara(k), z = zonaBarba(k), g = (x, y, zz) => { const [ax, l] = C(x, y, zz); return grosor * (0.40 + 0.80 * smooth(0.0, -0.045, l) * smooth(0.062, 0.02, ax) + (l > 0.003 ? 0.05 : 0.2)); };
  const L = (p, R) => { const [ax, l] = C(...p), b = smooth(-0.004, -0.040, l) * smooth(0.066, 0.012, ax); return l > 0.004 && ax < 0.034 ? Math.min(0.016, 0.0105 + largo * 0.12) * (0.85 + 0.3 * R()) : (mix(0.45, 1.20, b) * largo + 0.008) * (0.75 + 0.5 * R()); };
  const rumbo = (q, nn, p) => { const [ax, l] = C(...p), s = p[0] < 0 ? -1 : 1; return l > 0.004 && ax < 0.034 ? V.uni([s * (0.55 + 24 * ax), -0.42 - 12 * ax, 0.12]) : V.uni([s * (abre * smooth(0.012, 0.05, ax) - 0.30 * smooth(0.03, 0.0, ax) * smooth(-0.03, -0.06, l)), -1, 0.10 + 0.50 * smooth(0.045, 0, ax) * smooth(-0.02, -0.05, l)]); };
  // bigote: sale del centro hacia los lados y cae junto a la comisura
  const bigote = bucles(M, { n: 170, mascara: (x, y, zz) => { const [ax, l] = C(x, y, zz); return zz < 0.10 ? -1 : Math.min((l - 0.0080 + 0.10 * Math.max(0, ax - 0.018)) / 0.002, (interp(lineaDe(k), ax) - 0.001 - l) / 0.003, (0.032 - ax) / 0.003); }, largo: (p, R) => 0.0115 + 0.006 * R(), ancho: 0.0027, rumbo: (q) => { const [ax] = C(...q); return V.uni([q[0] < 0 ? -1 : 1, -0.22 - 1.9 * smooth(0.012, 0.032, ax), 0.05]); }, alto: () => 0.0030 + grosor * 0.12, campo: F['cab_' + k], seg: 5, onda: 0.25, vueltas: 0.8, punta: 0, semilla: semilla + 50, grano: 60, tono: 0.3, raiz: 0.75 });
  return junta([aligera(base(M, z, (x, y, zz) => g(x, y, zz) * 0.36), simplifica3, 2400, 900, 260), bucles(M, { n, mascara: (x, y, zz) => { const [ax, l] = C(x, y, zz); return l > 0.004 && ax < 0.031 ? -1 : zonaBarba(k, 0.001)(x, y, zz); }, largo: L, ancho, rumbo, alto: (p) => g(...p) * (C(...p)[1] > 0.004 ? 0.75 : 1.1), campo: F['cab_' + k], seg: 5, onda, vueltas: 0.9, giro, punta, semilla, grano: 40, tono: 0.30 }), bigote], [1, 0.55, 0.22, 0]);
};
// Peinados: hacia dónde cae cada zona de la cabeza
const PEINA = { // (q: punto del mechón, l: lado de la raíz de -1 a 1)
  atras: (q, l) => { const f = smooth(0.070, 0.100, q[2]) * smooth(0.075, 0.045, Math.abs(q[0])), c = smooth(1.735, 1.665, q[1]); return V.add(V.por([l * 0.12, -0.10 - 0.90 * c, -1 + 0.55 * c], 1 - f), [l * 0.30, 0.55, -0.80], f); }, // hacia atrás, a la nuca
  ondas: (q, l) => { const f = smooth(0.075, 0.105, q[2]) * smooth(0.070, 0.040, Math.abs(q[0])), c = smooth(1.735, 1.665, q[1]); return V.add(V.por([l * mix(0.75, 0.12, c), -0.20 - 0.80 * c, -0.55 * (1 - 0.35 * c)], 1 - f), [l * 0.95, 0.60, -0.55], f); }, // se levanta sobre la frente, se abre y cae a los lados
  melena: (q, l) => { const f = smooth(0.070, 0.108, q[2]) * smooth(0.080, 0.045, Math.abs(q[0])) * smooth(1.690, 1.712, q[1]), c = smooth(1.740, 1.660, q[1]), n = smooth(1.585, 1.545, q[1]); return V.add(V.por([l * mix(0.62, 0.10, c) + l * 0.22 * n, -0.22 - 0.85 * c, -0.72 * (1 - 0.55 * c) - 0.18 * n], 1 - f), [l * 0.62, 0.78, -0.72], f); }, // se alza en la frente y cae ondulada hasta los hombros
  raya: (q, l) => { const s = l / (Math.abs(l) * 0.8 + 0.2), c = smooth(1.742, 1.670, q[1]), f = smooth(0.055, 0.095, q[2]), h = smooth(0.030, 0.066, Math.abs(q[0])), k = c * (1 - f * (1 - h)); return [s * mix(1.0, 0.14, k * mix(1, h, f)), -0.06 - 0.94 * k * (1 - 0.45 * f), mix(-0.55, -0.95, f) + 0.30 * k * (1 - f)]; }, // raya en medio, recogido hacia los lados y atrás
  corto: (q, l) => { const f = smooth(0.0, 0.09, q[2]), c = smooth(1.735, 1.665, q[1]); return [l * 0.45, -0.5 - 0.5 * c, mix(-0.35, 0.55, f) * (1 - 0.5 * c)]; }, // corto, echado a la frente
};
const pelo = (k, { largo, grosor, n, ancho, onda = 0.4, vueltas = 1, giro = 0, punta = 0.004, tipo, baja = 0, semilla, seg = 6, nuca = 0.50, suelto = 0 }) => () => {
  const M = mallaCabeza(k), z = zonaPelo(baja), g = (x, y) => grosor * (0.45 + 0.55 * smooth(1.60, 1.70, y)), pe = PEINA[tipo];
  const rumbo = (q, nn, p) => V.uni(pe(q, clamp(p[0] / 0.045, -1, 1)));
  const orla = (x, y, zz) => Math.min(z(x, y, zz) + 0.05, 2.8 - z(x, y, zz)), corona = bucles(M, { n: 400, mascara: orla, largo: (p, R) => (0.018 + 0.012 * R()) * mix(0.8, 1.2, smooth(0.03, 0.09, largo)), ancho: 0.0042, rumbo, alto: (p) => g(0, p[1]) * 0.85, campo: F['cab_' + k], seg: 4, onda: onda * 0.6, giro: giro * 0.6, punta: 0, semilla: semilla + 100, grano: 40, tono: 0.3, raiz: 0.8 });
  return junta([aligera(base(M, z, (x, y) => g(x, y) * 0.34, 1.2), simplifica3, 2600, 1000, 300), corona, bucles(M, { n, mascara: zonaPelo(baja + 0.001), largo: (p, R) => largo * (0.75 + 0.5 * R()) * mix(nuca, 1, smooth(1.60, 1.70, p[1])), ancho, rumbo, alto: (p) => g(0, p[1]) * 1.1, campo: F['cab_' + k], seg, onda, vueltas, giro, punta, semilla, grano: 24, tono: 0.36 }), ...(suelto ? [bucles(M, { n: suelto, mascara: (x, y, zz) => { const q = z(x, y, zz), ax = Math.abs(x); return ax > 0.030 && ax < 0.072 && zz > 0.052 ? Math.min(q + 0.1, 1.1 - q) : -1; }, largo: (p, R) => 0.060 + 0.040 * R(), ancho: ancho * 0.9, rumbo: (q, nn, p) => { const l = p[0] < 0 ? -1 : 1, c = smooth(1.712, 1.680, q[1]); return V.uni([l * mix(0.95, 0.05, c), mix(0.10, -1, c), mix(0.10, -0.22, c)]); }, alto: () => 0.0135, campo: F['cab_' + k], seg, onda: 0.55, vueltas: 1.3, giro: 0.3, punta: 0.002, semilla: semilla + 200, grano: 30, tono: 0.3, raiz: 0.6 })] : [])], [1, 0.55, 0.22, 0]);
};
const cejas = (k, grosor) => () => { // cejas en tejas de pelo y pestañas de una en una, sobre las líneas de cada cara
  const M = mallaCabeza(k), { ceja, pest, pesp } = PM[k], R = azar(7), s = { pos: [], nor: [], col: [], pes: [], uv: [], idx: [], corte: [0] }, f = F['cab_' + k], en = (l, t) => { const x = t * (l.length - 1), i = Math.min(l.length - 2, Math.floor(x)); return V.add(V.por(l[i], 1 - x + i), l[i + 1], x - i); }; void M;
  const N = Math.round(30 * grosor); for (const e of [1, -1]) {
    for (let i = 0; i < N; i++) { const t = clamp((i + R()) / N, 0.01, 0.97), a = en(ceja, t), b = en(ceja, Math.min(1, t + 0.05)), d0 = V.uni(V.sub(b, a)), g = V.uni(gradiente(f, ...a, 0.002)), up = V.cruz(g, d0), gr = 0.0029 * grosor * smooth(-0.05, 0.22, t) * (1 - 0.6 * smooth(0.45, 1, t)), q0 = V.add(a, up, (R() * 2 - 1) * gr * 0.7), an = mix(1.0, -0.15, smooth(0, 0.55, t)) + 0.3 * (R() - 0.5), D = V.uni(V.add(V.por(d0, Math.cos(an)), up, Math.sin(an))), L = 0.0085 + 0.003 * R(), w0 = 0.0015 * (0.8 + 0.4 * R()) * smooth(-0.15, 0.2, t), o = s.pes.length, id = (i * 7 + (e > 0 ? 0 : 3)) % 32, c = 1.05 + 0.4 * R();
      for (let j = 0; j <= 3; j++) { const v = j / 3; let q = V.add(q0, D, L * v); const di = f(...q), G = V.uni(gradiente(f, ...q, 0.002)); q = V.add(q, G, clamp(0.0002 + 0.0011 * Math.sin(Math.min(1, v * 1.3) * 2.4) - di, -0.004, 0.004)); const la = V.uni(V.cruz(D, G)), w = w0 * Math.pow(1 - v * v, 0.7) + 0.0001; for (const u of [-1, 1]) { const P = V.add(q, la, u * w), nn = V.uni(V.add(G, la, u * 0.4)); s.pos.push(P[0] * e, P[1], P[2]); s.nor.push(nn[0] * e, nn[1], nn[2]); s.col.push(c, c, c, 0.9); s.pes.push([[H.cabeza, 1]]); s.uv.push((id + 0.5 + u * 0.40) / 32, Math.max(0.004, v)); } }
      for (let j = 0; j < 3; j++) { const a2 = o + j * 2; e > 0 ? s.idx.push(a2, a2 + 1, a2 + 2, a2 + 1, a2 + 3, a2 + 2) : s.idx.push(a2, a2 + 2, a2 + 1, a2 + 1, a2 + 2, a2 + 3); } s.corte.push(s.idx.length); }
    for (let i = 0; i < 34; i++) { const t = (i + 0.3 + 0.4 * R()) / 34, a = en(pest, t), x = t * (pesp.length - 1), pw = pesp[Math.round(x)], fu = (t - 0.42) * 1.5, D0 = V.uni([fu, -0.10, 1]), D1 = V.uni([fu * 1.2, 0.85, 0.75]), L = 0.0062 + 0.0030 * smooth(0, 0.8, t), o = s.pes.length, w = 0.00022; const b = V.add(a, D0, L * 0.45), c = V.add(b, D1, L * 0.6), la = V.uni(V.cruz(D0, [0, 1, 0]));
      for (const [q, u] of [[a, -1], [a, 1], [b, -0.7], [b, 0.7], [c, 0]]) { const P = V.add(q, la, u * w); s.pos.push(P[0] * e, P[1], P[2]); s.nor.push(0, 0.5, 0.85); s.col.push(0.35, 0.33, 0.32, 0.9); s.pes.push([[H.parpados, pw], [H.cabeza, 1 - pw]]); s.uv.push(0, 0); } s.idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4, o, o + 2, o + 1, o + 1, o + 2, o + 3, o + 2, o + 4, o + 3); s.corte.push(s.idx.length); }
  } return junta([s], [1, 1, 0, 0]);
};
const penacho = (h, a0, n, semilla) => () => { // crin: mechones que nacen del arco del casco
  const R = azar(semilla), s = { pos: [], nor: [], col: [], pes: [], idx: [], corte: [0] }, seg = 5, cy = 1.698, cz = CZ - 0.008, r0 = 0.132, nucleo = { pos: [], nor: [], col: [], pes: [], idx: [] }, U = 40, A1 = 0.66;
  const alto = (t) => h * (0.50 + 0.50 * Math.sin(clamp(t, 0, 1) * Math.PI) ** 0.8), P = (a, r, x) => [x, cy + Math.cos(a) * r, cz + Math.sin(a) * r];
  for (const e of [-1, 0, 1]) for (let i = 0; i <= U; i++) { const t = i / U, a = mix(a0, A1, t), H1 = alto(t) * (e ? 0.45 : 0.78); nucleo.pos.push(...P(a, r0 + H1, e * 0.0095)); nucleo.nor.push(...V.uni([e, Math.cos(a) * (e ? 0.4 : 1), Math.sin(a) * (e ? 0.4 : 1)])); nucleo.col.push(0.5, 0.5, 0.5, 0.6); nucleo.pes.push([[H.cabeza, 1]]); }
  for (const e of [-1, 1]) for (let i = 0; i <= U; i++) { const a = mix(a0, A1, i / U); nucleo.pos.push(...P(a, r0 - 0.006, e * 0.0075)); nucleo.nor.push(e, 0, 0); nucleo.col.push(0.3, 0.3, 0.3, 0.4); nucleo.pes.push([[H.cabeza, 1]]); }
  const fila = [3, 0, 1, 2, 4]; for (let f = 0; f < 4; f++) for (let i = 0; i < U; i++) { const a = fila[f] * (U + 1) + i, b = fila[f + 1] * (U + 1) + i; nucleo.idx.push(a, a + 1, b, a + 1, b + 1, b); }
  for (let k = 0; k < n; k++) { const t = R(), a = mix(a0, A1, t), e = R() * 2 - 1, L = alto(t) * (0.80 + 0.42 * R()), w0 = 0.0016 + 0.0016 * R(), ca = 0.20 + 0.45 * R(), sx = e * 0.10 + (R() - 0.5) * 0.10, ton = 0.62 + 0.75 * R(), o = s.pes.length; let q = P(a, r0 - 0.004, e * 0.0085), an = a; for (let j = 0; j <= seg; j++) { const v = j / seg, d = V.uni([sx * (0.4 + v), Math.cos(an), Math.sin(an)]), la = V.uni([Math.sin(a * 40 + k) * 0.5, -Math.sin(an), Math.cos(an)]), w = w0 * (1 + 0.2 * v) * (1 - v ** 2.2) + 0.0002, nl = V.uni([e < 0 ? -1 : 1, 0.3 * Math.cos(an), 0.3 * Math.sin(an)]); for (const u of [-1, 0, 1]) { s.pos.push(...V.add(V.add(q, la, u * w), nl, u ? -w * 0.4 : w * 0.3)); s.nor.push(...V.uni(V.add(V.add(nl, la, u * 0.6), d, 0.35 * v))); const c = ton * mix(0.55, 1.1, v); s.col.push(c, c, c, mix(0.5, 1, smooth(0, 0.5, v))); s.pes.push([[H.cabeza, 1]]); } q = V.add(q, d, L / seg); an -= ca / seg; } for (let j = 0; j < seg; j++) for (let u = 0; u < 2; u++) { const c = o + j * 3 + u; s.idx.push(c, c + 1, c + 3, c + 1, c + 4, c + 3); } s.corte.push(s.idx.length); }
  return junta([nucleo, s], [1, 0.5, 0.18, 0.02]);
};

// ------------------------------------------------------------------ piezas
const manchado = (a, f, bj = 0) => (x, y, z) => { const s = 1 + a * fbm(x * f, y * f, z * f, 3), q = 1 - bj * smooth(0.85, 0.5, y); return [s * q, s * q * 0.985, s * q * 0.96]; };
const sombraCuerpo = (x, y, z) => Math.min(cu(x, y, z), tunicaSolida(x, y, z)), sombraArmado = (x, y, z) => Math.min(sombraCuerpo(x, y, z), corazaEscamas(x, y, z));
const piezas = [], sdf = (nombre, f, min, max, paso, mat, pesos, tris, op = {}) => piezas.push({ nombre, f, min, max, paso, mat, pesos, tris, ...op }), malla = (nombre, hace, mat, tris, op = {}) => piezas.push({ nombre, hace, mat, tris, ...op });
const ropaCuello = (x, y, z) => tunicaSolida(x, y, z);
for (const k of K) malla('cabeza_' + k, () => { const M = mallaCabeza(k); return { ...M, simple: true }; }, PIEL, [21000, 8200, 3200, 760], { color: colorPiel(k), ocl: (x, y, z) => Math.min(y > 1.45 ? F['cab_' + k](x, y, z) : 1, ropaCuello(x, y, z)), aoMin: 0.42, coste: 9, claro: (x, y, z) => { const { ojo, R } = PM[k], d = Math.hypot(Math.abs(x) - ojo[0], y - ojo[1], z - ojo[2]); return 0.8 * smooth(R + 0.006, R + 0.002, d); } });
// Brazos y manos: vienen esculpidos de tools/piel; aquí se reflejan para el lado derecho y se recortan bajo la manga
const OTRO = { [H.brazoI]: H.brazoD, [H.anteI]: H.anteD, [H.manoI]: H.manoD, [H.claviI]: H.claviD };
function mallaBrazos(desde) {
  const B = LISTA.brazo, n = B.pos.length / 3, p = [], no = [], w = [], uv = [], c = [], tri = []; for (const s of [1, -1]) {
    const o = p.length / 3; for (let i = 0; i < n; i++) { p.push(B.pos[i * 3] * s, B.pos[i * 3 + 1], B.pos[i * 3 + 2]); no.push(B.nor[i * 3] * s, B.nor[i * 3 + 1], B.nor[i * 3 + 2]); uv.push(B.uv[i * 2] * 0.5, B.uv[i * 2 + 1]); c.push(B.col[i * 4], B.col[i * 4 + 1], B.col[i * 4 + 2], B.col[i * 4 + 3]); w.push([0, 1, 2, 3].map((j) => { const h = B.hue[i * 4 + j]; return [s > 0 ? h : h >= DEDOI0 ? h + 15 : OTRO[h] ?? h, B.pes[i * 4 + j]]; })); }
    const vale = (i) => tBrazo(B.pos[i * 3], B.pos[i * 3 + 1]) > desde && B.pos[i * 3] > 0.22; for (let t = 0; t < B.idx.length; t += 3) { const [a, b, d] = B.idx.subarray(t, t + 3); if (vale(a) || vale(b) || vale(d)) tri.push(o + a, o + (s > 0 ? b : d), o + (s > 0 ? d : b)); }
  } return { p, n: no, w, uv, c, tri, simple: true };
}
const sinMano = (f) => (x, y, z) => mix(f(x, y, z), 1, smooth(-0.045, -0.005, V.dot(V.sub([Math.abs(x), y, z], REP.muneca), DA))); // la mano es otra: no la sombrea la de la base
malla('brazos', () => mallaBrazos(0.085), PIEL, [22000, 7600, 2900, 760], { color: () => [1, 1, 1], ocl: sinMano(sombraCuerpo), aoMin: 0.4, coste: 9 });
malla('brazos_pv', () => mallaBrazos(0.07), PIEL, [70000, 0, 0, 0], { color: () => [1, 1, 1], ocl: sinMano(cu), aoMin: 0.45, coste: 10 });
malla('piernas', () => ({ ...mallaMiembros((x, y) => y < 0.70 && Math.abs(x) < 0.3, (x, y) => y < 0.665 && Math.abs(x) < 0.3), simple: true }), PIEL, [9500, 4200, 1800, 560], { color: colorPiel(), ocl: sombraCuerpo, aoMin: 0.4, coste: 9 });
const op = { ocl: null };
void op;
if (!siete) {
malla('barba_a', barba('a', { largo: 0.0095, grosor: 0.0052, n: 820, ancho: 0.0031, onda: 0.35, giro: 0.35, punta: 0.001, semilla: 11 }), PELO); malla('barba_b', barba('b', { largo: 0.030, grosor: 0.0100, n: 540, ancho: 0.0046, abre: 0.20, onda: 0.75, giro: 1.3, punta: 0.007, semilla: 12 }), PELO);
malla('barba_c', barba('c', { largo: 0.046, grosor: 0.0095, n: 540, ancho: 0.0046, onda: 0.55, giro: 0.3, semilla: 13 }), PELO); malla('barba_d', barba('d', { largo: 0.008, grosor: 0.0036, n: 420, ancho: 0.0034, onda: 0.25, punta: 0.001, semilla: 14 }), PELO);
malla('barba_e', barba('e', { largo: 0.018, grosor: 0.0070, n: 540, ancho: 0.0040, onda: 0.55, giro: 0.8, semilla: 15 }), PELO); malla('barba_f', barba('f', { largo: 0.012, grosor: 0.0050, n: 430, ancho: 0.0036, onda: 0.35, giro: 0.5, punta: 0.002, semilla: 16 }), PELO);
[['a', 1.22], ['b', 1.25], ['c', 1.05], ['d', 0.9], ['e', 1.1], ['f', 1.0]].forEach(([k, g]) => siete || malla('cejas_' + k, cejas(k, g), PELO));
malla('pelo_a', pelo('a', { largo: 0.138, grosor: 0.0165, n: 820, ancho: 0.0052, onda: 0.60, vueltas: 1.7, giro: 0.35, punta: 0.002, tipo: 'melena', baja: -0.0055, semilla: 21, seg: 11, nuca: 0.62, suelto: 26 }), PELO); malla('pelo_b', pelo('b', { largo: 0.044, grosor: 0.0120, n: 760, ancho: 0.0056, onda: 0.35, vueltas: 1.2, giro: 2.2, punta: 0.003, tipo: 'corto', semilla: 22 }), PELO);
malla('pelo_c', pelo('c', { largo: 0.100, grosor: 0.0095, n: 600, ancho: 0.0064, onda: 0.30, vueltas: 1.3, giro: 0.25, punta: 0, tipo: 'atras', baja: 0.006, semilla: 23, seg: 8 }), PELO); malla('pelo_d', pelo('d', { largo: 0.056, grosor: 0.0125, n: 720, ancho: 0.0058, onda: 0.35, vueltas: 1.2, giro: 1.7, punta: 0.002, tipo: 'corto', semilla: 24, seg: 7 }), PELO);
malla('pelo_e', pelo('e', { largo: 0.055, grosor: 0.0115, n: 680, ancho: 0.0058, onda: 0.45, vueltas: 1.3, giro: 0.9, punta: 0.001, tipo: 'ondas', semilla: 25, seg: 7 }), PELO); malla('pelo_f', pelo('f', { largo: 0.032, grosor: 0.0085, n: 760, ancho: 0.0052, onda: 0.3, giro: 1.4, punta: 0.001, tipo: 'corto', semilla: 26 }), PELO);
}

sdf('sandalias', sandalias, [-0.20, -0.012, -0.10], [0.20, 0.19, 0.23], 0.0024, CUERO, pesoCuerpo, [6500, 2800, 1200, 220], { color: manchado(0.4, 30), ocl: sombraCuerpo, err: 0.002, isla: 0.01 });
sdf('tunica', tunica, [-0.36, 0.49, -0.24], [0.36, 1.54, 0.27], 0.0034, TELA, pesoTunica, [22000, 9000, 3800, 1000], { isla: 0.01, color: manchado(0.30, 7, 0.22), ocl: sombraCuerpo, err: 0.0015 });
sdf('tunica_c', tunicaBajo, [-0.36, 0.49, -0.24], [0.36, 1.54, 0.27], 0.0034, TELA, pesoTunica, [17000, 7000, 3000, 850], { isla: 0.05, color: manchado(0.30, 7, 0.22), ocl: (x, y, z) => Math.min(sombraCuerpo(x, y, z), corazaEscamas(x, y, z)), err: 0.0015 });
sdf('coraza_placas', corazaPlacas, [-0.27, 0.97, -0.16], [0.27, 1.52, 0.20], 0.0027, BRONCE, pesoTorso, [19000, 8500, 3600, 800], { color: manchado(0.25, 14), err: 0.0010 });
sdf('coraza_escamas', corazaEscamas, [-0.27, 0.97, -0.16], [0.27, 1.52, 0.20], 0.0036, ESCAMAS, pesoTorso, [10500, 5000, 2400, 600], { color: manchado(0.25, 14), err: 0.0015 });
sdf('hombreras', hombreras, [-0.34, 1.26, -0.13], [0.34, 1.56, 0.13], 0.0026, BRONCE, pesoHombrera, [9000, 3800, 1600, 300], { color: manchado(0.25, 14), ocl: sombraArmado, err: 0.0015, isla: 0.01 });
sdf('tiras', tiras, [-0.28, 0.72, -0.22], [0.28, 1.03, 0.25], 0.0028, CUERO, pesoFalda, [13000, 6000, 2800, 640], { isla: 0, color: manchado(0.35, 20), ocl: sombraCuerpo, err: 0.0020 });
sdf('cinturon', cinto(0), [-0.23, 0.985, -0.15], [0.23, 1.07, 0.21], 0.0025, CUERO, pesoTorso, [4600, 2000, 850, 220], { color: manchado(0.3, 20), ocl: sombraCuerpo, err: 0.002 });
sdf('cinturon_c', cinto(0.0345), [-0.23, 0.985, -0.15], [0.23, 1.07, 0.21], 0.0025, CUERO, pesoTorso, [4600, 2000, 850, 220], { color: manchado(0.3, 20), ocl: sombraCuerpo, err: 0.002 });
sdf('grebas', grebas, [-0.24, 0.10, -0.08], [0.24, 0.60, 0.13], 0.0026, BRONCE, (x) => [[x > 0 ? H.piernaI : H.piernaD, 1]], [10000, 4200, 1700, 450], { color: manchado(0.25, 14), ocl: sombraCuerpo, err: 0.0012, isla: 0.01 });
sdf('correas', correas, [-0.22, 0.14, -0.14], [0.22, 0.48, 0.12], 0.0028, CUERO, (x) => [[x > 0 ? H.piernaI : H.piernaD, 1]], [3200, 1400, 560, 120], { ocl: sombraCuerpo, err: 0.002, isla: 0.01 });
sdf('munequeras', muneq, [-0.58, 0.97, -0.09], [0.58, 1.20, 0.10], 0.0022, CUERO, (x) => [[x > 0 ? H.anteI : H.anteD, 1]], [10500, 4200, 1500, 380], { color: manchado(0.35, 26), ocl: sombraCuerpo, err: 0.0008, isla: 0.01 });
const zk = [[-0.16, 1.50, -0.16], [0.16, 1.94, 0.24]], cabOcl = F.cab_a;
sdf('casco_troyano', cascoTroyano(0), ...zk, 0.0022, BRONCE, P1(H.cabeza), [15000, 6500, 2800, 760], { color: manchado(0.25, 16), ocl: cabOcl, err: 0.0009 });
sdf('casco_capitan', union(cascoTroyano(0.01), cuernos), ...zk, 0.0022, BRONCE, P1(H.cabeza), [17500, 7500, 3200, 860], { color: manchado(0.25, 16), ocl: cabOcl, err: 0.0009 });
sdf('porta_penacho', portaPenacho, [-0.02, 1.50, -0.16], [0.02, 1.86, 0.16], 0.0024, CUERO, P1(H.cabeza), [1500, 700, 260, 90], { ocl: cabOcl, err: 0.002 });
malla('penacho', penacho(0.066, -2.15, 620, 31), TELA2); malla('penacho_capitan', penacho(0.105, -2.45, 860, 32), TELA2);
sdf('casco_colmillos', cascoColmillos, ...zk, 0.0020, HUESO, P1(H.cabeza), [17500, 7500, 3200, 800], { color: manchado(0.35, 30), ocl: cabOcl, err: 0.0010 });
sdf('casco_colmillos_borde', fieltro, ...zk, 0.0024, CUERO, P1(H.cabeza), [2800, 1200, 480, 180], { ocl: cabOcl, err: 0.002 });

const zorro = (x, y, z) => { const m = manchado(0.45, 22)(x, y, z), k = 1.55 - 0.35 * smooth(1.60, 1.50, y), b = smooth(0.3, 0.7, ruido(x * 26, y * 14, z * 26) + 0.4 * smooth(1.52, 1.47, y)); return [m[0] * k * mix(0.95, 1.2, b), m[1] * k * mix(1.02, 1.5, b), m[2] * k * mix(1.0, 1.9, b)]; };
sdf('cinta', cinta, [-0.13, 1.64, -0.13], [0.13, 1.74, 0.17], 0.0011, ORO, P1(H.cabeza), [7000, 2600, 900, 200], { color: manchado(0.2, 40), ocl: cabOcl, err: 0.0006, isla: 0.02 });
sdf('tahali', tahali, [-0.20, 1.02, -0.17], [0.24, 1.53, 0.21], 0.0019, CUERO, pesoTorso, [7000, 2800, 1000, 240], { color: manchado(0.35, 24), ocl: sombraCuerpo, err: 0.001, isla: 0.01 });
sdf('vaina', vaina(0, 0, 0.50), [0.16, 0.50, -0.20], [0.34, 1.08, 0.06], 0.0022, CUERO, P1(H.cadera), [2200, 900, 360, 90], { color: manchado(0.35, 26), ocl: sombraCuerpo, err: 0.001 });
sdf('contera', (x, y, z) => Math.min(vaina(0.0022, 0.405, 0.512)(x, y, z), vaina(0.0024, -0.004, 0.034)(x, y, z), vaina(0.0018, 0.10, 0.112)(x, y, z)), [0.16, 0.50, -0.20], [0.34, 1.08, 0.06], 0.0020, ORO, P1(H.cadera), [2600, 1000, 380, 110], { color: manchado(0.25, 30), ocl: sombraCuerpo, err: 0.0008, isla: 0.01 });
sdf('fibulas', fibulas, [-0.19, 1.42, -0.02], [0.19, 1.56, 0.12], 0.0012, ORO, (x) => [[H.pecho, 0.7], [x > 0 ? H.claviI : H.claviD, 0.3]], [4200, 1700, 600, 120], { color: manchado(0.2, 40), err: 0.0006, isla: 0.02 });
sdf('gorro', gorro, [-0.17, 1.44, -0.16], [0.17, 1.90, 0.22], 0.0023, PELO, (x, y) => { const t = smooth(1.50, 1.60, y); return [[H.cabeza, t], [H.cuello, 1 - t]]; }, [16000, 7000, 3000, 800], { color: zorro, ocl: cabOcl, err: 0.0011 });
sdf('botas', botas, [-0.23, -0.014, -0.12], [0.23, 0.45, 0.25], 0.0026, CUERO, pesoCuerpo, [13000, 5600, 2300, 520], { color: manchado(0.35, 24), ocl: sombraCuerpo, err: 0.0012, isla: 0.01 });
sdf('corona', corona, [-0.14, 1.64, -0.14], [0.14, 1.77, 0.20], 0.0013, ORO, P1(H.cabeza), [9000, 3600, 1300, 300], { color: manchado(0.2, 40), ocl: cabOcl, err: 0.0008, isla: 0 });

sdf('guirnalda', guirnalda, [-0.155, 1.63, -0.155], [0.155, 1.79, 0.225], 0.00125, HUESO, P1(H.cabeza), [15000, 5600, 2000, 420], { color: pintaG, ocl: cabOcl, err: 0.0008, isla: 0.014, aoMin: 0.35 });
sdf('mascara', mascara(0), [-0.13, 1.48, 0.02], [0.13, 1.90, 0.26], 0.0015, HUESO, P1(H.cabeza), [17000, 6500, 2600, 620], { color: pinta(0), err: 0.0008, isla: 0.01 });
sdf('mascara_jefe', mascara(1), [-0.24, 1.44, -0.02], [0.24, 1.98, 0.27], 0.0017, HUESO, P1(H.cabeza), [22000, 8000, 3200, 800], { color: pinta(1), err: 0.0009, isla: 0.005 });

// Los siervos del cíclope: zamarra y perneras de vellón y, por casco, un cráneo de carnero con su cornamenta. Van aparte
// (SIERVO=1 node esculpir.mjs), a src/datos/siervo.js, porque solo hacen falta en el canto quinto.
const vedija = (() => { const P = (i, j, k, c) => { const n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + c * 53.3) * 43758.5453; return n - Math.floor(n); }; return (x, y, z, e = 64) => { const X = x * e, Y = y * e, Z = z * e, a = Math.floor(X), b = Math.floor(Y), c = Math.floor(Z); let m = 9, q = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const dx = a + i + P(a + i, b + j, c + k, 1) - X, dy = b + j + P(a + i, b + j, c + k, 2) - Y, dz = c + k + P(a + i, b + j, c + k, 3) - Z, d = dx * dx + dy * dy + dz * dz; if (d < m) { m = d; q = P(a + i, b + j, c + k, 4); } } return [Math.max(0, 1 - m * 1.15), q]; }; })();
const zamarra = (x, y, z) => { // chaleco abierto por delante, con un cuello que sube y el bajo en jirones
  const ax = Math.abs(x), t = tBrazo(ax, y); let d = smin(mix(li(x, y, z), ml(x, y, z), 0.5) - 0.030, cuerpoTela(x, y, z) - 0.007, 0.012) - 0.004 * cresta(ruido(x * 13, y * 11, z * 13)); if (y > 1.40) d = Math.min(d, elipsoide([0, 1.470, 0.000], [0.150, 0.070, 0.112])(x, y, z)); if (Math.abs(d) < 0.03) d -= 0.0105 * vedija(x, y, z)[0];
  let q = Math.max(d, -(d + 0.018)); q = smax(q, t - 0.112 + 0.012 * Math.sin(z * 70), 0.008); q = smax(q, 0.985 + 0.030 * Math.sin(Math.atan2(x, z) * 7) + 0.012 * ruido(x * 30, 1, z * 30) - y, 0.008); q = smax(q, y - 1.545, 0.008); if (z > 0) q = smax(q, 0.020 + 0.055 * smooth(1.28, 1.50, y) + 0.05 * smooth(1.12, 0.98, y) + 0.006 * Math.sin(y * 60) - ax, 0.008); return q; };
const pernera = espejo((x, y, z) => { if (y > 0.56 || y < 0.04) return 0.1; let d = li(x, y, z) - 0.018 - 0.008 * smooth(0.20, 0.12, y); if (Math.abs(d) < 0.03) d -= 0.0095 * vedija(x, y, z, 70)[0]; d += 0.010 * Math.max(...[0.16, 0.29, 0.42].map((h) => smooth(0.013, 0.004, Math.abs(y - h - 0.1 * z)))); return smax(Math.max(d, -(d + 0.014)), Math.max(y - 0.495 - 0.012 * Math.sin(Math.atan2(x - 0.11, z) * 5), 0.085 - y), 0.006); });
const colVedija = (x, y, z) => { const [h, q] = vedija(x, y, z), s = 1 + 0.35 * fbm(x * 15, y * 15, z * 15, 3), k = 1.62 * (0.62 + 0.38 * smooth(0, 0.6, h)) * (0.82 + 0.34 * q) * s * (1 - 0.4 * smooth(0.45, 0.10, y)); return [k, k * 0.97, k * 0.88]; };
const cuernoC = (() => { const P = []; for (let i = 0; i <= 22; i++) { const u = i / 22, a = 0.85 - u * 5.4, r = mix(0.068, 0.030, u); P.push([0.052 + 0.085 * Math.pow(u, 0.75), 1.722 + Math.sin(a) * r + 0.010, CZ - 0.028 + Math.cos(a) * r * 1.05, mix(0.0260, 0.0040, Math.pow(u, 0.85)), u]); } return espejo((x, y, z) => { let d = 1e9, U = 0; for (let i = 0; i < 22; i++) { const a = P[i], b = P[i + 1], e = capsula(a, b, a[3], b[3])(x, y, z); if (e < d) { d = e; U = mix(a[4], b[4], clamp(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1]) + (z - a[2]) * (b[2] - a[2])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 + (b[2] - a[2]) ** 2), 0, 1)); } } return d - 0.0024 * Math.sin(U * 120) * smooth(1, 0.7, U); }); })();
const huesoC = (x, y, z) => { // la calavera va calada como un yelmo: el hocico hace de visera
  const ax = Math.abs(x), hy = 1.752 - 0.42 * (z - CZ - 0.09), an = mix(0.052, 0.024, smooth(0.10, 0.27, z - CZ)); let d = domo(0.0125)(x, y, z); d = smin(d, elipsoide([0, 1.742, CZ + 0.085], [0.072, 0.040, 0.062])(x, y, z), 0.02);
  const mo = smax(smax((Math.hypot(ax / an, (y - hy) / 0.030) - 1) * 0.026, z - CZ - 0.262, 0.012), CZ + 0.05 - z, 0.01); d = smin(d, mo, 0.022); d = smin(d, elipsoide([0.058, 1.738, CZ + 0.098], [0.017, 0.019, 0.026])(ax, y, z), 0.010); // arcos de las cuencas
  d = smax(d, -elipsoide([0.073, 1.735, CZ + 0.104], [0.022, 0.0145, 0.0175])(ax, y, z), 0.004); d = smax(d, -elipsoide([0.010, hy + 0.024, CZ + 0.226], [0.0070, 0.018, 0.030])(ax, y, z), 0.004); // cuencas y ollares
  d += 0.0016 * smooth(0.0016, 0, Math.abs(x + 0.0025 * Math.sin(z * 190))) * smooth(CZ + 0.02, CZ + 0.05, z) + 0.0011 * fbm(x * 55, y * 55, z * 40, 3); // sutura y porosidad
  const baja = mix(1.600, 1.700, smooth(-0.03, 0.05, z - CZ)); d = smax(d, (z < CZ + 0.105 ? baja : hy - 0.022) - y, 0.004); return smax(d, -Math.max(domo(0.004)(x, y, z), z - CZ - 0.20), 0.003); };
const colHueso = (x, y, z) => { const c = cuernoC(x, y, z) < huesoC(x, y, z), n = fbm(x * 45, y * 45, z * 45, 4), r = 0.5 + 0.5 * Math.sin((Math.abs(x) * 0.6 + y - z * 0.4) * 520); if (c) { const k = 0.44 + 0.16 * n + 0.10 * r; return [k * 1.05, k * 0.82, k * 0.58]; } const k = 1.06 + 0.25 * n; return [k, k * 0.96, k * 0.84].map((v) => v * mix(1, 0.55, smooth(0.25, 0.6, fbm(x * 18, y * 26, z * 18, 3)))); };
const seis = !!process.env.SEIS, aparte = !!process.env.SIERVO || seis || siete, caras7 = piezas.filter((q) => /^cabeza_[gh]$/.test(q.nombre)); if (aparte) piezas.length = 0; if (aparte && !seis && !siete) {
  const vell = { lana: 1, ocl: sombraCuerpo, aoMin: 0.30, color: colVedija, err: 0.0014, errs: [0.016, 0.024, 0.045] };
  sdf('sie_zamarra', zamarra, [-0.36, 0.92, -0.24], [0.36, 1.58, 0.26], 0.0040, CUERO, pesoTunica, [17000, 7200, 2600, 560], vell);
  sdf('sie_perneras', pernera, [-0.26, 0.05, -0.16], [0.26, 0.54, 0.18], 0.0034, CUERO, pesoCuerpo, [12000, 4800, 1700, 380], { ...vell, isla: 0.01 });
  sdf('sie_craneo', (x, y, z) => Math.min(huesoC(x, y, z), cuernoC(x, y, z)), [-0.20, 1.56, -0.18], [0.20, 1.86, 0.33], 0.0021, HUESO, P1(H.cabeza), [19000, 7400, 2900, 700], { color: colHueso, ocl: cabOcl, err: 0.0009, isla: 0.01, aoMin: 0.25 });
}
// Las ropas del canto sexto (SEIS=1 node esculpir.mjs → src/datos/ropas.js): túnica hasta los pies para la casa de Eolo y las
// mujeres de Telépilo, el velo, y las pieles de foca, los colmillos y los brazaletes de bronce de los lestrigones.
const largo = (extra) => (x, y, z) => { // falda en columnas, hasta el tobillo
  const t = clamp((1.03 - y) / 0.96, 0, 1), c = mix(zc(y), 0.008, smooth(0.6, 0.2, y)), a = Math.atan2(x, z - c), rx = mix(0.158, 0.224, Math.pow(t, 0.42)) + 0.016 * smooth(0.20, 0.05, y) + extra, rz = mix(0.114, 0.186, Math.pow(t, 0.45)) + 0.016 * smooth(0.20, 0.05, y) + extra, e = (Math.hypot(x / rx, (z - c) / rz) - 1) * Math.min(rx, rz) * 1.08; if (Math.abs(e) > 0.06) return e * 0.8;
  const w = 0.5 * Math.sin(a * 3 + 1.1) + 0.8 * ruido(a * 1.7, y * 1.1, 3), on = Math.sin(a * 15 + w * 1.8) * 0.70 + Math.sin(a * 25 + w * 2.6 + y) * 0.30; return (e - (0.003 + 0.0165 * smooth(0.03, 0.7, t)) * on - 0.003 * ruido(x * 16, y * 6, z * 16)) * 0.72; };
const largo0 = largo(0), sobreP = cono(0.012, 1), bajoL = (x, z) => 0.070 + 0.010 * Math.sin(Math.atan2(x, z) * 5) + 0.004 * Math.sin(Math.atan2(x, z) * 15), bajoS = (x, z) => { const a = Math.atan2(x, z); return 0.795 + 0.028 * Math.sin(a * 2 + 0.6) + 0.010 * Math.sin(a * 13); };
const peploS = (x, y, z) => { let d = smax(cuerpoTela(x, y, z), 0.96 - y, 0.03); d = smax(d, Math.min(corteManga(x, y, z), Math.abs(x) - 0.215), 0.005); d = smin(d, smax(largo0(x, y, z), Math.max(y - 1.035, bajoL(x, z) - y), 0.008), 0.028); d = Math.min(d, smax(sobreP(x, y, z), Math.max(y - 1.02, bajoS(x, z) - y), 0.006)); const h = Math.abs(y - 1.024); if (h < 0.05) d = smax(d, ml(x, y, z) - 0.0150 - 2.0 * Math.max(0, h - 0.023), 0.004); return smax(d, -escote(x, y, z), 0.008); };
const peplo = (x, y, z) => { let d = peploS(x, y, z); if (y < 0.76) d = smax(d, -(largo0(x, y, z) + 0.0105), 0.003); const t = tBrazo(Math.abs(x), y); return t > 0.07 && Math.abs(x) > 0.205 ? smax(d, -(cuerpoTela(x, y, z) + 0.0098 + 0.02 * Math.max(smooth(0.115, 0.07, t), smooth(0.235, 0.205, Math.abs(x)))), 0.003) : d; };
const pesoLargo = (x, y, z) => { if (y >= 0.98) return pesoTunica(x, y, z); const P = pesoFalda(x, y, z), k = 0.42 * smooth(0.72, 0.30, y) * smooth(0.0, 0.07, Math.abs(x)), b = smooth(0.52, 0.34, y); return [...P.map(([h, w]) => [h, w * (1 - k)]), [x > 0 ? H.musloI : H.musloD, k * (1 - b)], [x > 0 ? H.piernaI : H.piernaD, k * b]]; };
const veloS = (x, y, z) => { let d = Math.min(domo(0.017)(x, y, z), capsula([0, 1.640, -0.014], [0, 1.50, -0.040], 0.088, 0.112)(x, y, z)); d = smin(d, smax(cuerpoTela(x, y, z) - 0.013, tBrazo(Math.abs(x), y) - 0.075, 0.02), 0.045); return y < 1.03 ? Math.min(d, sobreP(x, y, z) - 0.014) : d; };
const velo = (x, y, z) => { const a = Math.atan2(x, 0.06 - z), s = veloS(x, y, z) - 0.0050 * cresta(ruido(a * 4.4, y * 1.6, 2)) * smooth(1.76, 1.60, y); let d = Math.max(s, -(s + 0.0075)); const borde = y > 1.50 ? CZ + 0.050 - 0.35 * Math.max(0, 1.80 - y) ** 1.2 : mix(-0.005, CZ + 0.050 - 0.35 * 0.30 ** 1.2, smooth(1.10, 1.50, y)); d = smax(d, z - borde - 0.05 * smooth(0.10, 0.17, Math.abs(x)) * smooth(1.50, 1.42, y), 0.006); return smax(d, 0.70 + 0.05 * (x / 0.2) ** 2 + 0.008 * Math.sin(a * 17) - y, 0.006); };
const pesoVelo = (x, y, z) => { const t = smooth(1.46, 1.58, y); return t >= 1 ? [[H.cabeza, 1]] : [[H.cabeza, t], ...(y < 1.06 ? pesoFalda(x, y, z) : pesoTorso(x, y)).map(([h, w]) => [h, w * (1 - t)])]; };
const jiron = (x, z) => { const a = Math.atan2(x, z); return 0.640 + 0.040 * Math.sin(a * 3 + 0.8) + 0.024 * Math.sin(a * 7 + 2) + 0.012 * Math.sin(a * 19); };
const pielS = (x, y, z) => { let d = smin(mix(li(x, y, z), ml(x, y, z), 0.45) - 0.0245, cuerpoTela(x, y, z) - 0.006, 0.014) - 0.003 * cresta(ruido(x * 9, y * 8, z * 9)); if (y > 1.38) d = smin(d, elipsoide([0, 1.482, -0.006], [0.162, 0.062, 0.122])(x, y, z), 0.02); if (y < 1.12) d = smin(smax(d, 1.0 - y, 0.03), smax(cono(0.013, 0.55)(x, y, z), y - 1.05, 0.01), 0.03); const h = Math.abs(y - 1.024); return h < 0.06 ? smax(d, ml(x, y, z) - 0.0225 - 1.6 * Math.max(0, h - 0.022), 0.006) : d; };
const piel6 = (x, y, z) => { const ax = Math.abs(x), s = pielS(x, y, z); let q = Math.max(s, -(s + 0.0125)); q = smax(q, tBrazo(ax, y) - 0.088 + 0.010 * Math.sin(z * 60 + y * 30), 0.008); q = smax(q, jiron(x, z) - y, 0.007); q = smax(q, y - 1.552, 0.008); if (z > 0 && y > 1.03) q = smax(q, 0.012 + 0.085 * smooth(1.24, 1.52, y) + 0.004 * Math.sin(y * 70) - Math.abs(x - 0.05 * smooth(1.5, 1.05, y)), 0.008); if (y < 1.0) q = smax(q, 0.010 + 0.16 * (1 - y) * (z > 0 ? 1 : 0) - (z > 0 ? Math.abs(x - 0.05) : 9), 0.006); return q; };
const colFoca = (x, y, z) => { const m = smooth(0.06, 0.20, fbm(x * 11 + 3, y * 9, z * 11, 3)), p = smooth(0.24, 0.32, ruido(x * 34, y * 26, z * 34) + 0.4 * ruido(x * 70, y * 60, z * 70)), b = smooth(0.05, 0.0, y - jiron(x, z)), k = (0.95 + 0.55 * m) * (1 - 0.52 * p) * (1 - 0.30 * b) * (1 + 0.12 * fbm(x * 120, y * 26, z * 120, 2)); return [k, k * mix(0.98, 1.02, m), k * mix(0.96, 1.08, m)]; };
const COLM = (() => { const G = (q) => gradiente(pielS, ...q, 0.004), P = []; for (let i = -8; i <= 8; i++) { const t = i / 8 * 1.35; let c = [0.150 * Math.sin(t), 1.475 - 0.105 * Math.cos(t) ** 1.5, 0.02 + 0.125 * Math.cos(t)]; for (let k = 0; k < 14; k++) c = V.add(c, V.uni(G(c)), 0.0085 - pielS(...c)); const n = V.uni(G(c)), a = V.uni(V.sub([0, -1, 0], V.por(n, -n[1]))); P.push([c, V.add(V.add(c, a, i % 2 ? 0.036 : 0.052), n, 0.007), i % 2 ? 0.0068 : 0.0085]); } return P; })();
const dColm = (x, y, z) => { let d = 1e9; for (const [a, b, r] of COLM) d = Math.min(d, capsula(a, b, r, 0.0012)(x, y, z)); return d; }, dCuer = (x, y, z) => { let d = 1e9; for (let i = 0; i < COLM.length - 1; i++) d = Math.min(d, capsula(COLM[i][0], COLM[i + 1][0], 0.0042)(x, y, z)); return d; }, colmillos = (x, y, z) => Math.min(dColm(x, y, z), dCuer(x, y, z));
const brazal = espejo((x, y, z) => { const t = tBrazo(x, y), d = su(x, y, z); if (Math.abs(d) > 0.05) return 0.1; const h = Math.abs(t - 0.198), on = 0.0022 * Math.cos((t - 0.198) * 520) * smooth(0.034, 0.026, h); return smax(Math.max(d - 0.0085 - on, -(d - 0.0015)), h - 0.031, 0.002); });
if (seis) {
  sdf('les_peplo', peplo, [-0.36, 0.04, -0.26], [0.36, 1.54, 0.28], 0.0044, TELA, pesoLargo, [22000, 9000, 3600, 900], { isla: 0.01, color: manchado(0.16, 6, 0.10), ocl: (x, y, z) => Math.min(cu(x, y, z), peploS(x, y, z)), err: 0.0016 });
  sdf('les_velo', velo, [-0.30, 0.64, -0.30], [0.30, 1.86, 0.20], 0.0040, TELA2, pesoVelo, [14000, 5600, 2200, 560], { isla: 0.02, color: manchado(0.14, 6, 0.10), ocl: (x, y, z) => Math.min(cu(x, y, z), cabOcl(x, y, z)), err: 0.0015 });
  sdf('les_piel', piel6, [-0.36, 0.55, -0.28], [0.36, 1.58, 0.30], 0.0042, CUERO, pesoTunica, [17000, 7000, 2600, 600], { isla: 0.01, color: colFoca, ocl: sombraCuerpo, aoMin: 0.30, err: 0.0015 });
  sdf('les_colmillos', colmillos, [-0.24, 1.26, -0.06], [0.24, 1.56, 0.26], 0.0021, HUESO, pesoTunica, [9000, 3600, 1300, 260], { isla: 0, color: (x, y, z) => { if (dCuer(x, y, z) < dColm(x, y, z)) return [0.28, 0.20, 0.14]; const k = 1.05 + 0.3 * fbm(x * 60, y * 60, z * 60, 3); return [k, k * 0.93, k * 0.78]; }, ocl: pielS, err: 0.0009 });
  sdf('les_brazal', brazal, [-0.46, 1.06, -0.10], [0.46, 1.42, 0.10], 0.0024, BRONCE, pesoCuerpo, [7000, 2800, 1000, 260], { isla: 0.02, color: manchado(0.30, 30), ocl: cu, err: 0.0009 });
}

// Las piezas del canto séptimo (SIETE=1 node esculpir.mjs → src/datos/ropas7.js): Circe, con la melena en tirabuzones largos y el
// ceñidor de oro, y Hermes en figura de muchacho, con alas en las sandalias.
const pechoC = (x, y, z) => elipsoide([0.074, 1.305, 0.098], [0.066, 0.070, 0.064])(Math.abs(x), y, z), cintura = (y) => 0.021 * Math.exp(-(((y - 1.085) / 0.085) ** 2)), cuerpoC = (x, y, z) => smin(cuerpoTela(x, y, z) + (Math.abs(x) < 0.21 ? cintura(y) : 0) + 0.010 * smooth(0.02, 0.09, tBrazo(Math.abs(x), y)) * smooth(0.17, 0.21, Math.abs(x)), pechoC(x, y, z), 0.045);
const brazosC = () => { const M = mallaBrazos(0.085); for (let i = 0; i < M.p.length; i += 3) { const t = V.dot(V.sub([Math.abs(M.p[i]), M.p[i + 1], M.p[i + 2]], REP.muneca), DA), g = mix(0.0050, 0.0012, smooth(-0.10, 0.02, t)); for (let c = 0; c < 3; c++) M.p[i + c] -= M.n[i + c] * g; } return M; }; // más finos que los de los guerreros
const peploCS = (x, y, z) => { let d = smax(cuerpoC(x, y, z), 0.96 - y, 0.03); d = smax(d, Math.min(corteManga(x, y, z), Math.abs(x) - 0.215), 0.005); d = smin(d, smax(largo0(x, y, z), Math.max(y - 1.035, bajoL(x, z) - y), 0.008), 0.028); d = Math.min(d, smax(sobreP(x, y, z), Math.max(y - 1.02, bajoS(x, z) - y), 0.006)); const h = Math.abs(y - 1.024); if (h < 0.05) d = smax(d, ml(x, y, z) + 0.0035 - 2.0 * Math.max(0, h - 0.023), 0.004); return smax(d, -escote(x, y, z), 0.008); };
const peploC = (x, y, z) => { let d = peploCS(x, y, z); if (y < 0.76) d = smax(d, -(largo0(x, y, z) + 0.0150), 0.003); const t = tBrazo(Math.abs(x), y); return t > 0.07 && Math.abs(x) > 0.205 ? smax(d, -(cuerpoC(x, y, z) + 0.0098 + 0.02 * Math.max(smooth(0.115, 0.07, t), smooth(0.235, 0.205, Math.abs(x)))), 0.003) : d; };
const rizos = () => { // tirabuzones: cuatro mechones enroscados en cada uno, pegados a la cabeza, al cuello y a la espalda
  const dm = domo(-0.002), cu3 = capsula([0, 1.640, 0.010], [0, 1.50, -0.006], 0.066, 0.074), sup = (x, y, z) => Math.min(dm(x, y, z), cu3(x, y, z), smax(peploCS(x, y, z), y - 1.545, 0.01)), R = azar(77), N = 31, L = [];
  for (let i = 0; i < N; i++) { const t = i / (N - 1) * 2 - 1, s = t < 0 ? -1 : 1, at = Math.abs(t), a = Math.PI + t * 1.58, del = at > 0.88, fin = del ? 1.215 + 0.07 * R() : 1.03 + 0.12 * at * at + 0.06 * R(), r0 = 0.0092 + 0.0030 * R(), fa = R() * 6.28, on = R() * 6.28; let q = [Math.sin(a) * -0.086, 1.672 - 0.015 * at, CZ + Math.cos(a) * 0.112], P = [], y0 = q[1];
    for (let k = 0; k < 90 && q[1] > fin; k++) { const v = (y0 - q[1]) / (y0 - fin); for (let g = 0; g < 4; g++) { const n = V.uni(gradiente(sup, ...q, 0.004)); q = V.add(q, n, 0.0080 + 0.0055 * smooth(1.56, 1.48, q[1]) + 0.0065 * (i % 2) * smooth(0, 0.2, v) - sup(...q)); } if (at > 0.55) q[0] = s * Math.max(Math.abs(q[0]), 0.082 * smooth(0, 0.12, v));
      const n = V.uni(gradiente(sup, ...q, 0.004)); let d = [s * (del ? 0.12 : 0.10 * at) * smooth(1.60, 1.45, q[1]) + 0.05 * Math.sin(on + v * 5), -1, del ? 0.80 * smooth(1.56, 1.46, q[1]) * smooth(1.38, 1.44, q[1]) : 0]; d = V.uni(V.add(d, n, -V.dot(d, n))); const la = V.uni(V.cruz(n, d)); P.push({ q, n, la, d, v, r: r0 * mix(0.75, 1, smooth(0, 0.2, v)) * mix(1, 0.40, smooth(0.62, 1, v)), g: fa + k * 0.50 }); q = V.add(q, d, 0.0145); }
    L.push(P); }
  const s = { pos: [], nor: [], col: [], pes: [], uv: [], idx: [], corte: [0] }; let id = 0;
  for (const m of [0, 2, 1, 3]) for (const P of L) { const o = s.pes.length, U = P.length - 1, ton = 0.82 + 0.34 * R(); id = (id + 11) % 32; P.forEach(({ q, n, la, d, r, g }, j) => { const f = g + m * Math.PI / 2, v = j / U, nn = V.uni(V.add(V.por(n, Math.cos(f)), la, Math.sin(f))), tg = V.uni(V.add(d, V.uni(V.cruz(d, nn)), 0.42)), ac = V.uni(V.cruz(tg, nn)), c = V.add(q, nn, r * 0.60), w = r * 1.20 * (1 - 0.75 * smooth(0.90, 1, v)), ao = mix(0.62, 1, smooth(-0.6, 0.7, V.dot(nn, n))) * mix(0.7, 1, smooth(0, 0.12, v)); for (const e of [-1, 0, 1]) { s.pos.push(...V.add(V.add(c, ac, e * w), nn, e ? -w * 0.50 : w * 0.12)); s.nor.push(...V.uni(V.add(nn, ac, e * 0.8))); const k = ton * mix(0.9, 1.15, v); s.col.push(k, k, k, ao); s.uv.push((id + 0.5 + e * 0.46) / 32, Math.max(0.004, v * 0.86)); const t = smooth(1.42, 1.58, q[1]); s.pes.push(t >= 1 ? [[H.cabeza, 1]] : [[H.cabeza, t], ...pesoTorso(q[0], q[1]).map(([h, w2]) => [h, w2 * (1 - t)])]); } });
    for (let j = 0; j < U; j++) for (let e = 0; e < 2; e++) { const a = o + j * 3 + e, b = a + 1, c = a + 3, d = a + 4; s.idx.push(a, b, c, b, d, c); } s.corte.push(s.idx.length); }
  for (let t = 0; t < s.idx.length; t += 3) { const Q = (i) => s.pos.slice(i * 3, i * 3 + 3), [a, b, c] = s.idx.slice(t, t + 3); if (V.dot(V.cruz(V.sub(Q(b), Q(a)), V.sub(Q(c), Q(a))), s.nor.slice(a * 3, a * 3 + 3)) < 0) { s.idx[t + 1] = c; s.idx[t + 2] = b; } }
  return junta([s], [1, 0.75, 0.5, 0.25]);
};
const ALA = [[0.0, 0.050, 0.012], [0.020, 0.044, 0.010], [0.040, 0.036, 0.0085], [0.058, 0.026, 0.007]], alas = espejo((x, y, z) => { // tres plumas a cada lado del tobillo
  if (y > 0.26 || y < 0.05) return 0.1; const cx = 0.158, X = x - cx - 0.10 * (y - 0.11); let d = 1e9; for (const [k, l, r] of ALA) { const a = [0, 0.112 + k * 0.75, -0.022], b = [0, 0.128 + k * 1.25 + l * 0.55, -0.050 - l * 1.05]; const e = capsula(a, b, r, 0.0022)(0, y, z); d = Math.min(d, Math.max(e, Math.abs(X) - 0.0032 + 0.0012 * smooth(0.0, 0.003, Math.abs(e + 0.004)))); } return d * 0.9; });
if (siete) {
  piezas.push(...caras7); malla('cejas_g', cejas('g', 0.72), PELO); malla('cejas_h', cejas('h', 0.88), PELO);
  malla('pelo_g', pelo('g', { largo: 0.120, grosor: 0.0150, n: 640, ancho: 0.0060, onda: 0.42, vueltas: 1.8, giro: 0.10, punta: 0, tipo: 'raya', baja: -0.0035, semilla: 41, seg: 10, nuca: 0.70 }), PELO);
  malla('pelo_h', pelo('h', { largo: 0.052, grosor: 0.0150, n: 640, ancho: 0.0060, onda: 0.40, vueltas: 1.3, giro: 1.9, punta: 0.003, tipo: 'ondas', baja: -0.002, semilla: 42, seg: 9 }), PELO);
  malla('cir_rizos', rizos, PELO); malla('cir_brazos', brazosC, PIEL, [16000, 6000, 2400, 700], { color: () => [1, 1, 1], ocl: sinMano(sombraCuerpo), aoMin: 0.45, coste: 9 });
  sdf('cir_peplo', peploC, [-0.36, 0.04, -0.26], [0.36, 1.54, 0.28], 0.0044, TELA, pesoLargo, [23000, 9000, 3600, 900], { isla: 0.01, color: manchado(0.10, 6, 0.04), ocl: (x, y, z) => Math.min(cu(x, y, z), peploCS(x, y, z)), err: 0.0015 });
  sdf('cir_cenidor', (x, y, z) => { const cb = Math.abs(y - 1.026), cd = ml(x, y, z) - 0.0030, c = smax(smax(cd - 0.0016 * smooth(0.004, 0.0, Math.abs(cb - 0.016)) - 0.0010 * Math.cos(Math.atan2(x, z) * 60) * smooth(0.012, 0.008, cb), cb - 0.021, 0.003), -(cd + 0.010), 0.002), hx = Math.min(Math.abs(x - 0.012), Math.abs(x + 0.016)); if (z < 0) return c; const cu2 = smax(Math.abs(sobreP(x, y, z) - 0.0052) - 0.0030, Math.max(hx - 0.0052, y - 1.020, 0.835 - y + (x > 0 ? 0 : 0.03)), 0.002); return Math.min(c, cu2); }, [-0.23, 0.80, -0.15], [0.23, 1.07, 0.26], 0.0024, ORO, (x, y, z) => (y < 1.0 ? pesoFalda(x, y, z) : pesoTorso(x, y)), [7000, 2900, 1100, 260], { color: manchado(0.2, 40), ocl: peploCS, err: 0.0012, isla: 0.01 });
  sdf('her_alas', alas, [-0.21, 0.05, -0.16], [0.21, 0.27, 0.02], 0.0016, ORO, (x) => [[x > 0 ? H.piernaI : H.piernaD, 1]], [6000, 2200, 800, 180], { color: manchado(0.2, 40), err: 0.0007, isla: 0.01 });
}

// ------------------------------------------------------------------ de campo o malla a pieza con cuatro niveles
function sinIslas(tri, n, minimo) { // quita trozos sueltos
  const p = new Int32Array(n).map((_, i) => i), raiz = (a) => { while (p[a] !== a) a = p[a] = p[p[a]]; return a; };
  for (let i = 0; i < tri.length; i += 3) { const a = raiz(tri[i]); p[raiz(tri[i + 1])] = a; p[raiz(tri[i + 2])] = a; }
  const c = new Map(); for (let i = 0; i < tri.length; i += 3) { const r = raiz(tri[i]); c.set(r, (c.get(r) || 0) + 1); }
  const corte = tri.length / 3 * minimo; return tri.filter((_, i) => c.get(raiz(tri[i - i % 3])) >= corte);
}
const GASTA = { [BRONCE]: 0.55, [CUERO]: 0.60, [HUESO]: 0.25, [TELA]: 0.18, [ESCAMAS]: 0.3 };
function esculpe(q) {
  let pos, nor, idx, w = null, uv = null, cl = null; const listo = q.hace ? q.hace() : null;
  if (listo && !listo.simple) { const n = listo.pes.length; return { nombre: q.nombre, mat: q.mat, pos: Float32Array.from(listo.pos), nor: Float32Array.from(listo.nor), col: Float32Array.from(listo.col), pes: listo.pes, uv: listo.uv ? Float32Array.from(listo.uv) : null, idx: Uint32Array.from(listo.idx), idx1: Uint32Array.from(listo.idx1), idx2: Uint32Array.from(listo.idx2), idx3: Uint32Array.from(listo.idx3), n }; }
  const f = q.f;
  if (listo) { pos = Float32Array.from(listo.p); nor = Float32Array.from(listo.n); idx = Uint32Array.from(listo.tri); w = listo.w; if (listo.uv) { uv = Float32Array.from(listo.uv); cl = listo.c; } } else {
    const m = mallar(f, q.min, q.max, q.paso); idx = sinIslas(m.tri, m.pos.length / 3, q.isla ?? 0.04); if (!idx.length) throw new Error('pieza vacía: ' + q.nombre); pos = m.pos; nor = new Float32Array(pos.length); const vistos = new Uint8Array(pos.length / 3); for (const i of idx) if (!vistos[i]) { vistos[i] = 1; nor.set(gradiente(f, pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], Math.max(0.0007, q.paso * 0.4)), i * 3); }
  }
  const NU = () => { const n = pos.length / 3, a = new Float32Array(n * 5); for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) a[i * 5 + c] = nor[i * 3 + c]; a[i * 5 + 3] = uv[i * 2]; a[i * 5 + 4] = uv[i * 2 + 1]; } return a; };
  const simplifica = (ind, t, err) => (ind.length <= t * 3 ? ind : uv ? MeshoptSimplifier.simplifyWithAttributes(ind, pos, 3, NU(), 5, [0.35, 0.35, 0.35, 0.5, 0.5], null, t * 3, err * 1.6, ['ErrorAbsolute'])[0] : MeshoptSimplifier.simplifyWithAttributes(ind, pos, 3, nor, 3, [0.35, 0.35, 0.35], null, t * 3, err, ['ErrorAbsolute'])[0]);
  const i0 = simplifica(idx, q.tris[0], (q.err ?? 0.001) * 3), usados = Uint32Array.from(i0), [mapa, unicos] = MeshoptEncoder.reorderMesh(usados, true, true), P = new Float32Array(unicos * 3), N = new Float32Array(unicos * 3), W = [], col = new Float32Array(unicos * 4), U = uv && new Float32Array(unicos * 2), CL = uv && new Float32Array(unicos * 4), ocl = q.ocl || f;
  if (unicos > 65535) throw new Error('demasiados vértices'); for (let i = 0; i < mapa.length; i++) if (mapa[i] !== 0xffffffff) { for (let c = 0; c < 3; c++) { P[mapa[i] * 3 + c] = pos[i * 3 + c]; N[mapa[i] * 3 + c] = nor[i * 3 + c]; } if (w) W[mapa[i]] = [...w[i]]; if (uv) { for (let c = 0; c < 2; c++) U[mapa[i] * 2 + c] = uv[i * 2 + c]; for (let c = 0; c < 4; c++) CL[mapa[i] * 4 + c] = cl[i * 4 + c]; } }
  pos = P; nor = N; uv = U; let idx1 = new Uint32Array(0), idx2 = idx1, idx3 = idx1; if (q.tris[1]) { const [e1, e2, e3] = q.errs || [0.004, 0.010, 0.020]; idx1 = simplifica(usados, q.tris[1], e1); idx2 = simplifica(idx1, q.tris[2], e2); idx3 = simplifica(idx2, q.tris[3], e3); if (idx3.length > q.tris[3] * 3 * 1.5) idx3 = MeshoptSimplifier.simplifySloppy(idx2, pos, 3, null, q.tris[3] * 3, 0.3)[0]; }
  for (let i = 0; i < unicos; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], g = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]; let o = 0, pt = 0;
    for (const [d, k] of [[0.006, 0.7], [0.014, 1], [0.03, 0.9], [0.06, 0.7]]) { const a = [x + g[0] * d, y + g[1] * d, z + g[2] * d], e = f ? Math.min(ocl(...a), f(...a)) : ocl(...a); o += k * clamp(1 - e / d, 0, 1.2); pt += k; }
    let fi = 0; if (f) { const h = 0.0022, m = Math.max(0.3, Math.min(1.2, f(x + g[0] * h, y + g[1] * h, z + g[2] * h) / h)), v = -f(x - g[0] * h, y - g[1] * h, z - g[2] * h) / (h * m); fi = smooth(0.80, 0.25, v); } // aristas: ahí se gasta el cuero y brilla el bronce
    const ao0 = clamp(1 - 0.92 * o / pt, 0.08, 1), ao = q.claro ? mix(ao0, 1, q.claro(x, y, z)) : ao0, c = (q.color ? q.color(x, y, z) : [1, 1, 1]).map((v, j) => v * (1 + fi * (GASTA[q.mat] || 0)) * (uv ? CL[i * 4 + j] : 1)); col.set([c[0], c[1], c[2], (q.aoMin ? mix(q.aoMin, 1, smooth(0.05, 0.95, ao)) : ao) * (uv ? CL[i * 4 + 3] : 1)], i * 4); if (!w) W[i] = q.pesos(x, y, z);
  }
  return { nombre: q.nombre, mat: q.mat, lana: q.lana, pos, nor, col, uv, pes: W, idx: usados, idx1, idx2, idx3 };
}

// ------------------------------------------------------------------ exportación
const partes = [], bloques = []; let desp = 0, totV = 0, totT = 0;
const escribe = (b) => { const o = desp; bloques.push(Buffer.from(b.buffer, b.byteOffset, b.byteLength)); desp += b.byteLength; return o; };
function delta(a, c) { // diferencias por componente, con bytes altos y bajos separados: comprime mucho mejor
  const n = a.length / c, dos = a.BYTES_PER_ELEMENT === 2, out = new Uint8Array(a.length * a.BYTES_PER_ELEMENT);
  for (let k = 0; k < c; k++) for (let i = 0, ant = 0; i < n; i++) { const v = a[i * c + k], d = v - ant, q = k * n + i; ant = v; if (dos) { const s = d << 16 >> 16, z = ((s << 1) ^ (s >> 31)) & 0xffff; out[q] = z & 255; out[a.length + q] = z >> 8; } else out[q] = d & 255; } return out;
}
function exportar(r) {
  // los vértices se renumeran por orden de uso para que las diferencias sean pequeñas
  const n = r.pes.length, { pos, nor, col, pes } = r, mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { mn[c] = Math.min(mn[c], pos[i * 3 + c]); mx[c] = Math.max(mx[c], pos[i * 3 + c]); }
  const qp = new Uint16Array(n * 3), qn = new Uint16Array(n * 3), qc = new Uint8Array(n * 4), qi = new Uint8Array(n * 4), qw = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) { qp[i * 3 + c] = Math.round((pos[i * 3 + c] - mn[c]) / (mx[c] - mn[c] || 1) * 65535); qn[i * 3 + c] = Math.round(clamp(nor[i * 3 + c], -1, 1) * 1023) + 1023; } for (let c = 0; c < 4; c++) qc[i * 4 + c] = clamp(Math.round(col[i * 4 + c] * (c < 3 ? 128 : 255)), 0, 255);
    const w = pes[i].filter((q) => q[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), s = w.reduce((a, q) => a + q[1], 0); if (!w.length) throw new Error('vértice sin hueso en ' + r.nombre); let resto = 255; w.forEach((q, j) => { const v = j === w.length - 1 ? resto : Math.min(resto, Math.round(q[1] / s * 255)); qi[i * 4 + j] = q[0]; qw[i * 4 + j] = v; resto -= v; });
  }
  const e = { n: r.nombre, v: n, mat: r.mat, min: mn, max: mx, p: escribe(delta(qp, 3)), no: escribe(delta(qn, 3)), c: escribe(delta(qc, 4)), i: escribe(delta(qi, 4)), w: escribe(delta(qw, 4)), t: [], k: [] }; for (const l of [r.idx, r.idx1, r.idx2, r.idx3]) { e.t.push(l.length); e.k.push(escribe(delta(Uint16Array.from(l), 1))); } if (r.x) e.x = r.x; if (r.lana) e.f = 1; if (r.uv) e.u = escribe(delta(Uint16Array.from(r.uv, (v) => Math.round(clamp(v, 0, 1) * 65535)), 2));
  partes.push(e); totV += n; totT += r.idx.length / 3; console.log(r.nombre.padEnd(24), 'v', String(n).padStart(6), ' niveles', [r.idx, r.idx1, r.idx2, r.idx3].map((l) => String(l.length / 3).padStart(6)).join(' '));
}

function ojos(k) { // media esfera por ojo; el iris lo dibuja el material a partir de la dirección guardada en aMat
  const pos = [], nor = [], col = [], pes = [], x = [], idx = [], idx1 = [], S = 24, A = [0, 8, 16, 24, 34, 48, 66, 90]; for (const s of [1, -1]) { const { ojo: c, R } = PM[k], o = pes.length;
    A.forEach((g) => { for (let j = 0; j < S; j++) { const a = g * Math.PI / 180, b = j / S * Math.PI * 2, n = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]; pos.push(s * c[0] + n[0] * R, c[1] + n[1] * R, c[2] + n[2] * R); nor.push(...n); col.push(1, 1, 1, clamp(1 - 0.55 * smooth(0.02, 0.30, n[1]) - 0.25 * smooth(0.25, 0.8, Math.abs(n[0])) - 0.18 * smooth(-0.2, -0.45, n[1]), 0.2, 1)); pes.push([[s > 0 ? H.ojoI : H.ojoD, 1]]); x.push(...n.map((q) => Math.round(q * 127 + 128))); } });
    for (let r = 0; r < A.length - 1; r++) for (let j = 0; j < S; j++) { const a = o + r * S + j, b = o + r * S + (j + 1) % S; idx.push(a, a + S, b, b, a + S, b + S); if (j % 2 === 0 && r % 2 === 0 && r < 6) { const d = o + r * S + (j + 2) % S; idx1.push(a, a + 2 * S, d, d, a + 2 * S, d + 2 * S); } } }
  return { nombre: 'ojos_' + k, mat: OJO, pos, nor, col, pes, idx, idx1: idx, idx2: idx1, idx3: idx1, x };
}
function capa() { // hoja de tela prendida en los hombros, repartida entre 3 x 4 huesos de tela
  const U = 48, W = 48, pos = [], nor = [], col = [], pes = [], idx = [], id1 = [], id2 = [], id3 = [];
  const fuera = (p) => { if (p[1] < 1.02) return p; for (let i = 0; i < 6; i++) { const d = Math.min(corazaPlacas(...p), corazaEscamas(...p)); if (d >= 0.013) break; const g = gradiente((x, y, z) => Math.min(corazaPlacas(x, y, z), corazaEscamas(x, y, z)), ...p, 0.004); p = V.add(p, V.uni([g[0], g[1] * 0.35, g[2]]), 0.014 - d); } return p; };
  const P0 = (u, v) => { const a = u * mix(1.86, 1.00, smooth(0, 0.42, v)), r = mix(0.166, 0.300, Math.pow(v, 0.9)), y = mix(1.490, 0.36, v) - 0.055 * u * u * (1 - v), w = 1.1 * Math.sin(v * 2.6 + u * 1.7), pl = 0.024 * smooth(0.05, 0.6, v) * (Math.sin(u * 9.5 + w) * 0.7 + Math.sin(u * 17 + w * 1.6 + 1) * 0.3) + 0.0045 * Math.sin(u * 33 + v * 5 + w) * smooth(0, 0.3, v), e = mix(0.66, 0.80, v); return [Math.sin(a) * (r + pl), y, -Math.cos(a) * (r + pl) * e + 0.006 - 0.045 * smooth(0.1, 0.5, v) * (1 - v)]; };
  // la hoja se calcula en una rejilla y se alisa: así el borde cae limpio aunque la armadura la empuje
  let G = []; for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) G.push(fuera(P0(i / U * 2 - 1, j / W))); const G0 = (i, j) => G[j * (U + 1) + i];
  for (let r = 0; r < 14; r++) { G = G.map((p, q) => { const i = q % (U + 1), j = (q - i) / (U + 1); if (j === 0) return i === 0 || i === U ? p : p.map((v, k) => v * 0.5 + (G0(i - 1, 0)[k] + G0(i + 1, 0)[k]) * 0.25); const ve = [G0(i, j - 1), j < W ? G0(i, j + 1) : p]; if (i > 0 && i < U) ve.push(G0(i - 1, j), G0(i + 1, j)); const f = 0.7 * smooth(0.62, 0.30, j / W); return f > 0 ? p.map((v, k) => mix(v, ve.reduce((a, b) => a + b[k], 0) / ve.length, f)) : p; }); if (r % 5 === 4 && r < 12) G = G.map(fuera); }
  const P = (u, v) => { const a = clamp((u + 1) / 2 * U, 0, U - 1e-6), b = clamp(v * W, 0, W - 1e-6), i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j; return [0, 1, 2].map((k) => mix(mix(G0(i, j)[k], G0(i + 1, j)[k], s), mix(G0(i, j + 1)[k], G0(i + 1, j + 1)[k], s), t)); };
  for (const c of [0, 1]) for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) {
    const u = i / U * 2 - 1, v = j / W, p = P(u, v), a0 = P(Math.max(-1, u - 1.6 / U), v), a = P(Math.min(1, u + 1.6 / U), v), b0 = P(u, Math.max(0, v - 0.8 / W)), b = P(u, Math.min(1, v + 0.8 / W)); let n = V.uni(V.cruz(V.sub(a, a0), V.sub(b, b0))); if (V.dot(n, [p[0], 0, p[2]]) < 0) n = V.por(n, -1); const s = c ? -1 : 1; pos.push(...V.add(p, n, -0.004 * c)); nor.push(...V.por(n, s)); const f = (1 + 0.28 * fbm(p[0] * 6, p[1] * 6, p[2] * 6)) * (1 - 0.32 * smooth(0.75, 1, v)); col.push(f, f, f, c ? 0.5 : clamp(0.80 + 11 * (Math.hypot(p[0], (p[2] - 0.006) / mix(0.66, 0.8, v)) - mix(0.166, 0.300, Math.pow(v, 0.9)) - 0.0), 0.45, 1));
    const cx = (u + 1), fy = Math.max(0, (v - 0.04) / 0.96) * 3, i0 = Math.min(1, Math.floor(cx)), j0 = Math.min(2, Math.floor(fy)), fx = cx - i0, fv = fy - j0, w = []; for (const [q, r, k] of [[i0, j0, (1 - fx) * (1 - fv)], [i0 + 1, j0, fx * (1 - fv)], [i0, j0 + 1, (1 - fx) * fv], [i0 + 1, j0 + 1, fx * fv]]) w.push([CAPA0 + r * 3 + q, k]); pes.push(w);
  }
  const N = (U + 1) * (W + 1), malla2 = (sal, p) => { for (const c of [0, 1]) for (let j = 0; j < W; j += p) for (let i = 0; i < U; i += p) { const j2 = Math.min(W, j + p), i2 = Math.min(U, i + p), a = c * N + j * (U + 1) + i, b = c * N + j * (U + 1) + i2, d = c * N + j2 * (U + 1) + i, e = c * N + j2 * (U + 1) + i2; c ? sal.push(a, b, d, b, e, d) : sal.push(a, d, b, b, d, e); } }; malla2(idx, 1); malla2(id1, 2); malla2(id2, 3); malla2(id3, 6);
  return { nombre: 'capa', mat: TELA2, pos, nor, col, pes, idx, idx1: id1, idx2: id2, idx3: id3 };
}

if (!isMainThread) { parentPort.on('message', (i) => parentPort.postMessage([i, esculpe(piezas[i])])); parentPort.postMessage(null); } else {
  const solo = process.argv.slice(2), copia = tmpdir() + '/odisea-piezas2.bin', antes = solo.length && existsSync(copia) ? deserialize(readFileSync(copia)) : {};
  const hechas = await new Promise((listo, mal) => { // las piezas se reparten entre hilos; las más costosas primero
    const coste = (q) => (q.f ? (q.max[0] - q.min[0]) * (q.max[1] - q.min[1]) * (q.max[2] - q.min[2]) / q.paso ** 3 : 4e5), res = piezas.map((q) => (solo.some((t) => q.nombre.includes(t)) ? undefined : antes[q.nombre])), cola = piezas.map((q, i) => i).filter((i) => !res[i]).sort((a, b) => coste(piezas[b]) - coste(piezas[a])); let n = piezas.length - cola.length; if (!cola.length) return listo(res);
    for (let h = 0; h < Math.min(availableParallelism(), 8); h++) { const w = new Worker(new URL(import.meta.url), { workerData: campos }); w.on('error', mal); w.on('message', (m) => { if (m) { res[m[0]] = m[1]; if (++n === piezas.length) listo(res); } if (cola.length) w.postMessage(cola.shift()); else w.unref(); }); }
  });
  if (aparte) { for (const r of hechas) exportar(r); if (siete) for (const k of ['g', 'h']) exportar(ojos(k)); const z = gzipSync(Buffer.concat(bloques), { level: 9 }); writeFileSync(new URL(siete ? '../src/datos/ropas7.js' : seis ? '../src/datos/ropas.js' : '../src/datos/siervo.js', import.meta.url), `// Generado por tools/esculpir.mjs con ${siete ? 'SIETE' : seis ? 'SEIS' : 'SIERVO'}=1. No editar a mano.\nexport const PARTES = ${JSON.stringify(partes, (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(5) : v))};\nexport const BIN = '${z.toString('base64')}';\n`); console.log('total', totV, 'vértices', totT, 'triángulos', Math.round(z.length / 1024 * 1.33), 'KB'); process.exit(0); }
  writeFileSync(copia, serialize(Object.fromEntries(hechas.map((r) => [r.nombre, r])))); for (const r of hechas) exportar(r); for (const k of K) exportar(ojos(k)); exportar(capa());
  const datos = gzipSync(Buffer.concat(bloques), { level: 9 }), r4 = (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(5) : v), oj = PM.a.ojo, mandi = hueso(CUERPO.a, 'jaw');
  mkdirSync(new URL('../src/datos/', import.meta.url), { recursive: true });
  writeFileSync(new URL('../src/datos/personajes.js', import.meta.url), `// Generado por tools/esculpir.mjs. No editar a mano.\nexport const PARTES = ${JSON.stringify(partes, r4)};\nexport const REPOSO = ${JSON.stringify({ ...REP, clavicula: hueso(CUERPO.a, 'clavicle.L'), ojo: oj, mandibula: mandi }, r4)};\nexport const MANO = ${JSON.stringify(LISTA.brazo.extra.mano, r4)};\nexport const BIN = '${datos.toString('base64')}';\n`);
  console.log('total', totV, 'vértices', totT, 'triángulos', (datos.length / 1024).toFixed(0), 'KB gzip'); process.exit(0);
}
void DEDOI0; void ORO;
