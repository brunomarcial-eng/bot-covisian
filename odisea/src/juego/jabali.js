// El jabalí de la isla: hoza, mide, escarba y embiste en línea recta. No sabe girar: se le esquiva de lado,
// y si se estampa contra un árbol o contra un escudo bien puesto queda aturdido y vendido.
import * as THREE from '../../vendor/three.min.js';
import { Jabali as Cuerpo } from '../personajes/jabali.js';
import { Andante } from './andante.js';
import { iluminaPersonaje } from './guardia.js';
import { limita, mezcla, acerca, acercaAng, difAng } from '../nucleo/mates.js';

export const FIERAS = {
  jabali: { nombre: 'Jabalí', vida: 92, corre: 4.3, carga: 9.0, dano: 24, tam: 1, testa: 0.17 },
  macho: { nombre: 'Jabalí viejo', vida: 330, corre: 4.0, carga: 9.8, dano: 34, tam: 1.34, testa: 0.20, duro: true },
  mastin: { nombre: 'Mastín', vida: 60, corre: 5.4, carga: 8.6, dano: 15, tam: 1.15, testa: 0.15 },
};
const _v = new THREE.Vector3(), az = (k) => (Math.random() - 0.5) * k;
let sem = 1;
export class Fiera extends Andante {
  constructor(J, op) {
    super(); const F = FIERAS[op.tipo]; this.J = J; this.op = op; this.tipo = op.tipo; this.id = 'f' + sem++; this.bando = 't'; this.nombre = F.nombre; this.k = { ...F, alcance: 1.6, escudo: 0, paso: 0.60 * F.tam, animal: true }; this.tam = F.tam * (op.tam || 1); this.cu = this.crea(this.tam, op.capa ?? sem); J.M.escena.add(this.cu.raiz);
    const M = this.cu.M; this.per = { nombre: op.tipo, raiz: this.cu.raiz, mat: this.cu.mat, armas: [], esq: { huesos: M.map((m) => ({ matrix: m })) }, u: { uSangre: this.cu.mat.userData.u.uSangre, uFlash: { value: 0 } }, detalle() {} }; this.ani = { enCurso: null, foco: null, haz() {}, habla() {}, grita() {}, impulso() {}, postura() {} }; // lo justo para que flechas, remates e interfaz lo traten como a uno más
    this.cdC = 0; this.p = { x: op.x, y: op.y ?? J.M.altura(op.x, op.z), z: op.z }; this.g = op.g ?? Math.random() * 6.28; this.vx = this.vz = 0; this.vida = this.k.vida; this.estado = op.estado || 'combate'; this.modo = op.calma ? 'hoza' : 'mide'; this.t = 0; this.tM = 0; this.cd = 1 + Math.random() * 1.6; this.det = op.calma ? 0 : 1; this.tVe = 0; this.tBl = 0; this.tRuta = 0; this.bl = null; this.visto = 0; this.lado = Math.random() < 0.5 ? 1 : -1; this.dados = new Set(); this.fu = 0; this.tGr = Math.random() * 3; this.uls = { x: op.x, y: this.p.y, z: op.z }; this.giro = 0;
    this.p.y = this.sueloEn(this.p.x, this.p.z, this.p.y); this.coloca();
  }
  crea(tam, capa) { return new Cuerpo(tam, capa); }
  coloca() { const r = this.cu.raiz; r.position.set(this.p.x, this.p.y, this.p.z); r.rotation.y = this.g; }
  punto(h, x, y, z) { this.cu.sobre(h, x, y, z, _v).multiplyScalar(this.tam); const s = Math.sin(this.g), k = Math.cos(this.g); return { x: this.p.x + _v.x * k + _v.z * s, y: this.p.y + _v.y, z: this.p.z - _v.x * s + _v.z * k }; }
  cabeza() { return this.punto(4, 0, 0.70, 0.68); } ojos() { return this.p.y + 0.86 * this.tam; } escalaY() { return 0.6; }
  bultos() { const a = this.punto(1, 0, 0.67, 0.16), b = this.punto(0, 0, 0.66, -0.32); a.r = 0.30 * this.tam; b.r = 0.27 * this.tam; return [a, b]; }
  cual(p) { const s = Math.sin(this.g), k = Math.cos(this.g); return (p.x - this.p.x) * s + (p.z - this.p.z) * k > -0.08 ? 1 : 0; } // qué hueso se lleva la flecha
  hueco(nx, nz) { return (0.72 + 0.62 * Math.abs(nx * Math.sin(this.g) + nz * Math.cos(this.g))) * this.tam; } // a qué distancia ponerse para rematarlo
  quita() { this.quitado = true; this.cu.quita(); }
  oye() {} di() {} alerta() { if (this.modo === 'hoza') this.despierta(); } despierta() { if (this.estado === 'muerto' || this.modo !== 'hoza') return; this.pon('mide'); this.det = 1; this.cd = 0.5 + Math.random() * 1.4; this.suena('bufido', 1); for (const g of this.J.guardias) if (g !== this && g.modo === 'hoza' && Math.hypot(g.p.x - this.p.x, g.p.z - this.p.z) < 12) this.J.luego(0.2 + Math.random() * 0.5, () => g.despierta()); }
  suena(n, vol = 0.8, tono = 1) { const p = this.p; this.J.son.toca(n, { x: p.x, y: p.y + 0.6, z: p.z, vol, tono: tono / Math.pow(this.tam, 0.9), ref: 4.5, max: 60 }); }
  pon(m) { this.modo = m; this.tM = 0; this.ruta = null; this.tRuta = 0; }

  paso(dt) {
    const { J } = this; this.t += dt; if (this.estado === 'muerto') { this.muerto(dt); return; } if (this.estado === 'guion') { this.control?.(this, dt); this.mueve(dt, false); return; } if (this.estado === 'preso') { this.frena(dt, 20); this.mueve(dt); return; }
    this.tM += dt; this.cd -= dt; this.cdC -= dt; this.tVe -= dt; this.tBl -= dt; this.tVida -= dt; if (this.vendido > 0) this.vendido -= dt; if ((this.tGr -= dt) <= 0) { this.tGr = 1.6 + Math.random() * 3.4; if (this.modo !== 'embiste') this.suena('gruno', this.modo === 'hoza' ? 0.45 : 0.8, 0.9 + Math.random() * 0.3); }
    if ((!this.bl || !this.bl.vivo || this.tBl <= 0) && this.modo !== 'embiste') { this.tBl = 1.4 + Math.random(); this.bl = J.batalla ? J.tropa.paraTroyano(this) : J.jug; } this.visto = this.veBlanco(); if (this.visto > 0) Object.assign(this.uls, this.bl.p); this.cu.oreQ = 0; this.cu.bocaQ = 0; this['m_' + this.modo](dt); this.mueve(dt);
  }
  haciaBl() { const b = this.bl, dx = b.p.x - this.p.x, dz = b.p.z - this.p.z; return { d: Math.hypot(dx, dz) || 1, a: Math.atan2(dx, dz) }; }
  // Tranquilo: revuelve la tierra con la jeta y cambia de sitio
  m_hoza(dt) { const b = this.bl, o = this.op; this.cu.cabQ = this.espera > 0 ? 2.1 : 0.9; if (b && b.vivo && this.haciaBl().d < (o.oido || 12) && this.visto > 0) { this.despierta(); return; } if (this.espera > 0) { this.espera -= dt; this.frena(dt); if (Math.random() < dt * 2) this.J.fx.polvo(this.p.x + Math.sin(this.g) * 0.95 * this.tam, this.p.y, this.p.z + Math.cos(this.g) * 0.95 * this.tam, 1, 0.3); return; } if (!this.meta) this.meta = [o.x + az(7), o.z + az(7)]; if (this.anda(...this.meta, 0.9, dt, 0.6) || this.sinRuta || this.tM > 9) { this.meta = null; this.tM = 0; this.espera = 2 + Math.random() * 4; } }
  // Le da vueltas al trote hasta que tiene sitio y turno
  m_mide(dt) {
    const { J, k } = this, b = this.bl; this.cu.cabQ = 0.25; if (!b || !b.vivo) { this.frena(dt); this.cu.giraQ = 0; return; } const { d, a } = this.haciaBl(); this.cu.giraQ = limita(difAng(this.g, a), -0.9, 0.9); if (d < 2.0 * this.tam && this.cdC <= 0 && Math.abs(difAng(this.g, a)) < 1.0 && this.visto > 0) { this.pon('cornada'); this.dio = false; this.cu.lado = difAng(this.g, a) > 0 ? 1 : -1; this.cu.haz('cornada'); this.suena('gruno', 1, 1.2); return; }
    if (d > 16 || !(this.visto > 0)) { this.miraA = false; this.anda(b.p.x, b.p.z, k.corre, dt, this.visto > 0 ? 5 : 1, b.p.y); return; } /* si no lo ve, sigue hasta dar con él */
    if (this.cd <= 0 && d > 3.6 && this.turno(b) && Math.abs(b.p.y - this.p.y) < 1.4) { this.pon('escarba'); this.cu.lado = this.lado; this.cu.haz('escarba'); this.suena('bufido', 1); if (b === J.jug) J.hud.pista('jabali'); return; }
    if (!this.meta || this.tM > 2.2 || Math.hypot(this.meta[0] - this.p.x, this.meta[1] - this.p.z) < 1) { this.tM = 0; if (Math.random() < 0.25) this.lado *= -1; const r = 7 + Math.random() * 2.5, g = a + Math.PI + this.lado * (0.7 + Math.random() * 0.5), n = J.nav.cerca(b.p.x + Math.sin(g) * r, b.p.z + Math.cos(g) * r, this.p.y, 5); this.meta = n >= 0 ? J.nav.xz(n) : [this.op.x, this.op.z]; this.ruta = null; }
    this.anda(this.meta[0], this.meta[1], d < 4 ? k.corre : 2.9, dt, 0.8, this.p.y);
  }
  turno(b) { let n = 0; for (const g of this.J.guardias) if (g !== this && g.k.animal && g.vivo && (g.modo === 'escarba' || g.modo === 'embiste') && (g.bl === b || b === this.J.jug)) n++; return n < 1; }
  m_escarba(dt) { const { J, k } = this, b = this.bl; this.frena(dt, 14); this.cu.cabQ = 0.7; this.cu.oreQ = 1; this.cu.giraQ = 0; if (!b || !b.vivo) { this.cu.accion = null; this.pon('mide'); return; } const { a } = this.haciaBl(), va = this.g; this.g = acercaAng(this.g, a, 5.5, dt); this.giro = difAng(va, this.g) / dt; if (Math.random() < dt * 9) J.fx.polvo(this.p.x + Math.sin(this.g) * 0.2, this.p.y, this.p.z + Math.cos(this.g) * 0.2, 2, 0.8); if (this.tM < 1.0 / (J.dif.ritmo || 1)) return;
    const v = b.v || { x: 0, z: 0 }, t = Math.hypot(b.p.x - this.p.x, b.p.z - this.p.z) / k.carga * 0.55; this.g = acercaAng(this.g, Math.atan2(b.p.x + v.x * t - this.p.x, b.p.z + v.z * t - this.p.z), 99, 1); this.dados.clear(); this.pon('embiste'); this.recorre = Math.hypot(b.p.x - this.p.x, b.p.z - this.p.z) + 5.5; this.suena('chillido', 0.9, 0.8); }
  m_embiste(dt) {
    const { J, k, p } = this, b = this.bl; this.cu.cabQ = 1; this.cu.oreQ = 1; this.cu.giraQ = 0; const v = Math.min(k.carga, 3 + this.tM * 17), s0 = this.g; if (b && b.vivo && this.tM < 0.75) { const { d, a } = this.haciaBl(); if (d > 2.4 && Math.abs(difAng(this.g, a)) < 0.7) this.g += limita(difAng(this.g, a), -1, 1) * Math.min(1, 1.5 * dt); } this.giro = difAng(s0, this.g) / dt; const s = Math.sin(this.g), c = Math.cos(this.g); this.vx = s * v; this.vz = c * v; this.recorre -= v * dt; if (Math.random() < dt * 14) J.fx.polvo(p.x - s * 0.4, p.y, p.z - c * 0.4, 1, 0.9);
    for (const q of [J.jug, ...J.tropa.l]) { if (this.dados.has(q) || !q.vivo || q.estado === 'guion' || Math.abs(q.p.y - p.y) > 1.2) continue; const dx = q.p.x - p.x, dz = q.p.z - p.z, f = dx * s + dz * c, l = Math.abs(dx * c - dz * s); if (f < 0 || f > 1.22 * this.tam + 0.1 || l > 0.50 * this.tam + 0.12) continue; this.dados.add(q); if (this.topa(q, s, c)) return; }
    if (this.recorre <= 0 || this.tM > 2.4) { this.pon('derrapa'); this.cd = (k.duro ? 0.9 : 1.6) + Math.random() * 1.8; }
  }
  // Contra alguien. true si lo han parado en seco
  topa(q, s, c) {
    const { J, k } = this, mio = q === J.jug, r = q.hiere(k.dano * (mio ? J.dif.dano : 0.9), this.p, 'romper', this); if (r === 'esquiva') { if (mio) { this.dados.delete(q); if (q.tInv > 0 && !this.contada) { this.contada = true; J.cuenta.esquivas++; J.luego(1, () => { this.contada = false; }); } } return false; }
    J.son.toca('bulto', { x: q.p.x, y: q.p.y + 0.8, z: q.p.z, vol: 1, tono: 0.9 }); if (r === 'parada') { this.aturde(3); J.hud.aviso('Lo has parado en seco', 1.6); J.hud.pista('remata'); return true; } if (mio) { q.tiembla(0.13); const f = r === 'bloqueo' ? 4 : 7; q.v.x += s * f; q.v.z += c * f; if (r === 'golpe' && q.vivo) { q.v.y = 2.6; q.suelo = false; } } else { q.vx += s * 6; q.vz += c * 6; }
    if (r === 'bloqueo') { this.vx *= 0.2; this.vz *= 0.2; this.cu.haz('choque'); this.pon('derrapa'); this.cd = 2 + Math.random(); return true; } this.cu.lado = Math.random() < 0.5 ? 1 : -1; this.cu.haz('cornada', 1.5); return false;
  }
  m_derrapa(dt) { this.frena(dt, 3.6); this.cu.cabQ = 0.1; if (this.tM < 0.5 && Math.random() < dt * 20) this.J.fx.polvo(this.p.x, this.p.y, this.p.z, 2, 1.1); if (this.tM > 0.75) { this.lado *= -1; this.meta = null; this.pon('mide'); } }
  m_cornada(dt) { const b = this.bl; if (b && this.tM < 0.2) this.g = acercaAng(this.g, this.haciaBl().a, 6, dt); const f = this.tM > 0.10 && this.tM < 0.30 ? 3.2 : 0; this.vx = acerca(this.vx, Math.sin(this.g) * f, 14, dt); this.vz = acerca(this.vz, Math.cos(this.g) * f, 14, dt); if (!this.dio && this.tM > 0.26) { this.dio = true; if (b && b.vivo) { const { d, a } = this.haciaBl(); if (d < 1.95 * this.tam && Math.abs(difAng(this.g, a)) < 0.9 && Math.abs(b.p.y - this.p.y) < 1.2) { const r = b.hiere(this.k.dano * 0.6 * (b === this.J.jug ? this.J.dif.dano : 0.8), this.p, 'golpe', this); if (r === 'parada') { this.aturde(2.2); return; } } } } if (this.tM > 0.66) { this.cdC = 1.8 + Math.random(); this.cd = Math.max(this.cd, 1 + Math.random()); this.meta = null; this.pon('mide'); } }
  m_aturdido(dt) { this.frena(dt, 8); this.cu.cabQ = 0.5; this.cu.giraQ = 0; if (this.tM > this.dAt) { this.cu.accion = null; this.cd = 0.8 + Math.random(); this.pon('mide'); } }
  m_herido(dt) { this.frena(dt, 6); if (this.tM > 0.42) this.pon('mide'); }
  aturde(s) { this.pon('aturdido'); this.dAt = s * (this.k.duro ? 0.85 : 1); this.vendido = this.dAt - 0.15; this.vx *= 0.15; this.vz *= 0.15; this.cu.haz('aturdido', 2.8 / this.dAt); this.suena('gruno', 1, 0.75); }
  // Se estampa contra un tronco, una roca o la maleza cerrada
  choca() {
    const { J, p } = this, s = Math.sin(this.g), c = Math.cos(this.g), x = p.x + s * 0.9 * this.tam, z = p.z + c * 0.9 * this.tam; J.son.toca('bulto', { x, y: p.y + 0.6, z, vol: 1, tono: 0.75, ref: 9, max: 80 }); J.son.toca('crujido', { x, y: p.y + 1, z, vol: 0.8, tono: 0.8, ref: 6 }); J.son.toca('hojas', { x, y: p.y + 3, z, vol: 0.9, ref: 6, en: 0.12 }); J.fx.polvo(x, p.y + 0.3, z, 12, 1.5); for (let i = 0; i < 26; i++) J.fx.una(x + az(2.4), p.y + 2.4 + Math.random() * 1.8, z + az(2.4), az(0.8), -0.2, az(0.8), 1.4 + Math.random() * 1.2, 0.020 + Math.random() * 0.022, 0.09, 0.15, 0.035, 0.9, 1.1); const d = Math.hypot(J.jug.p.x - p.x, J.jug.p.z - p.z); if (d < 9) J.jug.tiembla(0.08 * (1 - d / 12)); this.aturde(2.9); if (d < 14) { J.hud.pista('estampado'); J.tropa.anima(0.04); } J.cuenta.estampados = (J.cuenta.estampados || 0) + 1;
  }

  // ------------------------------------------------------------ daño
  hiere(d, de, tipo, quien) { const v = this.vida; this.recibe(d, de.x, de.z, { de: quien || this }); return this.vida < v ? 'golpe' : 'bloqueo'; }
  recibe(dano, x, z, op = {}) {
    const { J, p, k } = this, mio = !op.de; if (this.estado === 'muerto' || this.estado === 'preso') return; if (mio) { this.bl = J.jug; this.tBl = 4; } if (this.modo === 'hoza') this.despierta(); const a = Math.atan2(x - p.x, z - p.z), sx = Math.sin(a), sz = Math.cos(a), at = this.modo === 'aturdido'; if (at) dano *= 1.6; if (k.duro && op.cab) dano *= 0.45; this.vida -= dano; if (mio) { J.cuenta.golpes++; this.tVida = 4; if (!op.flecha) J.hud.marca(false); }
    this.per.u.uSangre.value = Math.min(1, this.per.u.uSangre.value + 0.24); J.fx.sangre(p.x + sx * 0.3, p.y + 0.7 * this.tam, p.z + sz * 0.3, sx * 0.6, 0.4, sz * 0.6, op.pesado ? 16 : 10); J.son.toca(op.flecha ? 'carne' : 'pellejo', { x: p.x, y: p.y + 0.7, z: p.z, vol: op.flecha ? 0.9 : 1.1 }); if (this.vida <= 0) { this.muere({ dx: -sx, dz: -sz }, op); return; }
    this.suena(dano > 24 ? 'chillido' : 'gruno', 0.9, 1.1); if (op.escudazo) { if (this.modo === 'embiste' || this.modo === 'escarba') { this.aturde(2.4); return; } this.vx -= sx * 4; this.vz -= sz * 4; } if (op.arcazo && !k.duro) { this.vx -= sx * 3; this.vz -= sz * 3; } if (at || this.modo === 'embiste' || this.modo === 'cornada' || (this.modo === 'escarba' && (k.duro || !op.pesado))) return; if (k.duro ? op.pesado : mio || Math.random() < 0.5) { this.pon('herido'); this.cu.haz('herido'); this.cd = Math.min(this.cd, 0.9); }
  }
  muere(n, op = {}) { const { J } = this, q = (n.dx * Math.cos(this.g) - n.dz * Math.sin(this.g)); this.estado = 'muerto'; this.t = 0; this.vida = 0; this.vx = mezcla(this.vx, 0, 0.35) + n.dx * 0.6; this.vz = mezcla(this.vz, 0, 0.35) + n.dz * 0.6; this.cu.cae(q > 0 ? -1 : 1); this.golpeo = false; J.cuerpos.push(this); J.alCaer(this, op); this.suena('chillido', 1, 0.9); J.son.toca('estertor', { x: this.p.x, y: this.p.y + 0.5, z: this.p.z, vol: 0.5, tono: 0.7, en: 0.7 }); }
  muerto(dt) { const { J, p } = this; if (this.t > 3.5) { this.lejania(); return; } this.frena(dt, this.t < 0.4 ? 1.5 : 5); const v = Math.hypot(this.vx, this.vz); if (v > 0.05) { p.x += this.vx * dt; p.z += this.vz * dt; J.col.empuja(p, 0.36 * this.tam, 0.9, 0.5); if (v > 2 && Math.random() < dt * 24) J.fx.polvo(p.x, p.y, p.z, 2, 0.9); } if (!this.golpeo && this.t > 0.34) { this.golpeo = true; J.son.toca('bulto', { x: p.x, y: p.y, z: p.z, vol: 0.9, tono: 0.8 }); J.fx.polvo(p.x, p.y, p.z, 9, 1); } this.asienta(dt); this.cu.paso(dt, 0, 0); this.lejania(); this.luces(dt); }
  preso() { this.estado = 'preso'; this.t = 0; this.cu.haz('aturdido'); }
  rematado() { this.estado = 'combate'; this.per.u.uSangre.value = 0.9; if (this.k.duro && this.vida > 130) { this.vida -= 130; this.J.cuenta.golpes++; this.tVida = 4; this.vendido = 0; this.pon('herido'); this.cu.haz('herido'); this.suena('chillido', 1, 0.8); return; } this.muere({ dx: -Math.sin(this.g), dz: -Math.cos(this.g) }, { contra: true }); }

  // ------------------------------------------------------------ movimiento y dibujo
  mueve(dt, choca = true) {
    const { J, p } = this, em = this.modo === 'embiste' && this.estado === 'combate'; if (choca && !em) { this.separa(J.guardias, dt); if (J.batalla) this.separa(J.tropa.l, dt); } const v = Math.hypot(this.vx, this.vz), g0 = this.gA ?? this.g; if (v > 0.02) { const x = p.x, z = p.z; p.x += this.vx * dt; p.z += this.vz * dt; if (choca) { J.col.empuja(p, 0.36 * this.tam, 1.0, 0.5); if (em && v > 5.5) { const av = ((p.x - x) * this.vx + (p.z - z) * this.vz) / (v * v * dt); this.fr = av < 0.55 ? (this.fr || 0) + 1 : 0; if (this.fr > 1) { this.fr = 0; this.choca(); } } } } this.asienta(dt);
    const gi = dt > 0 ? limita(difAng(g0, this.g) / dt, -4, 4) : 0; this.gA = this.g; this.lejania(); if (this.dc > 60) { this.salta = !this.salta; if (this.salta) return; dt *= 2; } this.luces(dt); this.cu.paso(dt, this.vx * Math.sin(this.g) + this.vz * Math.cos(this.g), gi); const f = Math.floor(this.cu.f * 4); if (f !== this.fu && v > 0.5) { this.fu = f; if (this.dc < 26) J.son.toca('paso_tierra', { x: p.x, y: p.y, z: p.z, vol: v > 5 ? 0.9 : 0.35, tono: v > 5 ? 0.8 : 1.1, ref: 3 }); }
  }
  // Los dos fuegos que más le pesan, como a las personas: sin esto, dentro de una casa o de noche se quedaba en una mancha negra
  luces(dt) { const u = this.cu.mat?.userData.u; if (u?.uLuzC && this.dc < 45) iluminaPersonaje(this.J, this.luz_ ||= { per: { u }, p: this.p }, dt); }
  lejania() { const c = this.J.cam.position; this.dc = Math.hypot(c.x - this.p.x, c.z - this.p.z); this.cu.detalle(this.dc); }
  asienta(dt) { const p = this.p, h = this.sueloEn(p.x, p.z, p.y); p.y = p.y - h > 0.6 ? Math.max(h, p.y - 9 * dt) : acerca(p.y, h, 14, dt); const r = this.cu.raiz, s = Math.sin(this.g) * 0.5, k = Math.cos(this.g) * 0.5, a = limita(Math.atan2(this.sueloEn(p.x - s, p.z - k, p.y) - this.sueloEn(p.x + s, p.z + k, p.y), 1), -0.5, 0.5); this.in = acerca(this.in || 0, a, 8, dt); r.rotation.order = 'YXZ'; this.coloca(); r.rotation.x = this.in; }
}
