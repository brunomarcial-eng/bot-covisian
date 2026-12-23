// Animación por capas: postura y acciones con inercia (muelles), andar calculado con pies que quedan
// clavados donde pisan, y lo que da vida: respirar, cambiar el peso, mirar, parpadear, encajar golpes.
import { pose, OFS, TAM, LARGO, REPOSO } from './esqueleto.js';
import { puntos, NPUNTOS } from './caida.js';
import { limita, mezcla, suave, TAU, acerca, difAng, ruido1 } from '../nucleo/mates.js';

// ------------------------------------------------------------- posturas de brazos por equipo
export const POSTURAS = {
  libre: pose({ mi: [0.27, -0.43, 0.10], md: [-0.27, -0.43, 0.10] }),
  lanza: pose({ md: [-0.30, -0.13, 0.22], wd: [0.02, 1, 0.06], pd: [-0.7, -0.5, -0.6], mi: [0.33, -0.22, 0.14], wi: [0.1, 0.15, 1], pi: [0.7, -0.2, -0.8] }),
  lanzaGuardia: pose({ md: [-0.25, -0.08, 0.16], wd: [0.50, 0.26, 1], pd: [-0.8, -0.1, -0.8], mi: [0.08, 0.02, 0.36], wi: [0.10, 1, 0.05], pi: [1, -0.35, 0.1], cr: [0, -0.35, 0], er: [0.06, -0.10, 0], pr: [0.06, -0.12, 0], hr: [-0.04, 0.50, 0], cad: [0, -0.07, 0] }),
  espada: pose({ md: [-0.27, -0.36, 0.20], wd: [0.05, -0.25, 1], pd: [-0.6, 0, -1], mi: [0.26, -0.40, 0.12] }),
  espadaGuardia: pose({ md: [-0.24, 0.02, 0.32], wd: [0.12, 0.85, 0.45], pd: [-0.8, -0.6, -0.4], mi: [0.10, 0.00, 0.34], wi: [0.10, 1, 0.05], pi: [1, -0.35, 0.1], cr: [0.02, -0.28, 0], pr: [0.08, -0.10, 0], hr: [-0.06, 0.36, 0], cad: [0, -0.07, 0] }),
  tea: pose({ md: [-0.27, -0.30, 0.18], wd: [0, 0.05, 1], pd: [-0.6, 0, -1], mi: [0.30, 0.06, 0.32], wi: [0.10, 1, 0.12], pi: [0.7, -0.8, 0.1] }),
  arco: pose({ md: [-0.26, -0.40, 0.12], mi: [0.27, -0.26, 0.22], wi: [0.30, 0.85, 0.35], pi: [0.8, -0.2, -0.8] }),
  sentado: pose({ cad: [0, -0.42, -0.10], cr: [-0.10, 0, 0], er: [0.18, 0, 0], pr: [0.12, 0, 0], kr: [0.05, 0, 0], ti: [0.16, 0.085, 0.38], td: [-0.16, 0.085, 0.34], mi: [0.13, -0.24, 0.34], md: [-0.13, -0.24, 0.34], wi: [0, 0.4, 1], wd: [0, 0.4, 1], pi: [0.9, -0.2, -0.3], pd: [-0.9, -0.2, -0.3] }),
  sentadoArma: pose({ cad: [0, -0.42, -0.10], cr: [-0.10, 0, 0], er: [0.16, 0, 0], pr: [0.14, 0, 0], ti: [0.17, 0.085, 0.36], td: [-0.15, 0.085, 0.40], md: [-0.10, -0.06, 0.36], wd: [0.12, -1, 0.10], pd: [-0.9, -0.4, 0], mi: [0.06, -0.12, 0.38], wi: [0, 1, 0], pi: [0.9, -0.4, 0] }),
  silencio: pose({ cad: [0, -0.42, -0.10], cr: [-0.06, 0, 0], er: [0.12, 0, 0], pr: [0.10, 0, 0], ti: [0.16, 0.085, 0.38], td: [-0.16, 0.085, 0.34], mi: [0.050, 0.243, 0.212], wi: [0.1, 0.2, -1], pi: [0.5, -1, 0.3], md: [-0.10, -0.06, 0.36], wd: [0.12, -1, 0.10], pd: [-0.9, -0.4, 0] }),
  tira: pose({ cad: [0, -0.16, 0.06], cr: [0.34, 0, 0], er: [0.16, 0, 0], pr: [0.10, 0, 0], hr: [-0.42, 0, 0], md: [-0.10, 0.02, 0.18], wd: [0.05, 0.25, -1], pd: [-0.9, -0.6, -0.2], mi: [0.02, -0.12, 0.26], wi: [0.05, 0.25, -1], pi: [0.9, -0.6, -0.2] }),
  vitorea: pose({ md: [-0.30, 0.55, 0.12], wd: [0.1, 0.3, 1], pd: [-1, 0, 0.1], mi: [0.28, 0.50, 0.14], wi: [0, 0.3, 1], pi: [1, 0, 0.1], hr: [-0.18, 0, 0], pr: [-0.10, 0, 0] }),
  duerme: pose({ cad: [0, -0.80, -0.02], cr: [-0.42, 0, 0.05], er: [0.22, 0, 0.06], pr: [0.20, 0, 0.06], kr: [0.32, 0, 0.12], hr: [0.34, 0.2, 0.2], ti: [0.17, 0.06, 0.70], td: [-0.10, 0.06, 0.78], ri: [-0.6, 0.4], rd: [-0.6, -0.4], mi: [0.24, -0.46, 0.16], md: [-0.12, -0.36, 0.28], wd: [0.4, 0.2, 1], pi: [0.6, 0, -1], pd: [-0.8, 0, -0.6] }),
  muro: pose({ md: [-0.27, -0.06, 0.10], wd: [0.42, 0.42, 1], pd: [-0.8, -0.2, -0.8], mi: [0.02, 0.17, 0.40], wi: [0.06, 1, -0.10], pi: [1, -0.55, 0.1], cr: [0.10, -0.30, 0], er: [0.14, -0.08, 0], pr: [0.10, -0.08, 0], kr: [0.10, 0, 0], hr: [0.06, 0.40, 0], cad: [0, -0.17, 0], ho: [0.05, 0.02] }),
  muroEspada: pose({ md: [-0.25, -0.10, 0.22], wd: [0.10, 0.55, 0.85], pd: [-0.8, -0.5, -0.5], mi: [0.02, 0.17, 0.40], wi: [0.06, 1, -0.10], pi: [1, -0.55, 0.1], cr: [0.10, -0.30, 0], er: [0.14, -0.08, 0], pr: [0.10, -0.08, 0], kr: [0.10, 0, 0], hr: [0.06, 0.40, 0], cad: [0, -0.17, 0], ho: [0.05, 0.02] }),
  vencido: pose({ cad: [0, -0.41, 0.02], cr: [0.10, 0, 0], er: [0.20, 0, 0.03], pr: [0.18, 0, 0.03], kr: [0.10, 0, 0], hr: [0.16, 0, 0], ti: [0.15, 0.085, 0.36], td: [-0.13, 0.10, -0.38], rd: [0.95, -0.12], md: [-0.20, -0.16, 0.34], wd: [0.05, -1, 0.12], pd: [-0.9, -0.3, -0.2], mi: [0.15, -0.26, 0.32], wi: [0.1, 0.2, 1], pi: [0.8, -0.2, -0.4] }),
  cabrestante: pose({ cad: [0, -0.12, 0.02], cr: [0.32, 0, 0], er: [0.10, 0, 0], hr: [-0.28, 0, 0], md: [-0.24, 0.02, 0.42], wd: [1, 0, 0], pd: [-0.7, -0.7, 0], mi: [0.24, 0.02, 0.42], wi: [1, 0, 0], pi: [0.7, -0.7, 0] }),
};

// ------------------------------------------------------------- acciones: [segundo, pose, ¿usa también piernas?]
const G = POSTURAS.lanzaGuardia, E = POSTURAS.espadaGuardia;
const k = (b, o) => pose(o, b);
export const ACCIONES = {
  embiste: { pies: [[0.10, 1, -0.10, -0.36], [0.50, 0, 0.12, 0.62]], dur: 1.45, golpe: 0.74, fin: 0.94, alcance: 2.1, arco: 0.7, dano: 22, romper: true, claves: [[0, G], [0.44, k(G, { mi: [0.16, -0.02, 0.18], cr: [0.06, 0.35, 0], er: [0.12, 0.20, 0], pr: [0.10, 0.15, 0], hr: [0.02, -0.40, 0], cad: [0, -0.18, -0.16] })], [0.62, k(G, { mi: [0.17, -0.02, 0.17], cr: [0.06, 0.38, 0], er: [0.12, 0.22, 0], pr: [0.10, 0.15, 0], hr: [0.02, -0.42, 0], cad: [0, -0.19, -0.17] })], [0.78, k(G, { mi: [0.02, 0.10, 0.52], cr: [0.26, -0.40, 0], er: [0.14, -0.12, 0], pr: [0.10, -0.12, 0], hr: [-0.18, 0.40, 0], cad: [0, -0.10, 0.16] })], [1.0, k(G, { mi: [0.03, 0.08, 0.48], cr: [0.20, -0.38, 0], cad: [0, -0.09, 0.10] })], [1.45, G]] },
  lanzada: { pies: [[0.10, 1, -0.16, -0.40], [0.47, 0, 0.12, 0.50]], dur: 1.30, golpe: 0.66, fin: 0.82, alcance: 2.75, dano: 20, claves: [[0, G], [0.42, k(G, { md: [-0.34, 0.02, -0.14], cr: [0, -0.70, 0], pr: [0.02, -0.30, 0], hr: [0, 0.98, 0], cad: [0, -0.10, -0.12] })], [0.58, k(G, { md: [-0.34, 0.03, -0.16], cr: [0, -0.72, 0], pr: [0.02, -0.30, 0], hr: [0, 1.0, 0], cad: [0, -0.11, -0.13] })], [0.70, k(G, { md: [-0.10, 0.10, 0.52], wd: [-0.36, 0.16, 1], cr: [0.10, 0.22, 0], pr: [0.10, 0.20, 0], hr: [-0.08, -0.34, 0], cad: [0, -0.16, 0.22] })], [0.86, k(G, { md: [-0.11, 0.09, 0.48], wd: [-0.32, 0.15, 1], cr: [0.10, 0.18, 0], pr: [0.10, 0.18, 0], hr: [-0.08, -0.30, 0], cad: [0, -0.15, 0.18] })], [1.30, G]] },
  barrido: { pies: [[0.12, 1, -0.24, -0.34], [0.66, 0, 0.18, 0.42]], dur: 1.55, golpe: 0.80, fin: 1.02, alcance: 2.5, arco: 1.1, dano: 24, claves: [[0, G], [0.52, k(G, { md: [-0.46, 0.10, 0.02], wd: [-0.95, 0.15, 0.3], cr: [0, -0.85, 0], pr: [0, -0.40, 0], hr: [0, 1.1, 0] })], [0.72, k(G, { md: [-0.47, 0.10, 0.02], wd: [-0.96, 0.15, 0.25], cr: [0, -0.88, 0], pr: [0, -0.42, 0], hr: [0, 1.1, 0] })], [0.96, k(G, { md: [0.06, -0.02, 0.50], wd: [0.75, -0.05, 0.65], cr: [0.05, 0.45, 0], pr: [0.05, 0.30, 0], hr: [0, -0.5, 0], cad: [0, -0.14, 0.10] })], [1.12, k(G, { md: [0.10, -0.05, 0.46], wd: [0.9, -0.05, 0.4], cr: [0.05, 0.5, 0], pr: [0.05, 0.30, 0], hr: [0, -0.5, 0], cad: [0, -0.14, 0.08] })], [1.55, G]] },
  tajo: { pies: [[0.10, 1, -0.18, -0.38], [0.42, 0, 0.14, 0.46]], dur: 1.20, golpe: 0.60, fin: 0.76, alcance: 2.15, arco: 0.8, dano: 22, claves: [[0, E], [0.40, k(E, { md: [-0.32, 0.38, -0.02], wd: [-0.35, 0.35, -0.9], cr: [0, -0.60, 0], pr: [-0.10, -0.25, 0], hr: [0, 0.85, 0], cad: [0, -0.05, -0.08] })], [0.53, k(E, { md: [-0.33, 0.39, -0.04], wd: [-0.35, 0.30, -0.95], cr: [0, -0.62, 0], pr: [-0.12, -0.26, 0], hr: [0, 0.88, 0], cad: [0, -0.05, -0.09] })], [0.68, k(E, { md: [0.10, -0.10, 0.48], wd: [0.55, -0.45, 0.7], cr: [0.12, 0.35, 0], pr: [0.18, 0.28, 0], hr: [-0.1, -0.4, 0], cad: [0, -0.16, 0.18] })], [0.84, k(E, { md: [0.14, -0.20, 0.40], wd: [0.75, -0.55, 0.4], cr: [0.12, 0.40, 0], pr: [0.20, 0.30, 0], hr: [-0.1, -0.4, 0], cad: [0, -0.16, 0.14] })], [1.20, E]] },
  reves: { pies: [[0.28, 1, -0.13, 0.40]], dur: 1.05, golpe: 0.46, fin: 0.62, alcance: 2.15, arco: 0.9, dano: 18, claves: [[0, k(E, { md: [0.14, -0.10, 0.36], wd: [0.8, 0.2, 0.4], cr: [0.05, 0.35, 0], pr: [0.1, 0.25, 0], hr: [0, -0.4, 0] })], [0.36, k(E, { md: [0.20, 0.10, 0.28], wd: [0.95, 0.35, -0.2], cr: [0, 0.50, 0], pr: [0.05, 0.35, 0], hr: [0, -0.7, 0] })], [0.54, k(E, { md: [-0.36, 0.06, 0.42], wd: [-0.6, 0.1, 0.8], cr: [0.05, -0.40, 0], pr: [0.05, -0.25, 0], hr: [0, 0.6, 0], cad: [0, -0.14, 0.12] })], [0.70, k(E, { md: [-0.44, 0.10, 0.28], wd: [-0.9, 0.25, 0.3], cr: [0.05, -0.5, 0], pr: [0.05, -0.3, 0], hr: [0, 0.7, 0], cad: [0, -0.14, 0.10] })], [1.05, E]] },
  mazazo: { pies: [[0.20, 1, -0.16, -0.34], [0.86, 0, 0.17, 0.56]], dur: 1.75, golpe: 1.02, fin: 1.18, alcance: 2.5, arco: 0.5, dano: 42, romper: true, claves: [[0, E], [0.55, k(E, { md: [-0.10, 0.62, 0.02], wd: [0.05, 0.35, -1], mi: [0.02, 0.58, 0.06], wi: [0.1, 0.35, -1], cr: [-0.10, -0.15, 0], pr: [-0.25, -0.05, 0], hr: [0.25, 0.2, 0], cad: [0, 0.02, -0.08] })], [0.94, k(E, { md: [-0.10, 0.64, -0.02], wd: [0.05, 0.25, -1], mi: [0.02, 0.60, 0.02], wi: [0.1, 0.3, -1], cr: [-0.14, -0.15, 0], pr: [-0.28, -0.05, 0], hr: [0.28, 0.2, 0], cad: [0, 0.03, -0.10] })], [1.08, k(E, { md: [-0.03, -0.18, 0.48], wd: [0.02, -0.30, 1], mi: [0.03, -0.12, 0.42], wi: [0, -0.3, 1], cr: [0.35, 0, 0], pr: [0.34, 0, 0], hr: [-0.4, 0, 0], cad: [0, -0.24, 0.24] })], [1.36, k(E, { md: [-0.03, -0.20, 0.46], wd: [0.02, -0.38, 1], mi: [0.03, -0.14, 0.40], wi: [0, -0.38, 1], cr: [0.36, 0, 0], pr: [0.34, 0, 0], hr: [-0.42, 0, 0], cad: [0, -0.24, 0.22] })], [1.75, E]] },
  herido: { pies: [[0.03, 1, -0.17, -0.42]], dur: 0.50, claves: [[0, E], [0.10, k(E, { pr: [-0.22, 0.28, 0.12], er: [-0.12, 0.1, 0], hr: [-0.25, 0.3, 0.15], cad: [0, -0.10, -0.08], md: [-0.36, -0.08, 0.22] })], [0.50, E]] },
  aturdido: { pies: [[0.04, 1, -0.20, -0.46], [0.30, 0, 0.17, -0.20]], dur: 1.7, claves: [[0, E], [0.16, k(E, { pr: [-0.30, 0.2, 0.1], hr: [-0.2, 0.1, 0.2], md: [-0.50, 0.05, 0.05], wd: [-0.8, 0.3, 0.2], mi: [0.46, 0.02, 0.05], cad: [0, -0.10, -0.16] })], [0.60, k(E, { pr: [0.30, 0.1, -0.1], er: [0.2, 0, 0], hr: [0.20, 0.1, -0.1], md: [-0.34, -0.30, 0.18], wd: [-0.4, -0.7, 0.5], mi: [0.32, -0.28, 0.20], cad: [0, -0.22, -0.06] })], [1.35, k(E, { pr: [0.28, 0.1, -0.1], er: [0.2, 0, 0], hr: [0.16, 0.1, 0], md: [-0.32, -0.28, 0.2], wd: [-0.3, -0.6, 0.6], mi: [0.32, -0.26, 0.20], cad: [0, -0.20, -0.04] })], [1.7, E]] },
  cuerno: { dur: 2.6, claves: [[0, G], [0.55, k(G, { mi: [0.07, 0.30, 0.20], wi: [-0.3, 0.6, 1], pi: [0.9, 0.1, 0.3], md: [-0.34, -0.30, 0.10], wd: [0.05, 1, 0.1], pr: [-0.20, 0, 0], hr: [-0.30, 0, 0], cr: [0, 0, 0] })], [2.3, k(G, { mi: [0.07, 0.31, 0.20], wi: [-0.3, 0.7, 1], pi: [0.9, 0.1, 0.3], md: [-0.34, -0.30, 0.10], wd: [0.05, 1, 0.1], pr: [-0.26, 0, 0], hr: [-0.34, 0, 0], cr: [0, 0, 0] })], [2.6, G]] },
  dispara: { pies: [[0.08, 1, -0.10, -0.26], [0.2, 0, 0.10, 0.20]], dur: 2.1, golpe: 1.45, claves: [[0, POSTURAS.arco], [0.45, k(POSTURAS.arco, { mi: [0.10, 0.18, 0.56], wi: [0, 1, 0.05], pi: [1, -0.2, 0], md: [0.02, 0.17, 0.36], wd: [0.6, 0.1, 0.1], pd: [-1, 0.25, -0.1], cr: [0, -0.9, 0], hr: [0, 0.85, 0] })], [1.05, k(POSTURAS.arco, { mi: [0.12, 0.20, 0.66], wi: [0, 1, 0.02], pi: [1, -0.2, 0], md: [-0.12, 0.20, 0.06], wd: [0.6, 0.1, 0.1], pd: [-1, 0.25, -0.4], cr: [0, -1.0, 0], hr: [0, 0.95, 0] })], [1.45, k(POSTURAS.arco, { mi: [0.12, 0.20, 0.66], wi: [0, 1, 0.02], pi: [1, -0.2, 0], md: [-0.13, 0.20, 0.05], wd: [0.6, 0.1, 0.1], pd: [-1, 0.25, -0.4], cr: [0, -1.0, 0], hr: [0, 0.95, 0] })], [1.56, k(POSTURAS.arco, { mi: [0.12, 0.18, 0.66], wi: [0, 1, 0.12], pi: [1, -0.2, 0], md: [-0.30, 0.18, -0.02], wd: [0.6, 0.1, 0.1], pd: [-1, 0.25, -0.4], cr: [0, -1.0, 0], hr: [0, 0.95, 0] })], [2.1, POSTURAS.arco]] },
  arroja: { pies: [[0.10, 1, -0.18, -0.42], [0.62, 0, 0.12, 0.44]], dur: 1.5, golpe: 0.80, claves: [[0, G], [0.5, k(G, { md: [-0.36, 0.32, -0.16], wd: [0, 0.18, 1], cr: [0, -0.75, 0], pr: [-0.12, -0.3, 0], hr: [0, 1.0, 0] })], [0.72, k(G, { md: [-0.36, 0.33, -0.18], wd: [0, 0.2, 1], cr: [0, -0.78, 0], pr: [-0.14, -0.3, 0], hr: [0, 1.0, 0] })], [0.86, k(G, { md: [-0.06, 0.24, 0.50], wd: [0, -0.1, 1], cr: [0.15, 0.3, 0], pr: [0.2, 0.25, 0], hr: [-0.1, -0.4, 0], cad: [0, -0.12, 0.12] })], [1.5, G]] },
  mira: { dur: 3.2, claves: [[0, POSTURAS.lanza], [0.7, k(POSTURAS.lanza, { hr: [0, 0.75, 0], pr: [0, 0.2, 0] })], [1.4, k(POSTURAS.lanza, { hr: [0, 0.75, 0], pr: [0, 0.2, 0] })], [2.2, k(POSTURAS.lanza, { hr: [0, -0.75, 0], pr: [0, -0.2, 0] })], [2.8, k(POSTURAS.lanza, { hr: [0, -0.7, 0], pr: [0, -0.2, 0] })], [3.2, POSTURAS.lanza]] },
  // remate por la espalda
  agarrado: { dur: 1.25, piernas: true, claves: [[0, POSTURAS.lanza], [0.14, k(POSTURAS.libre, { hr: [-0.45, 0.10, 0], pr: [-0.26, 0, 0], er: [-0.12, 0, 0], cad: [0, -0.05, -0.10], mi: [0.10, 0.22, 0.20], pi: [1, 0, 0.3], md: [-0.10, 0.20, 0.20], pd: [-1, 0, 0.3] })], [0.55, k(POSTURAS.libre, { hr: [-0.50, 0.15, 0], pr: [-0.32, 0, 0.05], er: [-0.16, 0, 0], cad: [0, -0.12, -0.12], mi: [0.08, 0.20, 0.20], pi: [1, 0, 0.3], md: [-0.10, 0.16, 0.22], pd: [-1, 0, 0.3], ti: [0.15, 0.085, 0.12], td: [-0.15, 0.085, -0.05] })], [1.25, k(POSTURAS.libre, { hr: [0.30, 0.2, 0.2], pr: [0.10, 0, 0.1], er: [0.1, 0, 0], cad: [0, -0.42, -0.10], cr: [-0.12, 0, 0], mi: [0.26, -0.30, 0.14], md: [-0.26, -0.32, 0.12], ti: [0.17, 0.085, 0.14], td: [-0.15, 0.075, -0.22], rd: [0.9, -0.2] })]] },
};
// Curva suave por las claves: pasa por cada una sin pararse si el gesto sigue, y sin pasarse de largo.
const tang = new WeakMap();
function tangentes(C) {
  let T = tang.get(C); if (T) return T; T = C.map(() => new Float32Array(TAM)); tang.set(C, T);
  for (let i = 1; i < C.length - 1; i++) { const h0 = C[i][0] - C[i - 1][0], h1 = C[i + 1][0] - C[i][0]; for (let k = 0; k < TAM; k++) { const d0 = (C[i][1][k] - C[i - 1][1][k]) / h0, d1 = (C[i + 1][1][k] - C[i][1][k]) / h1; if (d0 * d1 > 0) { const a = 2 * h1 + h0, b = h1 + 2 * h0; T[i][k] = (a + b) / (a / d0 + b / d1); } } } return T;
}
const canal = (C, T, t, k) => { let i = 0; while (i < C.length - 2 && t > C[i + 1][0]) i++; const a = C[i], b = C[Math.min(C.length - 1, i + 1)], h = Math.max(1e-3, b[0] - a[0]), u = limita((t - a[0]) / h), u2 = u * u, u3 = u2 * u; return a[1][k] * (2 * u3 - 3 * u2 + 1) + T[i][k] * h * (u3 - 2 * u2 + u) + b[1][k] * (3 * u2 - 2 * u3) + T[Math.min(C.length - 1, i + 1)][k] * h * (u3 - u2); };
export function muestra(sal, claves, t) { const T = tangentes(claves); for (let k = 0; k < TAM; k++) sal[k] = canal(claves, T, t, k); return sal; }

// Muelle de cada grupo: [pulsación en calma, en acción, amortiguación, adelanto en acción].
// La cadera arranca antes que el pecho, el pecho antes que el brazo y la muñeca llega la última.
const GRUPO = { cad: [8, 20, 0.95, 0.115], cr: [7.5, 20, 0.85, 0.120], er: [7.5, 21, 0.80, 0.095], pr: [8, 23, 0.74, 0.075], kr: [8.5, 17, 0.78, 0.060], hr: [9, 17, 0.76, 0.060], mi: [10, 30, 0.74, 0.050], wi: [9, 27, 0.70, 0.030], pi: [7, 18, 0.90, 0.050], md: [10, 32, 0.74, 0.045], wd: [9, 28, 0.70, 0.022], pd: [7, 18, 0.90, 0.050], ho: [9, 20, 0.80, 0.060], ti: [14, 14, 1, 0], ri: [14, 14, 1, 0], td: [14, 14, 1, 0], rd: [14, 14, 1, 0], rot: [16, 16, 1, 0] };
const MUE = Array(TAM); { const L = Object.entries(OFS).sort((a, b) => a[1] - b[1]); L.forEach(([k, o], i) => { const f = i + 1 < L.length ? L[i + 1][1] : TAM; for (let c = o; c < f; c++) MUE[c] = GRUPO[k]; }); }
const LP = (LARGO.muslo + LARGO.pierna) * 0.985, ALTO = REPOSO[13].y, CAD = REPOSO[0], MUS = REPOSO[11];
const PUNTA = 0.150, TALON = 0.045; // de qué punto del pie pivota al despegar y al apoyar
const GESTO = { silencio: ['indice', 'puno'], tira: ['puno', 'puno'], cabrestante: ['puno', 'puno'], sentadoArma: ['cerrada', 'puno'], vitorea: ['abierta', 'puno'] };
const _p = new Float32Array(TAM), CLAVE = {}; for (const n in POSTURAS) CLAVE[n] = POSTURAS[n];

class Pie { constructor(s) { this.s = s; this.l = s ? -1 : 1; this.x = 0; this.y = 0; this.z = 0; this.g = 0; this.vuela = false; this.u = 0; this.dur = 0.3; this.sube = 0.05; this.x0 = this.y0 = this.z0 = this.g0 = 0; this.lx = 0; this.ly = 0; this.lz = 0; this.lg = 0; this.c = 0; this.fijo = null; } }

export class Animador {
  constructor(per) {
    this.per = per; this.pose = pose(); this.s = pose({}, POSTURAS.libre); this.v = new Float32Array(TAM); this.objetivo = POSTURAS.libre; this.nomPos = 'libre'; this.fase = Math.random(); this.vx = 0; this.vz = 0; this.accion = null; this.t = 0; this.reloj = Math.random() * 90; this.sem = Math.random() * 100;
    this.mirada = 0; this.miradaV = 0; this.foco = null; this.agacha = 0; this.pies = [new Pie(0), new Pie(1)]; this.puesto = false; this.anda = 0; this.andando = false; this.esfuerzo = 0; this.lado = Math.random() < 0.5 ? 1 : -1; this.tLado = 2 + Math.random() * 5; this.pesoL = this.lado;
    this.tPar = 1 + Math.random() * 3; this.par = 0; this.sac = [0, 0]; this.tSac = 0; this.ojo = [0, 0]; this.tHabla = 0; this.grito = 0; this.caida = null; this.kSent = 0; this.mano = [null, null];
  }
  postura(n) { this.objetivo = typeof n === 'string' ? POSTURAS[n] : n; if (typeof n === 'string') this.nomPos = n; }
  haz(n, vel = 1) { this.accion = ACCIONES[n]; this.nombre = n; this.t = 0; this.vel = vel; for (const p of this.pies) p.fijo = null; this.iPie = 0; if (this.accion.golpe || n === 'herido') this.esfuerzo = Math.min(1, this.esfuerzo + 0.22); }
  para() { this.accion = null; this.nombre = null; for (const p of this.pies) p.fijo = null; }
  get enCurso() { return this.accion ? this.nombre : null; }
  // Encaja un golpe que empuja hacia (x, z) en el espacio del personaje.
  impulso(x, z, f = 1) { const v = this.v; v[OFS.pr] += z * 5.2 * f; v[OFS.pr + 2] -= x * 5.0 * f; v[OFS.er] += z * 3.0 * f; v[OFS.er + 2] -= x * 3.0 * f; v[OFS.er + 1] += (Math.random() - 0.5) * 5 * f; v[OFS.hr] -= z * 7 * f; v[OFS.hr + 2] += x * 6 * f; v[OFS.cad] += x * 0.9 * f; v[OFS.cad + 2] += z * 0.9 * f; v[OFS.cad + 1] -= 0.5 * f; for (const m of ['mi', 'md']) { v[OFS[m]] -= x * 1.6 * f; v[OFS[m] + 1] += 0.7 * f; v[OFS[m] + 2] -= z * 1.8 * f; } this.par = 1.6; this.grito = Math.max(this.grito, 0.25); }
  habla(t) { this.tHabla = t; }
  grita(t = 0.4) { this.grito = t; }
  get giroCabeza() { const P = this.pose; return P[OFS.cr + 1] + P[OFS.er + 1] + P[OFS.pr + 1] + P[OFS.kr + 1] + P[OFS.hr + 1]; }

  // vx, vz: velocidad en el espacio del personaje
  paso(dt, vx = 0, vz = 0, viento = 0) {
    if (this.caida) { this.caida.paso(dt); this.gestos(dt); return; }
    dt = Math.min(dt, 0.1); this.reloj += dt; const t = this.reloj, O = OFS, obj = this.objetivo, sentado = obj[O.cad + 1] < -0.3, s = this.s, V = this.v;
    this.vx = acerca(this.vx, vx, 11, dt); this.vz = acerca(this.vz, vz, 11, dt); const v = Math.hypot(this.vx, this.vz), A = this.accion, corre = suave(2.3, 4.2, v);
    this.kSent = acerca(this.kSent, sentado ? 1 : 0, 6, dt); this.esfuerzo = limita(this.esfuerzo + dt * (v > 2.6 ? 0.16 : -0.07)); const calma = 1 - this.anda;
    // --- 1. adónde quiere ir el cuerpo
    const P = _p; P.set(obj); const alerta = !!obj[O.cr + 1] || A;
    if (A) { this.t += dt * this.vel; const C = A.claves, T = tangentes(C), w = A.piernas ? 1 : limita((A.dur - this.t) / 0.24); if (w > 0) for (let k = 0; k < TAM; k++) { if (k >= O.ti && k < O.rot && !A.piernas) continue; const q = canal(C, T, Math.min(this.t + MUE[k][3], A.dur), k); P[k] += (q - P[k]) * w; } if (A.pies) while (this.iPie < A.pies.length && this.t >= A.pies[this.iPie][0]) { const [, i, x, z] = A.pies[this.iPie++], p = this.pies[i]; p.fijo = [x, z]; this.levanta(p, 0.17 / this.vel + 0.02); } if (this.t >= A.dur && !A.piernas) this.para(); }
    if (!sentado && this.agacha > 0) { P[O.cad + 1] -= 0.34 * this.agacha; P[O.cr] += 0.32 * this.agacha; P[O.hr] -= 0.34 * this.agacha; }
    if (!alerta && !sentado) { // de pie: el peso descansa en una pierna y cambia cada pocos segundos
      this.tLado -= dt; if (this.tLado < 0) { this.lado *= -1; this.tLado = 4 + Math.random() * 7; } this.pesoL = acerca(this.pesoL, this.lado, 2.2, dt); const l = this.pesoL * calma; P[O.cad] += 0.034 * l; P[O.cad + 1] -= 0.010 * calma; P[O.cr + 2] += 0.055 * l; P[O.cr + 1] += 0.06 * l; P[O.er + 2] -= 0.070 * l; P[O.pr + 2] -= 0.022 * l; P[O.kr + 2] += 0.030 * l; P[O.hr + 2] += 0.022 * l;
    } else if (alerta && !A) { const b = Math.sin(t * 2.1 + this.sem); P[O.cad + 1] += 0.012 * b * calma; P[O.cad] += 0.022 * Math.sin(t * 1.27 + this.sem) * calma; P[O.md + 1] += 0.012 * Math.sin(t * 2.1 + this.sem - 0.7); P[O.mi + 1] += 0.010 * Math.sin(t * 2.1 + this.sem - 0.9); }
    if (A && this.nombre === 'aturdido') { const b = this.t * 3.4, w = suave(0.3, 0.7, this.t) * suave(1.7, 1.3, this.t); P[O.er + 2] += 0.10 * Math.sin(b) * w; P[O.cad] += 0.05 * Math.sin(b - 0.4) * w; P[O.pr] += 0.08 * Math.sin(b * 1.7) * w; P[O.hr] += 0.14 * Math.sin(b * 1.7 - 0.8) * w; P[O.hr + 2] += 0.16 * Math.sin(b - 0.9) * w; P[O.md + 1] += 0.03 * Math.sin(b * 1.7 - 1) * w; }
    // nadie está quieto del todo
    const az = (k, f, a) => { P[k] += (ruido1(t * f + this.sem + k * 7.3) - 0.5) * a; }; az(O.pr + 1, 0.31, 0.07); az(O.er, 0.23, 0.04); az(O.hr, 0.42, 0.07); az(O.hr + 1, 0.37, 0.11); az(O.hr + 2, 0.29, 0.06); az(O.mi, 0.33, 0.026); az(O.mi + 2, 0.27, 0.034); az(O.md, 0.35, 0.024); az(O.md + 2, 0.25, 0.030); az(O.ho, 0.4, 0.03); az(O.ho + 1, 0.4, 0.03);
    this.mira(P, dt); if (this.nomPos === 'silencio') { const a = (P[OFS.kr + 1] + P[OFS.hr + 1]) * 0.7, c = Math.cos(a), q = Math.sin(a); for (const o of [OFS.mi, OFS.wi]) { const x = P[o], z = P[o + 2]; P[o] = x * c + z * q; P[o + 2] = z * c - x * q; } } // el índice sigue a los labios
    // --- 2. los muelles ponen la inercia
    const k0 = A ? 1 : 0; this.kAc = acerca(this.kAc ?? 0, k0, k0 ? 40 : 7, dt); const n = Math.max(1, Math.ceil(dt * 110)), h = dt / n;
    for (let k = 0; k < TAM; k++) { const [w0, w1, z] = MUE[k], w = w0 + (w1 - w0) * this.kAc, a = w * w, b = 2 * z * w, o = P[k]; let x = s[k], y = V[k]; for (let i = 0; i < n; i++) { y += ((o - x) * a - y * b) * h; x += y * h; } s[k] = x; V[k] = y; }
    const Q = this.pose; Q.set(s);
    // --- 3. respiración
    const fr = mezcla(1.45, 3.7, this.esfuerzo), am = mezcla(1, 2.6, this.esfuerzo); this.aire = (this.aire || this.sem) + dt * fr; const r = Math.sin(this.aire), r2 = Math.sin(this.aire - 0.6); Q[O.pr] -= r * 0.013 * am; Q[O.er] += r * 0.005 * am; Q[O.kr] += r * 0.008 * am; Q[O.ho] += r2 * 0.020 * am; Q[O.ho + 1] += r2 * 0.020 * am; Q[O.mi + 1] += r2 * 0.0045 * am; Q[O.md + 1] += r2 * 0.0045 * am;
    // --- 4. andar
    this.camina(Q, dt, v, corre, sentado, A);
    this.rostro(dt, r); this.gestos(dt);
    this.per.esq.aplica(Q, dt, viento);
    if (this.puedeCaer) { const q = this.ant || (this.ant = [new Float32Array(NPUNTOS * 3), new Float32Array(NPUNTOS * 3), 0.016, 0]); [q[0], q[1]] = [q[1], q[0]]; puntos(this.per, q[1]); q[2] = Math.max(dt, 0.004); q[3]++; } // para que la caída herede la velocidad
  }

  // ------------------------------------------------------------ mirada: primero los ojos, luego la cabeza y al final el pecho
  mira(P, dt) {
    const O = OFS, F = this.foco; let gy, gx;
    if (F && !(this.accion && this.accion.piernas)) { const r = this.per.raiz, e = this.per.esq.p[4], g = r.rotation.y, k = r.scale.x || 1, dx = (F.x - r.position.x) / k, dz = (F.z - r.position.z) / k, c = Math.cos(g), s = Math.sin(g), lx = dx * c - dz * s - e.x, lz = dx * s + dz * c - e.z, dy = (F.y - r.position.y) / k - e.y - 0.05, d = Math.hypot(lx, lz); const cu = P[O.cr + 1] + P[O.er + 1] + P[O.pr + 1], ci = P[O.cr] + P[O.er] + P[O.pr]; gy = limita(difAng(cu, Math.atan2(lx, lz)), -1.25, 1.25); gx = limita(-Math.atan2(dy, Math.max(0.4, d)) - ci, -0.75, 0.7); P[O.kr + 1] = gy * 0.38; P[O.hr + 1] = gy * 0.56; P[O.kr] = gx * 0.35; P[O.hr] = gx * 0.58; }
    else { const m = this.mirada; gx = this.miradaV + P[O.hr] + P[O.kr]; gy = m + P[O.hr + 1] + P[O.kr + 1]; P[O.pr + 1] += m * 0.13; P[O.kr + 1] += m * 0.33; P[O.hr + 1] += m * 0.50; P[O.kr] += this.miradaV * 0.35; P[O.hr] += this.miradaV * 0.6; }
    this.tSac -= dt; if (this.tSac < 0) { const a = F ? 0.05 : 0.22; this.sac = [(Math.random() - 0.5) * 2 * a, (Math.random() - 0.5) * a]; this.tSac = 0.35 + Math.random() * (F ? 1.1 : 2.4); if (Math.random() < 0.25) this.tPar = Math.min(this.tPar, 0.02); }
    const s = this.s, oy = limita(gy - s[O.kr + 1] - s[O.hr + 1] + this.sac[0], -0.55, 0.55), ox = limita(gx - s[O.kr] - s[O.hr] + this.sac[1], -0.32, 0.38), w = 1 - Math.exp(-26 * dt); this.ojo[0] += (oy - this.ojo[0]) * w; this.ojo[1] += (ox - this.ojo[1]) * w;
  }
  rostro(dt, r) {
    const C = this.per.esq.cara; C.ox = this.ojo[0]; C.oy = this.ojo[1]; this.tPar -= dt; if (this.tPar < 0) { this.par = 1.9; this.tPar = 1.6 + Math.random() * 3.8; } this.par = Math.max(0, this.par - dt * 11); const duerme = this.nomPos === 'duerme'; C.par = duerme ? 1 : Math.min(1, this.par > 1 ? 1.9 - this.par + 0.1 : this.par) + 0.05;
    this.tHabla -= dt; this.grito -= dt; const q = this.reloj; const b = this.grito > 0 ? Math.min(1, this.grito * 6) * 0.9 : this.tHabla > 0 ? Math.max(0, ruido1(q * 9.5) * 0.9 - 0.18) * (0.6 + 0.6 * ruido1(q * 3.1)) : duerme ? 0.30 + 0.1 * r : this.esfuerzo * (0.25 + 0.12 * r); C.boca = acerca(C.boca, b, 24, dt);
  }
  gestos(dt) { const E = this.per.esq, k = 1 - Math.exp(-13 * dt), G = GESTO[this.nomPos]; for (let m = 0; m < 2; m++) { let g = 'suelta'; if (this.per.armas) for (const a of this.per.armas) if (a.userData.mano === m && a.visible && !a.userData.suelta) g = 'puno'; if (this.accion) { const n = this.nombre; if (n === 'dispara' && m) g = this.t > 0.25 && this.t < 1.46 ? 'cuerda' : 'abierta'; else if (n === 'agarrado') g = this.t < 0.6 ? 'cerrada' : 'suelta'; else if (n === 'cuerno' && !m) g = 'cerrada'; else if (n === 'mazazo') g = 'puno'; } else if (G && !this.caida) g = G[m]; E.gesto(m, g, k); } }

  // ------------------------------------------------------------ pies
  levanta(p, dur) { if (!p.vuela) { p.x0 = p.x; p.y0 = p.y; p.z0 = p.z; p.g0 = p.g; p.c0 = p.c; } else { p.x0 = p.x; p.y0 = p.y; p.z0 = p.z; p.g0 = p.g; p.c0 = p.c; } p.vuela = true; p.u = 0; p.dur = dur; }
  camina(Q, dt, v, corre, sentado, A) {
    const O = OFS, r = this.per.raiz, e = r.scale.x || 1, g = r.rotation.y, c = Math.cos(g), sn = Math.sin(g), X = r.position, pies = this.pies, obj = this.objetivo, cy = sentado ? 0 : obj[O.cr + 1];
    const aM = (x, z) => [X.x + e * (x * c + z * sn), X.z + e * (-x * sn + z * c)], manda = A && A.pies && !(v > 2.2 && !A.golpe);
    const quiere = (p) => { const o = p.s ? O.td : O.ti; let x = obj[o], z = obj[o + 2]; if (p.fijo) { x = p.fijo[0]; z = p.fijo[1]; } else if (cy) { z += p.s ? cy * 0.75 : -cy * 0.45; x += p.l * 0.03; } else x += p.l * 0.008 * Math.sin(this.sem + p.s); return [x, z, (p.s ? -0.20 : 0.16) + (p.s ? -1 : 0) * Math.abs(cy) * 1.1 + cy * 0.15]; };
    const salto = Math.hypot(X.x - (this.px ?? 1e9), X.z - (this.pz ?? 1e9)) > 1.4; this.px = X.x; this.pz = X.z;
    if (!this.puesto || salto) { for (const p of pies) { const [x, z, a] = quiere(p); [p.x, p.z] = aM(x, z); p.y = X.y; p.g = g + a; p.vuela = false; p.c = 0; } this.puesto = true; }
    // ¿anda? arranca con el pie que se queda atrás
    const ux = this.vx / (v || 1), uz = this.vz / (v || 1), corto = Math.max(v, 0.35), zanc = mezcla(1.40, 2.55, corre) * mezcla(0.58, 1, suave(0.3, 1.7, v)) * mezcla(1, 0.40, ux * ux) * (uz < -0.3 ? 0.8 : 1), ap = mezcla(0.62, 0.38, corre), S = zanc * ap * 0.5, T = zanc / corto;
    if (!this.andando && v > 0.24 && !manda && !sentado) { this.andando = true; const at = pies.map((p) => { const dx = (p.x - X.x) / e, dz = (p.z - X.z) / e; return (dx * c - dz * sn) * ux + (dx * sn + dz * c) * uz; }), s = pies[0].vuela ? 0 : pies[1].vuela ? 1 : at[0] < at[1] ? 0 : 1; this.fase = (ap + 0.01 + (s ? 0.5 : 0)) % 1; } else if (this.andando && (v < 0.14 || manda || sentado)) { this.andando = false; for (const p of pies) if (p.vuela) p.dur = Math.max(0.2, T * (1 - ap)); }
    this.anda = acerca(this.anda, this.andando ? limita(v / 0.8) : 0, this.andando ? 9 : 7, dt); const m = this.anda;
    if (this.andando) {
      this.fase = (this.fase + dt * v / zanc) % 1;
      for (const p of pies) {
        const q = (this.fase + p.s * 0.5) % 1, at = uz < -0.3 ? -0.45 : 1; const lat = p.l * mezcla(mezcla(0.088, 0.060, corre), 0.185, ux * ux); p.fijo = null;
        if (q < ap) { const u = q / ap; if (p.vuela) { p.vuela = false; p.y = X.y; } const d = suave(0.52, 1, u); p.c = (u < 0.16 ? -mezcla(0.34, 0.05, corre) * (1 - u / 0.16) : 0) * at + mezcla(0.80, 1.0, corre) * d * d * (at > 0 ? 1 : 0.35); }
        else { const u = (q - ap) / (1 - ap); if (!p.vuela) this.levanta(p, 1); p.u = u; const tr = (1 - u) * (1 - ap) * T, ad = S * mezcla(0.86, 0.80, corre) / corto; let [tx, tz] = aM(lat, 0); const wx = (this.vx * c + this.vz * sn) * e, wz = (-this.vx * sn + this.vz * c) * e; tx += wx * (tr + ad); tz += wz * (tr + ad); const k = mezcla(u, u * u * (3 - 2 * u), 0.75); p.x = mezcla(p.x0, tx, k); p.z = mezcla(p.z0, tz, k); p.y = mezcla(p.y0, X.y, suave(0.1, 0.8, u)); p.g = p.g0 + difAng(p.g0, g + p.l * mezcla(0.13, 0.05, corre)) * k; const w = Math.sin(Math.PI * Math.pow(u, 0.82)); p.h = (mezcla(0.055, 0.20, corre) * w + mezcla(0.018, 0.05, corre) * Math.sin(Math.PI * u) ** 2) * limita(v / 0.7, 0.5, 1); p.c = mezcla(p.c0, -mezcla(0.34, 0.05, corre) * at, suave(0.10, 0.85, u)) + corre * 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.25)) * (at > 0 ? 1 : 0); }
      }
    } else if (!sentado) {
      let libre = !pies[0].vuela && !pies[1].vuela;
      for (const p of pies) if (p.vuela) { p.u = Math.min(1, p.u + dt / p.dur); const [x, z, a] = quiere(p), [tx, tz] = aM(x, z), u = p.u, k = u * u * (3 - 2 * u); p.x = mezcla(p.x0, tx, k); p.z = mezcla(p.z0, tz, k); p.y = mezcla(p.y0, X.y, k); p.g = p.g0 + difAng(p.g0, g + a) * k; p.h = p.sube * Math.sin(Math.PI * u); p.c = mezcla(p.c0, 0, suave(0, 0.8, u)) + 0.30 * Math.sin(Math.PI * Math.min(1, u * 1.5)) * (p.sube > 0.04 ? 1 : 0.5); if (u >= 1) { p.vuela = false; p.c = 0; p.h = 0; p.y = X.y; } }
      if (libre) { let peor = null, md = 0; for (const p of pies) { const [x, z, a] = quiere(p), [tx, tz] = aM(x, z), d = Math.hypot(tx - p.x, tz - p.z) / e, da = Math.abs(difAng(p.g, g + a)), q = Math.max(d / (A ? 0.26 : 0.10), da / 0.45); if (q > md) { md = q; peor = p; p.d = d; } p.c = acerca(p.c, 0, 14, dt); p.y = acerca(p.y, X.y, 10, dt); } this.tQuieto = (this.tQuieto || 0) + dt; if (peor && (md > 1 || (md > 0.45 && this.tQuieto > 1.3))) { this.tQuieto = 0; peor.sube = 0.030 + 0.09 * Math.min(0.5, peor.d); this.levanta(peor, limita(0.40 - 0.07 * md, 0.20, 0.36)); } }
    }
    // del mundo al personaje, con el pie girando sobre la punta o el talón
    const kS = this.kSent; let baja = 9;
    for (const p of pies) {
      let dx = (p.x - X.x) / e, dz = (p.z - X.z) / e, lx = dx * c - dz * sn, lz = dx * sn + dz * c, ly = limita((p.y - X.y) / e, -0.42, 0.42), lg = difAng(g, p.g); const o = p.s ? O.td : O.ti, w = p.s ? O.rd : O.ri, L = p.c, sc = Math.sin(Math.abs(L)), cc = Math.cos(L), av = L > 0 ? PUNTA * (1 - cc) + ALTO * sc : -TALON * (1 - cc) - ALTO * sc; const y = ALTO * cc + (L > 0 ? PUNTA * 0.92 : TALON) * sc + (p.vuela ? p.h || 0 : 0) + ly; lx += Math.sin(lg) * av; lz += Math.cos(lg) * av;
      const al = 0.78; const dd = Math.hypot(lx - p.l * 0.1, lz); if (dd > al) { lx = p.l * 0.1 + (lx - p.l * 0.1) * al / dd; lz *= al / dd; } // si se queda muy atrás, arrastra
      Q[o] = mezcla(lx, Q[o], kS); Q[o + 1] = mezcla(y, Q[o + 1], kS); Q[o + 2] = mezcla(lz, Q[o + 2], kS); Q[w] = mezcla(L, Q[w], kS); Q[w + 1] = mezcla(lg, Q[w + 1], kS);
      const hx = lx - (p.l * MUS.x + Q[O.cad]), hz = lz - (MUS.z + Q[O.cad + 2]), q = y + Math.sqrt(Math.max(0.05, LP * LP - hx * hx - hz * hz)) - MUS.y; const quita = p.vuela ? 0.05 : 0; baja = Math.min(baja, q + quita);
    }
    // --- vaivén del cuerpo
    if (m > 0.004) {
      const a = this.fase * TAU, C1 = Math.cos(a), S1 = Math.sin(a), d = uz >= -0.2 ? 1 : -0.6, lado = Math.abs(ux), k = m * (1 - 0.5 * lado), ma = TAU * ap * 0.5, C2 = Math.cos(2 * (a - ma));
      const py = 0.10 * C1 * k * d, ry = 0.23 * mezcla(1, 1.15, corre) * Math.cos(a - 0.22) * k * d, rz = 0.050 * S1 * k; Q[O.cr + 1] -= py; Q[O.cr + 2] += rz; Q[O.cad] += mezcla(0.024, 0.012, corre) * S1 * m; Q[O.cad + 1] += (-0.016 - 0.030 * corre + mezcla(0.010, -0.034, corre) * C2) * m; Q[O.cad + 2] += 0.012 * Math.sin(2 * a) * m;
      Q[O.pr + 1] += ry * 0.65; Q[O.er + 1] += ry * 0.35; Q[O.er + 2] -= rz * 1.25; Q[O.pr + 2] -= rz * 0.35 * Math.cos(0.3); Q[O.cr] += (0.035 + 0.15 * corre) * uz * m; Q[O.er] += (0.015 * Math.cos(2 * a + 0.9) + 0.05 * corre) * m; Q[O.cr + 2] -= 0.05 * ux * m;
      Q[O.kr + 1] -= (ry - py) * 0.42; Q[O.hr + 1] -= (ry - py) * 0.50; Q[O.hr + 2] += rz * 0.45; Q[O.kr] -= 0.05 * corre * m; Q[O.hr] -= (0.012 * Math.cos(2 * a + 0.9) + 0.13 * corre) * m;
      const n = this.nomPos, li = n === 'libre' ? 1 : n === 'espada' ? 0.85 : 0, ld = li || (n === 'arco' ? 0.8 : 0.16), lz = li || (n === 'lanza' ? 0.55 : n === 'arco' ? 0.35 : 0.14), am = mezcla(0.17, 0.26, corre) * m * d * (A ? 0.25 : 1), b = Math.cos(a - 0.30); // brazos: péndulo con retraso; al ir delante, el codo se dobla
      const br = (M, l, f, w) => { const z = b * f * am * w; Q[M + 2] += z + 0.03 * corre * w; Q[M + 1] += (z > 0 ? z * 0.42 : -z * 0.10) + 0.19 * corre * w * m; Q[M] -= l * (z > 0 ? z * 0.24 : 0); }; br(O.mi, 1, -1, lz); br(O.md, -1, 1, ld); Q[O.ho] += 0.05 * corre * m; Q[O.ho + 1] += 0.05 * corre * m;
      if (corre > 0) { Q[O.pi + 1] -= 0.1 * corre; Q[O.pd + 1] -= 0.1 * corre; }
    }
    // la cadera nunca pide más pierna de la que hay
    const lim = (baja - 0.004) * (1 - kS) + 9 * kS, cad = Q[O.cad + 1], x = cad - lim, bl = 0.012; Q[O.cad + 1] = x > bl ? lim : x > -bl ? cad - (x + bl) * (x + bl) / (4 * bl) : cad; void CAD;
  }
}
