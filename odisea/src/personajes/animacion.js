// Animación por capas sobre movimiento humano real: ciclos de andar y correr mezclados por velocidad y dirección
// con los pies clavados donde pisan, reposos, y gestos de combate con el impacto en su instante exacto. Los cambios
// de una fuente a otra se disuelven con inercia, y encima va lo que da vida: respirar, mirar, parpadear, encajar golpes.
import { Quaternion } from '../../vendor/three.min.js';
import { pose, OFS, TAM, LARGO, REPOSO } from './esqueleto.js';
import { GENTE } from './gente.js';
import { puntos, NPUNTOS } from './caida.js';
import { CLIP, lee, refleja, tabla, tiempo, alReves } from './clips.js';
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
  // A los remos: se estiran a buscar el agua y se echan atrás con el remo en el pecho
  remaA: pose({ cad: [0, -0.42, -0.10], cr: [0.10, 0, 0], er: [0.30, 0, 0], pr: [0.24, 0, 0], kr: [-0.10, 0, 0], hr: [-0.20, 0, 0], ti: [0.15, 0.085, 0.46], td: [-0.15, 0.085, 0.46], mi: [0.12, -0.16, 0.50], md: [-0.12, -0.16, 0.50], wi: [-1, 0, 0.1], wd: [1, 0, 0.1], pi: [0, -1, 0.2], pd: [0, -1, 0.2] }),
  remaB: pose({ cad: [0, -0.42, -0.14], cr: [-0.26, 0, 0], er: [-0.06, 0, 0], pr: [-0.04, 0, 0], kr: [0.10, 0, 0], hr: [0.10, 0, 0], ti: [0.15, 0.085, 0.50], td: [-0.15, 0.085, 0.50], mi: [0.12, -0.14, 0.25], md: [-0.12, -0.14, 0.25], wi: [-1, 0, 0.1], wd: [1, 0, 0.1], pi: [0, -1, 0.2], pd: [0, -1, 0.2] }),
  sentadoArma: pose({ cad: [0, -0.42, -0.10], cr: [-0.10, 0, 0], er: [0.16, 0, 0], pr: [0.14, 0, 0], ti: [0.17, 0.085, 0.36], td: [-0.15, 0.085, 0.40], md: [-0.10, -0.06, 0.36], wd: [0.12, -1, 0.10], pd: [-0.9, -0.4, 0], mi: [0.06, -0.12, 0.38], wi: [0, 1, 0], pi: [0.9, -0.4, 0] }),
  silencio: pose({ cad: [0, -0.42, -0.10], cr: [-0.06, 0, 0], er: [0.12, 0, 0], pr: [0.10, 0, 0], ti: [0.16, 0.085, 0.38], td: [-0.16, 0.085, 0.34], mi: [0.050, 0.243, 0.212], wi: [0.1, 0.2, -1], pi: [0.5, -1, 0.3], md: [-0.10, -0.06, 0.36], wd: [0.12, -1, 0.10], pd: [-0.9, -0.4, 0] }),
  tira: pose({ cad: [0, -0.16, 0.06], cr: [0.34, 0, 0], er: [0.16, 0, 0], pr: [0.10, 0, 0], hr: [-0.42, 0, 0], md: [-0.10, 0.02, 0.18], wd: [0.05, 0.25, -1], pd: [-0.9, -0.6, -0.2], mi: [0.02, -0.12, 0.26], wi: [0.05, 0.25, -1], pi: [0.9, -0.6, -0.2] }),
  vitorea: pose({ md: [-0.30, 0.55, 0.12], wd: [0.1, 0.3, 1], pd: [-1, 0, 0.1], mi: [0.28, 0.50, 0.14], wi: [0, 0.3, 1], pi: [1, 0, 0.1], hr: [-0.18, 0, 0], pr: [-0.10, 0, 0] }),
  duerme: pose({ cad: [0, -0.80, -0.02], cr: [-0.42, 0, 0.05], er: [0.22, 0, 0.06], pr: [0.20, 0, 0.06], kr: [0.32, 0, 0.12], hr: [0.34, 0.2, 0.2], ti: [0.17, 0.06, 0.70], td: [-0.10, 0.06, 0.78], ri: [-0.6, 0.4], rd: [-0.6, -0.4], mi: [0.24, -0.46, 0.16], md: [-0.12, -0.36, 0.28], wd: [0.4, 0.2, 1], pi: [0.6, 0, -1], pd: [-0.8, 0, -0.6] }),
  muro: pose({ md: [-0.27, -0.06, 0.10], wd: [0.42, 0.42, 1], pd: [-0.8, -0.2, -0.8], mi: [0.02, 0.17, 0.40], wi: [0.06, 1, -0.10], pi: [1, -0.55, 0.1], cr: [0.10, -0.30, 0], er: [0.14, -0.08, 0], pr: [0.10, -0.08, 0], kr: [0.10, 0, 0], hr: [0.06, 0.40, 0], cad: [0, -0.17, 0], ho: [0.05, 0.02] }),
  muroEspada: pose({ md: [-0.25, -0.10, 0.22], wd: [0.10, 0.55, 0.85], pd: [-0.8, -0.5, -0.5], mi: [0.02, 0.17, 0.40], wi: [0.06, 1, -0.10], pi: [1, -0.55, 0.1], cr: [0.10, -0.30, 0], er: [0.14, -0.08, 0], pr: [0.10, -0.08, 0], kr: [0.10, 0, 0], hr: [0.06, 0.40, 0], cad: [0, -0.17, 0], ho: [0.05, 0.02] }),
  atado: pose({ cad: [0, -0.05, -0.02], cr: [0.10, 0, 0], er: [0.16, 0, 0], pr: [0.14, 0, 0], kr: [0.10, 0, 0], hr: [0.24, 0, 0.05], mi: [0.030, -0.30, 0.27], wi: [-0.35, 0.50, 0.8], pi: [0.9, -0.4, -0.3], md: [-0.030, -0.30, 0.27], wd: [0.35, 0.50, 0.8], pd: [-0.9, -0.4, -0.3] }),
  atadoSentado: pose({ cad: [0, -0.42, -0.10], cr: [-0.04, 0, 0], er: [0.26, 0, 0], pr: [0.20, 0, 0], kr: [0.10, 0, 0], hr: [0.30, 0, 0.06], ti: [0.16, 0.085, 0.38], td: [-0.16, 0.085, 0.34], mi: [0.030, -0.34, 0.33], wi: [-0.35, 0.50, 0.8], pi: [0.9, -0.3, -0.3], md: [-0.030, -0.34, 0.33], wd: [0.35, 0.50, 0.8], pd: [-0.9, -0.3, -0.3] }),
  huele: pose({ kr: [0.06, 0, 0], hr: [0.20, 0, 0.06], md: [-0.075, 0.075, 0.235], wd: [0.30, 0.90, 0.25], pd: [-0.9, -0.7, 0], mi: [0.10, -0.12, 0.27], wi: [-0.5, 0.75, 0.3], pi: [0.9, -0.5, -0.1] }),
  ofrece: pose({ er: [0.04, 0, 0], pr: [0.05, 0, 0], hr: [0.05, 0, 0.05], md: [-0.07, -0.02, 0.44], wd: [0.10, 0.85, 0.30], pd: [-0.8, -0.8, 0], mi: [0.09, -0.05, 0.41], wi: [-0.45, 0.80, 0.3], pi: [0.8, -0.8, 0] }),
  bajoCarnero: pose({ cad: [0, -0.10, 0.02], cr: [0.10, 0, 0], er: [0.04, 0, 0], pr: [-0.02, 0, 0], kr: [0.06, 0, 0], hr: [-0.06, 0.35, 0.06], ti: [0.25, 0.30, 0.34], ri: [0.5, 0.5], td: [-0.25, 0.26, 0.36], rd: [0.5, -0.5], mi: [0.27, 0.06, 0.34], wi: [-0.5, 0.75, 0.2], pi: [1, -0.4, -0.1], md: [-0.27, 0.10, 0.33], wd: [0.5, 0.75, 0.2], pd: [-1, -0.4, -0.1] }),
  vencido: pose({ cad: [0, -0.41, 0.02], cr: [0.10, 0, 0], er: [0.20, 0, 0.03], pr: [0.18, 0, 0.03], kr: [0.10, 0, 0], hr: [0.16, 0, 0], ti: [0.15, 0.085, 0.36], td: [-0.13, 0.10, -0.38], rd: [0.95, -0.12], md: [-0.20, -0.16, 0.34], wd: [0.05, -1, 0.12], pd: [-0.9, -0.3, -0.2], mi: [0.15, -0.26, 0.32], wi: [0.1, 0.2, 1], pi: [0.8, -0.2, -0.4] }),
  riendas: pose({ cad: [0, -0.08, -0.02], cr: [0.06, 0, 0], er: [0.05, 0, 0], md: [-0.10, -0.12, 0.40], wd: [0.15, 0.1, 1], pd: [-0.8, -0.6, 0], mi: [0.10, -0.12, 0.40], wi: [-0.15, 0.1, 1], pi: [0.8, -0.6, 0] }),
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
// Gestos reales de cada acción. t: [instante del juego, instante del clip]; el segundo punto con marca es el impacto.
// av: cuánto del avance del cuerpo se usa; giro: cuánto del giro del torso; arma: hacia dónde apunta [instante, peso, giro, altura]
// y alarga: cuánto estira el brazo con ese peso; suma: solo la variación, sobre la postura que lleve; hasta: cuándo empieza a volver a la guardia.
const GESTOS = {
  lanzada: [{ n: 'estocada', t: [[0, 0], [0.45, 0.27], [0.64, 0.50], [0.80, 0.60], [1.30, 1.10]], av: 0.62, hasta: 0.92, arma: [[0.15, 0, -0.10, 0.02], [0.42, 1, -0.08, 0.05], [0.58, 1, 0.02, 0.02], [0.66, 1, 0.10, 0], [0.84, 1, 0.10, 0], [1.04, 0, 0, 0]], alarga: [[0.42, -0.10], [0.54, -0.06], [0.66, 0.24], [0.80, 0.20], [1.02, 0]] }],
  tajo: [{ n: 'tajo', t: [[0, 0], [0.46, 0.45], [0.60, 0.545], [0.76, 0.68], [1.20, 1.25]], av: 0.7, giro: 0.60, hasta: 0.84 }, { n: 'tajo2', t: [[0, 0.02], [0.45, 0.30], [0.60, 0.42], [0.76, 0.54], [1.20, 0.80]], av: 1, hasta: 0.80 }],
  reves: [{ n: 'tajo2', t: [[0, 0.50], [0.32, 0.95], [0.46, 1.07], [0.62, 1.19], [1.05, 1.60]], av: 1, hasta: 0.66 }, { n: 'tajo3', t: [[0, 0.36], [0.30, 0.52], [0.46, 0.74], [0.64, 0.95], [1.05, 1.20]], av: 1, hasta: 0.64 }],
  barrido: [{ n: 'horiz', t: [[0, 0], [0.60, 0.40], [0.80, 0.58], [1.02, 0.72], [1.55, 1.45]], av: 0.9, hasta: 1.12, arma: [[0.12, 0, -0.9, 0.2], [0.42, 1, -1.80, 0.16], [0.66, 1, -1.62, 0.08], [0.80, 1, -0.35, -0.02], [0.92, 1, 0.70, -0.02], [1.10, 1, 1.20, 0.04], [1.45, 0, 0.3, 0.1]] }],
  mazazo: [{ n: 'golpazo', t: [[0, 0], [0.84, 0.53], [1.02, 0.715], [1.18, 0.85], [1.75, 1.70]], av: 0.8, hasta: 1.36, dos: true }],
  arroja: [{ n: 'arroja', t: [[0, 0.14], [0.60, 0.50], [0.80, 0.635], [1.0, 0.76], [1.5, 1.25]], av: 0.7, hasta: 1.0 }],
  herido: [{ n: 'pecho', t: [[0, 0], [0.5, 0.36]], suma: 1.35, hasta: 0.3 }, { n: 'cabeza', t: [[0, 0], [0.5, 0.48]], suma: 1.2, hasta: 0.3 }],
  aturdido: [{ n: 'roto', t: [[0, 0.03], [0.8, 0.98]], av: 1, hasta: 1.25, luego: { n: 'mareo', t: [[0.4, 0.2], [1.7, 1.75]], de: 0.42, a: 0.85 } }],
};
for (const n in GESTOS) { ACCIONES[n].gestos = GESTOS[n]; for (const g of GESTOS[n]) { const C = CLIP[g.n], z = [C.pies[0][1], C.pies[1][1]], av = g.av ?? 1; g.C = C; if (g.luego) g.luego.C = CLIP[g.luego.n]; if (!g.suma) g.pies = C.pasos.filter((p) => p[0] >= g.t[0][1] - 0.02 && p[0] < g.t[g.t.length - 1][1]).map(([t, i, x, zz, d]) => { const a = alReves(g.t, t), b = alReves(g.t, t + d); return [Math.max(0.02, a), i, x, z[i] + (zz - z[i]) * av, Math.max(0.13, b - a)]; }); } }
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
const GRUPO = { cad: [8, 20, 0.95, 0.115], cr: [7.5, 20, 0.85, 0.120], er: [7.5, 21, 0.80, 0.095], pr: [8, 23, 0.74, 0.075], kr: [8.5, 17, 0.78, 0.060], hr: [9, 17, 0.76, 0.060], mi: [10, 30, 0.74, 0.050], wi: [9, 27, 0.70, 0.030], pi: [7, 18, 0.90, 0.050], md: [10, 32, 0.74, 0.045], wd: [9, 28, 0.70, 0.022], pd: [7, 18, 0.90, 0.050], ho: [9, 20, 0.80, 0.060], ti: [14, 14, 1, 0], ri: [14, 14, 1, 0], td: [14, 14, 1, 0], rd: [14, 14, 1, 0], rot: [16, 16, 1, 0], qi: [12, 18, 1, 0], qd: [12, 18, 1, 0] };
const MUE = Array(TAM); { const L = Object.entries(OFS).sort((a, b) => a[1] - b[1]); L.forEach(([k, o], i) => { const f = i + 1 < L.length ? L[i + 1][1] : TAM; for (let c = o; c < f; c++) MUE[c] = GRUPO[k]; }); }
const LP = (LARGO.muslo + LARGO.pierna) * 0.985, LP2 = ((LARGO.muslo + LARGO.pierna) * 0.9935) ** 2, ALTO = REPOSO[13].y, CAD = REPOSO[0], MUS = REPOSO[11];
const PUNTA = 0.150, TALON = 0.045; // de qué punto del pie pivota al despegar y al apoyar
const GESTO = { silencio: ['indice', 'puno'], tira: ['puno', 'puno'], cabrestante: ['puno', 'puno'], sentadoArma: ['cerrada', 'puno'], vitorea: ['abierta', 'puno'] };
const _p = new Float32Array(TAM), _c = new Float32Array(TAM), _d = new Float32Array(TAM), _l = new Float32Array(TAM), _m = new Float32Array(TAM), _x = new Float32Array(TAM);
// Cuánto pone cada brazo del ciclo real: [izq. entero, izq. variación, der. entero, der. variación]
const BRAZOS = { libre: [1, 0, 1, 0], espada: [1, 0, 0.35, 0.8], tea: [0, 0.35, 0.3, 0.8], lanza: [0, 0.62, 0, 0.42], arco: [0, 0.45, 0.6, 0.8] }, BRAZO0 = [0, 0.42, 0, 0.42], BRAZOS_E = [[0, 0.3, 0, 0.3], [1, 0, 0, 0.3], [0, 0.3, 1, 0], [1, 0, 1, 0]];
const { andar: ANDAR, corre: CORRE, atras: ATRAS, lado: LADO, calma: CALMA, calma2: CALMA2, tenso: TENSO, bote: BOTE, vitorea: VITOREA } = CLIP; CORRE.ap = 0.33;
const _v = REPOSO[0].clone(), _q = new Quaternion(), curva = (C, t, k) => { let i = 0; while (i < C.length - 2 && t > C[i + 1][0]) i++; const a = C[i], b = C[i + 1]; return mezcla(a[k], b[k], suave(a[0], b[0], t)); };
// Ademanes de quien espera: la mano libre sube a la frente, a la barba, a la nuca, a la cadera o al cinto; o se sueltan los hombros
const ADEMANES = {
  visera: { dura: 3.4, mano: [0.035, 0.385, 0.205], pulgar: [0.05, 0.12, -1], codo: [1, -0.10, 0.35], mas: { hr: [0.02, 0.10, 0], pr: [-0.03, 0, 0] }, abre: 'abierta', mueve: 0.004 },
  barba: { dura: 3.6, mano: [0.045, 0.200, 0.170], pulgar: [0.75, 0.55, -0.30], codo: [0.55, -1, 0.10], mas: { hr: [0.10, -0.06, 0.05] }, mueve: 0.018 },
  nuca: { dura: 2.6, mano: [0.090, 0.270, -0.035], pulgar: [0.10, -1, 0.10], codo: [1, 0.55, -0.05], mas: { hr: [0.16, 0.10, -0.10], ho: [0.05, 0] }, mueve: 0.014 },
  jarra: { dura: 8.5, mano: [0.232, -0.232, 0.025], pulgar: [-0.35, 0.25, -1], codo: [1, -0.05, -0.45], mas: { ho: [0.03, 0] }, mueve: 0.002, foco: true },
  cinto: { dura: 7.5, mano: [0.150, -0.262, 0.165], pulgar: [-0.55, 0.65, -0.25], codo: [1, -0.25, -0.35], mas: {}, mueve: 0.002, foco: true },
  hombros: { dura: 1.7, mas: { ho: [0.17, 0.17], pr: [-0.09, 0, 0], hr: [-0.10, 0, 0.20], kr: [0, 0, 0.08] } },
  suelo: { dura: 2.8, mas: { hr: [0.34, 0.12, 0.03], kr: [0.12, 0, 0], pr: [0.05, 0, 0] } },
}, ESPERA = { libre: 1, lanza: 1, espada: 1, arco: 1, tea: 1 };
// Papeles de escena: quien sale en una cinemática está, escucha y habla con el cuerpo de una persona real (tomas largas de captura),
// y la postura solo manda en la mano que lleva algo. DEPIE: cuánto de cada brazo [izq, der] es de la captura en cada postura
const PAPEL = {
  hombre: { esta: ['tEspera', 'tBus', 'tFuerte', 'tQuieta'], habla: ['tCharla', 'tCharla2'], brio: [0.9, 0.55] },
  dama: { esta: ['tDama'], habla: ['tCharla'], brio: [0.75] },
  sereno: { esta: ['tQuieta'], habla: ['tCharla'], brio: [0.7] },
  gigante: { esta: ['tQuieta', 'tFuerte'], habla: ['tCharla', 'tCharla2'], brio: [0.9, 0.6], ritmo: 0.72 },
}, DEPIE = { libre: [1, 1], espada: [1, 1], lanza: [1, 0], arco: [0, 1], tea: [0, 1], dama: [1, 0], damaCopa: [0, 0], brinda: [0, 0], ofrece: [0, 0], tiende: [0, 0], cicAnda: [1, 1], cicCaza: [1, 1] }, HOJA = [0.06, -0.74, 0.66];
for (const k in PAPEL) for (const q of ['esta', 'habla']) PAPEL[k][q] = PAPEL[k][q].map((n) => CLIP[n]);
Object.assign(POSTURAS, {
  // Con la vara: la mano a la altura de la cadera y la caña apoyada en el hombro. Con la copa: las dos manos al talle, los codos pegados
  dama: pose({ md: [-0.215, -0.300, 0.190], wd: [-0.10, 0.97, -0.10], pd: [-0.45, -0.25, -1], mi: [0.20, -0.42, 0.12] }),
  brinda: pose({ er: [0.05, 0, 0], pr: [0.06, 0, 0], hr: [0.03, 0, 0.03], md: [-0.030, -0.110, 0.400], wd: [0.02, 1, 0.02], pd: [-0.65, -0.75, -0.30], mi: [0.032, -0.085, 0.410], wi: [-0.10, 0.98, 0.10], pi: [0.65, -0.75, -0.30] }),
  damaCopa: pose({ er: [0.02, 0, 0], pr: [0.02, 0, 0], md: [-0.030, -0.185, 0.290], wd: [0.02, 1, 0.04], pd: [-0.70, -0.65, -0.45], mi: [0.032, -0.160, 0.300], wi: [-0.10, 0.98, 0.12], pi: [0.70, -0.65, -0.45] }),
});
// Lo que decae al cambiar de una fuente a otra: caderas despacio, brazos más vivos
const FRENO = Float32Array.from(MUE, (m) => 7.5 + m[1] * 0.30);

class Pie { constructor(s) { this.s = s; this.l = s ? -1 : 1; this.x = 0; this.y = 0; this.z = 0; this.g = 0; this.vuela = false; this.u = 0; this.dur = 0.3; this.sube = 0.05; this.x0 = this.y0 = this.z0 = this.g0 = 0; this.lx = 0; this.ly = 0; this.lz = 0; this.lg = 0; this.c = 0; this.fijo = null; } }

export class Animador {
  constructor(per) {
    this.per = per; this.pose = pose(); this.s = pose({}, POSTURAS.libre); this.v = new Float32Array(TAM); this.objetivo = POSTURAS.libre; this.nomPos = 'libre'; this.fase = Math.random(); this.vx = 0; this.vz = 0; this.accion = null; this.t = 0; this.reloj = Math.random() * 90; this.sem = Math.random() * 100;
    this.mirada = 0; this.miradaV = 0; this.foco = null; this.agacha = 0; this.pies = [new Pie(0), new Pie(1)]; this.puesto = false; this.anda = 0; this.andando = false; this.esfuerzo = 0; this.lado = Math.random() < 0.5 ? 1 : -1; this.tLado = 2 + Math.random() * 5; this.pesoL = this.lado;
    this.tPar = 1 + Math.random() * 3; this.par = 0; this.sac = [0, 0]; this.tSac = 0; this.ojo = [0, 0]; this.tHabla = 0; this.grito = 0; this.caida = null; this.kSent = 0; this.mano = [null, null];
    this.gesto = null; this.corte = false; this.off = new Float32Array(TAM); this.offV = new Float32Array(TAM); this.x = pose({}, POSTURAS.libre); this.xV = new Float32Array(TAM); this.imp = new Float32Array(TAM); this.impV = new Float32Array(TAM); this.hayImp = false; this.B = [...BRAZO0]; this.rCorre = 0; this.gira = 0; this.ax = 0; this.az = 0; this.kAl = 0; this.kTen = 0;
    const r = () => Math.random() * 2 - 1; this.aire0 = { zanc: 1 + 0.05 * r(), brazo: 1 + 0.22 * r(), torso: 1 + 0.20 * r(), pie: 0.06 * r(), echa: 0.025 * r(), ritmo: 1 + 0.16 * r(), espejo: Math.random() < 0.5, fase: 0.02 * r() }; // cada uno anda a su manera
  }
  postura(n) { this.objetivo = typeof n === 'string' ? POSTURAS[n] : n; if (typeof n === 'string') this.nomPos = n; }
  haz(n, vel = 1) {
    this.accion = ACCIONES[n]; this.nombre = n; this.t = 0; this.vel = vel; for (const p of this.pies) p.fijo = null; this.iPie = 0; if (this.accion.golpe || n === 'herido') this.esfuerzo = Math.min(1, this.esfuerzo + 0.22);
    const G = this.accion.gestos; this.corte ||= !!(G || this.gesto); this.gesto = G ? G[Math.floor(Math.random() * G.length)] : null; this.conEscudo = !!this.per.armas?.some((a) => a.userData.mano === 0 && a.visible && (a.userData.nombre === 'escudo' || a.userData.nombre === 'pelta'));
  }
  para() { this.accion = null; this.nombre = null; if (this.gesto) { this.gesto = null; this.corte = true; } for (const p of this.pies) p.fijo = null; }
  get enCurso() { return this.accion ? this.nombre : null; }
  // Encaja un golpe que empuja hacia (x, z) en el espacio del personaje.
  impulso(x, z, f = 1) { const v = this.impV; this.hayImp = true; v[OFS.pr] += z * 5.2 * f; v[OFS.pr + 2] -= x * 5.0 * f; v[OFS.er] += z * 3.0 * f; v[OFS.er + 2] -= x * 3.0 * f; v[OFS.er + 1] += (Math.random() - 0.5) * 5 * f; v[OFS.hr] -= z * 7 * f; v[OFS.hr + 2] += x * 6 * f; v[OFS.cad] += x * 0.9 * f; v[OFS.cad + 2] += z * 0.9 * f; v[OFS.cad + 1] -= 0.5 * f; for (const m of ['mi', 'md']) { v[OFS[m]] -= x * 1.6 * f; v[OFS[m] + 1] += 0.7 * f; v[OFS[m] + 2] -= z * 1.8 * f; } this.par = 1.6; this.grito = Math.max(this.grito, 0.25); }
  // Papel de escena: qué persona real presta el cuerpo. n: 'hombre', 'dama', 'sereno' o nada
  actua(n) { const q = PAPEL[n]; if (!q) { this.papel = null; return; } const i = Math.floor(Math.random() * q.esta.length), j = Math.floor(Math.random() * q.habla.length); this.papel = { esta: q.esta[i], habla: q.habla[j], brio: q.brio[j], ritmo: (q.ritmo || 1) * (0.92 + 0.14 * Math.random()), espejo: Math.random() < 0.5 && n !== 'dama', t: Math.random() * 40, tH: 0, kH: 0, k: 0 }; }
  encarna(P, dt, calma, A) {
    const O = OFS, R = this.papel, D = DEPIE[this.nomPos]; R.t += dt * R.ritmo; R.k = acerca(R.k, D && !A ? 1 : 0, 4, dt); const w = R.k * calma; if (w < 0.01 || !D) return w; const C = R.esta; lee(_c, C, R.t * C.fps, true); _l.set(_c);
    if (this.tHabla > 0.35) { if (R.kH < 0.02) R.tH = Math.random() * R.habla.dur; R.sube = acerca(R.sube || 0, 1, 3, dt); } else R.sube = acerca(R.sube || 0, 0, 3, dt); R.kH = acerca(R.kH, R.sube, 3.2, dt); if (R.kH > 0.01) { R.tH += dt * R.ritmo; const H = R.habla, h = R.kH * R.brio; lee(_d, H, R.tH * H.fps, true); for (let k = 0; k < O.ti; k++) _c[k] += (_d[k] - _c[k]) * h; }
    if (R.espejo) { refleja(_c, _c); refleja(_l, _l); } const me = C.me, z = R.espejo ? -1 : 1;
    for (const [X, l] of [[_c, -0.10], [_l, -0.40]]) for (const m of [O.mi, O.md]) if (X[m + 1] > l) X[m + 1] = l + (X[m + 1] - l) * 0.3; // ni manotazos por encima del hombro ni espadas delante de la cara
    for (const k of [O.cad, O.cr, O.er, O.pr]) for (let c = 0; c < 3; c++) P[k + c] += (_c[k + c] - P[k + c]) * w; const kc = w * (this.foco ? 0.25 : 0.75); for (const k of [O.kr, O.hr]) for (let c = 0; c < 3; c++) P[k + c] += (_c[k + c] - me[k + c] * (c ? z : 1)) * kc;
    for (let i = 0; i < 2; i++) { let a = D[i], hoja = false; if (this.per.armas) for (const q of this.per.armas) if (q.userData.mano === i && q.visible && !q.userData.suelta) { const n = q.userData.nombre; if (n === 'espada' || n === 'venablo') hoja = true; else if (this.nomPos !== 'arco') a = 0; } const m = i ? O.md : O.mi, u = i ? O.wd : O.wi, p = i ? O.pd : O.pi, l = i ? -1 : 1;
      const Z = hoja ? _l : _c; if (a) for (let c = 0; c < 3; c++) { P[m + c] += (Z[m + c] - P[m + c]) * w; P[p + c] += (Z[p + c] - P[p + c]) * w; P[u + c] += ((hoja ? HOJA[c] * (c ? 1 : -l) : Z[u + c]) - P[u + c]) * w; } // con un arma en la mano no se acciona
      else { const f = D[0] + D[1] ? m : O.md, b = R.espejo ? (f === O.md ? O.mi : O.md) : f; for (let c = 0; c < 3; c++) P[m + c] += limita(_c[f + c] - me[b + c] * (c ? 1 : z), -0.10, 0.10) * 0.22 * w; } } // si las dos sostienen lo mismo, van juntas
    return w;
  }
  // Dónde pisa quien está en escena: como la persona de la captura
  planta(i) { const R = this.papel; if (!R || R.k < 0.5 || !DEPIE[this.nomPos]) return null; const q = R.esta.pies[R.espejo ? 1 - i : i], z = R.espejo ? -1 : 1; return [q[0] * z, q[1], limita(q[2] * z, -0.5, 0.5)]; }
  habla(t, boca = null) { this.tHabla = t; this.boca = boca; this.durB = t; } // boca: apertura grabada con la voz, 20 por segundo
  grita(t = 0.4) { this.grito = t; }
  get giroCabeza() { const P = this.pose; return P[OFS.cr + 1] + P[OFS.er + 1] + P[OFS.pr + 1] + P[OFS.kr + 1] + P[OFS.hr + 1]; }

  // vx, vz: velocidad en el espacio del personaje
  paso(dt, vx = 0, vz = 0, viento = 0) {
    if (this.caida) { this.caida.paso(dt); this.gestos(dt); return; }
    dt = Math.min(dt, 0.1); this.reloj += dt; const t = this.reloj, O = OFS, obj = this.objetivo, sentado = obj[O.cad + 1] < -0.3, s = this.s, V = this.v;
    const vx0 = this.vx, vz0 = this.vz; this.vx = acerca(this.vx, vx, 11, dt); this.vz = acerca(this.vz, vz, 11, dt); const v = Math.hypot(this.vx, this.vz), A = this.accion, corre = suave(1.9, 2.9, v); if (dt > 0) { this.ax = acerca(this.ax, limita((this.vx - vx0) / dt, -9, 9), 7, dt); this.az = acerca(this.az, limita((this.vz - vz0) / dt, -9, 9), 7, dt); }
    this.kSent = acerca(this.kSent, sentado ? 1 : 0, 6, dt); this.esfuerzo = limita(this.esfuerzo + dt * (v > 2.6 ? 0.16 : -0.07)); const calma = 1 - this.anda;
    // --- 1. adónde quiere ir el cuerpo
    const P = _p; P.set(obj); const alerta = (!!obj[O.cr + 1] && !(this.papel && DEPIE[this.nomPos])) || A; let G = this.gesto;
    if (this.nomPos === 'vitorea' && !A) { lee(_c, VITOREA, (t * this.aire0.ritmo + this.sem) * VITOREA.fps, true); for (let k = 0; k < O.ti; k++) if (k < O.kr || k >= O.mi) P[k] = _c[k]; P[O.hr] = -0.15; }
    if (A) {
      this.t += dt * this.vel; const L = G ? G.pies : A.pies;
      if (!G) { const C = A.claves, T = tangentes(C), w = A.piernas ? 1 : limita((A.dur - this.t) / 0.24); if (w > 0) for (let k = 0; k < TAM; k++) { if (k >= O.ti && k < O.rot && !A.piernas) continue; const q = canal(C, T, Math.min(this.t + MUE[k][3], A.dur), k); P[k] += (q - P[k]) * w; } }
      if (L) while (this.iPie < L.length && this.t >= L[this.iPie][0]) { const [, i, x, z, d] = L[this.iPie++], p = this.pies[i]; p.fijo = [x, z]; this.levanta(p, d ? d / this.vel : 0.17 / this.vel + 0.02); }
      if (this.t >= A.dur && !A.piernas) { this.para(); G = null; }
    }
    if (!sentado && this.agacha > 0) { P[O.cad + 1] -= 0.34 * this.agacha; P[O.cr] += 0.32 * this.agacha; P[O.hr] -= 0.34 * this.agacha; }
    const kP = this.papel ? this.encarna(P, dt, calma, A) : 0;
    if (!alerta && !sentado && kP < 0.5) { this.tLado -= dt; if (this.tLado < 0) { this.lado *= -1; this.tLado = 4 + Math.random() * 7; } this.pesoL = acerca(this.pesoL, this.lado, 1.8, dt); const l = this.pesoL * calma * (GENTE.on ? 1.15 : 0.7); P[O.cad] += 0.034 * l; P[O.cad + 1] -= 0.010 * calma; P[O.cr + 2] += 0.055 * l; P[O.cr + 1] += 0.06 * l; P[O.er + 2] -= 0.070 * l; P[O.pr + 2] -= 0.022 * l; P[O.kr + 2] += 0.030 * l; P[O.hr + 2] += 0.022 * l; } // el peso descansa en una pierna
    this.ademanes(P, dt, alerta || sentado || calma < 0.9 || kP > 0.3);
    // el gesto real, ya colocado en su instante
    if (G) this.lee(G, this.t, s, _c); const g1 = G ? 1 - suave(G.hasta, (A?.dur ?? 1) - 0.02, this.t) : 0;
    // nadie está quieto del todo
    const az = (k, f, a) => { P[k] += (ruido1(t * f + this.sem + k * 7.3) - 0.5) * a; }; az(O.mi, 0.33, 0.026); az(O.mi + 2, 0.27, 0.034); az(O.md, 0.35, 0.024); az(O.md + 2, 0.25, 0.030); az(O.ho, 0.4, 0.03); az(O.ho + 1, 0.4, 0.03); if (sentado) { az(O.pr + 1, 0.31, 0.07); az(O.er, 0.23, 0.04); az(O.hr, 0.42, 0.07); az(O.hr + 1, 0.37, 0.11); az(O.hr + 2, 0.29, 0.06); }
    if (g1 > 0 && !G.suma) { _m.set(P); for (const k of [O.cr, O.er, O.pr]) for (let c = 0; c < 3; c++) P[k + c] += (_c[k + c] - P[k + c]) * g1; this.mira(P, dt); for (const k of [O.cr, O.er, O.pr]) for (let c = 0; c < 3; c++) P[k + c] = _m[k + c]; } else this.mira(P, dt); // la mirada cuenta con cómo está de verdad el torso
    if (this.nomPos === 'silencio') { const a = (P[OFS.kr + 1] + P[OFS.hr + 1]) * 0.7, c = Math.cos(a), q = Math.sin(a); for (const o of [OFS.mi, OFS.wi]) { const x = P[o], z = P[o + 2]; P[o] = x * c + z * q; P[o + 2] = z * c - x * q; } } // el índice sigue a los labios
    // --- 2. los muelles ponen la inercia de posturas y gestos sencillos
    const k0 = A && !G ? 1 : 0; this.kAc = acerca(this.kAc ?? 0, k0, k0 ? 40 : 7, dt); const n = Math.max(1, Math.ceil(dt * 110)), h = dt / n;
    for (let k = 0; k < TAM; k++) { const [w0, w1, z] = MUE[k], w = w0 + (w1 - w0) * this.kAc, a = w * w, b = 2 * z * w, o = P[k]; let x = s[k], y = V[k]; for (let i = 0; i < n; i++) { y += ((o - x) * a - y * b) * h; x += y * h; } s[k] = x; V[k] = y; }
    // --- 3. el gesto real manda mientras dura; al entrar o salir, lo que sobra se disuelve sin tirones
    const X = _x; X.set(s); if (g1 > 0) { if (G.suma) for (let k = 0; k < O.ti; k++) X[k] += _c[k] * g1; else for (let k = 0; k < O.ti; k++) { const w = k >= O.kr && k < O.mi ? (this.foco ? 0 : 0.5) : 1; X[k] += (_c[k] - X[k]) * g1 * w; } }
    const off = this.off, oV = this.offV; if (this.corte) { this.corte = false; const e = Math.max(dt, 0.004); for (let k = 0; k < O.ti; k++) { off[k] = this.x[k] - X[k]; oV[k] = limita(this.xV[k] * 0.8, -9, 9); } this.hayOff = 1.2; void e; }
    if (this.hayOff > 0) { this.hayOff -= dt; for (let k = 0; k < O.ti; k++) { const w = FRENO[k], y = oV[k] + w * off[k], e = Math.exp(-w * dt); off[k] = (off[k] + y * dt) * e; oV[k] = (oV[k] - w * y * dt) * e; X[k] += off[k]; } }
    if (dt > 0) for (let k = 0; k < O.ti; k++) { this.xV[k] = (X[k] - this.x[k]) / dt; this.x[k] = X[k]; }
    const Q = this.pose; Q.set(X);
    if (this.hayImp) { const I = this.imp, W = this.impV; let r = 0; for (let k = 0; k < O.ti; k++) { const w = MUE[k][0] * 1.15, a = w * w, b = 1.35 * w; let x = I[k], y = W[k]; for (let i = 0; i < n; i++) { y += (-x * a - y * b) * h; x += y * h; } I[k] = x; W[k] = y; Q[k] += x; r += Math.abs(x) + Math.abs(y) * 0.1; } if (r < 0.004) { this.hayImp = false; I.fill(0); W.fill(0); } }
    // --- 4. respirar, cambiar el peso, no parar quieto: reposos de gente de verdad
    const fr = mezcla(1.45, 3.7, this.esfuerzo), am = mezcla(1, 2.6, this.esfuerzo); this.aire = (this.aire || this.sem) + dt * fr; const r = Math.sin(this.aire), r2 = Math.sin(this.aire - 0.6); Q[O.pr] -= r * 0.013 * am; Q[O.er] += r * 0.005 * am; Q[O.kr] += r * 0.008 * am; Q[O.ho] += r2 * 0.020 * am; Q[O.ho + 1] += r2 * 0.020 * am; Q[O.mi + 1] += r2 * 0.0045 * am; Q[O.md + 1] += r2 * 0.0045 * am;
    if (!sentado && calma > 0.02) {
      const a0 = this.aire0, q = t * a0.ritmo + this.sem, kA = this.kAl = acerca(this.kAl, alerta ? 1 : 0, 4, dt), kg = calma * (1 - g1) * (1 - kP), cab = this.foco ? 0.12 : 0.45;
      if (kA < 0.98) { const z = suave(0.35, 0.65, ruido1(t * 0.07 + this.sem)); lee(_c, CALMA, q * CALMA.fps, true); lee(_d, CALMA2, (q * 0.9 + 3) * CALMA2.fps, true); for (let k = 0; k < O.ti; k++) _c[k] += (_d[k] - _c[k]) * z; if (a0.espejo) refleja(_c, _c); const w = kg * (1 - kA) * 0.8; for (let k = 0; k < O.ti; k++) if (k < O.wi || (k >= O.md && k < O.wd)) Q[k] += _c[k] * w * (k >= O.kr && k < O.mi ? cab : 1); }
      if (kA > 0.02) { lee(_c, TENSO, q * TENSO.fps, true); lee(_d, BOTE, q * 0.92 * BOTE.fps, true); if (a0.espejo) refleja(_c, _c); const w = kg * kA; for (let k = 0; k < O.ti; k++) if (k < O.wi || (k >= O.md && k < O.wd)) Q[k] += (_c[k] * 0.42 + _d[k] * 0.62) * w * (k >= O.kr && k < O.mi ? cab : k >= O.mi ? 0.7 : 1); }
    }
    // --- 5. andar
    this.camina(Q, dt, v, corre, sentado, A);
    this.rostro(dt, r); this.gestos(dt);
    if (GENTE.on) { const E = this.per.esq; const q = this.adem?.D.mano ? this.adem.s : -1; for (let m = 0; m < 2; m++) E.libre[m] = m !== q && !this.ocupada(m); E.pasea = this.anda; }
    this.per.esq.aplica(Q, dt, viento);
    if (this.puedeCaer) { const q = this.ant || (this.ant = [new Float32Array(NPUNTOS * 3), new Float32Array(NPUNTOS * 3), 0.016, 0]); [q[0], q[1]] = [q[1], q[0]]; puntos(this.per, q[1]); q[2] = Math.max(dt, 0.004); q[3]++; } // para que la caída herede la velocidad
  }
  ademan(n, zurda = true) { const D = ADEMANES[n]; if (D) this.adem = { D, t: 0, s: zurda ? 0 : 1, dur: D.dura * (0.85 + 0.4 * Math.random()), w: 0 }; }
  ocupada(s) { return !!this.per.armas?.some((a) => a.userData.mano === s && a.visible && !a.userData.suelta); }
  ademanes(P, dt, no) {
    const O = OFS; let a = this.adem; this.tAdem = (this.tAdem ?? 2 + Math.random() * 12) - dt; if (no || !ESPERA[this.nomPos]) this.tAdem = Math.max(this.tAdem, 3 + Math.random() * 3); else if (!a && this.tAdem < 0 && this.quieto !== true) {
      this.tAdem = 7 + Math.random() * 15; const iz = !this.ocupada(0), de = !this.ocupada(1), L = Object.keys(ADEMANES).filter((k) => (!ADEMANES[k].mano || iz || de) && (!this.foco || ADEMANES[k].foco)); if (L.length) { const n = L[Math.floor(Math.random() * L.length)]; this.ademan(n, iz && (!de || Math.random() < 0.6)); a = this.adem; }
    }
    if (!a) return; a.t += dt; const D = a.D, fin = no || a.t > a.dur; a.w = acerca(a.w, fin ? 0 : 1, no ? 9 : 3.4, dt); if (fin && a.w < 0.02) { this.adem = null; return; } const w = suave(0, 1, a.w), z = a.s ? -1 : 1;
    for (const k in D.mas) for (let c = 0; c < D.mas[k].length; c++) P[O[k] + c] += D.mas[k][c] * w * (c && k !== 'ho' ? z : 1);
    if (D.mano) { const [m, u, p] = a.s ? [O.md, O.wd, O.pd] : [O.mi, O.wi, O.pi], q = Math.sin(this.reloj * 7.5) * D.mueve, fu = GENTE.on && D === ADEMANES.jarra ? z * 0.030 : 0; for (let c = 0; c < 3; c++) { const f = c ? 1 : z; P[m + c] += (D.mano[c] * f + (c === 1 ? q : c ? 0 : fu) - P[m + c]) * w; P[u + c] += (D.pulgar[c] * f - P[u + c]) * w; P[p + c] += (D.codo[c] * f - P[p + c]) * w; } const r = Math.sin(Math.PI * Math.min(1, a.w)) * 0.10; P[m + 2] += r; P[m] += z * r * 0.5; } // la mano rodea el cuerpo, no lo atraviesa
  }
  // Lee un gesto en el instante t sobre la postura P (ya suavizada): con escudo, el brazo izquierdo sigue cubriendo.
  lee(G, t, P, sal) {
    const O = OFS, C = G.C, c = C.c, x = tiempo(G.t, t) * C.fps; lee(sal, C, x); if (G.suma) { for (let k = 0; k < O.ti; k++) sal[k] = (sal[k] - c[k]) * G.suma; return sal; }
    const L = G.luego; if (L && t > L.de) { const w = suave(L.de, L.a, t); lee(_d, L.C, tiempo(L.t, t) * L.C.fps); for (let k = 0; k < O.ti; k++) sal[k] += (_d[k] - sal[k]) * w; }
    if (G.giro) for (const k of [O.cr, O.er, O.pr]) sal[k + 1] = c[k + 1] + (sal[k + 1] - c[k + 1]) * G.giro;
    if (G.arma) { const w = curva(G.arma, t, 1); if (w > 0.001) { const a = curva(G.arma, t, 2), b = curva(G.arma, t, 3), al = G.alarga ? curva(G.alarga, t, 1) : 0, d = _v.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).applyQuaternion(_q.copy(this.per.esq.q[2]).conjugate()); let l = 0; for (let k = 0; k < 3; k++) { const x = d.getComponent(k), o = O.wd + k; l += (sal[o] = mezcla(sal[o], x, w)) ** 2; sal[O.md + k] += x * al; } l = 1 / Math.sqrt(l || 1); for (let k = 0; k < 3; k++) sal[O.wd + k] *= l; } }
    sal[O.cad + 2] = c[O.cad + 2] + (sal[O.cad + 2] - c[O.cad + 2]) * (G.av ?? 1); if (this.conEscudo && !G.dos) for (let k = O.mi; k < O.md; k++) sal[k] = P[k] + (sal[k] - c[k]) * (this.nombre === 'aturdido' ? 0.9 : 0.30); return sal;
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
    const C = this.per.esq.cara; C.ox = this.ojo[0]; C.oy = this.ojo[1]; this.tPar -= dt; if (this.tPar < 0) { this.par = 1.9; this.tPar = 1.6 + Math.random() * 3.8; } this.par = Math.max(0, this.par - dt * 11); const duerme = this.nomPos === 'duerme'; C.par = duerme ? 1 : Math.max(this.parpado || 0, Math.min(1, this.par > 1 ? 1.9 - this.par + 0.1 : this.par) + 0.05);
    this.tHabla -= dt; this.grito -= dt; const q = this.reloj; const b = this.grito > 0 && !(this.boca && this.tHabla > 0) ? Math.min(1, this.grito * 6) * 0.9 : this.tHabla > 0 && this.boca ? (this.boca.charCodeAt(Math.min(this.boca.length - 1, Math.floor((this.durB - this.tHabla) * 20 + 0.5))) - 48) * 0.092 : this.tHabla > 0 ? Math.max(0, ruido1(q * 9.5) * 0.9 - 0.18) * (0.6 + 0.6 * ruido1(q * 3.1)) : duerme ? 0.30 + 0.1 * r : this.esfuerzo * (0.25 + 0.12 * r); C.boca = acerca(C.boca, b, 24, dt);
  }
  gestos(dt) { const E = this.per.esq, k = 1 - Math.exp(-13 * dt), G = GESTO[this.nomPos]; for (let m = 0; m < 2; m++) { let g = 'suelta'; if (this.per.armas) for (const a of this.per.armas) if (a.userData.mano === m && a.visible && !a.userData.suelta) g = 'puno'; if (this.accion) { const n = this.nombre; if (n === 'dispara' && m) g = this.t > 0.25 && this.t < 1.46 ? 'cuerda' : 'abierta'; else if (n === 'agarrado') g = this.t < 0.6 ? 'cerrada' : 'suelta'; else if (n === 'cuerno' && !m) g = 'cerrada'; else if (n === 'mazazo') g = 'puno'; } else if (G && !this.caida) g = G[m]; else if (this.adem?.D.abre && this.adem.s === m && this.adem.w > 0.4) g = this.adem.D.abre; else if (GENTE.on && this.adem?.D === ADEMANES.jarra && this.adem.s === m && this.adem.w > 0.15) g = 'cerrada'; E.gesto(m, g, k); } }

  // Versión nueva: el mismo ciclo real, pero andado con peso. La cadera cae sobre la pierna que carga y gira con la que avanza,
  // el pecho va a la contra, la cabeza se queda firme y la rodilla cede al recibir el cuerpo.
  brio(Q, D, M, m, am, corre, fr, ap, k) {
    const O = OFS, d = (i) => D[i] - M[i], T = this.aire0.torso * k, w = m * fr, f = this.fase;
    const gc = mezcla(1.15, 0.45, corre) * am * T, gp = mezcla(1.10, 0.35, corre) * am * T; // cuánto más que en la captura
    const pasoI = Math.cos(TAU * f) * m * T * fr; // +1: pisa el izquierdo por delante; -1: el derecho
    const yaw = -0.080 * pasoI * mezcla(1, 0.25, corre), rol = d(O.cr + 2) * gc * 0.24, con = 0.140 * pasoI * mezcla(1, 1.15, corre);
    Q[O.cr + 1] += yaw; Q[O.cr + 2] += rol; Q[O.er + 1] += con * 0.42 - yaw * 0.5; Q[O.pr + 1] += con * 0.58 - yaw * 0.5; Q[O.er + 2] -= rol * 0.55; Q[O.pr + 2] += d(O.pr + 2) * gp * 0.4 - rol * 0.55; Q[O.kr + 1] -= con * 0.50; Q[O.hr + 1] -= con * 0.42; Q[O.kr + 2] += rol * 0.10; Q[O.hr + 2] -= d(O.pr + 2) * gp * 0.3;
    Q[O.cad] += d(O.cad) * am * mezcla(0.75, 0.3, corre) * T; Q[O.cad + 1] += d(O.cad + 1) * am * mezcla(0.55, 0.25, corre);
    let cede = 0; for (const p of this.pies) { const u = ((f + p.s * 0.5) % 1) / ap; if (u < 0.42) cede = Math.max(cede, Math.sin(Math.PI * u / 0.42)); } Q[O.cad + 1] -= (0.004 + 0.012 * cede) * m; // la rodilla recibe el peso
    Q[O.cr] += (0.030 + 0.030 * cede) * w * (1 - corre) * k + 0.055 * corre * m; Q[O.pr] += (0.012 - 0.030 * cede) * w; Q[O.hr] -= (0.030 + 0.012 * cede) * w + 0.040 * corre * m;
  }
  // Los brazos cuelgan del hombro: van largos, el codo se cierra al llegar delante, se abre atrás y la muñeca llega tarde
  braceo(Q, m, corre, fr) {
    const O = OFS, w = m * fr * this.aire0.brazo; for (const [o, i, ho] of [[O.mi, 0, O.ho], [O.md, 1, O.ho + 1]]) {
      const carga = this.ocupada(i) ? (this.nomPos === 'espada' ? 0.62 : 0.40) : 1, l = i ? -1 : 1, on = -Math.cos(TAU * (this.fase - 0.035)) * l, de = Math.max(0, on), at = Math.max(0, -on), g = w * carga * (this.B[i * 2] > 0.5 || carga < 1 ? 1 : 0.5);
      Q[o + 2] += (on * mezcla(0.140, 0.090, corre) - (carga === 1 ? 0.085 * (1 - corre) : 0)) * g; Q[o + 1] += (mezcla(0.066, 0.085, corre) * de * de + mezcla(0.022, 0.05, corre) * at) * g; Q[o] += -l * (0.050 * de - 0.012 * at) * g; Q[ho] += 0.045 * de * g; }
  }

  // ------------------------------------------------------------ pies
  levanta(p, dur) { p.x0 = p.x; p.y0 = p.y; p.z0 = p.z; p.g0 = p.g; p.c0 = p.c; p.h0 = p.h || 0; p.vuela = true; p.anda = false; p.u = 0; p.dur = dur; }
  camina(Q, dt, v, corre, sentado, A) {
    const O = OFS, r = this.per.raiz, e = r.scale.x || 1, g = r.rotation.y, c = Math.cos(g), sn = Math.sin(g), X = r.position, pies = this.pies, obj = this.objetivo, cy = sentado || this.papel && DEPIE[this.nomPos] ? 0 : obj[O.cr + 1], a0 = this.aire0;
    const aM = (x, z) => [X.x + e * (x * c + z * sn), X.z + e * (-x * sn + z * c)], pg = this.accion ? (this.gesto ? this.gesto.pies : A?.pies) : null, manda = A && pg && !(v > 2.2 && !A.golpe);
    const quiere = (p) => { const o = p.s ? O.td : O.ti; let x = obj[o], z = obj[o + 2]; if (!p.fijo && this.papel) { const q = this.planta(p.s); if (q) return q; } if (p.fijo) { x = p.fijo[0]; z = p.fijo[1]; } else if (cy) { z += p.s ? cy * 0.75 : -cy * 0.45; x += p.l * 0.03; } else x += p.l * 0.008 * Math.sin(this.sem + p.s); return [x, z, (p.s ? -0.20 : 0.16) + (p.s ? -1 : 0) * Math.abs(cy) * 1.1 + cy * 0.15]; };
    const salto = Math.hypot(X.x - (this.px ?? 1e9), X.z - (this.pz ?? 1e9)) > 1.4; this.px = X.x; this.pz = X.z;
    if (!this.puesto || salto) { for (const p of pies) { const [x, z, a] = quiere(p); [p.x, p.z] = aM(x, z); p.y = X.y; p.g = g + a; p.vuela = false; p.c = 0; p.r = 0; } this.puesto = true; this.g0 = g; }
    corre = this.rCorre = acerca(this.rCorre, this.andando || this.anda > 0.3 ? corre : 0, this.andando ? 6.5 : 12, dt); // las primeras zancadas son de andar
    const om = dt > 0 ? limita(difAng(this.g0 ?? g, g) / dt, -6, 6) : 0; this.g0 = g; this.om = acerca(this.om || 0, om, 8, dt);
    // reparto entre los ciclos reales: de frente (andar o correr), de espaldas y de lado
    const ux = this.vx / (v || 1), uz = this.vz / (v || 1), wl = ux * ux * (1 - 0.35 * corre), wf = (1 - wl) * suave(-0.35, 0.05, uz), wb = 1 - wl - wf, wr = (wf + wl) * corre, wa = wf * (1 - corre), wL = wl * (1 - corre), suma = (a, r2, b, l) => a * wa + r2 * wr + b * wb + l * wL, NU = GENTE.on ? 1 : 0, tab0 = (T, u, k) => suma(tabla(ANDAR[T], u, k), wr > 0.01 ? tabla(CORRE[T], u, k) : 0, wb > 0.01 ? tabla(ATRAS[T], u, k) : 0, wL > 0.01 ? (T === 'apoyo' ? 0.4 * tabla(ANDAR[T], u, k) : k ? 0.55 * tabla(ANDAR[T], u, k) : tabla(ANDAR[T], u, k)) : 0), tab = NU ? (T, u, k) => { const x = tab0(T, u, k); return T === 'apoyo' ? (k ? x : x * (x < 0 ? mezcla(1.10, 1, corre) : 1.2) + 0.40 * (1 - corre) * wf * suave(0.45, 1, u)) : k === 1 ? x * mezcla(1.14, 1.12, corre) + 0.016 * Math.sin(Math.PI * limita((u - 0.12) / 0.62)) * (1 - corre) : k === 2 ? x * (x > 0 ? mezcla(1.16, 1.06, corre) : 1.05) : x; } : tab0;
    const ap = suma(ANDAR.ap, CORRE.ap, ATRAS.ap, 0.62), corto = Math.max(v, 0.35), zanc = a0.zanc * suma(ANDAR.zanc * (0.50 + 0.50 * Math.min(1.5, v / ANDAR.vel)), CORRE.zanc * (0.52 + 0.48 * v / CORRE.vel), ATRAS.zanc * (0.6 + 0.4 * Math.min(2.2, v / ATRAS.vel)), 0.95 * (0.5 + 0.5 * Math.min(1.8, v / 1.3))) * (NU ? mezcla(0.98, 1.02, corre) : 1), S = zanc * ap * 0.5, T = zanc / corto;
    if (!this.andando && v > 0.24 && !manda && !sentado) { this.andando = true; const at = pies.map((p) => { const dx = (p.x - X.x) / e, dz = (p.z - X.z) / e; return (dx * c - dz * sn) * ux + (dx * sn + dz * c) * uz; }), s = pies[0].vuela ? 0 : pies[1].vuela ? 1 : at[0] < at[1] ? 0 : 1; this.fase = (ap + 0.01 + (s ? 0.5 : 0)) % 1; } else if (this.andando && (v < 0.14 || manda || sentado)) { this.andando = false; for (const p of pies) if (p.vuela && p.anda) { p.sube = 0.045; this.levanta(p, Math.max(0.16, Math.min(0.34, T * (1 - ap) * (1 - p.u * 0.6)))); } }
    this.anda = acerca(this.anda, this.andando ? limita(v / 0.8) : 0, this.andando ? 9 : 6, dt); const m = this.anda, lento = limita(v / 0.9, 0.35, 1);
    // al moverse en diagonal, la cadera y los pies miran un poco hacia donde va y el pecho sigue de frente
    this.gira = acerca(this.gira, this.andando ? ux * limita((uz + 0.45) / 0.5, -0.55, 1) * mezcla(0.50, 0.62, corre) : 0, 7, dt); const gi = this.gira;
    this.lx = acerca(this.lx || 0, this.vx, 9, dt); this.lz = acerca(this.lz || 0, this.vz, 9, dt);
    if (this.andando) {
      this.fase = (this.fase + dt * v / zanc) % 1;
      for (const p of pies) {
        const q = (this.fase + p.s * 0.5) % 1, lat = p.l * mezcla(mezcla(NU ? 0.064 : 0.082, NU ? 0.040 : 0.050, corre), 0.165, wl); p.fijo = null;
        if (q < ap) { const u = q / ap; if (p.vuela) { p.vuela = p.anda = false; p.y = X.y; p.r = p.c - tab('apoyo', u, 0) * lento; } p.h = (p.h || 0) * Math.exp(-20 * dt); p.r *= Math.exp(-11 * dt); p.c = tab('apoyo', u, 0) * lento + p.r; }
        else {
          const u = (q - ap) / (1 - ap); if (!p.vuela || !p.anda) { this.levanta(p, 1); p.anda = true; p.r = p.c - tab('vuelo', u, 2) * lento; p.h0 = p.h || 0; p.hh = tab('vuelo', u, 1); p.k0 = Math.min(0.9, limita(tab('vuelo', u, 0))); } p.u = u; const tr = (1 - u) * (1 - ap) * T, ad = S * mezcla(0.88, 0.62, corre) / corto; let [tx, tz] = aM(lat * Math.cos(gi) , -lat * Math.sin(gi)); const wx = (this.lx * c + this.lz * sn) * e, wz = (-this.lx * sn + this.lz * c) * e; tx += wx * (tr + ad); tz += wz * (tr + ad);
          const k = limita((tab('vuelo', u, 0) - p.k0) / (1 - p.k0)); p.x = mezcla(p.x0, tx, k); p.z = mezcla(p.z0, tz, k); p.y = mezcla(p.y0, X.y, suave(0.1, 0.8, u)); const gy = g + gi * 0.95 + p.l * (mezcla(0.11, 0.03, corre) + a0.pie); p.g = p.g0 + difAng(p.g0, gy) * suave(0, 0.85, u); p.h = tab('vuelo', u, 1) * mezcla(lento, 1, 0.3) * limita(k * 9 + (p.k0 ? 0 : u * 9)) * (1 - suave(0.90, 1, u)) + p.h0 * Math.pow(1 - k, 2) * (1 - suave(0.7, 1, u)); p.r *= Math.exp(-13 * dt); p.c = tab('vuelo', u, 2) * lento + p.r;
        }
      }
    } else if (!sentado) {
      let libre = !pies[0].vuela && !pies[1].vuela;
      for (const p of pies) if (p.vuela) { p.u = Math.min(1, p.u + dt / p.dur); const [x, z, a] = quiere(p), [tx, tz] = aM(x, z), u = p.u, k = mezcla(tabla(ANDAR.vuelo, u, 0), u * u * (3 - 2 * u), 0.5), gr = limita(p.sube / 0.075, 0.3, 1.1); p.x = mezcla(p.x0, tx, k); p.z = mezcla(p.z0, tz, k); p.y = mezcla(p.y0, X.y, k); p.g = p.g0 + difAng(p.g0, g + a) * k; p.h = p.sube * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.80)), 1.2) + p.h0 * (1 - suave(0, 0.6, u)); p.c = mezcla(p.c0, 0, suave(0, 0.5, u)) + gr * (0.50 * Math.sin(Math.PI * Math.min(1, u * 1.45)) - 0.16 * suave(0.55, 0.85, u) * suave(1, 0.9, u)); if (u >= 1) { p.vuela = false; p.c = 0; p.h = 0; p.y = X.y; } }
      if (libre) { let peor = null, md = 0; for (const p of pies) { const [x, z, a] = quiere(p), [tx, tz] = aM(x, z), d = Math.hypot(tx - p.x, tz - p.z) / e, da = Math.abs(difAng(p.g, g + a)), q = Math.max(d / (A ? 0.26 : 0.10), da / 0.45); if (q > md) { md = q; peor = p; p.d = d; } p.c = acerca(p.c, 0, 14, dt); p.h = acerca(p.h || 0, 0, 20, dt); p.y = acerca(p.y, X.y, 10, dt); } this.tQuieto = (this.tQuieto || 0) + dt; if (peor && (md > 1 || (md > 0.45 && this.tQuieto > 1.3))) { this.tQuieto = 0; peor.sube = 0.030 + 0.09 * Math.min(0.5, peor.d); this.levanta(peor, limita(0.42 - 0.07 * md, 0.22, 0.38)); } }
    }
    // del mundo al personaje, con el pie girando sobre la punta o el talón
    const kS = this.kSent; let baja = 9;
    for (const p of pies) {
      let dx = (p.x - X.x) / e, dz = (p.z - X.z) / e, lx = dx * c - dz * sn, lz = dx * sn + dz * c, ly = limita((p.y - X.y) / e, -0.42, 0.42), lg = difAng(g, p.g); const o = p.s ? O.td : O.ti, w = p.s ? O.rd : O.ri, L = p.c, sc = Math.sin(Math.abs(L)), cc = Math.cos(L), PU = GENTE.on ? 0.120 : PUNTA, av = L > 0 ? PU * (1 - cc) + ALTO * sc : -TALON * (1 - cc) - ALTO * sc; const y = ALTO * cc + (L > 0 ? PU * 0.92 : TALON) * sc + (p.h || 0) + ly; lx += Math.sin(lg) * av; lz += Math.cos(lg) * av;
      const al = 0.86; const dd = Math.hypot(lx - p.l * 0.1, lz); if (dd > al) { lx = p.l * 0.1 + (lx - p.l * 0.1) * al / dd; lz *= al / dd; } // si se queda muy atrás, arrastra
      Q[o] = mezcla(lx, Q[o], kS); Q[o + 1] = mezcla(y, Q[o + 1], kS); Q[o + 2] = mezcla(lz, Q[o + 2], kS); Q[w] = mezcla(L, Q[w], kS); Q[w + 1] = mezcla(lg, Q[w + 1], kS);
      const hx = lx - (p.l * MUS.x + Q[O.cad]), hz = lz - (MUS.z + Q[O.cad + 2]), q = y + Math.sqrt(Math.max(0.05, (GENTE.on ? LP2 : LP * LP) - hx * hx - hz * hz)) - MUS.y; const quita = p.vuela ? 0.05 + 0.10 * corre : 0.05 * corre * Math.max(0, L); baja = Math.min(baja, q + quita);
    }
    // --- el cuerpo entero sigue el ciclo de una persona real
    if (m > 0.004) {
      const f = this.fase + a0.fase, D = _l; D.fill(0); const mete = (C, w, esp) => { if (w < 0.01) return; lee(_c, C, (esp ? f + 0.5 : f) * C.n, true); if (esp) refleja(_c, _c); for (let k = 0; k < TAM; k++) D[k] += _c[k] * w; }, M = _m; M.fill(0); const mm = (C, w, esp) => { if (w < 0.01) return; if (esp) refleja(_d, C.me); const q = esp ? _d : C.me; for (let k = 0; k < TAM; k++) M[k] += q[k] * w; };
      const der = ux > 0; for (const [C, w, x] of [[ANDAR, wa], [CORRE, wr], [ATRAS, wb], [LADO, wL, der]]) { mete(C, w, x); mm(C, w, x); }
      const al = this.kAl2 = acerca(this.kAl2 ?? 0, cy ? 1 : 0, 6, dt), am = m * mezcla(0.55, 1, lento) * mezcla(1, 0.85, corre), to = am * a0.torso * mezcla(1, 0.8, al), gx = A && this.gesto ? 0.35 : 1, B = this.B, B1 = this.papel && this.nomPos !== 'espada' ? BRAZOS_E[(this.ocupada(0) || DEPIE[this.nomPos] && !DEPIE[this.nomPos][0] ? 0 : 1) + (this.ocupada(1) || DEPIE[this.nomPos] && !DEPIE[this.nomPos][1] ? 0 : 2)] : BRAZOS[this.nomPos] || BRAZO0; for (let i = 0; i < 4; i++) B[i] = acerca(B[i], B1[i], 6, dt);
      for (const k of [O.cr, O.er, O.pr, O.kr, O.hr]) { Q[k] += (D[k] - M[k]) * to * gx + M[k] * m * mezcla(1, 0.72, al) * (k >= O.kr && this.foco ? 0.8 : 1); Q[k + 1] += (D[k + 1] - M[k + 1]) * to * gx; Q[k + 2] += (D[k + 2] - M[k + 2]) * to * gx; }
      if (NU) this.brio(Q, D, M, m * mezcla(0.45, 1, lento) * gx, am * gx, corre, suave(-0.2, 0.8, uz), ap, cy ? 0.55 : 1);
      Q[O.cad] += (D[O.cad] - M[O.cad]) * am; Q[O.cad + 1] += D[O.cad + 1] * am * mezcla(1, 0.75, al) - 0.012 * corre * m; Q[O.cad + 2] += (D[O.cad + 2] - M[O.cad + 2]) * am;
      Q[O.cr + 1] += gi * m; Q[O.er + 1] -= gi * 0.45 * m; Q[O.pr + 1] -= gi * 0.45 * m; Q[O.kr + 1] -= gi * 0.10 * m; Q[O.cr] += a0.echa * m;
      const br = (a, i, ho) => { const en = B[i] * m * (A ? 0.25 : 1), va = B[i + 1] * am * a0.brazo * (A ? 0.3 : 1) * mezcla(1, 0.8, corre); for (let k = a; k < a + 9; k++) { const j = k - a, d = (D[k] - M[k]) * (j < 3 ? va : 0); Q[k] += (D[k] - Q[k]) * en * (j < 3 ? a0.brazo * 0.5 + 0.5 : 1) + d * (1 - B[i]); } Q[ho] += 0.05 * corre * m; }; br(O.mi, 0, O.ho); br(O.md, 2, O.ho + 1); if (NU) this.braceo(Q, m * mezcla(0.45, 1, lento) * (A ? 0.3 : 1), corre, suave(-0.2, 0.8, uz));
      Q[O.qi] += D[O.qi] * m * 0.8; Q[O.qd] += D[O.qd] * m * 0.8;
    }
    // se echa hacia delante al arrancar, atrás al frenar, y se inclina en las curvas
    { const w = (1 - kS) * (A ? 0.4 : 1), la = limita(this.az * (GENTE.on ? 0.030 : 0.020), -0.17, 0.21) * w, ll = limita(this.ax * 0.018 - this.om * v * 0.020, -0.14, 0.14) * w; Q[O.cr] += la; Q[O.cr + 2] -= ll; Q[O.hr] -= la * 0.6; Q[O.hr + 2] += ll * 0.6; Q[O.cad + 2] -= la * 0.10; Q[O.cad] += ll * 0.10; }
    // la cadera nunca pide más pierna de la que hay
    const lim = (baja - 0.004) * (1 - kS) + 9 * kS, cad = Q[O.cad + 1], x = cad - lim, bl = 0.012, falta = Math.min(0.26, x > bl ? x : x > -bl ? (x + bl) * (x + bl) / (4 * bl) : 0);
    { const w = GENTE.on ? 38 : 24, y = (this.hV || 0) + w * ((this.hunde || 0) - falta), k = Math.exp(-w * dt); this.hunde = falta + ((this.hunde || 0) - falta + y * dt) * k; this.hV = ((this.hV || 0) - w * y * dt) * k; } Q[O.cad + 1] = cad - this.hunde; void CAD;
  }
}
