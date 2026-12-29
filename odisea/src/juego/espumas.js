// Los caballos de espuma contra la balsa: galopan alrededor con medio cuerpo fuera, se encaran, se alzan sobre la borda y dejan caer las manos.
import * as THREE from '../../vendor/three.min.js';
import { Espuma } from '../personajes/espuma.js';
import { XM, CUBIERTA } from '../mundo/ogigia.js';
import { hyp, az, PI } from './etapa.js';
import { limita, mezcla, suave, acerca, acercaAng, difAng } from '../nucleo/mates.js';

const V3 = THREE.Vector3, _q = new V3(), _h = new V3(), rnd = Math.random; let nId = 0;
export class CaballoMar {
  constructor(E, op = {}) {
    this.E = E; this.S = E.S; this.J = E.J; this.id = 'caballoM' + nId++; this.tipo = 'caballoM'; this.bando = 't'; this.vida = 120; this.k = { lejos: true, gigante: true, animal: true, testa: 0.3, vida: 120, nombre: 'Caballo de espuma' }; this.det = 0; this.clave = 'm'; this.g = 0; this.dc = 9; this.tVida = 0; this.vendido = 0; this.cu = new Espuma(E.M.sitios.mar.g, 1.12 + az(0.08));
    this.a = op.a ?? rnd() * 6.28; this.R = op.R || 20; this.s = rnd() < 0.5 ? 1 : -1; this.x = Math.sin(this.a) * this.R; this.z = Math.cos(this.a) * this.R; this.yaw = this.a + this.s * PI / 2; this.y = -1.2; this.v = 7; this.p = { x: XM + this.x, y: 60, z: this.z }; this.per = { raiz: this.cu.g, esq: { huesos: Array.from({ length: 12 }, () => ({ matrix: new THREE.Matrix4() })) } }; this.pon('ronda', op.tarda ?? 2.5);
  }
  get vivo() { return this.e !== 'muere'; } get estado() { return this.vivo ? 'combate' : 'muerto'; } get etereo() { return !['alza', 'cae', 'sobre'].includes(this.e); } get bl() { return this.J.jug; }
  cabeza() { const o = this.cu.punto(4, 0, 1.70, 1.0, _q); return { x: o.x, y: o.y, z: o.z }; }
  ojos() { return this.cu.g.position.y + 1.8; } escalaY() { return 1; } oye() { } apoyos() { return []; } cual() { return 0; }
  bultos() { return [[4, 1.68, 1.05, 0.22], [3, 1.6, 0.8, 0.24], [1, 1.2, 0.45, 0.32]].map(([i, y, z, r]) => { const o = this.cu.punto(i, 0, y, z, new V3()); return { x: o.x, y: o.y, z: o.z, r, h: 0 }; }); }
  // Lo que alcanza el hacha: el pecho y el cuello, por encima de la borda
  blanco(p) { const s = Math.sin(this.yaw), k = Math.cos(this.yaw), l = limita((p.x - XM - this.x) * s + (p.z - this.z) * k, 0.3, 1.15), x = XM + this.x + s * l, z = this.z + k * l, ex = p.x - x, ez = p.z - z, d = hyp(ex, ez) || 1, q = Math.min(d, 0.35); return { x: x + ex / d * q, y: this.p.y + 1, z: z + ez / d * q }; }
  pon(e, dur = 1) { this.e = e; this.t = 0; this.dur = dur; }
  suena(n, vol = 1, tono = 1) { const P = this.cu.g.position; this.J.son.toca(n, { x: P.x, y: 1, z: P.z, vol, tono, ref: 7, max: 70 }); }
  salpica(n, k = 1, y = 0.2, ad = 0.6) { const { J } = this, x = XM + this.x + Math.sin(this.yaw) * ad, z = this.z + Math.cos(this.yaw) * ad; for (let i = 0; i < n; i++) J.fx.una(x + az(1.2 * k), y + rnd() * 0.6, z + az(1.2 * k), az(3.4), 1.5 + rnd() * 4 * k, az(3.4), 0.7 + rnd() * 0.5, 0.018 + rnd() ** 2 * 0.10, 0.70, 0.77, 0.80, 0.6, 9.8); }
  recibe(d, x, z, op = {}) {
    if (this.etereo || !this.vivo) return 'golpe'; const { J } = this, alto = this.e === 'alza' && this.t > 0.25; this.vida -= d * (alto ? 1.6 : 1) * (op.escudazo ? 0.3 : 1); this.tVida = 3; this.gol = 1; this.salpica(22, 0.7, 1.2, 0.8); J.son.toca('chapoteo', { x: XM + this.x, y: 1, z: this.z, vol: 1, tono: 1.1 });
    if (this.vida <= 0) this.cae_(alto); else if (alto && !op.escudazo) { J.gloria(10, 'Antes de que caiga'); this.pon('vuelve', 1.2); this.suena('relincho', 0.7, 1.1); } return 'golpe';
  }
  cae_(alto) { const { J } = this; this.pon('muere', 1.5); this.suena('relincho', 0.9, 0.7); this.salpica(60, 1.3, 0.9); J.son.toca('derrumbe', { x: XM + this.x, y: 0, z: this.z, vol: 0.6, tono: 1.2 }); J.gloria(alto ? 26 : 18, 'Deshecho en espuma'); this.E.muere?.(this); }
  // El sitio de la borda por el que se echa encima: el más cercano a él
  borde() { const k = Math.min(3.05 / (Math.abs(Math.cos(this.a)) || 1e-3), 2.30 / (Math.abs(Math.sin(this.a)) || 1e-3)); return [Math.sin(this.a) * k, Math.cos(this.a) * k]; }
  paso(dt) {
    const { J, E, cu } = this, ju = J.jug, O = E.O, ri = J.dif.ritmo || 1, t = this.t += dt, jx = ju.p.x - XM, jz = ju.p.z; this.tVida -= dt; this.gol = Math.max(0, (this.gol || 0) - dt * 4); cu.u.uGolpe.value = this.gol; let hondo = -0.72, v = 7, al = 0;
    if (this.e === 'ronda') {
      this.R = acerca(this.R, 8.2 + 1.2 * Math.sin(this.a * 2 + this.cu.tam * 40), 0.7, dt); this.a += this.s * 4.6 * ri / this.R * dt; const X = Math.sin(this.a) * this.R, Z = Math.cos(this.a) * this.R; this.yaw = acercaAng(this.yaw, Math.atan2(X - this.x, Z - this.z), 6, dt); this.x = X; this.z = Z; if (rnd() < dt * 46) this.salpica(1, 0.5, 0.1, 0.7); if (t > this.dur && E.turno(this)) { this.pon('encara', 1.25 / ri); this.suena('relincho', 0.8, 0.85); J.hud.pista('espuma10', true); }
    } else if (this.e === 'encara') { // derecho a la borda
      const [bx, bz] = this.borde(), d = hyp(bx - this.x, bz - this.z), y = Math.atan2(jx - this.x, jz - this.z); this.yaw = acercaAng(this.yaw, d > 1 ? Math.atan2(bx - this.x, bz - this.z) : y, 7, dt); const w = Math.min(d / Math.max(dt, 1e-3), mezcla(3, 8.5, suave(0, 0.8, t / this.dur))); this.x += (bx - this.x) / (d || 1) * w * dt; this.z += (bz - this.z) / (d || 1) * w * dt; v = 9; if (rnd() < dt * 80) this.salpica(1, 0.7, 0.1, 0.7); if (d < 0.12) { this.pon('alza', 1.05 / Math.sqrt(ri)); this.salpica(34, 1, 0.3, 0.4); this.suena('chapoteo', 1, 0.6); this.suena('relincho', 1, 0.95); } else if (t > 4) this.pon('ronda', 1);
    } else if (this.e === 'alza') { // se alza: es el momento de pegarle, o de quitarse
      al = 1; v = 0.4; hondo = mezcla(-0.72, 0.22, suave(0, 0.45, t)); this.yaw = acercaAng(this.yaw, Math.atan2(jx - this.x, jz - this.z), t < this.dur * 0.7 ? 5 : 0, dt); if (t > this.dur) { this.pon('cae', 0.22); this.dado = false; }
    } else if (this.e === 'cae') { v = 0.4; hondo = mezcla(0.22, -0.12, t / this.dur); if (t > this.dur && !this.dado) { this.dado = true; this.pisa(ju, jx, jz); this.pon('sobre', 1.45 / ri); }
    } else if (this.e === 'sobre') { v = 0.4; hondo = -0.12 + 0.05 * Math.sin(t * 9); this.yaw += Math.sin(t * 13) * dt * 0.8; if (rnd() < dt * 26) this.salpica(1, 0.5, 0.9, 0.9); if (t > this.dur) this.pon('vuelve', 1.2);
    } else if (this.e === 'vuelve') { v = -3; hondo = mezcla(-0.35, -1.25, suave(0, 0.7, t)); this.x -= Math.sin(this.yaw) * 3.4 * dt; this.z -= Math.cos(this.yaw) * 3.4 * dt; if (t > this.dur) { this.a = Math.atan2(this.x, this.z); this.R = hyp(this.x, this.z); this.s = rnd() < 0.5 ? 1 : -1; this.pon('ronda', (1.4 + rnd() * 1.8) / ri); } }
    else { v = 0; hondo = -0.4 - 1.5 * t; al = 0.6; cu.u.uVida.value = limita(1 - t / 0.75); if (rnd() < dt * 60 && t < 0.7) this.salpica(2, 1.1, 0.4); if (t > 1.4) { this.quita(); return; } }
    this.hon = acerca(this.hon ?? hondo, hondo, this.e === 'cae' ? 26 : 9, dt); const m = _h.set(this.x, 0, this.z), al0 = this.etereo ? O.alto(this.x, this.z) : 0.2 * O.alto(this.x, this.z); m.y = al0 + this.hon; const mar = al0; cu.g.position.set(XM + this.x, m.y, this.z); cu.g.rotation.y = this.yaw; cu.alzaQ = al; if (this.e === 'cae') cu.alza = Math.max(0, cu.alza - dt * 6); cu.susto = 1; cu.paso(dt, v, 0); cu.u.uMar.value = mar; this.g = this.yaw; this.dc = hyp(jx - this.x, jz - this.z); Object.assign(this.p, { x: XM + this.x, z: this.z, y: this.etereo && this.vivo ? 60 : ju.p.y }); void difAng;
  }
  // Las dos manos sobre las tablas
  pisa(ju, jx, jz) { const { J } = this, s = Math.sin(this.yaw), k = Math.cos(this.yaw), hx = this.x + s * 1.25, hz = this.z + k * 1.25, d = hyp(jx - hx, jz - hz); this.salpica(40, 1, CUBIERTA + 0.2, 1.2); J.son.toca('hachazo', { x: XM + hx, y: 0.6, z: hz, vol: 1, tono: 0.45 }); J.son.toca('crujido', { x: XM + hx, y: 0.6, z: hz, vol: 0.9, tono: 0.7 }); ju.tiembla(0.16); if (d < 1.15 && ju.vivo) { const r = ju.hiere(19 * (J.dif.dano || 1), { x: XM + this.x, z: this.z }, 'pisoton', this); if (r === 'esquiva') J.gloria(6, 'Has saltado a tiempo'); else if (r !== 'golpe') J.gloria(8, 'Contra el escudo'); } this.E.golpeBalsa?.(this); }
  coloca() { } control() { }
  quita() { const i = this.J.guardias.indexOf(this); if (i >= 0) this.J.guardias.splice(i, 1); this.cu.quita(); this.quitado = true; }
}
