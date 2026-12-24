// Una misión del canto sexto: lo mínimo que toda misión sabe hacer. S es quien lleva el canto (Vientos).
import { Odre } from '../graficos/viento.js';
import { mezcla, suave, acerca } from '../nucleo/mates.js';

export const PI = Math.PI, hyp = Math.hypot, az = (k) => (Math.random() - 0.5) * k;
export class Etapa {
  constructor(S) { this.S = S; this.J = S.J; this.M = S.mundo; this.t = 0; this.tP = 0; this.p = -1; this.cosas = []; }
  get ju() { return this.J.jug; }
  // Sigue en marcha: ni ha acabado la misión ni ha caído Odiseo
  get va() { return this.S.et === this && this.J.jug.vivo; }
  // Lo que hay que quitar del mundo al terminar
  mia(o) { this.cosas.push(o); return o; }
  fin() { for (const o of this.cosas) o.quita(); this.cosas = []; }
  pasa(p) { this.S.pasa(p); }
  ini() { } paso() { } texto() { } marcas() { } donde() { return [0, 0, 0]; }
  logra(n, h) { this.S.logra(n, h); }
  suena(n, o) { this.J.son.toca(n, o); }
}

// El odre entre los brazos: las dos manos en el cuello y el saco colgando. tira: 0 colgado, 1 tumbado contra el viento
export class EnBrazos {
  constructor(S, odre) { this.S = S; this.J = S.J; this.o = odre || new Odre(S.J.M.escena, S.J.M.tex.cuero); this.tira = 0; this.t = 0; this.en = 0; }
  quita() { if (this.S.porte === this.P) this.S.porte = null; this.o.quita(); }
  suelta() { if (this.S.porte === this.P) this.S.porte = null; return this.o; }
  // meta: cuánto lo tumba el viento; bulle: cuánto pelean los de dentro
  paso(dt, meta = 0, bulle = 0.3) {
    const { J, o, S } = this, ju = J.jug, M = (J.cam.updateMatrixWorld(true), J.brazos.faena); if (!M) return; this.t += dt; this.en = Math.min(1, this.en + dt * 2.4); this.tira = acerca(this.tira, meta, 5, dt); const k = this.tira, t = this.t, e = suave(0, 1, this.en), b = ju.bob || 0, f = ju.fase * PI, vi = k * 0.012;
    const n = M.mundo([0.012 * b * Math.sin(f) + vi * Math.sin(t * 23), mezcla(-0.62, -0.175, e) + 0.01 * k - 0.012 * b * Math.abs(Math.cos(f)) + vi * Math.sin(t * 31), 0.55 + 0.05 * k + vi * Math.sin(t * 17)], this.n ||= {}), s = Math.sin(ju.g), c = Math.cos(ju.g), a = mezcla(-0.42, 0.92, k), v = mezcla(0.90, 0.40, k), l = Math.hypot(a, v), la = 0.10 * k * Math.sin(t * 5.3) + 0.03 * Math.sin(t * 1.3), D = this.D = [(s * a + c * la) / l, v / l, (c * a - s * la) / l];
    o.bulle = acerca(o.bulle, bulle, 4, dt); o.pon(n.x, n.y, n.z, ...D); o.forma(dt); const q = mezcla(0.074, 0.060, k), y = mezcla(-0.035, -0.055, k), L = [n.x + c * q + D[0] * y, n.y + D[1] * y, n.z - s * q + D[2] * y], R = [n.x - c * q + D[0] * y, n.y + D[1] * y, n.z + s * q + D[2] * y];
    this.P = S.porte = { f: { tipo: 'agarra', ocupa: true, max: 0.52, manos: () => [L, R], eje: () => [D, D], avance: () => -0.03 * k }, p: 0, t, fin: 0 };
  }
}
