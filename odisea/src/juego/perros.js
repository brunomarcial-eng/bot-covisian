// Los perros del mar: rondan la balsa con la aleta fuera, encaran, saltan con la boca abierta y se quedan un momento varados en las tablas.
import * as THREE from '../../vendor/three.min.js';
import { Escualo, MORRO } from '../personajes/escualo.js';
import { PISO_B } from '../mundo/balsa.js';
import { XM } from '../mundo/telepilo.js';
import { hyp, az, PI } from './etapa.js';
import { limita, mezcla, suave, acerca, acercaAng, difAng } from '../nucleo/mates.js';

const V3 = THREE.Vector3, _v = new V3(), _w = new V3(), _q = new V3(), rnd = Math.random; let nId = 0;
export class PerroMar {
  constructor(E, op = {}) {
    this.E = E; this.S = E.S; this.J = E.J; this.id = 'perroM' + nId++; this.tipo = 'perroM'; this.bando = 't'; this.op = op; this.vida = 78; this.k = { lejos: true, gigante: true, animal: true, testa: 0.3, vida: 78, nombre: 'Perro de mar' }; this.det = 0; this.clave = 'm'; this.g = 0; this.dc = 9; this.tVida = 0; this.vendido = 0; this.tam = 1 + az(0.12); this.cu = new Escualo(E.M.sitios.mar.g, this.tam);
    this.a = op.a ?? rnd() * 6.28; this.R = op.R || 17; this.s = rnd() < 0.5 ? 1 : -1; this.x = Math.sin(this.a) * this.R; this.z = Math.cos(this.a) * this.R; this.yaw = this.a + this.s * PI / 2; this.pit = 0; this.y = -0.5; this.p = { x: XM + this.x, y: 60, z: this.z }; this.per = { raiz: this.cu.g, esq: { huesos: Array.from({ length: 12 }, () => ({ matrix: new THREE.Matrix4() })) } }; this.pon('ronda', op.tarda ?? 2.5);
  }
  get vivo() { return this.e !== 'muere'; } get estado() { return this.vivo ? 'combate' : 'muerto'; } get etereo() { return !['salta', 'varado', 'encara'].includes(this.e); } get bl() { return this.J.jug; }
  cabeza() { const o = this.cu.punto(0, 0.05, MORRO - 0.35, _q); return { x: o.x, y: o.y, z: o.z }; }
  ojos() { return this.cu.g.position.y; } escalaY() { return 1; } oye() { } apoyos() { return []; } cual() { return 0; }
  bultos() { return [[0.75, 0.24], [0.2, 0.28], [-0.4, 0.22]].map(([z, r]) => { const o = this.cu.punto(0, 0, z, new V3()); return { x: o.x, y: o.y, z: o.z, r, h: 0 }; }); }
  // Lo que alcanza una espada: del morro a la aleta
  blanco(p) { const a = this.cu.punto(0, 0, MORRO - 0.1, _v), b = this.cu.punto(0, 0, -0.2, _w), dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1, k = limita(((p.x - a.x) * dx + (p.z - a.z) * dz) / l), x = a.x + dx * k, z = a.z + dz * k, ex = p.x - x, ez = p.z - z, d = hyp(ex, ez) || 1, q = Math.min(d, 0.25); return { x: x + ex / d * q, y: this.p.y + 1, z: z + ez / d * q }; }
  pon(e, dur = 1) { this.e = e; this.t = 0; this.dur = dur; }
  suena(n, vol = 1, tono = 1) { const P = this.cu.g.position; this.J.son.toca(n, { x: P.x, y: P.y, z: P.z, vol, tono, ref: 7, max: 70 }); }
  salpica(n, k = 1) { const { J } = this, P = this.cu.g.position; for (let i = 0; i < n; i++) J.fx.una(P.x + az(1.3 * k), 0.1 + rnd() * 0.3, P.z + az(1.3 * k), az(3.4), 1.5 + rnd() * 4 * k, az(3.4), 0.7 + rnd() * 0.5, 0.03 + rnd() ** 2 * 0.16, 0.66, 0.73, 0.76, 0.6, 9.8); }
  recibe(d, x, z, op = {}) {
    if (this.etereo || !this.vivo) return 'golpe'; const { J } = this, aire = this.e === 'salta', P = op.p || this.blanco(J.jug.p); this.vida -= d * (aire ? 1.5 : this.e === 'encara' ? 0.5 : 1.1) * (op.escudazo ? 0.2 : 1); this.tVida = 3; J.fx.sangre(P.x, P.y ?? 0.8, P.z, az(1), 0.6, az(1), 14); J.son.toca('carne', { x: P.x, y: 0.6, z: P.z, vol: 1, tono: 0.7 }); this.sac = 0.4;
    if (this.vida <= 0) this.cae_(); else if (aire) { J.gloria(12, 'Al salir del agua'); this.pon('vuelve', 0.9); this.vy = 1.2; this.salpica(16); } else if (this.e === 'varado') { this.dur = Math.max(this.dur, this.t + 0.35); } return 'golpe';
  }
  cae_() { const { J } = this; this.pon('muere', 5); this.vy = 1.4; this.suena('chapoteo', 1, 0.6); J.gloria(20, 'Un perro menos'); this.E.muere?.(this); }
  paso(dt) {
    const { J, E, cu } = this, ju = J.jug, O = E.O, ri = J.dif.ritmo || 1, G = cu.g, t = this.t += dt, jx = ju.p.x - XM, jz = ju.p.z; this.tVida -= dt; this.sac = Math.max(0, (this.sac || 0) - dt); let nado = 6, hondo = -0.33, pit = 0; cu.bocaQ = 0; cu.u.uBrio.value = acerca(cu.u.uBrio.value, 1, 4, dt);
    if (this.e === 'ronda') {
      this.R = acerca(this.R, 6.4 + 1.2 * Math.sin(this.a * 2 + this.tam * 9), 0.7, dt); const v = 2.9 * ri; this.a += this.s * v / this.R * dt; const X = Math.sin(this.a) * this.R, Z = Math.cos(this.a) * this.R * 1.12, y = Math.atan2(X - this.x, Z - this.z); this.yaw = acercaAng(this.yaw, y, 6, dt); this.x = X; this.z = Z; cu.u.uCurva.value = acerca(cu.u.uCurva.value, -this.s * 0.35, 3, dt);
      if (rnd() < dt * 16) { const P = G.position; J.fx.una(P.x + az(0.2) - Math.sin(this.yaw) * 0.3, 0.06, P.z + az(0.2) - Math.cos(this.yaw) * 0.3, az(0.7), 0.3 + rnd() * 0.5, az(0.7), 0.7, 0.03 + rnd() * 0.05, 0.62, 0.70, 0.78, 0.5, 4); }
      if (t > this.dur && E.turno(this)) { this.pon('encara', 1.5 / ri); this.suena('chapoteo', 0.8, 0.6); J.hud.pista('perros9'); }
    } else if (this.e === 'encara') { // gira hacia Odiseo y coge carrera: la aleta viene derecha
      const y = Math.atan2(jx - this.x, jz - this.z), d = hyp(jx - this.x, jz - this.z), u = t / this.dur; this.yaw = acercaAng(this.yaw, y, 5, dt); const v = mezcla(1.0, 6.2, suave(0.25, 1, u)) * (Math.abs(difAng(this.yaw, y)) < 0.5 ? 1 : 0.4); if (d > 2.9) { this.x += Math.sin(this.yaw) * v * dt; this.z += Math.cos(this.yaw) * v * dt; } nado = 6 + 9 * u; hondo = mezcla(-0.33, -0.20, u); cu.u.uCurva.value = acerca(cu.u.uCurva.value, 0, 6, dt); if (rnd() < dt * 34) { const P = G.position; J.fx.una(P.x + az(0.5), 0.05, P.z + az(0.5), az(1.4), 0.7 + rnd() * 1.2, az(1.4), 0.5, 0.03 + rnd() * 0.07, 0.7, 0.76, 0.8, 0.55, 9.8); }
      if (u >= 1 && d < 3.8) { this.pon('salta', 0.62 / Math.sqrt(ri)); this.A = [this.x, this.z]; const l = Math.max(0.01, hyp(jx - this.x, jz - this.z)), al = (l - 0.95) / l; this.B = [mezcla(this.x, jx, al), mezcla(this.z, jz, al)]; this.H = [jx, jz]; this.dado = false; this.salpica(30); this.suena('chapoteo', 1, 0.75); this.suena('gruno', 0.8, 0.5); } else if (t > this.dur + 2.5) this.pon('ronda', 1);
    } else if (this.e === 'salta') {
      const u = limita(t / this.dur), k = mezcla(u, suave(0, 1, u), 0.4); this.x = mezcla(this.A[0], this.B[0], k); this.z = mezcla(this.A[1], this.B[1], k); hondo = null; this.y = mezcla(-0.35, 0.72, suave(0, 0.75, u)) + 0.42 * Math.sin(u * PI); pit = 0.75 * suave(0, 0.35, u) - 0.62 * suave(0.45, 1, u); cu.bocaQ = suave(0.05, 0.5, u) * (1 - suave(0.86, 1, u)); nado = 15;
      if (u > 0.80 && !this.dado) { this.dado = true; const d = hyp(jx - this.H[0], jz - this.H[1]), r = d < 0.72 && ju.vivo ? ju.hiere(21 * J.dif.dano, { x: XM + this.A[0], z: this.A[1] }, 'mordisco', this) : 'esquiva'; if (r === 'golpe') { ju.tiembla(0.22); this.E.mordido?.(this); } else if (r === 'esquiva') J.gloria(6, 'Ha mordido la tabla'); else { J.gloria(8, 'Contra el escudo'); this.suena('escudo', 1, 0.8); } }
      if (u >= 1) { this.pon('varado', 1.75 / ri); J.son.toca('hachazo', { x: XM + this.x, y: 0.4, z: this.z, vol: 1, tono: 0.5 }); J.jug.tiembla(0.08); E.golpeBalsa?.(this); }
    } else if (this.e === 'varado') { // medio cuerpo en las tablas, dando dentelladas
      hondo = null; this.y = acerca(this.y, PISO_B + 0.22 + 0.05 * Math.sin(t * 13), 12, dt); pit = 0.16 + 0.10 * Math.sin(t * 11); this.yaw += Math.sin(t * 15) * dt * 1.7; cu.bocaQ = 0.25 + 0.35 * Math.max(0, Math.sin(t * 12)); nado = 17; cu.u.uBrio.value = 1.7; if (rnd() < dt * 22) this.salpica(1, 1.3); if (t > this.dur) { this.pon('vuelve', 1.1); this.vy = 0.4; }
    } else if (this.e === 'vuelve') { hondo = null; const u = t / this.dur; this.vy -= 5 * dt; this.y += this.vy * dt; this.x -= Math.sin(this.yaw) * 2.6 * dt; this.z -= Math.cos(this.yaw) * 2.6 * dt; pit = 0.5 * (1 - u); if (this.y < -0.7) this.y = -0.7; if (u >= 1) { this.a = Math.atan2(this.x, this.z / 1.12); this.R = hyp(this.x, this.z / 1.12); this.s = rnd() < 0.5 ? 1 : -1; this.salpica(10); this.pon('ronda', (1.6 + rnd() * 2) / ri); } }
    else { hondo = null; nado = 2 * Math.max(0, 1 - t); cu.u.uBrio.value = 0.4; this.vy -= 6 * dt; if (this.y > -0.05) this.y += this.vy * dt; const d = hyp(this.x, this.z) || 1; if (d < 3.4) { this.x += this.x / d * 1.6 * dt; this.z += this.z / d * 1.6 * dt; } else this.x += 0.2 * dt; this.rol = acerca(this.rol || 0, PI * 0.92, 1.6, dt); if (this.y <= -0.05) this.y = -0.08 - 0.5 * suave(2.5, 5, t); if (t > 5) { this.quita(); return; } }
    const L = _v.set(this.x, hondo === null ? this.y : O.alto(this.x, this.z) + hondo, this.z); if (hondo === null) { L.y += this.e === 'muere' ? O.alto(this.x, this.z) : 0; } O.bal.updateMatrixWorld(); if (hondo !== null || this.e === 'muere') O.bal.localToWorld(L); else { L.x += XM; } if (hondo !== null) this.y = L.y; G.position.copy(L); this.pit = acerca(this.pit, pit, 12, dt); G.rotation.set(-this.pit, this.yaw, (this.rol || 0) + (this.sac ? 0.2 * Math.sin(t * 40) : 0)); cu.paso(dt, nado); this.g = this.yaw; this.dc = hyp(jx - this.x, jz - this.z); Object.assign(this.p, { x: G.position.x, z: G.position.z, y: this.etereo && this.vivo ? 60 : ju.p.y });
  }
  coloca() { } control() { }
  quita() { const i = this.J.guardias.indexOf(this); if (i >= 0) this.J.guardias.splice(i, 1); this.cu.quita(); this.quitado = true; }
}
