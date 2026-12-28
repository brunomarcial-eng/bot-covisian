// La patada: Odiseo echa abajo una puerta. Se ve su pierna entera, con la greba y la sandalia, y la vista acusa el golpe.
import { creaPersonaje } from '../personajes/modelo.js';
import { pose, mezclaPose, TAM } from '../personajes/esqueleto.js';
import { iluminaPersonaje } from './guardia.js';
import { suave, acercaAng } from '../nucleo/mates.js';

export const DUR = 0.66, GOLPE = 0.25;
// [segundo, tobillo derecho, inclinación del pie, cadera]: encoge la rodilla, estira de golpe, hunde y recoge
const L = [[0, [-0.115, 0.085, -0.06], 0, [0, 0, 0]], [0.09, [-0.115, 0.40, -0.10], 0.55, [0.02, 0.01, -0.02]], [0.18, [-0.10, 0.88, 0.40], -0.35, [0.03, 0.03, -0.05]], [0.25, [-0.07, 1.00, 0.93], -1.36, [0.02, 0.02, 0.07]], [0.32, [-0.07, 0.98, 0.96], -1.40, [0.02, 0.01, 0.10]], [0.44, [-0.10, 0.74, 0.34], -0.55, [0.02, 0.01, 0.02]], [DUR, [-0.115, 0.085, 0.10], 0, [0, 0, 0]]]
  .map(([t, td, rd, cad]) => [t, pose({ td, rd: [rd, -0.06], cad, cr: [-0.12 * suave(0.05, 0.25, t) * (1 - suave(0.4, DUR, t)), 0, 0], ti: [0.12, 0.085, -0.04], ri: [0, 0.35] })]);

export class Patada {
  constructor(J) { this.J = J; this.t = -1; this.P = new Float32Array(TAM); }
  get activa() { return this.t >= 0; }
  // o: { x, y, z, nx, nz } el centro de la puerta y hacia dónde mira; golpe(): cuando llega el pie
  da(o, golpe) {
    const { J } = this, ju = J.jug; if (this.activa || ju.modo !== 'pie') return false; if (!this.per) { this.per = creaPersonaje('pataPV', { detalle: true, sombra: false }); this.per.malla.frustumCulled = false; this.p = ju.p; } if (this.per.raiz.parent !== J.M.escena) J.M.escena.add(this.per.raiz);
    this.t = 0; this.o = o; this.golpe = golpe; this.per.raiz.visible = true; ju.at = null; ju.carga = 0; ju.bloquea = false; ju.tirando = false; ju.tension = 0; if (ju.agachado) ju.agachado = false;
    this.f = { pie: true, sitio: () => ({ x: o.x + o.nx * 1.02, z: o.z + o.nz * 1.02 }), mira: () => ({ x: o.x, y: o.y + 0.80 + 0.76 * suave(0.36, 0.60, this.t), z: o.z }) }; J.son.toca('grunido', { vol: 0.42, tono: 0.95 }); return true;
  }
  quita() { this.t = -1; this.f = null; if (this.per) this.per.raiz.visible = false; }
  // 0..1: cuánto se apartan los brazos para dejar ver la pierna
  get abre() { return this.activa ? suave(0, 0.12, this.t) * (1 - suave(0.40, DUR, this.t)) : 0; }
  get gesto() { return this.activa ? { n: 'patada', t: this.t } : null; }
  paso(dt) {
    if (!this.activa) return; const { J, P } = this, ju = J.jug, a = this.t; this.t += dt; if (!ju.vivo || J.cine.activa) return this.quita(); const t = this.t; ju.g = acercaAng(ju.g, Math.atan2(-this.o.nx, -this.o.nz), 9, dt);
    let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const u = Math.min(1, (t - L[i][0]) / (L[i + 1][0] - L[i][0])); mezclaPose(P, L[i][1], L[i + 1][1], i === 2 ? u * u : suave(0, 1, u)); const E = this.per.esq, r = this.per.raiz, le = ju.cam[3] * 0.6 - 0.11, s = Math.sin(ju.g), k = Math.cos(ju.g);
    E.aplica(P, dt, 0); r.position.set(ju.p.x + s * le, ju.p.y, ju.p.z + k * le); r.rotation.y = ju.g; iluminaPersonaje(J, this, dt); /* un poco de luz propia: la pierna se ve a la sombra de cualquier muro */ if (!J.noche && !(J.M.interior?.(ju.p) > 0.12)) { const u = this.per.u; u.uLuzP.value[0].set(ju.p.x - s * 0.5, ju.p.y + 2.1, ju.p.z - k * 0.5); u.uLuzC.value[0].set(0.95, 0.88, 0.78); }
    if (a < GOLPE && t >= GOLPE) { ju.tiembla(0.07); J.frena(0.07); this.golpe?.(); } if (t >= DUR) this.quita();
  }
}
