// La osa de la gruta. Embiste a oscuras y se estampa contra la roca; se yergue y enseña el pecho; da zarpazos de dos en dos. Junto a una
// tea duda. Y cuando no puede más no muere peleando: busca la salida.
import { Osa as COsa } from '../personajes/fieras.js';
import { Fiera, FIERAS } from './jabali.js';
import { iluminaPersonaje } from './guardia.js';
import { limita, acerca, acercaAng, difAng, suave } from '../nucleo/mates.js';
const az = (k) => (Math.random() - 0.5) * k, hyp = Math.hypot;
Object.assign(FIERAS, { osa: { nombre: 'La osa de la gruta', vida: 500, corre: 4.3, carga: 8.4, dano: 30, tam: 1.9, testa: 0.22, duro: true } });
const RENDIDA = 105, ALCANCE = 2.75, PECHO = 95; // vida con la que se rinde, hasta dónde llega el zarpazo y cuánto aguanta en pie

export class Osa extends Fiera {
  constructor(J, op) { super(J, { tipo: 'osa', ...op }); this.per.nombre = 'osa'; this.titulo = 'La osa de la gruta'; this.vidaT = this.vida; this.nA = 0; this.tLuz = 0; this.ojosQ = 0; this.sitio = { x: op.x, z: op.z }; }
  crea(tam) { return new COsa(tam); }
  cabeza() { return this.punto(4, 0, 0.70, 0.70); } ojos() { return this.p.y + 0.95 * this.tam; } escalaY() { return 0.8; }
  bultos() { const a = this.punto(1, 0, 0.57, 0.18), b = this.punto(0, 0, 0.56, -0.26); a.r = 0.28 * this.tam; b.r = 0.25 * this.tam; return [a, b]; }
  hueco(nx, nz) { return (0.50 + 0.48 * Math.abs(nx * Math.sin(this.g) + nz * Math.cos(this.g))) * this.tam; }
  suena(n, vol = 0.8, tono = 1) { const q = { bufido: ['rugido', 1.15, 0.55], gruno: ['gruno', 0.70, 1], chillido: ['rugido', 1.45, 0.45], ladrido: ['rugido', 1.2, 0.5] }[n] || [n, 1, 1], p = this.p; this.J.son.toca(q[0], { x: p.x, y: p.y + 1, z: p.z, vol: vol * q[2], tono: q[1] * tono, ref: 7, max: 80 }); }
  despierta() { } turno() { return true; }
  get enPie() { return this.modo === 'yergue' && this.tM > 0.45 && this.tM < 2.45; }
  luces(dt) { const M = this.J.M, d = M.interior(this.p); if (d > 0.05 || this.dentroQ) { this.dentroQ = d > 0.05; iluminaPersonaje(this.J, { per: { u: this.cu.mat.userData.u }, p: this.p }, dt); } }
  paso(dt) {
    const vivo = this.estado !== 'muerto'; this.ojosQ = acerca(this.ojosQ, vivo && this.modo !== 'duerme' && this.J.M.interior(this.p) > 0.4 ? 0.75 : 0, 2.5, dt); this.cu.hechizo = this.ojosQ; super.paso(dt); this.luces(dt);
  }
  // Dormida, al fondo. La despiertan los pasos de cerca o un golpe
  m_duerme(dt) { this.cu.echQ = 1; this.cu.cabQ = 0.6; this.frena(dt); this.tR = (this.tR ?? 1) - dt; if (this.tR <= 0) { this.tR = 3.1; this.J.son.toca('ronquido', { x: this.p.x, y: this.p.y + 0.6, z: this.p.z, vol: 1, tono: 0.62, ref: 8, max: 60 }); } }
  duerme() { this.estado = 'guion'; this.atacable = true; this.modo = 'duerme'; this.control = (o, dt) => o.m_duerme(dt); }
  // Ya fuera, no cuenta como pelea, pero se la puede alcanzar
  suelta() { this.estado = 'guion'; this.atacable = true; this.control = (o, dt) => { o.tM += dt; o.m_huye(dt); }; }
  alza() { if (this.modo !== 'duerme') return; this.estado = 'combate'; this.control = null; this.cu.echQ = 0; this.pon('asoma'); this.suena('gruno', 1, 0.9); this.op.despierta?.(); }
  // Sale de la guarida, se pone en pie y ruge: el combate empieza cuando vuelve a tierra
  m_asoma(dt) {
    this.cu.echQ = 0; this.cu.cabQ = 0.15; const { a } = this.haciaBl(), P = this.op.puerta; if (!this.fuera) { if (this.tM > 0.7 && (this.anda(P[0], P[1], 2.6, dt, 0.7, this.p.y) || this.sinRuta || this.tM > 5)) { this.fuera = true; this.rugio = false; this.tM = 0; this.cu.haz('yergue'); } return; }
    this.frena(dt, 10); this.g = acercaAng(this.g, a, 4, dt); if (this.tM > 0.75 && !this.rugio) { this.rugio = true; this.ruge(); } if (this.tM > 2.6) { this.baja(false); this.pon('mide'); this.cd = 1.1; this.op.pelea?.(this); }
  }
  ruge() { const { J, p } = this, j = J.jug, d = hyp(j.p.x - p.x, j.p.z - p.z); J.son.toca('rugido', { x: p.x, y: p.y + 2, z: p.z, vol: 1, tono: 0.92, ref: 12, max: 120 }); j.tiembla(0.07 * suave(14, 2, d)); this.piedras(d < 12 ? 10 : 4); }
  // Cae sobre las manos: si te pilla debajo, te tumba
  baja(dano = true) {
    const { J, p } = this, s = Math.sin(this.g), c = Math.cos(this.g), x = p.x + s * 1.1, z = p.z + c * 1.1; J.son.toca('pisoton', { x, y: p.y, z, vol: 0.9, tono: 1.15, ref: 9 }); J.fx.polvo(x, p.y, z, 16, 1.6); this.piedras(8); const j = J.jug, d = hyp(j.p.x - x, j.p.z - z); j.tiembla(0.06 * suave(8, 1, d)); if (!dano || d > 1.9 || !j.vivo) return; const r = j.hiere(this.k.dano * 0.9 * J.dif.dano, p, 'romper', this); if (r === 'esquiva') return; j.v.x += (j.p.x - p.x) / (d || 1) * 5; j.v.z += (j.p.z - p.z) / (d || 1) * 5;
  }
  piedras(n) { const { J, p } = this; if (!(J.M.interior(p) > 0.4)) return; for (let i = 0; i < n; i++) J.fx.una(p.x + az(6), p.y + 4 + Math.random() * 0.8, p.z + az(6), az(0.4), -0.5, az(0.4), 1.2 + Math.random() * 0.4, 0.012 + Math.random() * 0.034, 0.23, 0.20, 0.16, 0.95, 9.8); }

  m_mide(dt) {
    const { J, k } = this, b = this.bl, cu = this.cu; cu.cabQ = 0.35; cu.echQ = 0; if (!b || !b.vivo) { this.frena(dt); cu.giraQ = 0; return; } const { d, a } = this.haciaBl(), des = difAng(this.g, a); cu.giraQ = limita(des, -0.8, 0.8);
    if (this.op.lejos?.(b.p)) { this.anda(this.sitio.x, this.sitio.z, 3, dt, 1.2, this.p.y); return; } /* fuera de la gruta no sale: espera en lo oscuro */
    const T = this.op.tea?.(), luz = !!T && hyp(b.p.x - T.x, b.p.z - T.z) < 2.6 && (this.tSin = (this.tSin || 0) - dt) <= 0; if (luz) { this.tLuz += dt; if (this.tLuz > 5) { this.tLuz = 0; this.tSin = 9; } } /* el fuego la hace dudar un rato, no siempre */ if (luz) { this.cd = Math.max(this.cd, 0.4); if (!this.avL) { this.avL = true; this.op.duda?.(); } }
    if (d < 2.45 && this.cdC <= 0 && Math.abs(des) < 0.6 && !(luz && d > 1.9)) { this.zarpazo(difAng(this.g, a) > 0.05 ? 'zarpa' : 'reves', Math.random() < 0.55); return; }
    if (d < 2.7 && this.cdC <= 0 && !luz) { this.frena(dt, 8); this.g = acercaAng(this.g, a, 4.5, dt); return; } /* se vuelve hacia quien la acosa */
    if (this.cd <= 0 && d > 3.0 && this.visto > 0) { this.nA++; if (this.nA % 3 === 0 && d < 6.5) { this.pon('yergue'); this.rugio = false; this.pecho = 0; cu.haz('yergue'); this.suena('gruno', 1, 0.8); if (b === J.jug) J.hud.pista('osa7b'); return; } if (d < 11) { this.pon('escarba'); cu.haz('grune', 1.35); this.suena('bufido', 1); if (b === J.jug) J.hud.pista('osa7'); return; } }
    if (d > 8 || !(this.visto > 0)) { this.miraA = false; this.anda(b.p.x, b.p.z, k.corre * 0.8, dt, 4, b.p.y); return; }
    if (d < 3.4 && this.cd > 0.5 && this.cdC > 0) { const s = -1.5; this.vx = acerca(this.vx, Math.sin(a) * s, 5, dt); this.vz = acerca(this.vz, Math.cos(a) * s, 5, dt); this.g = acercaAng(this.g, a, 3.2, dt); return; } /* recula para tomar distancia */
    if (!this.meta || this.tM > 1.7 || hyp(this.meta[0] - this.p.x, this.meta[1] - this.p.z) < 0.9) { this.tM = 0; if (Math.random() < 0.3) this.lado *= -1; const r = 4.6 + Math.random() * 1.3, g = a + Math.PI + this.lado * (0.7 + Math.random() * 0.5), n = J.nav.cerca(b.p.x + Math.sin(g) * r, b.p.z + Math.cos(g) * r, this.p.y, 3); this.meta = n >= 0 && J.M.interior({ x: J.nav.xz(n)[0], y: this.p.y, z: J.nav.xz(n)[1] }) > 0.4 ? J.nav.xz(n) : [this.sitio.x, this.sitio.z]; this.ruta = null; }
    this.anda(this.meta[0], this.meta[1], d < 3 ? 3.4 : 2.3, dt, 0.8, this.p.y);
  }
  zarpazo(n, otro) { this.pon('cornada'); this.dio = false; this.otro = otro; this.mano = n; this.cu.haz(n, 1); this.suena('gruno', 1, 1.05); }
  m_cornada(dt) {
    const b = this.bl, { J } = this; this.cu.giraQ = 0; if (b && this.tM < 0.34) this.g = acercaAng(this.g, this.haciaBl().a, 5, dt); const f = this.tM > 0.36 && this.tM < 0.56 && b && this.haciaBl().d > 2 ? 2.6 : 0; this.vx = acerca(this.vx, Math.sin(this.g) * f, 12, dt); this.vz = acerca(this.vz, Math.cos(this.g) * f, 12, dt);
    if (!this.dio && this.tM > 0.44) { this.dio = true; J.son.toca('silbido', { x: this.p.x, y: this.p.y + 1, z: this.p.z, vol: 0.8, tono: 0.55 }); if (b?.vivo) { const { d, a } = this.haciaBl(); if (d < ALCANCE && Math.abs(difAng(this.g, a)) < 1.05 && Math.abs(b.p.y - this.p.y) < 1.4) { const r = b.hiere(this.k.dano * 0.72 * J.dif.dano, this.p, 'golpe', this); if (r === 'parada') { this.aturde(2.3); if (b === J.jug) J.hud.pista('remata'); return; } if (r === 'golpe' || r === 'bloqueo') { const h = r === 'golpe' ? 4.5 : 3; b.v.x += Math.sin(a) * h; b.v.z += Math.cos(a) * h; b.tiembla(r === 'golpe' ? 0.10 : 0.05); J.son.toca(r === 'golpe' ? 'carne' : 'bulto', { x: b.p.x, y: b.p.y + 1.2, z: b.p.z, vol: 1, tono: 0.8 }); } } } }
    if (this.tM > 0.86) { if (this.otro && b?.vivo && this.haciaBl().d < 3.1) { this.zarpazo(this.mano === 'zarpa' ? 'reves' : 'zarpa', false); return; } this.cdC = 1.5 + Math.random() * 0.8; this.cd = Math.max(this.cd, 0.9 + Math.random() * 0.8); this.meta = null; this.pon('mide'); }
  }
  // En pie: el pecho, al descubierto. Quien aguante cerca lo paga cuando cae
  m_yergue(dt) { const { a } = this.haciaBl(); this.cu.giraQ = 0; this.frena(dt, 10); if (this.tM < 2.2) this.g = acercaAng(this.g, a, 2.2, dt); if (this.tM > 0.72 && !this.rugio) { this.rugio = true; this.ruge(); } if (this.tM > 2.62) { this.baja(); this.pon('mide'); this.cd = 1.5 + Math.random(); this.cdC = 0.9; } }
  m_escarba(dt) { const { J, k } = this, b = this.bl; this.frena(dt, 14); this.cu.cabQ = 0.8; this.cu.oreQ = 1; this.cu.giraQ = 0; if (!b || !b.vivo) { this.cu.accion = null; this.pon('mide'); return; } const { a } = this.haciaBl(), va = this.g; this.g = acercaAng(this.g, a, 5, dt); this.giro = difAng(va, this.g) / dt; if (Math.random() < dt * 8) J.fx.polvo(this.p.x + Math.sin(this.g) * 1.1, this.p.y, this.p.z + Math.cos(this.g) * 1.1, 2, 0.8); if (this.tM < 0.95 / (J.dif.ritmo || 1)) return; this.dados.clear(); this.pon('embiste'); this.recorre = hyp(b.p.x - this.p.x, b.p.z - this.p.z) + 7; this.suena('ladrido', 1, 0.95); void k; }
  // Contra la roca: cae polvo del techo y se queda atontada
  choca() {
    const { J, p } = this, s = Math.sin(this.g), c = Math.cos(this.g), x = p.x + s * 1.5, z = p.z + c * 1.5, d = hyp(J.jug.p.x - p.x, J.jug.p.z - p.z); J.son.toca('derrumbe', { x, y: p.y + 1, z, vol: 0.8, tono: 1.35, ref: 10 }); J.son.toca('bulto', { x, y: p.y + 1, z, vol: 1, tono: 0.6, ref: 9 }); J.fx.polvo(x, p.y + 0.8, z, 18, 1.8); this.piedras(40); J.jug.tiembla(0.09 * suave(14, 1, d)); this.aturde(3.4); this.cu.accion = null; this.cu.haz('choca', 1); J.gloria(10, 'Contra la roca'); J.hud.pista('estampado'); J.cuenta.osaRoca = (J.cuenta.osaRoca || 0) + 1;
  }
  m_aturdido(dt) { this.frena(dt, 8); this.cu.cabQ = 0.9; this.cu.giraQ = 0.3 * Math.sin(this.tM * 4); if (this.tM > 1.0 && !this.cu.accion) this.cu.haz('sacude', 0.8); if (this.tM > this.dAt) { this.cu.accion = null; this.cd = 0.8 + Math.random(); this.pon('mide'); } }

  // ------------------------------------------------------------ daño
  recibe(dano, x, z, op = {}) {
    if (this.estado === 'muerto') return; if (this.modo === 'duerme') { this.vida = Math.max(RENDIDA + 60, this.vida - dano * 1.5); this.alza(); return; } if (this.modo === 'asoma') dano *= 0.4; const { J } = this, pie = this.enPie; if (pie) { dano *= 2; this.pecho += dano; } const antes = this.modo;
    if (this.modo === 'huye') { this.vida -= dano; this.per.u.uSangre.value = 1; J.fx.sangre(this.p.x, this.p.y + 1, this.p.z, 0, 0.4, 0, 14); J.son.toca('pellejo', { x: this.p.x, y: this.p.y + 1, z: this.p.z, vol: 1 }); if (!op.flecha) J.hud.marca(false); if (this.vida <= 0) { const d = hyp(this.p.x - x, this.p.z - z) || 1; this.muere({ dx: (this.p.x - x) / d, dz: (this.p.z - z) / d }, op); } else this.suena('chillido', 0.9); return; }
    if (this.vida - dano <= RENDIDA) { this.vida = RENDIDA + 1; super.recibe(1, x, z, op); this.rinde(); return; } super.recibe(dano, x, z, op); if (pie && antes === 'yergue') { if (this.pecho > PECHO) { this.pecho = -999; J.gloria(20, 'Al pecho'); this.cu.accion = null; this.baja(false); this.aturde(2.4); } else this.modo = antes; }
  }
  rematado() { if (this.vida - 130 > RENDIDA) { super.rematado(); this.cu.haz('herido'); } else { this.estado = 'combate'; this.per.u.uSangre.value = 1; this.J.cuenta.golpes++; this.vendido = 0; this.rinde(); } }
  rinde() { if (this.modo === 'huye') return; const { J } = this; this.vida = RENDIDA; this.estado = 'combate'; this.vendido = 0; this.cu.accion = null; this.pon('huye'); this.tB = 0; this.is = 0; this.k.corre = 3.9; this.cu.haz('herido'); this.suena('chillido', 1, 0.85); J.frena(0.3); this.op.rinde?.(this); }
  // Se acabó pelear: a la luz, por donde sea. Si le cierras el paso, te aparta
  m_huye(dt) {
    const { J, p, cu } = this, j = J.jug, S = this.op.salida || [], q = S[this.is]; cu.cabQ = 0.7; cu.giraQ = 0; if (this.tM < 1.0) { this.frena(dt, 6); return; } if (!q) { this.frena(dt); this.op.fuera?.(this); return; } const dx = j.p.x - p.x, dz = j.p.z - p.z, d = hyp(dx, dz), f = (dx * Math.sin(this.g) + dz * Math.cos(this.g)) / (d || 1);
    if (d < 2.3 && f > 0.55 && j.vivo) { this.tB += dt; this.frena(dt, 8); if (!cu.accion && this.tB < 1) { cu.haz('grune', 1.4); this.suena('gruno', 1, 1.1); } if (this.tB > 1.5) { this.tB = -2.5; cu.accion = null; cu.haz('zarpa', 1.1); J.luego(0.4, () => { if (!this.vivo || hyp(j.p.x - p.x, j.p.z - p.z) > 3) return; const r = j.hiere(12 * J.dif.dano, p, 'golpe', this); if (r !== 'esquiva') { const l = hyp(j.p.x - p.x, j.p.z - p.z) || 1; j.v.x += (j.p.x - p.x) / l * 6; j.v.z += (j.p.z - p.z) / l * 6; j.tiembla(0.08); } }); } if (this.tB > 0) return; }
    else this.tB = Math.min(this.tB + (this.tB < 0 ? dt : -dt), Math.max(this.tB, 0)); if (this.anda(q[0], q[1], this.k.corre, dt, 1.1, p.y) || hyp(q[0] - p.x, q[1] - p.z) < 1.2) { this.is++; this.ruta = null; this.op.sale?.(this, this.is); } else if (this.sinRuta) { this.g = acercaAng(this.g, Math.atan2(q[0] - p.x, q[1] - p.z), 3, dt); this.vx = Math.sin(this.g) * 3; this.vz = Math.cos(this.g) * 3; }
    if (Math.random() < dt * 3) J.fx.sangre(p.x, p.y + 0.8, p.z, 0, 0, 0, 1);
  }
}
