// Un queso como una rueda de carro, cuesta de la puerta. Los hombres querían llevarse la despensa entera; se empuja uno, y a un paso
// de la luz la tierra empieza a temblar.
import * as THREE from '../../vendor/three.min.js';
import { limita, mezcla, suave, acerca, difAng } from '../nucleo/mates.js';
import { PISO } from '../mundo/antro.js';

const hyp = Math.hypot, az = (k) => (Math.random() - 0.5) * k, R = 0.80, PISTA = [[11.6, -42.4], [10.0, -40.7], [6.4, -39.7], [3.4, -37.4], [1.6, -33.4], [1.9, -29.6], [2.9, -27.4]];
const _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _e = new THREE.Euler(), X = new THREE.Vector3(1, 0, 0);
const curva = new THREE.CatmullRomCurve3(PISTA.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), LARGO = curva.getLength(), en = (s) => curva.getPointAt(limita(s / LARGO, 0, 1)), hacia = (s) => { const t = curva.getTangentAt(limita(s / LARGO, 0.001, 0.999)); return Math.atan2(t.x, t.z); };
export const FIN = PISTA[PISTA.length - 1];

export class Rodar {
  constructor(S, s = 0) { this.S = S; this.J = S.J; this.s = s * LARGO; this.v = 0; this.rot = this.s / R; this.cae = s >= 1 ? 1 : 0; this.lad = 0; this.pone(); }
  get x() { return this.px; } get z() { return this.pz; } get u() { return this.s / LARGO; }
  // De pie, rodando hacia donde va; y al final se vence de lado
  pone() { const p = en(this.s), g = this.g = hacia(this.s), o = this.J.M.rueda, c = suave(0, 1, this.cae); this.px = p.x; this.pz = p.z; const y = this.S.suelo(p.x, p.z), b = Math.sin(this.s * 2.1) * 0.03 * Math.min(1, Math.abs(this.v)) + this.lad; o.position.set(p.x + Math.cos(g) * 0.55 * c, y + mezcla(R, 0.24, c) - 0.02, p.z - Math.sin(g) * 0.55 * c); _q.setFromEuler(_e.set(0, g, Math.PI / 2 - b - 1.52 * c, 'YXZ')); _p.setFromAxisAngle(X, this.rot); /* gira sobre su eje: el eje del queso es su Y */ o.quaternion.setFromEuler(_e.set(0, g, 0, 'YXZ')).multiply(_p).multiply(_q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2)); if (b || c) { const inc = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(Math.sin(g), 0, Math.cos(g)), -b - 1.50 * c); o.quaternion.premultiply(inc); } }
  empuja(dt) { const { J } = this, ju = J.jug, f = 0.5 - 0.5 * Math.cos(J.t * 5.2); this.fE = f; this.v = Math.min(2.05, this.v + (1.0 + 2.6 * f) * dt); const g = this.g; ju.p.x = acerca(ju.p.x, this.px - Math.sin(g) * 1.36, 9, dt); ju.p.z = acerca(ju.p.z, this.pz - Math.cos(g) * 1.36, 9, dt); ju.p.y = this.S.suelo(ju.p.x, ju.p.z); ju.g += difAng(ju.g, g) * Math.min(1, dt * 4); ju.bob = 0.4; ju.fase += this.v * dt / 0.8; }
  paso(dt) {
    const { J, S } = this, ju = J.jug; if (this.s < LARGO) { this.v = Math.max(0, this.v - (0.9 + this.v * 0.55) * dt); const d = Math.min(this.v * dt, LARGO - this.s); this.s += d; this.rot += d / R; this.lad = 0.02 * Math.sin(this.s * 1.3); if (this.v > 0.2) { if (Math.random() < dt * 7) J.fx.polvo(this.px, PISO + 0.05, this.pz, 1, 0.5); if ((this.tS = (this.tS || 0) - d) <= 0) { this.tS = 0.9; J.son.toca('crujido', { x: this.px, y: PISO, z: this.pz, vol: 0.45, tono: 0.62 + Math.random() * 0.1 }); } } }
    else if (this.cae < 1) { this.cae = Math.min(1, this.cae + dt * (0.5 + this.cae * 3)); if (this.cae >= 1) { J.son.toca('cuerpo', { x: this.px, y: PISO, z: this.pz, vol: 1, tono: 0.6 }); J.fx.polvo(this.px, PISO + 0.1, this.pz, 10, 1.4); } } this.pone();
    if (this.cae < 0.5 && !(J.uso && J.uso.rueda)) { const dx = ju.p.x - this.px, dz = ju.p.z - this.pz, d = hyp(dx, dz); if (d < 0.85 && d > 0.01) { ju.p.x += dx / d * (0.85 - d); ju.p.z += dz / d * (0.85 - d); } }
    if (this.s >= LARGO && !this.fin) { this.fin = true; if (J.uso?.rueda) J.cola(0.3); S.tiembla20(); }
  }
  usable() {
    const { J } = this, u = { x: 0, y: PISO + 1, z: 0, r: 2.6, rueda: true, texto: 'Rodar el queso', mant: 99, guarda: true, faena: { tipo: 'empuja', pie: true, baja: () => 0.28, fuerza: () => this.fE || 0, sitio: () => ({ x: this.px - Math.sin(this.g) * 1.36, z: this.pz - Math.cos(this.g) * 1.36 }), mira: () => ({ x: this.px + Math.sin(this.g) * 0.6, y: PISO + 1.05, z: this.pz + Math.cos(this.g) * 0.6 }), manos: () => { const g = this.g, s = Math.sin(g), k = Math.cos(g), a = 0.62 + 0.10 * (this.fE || 0), d = R * Math.sin(a), y = PISO + R + R * Math.cos(a) * 0.86; return [[this.px - s * d + k * 0.15, y, this.pz - k * d - s * 0.15], [this.px - s * d - k * 0.15, y, this.pz - k * d + s * 0.15]]; }, avance: () => 0.10 + 0.10 * (this.fE || 0) }, ok: () => { u.x = this.px; u.z = this.pz; return this.s < LARGO; }, mientras: (_, dt) => { this.empuja(dt); J.usoP = this.u; }, haz() { } }; void az; return u;
  }
}
