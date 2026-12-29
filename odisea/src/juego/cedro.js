// Los guardianes de Ogigia. Duermen de pie, metidos en el hueco de un cedro, y despiertan cuando un búho ulula o cuando alguien corre a su lado.
// Son de madera: la espada los araña, el arco los clava y siguen andando; el hacha los parte, y un árbol encima los hace leña.
// Si pierden a quien persiguen, vuelven despacio a su árbol y se duermen otra vez.
import { Guardia, TIPOS } from './guardia.js';
import { amadera } from '../personajes/madera.js';
import { limita, acerca, acercaAng, suave } from '../nucleo/mates.js';

const hyp = Math.hypot, az = (k) => (Math.random() - 0.5) * k;
Object.assign(TIPOS, {
  cedro: { modelo: 'guardia2', pueblo: 'w', vida: 104, armas: 'es', calma: 'espada', alerta: 'espadaGuardia', ataques: ['tajo', 'reves', 'tajo'], alcance: 2.1, corre: 3.55, escudo: 0.55, paso: 1.04 },
  cedroL: { modelo: 'guardia', pueblo: 'w', vida: 92, armas: 'ls', calma: 'lanza', alerta: 'lanzaGuardia', ataques: ['lanzada', 'barrido', 'lanzada'], alcance: 2.5, corre: 3.45, escudo: 0.55, paso: 1.02 },
  cipres: { modelo: 'comandante', pueblo: 'w', vida: 780, armas: 'es', calma: 'espada', alerta: 'espadaGuardia', ataques: ['tajo', 'mazazo', 'reves', 'mazazo'], alcance: 3.4, corre: 3.5, escudo: 0.5, jefe: true, paso: 1.72, aguante: 190 },
});
const FILO = 0.16, FLECHA = 0.10; // lo que les entra la espada y lo que les entra una flecha, sobre lo que haría a un hombre
// op: { hueco: [x, z, g] su árbol, duerme, alDespertar(yo), alPerder(yo), alCaer(yo), pierde: s sin ver al que persigue }
export class Cedro extends Guardia {
  constructor(J, op) {
    super(J, { nombre: op.tipo === 'cipres' ? 'El Ciprés' : 'Guardián de cedro', ...op }); this.k = { ...this.k }; amadera(this.per, { musgo: op.tipo === 'cipres' ? 1 : 0.8, verde: 0.85 }); this.asc = 1; this.modoC = 'pelea'; this.sinV = 0; this.tCr = Math.random() * 2; if (op.duerme) this.seDuerme(true);
  }
  get metal() { return false; } get conPalo() { return false; } get manso() { return this.modoC === 'duerme' || this.modoC === 'sale' && this.t < 0.5; }
  // Mientras duerme es un árbol más: ni se le apunta ni ficha
  get atacable() { return this.modoC === 'duerme' || this.modoC === 'roe'; }
  di(q, v) { if (v || Math.random() < 0.5) this.cruje(0.7, 0.62); }
  cruje(vol = 0.8, tono = 0.7) { const { p } = this; this.J.son.toca('crujido', { x: p.x, y: p.y + 1.3, z: p.z, vol, tono, ref: 5 }); }
  queja() { return 'crujido'; }
  sangra(sx, sz, y, n) { const { J, p } = this; J.son.toca('hachazo', { x: p.x, y, z: p.z, vol: 1, tono: this.k.jefe ? 0.66 : 0.86 }); this.astillas(p.x + sx * 0.3, y, p.z + sz * 0.3, sx, sz, n); }
  astillas(x, y, z, sx, sz, n = 12) { const { J } = this; for (let i = 0; i < n; i++) J.fx.una(x, y + az(0.3), z, sx * 1.6 + az(3.4), 0.5 + Math.random() * 2.2, sz * 1.6 + az(3.4), 0.8, 0.012 + Math.random() * 0.024, 0.52, 0.33, 0.17, 1, 9); }
  // ------------------------------------------------------------ dormir y despertar
  seDuerme(ya = false) { const h = this.op.hueco; this.modoC = 'duerme'; this.estado = 'guion'; this.t = 0; this.vx = this.vz = 0; this.ani.foco = null; if (h && ya) { this.p.x = h[0]; this.p.z = h[1]; this.g = h[2]; this.p.y = this.sueloEn(h[0], h[1], this.p.y + 0.3); this.coloca(); } this.ani.postura(this.k.calma); if (ya) this.asc = 0; this.vida = Math.max(this.vida, this.k.vida * 0.6); this.tEsc = 0; this.control = null; }
  despierta(q = null, seg = 0.9) { if (this.modoC !== 'duerme' && this.modoC !== 'vuelve') return false; const era = this.modoC; this.modoC = 'sale'; this.t = era === 'vuelve' ? seg * 0.5 : 0; this.tSale = seg; this.cruje(1, 0.5); this.sinV = 0; if (q) this.uls = { ...q }; this.op.alDespertar?.(this); return true; }
  busca(dt) { // ¿lo sigue viendo?
    const { J, p } = this, ju = J.jug, e = J.guion.guerra.et, tap = !!e?.tapado?.(ju, this), d = hyp(ju.p.x - p.x, ju.p.z - p.z); this.sinV = tap && d > 1.25 || !(this.visto > 0) && d > 5 ? this.sinV + dt : Math.max(0, this.sinV - dt * 2); return this.sinV > (this.op.pierde ?? 2.2);
  }
  // A lo que le han mandado: deshacer la balsa. Lo deja si Odiseo se le acerca o le da, y vuelve a ello si se aleja
  roe() { this.modoC = 'roe'; this.estado = 'guion'; this.control = null; this.ani.foco = null; this.cdP = 0.5; this.tL = 0; this.pegaP = 0; }
  roePaso(dt) {
    const { J, p } = this, ju = J.jug, P = this.op.presa(this), d = hyp(P.x - p.x, P.z - p.z), dj = hyp(ju.p.x - p.x, ju.p.z - p.z); this.ani.postura(this.k.alerta); if (dj < 2.8 && ju.vivo && !this.ani.enCurso) { this.modoC = 'pelea'; this.estado = 'combate'; this.cd = 0.6; this.tL = 0; return; }
    if (this.pegaP > 0 && (this.pegaP -= dt) <= 0) P.golpe(); if (d > 0.7) { this.anda(P.x, P.z, this.k.corre * 0.82, dt, 0.5, p.y); return; } this.frena(dt); this.g = acercaAng(this.g, Math.atan2(P.mx - p.x, P.mz - p.z), 6, dt); if ((this.cdP -= dt) <= 0 && !this.ani.enCurso) { const n = this.k.ataques[0]; this.ani.haz(n); this.cdP = 2.1; this.pegaP = 0.45; }
  }
  vuelve() { this.modoC = 'vuelve'; this.estado = 'guion'; this.t = 0; this.ruta = null; this.ani.foco = null; if (this.ani.enCurso) this.ani.para?.(); this.combo = this.trasGolpe = null; const { J } = this; if (J.turnos) J.turnos = J.turnos.filter((g) => g !== this); this.op.alPerder?.(this); }
  paso(dt) {
    if (this.estado !== 'muerto') {
      const m = this.modoC, h = this.op.hueco; this.asc = acerca(this.asc, m === 'duerme' ? 0 : m === 'vuelve' ? 0.35 : 1, m === 'sale' ? 5 : 1.6, dt); this.per.talla.uAscua.value = this.asc;
      if (m === 'roe') { this.estado = 'guion'; this.roePaso(dt); } else if (m === 'pelea' && this.op.presa) { const ju = this.J.jug, d = hyp(ju.p.x - this.p.x, ju.p.z - this.p.z); this.tL = d > (this.k.jefe ? 11 : 7) ? this.tL + dt : 0; if (this.tL > 1.8 && !this.ani.enCurso) this.roe(); }
      if (m === 'pelea' && this.op.pierde && h && this.estado === 'combate' && this.busca(dt) && !this.ani.enCurso) this.vuelve();
      if (m === 'sale') { this.estado = 'guion'; if (this.t > this.tSale) { this.modoC = 'pelea'; this.estado = 'combate'; this.cd = 0.5; this.tBl = 0; this.ani.postura(this.k.alerta); } else if (this.t > this.tSale * 0.45 && !this.sacude) { this.sacude = true; const { p } = this; for (let i = 0; i < 14; i++) this.J.fx.una(p.x + az(0.9), p.y + 0.4 + Math.random() * 1.5, p.z + az(0.9), az(1.2), 0.4, az(1.2), 1.3, 0.02 + Math.random() * 0.03, 0.10, 0.15, 0.05, 1, 3); } }
      if (m === 'vuelve') { const { p } = this; if (h) { const d = hyp(h[0] - p.x, h[1] - p.z); this.ani.postura(this.k.calma); if (d < 0.9 || this.t > 24) { this.p.x = acerca(p.x, h[0], 4, dt); this.p.z = acerca(p.z, h[1], 4, dt); this.frena(dt); this.g = acercaAng(this.g, h[2], 4, dt); if (d < 0.06 || this.t > 26) this.seDuerme(this.t > 26); } else this.anda(h[0], h[1], 1.7, dt, 0.8, p.y); this.miraA = false; } }
      if (m === 'duerme') { this.vx = this.vz = 0; this.t += dt; const dc = this.dc = hyp(this.J.cam.position.x - this.p.x, this.J.cam.position.z - this.p.z); if (this.t < 1.2) super.paso(dt); else { this.per.detalle(dc, this.J.cal); this.luces(dt); } return; } // quieto como un tronco: ni respira
      if (m !== 'duerme' && hyp(this.vx, this.vz) > 0.8 && (this.tCr -= dt) < 0) { this.tCr = 0.7 + Math.random() * 0.9; this.cruje(0.35, 0.8); }
    } super.paso(dt);
  }
  // ------------------------------------------------------------ daño
  recibe(d, x, z, op = {}) {
    if (this.estado === 'muerto') return; const { J } = this, mio = !op.de; if (this.modoC === 'duerme' || this.modoC === 'vuelve') this.despierta({ x, y: this.p.y, z }, 0.35); if (this.modoC === 'sale' || this.modoC === 'roe') { this.modoC = 'pelea'; this.tL = 0; this.estado = 'combate'; this.ani.postura(this.k.alerta); } this.sinV = 0;
    const filo = op.arbol || op.parte || op.escudazo || op.arcazo; if (!filo) { d *= op.flecha ? FLECHA : FILO; if (mio && !op.flecha) { J.hud.pista('cedro10'); op = { ...op, brutal: false, pesado: op.brutal }; } }
    const r = super.recibe(d, x, z, op); this.per.u.uSangre.value = 0; return r;
  }
  // Un árbol encima
  aplasta(dx, dz) { if (this.estado === 'muerto') return false; const { J, p } = this, jefe = this.k.jefe; J.son.toca('derrumbe', { x: p.x, y: p.y + 0.5, z: p.z, vol: 0.8, tono: 1.3 }); this.astillas(p.x, p.y + 1, p.z, dx, dz, 40); if (jefe) { this.recibe(300, p.x - dx, p.z - dz, { arbol: true, brutal: true, cab: true }); if (this.vivo) { this.ani.haz('aturdido', 0.55); this.roto = 3.2; this.vendido = 3; } return true; } this.k.escudo = 0; this.recibe(999, p.x - dx, p.z - dz, { arbol: true, brutal: true, cab: true }); return true; }
  muere(n, op) { super.muere(n, op); const { J, p } = this; this.modoC = 'muerto'; this.per.talla.uAscua.value = 0; J.cuenta.cedros10 = (J.cuenta.cedros10 || 0) + 1; this.astillas(p.x, p.y + 1.1, p.z, 0, 0, 26); this.cruje(1, 0.55); this.op.alCaer?.(this); }
  rematado(t) { super.rematado(t); this.per.u.uSangre.value = 0; }
}
void [limita, suave];
