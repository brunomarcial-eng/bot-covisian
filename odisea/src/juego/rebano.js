// El ganado del cíclope: mastines que guardan el redil y carneros enormes que pastan, siguen al pastor y cargan con un hombre debajo.
import * as THREE from '../../vendor/three.min.js';
import { Mastin, Carnero } from '../personajes/rebano.js';
import { Fiera } from './jabali.js';
import { Andante } from './andante.js';
import { limita, mezcla, acerca, acercaAng, difAng } from '../nucleo/mates.js';
const az = (k) => (Math.random() - 0.5) * k, hyp = Math.hypot;

// ------------------------------------------------------------------ mastín: rodea, gruñe, salta al cuello y vuelve a rodear.
// Se le ve venir (se agacha y gruñe) y el escudo lo tira al suelo. Con la espada cae de dos golpes.
export class Perro extends Fiera {
  constructor(J, op) { super(J, { tipo: 'mastin', ...op }); this.per.nombre = 'mastin'; this.cd = 0.6 + Math.random() * 1.4; if (op.calma) { this.echado = op.echado ?? true; if (this.echado) this.cu.ech = 1; } }
  crea(tam, capa) { return new Mastin(tam, capa); }
  cabeza() { return this.punto(4, 0, 0.80, 0.60); } ojos() { return this.p.y + 0.84 * this.tam; } escalaY() { return 0.55; }
  bultos() { const a = this.punto(1, 0, 0.62, 0.22), b = this.punto(0, 0, 0.62, -0.24); a.r = 0.22 * this.tam; b.r = 0.19 * this.tam; return [a, b]; }
  hueco(nx, nz) { return (0.66 + 0.55 * Math.abs(nx * Math.sin(this.g) + nz * Math.cos(this.g))) * this.tam; }
  suena(n, vol = 0.8, tono = 1) { const q = { bufido: ['ladrido', 0.9], gruno: ['gruno', 1.35], chillido: ['ladrido', 1.5] }[n] || [n, 1], p = this.p; this.J.son.toca(q[0], { x: p.x, y: p.y + 0.6, z: p.z, vol, tono: q[1] * tono, ref: 5, max: 70 }); }
  oye(x, z) { if (this.modo === 'hoza' && hyp(x - this.p.x, z - this.p.z) < 14) this.despierta(); }
  despierta() { if (this.estado === 'muerto' || this.modo !== 'hoza') return; const { J, p } = this; super.despierta(); this.cu.echQ = 0; this.cu.haz('ladra'); J.luego(0.45, () => { if (this.vivo) { this.cu.haz('ladra'); this.suena('ladrido', 1, 1.1); } }); this.op.aviso?.(this); J.ruido?.(p.x, p.y, p.z, 16, 'ladrido'); }
  // Tranquilo: echado junto al redil o dando vueltas con el hocico en el suelo
  m_hoza(dt) { if (!this.echado) { super.m_hoza(dt); return; } this.cu.echQ = 1; this.cu.cabQ = 0.55; this.frena(dt); const b = this.bl; if (b && b.vivo && this.haciaBl().d < (this.op.oido || 9) * (b.agachado ? 0.55 : 1) && this.visto > 0) this.despierta(); }
  m_mide(dt) {
    const { J, k } = this, b = this.bl; this.cu.echQ = 0; this.cu.cabQ = 0.35; if (!b || !b.vivo) { this.frena(dt); this.cu.giraQ = 0; return; } const { d, a } = this.haciaBl(), des = difAng(this.g, a); this.cu.giraQ = limita(des, -0.9, 0.9);
    if (d < 1.75 && this.cdC <= 0 && Math.abs(des) < 0.9 && this.visto > 0) { this.pon('cornada'); this.dio = false; this.cu.haz('muerde', 1.15); this.suena('gruno', 1, 1.1); return; }
    if (d > 15 || !(this.visto > 0)) { this.miraA = false; this.anda(b.p.x, b.p.z, k.corre, dt, 3.5, b.p.y); return; }
    if (this.cd <= 0 && d > 2.6 && d < 6.4 && this.turno(b) && Math.abs(b.p.y - this.p.y) < 1.2) { this.pon('escarba'); this.cu.haz('grune'); this.suena('gruno', 1); if (b === J.jug) J.hud.pista('mastin'); return; }
    if (!this.meta || this.tM > 1.5 || hyp(this.meta[0] - this.p.x, this.meta[1] - this.p.z) < 0.8) { this.tM = 0; if (Math.random() < 0.3) this.lado *= -1; const r = 4.2 + Math.random() * 1.4, g = a + Math.PI + this.lado * (0.8 + Math.random() * 0.5), n = J.nav.cerca(b.p.x + Math.sin(g) * r, b.p.z + Math.cos(g) * r, this.p.y, 4); this.meta = n >= 0 ? J.nav.xz(n) : [this.op.x, this.op.z]; this.ruta = null; }
    this.anda(this.meta[0], this.meta[1], d < 3 ? k.corre : 3.4, dt, 0.7, this.p.y);
  }
  // Se agacha y gruñe: es el aviso
  m_escarba(dt) { const { J } = this, b = this.bl; this.frena(dt, 14); this.cu.cabQ = 0.5; this.cu.oreQ = 1; this.cu.giraQ = 0; if (!b || !b.vivo) { this.cu.accion = null; this.pon('mide'); return; } const { a } = this.haciaBl(), va = this.g; this.g = acercaAng(this.g, a, 7, dt); this.giro = difAng(va, this.g) / dt; if (this.tM < 0.72 / (J.dif.ritmo || 1)) return; this.dados.clear(); this.pon('embiste'); this.cu.haz('salta', 1.25); this.suena('ladrido', 1, 0.9); }
  m_embiste(dt) {
    const { J, k, p } = this, b = this.bl; this.cu.cabQ = 0; const s0 = this.g, t = this.tM; if (b && b.vivo && t < 0.20) this.g = acercaAng(this.g, this.haciaBl().a, 9, dt); this.giro = difAng(s0, this.g) / dt; const v = t < 0.17 ? 1 : t < 0.66 ? k.carga : mezcla(k.carga, 2, limita((t - 0.66) / 0.2, 0, 1)), s = Math.sin(this.g), c = Math.cos(this.g); this.vx = s * v; this.vz = c * v;
    if (t > 0.17 && t < 0.70) for (const q of [J.jug, ...J.tropa.l]) { if (this.dados.has(q) || !q.vivo || q.estado === 'guion' || Math.abs(q.p.y - p.y) > 1.3) continue; const dx = q.p.x - p.x, dz = q.p.z - p.z, f = dx * s + dz * c, l = Math.abs(dx * c - dz * s); if (f < 0 || f > 1.15 || l > 0.55) continue; this.dados.add(q); if (this.topa(q, s, c)) return; }
    if (t > 0.86) { this.cd = 1.5 + Math.random() * 1.8; this.pon('derrapa'); }
  }
  topa(q, s, c) {
    const { J, k } = this, mio = q === J.jug, r = q.hiere(k.dano * (mio ? J.dif.dano : 0.8), this.p, 'golpe', this); if (r === 'esquiva') { if (mio && q.tInv > 0) { this.dados.delete(q); if (!this.contada) { this.contada = true; J.cuenta.esquivas++; J.luego(1, () => { this.contada = false; }); } } return false; }
    if (r === 'parada' || r === 'bloqueo') { J.son.toca('bulto', { x: q.p.x, y: q.p.y + 0.9, z: q.p.z, vol: 1, tono: 1.1 }); this.vx = -s * 3; this.vz = -c * 3; this.aturde(r === 'parada' ? 2.6 : 1.5); if (mio) J.hud.pista('remata'); return true; } // rebota en el escudo
    J.son.toca('carne', { x: q.p.x, y: q.p.y + 0.9, z: q.p.z, vol: 1 }); if (mio) { q.tiembla(0.07); q.v.x += s * 2.6; q.v.z += c * 2.6; } else { q.vx += s * 2.5; q.vz += c * 2.5; } this.vx *= 0.2; this.vz *= 0.2; this.cd = 1.8 + Math.random() * 1.6; this.pon('derrapa'); return true;
  }
  m_cornada(dt) { const b = this.bl; if (b && this.tM < 0.22) this.g = acercaAng(this.g, this.haciaBl().a, 8, dt); const f = this.tM > 0.16 && this.tM < 0.34 ? 3 : 0; this.vx = acerca(this.vx, Math.sin(this.g) * f, 14, dt); this.vz = acerca(this.vz, Math.cos(this.g) * f, 14, dt); if (!this.dio && this.tM > 0.27) { this.dio = true; if (b && b.vivo) { const { d, a } = this.haciaBl(); if (d < 1.7 && Math.abs(difAng(this.g, a)) < 0.9 && Math.abs(b.p.y - this.p.y) < 1.1) { const r = b.hiere(this.k.dano * 0.7 * (b === this.J.jug ? this.J.dif.dano : 0.7), this.p, 'golpe', this); if (r === 'parada') { this.aturde(1.8); return; } } } } if (this.tM > 0.62) { this.cdC = 1.4 + Math.random(); this.meta = null; this.pon('mide'); } }
  aturde(s) { this.pon('aturdido'); this.dAt = s; this.vendido = s - 0.1; this.cu.accion = null; this.cu.haz('herido', 0.8); this.suena('chillido', 0.9); }
  choca() { this.aturde(1.2); this.J.son.toca('bulto', { x: this.p.x, y: this.p.y + 0.5, z: this.p.z, vol: 0.8, tono: 1.1 }); }
  preso() { super.preso(); this.cu.accion = null; this.cu.haz('herido', 0.4); }
}

// ------------------------------------------------------------------ carnero: no pelea. Pasta en su zona, sigue una senda o espera atado.
export class Res extends Andante {
  constructor(J, op) {
    super(); this.J = J; this.op = op; this.tam = op.tam || 1.45; this.cu = this.crea(this.tam, op.capa ?? Math.floor(Math.random() * 4)); J.M.escena.add(this.cu.raiz); this.p = { x: op.x, y: op.y ?? J.M.altura(op.x, op.z), z: op.z }; this.g = op.g ?? Math.random() * 6.28; this.vx = this.vz = 0; this.estado = 'pasta'; this.bando = 'r'; this.t = Math.random() * 9; this.tRuta = 0; this.espera = Math.random() * 4; this.tB = 3 + Math.random() * 12; this.senda = null; this.fu = 0; this.p.y = this.sueloEn(this.p.x, this.p.z, this.p.y); this.coloca();
    if (op.echado) { this.cu.ech = this.cu.echQ = 1; this.echado = true; }
  }
  crea(tam, capa) { return new Carnero(tam, capa); }
  coloca() { const r = this.cu.raiz; r.position.set(this.p.x, this.p.y, this.p.z); r.rotation.order = 'YXZ'; r.rotation.set(this.in || 0, this.g, 0); }
  quita() { this.quitado = true; this.cu.quita(); }
  bala(vol = 0.8) { const p = this.p; this.J.son.toca('balido', { x: p.x, y: p.y + 1.1, z: p.z, vol, tono: 0.72 + Math.random() * 0.2, ref: 6, max: 60 }); this.cu.bocaQ = 1; this.tBo = 0.5; }
  sigue(P, vel = 1.1, fin = null) { this.senda = P.map((q) => [...q]); this.is = 0; this.vs = vel; this.fin = fin; this.estado = 'sigue'; this.cu.echQ = 0; this.echado = false; }
  asusta(x, z) { if (this.estado !== 'pasta' || this.echado) return; const d = hyp(this.p.x - x, this.p.z - z) || 1; if (d > 9) return; this.susto = 1.6; this.hu = [this.p.x + (this.p.x - x) / d * 5, this.p.z + (this.p.z - z) / d * 5]; }
  paso(dt) {
    const { J, p, cu } = this; this.t += dt; if ((this.tB -= dt) < 0) { this.tB = 9 + Math.random() * 18; this.bala(0.6); } if (this.tBo > 0 && (this.tBo -= dt) <= 0) cu.bocaQ = 0; const g0 = this.g; cu.oreQ = 0;
    if (this.estado === 'sigue') { cu.cabQ = 0.12; const q = this.senda[this.is], dx = q[0] - p.x, dz = q[1] - p.z, d = hyp(dx, dz), para = this.para?.(this) || 0; if (para) this.frena(dt, 5); else { const v = this.vs * (q[2] || 1); this.g = acercaAng(this.g, Math.atan2(dx, dz), 2.6, dt); this.vx = acerca(this.vx, Math.sin(this.g) * v, 4, dt); this.vz = acerca(this.vz, Math.cos(this.g) * v, 4, dt); } if (d < 0.7 && ++this.is >= this.senda.length) { this.estado = 'pasta'; this.senda = null; this.op.x = p.x; this.op.z = p.z; const f = this.fin; this.fin = null; f?.(this); } }
    else if (this.estado === 'pasta') {
      if (this.echado) { this.frena(dt); cu.cabQ = 0.05; cu.echQ = 1; } else if (this.susto > 0) { this.susto -= dt; cu.cabQ = -0.3; const n = J.nav.cerca(this.hu[0], this.hu[1], p.y, 3); if (n >= 0) this.anda(...J.nav.xz(n), 3.6, dt, 0.8, p.y); else this.susto = 0; }
      else if (this.espera > 0) { this.espera -= dt; this.frena(dt, 5); cu.cabQ = this.come ? 1.35 : 0.1; } else { cu.cabQ = 0.5; const r = this.op.r ?? 3; if (!this.meta) this.meta = [this.op.x + az(2 * r), this.op.z + az(2 * r)]; this.tMe = (this.tMe || 0) + dt; if (this.anda(...this.meta, 0.7, dt, 0.7, p.y) || this.sinRuta || this.tMe > 10) { this.meta = null; this.tMe = 0; this.espera = 4 + Math.random() * 9; this.come = Math.random() < 0.7; } }
    } else { this.frena(dt, 6); cu.cabQ = this.estado === 'atado' ? 0.15 : 0.05; }
    if (this.estado !== 'fijo') { const v = hyp(this.vx, this.vz); if (v > 0.02) { p.x += this.vx * dt; p.z += this.vz * dt; if (this.estado !== 'sigue') J.col.empuja(p, 0.55, 1.1, 0.5); } const h = this.sueloEn(p.x, p.z, p.y), s = Math.sin(this.g) * 0.6, k = Math.cos(this.g) * 0.6; p.y = acerca(p.y, h, 12, dt); this.in = acerca(this.in || 0, limita(Math.atan2(this.sueloEn(p.x - s, p.z - k, p.y) - this.sueloEn(p.x + s, p.z + k, p.y), 1.2), -0.45, 0.45), 7, dt); }
    this.coloca(); const c = J.cam.position; this.dc = hyp(c.x - p.x, c.z - p.z); cu.detalle(this.dc); if (this.dc > 45) { this.alt = !this.alt; if (this.alt) return; dt *= 2; } const v = this.vx * Math.sin(this.g) + this.vz * Math.cos(this.g); cu.paso(dt, v, dt > 0 ? limita(difAng(g0, this.g) / dt, -3, 3) : 0); const f = Math.floor(cu.f * 4); if (f !== this.fu && v > 0.3) { this.fu = f; if (this.dc < 14) J.son.toca('paso_tierra', { x: p.x, y: p.y, z: p.z, vol: 0.35, tono: 0.9, ref: 2.5 }); }
  }
  // Empuja a quien camina: un carnero de estos no se aparta por nadie
  aparta(q, r = 0.35) { if (this.sinCuerpo || Math.abs(q.y - this.p.y) > 1.3) return; const s = Math.sin(this.g), c = Math.cos(this.g); for (const k of [0.42, -0.36]) { const dx = q.x - this.p.x - s * k * this.tam, dz = q.z - this.p.z - c * k * this.tam, d = hyp(dx, dz), D = 0.40 * this.tam + r * 0.8; if (d < D && d > 0.001) { q.x += dx / d * (D - d); q.z += dz / d * (D - d); } } }
}
void THREE;
