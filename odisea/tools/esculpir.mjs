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
import { base, mechones, junta, aligera, azar } from './pelo.mjs';
import { CARAS } from './caras.mjs';
import { leePiel } from './piel.mjs';

await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
const PIEL = 0, PELO = 1, TELA = 2, TELA2 = 3, CUERO = 4, BRONCE = 5, OJO = 6, HUESO = 7, ESCAMAS = 8, ORO = 9; // orden de la paleta en src/personajes/modelo.js

// ------------------------------------------------------------------ cuerpos
const FORMA = Object.fromEntries(Object.entries(CARAS).map(([k, f]) => [k, forma(f)]));
const CUERPO = Object.fromEntries(Object.entries(FORMA).map(([k, v]) => [k, postura(v)]));
const triCuerpo = triangula(MALLA.body);
const campos = isMainThread ? (() => {
  const q = { cuerpo: campo(CUERPO.a, triCuerpo, [-0.02, -0.02, -0.20], [0.66, 1.86, 0.26], 0.004) }; q.suave = alisa(q.cuerpo, 1.1); q.liso = alisa(q.cuerpo, 3.4); q.muyLiso = alisa(q.cuerpo, 6);
  for (const k in CARAS) q['cab_' + k] = alisa(campo(CUERPO[k], triCuerpo, [-0.01, 1.42, -0.12], [0.13, 1.83, 0.20], 0.0028, 0.02), 0.8);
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
  const f = smax(falda(x, y, z), Math.max(y - 1.035, bajo(x, z) - y), 0.008); return smax(smin(d, f, 0.028), -escote(x, y, z), 0.008);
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
  if (y > 0.22) return 0.1; const suela = smax(smax(li(x, 0.026, z) - 0.0045, y - 0.0075, 0.003), -0.0075 - y, 0.003); const d = su(x, y, z) - 0.0034; let q = 1e9;
  for (const [zz, inc] of [[0.098, 0.25], [0.052, 0.55], [0.008, 0.85]]) q = Math.min(q, Math.abs(z - zz + (y - 0.05) * inc) - 0.0070);
  q = Math.min(q, Math.max(Math.abs(x - 0.116 - (z - 0.05) * 0.10) - 0.0055, 0.0 - z, z - 0.11)); let s = smax(d, q, 0.002); for (const h of [0.108, 0.148]) s = Math.min(s, smax(d, Math.abs(y - h + z * 0.18) - 0.0062, 0.002)); return Math.min(suela, Math.max(s, -y));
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
for (const k in CARAS) { const v = CUERPO[k], a = hueso(v, 'oris05', 'tail'), b = hueso(v, 'oris01', 'tail'); PM[k] = { ojo: hueso(v, 'eye.L'), boca: (a[1] + b[1]) / 2, com: hueso(v, 'levator05.L'), bar: hueso(v, 'jaw', 'tail'), nariz: hueso(v, 'special03', 'tail') }; }
const cara = (k) => { const m = PM[k], e = 0.072 / (m.ojo[1] - m.boca), b = 0.052 / (m.boca - m.bar[1]); return (x, y, z) => { const l = y - m.boca; return [Math.abs(x), l > 0 ? l * e : l * b, z]; }; }; // alturas medidas desde la boca, iguales para todas las caras
const colorPiel = (k) => {
  if (!k) return (x, y, z) => { const s = 0.10 * fbm(x * 24, y * 24, z * 24, 3), suc = smooth(0.35, 0.02, y) * 0.30 + 0.10 * Math.max(0, fbm(x * 9, y * 9, z * 9)); const r = V.sub([Math.abs(x), y, z], mu), nud = smooth(0.018, 0.004, Math.abs(V.dot(r, DA) - 0.113)) * (V.dot(r, NP) < 0.006 ? 1 : 0) * 0.5; return [(1 + s) * (1 - suc), (1 + s * 1.1) * (1 - suc * 1.05) * (1 - 0.16 * nud), (1 + s * 1.1) * (1 - suc * 1.15) * (1 - 0.18 * nud)]; };
  const C = cara(k), ed = k === 'c' ? 1.3 : k === 'a' ? 1 : k === 'b' ? 0.6 : 0.15, vello = k === 'd' ? 0.07 : 0.20;
  const zb = zonaBarba(k);
  return (x, y, z) => {
    const [ax, l, zz] = C(x, y, z), s = 0.11 * fbm(x * 24, y * 24, z * 24, 3) + 0.05 * ruido(x * 170, y * 170, z * 170) * ed; let r = 1 + s, g = 1 + s * 1.15, b = 1 + s * 1.15;
    const lab = smooth(1.12, 0.80, Math.hypot(ax / 0.0285, l / (l > 0 ? 0.0095 : 0.0125))) * (zz > 0.09 ? 1 : 0); r *= 1 - 0.14 * lab; g *= 1 - 0.36 * lab; b *= 1 - 0.30 * lab;
    const nar = smooth(0.020, 0.006, Math.hypot(ax, l - 0.031)) * (zz > 0.13 ? 1 : 0), mej = smooth(0.034, 0.004, Math.hypot(ax - 0.046, l - 0.040)), ore = ax > 0.077 && zz < 0.055 && l > 0.02 ? 1 : 0, roj = 0.75 * nar + 0.55 * mej + 0.6 * ore; g *= 1 - 0.17 * roj; b *= 1 - 0.19 * roj;
    const oj = smooth(0.026, 0.011, Math.hypot(ax - 0.031, (l - 0.0685) * 1.35)) * (zz > 0.09 ? 1 : 0) * (0.6 + 0.4 * ed); r *= 1 - 0.13 * oj; g *= 1 - 0.18 * oj; b *= 1 - 0.15 * oj;
    const som = smooth(0.030, 0.008, l - 0.45 * Math.max(0, ax - 0.035)) * smooth(0.035, 0.060, zz) * smooth(-0.075, -0.05, l) * vello * (1 - lab); r *= 1 - som; g *= 1 - som * 0.92; b *= 1 - som * 0.80;
    const raiz = smooth(-1.7, 0.1, zb(x, y, z)) * (0.55 + 0.35 * ruido(x * 420, y * 300, z * 420)) * 0.62 * (1 - lab); r *= 1 - raiz; g *= 1 - raiz * 0.97; b *= 1 - raiz * 0.92;
    const cab = smooth(0.150, 0.165, l) * 0.12; r *= 1 - cab; g *= 1 - cab; b *= 1 - cab; const m = 0.10 * ed * Math.max(0, fbm(x * 60, y * 60, z * 60, 2)); return [r * (1 - m), g * (1 - m * 1.25), b * (1 - m * 1.35)];
  };
};
const cacheM = {};
const mallaCabeza = (k) => cacheM[k] ||= (() => { // cabeza y cuello con una subdivisión
  let m = recorta({ p: CUERPO[k], w: PESOS, c: MALLA.body }, (x, y, z) => y > 1.36 && Math.abs(x) < 0.17 && !(z > 0.03 && z < 0.118 && Math.abs(x) < 0.034 && y > 1.545 && y < 1.60 && cu(x, y, z) < -0.012)); m = subdivide(subdivide(m)); m = recorta(m, (x, y) => y > 1.385 && Math.abs(x) < 0.155);
  const tri = triangula(m.c); return { p: m.p, w: m.w, tri, n: normales(m.p, tri) };
})();
const mallaMiembros = (f, f2, veces = 2) => { let m = recorta({ p: CUERPO.a, w: PESOS, c: MALLA.body }, f); for (let i = 0; i < veces; i++) m = subdivide(m); m = recorta(m, f2); const tri = triangula(m.c); return { p: m.p, w: m.w, tri, n: normales(m.p, tri) }; };

const simplifica3 = (ind, pos, nor, t, err) => (ind.length <= t * 3 ? ind : MeshoptSimplifier.simplifyWithAttributes(ind, pos, 3, nor, 3, [0.35, 0.35, 0.35], null, t * 3, err, ['ErrorAbsolute'])[0]);
// ------------------------------------------------------------------ pelo
const lineaBarba = [[0, 0.0185], [0.012, 0.0175], [0.022, 0.0125], [0.031, 0.0040], [0.040, 0.0045], [0.052, 0.0130], [0.062, 0.0330], [0.070, 0.0600], [0.080, 0.0820]];
const interp = (l, x) => { let i = 0; while (i < l.length - 2 && x > l[i + 1][0]) i++; const t = clamp((x - l[i][0]) / (l[i + 1][0] - l[i][0]), 0, 1); return mix(l[i][1], l[i + 1][1], t * t * (3 - 2 * t) * 0.5 + t * 0.5); };
const zonaBarba = (k, sub = 0) => { const C = cara(k); return (x, y, z) => { const [ax, l, zz] = C(x, y, z), n = 0.0025 * ruido(x * 170, y * 90, z * 170); const arriba = (interp(lineaBarba, ax) - sub - l + n) / 0.0075, lab = (Math.hypot(ax / 0.0285, (l + 0.0008) / (l > 0 ? 0.0088 : 0.0118)) - 1) * 3.2, atras = (zz - 0.036 - 0.10 * Math.max(0, l) + n) / 0.008, abajo = (l + 0.074 + 0.10 * Math.max(0, 0.06 - zz) * 2 + n * 2) / 0.014; return Math.min(arriba, lab, atras, abajo, ax > 0.0785 ? -1 : 9); }; };
const lineaPelo = [[-0.10, 1.572], [-0.045, 1.578], [-0.022, 1.600], [-0.004, 1.672], [0.014, 1.690], [0.040, 1.690], [0.0475, 1.650], [0.060, 1.652], [0.066, 1.700], [0.090, 1.716], [0.112, 1.722], [0.135, 1.726]];
const zonaPelo = (baja) => (x, y, z) => { const ax = Math.abs(x), n = 0.0035 * ruido(x * 120, y * 90, z * 120); if (ax > 0.074 && z > 0.004 && z < 0.052 && y < 1.688 && y > 1.60) return -1; const pico = 0.010 * smooth(0.022, 0, ax) * smooth(0.10, 0.13, z) - 0.010 * smooth(0.030, 0.055, ax) * smooth(0.07, 0.11, z); return (y - interp(lineaPelo, z) + pico - baja + n) / 0.010; };
const dirBarba = (k, abre) => { const C = cara(k); return (p, n) => { const [ax, l] = C(...p), s = p[0] < 0 ? -1 : 1, big = l > 0.004 && ax < 0.034; return big ? V.uni([s * (0.55 + 14 * ax), -0.75, 0.25]) : V.uni([s * abre * smooth(0.012, 0.05, ax) - s * 0.25 * smooth(0.03, 0.0, ax), -1, 0.32 + 0.35 * smooth(0.04, 0, ax)]); }; };
const barba = (k, { largo, grosor, n, ancho, abre = 0.10, onda = 0.10, semilla }) => () => { // muy corta en el carrillo, larga en la barbilla
  const M = mallaCabeza(k), C = cara(k), z = zonaBarba(k), g = (x, y, zz) => { const [ax, l] = C(x, y, zz); return grosor * (0.45 + 0.75 * smooth(0.0, -0.045, l) * smooth(0.06, 0.02, ax) + (l > 0.003 ? 0.05 : 0.2)); };
  const L = (p, R) => { const [ax, l] = C(...p), b = smooth(-0.004, -0.040, l) * smooth(0.062, 0.012, ax); return (l > 0.004 && ax < 0.034 ? Math.min(0.017, largo * 0.8 + 0.008) : mix(0.35, 1.25, b) * largo + 0.006) * (0.7 + 0.6 * R()); };
  return junta([aligera(base(M, z, g), simplifica3, 2600, 900, 260), mechones(M, { n, mascara: zonaBarba(k, 0.001), largo: L, ancho, dir: dirBarba(k, abre), alto: (p) => g(...p) * 1.05, campo: F['cab_' + k], seg: 4, onda, semilla, suelto: true })]);
};
const peinado = (tipo) => (p, n) => { const cx = 0, cz = -0.004, dx = p[0] - cx, dz = p[2] - cz, r = Math.hypot(dx, dz) + 1e-4, f = smooth(1.745, 1.60, p[1]); return V.uni([dx / r * (1 - f * 0.8) + 0.25 * ruido(p[0] * 30, p[1] * 30, p[2] * 30), -0.30 - f * 1.1, dz / r * (1 - f * 0.7) - (tipo === 'atras' ? 0.75 : 0) * smooth(0.0, 0.10, p[2])]); };
const pelo = (k, { largo, grosor, n, ancho, onda, tipo, baja = 0, semilla }) => () => { const M = mallaCabeza(k), z = zonaPelo(baja), g = (x, y) => grosor * (0.55 + 0.45 * smooth(1.62, 1.72, y)); return junta([aligera(base(M, z, g, 1.6), simplifica3, 2800, 1000, 300), mechones(M, { n, mascara: zonaPelo(baja + 0.002), largo: (p, R) => largo * (0.65 + 0.7 * R()) * mix(0.55, 1, smooth(1.60, 1.70, p[1])), ancho, dir: peinado(tipo), alto: (p) => g(0, p[1]) * 1.15, campo: F['cab_' + k], seg: 5, onda, semilla })]); };
const cejas = (k, grosor) => () => { // cejas por pelos sueltos y pestañas de la malla base
  const M = mallaCabeza(k), v = CUERPO[k], C = cara(k), oy = PM[k].ojo, eje = (ax) => 0.0882 + 0.22 * (ax - 0.014) - 14 * Math.max(0, ax - 0.036) ** 2, z = (x, y, zz) => { const [ax, l] = C(x, y, zz), h = 0.0052 * grosor * smooth(0.066, 0.030, ax) * smooth(0.004, 0.018, ax) + 0.0006; return zz > 0.07 ? Math.min((h - Math.abs(l - eje(ax))) / 0.0022, (ax - 0.0085) / 0.002, (0.063 - ax) / 0.004) : -1; };
  const m = mechones(M, { n: Math.round(190 * grosor), mascara: z, largo: (p, R) => 0.0062 + 0.0045 * R(), ancho: 0.00062, dir: (p) => { const s = p[0] < 0 ? -1 : 1, [ax, l] = C(...p); return V.uni([s * (0.45 + 9 * ax), 0.55 - 9 * ax - 60 * (l - eje(ax)), 0.05]); }, alto: () => 0.0012, campo: F['cab_' + k], seg: 2, plano: true, semilla: 7, tono: 0.5 });
  const pes = { pos: [], nor: [], col: [], pes: [], idx: [] }; void oy;
  for (const l of ['l', 'r']) for (const n of [1, 2]) { const q = MALLA[`helper-${l}-eyelashes-${n}`], id = new Map(); const t = triangula(q), nn = normales(v, t); for (const i of t) { if (!id.has(i)) { id.set(i, pes.pes.length); pes.pos.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]); pes.nor.push(nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]); pes.col.push(0.5, 0.5, 0.5, 0.8); pes.pes.push([...PESOS[i]]); } pes.idx.push(id.get(i)); } }
  pes.corte = [0, 0]; return junta([m, pes], [1, 0.8, 0.4, 0]);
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
const K = ['a', 'b', 'c', 'd'], ropaCuello = (x, y, z) => tunicaSolida(x, y, z);
for (const k of K) malla('cabeza_' + k, () => { const M = mallaCabeza(k); return { ...M, simple: true }; }, PIEL, [21000, 8500, 3400, 800], { color: colorPiel(k), ocl: (x, y, z) => Math.min(y > 1.45 ? F['cab_' + k](x, y, z) : 1, ropaCuello(x, y, z)), aoMin: 0.42, coste: 9 });
// Brazos y manos: vienen esculpidos de tools/piel; aquí se reflejan para el lado derecho y se recortan bajo la manga
const LISTA = leePiel(), OTRO = { [H.brazoI]: H.brazoD, [H.anteI]: H.anteD, [H.manoI]: H.manoD, [H.claviI]: H.claviD };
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
malla('barba_a', barba('a', { largo: 0.021, grosor: 0.0062, n: 1040, ancho: 0.00146, semilla: 11 }), PELO); malla('barba_b', barba('b', { largo: 0.036, grosor: 0.0085, n: 1160, ancho: 0.00172, abre: 0.22, onda: 0.35, semilla: 12 }), PELO); malla('barba_c', barba('c', { largo: 0.028, grosor: 0.0060, n: 930, ancho: 0.00146, onda: 0.16, semilla: 13 }), PELO); malla('barba_d', barba('d', { largo: 0.009, grosor: 0.0034, n: 900, ancho: 0.00112, onda: 0.05, semilla: 14 }), PELO); malla('barba_e', barba('a', { largo: 0.013, grosor: 0.0045, n: 960, ancho: 0.00129, onda: 0.08, semilla: 15 }), PELO);
[['a', 1.05], ['b', 1.35], ['c', 1.1], ['d', 0.85]].forEach(([k, g]) => malla('cejas_' + k, cejas(k, g), PELO));
malla('pelo_a', pelo('a', { largo: 0.052, grosor: 0.0125, n: 1250, ancho: 0.00258, onda: 0.55, tipo: 'corto', semilla: 21 }), PELO); malla('pelo_b', pelo('b', { largo: 0.036, grosor: 0.0120, n: 1330, ancho: 0.00249, onda: 0.95, tipo: 'corto', semilla: 22 }), PELO); malla('pelo_c', pelo('c', { largo: 0.075, grosor: 0.0090, n: 1130, ancho: 0.00241, onda: 0.35, tipo: 'atras', baja: 0.004, semilla: 23 }), PELO); malla('pelo_d', pelo('d', { largo: 0.040, grosor: 0.0105, n: 1280, ancho: 0.00232, onda: 0.60, tipo: 'corto', semilla: 24 }), PELO);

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
sdf('gorro', gorro, [-0.17, 1.44, -0.16], [0.17, 1.90, 0.22], 0.0023, PELO, (x, y) => { const t = smooth(1.50, 1.60, y); return [[H.cabeza, t], [H.cuello, 1 - t]]; }, [16000, 7000, 3000, 800], { color: zorro, ocl: cabOcl, err: 0.0011 });
sdf('botas', botas, [-0.23, -0.014, -0.12], [0.23, 0.45, 0.25], 0.0026, CUERO, pesoCuerpo, [13000, 5600, 2300, 520], { color: manchado(0.35, 24), ocl: sombraCuerpo, err: 0.0012, isla: 0.01 });
sdf('corona', corona, [-0.14, 1.64, -0.14], [0.14, 1.77, 0.20], 0.0013, ORO, P1(H.cabeza), [9000, 3600, 1300, 300], { color: manchado(0.2, 40), ocl: cabOcl, err: 0.0008, isla: 0 });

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
  if (listo && !listo.simple) { const n = listo.pes.length; return { nombre: q.nombre, mat: q.mat, pos: Float32Array.from(listo.pos), nor: Float32Array.from(listo.nor), col: Float32Array.from(listo.col), pes: listo.pes, idx: Uint32Array.from(listo.idx), idx1: Uint32Array.from(listo.idx1), idx2: Uint32Array.from(listo.idx2), idx3: Uint32Array.from(listo.idx3), n }; }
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
    const ao = clamp(1 - 0.92 * o / pt, 0.08, 1), c = (q.color ? q.color(x, y, z) : [1, 1, 1]).map((v, j) => v * (1 + fi * (GASTA[q.mat] || 0)) * (uv ? CL[i * 4 + j] : 1)); col.set([c[0], c[1], c[2], (q.aoMin ? mix(q.aoMin, 1, smooth(0.05, 0.95, ao)) : ao) * (uv ? CL[i * 4 + 3] : 1)], i * 4); if (!w) W[i] = q.pesos(x, y, z);
  }
  return { nombre: q.nombre, mat: q.mat, pos, nor, col, uv, pes: W, idx: usados, idx1, idx2, idx3 };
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
  const e = { n: r.nombre, v: n, mat: r.mat, min: mn, max: mx, p: escribe(delta(qp, 3)), no: escribe(delta(qn, 3)), c: escribe(delta(qc, 4)), i: escribe(delta(qi, 4)), w: escribe(delta(qw, 4)), t: [], k: [] }; for (const l of [r.idx, r.idx1, r.idx2, r.idx3]) { e.t.push(l.length); e.k.push(escribe(delta(Uint16Array.from(l), 1))); } if (r.x) e.x = r.x; if (r.uv) e.u = escribe(delta(Uint16Array.from(r.uv, (v) => Math.round(clamp(v, 0, 1) * 65535)), 2));
  partes.push(e); totV += n; totT += r.idx.length / 3; console.log(r.nombre.padEnd(24), 'v', String(n).padStart(6), ' niveles', [r.idx, r.idx1, r.idx2, r.idx3].map((l) => String(l.length / 3).padStart(6)).join(' '));
}

function ojos(k) { // media esfera por ojo; el iris lo dibuja el material a partir de la dirección guardada en aMat
  const pos = [], nor = [], col = [], pes = [], x = [], idx = [], idx1 = [], S = 24, A = [0, 8, 16, 24, 34, 48, 66, 90]; for (const s of [1, -1]) { const v = CUERPO[k], l = [...new Set(MALLA['helper-l-eye'].flat())], c = [0, 0, 0]; let R = 0; for (const i of l) for (let q = 0; q < 3; q++) c[q] += v[i * 3 + q] / l.length; for (const i of l) R += Math.hypot(v[i * 3] - c[0], v[i * 3 + 1] - c[1], v[i * 3 + 2] - c[2]) / l.length; R *= 0.985; const o = pes.length;
    A.forEach((g) => { for (let j = 0; j < S; j++) { const a = g * Math.PI / 180, b = j / S * Math.PI * 2, n = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]; pos.push(s * c[0] + n[0] * R, c[1] + n[1] * R, c[2] + n[2] * R); nor.push(...n); col.push(1, 1, 1, clamp(1 - 0.50 * smooth(0.10, 0.45, n[1]) - 0.25 * smooth(0.25, 0.8, Math.abs(n[0])) - 0.18 * smooth(-0.2, -0.45, n[1]), 0.2, 1)); pes.push([[s > 0 ? H.ojoI : H.ojoD, 1]]); x.push(...n.map((q) => Math.round(q * 127 + 128))); } });
    for (let r = 0; r < A.length - 1; r++) for (let j = 0; j < S; j++) { const a = o + r * S + j, b = o + r * S + (j + 1) % S; idx.push(a, a + S, b, b, a + S, b + S); if (j % 2 === 0 && r % 2 === 0 && r < 6) { const d = o + r * S + (j + 2) % S; idx1.push(a, a + 2 * S, d, d, a + 2 * S, d + 2 * S); } } }
  return { nombre: 'ojos_' + k, mat: OJO, pos, nor, col, pes, idx, idx1: idx, idx2: idx1, idx3: idx1, x };
}
function capa() { // hoja de tela prendida en los hombros, repartida entre 3 x 4 huesos de tela
  const U = 48, W = 48, pos = [], nor = [], col = [], pes = [], idx = [], id1 = [], id2 = [], id3 = [];
  const P = (u, v) => { const a = u * mix(1.34, 1.00, smooth(0, 0.4, v)), r = mix(0.166, 0.300, Math.pow(v, 0.9)), y = mix(1.490, 0.36, v) - 0.055 * u * u * (1 - v), w = 1.1 * Math.sin(v * 2.6 + u * 1.7), pl = 0.024 * smooth(0.05, 0.6, v) * (Math.sin(u * 9.5 + w) * 0.7 + Math.sin(u * 17 + w * 1.6 + 1) * 0.3) + 0.0045 * Math.sin(u * 33 + v * 5 + w) * smooth(0, 0.3, v), e = mix(0.66, 0.80, v); return [Math.sin(a) * (r + pl), y, -Math.cos(a) * (r + pl) * e + 0.006 - 0.045 * smooth(0.1, 0.5, v) * (1 - v)]; };
  for (const c of [0, 1]) for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) {
    const u = i / U * 2 - 1, v = j / W, p = P(u, v), a = P(u + 0.006, v), b = P(u, v + 0.006); let n = V.uni(V.cruz(V.sub(a, p), V.sub(b, p))); if (V.dot(n, [p[0], 0, p[2]]) < 0) n = V.por(n, -1); const s = c ? -1 : 1; pos.push(...V.add(p, n, -0.004 * c)); nor.push(...V.por(n, s)); const f = (1 + 0.28 * fbm(p[0] * 6, p[1] * 6, p[2] * 6)) * (1 - 0.32 * smooth(0.75, 1, v)); col.push(f, f, f, c ? 0.5 : clamp(0.80 + 11 * (Math.hypot(p[0], (p[2] - 0.006) / mix(0.66, 0.8, v)) - mix(0.166, 0.300, Math.pow(v, 0.9)) - 0.0), 0.45, 1));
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
  writeFileSync(copia, serialize(Object.fromEntries(hechas.map((r) => [r.nombre, r])))); for (const r of hechas) exportar(r); for (const k of K) exportar(ojos(k)); exportar(capa());
  const datos = gzipSync(Buffer.concat(bloques), { level: 9 }), r4 = (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(5) : v), oj = [0, 1, 2].map((c) => hueso(CUERPO.a, 'eye.L')[c]), mandi = hueso(CUERPO.a, 'jaw');
  mkdirSync(new URL('../src/datos/', import.meta.url), { recursive: true });
  writeFileSync(new URL('../src/datos/personajes.js', import.meta.url), `// Generado por tools/esculpir.mjs. No editar a mano.\nexport const PARTES = ${JSON.stringify(partes, r4)};\nexport const REPOSO = ${JSON.stringify({ ...REP, clavicula: hueso(CUERPO.a, 'clavicle.L'), ojo: oj, mandibula: mandi }, r4)};\nexport const MANO = ${JSON.stringify(LISTA.brazo.extra.mano, r4)};\nexport const BIN = '${datos.toString('base64')}';\n`);
  console.log('total', totV, 'vértices', totT, 'triángulos', (datos.length / 1024).toFixed(0), 'KB gzip'); process.exit(0);
}
void DEDOI0; void ORO;
