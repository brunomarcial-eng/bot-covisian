// Brazos de Odiseo en primera persona: se dibujan aparte, con su propio campo de visión,
// pero reciben la misma luz de fuego y de luna que el lugar donde está.
import * as THREE from '../../vendor/three.min.js';
import { creaPersonaje } from '../personajes/modelo.js';
import { cuelga, sigueManos } from '../personajes/armas.js';
import { pose, mezclaPose, TAM, OFS } from '../personajes/esqueleto.js';
import { muestra } from '../personajes/animacion.js';
import { CuerdaArco } from './cuerda.js';
import { limita, mezcla, suave, acerca, TAU } from '../nucleo/mates.js';

// Las poses se escriben vistas desde el ojo: [derecha, arriba, delante]
const pv = (o, sobre) => { const q = {}; for (const k in o) { const [r, u, f] = o[k]; q[k] = k[0] === 'm' ? [-r, 0.38 + u, 0.095 + f] : [-r, u, f]; } return pose(q, sobre); };
const BAJA = pv({ mi: [-0.30, -0.62, 0.16], wi: [0, 0, 1], pi: [-0.6, -1, -0.4], md: [0.30, -0.62, 0.16], wd: [0, 0.3, 1], pd: [0.6, -1, -0.4] });
const ESP = pv({ md: [0.21, -0.205, 0.42], wd: [-0.30, 0.76, 0.55], pd: [0.7, -1, -0.3], mi: [-0.27, -0.42, 0.24], wi: [0.35, 0.35, 0.9] }, BAJA);
const PUN = pv({ md: [0.205, -0.225, 0.39], wd: [-0.30, 0.42, 0.85], pd: [0.7, -1, -0.3], mi: [-0.22, -0.27, 0.36], wi: [0.75, 0.35, 0.4], pi: [-0.8, -1, -0.2] }, BAJA);
const ARC = pv({ mi: [-0.17, -0.22, 0.45], wi: [0.50, 0.85, 0.12], pi: [-1, -0.6, -0.2], md: [0.27, -0.36, 0.26], wd: [-0.3, 0.2, 1], pd: [0.7, -1, -0.3] }, BAJA);
const TIRO0 = pv({ mi: [-0.075, -0.115, 0.52], wi: [0.34, 0.94, 0.02], pi: [-1, -0.5, -0.1], md: [-0.01, -0.105, 0.42], wd: [-0.3, 1, 0.1], pd: [1, -0.25, -0.2] }, BAJA);
const TIRO1 = pv({ mi: [-0.085, -0.105, 0.55], wi: [0.30, 0.95, 0.02], pi: [-1, -0.5, -0.1], md: [0.095, -0.075, 0.135], wd: [-0.3, 1, 0.1], pd: [1, -0.15, -0.35] }, BAJA);
const BLO = pv({ md: [0.215, -0.075, 0.38], wd: [-0.97, 0.22, 0.12], pd: [0.9, -0.8, -0.2], mi: [-0.24, -0.03, 0.42], wi: [0.25, 0.9, 0.2], pi: [-1, -0.7, 0] }, BAJA);
const BLOP = pv({ md: [0.12, -0.10, 0.40], wd: [-0.75, 0.62, 0.15], pd: [0.9, -0.8, -0.2], mi: [-0.13, -0.17, 0.42], wi: [0.7, 0.7, 0], pi: [-1, -0.8, 0] }, BAJA);
const C = (b, l) => l.map(([t, o]) => [t, o ? pv(o, b) : b]);
export const GOLPES = {
  tajo: C(ESP, [[0, null], [0.13, { md: [0.31, 0.03, 0.33], wd: [0.50, 0.85, -0.10], mi: [-0.20, -0.30, 0.34] }], [0.18, { md: [0.29, 0.03, 0.36], wd: [0.42, 0.85, 0.25], mi: [-0.22, -0.32, 0.32] }], [0.25, { md: [0.05, -0.10, 0.50], wd: [-0.40, 0.10, 0.90], mi: [-0.30, -0.42, 0.20] }], [0.32, { md: [-0.12, -0.21, 0.43], wd: [-0.93, -0.25, 0.30], mi: [-0.34, -0.50, 0.12] }], [0.42, { md: [-0.13, -0.24, 0.40], wd: [-0.95, -0.15, 0.15], mi: [-0.34, -0.50, 0.12] }], [0.56, null]]),
  reves: C(ESP, [[0, { md: [-0.13, -0.24, 0.40], wd: [-0.95, -0.15, 0.15] }], [0.12, { md: [-0.16, -0.11, 0.38], wd: [-0.92, 0.30, 0.05] }], [0.18, { md: [-0.12, -0.11, 0.42], wd: [-0.80, 0.18, 0.50] }], [0.24, { md: [0.06, -0.13, 0.50], wd: [0.20, 0.08, 0.97] }], [0.31, { md: [0.26, -0.10, 0.42], wd: [0.88, 0.36, 0.25] }], [0.42, { md: [0.28, -0.11, 0.38], wd: [0.80, 0.58, 0.10] }], [0.56, null]]),
  estocada: C(ESP, [[0, { md: [0.32, -0.10, 0.28], wd: [0.60, 0.40, 0.40] }], [0.15, { md: [0.27, -0.14, 0.10], wd: [-0.07, 0.06, 1], mi: [-0.12, -0.20, 0.42], wi: [0.8, 0.4, 0.2] }], [0.24, { md: [0.05, -0.12, 0.54], wd: [-0.05, 0.05, 1], mi: [-0.30, -0.42, 0.18] }], [0.36, { md: [0.05, -0.13, 0.52], wd: [-0.05, 0.05, 1], mi: [-0.30, -0.42, 0.18] }], [0.66, null]]),
  mazazo: C(ESP, [[0, { md: [0.17, 0.06, 0.33], wd: [0.05, 0.93, -0.35], mi: [0.09, -0.03, 0.34], wi: [0.05, 0.93, -0.35] }], [0.10, { md: [0.13, 0.12, 0.36], wd: [0.02, 0.97, -0.15], mi: [0.06, 0.03, 0.36], wi: [0.02, 0.97, -0.15] }], [0.20, { md: [0.03, -0.12, 0.50], wd: [-0.05, 0.15, 1], mi: [0.00, -0.17, 0.42], wi: [-0.05, 0.15, 1] }], [0.27, { md: [0.02, -0.23, 0.46], wd: [-0.08, -0.16, 0.98], mi: [-0.02, -0.29, 0.39], wi: [-0.08, -0.16, 0.98] }], [0.46, { md: [0.02, -0.25, 0.44], wd: [-0.08, -0.10, 0.98], mi: [-0.02, -0.31, 0.37], wi: [-0.08, -0.1, 0.98] }], [0.80, null]]),
  punalada: C(PUN, [[0, null], [0.08, { md: [0.26, -0.13, 0.20], wd: [-0.15, 0.12, 1] }], [0.14, { md: [0.03, -0.09, 0.55], wd: [-0.12, 0.06, 1], mi: [-0.27, -0.30, 0.26] }], [0.21, { md: [0.03, -0.10, 0.52], wd: [-0.12, 0.06, 1] }], [0.40, null]]),
  punalada2: C(PUN, [[0, { md: [0.10, -0.10, 0.44], wd: [-0.3, 0.2, 1] }], [0.07, { md: [-0.18, -0.10, 0.32], wd: [-0.85, 0.25, 0.4] }], [0.14, { md: [0.10, -0.10, 0.52], wd: [0.25, 0.1, 0.95] }], [0.21, { md: [0.28, -0.13, 0.38], wd: [0.75, 0.15, 0.6] }], [0.40, null]]),
};
const CARGA = pv({ md: [0.19, 0.02, 0.35], wd: [0.08, 0.93, -0.35], mi: [0.11, -0.08, 0.35], wi: [0.08, 0.93, -0.35], pi: [-0.8, -1, 0] }, ESP);
const REMATE = { // mano a la boca y puñal
  espalda: C(PUN, [[0, null], [0.16, { mi: [-0.10, -0.03, 0.50], wi: [0.9, 0.3, 0], md: [0.30, -0.02, 0.20], wd: [-0.5, 0.05, 0.85] }], [0.36, { mi: [-0.07, -0.02, 0.44], wi: [0.9, 0.3, 0], md: [0.33, 0.02, 0.16], wd: [-0.5, 0.0, 0.85] }], [0.43, { mi: [-0.07, -0.03, 0.42], wi: [0.9, 0.3, 0], md: [0.10, -0.11, 0.40], wd: [-0.62, 0.12, 0.78] }], [0.70, { mi: [-0.09, -0.06, 0.42], wi: [0.9, 0.3, 0], md: [0.10, -0.13, 0.38], wd: [-0.62, 0.12, 0.78] }], [0.86, { mi: [-0.14, -0.20, 0.42], wi: [0.8, 0.4, 0.2], md: [0.30, -0.20, 0.24], wd: [-0.3, 0.2, 0.9] }], [1.15, null]]),
  aereo: C(PUN, [[0, null], [0.18, { mi: [-0.24, -0.02, 0.44], wi: [0.6, 0.7, 0.2], md: [0.24, 0.17, 0.26], wd: [-0.15, -0.35, 0.95] }], [0.34, { mi: [-0.18, -0.10, 0.50], wi: [0.6, 0.7, 0.2], md: [0.20, 0.15, 0.28], wd: [-0.15, -0.45, 0.9] }], [0.42, { mi: [-0.14, -0.14, 0.50], wi: [0.7, 0.7, 0], md: [0.05, -0.12, 0.50], wd: [-0.1, -0.25, 0.95] }], [0.72, { mi: [-0.14, -0.14, 0.48], wi: [0.7, 0.7, 0], md: [0.05, -0.13, 0.48], wd: [-0.1, -0.25, 0.95] }], [1.05, null]]),
  frontal: C(ESP, [[0, null], [0.16, { md: [0.27, -0.10, 0.10], wd: [-0.05, 0.1, 1], mi: [-0.12, -0.10, 0.50], wi: [0.8, 0.5, 0] }], [0.30, { md: [0.04, -0.13, 0.54], wd: [-0.06, 0.12, 1], mi: [-0.12, -0.08, 0.48], wi: [0.8, 0.5, 0] }], [0.52, { md: [0.05, -0.15, 0.50], wd: [-0.06, 0.14, 1], mi: [-0.12, -0.10, 0.46], wi: [0.8, 0.5, 0] }], [0.85, null]]),
};
const BEBE = C(BAJA, [[0, null], [0.28, { mi: [-0.10, -0.24, 0.32], wi: [0.35, 0.9, 0.2], pi: [-1, -0.6, 0] }], [0.50, { mi: [-0.035, -0.115, 0.23], wi: [0.10, 0.10, -1], pi: [-1, -0.5, 0.1] }], [0.95, { mi: [-0.03, -0.09, 0.23], wi: [0.10, 0.45, -0.9], pi: [-1, -0.5, 0.1] }], [1.10, { mi: [-0.14, -0.28, 0.32], wi: [0.35, 0.9, 0.2], pi: [-1, -0.6, 0] }], [1.35, null]]);
const TREPA = C(BAJA, [[0, { mi: [-0.20, 0.12, 0.40], wi: [1, 0, 0.1], md: [0.20, 0.12, 0.40], wd: [-1, 0, 0.1] }], [0.45, { mi: [-0.24, -0.20, 0.44], wi: [1, 0, 0.2], md: [0.24, -0.20, 0.44], wd: [-1, 0, 0.2] }], [0.80, { mi: [-0.28, -0.44, 0.30], wi: [1, 0, 0.3], md: [0.28, -0.44, 0.30], wd: [-1, 0, 0.3] }], [1.0, null]]);
const USA = pv({ mi: [-0.10, -0.14, 0.46], wi: [0.95, 0.15, 0.1], pi: [-1, -0.7, 0], md: [0.13, -0.15, 0.46], wd: [-0.95, 0.15, 0.1], pd: [1, -0.7, 0] }, BAJA);
const SENT = pv({ mi: [-0.17, -0.30, 0.40], wi: [0.8, 0.35, 0.4], md: [0.20, -0.275, 0.42], wd: [-0.93, 0.05, 0.36], pi: [-1, -0.7, 0], pd: [1, -0.7, 0] }, BAJA);

const _E = new THREE.Vector3(0, -1.64, -0.09), _M = new THREE.Matrix4(), _R = new THREE.Matrix4().makeRotationY(Math.PI), _T = new THREE.Matrix4(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
export class Brazos {
  constructor(J) {
    this.J = J; this.escena = new THREE.Scene(); this.camara = new THREE.PerspectiveCamera(58, 1, 0.015, 8); this.per = creaPersonaje('brazosPV', { detalle: true, sombra: false }); this.per.malla.frustumCulled = false; const r = this.per.raiz; r.matrixAutoUpdate = false; this.escena.add(r);
    this.luz = new THREE.DirectionalLight(0xffffff, 1); this.escena.add(this.luz, this.luz.target); const c = (n, m) => { const a = cuelga(this.per, n, m); a.frustumCulled = false; a.visible = false; a.castShadow = false; a.receiveShadow = false; return a; }; this.per.malla.receiveShadow = false; this.espada = c('espada', 1); this.punal = c('punal', 1); this.arco = c('arco', 0); this.odre = c('odre', 0); this.cu = new CuerdaArco(this.per);
    this.base = pose({}, BAJA); this.P = new Float32Array(TAM); this.A = new Float32Array(TAM); this.sal = new Float32Array(TAM); this.wA = 0; this.reloj = 0; this.visible = true; this.luna = 0; this.usa = 0; this.sentado = 0; this.arma = null; this.oculta = 1; this.p = { x: 0, y: 0, z: 0 };
  }
  paso(dt) {
    const { J, P, A } = this, ju = J.jug; this.reloj += dt; let obj = BAJA, k = 9, acc = null, t = 0; const m = ju.modo;
    // el arma solo cambia cuando las manos están abajo
    if (ju.arma !== this.arma) { this.oculta = Math.min(1, this.oculta + dt * 7); if (this.oculta >= 1) this.arma = ju.arma; } else this.oculta = Math.max(0, this.oculta - dt * 5);
    const esp = this.arma === 'espada', arc = this.arma === 'arco'; let verE = esp, verP = this.arma === 'punal', verA = arc, tira = null, fle = false; const usa = J.usando && m !== 'remate';
    if (this.sentado) { obj = SENT; verE = true; verP = verA = false; } else if (usa) { obj = USA; verE = verP = verA = false; k = 12; } else if (m === 'pie' || m === 'guion') obj = m === 'guion' ? BAJA : esp ? (ju.carga > 0.2 ? CARGA : ju.bloquea ? BLO : ESP) : arc ? ARC : ju.bloquea ? BLOP : PUN; if (ju.bloquea || ju.carga > 0.2) k = 20;
    if (m === 'pie' && !usa) {
      if (ju.at) { acc = GOLPES[ju.at.n]; t = ju.at.t; } else if (ju.tCura > 0) { acc = BEBE; t = 1.35 - ju.tCura; verE = verP = verA = false; } else if (arc && ju.tirando) { mezclaPose(A, TIRO0, TIRO1, suave(0, 1, ju.tension)); obj = A; k = 22; tira = 1; fle = true; } else if (arc && ju.tSuelta > 0) { obj = TIRO0; k = 16; }
    } else if (m === 'remate') { const r = ju.re; acc = REMATE[r.tipo] || REMATE.espalda; t = r.t; verE = r.tipo === 'frontal'; verP = !verE; verA = false; } else if (m === 'trepa') { acc = TREPA; t = ju.tr.t; verE = verP = verA = false; if (ju.tr.dy < 0.7) acc = null; }
    if (acc !== this.acc || (acc && t < this.tA)) { this.acc = acc; this.sal.set(this.P); this.entra = 0; } this.tA = t;
    mezclaPose(this.base, this.base, obj, 1 - Math.exp(-k * dt)); P.set(this.base); if (acc) { this.entra = Math.min(1, (this.entra || 0) + dt * 16); muestra(A, acc, t); mezclaPose(P, this.sal, A, this.entra); this.base.set(P); }
    if (m === 'escala' || m === 'cuerda') { verE = verP = verA = false; const f = ju.fase, a = Math.sin(f * Math.PI), cu = m === 'cuerda', o = cu ? { mi: [-0.015, 0.06 + a * 0.15, 0.335], wi: [0.02, 1, 0.02], pi: [-1, -0.8, 0.1], md: [0.015, 0.06 - a * 0.15, 0.335], wd: [0.02, 1, 0.02], pd: [1, -0.8, 0.1] } : { mi: [-0.17, 0.02 + a * 0.17, 0.40], wi: [1, 0, 0.05], pi: [-0.8, -1, 0], md: [0.17, 0.02 - a * 0.17, 0.40], wd: [1, 0, 0.05], pd: [0.8, -1, 0] }; mezclaPose(this.base, this.base, pv(o, BAJA), 1 - Math.exp(-16 * dt)); P.set(this.base); }
    if (usa) { const a = this.reloj * 5; P[OFS.mi + 1] += Math.sin(a) * 0.018; P[OFS.md + 1] += Math.sin(a + 1) * 0.018; P[OFS.mi + 2] += Math.cos(a) * 0.02; P[OFS.md + 2] += Math.cos(a) * 0.02; }
    // vaivén al andar, respiración e inercia al girar
    const corre = ju.sprint ? 1 : 0; this.corre = acerca(this.corre || 0, corre, 8, dt); const f = ju.fase * Math.PI, b = ju.bob * (ju.tirando ? 0.25 : 1), re = Math.sin(this.reloj * 1.5) * 0.004; const sx = Math.sin(f) * 0.013 * b, sy = -Math.abs(Math.cos(f)) * 0.016 * b + re; P[OFS.md + 2] += this.corre * Math.sin(f) * 0.07; P[OFS.mi + 2] -= this.corre * Math.sin(f) * 0.07; P[OFS.md + 1] -= this.corre * 0.05; P[OFS.mi + 1] += this.corre * 0.03;
    const baja = suave(0, 1, this.oculta) * 0.42 + (ju.tCambio > 0.1 ? 0.1 : 0) + (ju.agachado && !ju.tirando ? 0.012 : 0); const g = limita(ju.balX * 0.012, -0.07, 0.07), h = limita(ju.balY * 0.010, -0.06, 0.06); this.camara.fov = mezcla(58, 50, ju.foco); if (this.camara.aspect !== J.cam.aspect) this.camara.aspect = J.cam.aspect; this.camara.updateProjectionMatrix();
    const cm = J.cam; cm.updateMatrixWorld(); this.camara.position.copy(cm.position); this.camara.quaternion.copy(cm.quaternion); this.camara.updateMatrixWorld(); const ver = this.camara.aspect < 1 ? 0.10 : 0;
    _M.compose(_p.set(sx + g * 0.5, sy - baja + h * 0.5 + (ju.suelo ? 0 : 0.012) + ju.empujon * 0.12, -ver * 0.2), _q.setFromEuler(_e.set(h + this.corre * -0.05, g, g * 0.8 + ju.ladeo * 0.5)), _s); const r = this.per.raiz; r.matrix.copy(cm.matrixWorld).multiply(_M).multiply(_R).multiply(_T.makeTranslation(_E)); r.matrixWorldNeedsUpdate = true;
    this.espada.visible = verE; this.punal.visible = verP; this.arco.visible = verA; this.odre.visible = acc === BEBE && t > 0.1; if (this.tiraA === undefined) this.tiraA = 0; this.per.esq.aplica(P); sigueManos(this.per); this.cu.pon(tira, fle);
    // luz
    this.p.x = ju.p.x; this.p.y = ju.ojos() - 1.35; this.p.z = ju.p.z; const L = J.cielo.luz; this.luz.color.copy(L.color); this.luna = acerca(this.luna, J.dentro ? 0.05 : ju.luna ?? 1, 6, dt); this.luz.intensity = L.intensity * this.luna; this.luz.position.copy(cm.position).addScaledVector(J.cielo.dir, 5); this.luz.target.position.copy(cm.position); this.luz.updateMatrixWorld(); this.luz.target.updateMatrixWorld(); this.escena.environment = J.M.escena.environment; this.escena.environmentIntensity = J.M.escena.environmentIntensity * (J.dentro ? 0.35 : 0.8);
  }
}
void TAU;
