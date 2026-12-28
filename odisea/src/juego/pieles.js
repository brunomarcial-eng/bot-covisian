// Los prodigios de Trinacia: las pieles de las vacas muertas echan a andar. Se arrastran hasta alguien, se alzan delante de él y se le echan encima.
// Al que envuelven lo ahogan; se las corta de encima con la espada, y con el escudo en alto resbalan. El fuego las acaba.
import { Fiera, FIERAS } from './jabali.js';
import { CuerpoPiel } from '../personajes/piel.js';
import { acercaAng, difAng, limita } from '../nucleo/mates.js';
const hyp = Math.hypot, rnd = Math.random;
Object.assign(FIERAS, { piel: { nombre: 'Piel de vaca', vida: 64, corre: 2.35, carga: 6, dano: 12, tam: 1, testa: 0.1 } });

export class PielViva extends Fiera {
  constructor(J, op) { super(J, { tipo: 'piel', ...op }); this.per.nombre = 'piel'; this.op.objeto = true; this.cd = 0.4 + rnd() * 0.8; this.presa = null; }
  crea(tam, capa) { return new CuerpoPiel(tam, capa, this.J.cal.rango >= 1); }
  suena(n, vol = 0.8, tono = 1) { const p = this.p, q = { chillido: ['mugido', 0.62], bufido: ['aliento', 0.6], gruno: ['blando', 0.7] }[n] || [n, 1]; this.J.son.toca(q[0], { x: p.x, y: p.y + 0.4, z: p.z, vol: vol * (q[0] === 'mugido' ? 0.55 : 0.8), tono: q[1] * tono, ref: 5, max: 55 }); }
  cabeza() { return this.punto(4, 0, 0.3 + 0.9 * this.cu.alz + this.cu.env, 0); } ojos() { return this.p.y + 0.35 + 0.8 * this.cu.alz + 0.9 * this.cu.env; } escalaY() { return 0.4; } cual() { return 1; }
  bultos() { const a = this.punto(1, 0, 0.18 + 0.75 * this.cu.alz + 0.9 * this.cu.env, 0); a.r = 0.52; return [a]; }
  hueco() { return 0.9; }
  get suelta_() { return this.modo !== 'envuelve'; }
  // A quién va: al más cercano de los que nadie tiene encima. op.presas(): hombres; siempre, también Odiseo
  busca() { const { p, J } = this, ju = J.jug; let m = null, mc = 1e9; for (const h of this.op.presas?.() || []) { if (h.piel && h.piel !== this || h.fuera) continue; const d = hyp(h.f.p.x - p.x, h.f.p.z - p.z) + (h.busca && h.busca !== this ? 6 : 0) - (this.presa === h ? 2 : 0); if (d < mc) { mc = d; m = h; } } const dj = hyp(ju.p.x - p.x, ju.p.z - p.z) + (this.op.gusta === 'ju' ? -4 : 3) + (J.guion.guerra.et.encima ? 99 : 0); if (dj < mc) m = null; if (this.presa !== m) { if (this.presa?.busca === this) this.presa.busca = null; this.presa = m; if (m) m.busca = this; } }
  get meta_() { return this.presa ? this.presa.f.p : this.J.jug.p; }
  m_mide(dt) { const { cu, p } = this; cu.alzQ = 0; cu.envQ = 0; if ((this.tBu = (this.tBu || 0) - dt) <= 0) { this.tBu = 0.6; this.busca(); } const m = this.meta_, d = hyp(m.x - p.x, m.z - p.z), pu = 0.55 + 0.9 * Math.max(0, Math.sin(cu.f * 6.283)); this.anda(m.x, m.z, this.k.corre * pu, dt, 1.5, m.y); if (rnd() < dt * 3) this.J.fx.polvo(p.x, p.y, p.z, 1, 0.4); if (rnd() < dt * 0.9) this.suena('pellejo', 0.35, 0.7); if (d < 2.25 && this.cd <= 0 && Math.abs(m.y - p.y) < 1.2 && !this.op.espera) { this.pon('alza'); this.suena('mugido', 0.9, 0.62); if (!this.presa) this.J.hud.pista('piel9'); } }
  m_alza(dt) { const m = this.meta_, a = Math.atan2(m.x - this.p.x, m.z - this.p.z); this.frena(dt, 10); this.cu.alzQ = 1; if (this.tM < 0.62) this.g = acercaAng(this.g, a, 8, dt); if (this.tM > (this.presa ? 1.0 : 0.86) / (this.J.dif.ritmo || 1)) { this.pon('echa'); this.d0 = limita(hyp(m.x - this.p.x, m.z - this.p.z) + 0.2, 0.6, 2.7); this.suena('pellejo', 1, 0.8); } }
  // Se deja caer hacia delante, entera
  m_echa(dt) {
    const { J, p } = this, T = 0.30, v = this.d0 / T, s = Math.sin(this.g), c = Math.cos(this.g); this.cu.alzQ = this.tM > 0.16 ? 0.35 : 1; this.vx = s * v; this.vz = c * v; const m = this.meta_, d = hyp(m.x - p.x, m.z - p.z); if (this.tM < T && d > 0.55) return; this.vx *= 0.1; this.vz *= 0.1; if (d > 1.15) { this.cae_(1.3); return; }
    if (this.presa) { this.coge(); return; } const r = J.jug.hiere(this.k.dano * J.dif.dano, p, 'romper', this); if (r === 'golpe' && J.jug.vivo) this.coge(); else this.cae_(r === 'esquiva' ? 1.4 : 2.3);
  }
  // Al suelo, sin fuerza un momento
  cae_(s) { this.pon('tendida'); this.dT = s; this.cu.alzQ = 0; this.J.fx.polvo(this.p.x, this.p.y, this.p.z, 7, 1); this.suena('gruno', 0.9); this.cd = 0.5 + rnd(); }
  m_tendida(dt) { this.frena(dt, 9); this.cu.brio = 0.3; if (this.tM > this.dT) { this.cu.brio = 1; this.pon('mide'); } }
  m_herido(dt) { this.frena(dt, 8); if (this.tM > 0.5) { this.cu.alzQ = 0; this.pon('mide'); } }
  coge() { this.pon('envuelve'); this.cu.envQ = 1; this.cu.alzQ = 0; this.cu.fuerza = this.presa ? 1 : 1.13; this.vx = this.vz = 0; this.suena('pellejo', 1, 0.6); this.op.alCoger?.(this, this.presa); }
  m_envuelve(dt) { const m = this.meta_, { p, cu } = this; this.vx = this.vz = 0; p.x = m.x; p.z = m.z; p.y = m.y + (this.presa ? 0 : 0.42); cu.envQ = 1; cu.alzQ = 0; if (this.presa) { this.g = this.presa.f.g + Math.PI; if (this.presa.fuera) this.suelta(); } else { this.g = acercaAng(this.g, this.J.jug.g, 14, dt); } this.op.ahoga?.(this, this.presa, dt); }
  // Deja a quien tenía: cae a su lado
  suelta(s = 1.8) { const m = this.meta_, a = this.presa ? rnd() * 6.28 : this.J.jug.g; if (this.presa) { this.presa.piel = null; this.presa.busca = null; } this.cu.envQ = 0; this.cu.abre = 0; this.p.x = m.x + Math.sin(a) * 1.25; this.p.z = m.z + Math.cos(a) * 1.25; this.presa = null; this.cae_(s); this.op.alSoltar?.(this); }
  recibe(dano, x, z, op = {}) {
    const { J, p } = this; if (this.estado === 'muerto') return; const a = Math.atan2(x - p.x, z - p.z), sx = Math.sin(a), sz = Math.cos(a), en = this.modo === 'envuelve', y = p.y + (en ? 1.1 : 0.25 + 0.7 * this.cu.alz); if (en && !this.presa && !op.arranca) return; this.vida -= dano; if (!op.de && !op.fuego) { J.cuenta.golpes++; this.tVida = 4; if (!op.flecha) J.hud.marca(false); } J.son.toca('pellejo', { x: p.x, y, z: p.z, vol: 1.1, tono: 0.85 }); for (let i = 0; i < 12; i++) J.fx.una(p.x + sx * 0.2, y, p.z + sz * 0.2, sx * 1.2 + (rnd() - 0.5) * 2.2, 0.6 + rnd() * 1.6, sz * 1.2 + (rnd() - 0.5) * 2.2, 0.8, 0.006 + rnd() * 0.012, 0.34, 0.27, 0.19, 0.6, 4); this.per.u.uSangre.value = Math.min(0.7, this.per.u.uSangre.value + 0.16);
    if (this.vida <= 0) { if (this.presa) { this.presa.piel = null; this.presa.busca = null; this.op.alSalvar?.(this.presa); this.presa = null; } this.cu.abre = 0; this.muere({ dx: -sx, dz: -sz }, op); return; } if (en) { const h = this.presa; this.suelta(1.6); if (h) this.op.alSalvar?.(h); return; } if (this.modo === 'echa') return; this.vx -= sx * 2.5; this.vz -= sz * 2.5; if (this.modo === 'alza' || op.pesado || op.escudazo) this.cae_(1.5); else if (this.modo !== 'tendida') this.pon('herido');
  }
  muerto(dt) { this.cu.cae(); if (this.t > 5) return; this.frena(dt, 6); this.p.x += this.vx * dt; this.p.z += this.vz * dt; this.asienta(dt); this.cu.paso(dt, 0); }
  asienta(dt) { if (this.modo === 'envuelve') { this.coloca(); this.cu.raiz.rotation.x = 0; } else super.asienta(dt); }
  quita() { if (this.presa?.piel === this) this.presa.piel = null; super.quita(); }
}
void difAng;
