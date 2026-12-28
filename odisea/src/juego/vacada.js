// Las vacas del Sol. Pacen, se dejan llevar de una soga y huyen de los lobos; no pelean. Que mueran es lo único que no puede pasar.
import { Vaca } from '../personajes/fieras.js';
import { Res } from './rebano.js';
import { limita } from '../nucleo/mates.js';
const hyp = Math.hypot;

export class ResSol extends Res {
  constructor(J, op) { super(J, { tam: 1.40, ...op }); this.bando = 'v'; this.vida = 1; this.quien = null; }
  crea(tam, capa) { return new Vaca(tam, capa % 4, this.op.pinta || {}); }
  bala(vol = 0.8) { const p = this.p; this.J.son.toca('mugido', { x: p.x, y: p.y + 1.4, z: p.z, vol: vol * 0.9, tono: 0.92 + Math.random() * 0.18, ref: 7, max: 80 }); this.cu.haz('muge'); }
  // Un mordisco: se queja y, si no la llevan de la soga, echa a correr lejos del lobo
  muerde(k, x, z) { this.vida = limita(this.vida - k); this.tMuerde = 3; this.cu.mat.userData.u.uSangre.value = 0.62 * (1 - this.vida); if (!(this.tQu > 0)) { this.tQu = 1.6; this.bala(1); if (this.estado === 'pasta') { this.susto = 0; this.echado = false; this.asusta(x, z); if (this.susto > 0) this.susto = 1.1; } } return this.vida <= 0; }
  paso(dt) { if (this.tQu > 0) this.tQu -= dt; if (this.tMuerde > 0) this.tMuerde -= dt; else if (this.vida < 1 && this.vida > 0) { this.vida = Math.min(1, this.vida + dt * 0.012); this.cu.mat.userData.u.uSangre.value = 0.62 * (1 - this.vida); } super.paso(dt); }
  // Dónde le muerde quien viene desde (x, z): en el costado que le queda más cerca
  flanco(x, z) { const d = hyp(x - this.p.x, z - this.p.z) || 1; return { x: this.p.x + (x - this.p.x) / d * 0.95, y: this.p.y, z: this.p.z + (z - this.p.z) / d * 0.95 }; }
  hocico() { const s = Math.sin(this.g), c = Math.cos(this.g), l = 1.05 * this.tam; return { x: this.p.x + s * l, y: this.p.y + 0.95 * this.tam, z: this.p.z + c * l }; }
}
