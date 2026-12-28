// El toro del Sol. Embiste en línea recta y con los cuernos encendidos prende la hierba por donde pasa. No se le puede matar (es lo último que queda por
// ofender) ni parar con el escudo: se le esquiva hasta que se canse, y cansado sigue a quien lo llame.
import { Fiera, FIERAS } from './jabali.js';
import { Vaca } from '../personajes/fieras.js';
import { limita, acerca, acercaAng, difAng } from '../nucleo/mates.js';
const hyp = Math.hypot, rnd = Math.random;
Object.assign(FIERAS, { toro: { nombre: 'El toro del Sol', vida: 420, corre: 4.4, carga: 11.2, dano: 30, tam: 1.72, testa: 0.24, duro: true, jefe: false } });
const PUNTA = 0.46; // de la frente a la punta de cada cuerno, sin escalar

export class ToroSol extends Fiera {
  constructor(J, op) { super(J, { tipo: 'toro', capa: 3, ...op }); this.per.nombre = 'toro'; this.furia = op.furia ?? 1; this.fuegos = []; this.cd = 1.5; const L = J.M.fuego.lista; this.cue = [1, -1].map((s) => ({ s, x: 0, y: 0, z: 0, tam: 0.30, tipo: 'mano', luz: { on: true }, enc: 1 })); L.push(...this.cue); J.M.fuego.refresca(); this.luz = { x: 0, y: 0, z: 0, f: 9, on: true, dia: true }; J.lucesDin.push(this.luz); this.lleva(); }
  crea(tam, capa) { return new Vaca(tam, capa, { iri: '#ffb52e', bravo: true }); }
  suena(n, vol = 0.8, tono = 1) { const p = this.p, q = { bufido: ['bufido', 0.75], gruno: ['bufido', 0.6], chillido: ['mugido', 0.8] }[n] || [n, 1]; this.J.son.toca(q[0], { x: p.x, y: p.y + 1.5, z: p.z, vol, tono: q[1] * tono, ref: 9, max: 110 }); }
  cabeza() { return this.punto(4, 0, 1.06, 0.72); } ojos() { return this.p.y + 1.05 * this.tam; }
  bultos() { const a = this.punto(1, 0, 0.78, 0.26), b = this.punto(0, 0, 0.80, -0.34); a.r = 0.34 * this.tam; b.r = 0.32 * this.tam; return [a, b]; }
  cuerno(s, o) { const c = this.cu, v = this.punto(4, s * 0.30, 1.50, 0.60); void c; o.x = v.x; o.y = v.y; o.z = v.z; return o; }
  lleva() { const F = this.J.M.fuego; for (const q of this.cue) { this.cuerno(q.s, q); F.mueve(q); } const [a, b] = this.cue; this.luz.x = (a.x + b.x) / 2; this.luz.y = (a.y + b.y) / 2 + 0.2; this.luz.z = (a.z + b.z) / 2; }
  // Un trozo de hierba ardiendo, que se apaga solo
  prende(x, z, tam = 0.9) { const { J } = this, y = J.M.altura(x, z), f = { x, y: y + 0.18, z, tam, tipo: 'hoguera', luz: { on: true }, enc: 0.4 }; J.M.fuego.lista.push(f); J.M.fuego.refresca(); this.fuegos.push({ f, t: 8.5 }); if (this.fuegos.length > (J.cal.rango < 1 ? 5 : 9)) this.apaga(this.fuegos.shift()); J.son.toca('encender', { x, y, z, vol: 0.7, ref: 6 }); }
  apaga(q) { const L = this.J.M.fuego.lista, i = L.indexOf(q.f); if (i >= 0) L.splice(i, 1); this.J.M.fuego.refresca(); }
  paso(dt) { super.paso(dt); if (this.quitado) return; this.lleva(); for (const q of [...this.fuegos]) { q.t -= dt; if (q.t < 0.8) q.f.luz.on = false; if (q.t < 0) { this.fuegos.splice(this.fuegos.indexOf(q), 1); this.apaga(q); } } }
  quita() { for (const q of this.fuegos) this.apaga(q); this.fuegos = []; const L = this.J.M.fuego.lista; for (const q of this.cue) { const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); } this.J.M.fuego.refresca(); const k = this.J.lucesDin.indexOf(this.luz); if (k >= 0) this.J.lucesDin.splice(k, 1); super.quita(); }
  get cansado() { return this.furia <= 0.02; }
  baja(k) { const a = this.furia; this.furia = limita(this.furia - k); if (a > 0.02 && this.cansado) this.op.alCansar?.(this); }
  // Odiseo golpea el escudo y lo llama: baja la cabeza y va
  cita() { if (!['mide', 'derrapa'].includes(this.modo) && this.modo !== 'mira') return false; this.bl = this.J.jug; this.tBl = 6; this.escarba(); return true; }
  escarba() { this.pon('escarba'); this.cu.lado = this.lado; this.cu.haz('escarba'); this.suena('bufido', 1); }
  m_mide(dt) {
    const { J, k } = this, b = this.bl; this.cu.cabQ = 0.25; if (!b || !b.vivo) { this.frena(dt); return; } const { d, a } = this.haciaBl(), des = difAng(this.g, a); this.cu.giraQ = limita(des, -0.9, 0.9);
    if (d < 1.75 * this.tam && this.cdC <= 0 && Math.abs(des) < 0.9 && this.visto > 0) { this.pon('cornada'); this.dio = false; this.cu.lado = des > 0 ? 1 : -1; this.cu.haz('cornea'); this.suena('bufido', 1, 1.2); return; }
    const lej = this.cansado ? 7.5 : 9; if (d > 24 || !(this.visto > 0)) { this.miraA = false; this.anda(b.p.x, b.p.z, k.corre, dt, 5, b.p.y); return; }
    if (!this.cansado && this.cd <= 0 && d > 5 && Math.abs(b.p.y - this.p.y) < 1.8) { this.escarba(); J.hud.pista('toro9'); return; }
    if (this.cansado) { if (d > lej) { this.anda(b.p.x, b.p.z, 2.3, dt, lej - 1, b.p.y); } else { this.frena(dt); this.g = acercaAng(this.g, a, 2.4, dt); if (d < 4.5 && this.tM > 1.2) this.escarba(); } return; }
    if (!this.meta || this.tM > 2.4 || hyp(this.meta[0] - this.p.x, this.meta[1] - this.p.z) < 1.2) { this.tM = 0; if (rnd() < 0.3) this.lado *= -1; const r = 9 + rnd() * 3, g = a + Math.PI + this.lado * (0.5 + rnd() * 0.5), n = J.nav.cerca(b.p.x + Math.sin(g) * r, b.p.z + Math.cos(g) * r, this.p.y, 5); this.meta = n >= 0 ? J.nav.xz(n) : [this.op.x, this.op.z]; this.ruta = null; } this.anda(this.meta[0], this.meta[1], d < 5 ? k.corre : 3.2, dt, 1, this.p.y);
  }
  m_escarba(dt) {
    const b = this.bl; this.frena(dt, 14); this.cu.cabQ = 0.7; this.cu.oreQ = 1; this.cu.giraQ = 0; if (!b || !b.vivo) { this.pon('mide'); return; } const { d, a } = this.haciaBl(), va = this.g; this.g = acercaAng(this.g, a, 5, dt); this.giro = difAng(va, this.g) / dt; if (rnd() < dt * 9) this.J.fx.polvo(this.p.x + Math.sin(this.g) * 0.5, this.p.y, this.p.z + Math.cos(this.g) * 0.5, 2, 1); if (this.tM < 1.05 / (this.J.dif.ritmo || 1)) return;
    this.dados.clear(); this.pon('embiste'); this.recorre = d + 7; this.dF = 0; this.dado = false; this.suena('chillido', 1, 0.9);
  }
  m_embiste(dt) { super.m_embiste(dt); if (this.modo !== 'embiste') { this.pasada(); return; } this.dF += hyp(this.vx, this.vz) * dt; if (this.dF > 3.4 && !this.cansado) { this.dF = 0; this.prende(this.p.x, this.p.z, 0.75 + rnd() * 0.25); } }
  // Ha pasado de largo: si no ha dado a nadie, se cansa
  pasada() { if (this.dado || this.contada_) return; this.J.cuenta.pases9 = (this.J.cuenta.pases9 || 0) + 1; this.baja(0.25); this.op.alPasar?.(this); }
  topa(q, s, c) {
    const { J, k } = this, mio = q === J.jug, r = q.hiere(k.dano * (mio ? J.dif.dano : 0.9), this.p, 'romper', this); if (r === 'esquiva') { if (mio) this.dados.delete(q); return false; } this.dado = true; J.son.toca('bulto', { x: q.p.x, y: q.p.y + 0.8, z: q.p.z, vol: 1, tono: 0.7 }); if (!mio) return false;
    if (r !== 'golpe') { J.hud.aviso('No hay escudo que lo pare: apártate', 2); q.vida = Math.max(1, q.vida - 9); q.dano = 0.5; } q.tiembla(0.15); q.v.x += s * 8; q.v.z += c * 8; if (q.vivo) { q.v.y = 3; q.suelo = false; } this.cu.lado = rnd() < 0.5 ? 1 : -1; this.cu.haz('cornea', 1.5); return false;
  }
  m_cornada(dt) { const b = this.bl; if (b && this.tM < 0.25) this.g = acercaAng(this.g, this.haciaBl().a, 6, dt); this.frena(dt, 8); if (!this.dio && this.tM > 0.30) { this.dio = true; if (b?.vivo) { const { d, a } = this.haciaBl(); if (d < 1.75 * this.tam && Math.abs(difAng(this.g, a)) < 0.9) { b.hiere(this.k.dano * 0.6 * (b === this.J.jug ? this.J.dif.dano : 0.8), this.p, 'golpe', this); } } } if (this.tM > 0.75) { this.cdC = 1.8 + rnd(); this.cd = Math.max(this.cd, 0.8); this.meta = null; this.pon('mide'); } }
  // Contra un muro o un árbol
  choca() { super.choca(); this.vendido = 0; this.cu.haz('tropieza', 0.7); if (!this.dado) this.baja(0.34); this.contada_ = true; this.J.luego(0.5, () => { this.contada_ = false; }); this.op.alChocar?.(this); }
  aturde(s) { this.pon('aturdido'); this.dAt = s; this.vendido = 0; this.vx *= 0.15; this.vz *= 0.15; this.suena('chillido', 1, 0.8); }
  // Herirlo no sirve de nada: lo enfurece, y si se le mata se acaba todo
  recibe(dano, x, z, op = {}) { const { J } = this; if (this.estado !== 'combate' || op.escudazo || op.arcazo) return; const v = this.vida; super.recibe(Math.min(dano, 60), x, z, { ...op, pesado: false }); if (this.vida >= v) return; this.heridas = (this.heridas || 0) + 1; this.vendido = 0; const c = this.cansado; this.furia = limita(this.furia + 0.25); this.op.alHerir?.(this, c); void J; }
  rematado() { } preso() { }
}
void [acerca, PUNTA];
