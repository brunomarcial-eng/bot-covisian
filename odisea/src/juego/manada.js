// Las fieras de la isla de Circe. Lobos y leones fueron hombres: mientras ella canta menean la cola y se frotan contra las piernas;
// cuando calla, miden, se agachan, gruñen y saltan. El escudo los tumba. Y el gran ciervo, que oye, ve y, sobre todo, huele.
import { Lobo as CLobo, Leon as CLeon, Ciervo as CCiervo } from '../personajes/fieras.js';
import { Jabali as CCerdo } from '../personajes/jabali.js';
import { Fiera, FIERAS } from './jabali.js';
import { Perro } from './rebano.js';
import { limita, mezcla, acerca, acercaAng, difAng } from '../nucleo/mates.js';
const az = (k) => (Math.random() - 0.5) * k, hyp = Math.hypot;
Object.assign(FIERAS, {
  lobo: { nombre: 'Lobo', vida: 58, corre: 5.6, carga: 8.7, dano: 13, tam: 1.12, testa: 0.15, ronda: 4.4, salto: [2.6, 6.4], aviso: 0.74 },
  leon: { nombre: 'León', vida: 170, corre: 5.2, carga: 9.6, dano: 27, tam: 1.45, testa: 0.20, ronda: 6.0, salto: [3.2, 7.6], aviso: 0.98, duro: true, zarpa: true },
  cerdo: { nombre: 'Cerdo', vida: 80, corre: 3.0, carga: 5, dano: 0, tam: 0.92, testa: 0.17 },
  ciervo: { nombre: 'El gran ciervo', vida: 60, corre: 9.4, carga: 9.4, dano: 0, tam: 1.22, testa: 0.17 },
});
const VOZ = { lobo: { bufido: ['ladrido', 0.72], gruno: ['gruno', 1.05], chillido: ['ladrido', 1.42] }, leon: { bufido: ['rugido', 1.7], gruno: ['gruno', 0.62], chillido: ['rugido', 2.0], ladrido: ['rugido', 1.75] } };

// ------------------------------------------------------------------ lobo y león
export class Bravo extends Perro {
  constructor(J, op) { super(J, op); this.per.nombre = op.tipo; this.manso = 0; this.hech = 0; if (op.manso) { this.modo = 'manso'; this.manso = this.hech = 1; this.espera = Math.random() * 3; } }
  crea(tam, capa) { return new (this.tipo === 'leon' ? CLeon : CLobo)(tam, capa); }
  get enPaz() { return this.modo === 'manso' || this.modo === 'escucha'; }
  get leon() { return this.tipo === 'leon'; }
  cabeza() { return this.leon ? this.punto(4, 0, 0.76, 0.66) : this.punto(4, 0, 0.80, 0.60); }
  ojos() { return this.p.y + 0.80 * this.tam; }
  bultos() { const y = this.leon ? 0.60 : 0.63, a = this.punto(1, 0, y, 0.18), b = this.punto(0, 0, y, -0.26); a.r = (this.leon ? 0.24 : 0.20) * this.tam; b.r = (this.leon ? 0.20 : 0.17) * this.tam; return [a, b]; }
  suena(n, vol = 0.8, tono = 1) { const q = VOZ[this.leon ? 'leon' : 'lobo'][n] || [n, 1], p = this.p; this.J.son.toca(q[0], { x: p.x, y: p.y + 0.6, z: p.z, vol: vol * (q[0] === 'rugido' ? 0.55 : 1), tono: q[1] * tono, ref: 5, max: 70 }); }
  despierta() { if (this.estado === 'muerto' || (this.modo !== 'hoza' && this.modo !== 'manso' && this.modo !== 'escucha')) return; this.echado = false; this.cu.echQ = 0; this.pon('mide'); this.det = 1; this.cd = 0.3 + Math.random() * 1.2; this.op.aviso?.(this); }
  // Mientras dura el canto: 1, los ojos encendidos y la cola suelta
  paso(dt) { if (this.op.canto) { const c = this.op.canto(); this.hech = acerca(this.hech, c && this.estado !== 'muerto' ? 1 : 0, 3, dt); this.cu.hechizo = this.hech; this.cu.manso = this.manso = this.modo === 'manso' ? acerca(this.manso, 1, 3, dt) : 0; if (this.estado === 'combate') this.oyeCanto(c); } super.paso(dt); }
  // Ha sonado, o ha callado
  oyeCanto(c) {
    if (c === this.can) return; this.can = c; const J = this.J; if (c) J.luego(0.15 + Math.random() * 0.6, () => { if (!this.vivo || !this.op.canto() || this.estado !== 'combate' || this.modo === 'manso' || this.rabia > 0) return; this.pon('manso'); this.cu.accion = null; this.cu.haz('sacude'); this.meta = null; this.espera = 0.8 + Math.random() * 1.5; this.vendido = 0; });
    else J.luego(0.1 + Math.random() * 0.5, () => { if (!this.vivo || this.op.canto() || this.modo !== 'manso') return; this.pon('escucha'); this.nota = 0; this.cu.accion = null; if (Math.random() < 0.5) this.suena('gruno', 0.8); });
  }
  // Manso: da vueltas por su sitio, y si pasa alguien se le acerca a frotarse
  m_manso(dt) {
    const { J, p, cu } = this, ju = J.jug, dx = ju.p.x - p.x, dz = ju.p.z - p.z, d = hyp(dx, dz); cu.oreQ = 0; cu.cabQ = 0.30; cu.echQ = this.op.echado && d > 6 ? 1 : 0; this.mimo = (this.mimo ?? Math.random() * 5) - dt; if (cu.echQ) { this.frena(dt); return; }
    if (d < 7.5 && this.mimo < 0 && !this.lejos_(9)) { // va a su lado y se frota
      cu.giraQ = limita(difAng(this.g, Math.atan2(dx, dz)), -0.9, 0.9); if (d > 1.45 * Math.max(1, this.tam * 0.9)) { this.anda(ju.p.x - Math.cos(ju.g) * 0.5 * this.lado, ju.p.z + Math.sin(ju.g) * 0.5 * this.lado, Math.min(3.2, 1.1 + d * 0.35), dt, 1.2, ju.p.y); if (this.tM > 9) { this.mimo = 6 + Math.random() * 6; this.tM = 0; } } else { this.frena(dt); if (!cu.accion) { cu.haz('frota'); this.suena('gruno', 0.25, 1.25); if (++this.fr_ > 1) { this.fr_ = 0; this.mimo = 7 + Math.random() * 8; } } } return;
    }
    cu.giraQ = d < 9 ? limita(difAng(this.g, Math.atan2(dx, dz)), -0.8, 0.8) : 0; if (this.espera > 0) { this.espera -= dt; this.frena(dt); this.tM = 0; return; } const o = this.op; if (!this.meta) this.meta = [o.x + az(2 * (o.radio ?? 5)), o.z + az(2 * (o.radio ?? 5))]; if (this.anda(...this.meta, 1.0, dt, 0.7, p.y) || this.sinRuta || this.tM > 8) { this.meta = null; this.espera = 1.5 + Math.random() * 4; }
  }
  fr_ = 0;
  lejos_(r) { return hyp(this.p.x - this.op.x, this.p.z - this.op.z) > r; } // no se aleja de su sitio por seguir a nadie
  // Ha callado: orejas arriba, olfatea y se acerca despacio. Quien no se mueve no existe
  m_escucha(dt) {
    const { J, p, cu } = this, ju = J.jug, dx = ju.p.x - p.x, dz = ju.p.z - p.z, d = hyp(dx, dz), a = Math.atan2(dx, dz); cu.echQ = 0; cu.manso = 0; cu.oreQ = 1; cu.cabQ = -0.15 + 0.35 * Math.sin(this.t * 1.7); cu.giraQ = limita(difAng(this.g, a), -0.8, 0.8); if (!cu.accion && Math.random() < dt * 0.35) { cu.haz('grune'); this.suena('gruno', 0.7); }
    const ve = this.op.nota?.(this, d) || 0; this.nota = limita(this.nota + (ve > 0 ? ve * dt : -0.5 * dt), 0, 1); if (this.nota >= 1) { this.despierta(); this.suena('bufido', 1); return; }
    if (d < 12 && d > 2.6 && this.tM > 1.2 && !this.op.oculto?.()) { this.anda(ju.p.x, ju.p.z, 0.75, dt, 2.4, ju.p.y); } else { this.frena(dt); if (d < 4) this.g = acercaAng(this.g, a, 1.4, dt); }
  }
  m_mide(dt) {
    const { J, k } = this, b = this.bl, q = this.op.presa?.(this); this.cu.echQ = 0; this.cu.cabQ = 0.35; if (this.rabia > 0) this.rabia -= dt; if (q) { this.pon('come'); return; } if (!b || !b.vivo) { this.frena(dt); this.cu.giraQ = 0; return; } const { d, a } = this.haciaBl(), des = difAng(this.g, a); this.cu.giraQ = limita(des, -0.9, 0.9);
    if (d < 1.55 * Math.max(1.1, this.tam) && this.cdC <= 0 && Math.abs(des) < 0.9 && this.visto > 0) { this.pon('cornada'); this.dio = false; this.cu.haz(k.zarpa ? 'zarpa' : 'muerde', 1.15); this.suena('gruno', 1, 1.1); return; }
    if (d > 16 || !(this.visto > 0)) { this.miraA = false; this.anda(b.p.x, b.p.z, k.corre, dt, 3.5, b.p.y); return; }
    if (this.cd <= 0 && d > k.salto[0] && d < k.salto[1] && this.turno(b) && Math.abs(b.p.y - this.p.y) < 1.3) { this.pon('escarba'); this.cu.haz('grune'); this.suena('gruno', 1); if (b === J.jug) J.hud.pista(this.leon ? 'leon' : 'lobo'); return; }
    if (!this.meta || this.tM > 1.6 || hyp(this.meta[0] - this.p.x, this.meta[1] - this.p.z) < 0.8) { this.tM = 0; if (Math.random() < 0.3) this.lado *= -1; const r = k.ronda + Math.random() * 1.4, g = a + Math.PI + this.lado * (0.8 + Math.random() * 0.5), n = J.nav.cerca(b.p.x + Math.sin(g) * r, b.p.z + Math.cos(g) * r, this.p.y, 4); this.meta = n >= 0 ? J.nav.xz(n) : [this.op.x, this.op.z]; this.ruta = null; }
    this.anda(this.meta[0], this.meta[1], d < 3 ? k.corre : this.leon ? 2.4 : 3.3, dt, 0.7, this.p.y);
  }
  m_escarba(dt) { const { J, k } = this, b = this.bl; this.frena(dt, 14); this.cu.cabQ = 0.5; this.cu.oreQ = 1; this.cu.giraQ = 0; if (!b || !b.vivo) { this.cu.accion = null; this.pon('mide'); return; } const { a } = this.haciaBl(), va = this.g; this.g = acercaAng(this.g, a, 7, dt); this.giro = difAng(va, this.g) / dt; if (this.tM < k.aviso / (J.dif.ritmo || 1)) return; this.dados.clear(); this.pon('embiste'); this.cu.haz('salta', this.leon ? 1.35 : 1.25); this.suena('ladrido', 1, 0.9); }
  // Con la carne en el suelo: a dentelladas, hasta que alguien los aparta
  m_come(dt) {
    const { J, p, cu } = this, q = this.op.presa?.(this); if (!q) { cu.cabQ = 0.3; this.pon('mide'); return; } const d = hyp(q.x - p.x, q.z - p.z), a = Math.atan2(q.x - p.x, q.z - p.z); cu.giraQ = 0; cu.oreQ = 0.6; if (d > 1.15) { cu.cabQ = 0.3; this.anda(q.x + Math.sin(this.t * 0.2 + this.lado * 2) * 0.5, q.z + Math.cos(this.t * 0.2 + this.lado * 2) * 0.5, this.k.corre * 0.85, dt, 1.0, q.y); if (this.tM > 7) { this.pon('mide'); this.cd = 0; } return; }
    this.frena(dt, 14); this.g = acercaAng(this.g, a, 7, dt); cu.cabQ = 1.35; this.tMo = (this.tMo ?? 0.4) - dt; if (this.tMo <= 0) { this.tMo = 0.75 + Math.random() * 0.5; cu.haz('muerde', 1.3); J.son.toca('carne', { x: q.x, y: q.y + 0.4, z: q.z, vol: 0.5, tono: 0.8, ref: 5 }); J.fx.sangre(q.x + az(0.4), q.y + 0.4, q.z + az(0.4), 0, 0.5, 0, 4); this.op.muerde?.(this); } this.tM = 0;
  }
  recibe(d, x, z, op = {}) { const m = this.modo; if (m === 'manso' || m === 'escucha') { this.rabia = 6; this.despierta(); } if (m === 'come') { this.pon('mide'); this.cd = 0.5; } super.recibe(d, x, z, op); }
  muere(n, op) { this.cu.hechizo = 0; if (!op?.de) this.J.cuenta.fieras = (this.J.cuenta.fieras || 0) + 1; super.muere(n, op); }
  // Apartado de un barrido de la lanza: retrocede sin apenas herida
  aparta(x, z, f = 7, dano = 10) { const p = this.p, d = hyp(p.x - x, p.z - z) || 1; this.recibe(dano, x, z, {}); if (!this.vivo) return; this.pon('herido'); this.cu.haz('herido'); this.vx = (p.x - x) / d * f; this.vz = (p.z - z) / d * f; this.cd = 1.4 + Math.random(); }
}

// ------------------------------------------------------------------ el gran ciervo: bebe, levanta la cabeza, escucha y huye
// alerta: 0 tranquilo, 1 se va. Lo suben el olor (si el viento va de Odiseo hacia él), el ruido y lo que ve
export class Venado extends Fiera {
  constructor(J, op) { super(J, { tipo: 'ciervo', ...op }); this.per.nombre = 'ciervo'; this.alerta = 0; this.modo = 'bebe'; this.tB = 2; this.arriba = 0; this.va_ = null; }
  crea(tam) { return new CCiervo(tam); }
  cabeza() { return this.punto(4, 0, 1.30, 0.66); } ojos() { return this.p.y + 1.35 * this.tam; } escalaY() { return 0.9; }
  bultos() { const a = this.punto(1, 0, 0.90, 0.16), b = this.punto(0, 0, 0.86, -0.24); a.r = 0.25 * this.tam; b.r = 0.23 * this.tam; return [a, b]; }
  suena(n, vol = 0.8, tono = 1) { const p = this.p, q = { gruno: ['bufido', 1.5, 0.35], chillido: ['balido', 0.52, 1], bufido: ['bufido', 1.3, 1] }[n] || [n, 1, 1]; this.J.son.toca(q[0], { x: p.x, y: p.y + 1.4, z: p.z, vol: vol * q[2], tono: q[1] * tono, ref: 6, max: 80 }); }
  despierta() { } turno() { return false; }
  oye(x, z) { const d = hyp(x - this.p.x, z - this.p.z); if (this.modo !== 'huye' && d < 22) this.alerta = Math.min(1, this.alerta + 0.30 * (1 - d / 30)); }
  m_bebe(dt) {
    const { J, p, cu, op } = this, ju = J.jug, dx = ju.p.x - p.x, dz = ju.p.z - p.z, d = hyp(dx, dz), a = Math.atan2(dx, dz); this.tB -= dt; if (this.tB <= 0) { this.arriba = this.arriba ? 0 : 1; this.tB = this.arriba ? 2.0 + Math.random() * 1.6 : 4.5 + Math.random() * 3; if (this.arriba && Math.random() < 0.4) cu.haz('sacude'); }
    const vi = op.viento?.() || { x: 0, z: 1 }, l = d || 1, huele = Math.max(0, -(vi.x * dx + vi.z * dz) / l - 0.15) * limita((24 - d) / 14), hv = hyp(ju.v.x, ju.v.z), cara = Math.abs(difAng(this.g, a)) < 1.9 ? 1 : 0.15, ve = this.visto > 0 ? (this.arriba || this.alerta > 0.35 ? 1 : 0.30) * cara * limita((21 - d) / 13) * (ju.agachado ? 0.30 : 1) * (hv > 4 ? 1.7 : hv > 0.4 ? 1 : 0.22) : 0; this.oler = huele;
    const s = huele * 0.62 + ve * 0.75 + (d < 5 ? 1 : 0); this.alerta = limita(this.alerta + (s > 0.03 ? s : -0.16) * dt * (op.fino || 1), 0, 1); const al = this.alerta; cu.oreQ = al > 0.25 ? 1 : 0; this.frena(dt); const alto = this.arriba || al > 0.35; cu.cabQ = alto ? -0.25 : 1.05; cu.giraQ = al > 0.35 ? limita(difAng(this.g, a), -1, 1) : 0; if (al > 0.4 && !this.avisa) { this.avisa = true; cu.haz('alerta'); this.suena('bufido', 0.7); } if (al < 0.1) this.avisa = false; if (al >= 1) this.espanta();
  }
  espanta() { if (this.modo === 'huye') return; this.pon('huye'); this.cu.haz('salta'); this.suena('bufido', 1); this.J.son.toca('hojas', { x: this.p.x, y: this.p.y + 1, z: this.p.z, vol: 1, ref: 6 }); this.senda = this.op.escapa?.(this) || []; this.is = 0; this.op.huye?.(this); }
  // A saltos por la senda que le toca; cuando llega, vuelve a pacer
  m_huye(dt) { const { cu, p } = this; cu.cabQ = -0.1; cu.giraQ = 0; cu.oreQ = 0.4; const q = this.senda[this.is]; if (!q) { this.alerta = 0; this.avisa = false; this.frena(dt, 4); if (hyp(this.vx, this.vz) < 0.4) { this.pon('bebe'); this.tB = 1; this.arriba = 0; this.op.quieto?.(this); } return; } const d = hyp(q[0] - p.x, q[1] - p.z), va = this.g; if (d < 1.6) { this.is++; return; } this.g = acercaAng(this.g, Math.atan2(q[0] - p.x, q[1] - p.z), 5, dt); this.giro = difAng(va, this.g) / dt; const v = Math.min(this.k.corre, 3 + this.tM * 12); this.vx = acerca(this.vx, Math.sin(this.g) * v, 6, dt); this.vz = acerca(this.vz, Math.cos(this.g) * v, 6, dt); if (!cu.accion && Math.random() < dt * 0.9) cu.haz('salta'); }
  recibe(d, x, z, op = {}) { if (this.estado === 'muerto') return; super.recibe(op.lanza ? 999 : d, x, z, op); if (this.vivo) { this.alerta = 1; this.espanta(); } }
  m_herido(dt) { this.espanta(); void dt; }
  m_mide(dt) { this.pon('bebe'); void dt; }
}
void mezcla;
// ------------------------------------------------------------------ los que fueron hombres: cerdos que no atacan ni se dejan matar
export class Cerdo extends Fiera {
  constructor(J, op) { super(J, { tipo: 'cerdo', calma: true, ...op }); this.per.nombre = 'cerdo'; }
  crea(tam, capa) { return new CCerdo(tam, capa, true); }
  despierta() { } turno() { return false; } recibe(d, x, z, op = {}) { const p = this.p; if (!op.de && !op.flecha) this.J.son.toca('pellejo', { x: p.x, y: p.y + 0.5, z: p.z, vol: 0.5, tono: 1.15 }); this.op.alPegar?.(this); } // ni la espada ni las flechas les hacen nada: alguno es de los suyos
}
