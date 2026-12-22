// Esculpe los personajes (cuerpos, caras inventadas, armaduras) y los guarda ya mallados.
//   cd odisea/tools && npm install && node esculpir.mjs            (todo, unos 20 s)
//   node esculpir.mjs cabeza barba                                  (solo las piezas cuyo nombre contenga eso)
// Sale src/datos/personajes.js: binario comprimido en base64 + índice de piezas.
import { gzipSync } from 'node:zlib';
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { serialize, deserialize } from 'node:v8';
import { tmpdir } from 'node:os';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import {
  clamp, mix, smooth, smin, smax, esfera, elipsoide, capsula, caja, espejo, union, unionS, enEjes, ruido, fbm, gradiente, mallar,
} from './sdf.mjs';

await MeshoptSimplifier.ready; await MeshoptEncoder.ready;

// Materiales de la paleta (mismo orden que en src/personajes/material.js)
const PIEL = 0, PELO = 1, TELA = 2, TELA2 = 3, CUERO = 4, BRONCE = 5, OJO = 6, HUESO = 7, ESCAMAS = 8, ORO = 9;

// Huesos (mismo orden que en src/personajes/esqueleto.js)
const H = { cadera: 0, espalda: 1, pecho: 2, cuello: 3, cabeza: 4, brazoI: 5, anteI: 6, manoI: 7, brazoD: 8, anteD: 9, manoD: 10, musloI: 11, piernaI: 12, pieI: 13, musloD: 14, piernaD: 15, pieD: 16, capaA: 17, capaB: 18 };

const HOMBRO = [0.185, 1.425, -0.015], CODO = [0.368, 1.207, -0.022], MUNECA = [0.533, 1.008, 0.0];
const MUSLO = [0.095, 0.92, 0], RODILLA = [0.112, 0.50, 0.012], TOBILLO = [0.118, 0.085, -0.015];
const CAB = [0, 1.655, 0.01];

// ------------------------------------------------------------------ torso y tela
const smaxF = (f, g, k) => (x, y, z) => smax(f(x, y, z), g(x, y, z), k);
const torso = unionS(0.07,
  elipsoide([0, 0.955, -0.005], [0.158, 0.125, 0.118]),
  elipsoide([0, 1.10, 0.0], [0.137, 0.15, 0.098]),
  elipsoide([0, 1.265, -0.012], [0.160, 0.172, 0.114]),
  espejo(elipsoide([0.072, 1.335, 0.058], [0.078, 0.056, 0.042])),
  espejo(capsula([0.040, 1.505, -0.034], [0.135, 1.442, -0.024], 0.036, 0.040)),
  espejo(esfera([0.158, 1.412, -0.016], 0.054)));

const cuelloF = unionS(0.03,
  capsula([0, 1.46, -0.028], [0, 1.60, -0.006], 0.058, 0.054),
  espejo(capsula([0.018, 1.475, 0.026], [0.056, 1.60, -0.012], 0.013, 0.016)),
  esfera([0, 1.548, 0.040], 0.0125));

// Brazo izquierdo (x>0); el derecho es su espejo.
const busto = smaxF(unionS(0.04, cuelloF, (x, y, z) => torso(x, y, z) + 0.002), (x, y) => 1.385 - y, 0.01);
const dA = (() => { const v = [MUNECA[0] - CODO[0], MUNECA[1] - CODO[1], MUNECA[2] - CODO[2]], l = Math.hypot(...v); return v.map((q) => q / l); })();
const nP = (() => { const v = [dA[1], -dA[0], 0], l = Math.hypot(...v); return v.map((q) => q / l); })(); // normal de la palma (hacia el muslo)
const sI = [dA[1] * nP[2] - dA[2] * nP[1], dA[2] * nP[0] - dA[0] * nP[2], dA[0] * nP[1] - dA[1] * nP[0]].map((q) => -q); // lado del índice (+z)
const brazoSup = unionS(0.03,
  capsula(HOMBRO, CODO, 0.052, 0.041),
  capsula([0.232, 1.385, 0.012], [0.318, 1.275, 0.010], 0.034, 0.030),
  capsula([0.228, 1.355, -0.048], [0.330, 1.235, -0.046], 0.032, 0.022));
const anteB = unionS(0.025,
  capsula(CODO, MUNECA, 0.041, 0.0265),
  capsula([0.385, 1.200, 0.004], [0.450, 1.110, 0.012], 0.034, 0.022),
  capsula([0.392, 1.170, -0.030], [0.455, 1.095, -0.020], 0.031, 0.018));

// Mano cerrada en puño alrededor de una empuñadura (eje = lado del índice).
const manoLocal = (() => {
  const C = [0.083, 0.030], P = (g, r = 0.0262) => { const a = g * Math.PI / 180; return [C[0] + r * Math.sin(a), C[1] - r * Math.cos(a)]; };
  const dedos = [[0.031, 1.0], [0.0105, 1.06], [-0.0105, 1.02], [-0.0305, 0.9]].map(([s, k]) => {
    const a = P(12, 0.0275 * k), b = P(88, 0.0275 * k), c = P(160, 0.027 * k), d = P(222, 0.026 * k), r = 0.0102 * Math.sqrt(k);
    return unionS(0.004, capsula([a[0], a[1], s], [b[0], b[1], s * 0.97], r * 1.08, r), capsula([b[0], b[1], s * 0.97], [c[0], c[1], s * 0.94], r, r * 0.94), capsula([c[0], c[1], s * 0.94], [d[0], d[1], s * 0.92], r * 0.94, r * 0.82));
  });
  const palma = unionS(0.02,
    caja([0.050, 0.004, 0.0], [0.040, 0.0135, 0.040], 0.012),
    capsula([0.010, 0.004, 0.012], [0.080, 0.003, 0.031], 0.017, 0.0125),
    capsula([0.010, 0.004, -0.012], [0.078, 0.004, -0.029], 0.016, 0.0115),
    capsula([0.022, 0.012, 0.022], [0.052, 0.020, 0.036], 0.017, 0.014));
  const pulgar = unionS(0.005, capsula([0.030, 0.014, 0.034], [0.066, 0.030, 0.049], 0.0145, 0.0112), capsula([0.066, 0.030, 0.049], [0.094, 0.052, 0.041], 0.0112, 0.0098), capsula([0.094, 0.052, 0.041], [0.099, 0.063, 0.022], 0.0098, 0.0086));
  const nudillos = union(...[0.031, 0.0105, -0.0105, -0.0305].map((s) => esfera([0.0865, -0.0005, s], 0.0112)));
  return (f, n, s) => {
    let d = palma(f, n, s);
    d = smin(d, nudillos(f, n, s), 0.008);
    let q = 1e9; for (const g of dedos) q = Math.min(q, g(f, n, s));
    d = smin(d, q, 0.006);
    return smin(d, pulgar(f, n, s), 0.009);
  };
})();
const mano = enEjes(MUNECA, dA, nP, sI, manoLocal);
const brazo = (x, y, z) => smin(smin(brazoSup(x, y, z), anteB(x, y, z), 0.025), mano(x, y, z), 0.022);
const brazos = espejo(brazo);

// Pierna izquierda
const pie = (x, y, z) => {
  const d = unionS(0.03,
    capsula([TOBILLO[0], 0.062, -0.022], [0.124, 0.032, 0.095], 0.034, 0.026),
    capsula([0.118, 0.028, -0.045], [0.130, 0.024, 0.125], 0.028, 0.024),
    capsula([0.112, 0.022, 0.09], [0.112, 0.018, 0.158], 0.020, 0.014),
    capsula([0.140, 0.020, 0.09], [0.148, 0.016, 0.135], 0.017, 0.012))(x, y, z);
  return smax(d, 0.010 - y, 0.008);
};
const pierna = unionS(0.035,
  capsula(MUSLO, [RODILLA[0], RODILLA[1] + 0.02, 0.008], 0.083, 0.054),
  capsula([0.105, 0.80, 0.035], [0.108, 0.57, 0.035], 0.055, 0.036),
  capsula(RODILLA, TOBILLO, 0.050, 0.031),
  capsula([0.114, 0.42, -0.030], [0.114, 0.27, -0.030], 0.045, 0.028),
  esfera([0.112, 0.505, 0.040], 0.030), pie);
const piernas = espejo(pierna);

// Túnica con falda de pliegues
const falda = (extra, y0, y1, r0, r1, pliegues, amp) => (x, y, z) => {
  const a = Math.atan2(x, z), t = clamp((y0 - y) / (y0 - y1), 0, 1);
  const r = mix(r0, r1, Math.pow(t, 0.8)) + extra + amp * t * Math.sin(a * pliegues + 1.3 * Math.sin(a * 3)) ;
  const d = Math.hypot(x, z / 0.80) - r;
  return d * 0.85;
};
const faldaExt = falda(0, 1.03, 0.52, 0.138, 0.205, 19, 0.0085);
const mangas = espejo((x, y, z) => {
  const d = capsula([0.170, 1.422, -0.016], [0.300, 1.285, -0.018], 0.0635, 0.070)(x, y, z);
  const p = (x - 0.285) * 0.643 - (y - 1.300) * 0.766; // corte del borde de la manga
  return smax(d + 0.002 * Math.sin(y * 90 + x * 40), p, 0.006);
});
const escote = (x, y, z) => elipsoide([0, 1.535, 0.022], [0.082, 0.085, 0.092])(x, y, z);
const tunicaSolida = (x, y, z) => {
  let d = torso(x, y, z) - 0.011 + 0.003 * fbm(x * 11, y * 5, z * 11, 2);
  d = smin(d, mangas(x, y, z), 0.03);
  const f = smax(faldaExt(x, y, z), Math.max(y - 1.05, 0.52 + 0.008 * Math.sin(Math.atan2(x, z) * 19) - y), 0.01);
  d = smin(d, f, 0.03);
  return smax(d, -escote(x, y, z), 0.01);
};
const tunica = (x, y, z) => {
  let d = tunicaSolida(x, y, z);
  if (y < 0.86) d = smax(d, -(faldaExt(x, y, z) + 0.012), 0.004); // hueco por debajo
  const p = (Math.abs(x) - 0.285) * 0.643 - (y - 1.300) * 0.766;
  const hueco = capsula([0.262, 1.325, -0.016], [0.35, 1.225, -0.018], 0.055, 0.058)(Math.abs(x), y, z);
  return p > -0.05 ? smax(d, -hueco, 0.004) : d;
};

// Coraza (lisa con cresta central / de escamas) y faldellín de tiras de cuero
const corazaBase = (extra, y0 = 0.985) => (x, y, z) => {
  let d = torso(x, y, z) - 0.020 - extra;
  d = smax(d, y0 - y, 0.012);
  d = smax(d, y - 1.468, 0.012);
  d = smax(d, -elipsoide([0, 1.535, 0.015], [0.098, 0.105, 0.105])(x, y, z), 0.012);
  d = smax(d, -espejo(capsula([0.205, 1.392, -0.018], [0.34, 1.24, -0.02], 0.068, 0.078))(x, y, z), 0.014);
  return d;
};
const corazaPlacas = (x, y, z) => {
  const f = ((y - 0.985) / 0.062) % 1, borde = y < 1.235 ? 0.0065 * (1 - f) : 0;
  let d = corazaBase(borde)(x, y, z);
  if (y > 1.22) { // pectoral con reborde
    d = smin(d, smax(corazaBase(0.007)(x, y, z), 1.24 - y + 0.18 * x * x * 6, 0.008), 0.004);
  }
  return d;
};
const corazaEscamas = corazaBase(0.004);
const hombreras = espejo((x, y, z) => {
  const d = elipsoide([0.180, 1.405, -0.016], [0.082, 0.077, 0.084])(x, y, z);
  const c = Math.max(d, -(d + 0.010));
  return smax(smax(c, 1.368 - y + (x - 0.19) * 0.35, 0.006), 0.125 - x, 0.006);
});
const tiras = (x, y, z) => {
  const a = Math.atan2(x, z), n = 22, u = Math.abs(((a / (2 * Math.PI) * n) % 1 + 1) % 1 - 0.5);
  const s = falda(0.017, 1.03, 0.70, 0.138, 0.182, 1, 0)(x, y, z);
  let d = Math.max(s, -(s + 0.009));
  d = Math.max(d, y - 1.02, 0.715 - 0.02 * (0.5 - u) - y);
  return smax(d, (u - 0.43) * 2 * Math.PI * 0.17 / n * -1 < 0 ? (u - 0.43) * 0.05 : (u - 0.43) * 0.05, 0.003);
};
const cinturon = (x, y, z) => { const d = torso(x, y, z) - 0.030; return smax(smax(d, Math.abs(y - 1.012) - 0.026, 0.008), -(d + 0.014), 0.002); };

const grebas = espejo((x, y, z) => {
  const d = pierna(x, y, z) - 0.011;
  let c = Math.max(d, -(d + 0.0085));
  c = Math.max(c, y - 0.535 - 0.02 * smooth(0.03, 0, Math.abs(x - 0.112)), 0.115 - y);
  c = Math.max(c, -(z + 0.026)); // abierta por detrás
  return c - 0.0015 * smooth(0.004, 0, Math.abs(x - 0.114));
});
const correasGreba = espejo((x, y, z) => { const d = pierna(x, y, z) - 0.006; let q = 1e9; for (const h of [0.17, 0.30, 0.45]) q = Math.min(q, Math.abs(y - h) - 0.007); return Math.max(d, q); });
const muneq = espejo((x, y, z) => {
  const t = ((x - CODO[0]) * dA[0] + (y - CODO[1]) * dA[1] + (z - CODO[2]) * dA[2]) / 0.259;
  const d = anteB(x, y, z) - 0.0065 - 0.0015 * smooth(0.02, 0, Math.min(Math.abs(t - 0.36), Math.abs(t - 0.93)));
  return Math.max(d, (0.33 - t) * 0.259, (t - 0.96) * 0.259);
});
const sandalias = espejo((x, y, z) => {
  const suela = smax(smax(pie(x, y + 0.004, z) - 0.008, y - 0.0165, 0.003), -y, 0.003);
  const d = pie(x, y, z) - 0.0042, dp = pierna(x, y, z) - 0.0042;
  let q = 1e9;
  for (const [zz, inc] of [[0.095, 0.2], [0.045, 0.55], [-0.002, 0.9]]) q = Math.min(q, Math.abs(z - zz + (y - 0.05) * inc) - 0.0062);
  let s = Math.max(d, q, 0.012 - y);
  s = Math.min(s, Math.max(dp, Math.abs(y - 0.105 + z * 0.15) - 0.0065));
  return Math.min(suela, s);
});

// ------------------------------------------------------------------ cabezas inventadas
function cabeza(p) {
  const o = (v) => [v[0] + CAB[0], v[1] + CAB[1], v[2] + CAB[2]];
  const A = p.ancho, M = p.mandibula;
  const craneo = elipsoide(o([0, 0.036, -0.012]), [0.0765 * A, 0.092, 0.098]);
  const cara = elipsoide(o([0, -0.028, 0.026]), [0.063 * A, 0.088, 0.066]);
  const mand = espejo(unionS(0.03, capsula(o([0.049 * M, -0.030, -0.002]), o([0.046 * M, -0.064, 0.014]), 0.013, 0.0145), capsula(o([0.047 * M, -0.064, 0.012]), o([0.012, -0.104, 0.064 + p.menton]), 0.018, 0.0165)));
  const menton = elipsoide(o([0, -0.101, 0.070 + p.menton]), [0.022, 0.0165, 0.018]);
  const ceja = espejo(unionS(0.012, capsula(o([0.010, 0.021, 0.0885]), o([0.034, 0.026, 0.0835]), 0.0085 * p.ceja, 0.009 * p.ceja), capsula(o([0.034, 0.026, 0.0835]), o([0.058 * A, 0.014, 0.058]), 0.009 * p.ceja, 0.010)));
  const pom = espejo(elipsoide(o([0.047 * A, -0.022, 0.060]), [0.021, 0.0155 * p.pomulo, 0.021]));
  const nz = 0.112 + p.nariz;
  const caballete = unionS(0.010, capsula(o([0, 0.014, 0.0885]), o([0, -0.010, 0.100 + p.nariz * 0.7 + p.giba]), 0.0068, 0.0080), capsula(o([0, -0.010, 0.100 + p.nariz * 0.7 + p.giba]), o([0, -0.034, nz]), 0.0080, 0.0098 * p.narizAncho));
  const alas = espejo(elipsoide(o([0.0125 * p.narizAncho, -0.0375, 0.0985]), [0.0078, 0.0072, 0.0105]));
  const fosas = espejo(elipsoide(o([0.0072 * p.narizAncho, -0.0445, 0.1025]), [0.0038, 0.0045, 0.0062]));
  const E = [0.0318, 0.0005, 0.0705], cuenca = espejo(elipsoide(o([0.0335, -0.001, 0.0925]), [0.0215, 0.0135, 0.0175]));
  const parpado = espejo(esfera(o(E), 0.0152)), apertura = espejo((x, y, z) => {
    const u = x - CAB[0] - E[0], v = y - CAB[1] - E[1] - u * 0.10, w = z - CAB[2] - E[2];
    const alto = v > 0 ? 0.0044 * p.ojo : 0.0036 * p.ojo;
    return Math.max((Math.hypot(u / 0.0142, v / alto) - 1) * Math.min(alto, 0.006), 0.004 - w);
  });
  const boca = [0, -0.0655, 0.0925 + p.menton * 0.5];
  const labS = espejo(unionS(0.004, capsula(o([0.0035, boca[1] + 0.0052, boca[2] + 0.0018]), o([0.0125, boca[1] + 0.0044, boca[2] - 0.0032]), 0.0042 * p.labio, 0.0038 * p.labio), capsula(o([0.0125, boca[1] + 0.0044, boca[2] - 0.0032]), o([0.0245, boca[1] - 0.0002, boca[2] - 0.0150]), 0.0038 * p.labio, 0.0022)));
  const labI = espejo(capsula(o([0.0, boca[1] - 0.0058, boca[2] - 0.0005]), o([0.0215, boca[1] - 0.0022, boca[2] - 0.0138]), 0.0054 * p.labio, 0.0024));
  const ranura = espejo(capsula(o([0, boca[1], boca[2] + 0.0062]), o([0.0265, boca[1] - 0.0008, boca[2] - 0.0132]), 0.0016, 0.0013));
  const hundido = espejo(elipsoide(o([0.050 * A, -0.056, 0.058]), [0.017, 0.022, 0.018]));
  const nasol = espejo(capsula(o([0.017, -0.038, 0.0965]), o([0.0315, -0.068, 0.0805]), 0.0022, 0.0018));
  const oreja = espejo((x, y, z) => {
    const px = x - (0.0765 * A), py = y - CAB[1] + 0.004, pz = z - CAB[2] + 0.004;
    const u = pz * 0.96 + py * 0.2, v = py * 0.96 - pz * 0.2, w = px - 0.006 + pz * 0.45;
    const e = Math.hypot(u / 0.0175, v / (v > 0 ? 0.031 : 0.028)) - 1;
    const placa = Math.max(e * 0.017, Math.abs(w) - 0.0045);
    const borde = Math.hypot(e * 0.017 + 0.0035, w - 0.0035) - 0.0042;
    const concha = elipsoide([0.005, 0.001, 0.003], [0.007, 0.0135, 0.0085])(w, v, u);
    return smax(smin(placa, borde, 0.004), -concha, 0.003);
  });
  return (x, y, z) => {
    let d = smin(craneo(x, y, z), cara(x, y, z), 0.045);
    d = smin(d, mand(x, y, z), 0.042); d = smin(d, menton(x, y, z), 0.022);
    d = smin(d, pom(x, y, z), 0.024); d = smin(d, ceja(x, y, z), 0.016);
    d = smax(d, -(hundido(x, y, z) + 0.0105 - 0.0055 * p.hundido), 0.038);
    d = smax(d, -cuenca(x, y, z), 0.013);
    d = smin(d, caballete(x, y, z), 0.014); d = smin(d, alas(x, y, z), 0.006); d = smax(d, -fosas(x, y, z), 0.003);
    d = smin(d, Math.max(parpado(x, y, z), 1e-9 - 1), 0.0055);
    d = smax(d, -apertura(x, y, z), 0.0018);
    d = smin(d, labS(x, y, z), 0.0055); d = smin(d, labI(x, y, z), 0.006); d = smax(d, -ranura(x, y, z), 0.0022);
    d = smax(d, -nasol(x, y, z), 0.0055);
    d = smin(d, oreja(x, y, z), 0.005);
    d = smin(d, busto(x, y, z), 0.026);
    // piel curtida: arrugas suaves de la frente y pequeñas irregularidades
    const ly = y - CAB[1], lz = z - CAB[2];
    if (lz > 0.03 && ly > 0.03) d += 0.00042 * p.edad * smooth(0.03, 0.045, ly) * smooth(0.085, 0.065, ly) * smooth(0.05, 0.02, Math.abs(x)) * Math.sin(ly * 620 + x * x * 1500 + 2.2 * ruido(x * 60, ly * 40, p.edad));
    d += 0.0009 * fbm(x * 70, y * 70, z * 70, 2);
    return smax(d, 1.392 - y, 0.004);
  };
}
const CARAS = {
  a: { ancho: 1.0, mandibula: 1.04, menton: 0.002, ceja: 1.05, pomulo: 1.0, nariz: 0.002, narizAncho: 1.0, giba: 0.003, ojo: 1.0, labio: 0.95, hundido: 0.9, edad: 1.0 },
  b: { ancho: 1.05, mandibula: 1.13, menton: 0.005, ceja: 1.25, pomulo: 1.15, nariz: -0.003, narizAncho: 1.25, giba: -0.001, ojo: 0.85, labio: 1.1, hundido: 0.3, edad: 0.6 },
  c: { ancho: 0.96, mandibula: 0.92, menton: -0.003, ceja: 0.9, pomulo: 1.1, nariz: 0.005, narizAncho: 0.9, giba: 0.006, ojo: 1.05, labio: 0.85, hundido: 1.7, edad: 1.8 },
  d: { ancho: 0.98, mandibula: 1.0, menton: 0.0, ceja: 0.85, pomulo: 0.95, nariz: -0.001, narizAncho: 1.05, giba: 0.0, ojo: 1.12, labio: 1.15, hundido: 0.2, edad: 0.1 },
};
const L = (x, y, z) => [Math.abs(x), y - CAB[1], z - CAB[2]];
const barba = (cab, largo, desorden = 1) => (x, y, z) => {
  const [ax, ly, lz] = L(x, y, z);
  const linea = -0.0475 + 0.030 * smooth(0.032, 0.066, ax) + 0.035 * smooth(0.040, 0.012, lz) + 0.003 * ruido(x * 160, 7, z * 160);
  const fondo = -0.116 - largo * 1.1 + 9 * Math.max(0, ax - 0.012) ** 2 * (1 + largo * 14) + 0.004 * ruido(x * 120, 2, z * 60);
  let m = smax(Math.max((ly - linea) * 0.85, -0.004 - lz), (fondo - ly) * 0.8, 0.016);
  m = Math.max(m, -(cuelloF(x, y, z) - 0.004 * 0));
  const boca = (Math.hypot(ax / 0.0255, (ly + 0.0645) / 0.0098) - 1) * 0.0098;
  m = smax(m, -boca, 0.004);
  const g = 0.0035 + (0.006 + largo) * smooth(-0.045, -0.105, ly) + 0.0035 * smooth(0.03, 0.0, ax) * smooth(-0.075, -0.05, ly);
  const pelo = 0.0022 * desorden * ruido(x * 190, y * 42, z * 190) + 0.0042 * desorden * ruido(x * 62 + 4, y * 26, z * 62);
  let d = cab(x, y, z);
  if (ly < -0.085) d = smin(d, elipsoide([0, CAB[1] - 0.112 - largo * 0.55, CAB[2] + 0.062], [0.030, 0.016 + largo * 0.7, 0.022])(x, y, z), 0.03);
  return smax(d - g * smooth(0.004, -0.012, m) - pelo * smooth(0.0, -0.014, m), m, 0.006);
};
const cejas = (cab) => (x, y, z) => {
  const [ax, ly, lz] = L(x, y, z);
  const yc = 0.0275 + 0.10 * (ax - 0.012) - 4.2 * Math.max(0, ax - 0.034) ** 2 * 1.6 - 0.05 * Math.max(0, ax - 0.04);
  const m = Math.max(Math.abs(ly - yc) - 0.0040 * smooth(0.062, 0.026, ax) * smooth(0.004, 0.020, ax) - 0.0004 - 0.0012 * ruido(x * 380, 4, 1), 0.009 - ax, ax - 0.058, 0.02 - lz);
  return smax(cab(x, y, z) - 0.0019 - 0.0010 * ruido(x * 420, y * 160, z * 200), m, 0.0015);
};
const pelo = (cab, tipo) => (x, y, z) => {
  const [ax, ly, lz] = L(x, y, z);
  const linea = 0.074 - 0.018 * smooth(0.02, 0.055, ax) + 0.004 * ruido(x * 90, 3, 5);
  const frente = linea - ly, atras = lz - (0.018 + 0.35 * Math.max(0, ly - 0.02) - 0.012 * smooth(0.0, -0.05, ly));
  let m = smin(frente * 0.9, atras * 0.9, 0.02);
  const patilla = Math.max(Math.abs(lz - 0.024) - 0.011, ly - 0.05, -0.012 - ly, 0.05 - ax);
  m = Math.min(m, patilla);
  const bajo = tipo === 'largo' ? -0.128 : -0.085;
  m = Math.max(m, bajo - ly);
  const oreja = Math.hypot((ly + 0.004) / 0.036, (lz + 0.002) / 0.021) - 1;
  m = smax(m, -oreja * 0.02, 0.006);
  const g = (tipo === 'largo' ? 0.013 : 0.0085) * smooth(-0.004, -0.02, m) + 0.0018;
  const rizo = (tipo === 'largo' ? 0.0042 : 0.0062) * ruido(x * 58, y * 58, z * 58) + 0.0026 * ruido(x * 150, y * 90, z * 150);
  return smax(cab(x, y, z) - g - rizo * (tipo === 'largo' ? 1.25 : 1), m, 0.006);
};

// ------------------------------------------------------------------ cascos (diseños propios sobre tipología de la Edad del Bronce)
const domo = (r) => elipsoide([0, 1.692, -0.004], [0.092 + r, 0.115 + r, 0.113 + r]);
const bordeCasco = (x, y, z) => { // >0 fuera del casco por abajo
  const lz = z - CAB[2];
  const base = 1.688 + 0.010 * smooth(0.05, 0, Math.abs(x)) ;
  return mix(1.612, base, smooth(-0.045, 0.055, lz)) - y;
};
const cascoTroyano = (alto) => {
  const s = domo(0.006), pico = capsula([0, 1.79, -0.012], [0, 1.835 + alto, -0.022], 0.030, 0.010);
  const carr = espejo((x, y, z) => { // carrilleras
    const lz = z - CAB[2], ly = y - CAB[1];
    const w = x - (0.080 - 0.018 * smooth(0.0, 0.075, lz) - 0.010 * smooth(-0.02, -0.10, ly));
    const f = Math.max(Math.hypot((lz - 0.026 - 0.12 * -ly * 0.5) / 0.036, (ly + 0.035) / 0.075) - 1) * 0.034;
    return Math.max(Math.abs(w) - 0.0042, f);
  });
  return (x, y, z) => {
    let d = smin(s(x, y, z), pico(x, y, z), 0.03);
    const e = bordeCasco(x, y, z);
    d = Math.max(d, -(d + 0.0085), e);
    const cerco = Math.max(s(x, y, z) - 0.0045, -(s(x, y, z) + 0.004), Math.abs(e + 0.007) - 0.007);
    d = Math.min(d, cerco);
    const nervio = Math.max(s(x, y, z) - 0.006, Math.abs(x) - 0.0045, e);
    d = smin(d, nervio, 0.004);
    return Math.min(d, carr(x, y, z));
  };
};
const penacho = (h, largo) => (x, y, z) => {
  const cy = 1.700, cz = -0.012, r = Math.hypot(y - cy, z - cz), a = Math.atan2(z - cz, y - cy); // 0 arriba, + hacia delante
  const a0 = -2.35 - largo, a1 = 0.75;
  const t = clamp((a - a0) / (a1 - a0), 0, 1), al = h * (0.55 + 0.45 * Math.sin(t * Math.PI)) * (1 + 0.10 * ruido(a * 34, 1, x * 60));
  const d = Math.max(Math.abs(x) - 0.0115 - 0.003 * ruido(a * 46, r * 30, x > 0 ? 3 : 9), Math.abs(r - 0.128 - al * 0.5) - al * 0.5, (a0 - a) * 0.12, (a - a1) * 0.12);
  return d * 0.8;
};
const cuernos = espejo((x, y, z) => {
  let d = 1e9, ant = [0.055, 1.765, 0.035];
  for (let i = 1; i <= 7; i++) { const t = i / 7, p = [0.055 + 0.075 * Math.sin(t * 1.9), 1.765 + 0.135 * t * t * 0.9 + 0.03 * t, 0.035 + 0.05 * t]; d = Math.min(d, capsula(ant, p, mix(0.0165, 0.004, t - 1 / 7), mix(0.0165, 0.004, t))(x, y, z)); ant = p; }
  return d;
});
const cascoColmillos = (x, y, z) => { // casco de colmillos de jabalí (Ilíada, canto X)
  const s = domo(0.010)(x, y, z), a = Math.atan2(x, z - 0.0), e = bordeCasco(x, y, z);
  const v = (y - 1.612) / 0.036, fila = Math.floor(v), fy = v - fila;
  const n = 20 - fila * 1.5, u = ((a / (2 * Math.PI) * n + (fila % 2) * 0.5) % 1 + 1) % 1;
  const cu = Math.abs(u - 0.5 + 0.10 * Math.sin(fy * 3.1) * (fila % 2 ? 1 : -1)) * 2;
  const placa = 0.0052 * Math.sqrt(Math.max(0, 1 - cu * cu)) * smooth(0, 0.12, fy) * smooth(1, 0.86, fy);
  let d = s - placa;
  d = Math.max(d, -(s + 0.010), e);
  return Math.min(d, elipsoide([0, 1.822, -0.004], [0.022, 0.020, 0.022])(x, y, z));
};
const fieltroColmillos = (x, y, z) => { const s = domo(0.010)(x, y, z), e = bordeCasco(x, y, z); return Math.max(s - 0.0035, -(s + 0.012), Math.abs(e + 0.002) - 0.0065); };

// ------------------------------------------------------------------ pesos de huesos
const P1 = (h) => () => [[h, 1]];
const pesoCabeza = (x, y, z) => { const c = smooth(1.535, 1.60, y - (z - CAB[2]) * 0.35), k = smooth(1.452, 1.505, y); return [[H.cabeza, c], [H.cuello, (1 - c) * k], [H.pecho, (1 - c) * (1 - k)]]; };
const plano = (p, a, b, ancho) => (x, y, z) => { // transición a lo largo de la bisectriz en la articulación p
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...u); return smooth(-ancho, ancho, ((x - p[0]) * u[0] + (y - p[1]) * u[1] + (z - p[2]) * u[2]) / l);
};
const qCodo = plano(CODO, HOMBRO, MUNECA, 0.045), qMun = plano(MUNECA, CODO, [MUNECA[0] + dA[0], MUNECA[1] + dA[1], MUNECA[2]], 0.022), qHom = plano([0.180, 1.415, -0.015], [0.10, 1.46, 0], CODO, 0.055);
const pesoBrazo = (x, y, z) => {
  const i = x > 0, ax = Math.abs(x), h = qHom(ax, y, z), c = qCodo(ax, y, z), m = qMun(ax, y, z);
  return [[H.pecho, 1 - h], [i ? H.brazoI : H.brazoD, h * (1 - c)], [i ? H.anteI : H.anteD, c * (1 - m)], [i ? H.manoI : H.manoD, m]];
};
const pesoAnte = (x, y, z) => { const i = x > 0, m = qMun(Math.abs(x), y, z) * 0.5; return [[i ? H.anteI : H.anteD, 1 - m], [i ? H.manoI : H.manoD, m]]; };
const pesoPierna = (x, y, z) => {
  const i = x > 0, r = smooth(0.545, 0.455, y), t = smooth(0.120, 0.060, y), c = smooth(0.88, 0.98, y);
  return [[H.cadera, c], [i ? H.musloI : H.musloD, (1 - r) * (1 - c)], [i ? H.piernaI : H.piernaD, r * (1 - t)], [i ? H.pieI : H.pieD, t]];
};
const pesoTorso = (x, y) => { const p = smooth(1.12, 1.27, y), e = smooth(0.98, 1.10, y); return [[H.pecho, p], [H.espalda, (1 - p) * e], [H.cadera, (1 - p) * (1 - e)]]; };
const pesoTunica = (x, y, z) => {
  const ax = Math.abs(x);
  if (y > 1.15) { const h = qHom(ax, y, z) * smooth(0.13, 0.19, ax), b = pesoTorso(x, y); return [...b.map(([k, w]) => [k, w * (1 - h)]), [x > 0 ? H.brazoI : H.brazoD, h]].sort((a, c) => c[1] - a[1]).slice(0, 4); }
  if (y > 0.98) return pesoTorso(x, y);
  const m = 0.86 * smooth(0.98, 0.70, y) * mix(0.75, 1, smooth(0.0, 0.10, Math.abs(z))), li = smooth(-0.085, 0.085, x);
  return [[H.cadera, 1 - m], [H.musloI, m * li], [H.musloD, m * (1 - li)]];
};
const pesoHombrera = (x) => [[x > 0 ? H.brazoI : H.brazoD, 0.55], [H.pecho, 0.45]];

// ------------------------------------------------------------------ color por vértice (multiplicador) y piezas
const lin = (r, g, b) => [r, g, b];
const colorPiel = (cara) => (x, y, z) => {
  let r = 1, g = 1, b = 1; const s = 0.10 * fbm(x * 24, y * 24, z * 24, 3); r += s; g += s * 1.1; b += s * 1.1;
  if (cara) {
    const [ax, ly, lz] = L(x, y, z), p = CARAS[cara];
    const labio = smooth(1.15, 0.75, Math.hypot(ax / 0.026, (ly + 0.0655) / 0.0098)) * (lz > 0.06 ? 1 : 0);
    r *= 1 - 0.12 * labio; g *= 1 - 0.34 * labio; b *= 1 - 0.30 * labio;
    const roj = 0.5 * smooth(0.03, 0, Math.hypot(ax - 0.045, ly + 0.022)) + 0.6 * smooth(0.018, 0.004, Math.hypot(ax, ly + 0.034)) * (lz > 0.09 ? 1 : 0) + 0.5 * (ax > 0.074 ? 1 : 0);
    g *= 1 - 0.16 * roj; b *= 1 - 0.18 * roj;
    const ojera = smooth(0.020, 0.010, Math.hypot(ax - 0.032, (ly + 0.004) * 1.3)) * (lz > 0.05 ? 1 : 0); r *= 1 - 0.26 * ojera; g *= 1 - 0.32 * ojera; b *= 1 - 0.30 * ojera;
    const som = smooth(-0.03, -0.055, ly) * smooth(0.03, 0.05, lz) * 0.16; r *= 1 - som; g *= 1 - som * 0.9; b *= 1 - som * 0.75; // barba incipiente
    r *= 1 - 0.05 * p.edad * Math.max(0, fbm(x * 60, y * 60, z * 60, 2));
  } else {
    const suc = smooth(0.35, 0.02, y) * 0.35 + 0.15 * Math.max(0, fbm(x * 9, y * 9, z * 9)); r *= 1 - suc; g *= 1 - suc * 1.05; b *= 1 - suc * 1.15;
  }
  return lin(r, g, b);
};
const manchado = (a, f, bajo = 0) => (x, y, z) => { const s = 1 + a * fbm(x * f, y * f, z * f, 3), q = 1 - bajo * smooth(0.85, 0.5, y); return [s * q, s * q * 0.985, s * q * 0.96]; };

const C = Object.fromEntries(Object.entries(CARAS).map(([k, p]) => [k, cabeza(p)]));
const cuerpoOcl = union(tunicaSolida, brazos, piernas, (x, y, z) => C.a(x, y, z));
const cuerpoArm = union(cuerpoOcl, corazaEscamas);
const piezas = [];
const pieza = (nombre, f, min, max, paso, mat, pesos, tris, tris1, op = {}) => piezas.push({ nombre, f, min, max, paso, mat, pesos, tris, tris1, ...op });

for (const k of ['a', 'b', 'c', 'd']) pieza('cabeza_' + k, C[k], [-0.21, 1.385, -0.16], [0.21, 1.80, 0.16], 0.0023, PIEL, pesoCabeza, 6200, 900, { color: colorPiel(k), ocl: union(C[k], (x, y, z) => tunicaSolida(x, y, z)), err: 0.0012 });
const zc = [[-0.13, 1.47, -0.15], [0.13, 1.82, 0.17]];
pieza('barba_a', barba(C.a, 0.010), ...zc, 0.0026, PELO, pesoCabeza, 2600, 340, { ocl: C.a });
pieza('barba_b', barba(C.b, 0.030, 1.3), ...zc, 0.0028, PELO, pesoCabeza, 2800, 340, { ocl: C.b });
pieza('barba_c', barba(C.c, 0.018, 1.1), ...zc, 0.0026, PELO, pesoCabeza, 2600, 340, { ocl: C.c });
pieza('barba_d', barba(C.d, 0.000, 0.6), ...zc, 0.0026, PELO, pesoCabeza, 2000, 300, { ocl: C.d });
for (const k of ['a', 'b', 'c', 'd']) pieza('cejas_' + k, cejas(C[k]), [-0.07, 1.66, 0.04], [0.07, 1.70, 0.13], 0.0016, PELO, pesoCabeza, 700, 60, { ocl: C[k] });
pieza('pelo_a', pelo(C.a, 'corto'), ...zc, 0.0030, PELO, pesoCabeza, 3400, 420, { ocl: C.a });
pieza('pelo_b', pelo(C.b, 'corto'), ...zc, 0.0030, PELO, pesoCabeza, 3400, 420, { ocl: C.b });
pieza('pelo_c', pelo(C.c, 'corto'), ...zc, 0.0030, PELO, pesoCabeza, 3800, 420, { ocl: C.c });
pieza('pelo_d', pelo(C.d, 'corto'), ...zc, 0.0030, PELO, pesoCabeza, 3400, 420, { ocl: C.d });

pieza('brazos', brazos, [-0.68, 0.86, -0.12], [0.68, 1.50, 0.12], 0.0050, PIEL, pesoBrazo, 5200, 1100, { color: colorPiel(), ocl: cuerpoOcl, err: 0.002, corte: (x, y) => -0.045 - ((Math.abs(x) - 0.285) * 0.643 - (y - 1.300) * 0.766) });
pieza('brazos_pv', (x, y, z) => Math.max(brazos(x, y, z), 0.24 - Math.abs(x)), [-0.68, 0.86, -0.12], [0.68, 1.42, 0.12], 0.0026, PIEL, pesoBrazo, 17000, 0, { color: colorPiel(), ocl: brazos, err: 0.0006 });
pieza('piernas', piernas, [-0.22, 0.0, -0.13], [0.22, 0.86, 0.20], 0.0055, PIEL, pesoPierna, 3600, 800, { color: colorPiel(), ocl: cuerpoOcl, err: 0.002, corte: (x, y) => y - 0.635 });
pieza('sandalias', sandalias, [-0.20, -0.01, -0.10], [0.20, 0.14, 0.20], 0.0034, CUERO, pesoPierna, 2200, 260, { ocl: cuerpoOcl, err: 0.004 });
pieza('tunica', tunica, [-0.38, 0.48, -0.24], [0.38, 1.53, 0.24], 0.0062, TELA, pesoTunica, 6800, 1300, { isla: 0, color: manchado(0.35, 7, 0.28), ocl: cuerpoOcl, err: 0.003 });
pieza('coraza_placas', corazaPlacas, [-0.27, 0.96, -0.18], [0.27, 1.50, 0.18], 0.0042, BRONCE, pesoTorso, 5200, 900, { color: manchado(0.5, 14), ocl: corazaPlacas, err: 0.0025 });
pieza('coraza_escamas', corazaEscamas, [-0.27, 0.96, -0.18], [0.27, 1.50, 0.18], 0.0055, ESCAMAS, pesoTorso, 3000, 700, { color: manchado(0.45, 14), ocl: corazaEscamas, err: 0.003 });
pieza('hombreras', hombreras, [-0.30, 1.32, -0.13], [0.30, 1.52, 0.12], 0.0042, BRONCE, pesoHombrera, 1500, 300, { color: manchado(0.5, 14), ocl: cuerpoArm, err: 0.004 });
pieza('tiras', tiras, [-0.25, 0.66, -0.21], [0.25, 1.05, 0.21], 0.0045, CUERO, pesoTunica, 3000, 600, { isla: 0, color: manchado(0.4, 20), ocl: cuerpoOcl, err: 0.004 });
pieza('cinturon', cinturon, [-0.22, 0.97, -0.18], [0.22, 1.06, 0.18], 0.0040, CUERO, pesoTorso, 1000, 240, { color: manchado(0.3, 20), ocl: cuerpoOcl, err: 0.004 });
pieza('grebas', grebas, [-0.21, 0.08, -0.06], [0.21, 0.59, 0.12], 0.0042, BRONCE, (x) => [[x > 0 ? H.piernaI : H.piernaD, 1]], 2400, 500, { color: manchado(0.5, 14), ocl: cuerpoOcl, err: 0.003 });
pieza('correas', correasGreba, [-0.20, 0.13, -0.11], [0.20, 0.50, 0.12], 0.0045, CUERO, (x) => [[x > 0 ? H.piernaI : H.piernaD, 1]], 1000, 150, { ocl: cuerpoOcl, err: 0.004 });
pieza('munequeras', muneq, [-0.58, 0.98, -0.09], [0.58, 1.26, 0.09], 0.0034, CUERO, pesoAnte, 3400, 400, { color: manchado(0.4, 26), ocl: cuerpoOcl, err: 0.0015 });

const zk = [[-0.16, 1.52, -0.26], [0.16, 1.98, 0.17]];
pieza('casco_troyano', cascoTroyano(0), ...zk, 0.0031, BRONCE, P1(H.cabeza), 4200, 700, { color: manchado(0.55, 16), ocl: C.a, err: 0.002 });
pieza('casco_capitan', union(cascoTroyano(0.01), cuernos), ...zk, 0.0031, BRONCE, P1(H.cabeza), 5200, 800, { color: manchado(0.55, 16), ocl: C.a, err: 0.002 });
pieza('penacho', penacho(0.068, 0.1), ...zk, 0.0036, TELA2, P1(H.cabeza), 2400, 380, { color: (x, y, z) => { const s = 0.85 + 0.45 * ruido(Math.atan2(z, y - 1.7) * 60, 2, x * 90); return [s, s, s]; }, ocl: C.a });
pieza('penacho_capitan', penacho(0.105, 0.35), [-0.16, 1.40, -0.32], [0.16, 2.02, 0.22], 0.0040, TELA2, P1(H.cabeza), 3000, 420, { color: (x, y, z) => { const s = 0.85 + 0.45 * ruido(Math.atan2(z, y - 1.7) * 60, 2, x * 90); return [s, s, s]; }, ocl: C.a });
pieza('casco_colmillos', cascoColmillos, ...zk, 0.0026, HUESO, P1(H.cabeza), 6400, 700, { color: manchado(0.35, 30), ocl: C.a, err: 0.0014 });
pieza('casco_colmillos_borde', fieltroColmillos, ...zk, 0.0032, CUERO, P1(H.cabeza), 1000, 200, { ocl: C.a });

// ------------------------------------------------------------------ exportación
const partes = []; const bloques = []; let desp = 0; let totV = 0, totT = 0;
const escribe = (buf) => { while (desp % 4) { bloques.push(Buffer.alloc(1)); desp++; } const o = desp; const b = Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength); bloques.push(b); desp += b.length; return o; };

// Diferencias por componente y bytes altos/bajos separados: comprime casi el doble de bien.
function delta(a, c) {
  const n = a.length / c, dos = a.BYTES_PER_ELEMENT === 2, out = new Uint8Array(a.length * a.BYTES_PER_ELEMENT);
  for (let k = 0; k < c; k++) for (let i = 0, ant = 0; i < n; i++) {
    const v = a[i * c + k], d = v - ant, q = k * n + i; ant = v;
    if (dos) { const z = ((d << 1) ^ (d >> 31)) & 0xffff, w = Math.abs(d) > 32767 ? (((d << 16 >> 16) << 1) ^ ((d << 16 >> 16) >> 31)) & 0xffff : z; out[q] = w & 255; out[a.length + q] = w >> 8; } else out[q] = d & 255;
  }
  return out;
}

function exportar(nombre, pos, nor, col, pes, mat, idx0, idx1) {
  const n = pos.length / 3; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { mn[c] = Math.min(mn[c], pos[i * 3 + c]); mx[c] = Math.max(mx[c], pos[i * 3 + c]); }
  const qp = new Uint16Array(n * 3), qn = new Int8Array(n * 3), qc = new Uint8Array(n * 4), qi = new Uint8Array(n * 4), qw = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) { qp[i * 3 + c] = Math.round((pos[i * 3 + c] - mn[c]) / (mx[c] - mn[c] || 1) * 65535); qn[i * 3 + c] = Math.round(nor[i * 3 + c] * 127); }
    for (let c = 0; c < 4; c++) qc[i * 4 + c] = clamp(Math.round(col[i * 4 + c] * (c < 3 ? 128 : 255)), 0, 255);
    const w = pes[i].filter((q) => q[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), s = w.reduce((a, q) => a + q[1], 0);
    let resto = 255; w.forEach((q, j) => { const v = j === w.length - 1 ? resto : Math.round(q[1] / s * 255); qi[i * 4 + j] = q[0]; qw[i * 4 + j] = v; resto -= v; });
  }
  partes.push({ n: nombre, v: n, mat, min: mn, max: mx, p: escribe(delta(qp, 3)), no: escribe(delta(qn, 3)), c: escribe(delta(qc, 4)), i: escribe(delta(qi, 4)), w: escribe(delta(qw, 4)), t0: idx0.length, i0: escribe(delta(new Uint16Array(idx0), 1)), t1: idx1.length, i1: escribe(delta(new Uint16Array(idx1), 1)) });
  totV += n; totT += idx0.length / 3;
  console.log(nombre.padEnd(24), 'v', String(n).padStart(6), ' lod0', String(idx0.length / 3).padStart(6), ' lod1', String(idx1.length / 3).padStart(5));
}

// Quita trozos sueltos (mechones flotantes del ruido).
function sinIslas(tri, n, minimo) {
  const p = new Int32Array(n).map((_, i) => i), raiz = (a) => { while (p[a] !== a) a = p[a] = p[p[a]]; return a; };
  for (let i = 0; i < tri.length; i += 3) { const a = raiz(tri[i]); p[raiz(tri[i + 1])] = a; p[raiz(tri[i + 2])] = a; }
  const c = new Map(); for (let i = 0; i < tri.length; i += 3) { const r = raiz(tri[i]); c.set(r, (c.get(r) || 0) + 1); }
  const corte = tri.length / 3 * minimo; return tri.filter((_, i) => c.get(raiz(tri[i - i % 3])) >= corte);
}
function esculpe(q) {
  const f = q.corte ? (x, y, z) => Math.max(q.f(x, y, z), q.corte(x, y, z)) : q.f;
  const m = mallar(f, q.min, q.max, q.paso);
  m.tri = sinIslas(m.tri, m.pos.length / 3, q.isla ?? 0.04);
  if (!m.tri.length) throw new Error('pieza vacía: ' + q.nombre);
  let [idx] = MeshoptSimplifier.simplify(m.tri, m.pos, 3, Math.min(m.tri.length, q.tris * 3), q.err ? q.err * 6 : 0.02, []);
  const [mapa, unicos] = MeshoptEncoder.reorderMesh(idx, true, true); // también renumera idx
  const pos = new Float32Array(unicos * 3), n = m.pos.length / 3;
  for (let i = 0; i < n; i++) if (mapa[i] !== 0xffffffff) for (let c = 0; c < 3; c++) pos[mapa[i] * 3 + c] = m.pos[i * 3 + c];
  if (unicos > 65535) throw new Error('demasiados vértices');
  let idx1 = new Uint32Array(0);
  if (q.tris1) { idx1 = MeshoptSimplifier.simplify(idx, pos, 3, q.tris1 * 3, 0.25, [])[0]; if (idx1.length > q.tris1 * 3 * 1.6) idx1 = MeshoptSimplifier.simplifySloppy(idx, pos, 3, null, q.tris1 * 3, 0.4)[0]; }
  const nor = new Float32Array(unicos * 3), col = new Float32Array(unicos * 4), pes = [];
  const ocl = q.ocl || f;
  for (let i = 0; i < unicos; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], g = gradiente(f, x, y, z, Math.max(0.0007, q.paso * 0.45));
    nor.set(g, i * 3);
    let o = 0, pesoT = 0; for (const [d, w] of [[0.006, 0.9], [0.014, 1], [0.03, 0.9], [0.06, 0.7]]) { const e = Math.min(ocl(x + g[0] * d, y + g[1] * d, z + g[2] * d), f(x + g[0] * d, y + g[1] * d, z + g[2] * d)); o += w * clamp(1 - e / d, 0, 1.2); pesoT += w; }
    const ao = clamp(1 - 0.95 * o / pesoT, 0.08, 1);
    const c = q.color ? q.color(x, y, z) : [1, 1, 1];
    col.set([c[0], c[1], c[2], ao], i * 4); pes.push(q.pesos(x, y, z));
  }
  return { nombre: q.nombre, pos, nor, col, pes, mat: q.mat, idx, idx1 };
}

// Las piezas se reparten entre hilos; las más costosas primero.
if (!isMainThread) {
  parentPort.on('message', (i) => parentPort.postMessage([i, esculpe(piezas[i])]));
  parentPort.postMessage(null);
} else {
  const solo = process.argv.slice(2), copia = tmpdir() + '/odisea-piezas.bin';
  const antes = solo.length && existsSync(copia) ? deserialize(readFileSync(copia)) : {};
  const hechas = await new Promise((listo, mal) => {
    const coste = (q) => (q.max[0] - q.min[0]) * (q.max[1] - q.min[1]) * (q.max[2] - q.min[2]) / q.paso ** 3;
    const res = piezas.map((q) => (solo.some((t) => q.nombre.includes(t)) ? undefined : antes[q.nombre]));
    const cola = piezas.map((q, i) => i).filter((i) => !res[i]).sort((a, b) => coste(piezas[b]) - coste(piezas[a])); let n = piezas.length - cola.length;
    for (let h = 0; h < Math.min(availableParallelism(), 8); h++) {
      const w = new Worker(new URL(import.meta.url), { workerData });
      w.on('error', mal);
      w.on('message', (m) => { if (m) { res[m[0]] = m[1]; if (++n === piezas.length) listo(res); } if (cola.length) w.postMessage(cola.shift()); else w.unref(); });
    }
  });
  writeFileSync(copia, serialize(Object.fromEntries(hechas.map((r) => [r.nombre, r]))));
  for (const r of hechas) exportar(r.nombre, r.pos, r.nor, r.col, r.pes, r.mat, r.idx, r.idx1);
  resto();
}

function resto() {
// Ojos: esferas con iris y pupila por anillos
{
  const pos = [], nor = [], col = [], pes = [], idx = [], S = 20, A = [0, 6, 11, 14, 25, 28, 40, 62, 95];
  for (const s of [1, -1]) {
    const o = pos.length / 3, c = [s * 0.0318, CAB[1] + 0.0005, CAB[2] + 0.0705], R = 0.0131;
    A.forEach((g) => { for (let j = 0; j < S; j++) {
      const a = g * Math.PI / 180, b = j / S * Math.PI * 2, nx = Math.sin(a) * Math.cos(b), ny = Math.sin(a) * Math.sin(b), nz = Math.cos(a);
      pos.push(c[0] + nx * R, c[1] + ny * R, c[2] + nz * R); nor.push(nx, ny, nz);
      const pup = g <= 11, iris = g > 11 && g <= 25, v = 0.85 + 0.3 * ruido(j * 3.1, g, s);
      const e = pup ? [0.02, 0.02, 0.02] : iris ? [0.26 * v, 0.17 * v, 0.10 * v] : g === 28 ? [0.36, 0.32, 0.29] : [0.62 - g * 0.002, 0.54 - g * 0.0025, 0.49 - g * 0.0025];
      col.push(...e, clamp(1 - 0.55 * smooth(0.2, 0.95, ny) - 0.3 * smooth(30, 80, g), 0.15, 1)); pes.push([[H.cabeza, 1]]);
    } });
    for (let r = 0; r < A.length - 1; r++) for (let j = 0; j < S; j++) { const a = o + r * S + j, b = o + r * S + (j + 1) % S, c2 = a + S, d = b + S; idx.push(a, c2, b, b, c2, d); }
  }
  exportar('ojos', new Float32Array(pos), new Float32Array(nor), new Float32Array(col), pes, OJO, new Uint32Array(idx), new Uint32Array(idx.filter((_, i) => Math.floor(i / 6) % 1 === 0).slice(0, 0)));
}
// Capa: hoja de tela con caída, prendida en los hombros
{
  const U = 22, V = 26, pos = [], nor = [], col = [], pes = [], idx = [];
  const P = (u, v) => { // u -1..1 de lado a lado, v 0..1 de arriba abajo
    const a = u * mix(1.32, 1.02, smooth(0, 0.35, v)), r = mix(0.172, 0.30, Math.pow(v, 0.9)), y = mix(1.475, 0.36, v) - 0.05 * u * u * (1 - v);
    const pl = 0.018 * smooth(0.08, 0.6, v) * Math.sin(u * 11 + 0.8 * Math.sin(v * 3)) + 0.006 * Math.sin(u * 27 + v * 5) * v;
    const e = mix(0.62, 0.80, v);
    return [Math.sin(a) * (r + pl), y, -Math.cos(a) * (r + pl) * e - 0.018 - 0.05 * smooth(0.1, 0.5, v) * (1 - v)];
  };
  for (const cara of [0, 1]) for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
    const u = i / U * 2 - 1, v = j / V, p = P(u, v), a = P(u + 0.01, v), b = P(u, v + 0.01), dx = [a[0] - p[0], a[1] - p[1], a[2] - p[2]], dy = [b[0] - p[0], b[1] - p[1], b[2] - p[2]];
    let n = [dx[1] * dy[2] - dx[2] * dy[1], dx[2] * dy[0] - dx[0] * dy[2], dx[0] * dy[1] - dx[1] * dy[0]]; const l = Math.hypot(...n) || 1; n = n.map((q) => q / l); if (n[2] > 0) n = n.map((q) => -q);
    const s = cara ? -1 : 1; pos.push(p[0] - n[0] * 0.004 * cara, p[1] - n[1] * 0.004 * cara, p[2] - n[2] * 0.004 * cara); nor.push(n[0] * s, n[1] * s, n[2] * s);
    const f = (1 + 0.35 * fbm(p[0] * 6, p[1] * 6, p[2] * 6)) * (1 - 0.35 * smooth(0.75, 1, v)); col.push(f, f, f, cara ? 0.45 : clamp(0.72 + 14 * (Math.hypot(p[0], p[2] / 0.8) - mix(0.172, 0.30, v)), 0.4, 1));
    const b2 = smooth(0.55, 1, v), a2 = smooth(0.08, 0.45, v) * (1 - b2); pes.push([[H.pecho, 1 - a2 - b2], [H.capaA, a2], [H.capaB, b2]]);
  }
  const N = (U + 1) * (V + 1), id1 = [];
  for (const cara of [0, 1]) for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = cara * N + j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1; cara ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); }
  for (const cara of [0, 1]) for (let j = 0; j < V; j += 2) for (let i = 0; i < U; i += 2) { const a = cara * N + j * (U + 1) + i, b = a + 2, c = a + 2 * (U + 1), d = c + 2; cara ? id1.push(a, b, c, b, d, c) : id1.push(a, c, b, b, c, d); }
  exportar('capa', new Float32Array(pos), new Float32Array(nor), new Float32Array(col), pes, TELA2, new Uint32Array(idx), new Uint32Array(id1));
}

const datos = gzipSync(Buffer.concat(bloques), { level: 9 });
mkdirSync(new URL('../src/datos/', import.meta.url), { recursive: true });
writeFileSync(new URL('../src/datos/personajes.js', import.meta.url), `// Generado por tools/esculpir.mjs. No editar a mano.\nexport const PARTES = ${JSON.stringify(partes, (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(5) : v))};\nexport const BIN = '${datos.toString('base64')}';\n`);
console.log('total', totV, 'vértices', totT, 'triángulos', (datos.length / 1024).toFixed(0), 'KB gzip');
process.exit(0);
}
