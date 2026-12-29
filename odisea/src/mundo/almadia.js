// La balsa que Odiseo levanta en Ogigia (V, 243-261): troncos escuadrados y encajados, cubierta alta sobre puntales, mástil con su verga,
// timón a popa y una barrera de mimbre alrededor contra las olas.
import { azar, mezcla } from '../nucleo/mates.js';

const CEDRO = [0.92, 0.66, 0.46], CORTE = [1.18, 0.92, 0.66], MIMBRE = [0.86, 0.70, 0.44];
export const LARGO_A = 5.6, ANCHO_A = 3.3, PISO_A = 0.62; // la cubierta, sobre el agua
// Por piezas, que así se monta y así se deshace: troncos (cuáles de los diez), suelo, mimbre, palo, vela, timón y ajuar
export const TRONCOS = 10;
export function almadia(C, { troncos = null, suelo = 1, vela = 1, mimbre = 1, palo = 1, timon = 1, ajuar = 1 } = {}) {
  const R = azar(1010), n = TRONCOS, d = ANCHO_A / n;
  for (let i = 0; i < n; i++) { if (troncos && !troncos.includes(i)) { R(); R(); R(); continue; } const x = -ANCHO_A / 2 + d * (i + 0.5), l = LARGO_A * (0.90 + 0.12 * Math.cos((i - 4.5) / 4.5 * 1.2)) + R.entre(-0.12, 0.12), r = d * 0.53, t = CEDRO.map((c) => c * R.entre(0.82, 1.1)); C.viga('madera', [x, 0.10, -l / 2], [x, 0.10, l / 2], r, { r2: r * 0.95, tinte: t, lados: 14 }); for (const s of [-1, 1]) C.viga('madera', [x, 0.10, s * l / 2], [x, 0.10, s * (l / 2 + 0.012)], r * 0.93, { r2: r * 0.86, tinte: CORTE, lados: 14 }); }
  if (suelo) { for (const z of [-2.15, -0.75, 0.75, 2.15]) { C.viga('madera', [-ANCHO_A / 2 - 0.06, 0.32, z], [ANCHO_A / 2 + 0.06, 0.32, z], 0.095, { tinte: CEDRO, lados: 12 }); for (let i = 0; i < n; i += 2) { const x = -ANCHO_A / 2 + d * (i + 0.5); C.torno('madera', x, 0.40, z, [[0, 0.035], [0.022, 0.028], [0.026, 0]], { lados: 8, tinte: CORTE }); } }
  for (let i = 0; i < 9; i++) { const x = -1.42 + i * 0.355; C.caja('madera', x, PISO_A - 0.05, 0, 0.325, 0.05, 4.7 + R.entre(-0.08, 0.08), { veta: 2, r: 0.012, giro: R.entre(-0.006, 0.006), tinte: CEDRO.map((c) => c * R.entre(0.95, 1.25)), col: false, sub: 1, base: true }); for (const z of [-2.1, -0.7, 0.7, 2.1]) C.torno('madera', x, PISO_A - 0.002, z, [[0, 0.006], [0.017, 0.004], [0.018, 0]], { lados: 8, tinte: [0.5, 0.36, 0.24] }); }
  for (const z of [-2.15, -0.75, 0.75, 2.15]) for (const x of [-1.45, -0.5, 0.5, 1.45]) C.viga('madera', [x, 0.36, z], [x, PISO_A - 0.04, z], 0.055, { tinte: CEDRO, lados: 9 }); }
  if (mimbre) { // estacas y mimbres trenzados, con un pasamanos
    const P = []; for (let i = 0; i <= 15; i++) P.push([-1.60, -2.30 + i * 0.307]); for (let i = 1; i <= 9; i++) P.push([-1.60 + i * 0.32, 2.305]); for (let i = 1; i <= 15; i++) P.push([1.60 - (i > 15 ? 1 : 0), 2.305 - i * 0.307]); P[24][0] = 1.28; P.splice(25, 0, [1.60, 2.305]);
    for (const [x, z] of P) C.viga('madera', [x, PISO_A - 0.10, z], [x + R.entre(-0.015, 0.015), PISO_A + 0.56 + R.entre(-0.02, 0.05), z], 0.021, { r2: 0.015, tinte: MIMBRE, lados: 7 });
    for (let f = 0; f < 13; f++) { const y = PISO_A + 0.03 + f * 0.040, L = []; P.forEach(([x, z], i) => { const o = (i + f) % 2 ? 0.030 : -0.030, lado = Math.abs(x) > 1.59 && Math.abs(z) < 2.3; L.push([x + (lado ? Math.sign(x) * o : 0), y + R.entre(-0.006, 0.006), z + (lado ? 0 : o)]); }); C.cuerda('soga', L, 0.0165, { tramos: P.length * 3, lados: 6, tinte: MIMBRE.map((c) => c * R.entre(0.72, 1.15)) }); }
    C.cuerda('madera', P.map(([x, z]) => [x, PISO_A + 0.575, z]), 0.026, { tramos: P.length * 2, lados: 8, tinte: CEDRO });
  }
  if (palo) { const z = 0.75; C.viga('madera', [0, 0.10, z], [0, 5.3, z - 0.06], 0.085, { r2: 0.055, tinte: CEDRO, lados: 14 }); C.viga('madera', [-1.75, 4.75, z + 0.12], [1.75, 4.75, z + 0.12], 0.045, { tinte: CEDRO, lados: 10 }); C.torno('soga', 0, PISO_A + 0.05, z, [[0.085, -0.02], [0.115, 0.02], [0.115, 0.10], [0.085, 0.14]], { lados: 14, tinte: MIMBRE });
    for (const [x, zz] of [[-1.55, -0.6], [1.55, -0.6], [0, 2.25], [-1.55, 1.7], [1.55, 1.7]]) C.cuerda('soga', [[0, 5.2, z - 0.06], [x * 0.5, 2.85, (zz + z) / 2], [x, PISO_A + 0.05, zz]], 0.012, { tramos: 12, lados: 6 });
  }
  if (vela) { const z = 0.75, V = (u, v) => [(u - 0.5) * 3.35 * (1 - 0.04 * v), 4.70 - v * 1.86, z + 0.18 + 0.80 * vela * Math.sin(v * Math.PI * 0.86) * Math.pow(Math.sin(Math.max(1e-4, u) * Math.PI), 0.7) + 0.015 * Math.sin(u * 34)]; for (const c of [1, -1]) C.manto('tela', 26, 18, V, { cara: c, uv: (u, v) => [u * 2, v * 1.7], tinte: (u, v) => { const k = Math.abs(v - 0.86) < 0.035 || Math.abs(v - 0.10) < 0.03 ? 1 : 0; return k ? [0.52, 0.22, 0.48] : [1.16, 1.08, 0.90]; } }); for (const s of [-1, 1]) C.cuerda('soga', [[s * 1.60, 2.84, z + 0.40], [s * 1.62, 1.9, z - 0.5], [s * 1.60, PISO_A + 0.55, -1.2]], 0.011, { tramos: 10, lados: 6 }); }
  if (timon) { C.viga('madera', [0.10, PISO_A + 0.95, -1.75], [0.62, -0.35, -3.75], 0.034, { r2: 0.030, tinte: CORTE, lados: 10 }); for (let i = -2; i <= 2; i++) C.viga('madera', [0.60 + i * 0.008, -0.31 + 0.02 * Math.abs(i), -3.70 + 0.01 * Math.abs(i)], [0.76 + i * 0.044, -0.72 + 0.01 * i * i, -4.33 + 0.015 * i * i], 0.024, { r2: 0.020, tinte: CORTE, lados: 7 }); for (const x of [0.10, 0.46]) C.viga('madera', [x, PISO_A - 0.05, -2.36], [x, PISO_A + 0.42, -2.36], 0.036, { tinte: CEDRO, lados: 9 }); }
  // lo que le da Calipso: un odre de vino, otro de agua y un cesto
  if (ajuar) for (const [x, z, k, t] of [[-1.15, -1.55, 1, [0.42, 0.20, 0.13]], [-0.80, -1.80, 1.25, [0.62, 0.46, 0.30]]]) C.torno('pellejo' in C ? 'pellejo' : 'tela', x, PISO_A, z, [[0, 0], [0.17 * k, 0.02], [0.21 * k, 0.12 * k], [0.17 * k, 0.26 * k], [0.06 * k, 0.36 * k], [0.035 * k, 0.42 * k], [0.045 * k, 0.45 * k]], { lados: 18, tinte: t }); void mezcla;
}
