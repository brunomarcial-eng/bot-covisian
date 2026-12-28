// Quien vive en la despensa de Antífates (canto sexto): las ratas, que allí son como perros, y el gigante que la guarda.
import { Rata as Cuerpo } from '../personajes/fieras.js';
import { cuelga, sigueManos } from '../personajes/armas.js';
import { FIERAS } from './jabali.js';
import { Perro } from './rebano.js';
import { Lestrigon } from './lestrigon.js';
import { iluminaPersonaje } from './guardia.js';
import './hacha.js';
import { limita, acercaAng, difAng } from '../nucleo/mates.js';
import { DESPENSA, PLAZA } from '../mundo/telepilo.js';
const hyp = Math.hypot;
FIERAS.rata = { nombre: 'Rata', vida: 26, corre: 5.0, carga: 7.6, dano: 8, tam: 0.80, testa: 0.13, ronda: 3.0, salto: [1.7, 4.6], aviso: 0.58 };
const VOZ = { bufido: ['chillido', 1.55], gruno: ['gruno', 2.1], chillido: ['chillido', 1.9], ladrido: ['chillido', 1.7] };

// ------------------------------------------------------------------ la rata: sale por su agujero, da vueltas pegada al suelo y salta a morder
export class Roedor extends Perro {
  // op.madre: la madre de todas, del tamaño de un lobo
  constructor(J, op) { if (op.madre) op = { ...op, tam: 1.62 }; super(J, op); this.per.nombre = 'rata'; if (op.madre) { Object.assign(this.k, { vida: 120, dano: 17, corre: 4.6, carga: 7.2, ronda: 3.7, salto: [2.3, 5.6], aviso: 0.74, testa: 0.20 }); this.vida = 120; } if (op.sale) { this.estado = 'guion'; this.t0 = -(op.espera || 0); const [x, z, g] = op.sale; this.g = g; this.p.x = x - Math.sin(g) * 0.75; this.p.z = z - Math.cos(g) * 0.75; this.coloca(); this.cu.raiz.visible = false; this.control = (o, dt) => this.asoma(dt); } }
  crea(tam, capa) { return new Cuerpo(tam, capa); }
  asoma(dt) { const g = this.g, v = 3.4; if ((this.t0 += dt) < 0) { this.vx = this.vz = 0; return; } if (!this.cu.raiz.visible) { this.cu.raiz.visible = true; this.suena('chillido', 0.9); if (this.op.madre) { const [x, z] = this.op.sale; this.J.son.toca('derrumbe', { x, y: this.p.y, z, vol: 0.7, tono: 1.5, ref: 8 }); this.J.fx.polvo(x, this.p.y + 0.4, z, 14, 1.2); this.suena('grunido', 1.4, 0.6); } } this.vx = Math.sin(g) * v; this.vz = Math.cos(g) * v; if (this.t0 > 0.50) { this.control = null; this.estado = 'combate'; this.pon('mide'); this.cd = 0.3 + Math.random() * 0.9; } }
  // Dentro no llega el sol: la alumbran las teas de la pared
  paso(dt) { super.paso(dt); iluminaPersonaje(this.J, this.luz ||= { per: { u: this.cu.mat.userData.u }, p: this.p }, dt); }
  get atacable() { return this.estado === 'combate'; }
  cabeza() { return this.punto(4, 0, 0.56, 0.74); } ojos() { return this.p.y + 0.46 * this.tam; } escalaY() { return 0.36; }
  bultos() { const a = this.punto(1, 0, 0.47, 0.14), b = this.punto(0, 0, 0.47, -0.28); a.r = 0.21 * this.tam; b.r = 0.20 * this.tam; return [a, b]; }
  hueco(nx, nz) { return (0.55 + 0.5 * Math.abs(nx * Math.sin(this.g) + nz * Math.cos(this.g))) * this.tam; }
  suena(n, vol = 0.8, tono = 1) { const q = VOZ[n] || [n, 1], p = this.p; this.J.son.toca(q[0], { x: p.x, y: p.y + 0.3, z: p.z, vol: vol * 0.7, tono: q[1] * tono * (this.op.madre ? 0.62 : 1) * (0.94 + Math.random() * 0.12), ref: 4, max: 40 }); }
  m_mide(dt) {
    const { J, k } = this, b = this.bl; this.cu.cabQ = 0.10; if (!b || !b.vivo) { this.frena(dt); this.cu.giraQ = 0; if (!this.cu.accion && Math.random() < dt) this.cu.haz('yergue'); return; } const { d, a } = this.haciaBl(), des = difAng(this.g, a); this.cu.giraQ = limita(des, -0.9, 0.9);
    if (d < (this.op.madre ? 1.65 : 1.15) && this.cdC <= 0 && Math.abs(des) < 0.9) { this.pon('cornada'); this.dio = false; this.cu.haz('muerde', 1.2); this.suena('gruno', 1, 1.1); return; }
    if (this.cd <= 0 && d > k.salto[0] && d < k.salto[1] && this.visto > 0 && this.turno(b)) { this.pon('escarba'); this.cu.haz(Math.random() < 0.5 ? 'yergue' : 'grune', 1.6); this.suena('chillido', 1); if (b === J.jug) J.hud.pista('rata6'); return; }
    if (!this.meta || this.tM > 1.2 || hyp(this.meta[0] - this.p.x, this.meta[1] - this.p.z) < 0.6) { this.tM = 0; if (Math.random() < 0.4) this.lado *= -1; const r = k.ronda + Math.random() * 1.2, g = a + Math.PI + this.lado * (0.7 + Math.random() * 0.8), n = J.nav.cerca(b.p.x + Math.sin(g) * r, b.p.z + Math.cos(g) * r, this.p.y, 4); this.meta = n >= 0 ? J.nav.xz(n) : [this.op.x, this.op.z]; this.ruta = null; }
    this.anda(this.meta[0], this.meta[1], d > 6 || d < 2 ? k.corre : 3.6, dt, 0.5, this.p.y);
  }
  m_escarba(dt) { const { J, k } = this, b = this.bl; this.frena(dt, 14); this.cu.cabQ = 0.2; this.cu.giraQ = 0; if (!b || !b.vivo) { this.cu.accion = null; this.pon('mide'); return; } const { a } = this.haciaBl(), va = this.g; this.g = acercaAng(this.g, a, 8, dt); this.giro = difAng(va, this.g) / dt; if (this.tM < k.aviso / (J.dif.ritmo || 1)) return; this.dados.clear(); this.pon('embiste'); this.cu.haz('salta', 1.4); this.suena('chillido', 1, 1.1); }
  topa(q, s, c) { const v = q.vida, r = super.topa(q, s, c); if (q === this.J.jug && q.vida < v) this.op.muerde?.(this); return r; }
}

// ------------------------------------------------------------------ el despensero. La cabeza no se alcanza: se le echa encima la despensa
export const TERCIO = 80; // lo que se le puede quitar cada vez que cae
export class Despensero extends Lestrigon {
  ficha() { return { tam: 2.50, tipo: 'despensero', nombre: 'El despensero', k: { vida: 150, cabeza: TERCIO * 3, corre: 3.15, fuerza: 0.64, testa: 0.43, jefe: true } }; }
  constructor(J, op = {}) { super(J, { modelo: 'lestrigonB', ...op, arpon: false }); this.puede.arroja = false; this.caidas = 0; this.arma = cuelga(this.per, 'hacha', 1); sigueManos(this.per); }
  postural() { return 'cicCaza'; }
  // Pega con el hacha: mazazo de arriba abajo, o barriendo
  golpea(n, b) { return super.golpea(n === 'cicPiso' && Math.random() < 0.4 ? 'cicMazo' : n, b); }
  gasta(d, mio) { super.gasta(d * 0.5, mio); }
  // No sale de su despensa
  confina() { super.confina(); const p = this.p, D = DESPENSA; if (this.libre) return; p.x = limita(p.x, D.x0 + 1.3, D.x1 - 1.3); p.z = limita(p.z, D.z0 + 1.3, D.z1 - 1.3); }
  hinca(dura = 5) { if (this.modo === 'rodilla') return; const g = this.gCab; super.hinca(dura); this.gCab = g; this.caidas++; this.tope = Math.min(3, Math.floor(g / TERCIO + 0.02) + 1) * TERCIO; }
  enCabeza(d, mio) {
    const m = (this.tope ?? TERCIO) - this.gCab; if (this.modo === 'rodilla' && d >= m && this.tope < this.k.cabeza) { super.enCabeza(Math.max(0, m), mio); this.tM = Math.max(this.tM, (this.mo.dura || 5) / (this.J.dif.ritmo || 1) - 0.35); this.suena('rugido', 1, 1.1); return; } super.enCabeza(d, mio);
  }
  // Lo que cae del techo le da en la coronilla y lo tumba, esté haciendo lo que esté haciendo
  aplasta() {
    if (!this.vivo) return; this.J.cuenta.cargas = (this.J.cuenta.cargas || 0) + 1; if (this.modo === 'rodilla') { this.enCabeza(30, true); return; } if (this.gCab + 1 >= (this.tope || 0)) this.tope = this.gCab + TERCIO; this.para(); this.hinca(6.2); this.gCab = Math.min(this.gCab + 20, this.tope - 1); this.suena('rugido', 1, 1.3);
  }
  get alto() { return this.cabeza().y - PLAZA; }
}
