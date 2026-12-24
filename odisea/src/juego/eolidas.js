// Los hijos de Eolo pelean por gusto: a tres toques, sin sangre. Quien los recibe se rinde con una reverencia y se aparta.
import { Guardia } from './guardia.js';
import { acercaAng, difAng } from '../nucleo/mates.js';
export class Eolida extends Guardia {
  constructor(J, op) { super(J, op); this.nombre = op.nombre || 'Hijo de Eolo'; this.k = { ...this.k }; this.toques = 0; this.tTo = 0; this.cede_ = false; }
  get vivo() { return !this.cede_ && super.vivo; }
  // Pegan de plano: escuece, pero nadie se muere en la terraza de su padre
  fuerza(b) { const { J } = this; if (b !== J.jug) return 0.1; return b.vida < 26 ? 0 : 0.42 * J.dif.dano; }
  paso(dt) { this.tTo -= dt; super.paso(dt); }
  recibe(d, x, z, op = {}) {
    const { J, p } = this, A = this.ani, ac = A.enCurso, mio = !op.de; if (this.cede_ || this.estado === 'muerto' || !mio) return; const ang = Math.atan2(x - p.x, z - p.z), sx = Math.sin(ang), sz = Math.cos(ang); this.bl = J.jug; this.tBl = 3.5;
    if (op.flecha) { J.son.toca('choque', { x: p.x, y: p.y + 1.3, z: p.z, vol: 0.8, tono: 1.3 }); J.fx.chispas(p.x + sx * 0.5, p.y + 1.25, p.z + sz * 0.5, sx, 0.4, sz, 10); J.hud.aviso('A tres toques, y de cerca', 1.8); return 'bloqueo'; }
    if (this.tTo > 0) return; const frente = Math.abs(difAng(this.g, ang)) < 1.0;
    if (frente && !op.escudazo && !op.arcazo && ac !== 'aturdido' && ac !== 'herido' && !(ac && A.t > 0.25) && Math.random() < this.k.escudo * (op.punta || op.brutal ? 0 : op.rodea ? 0.3 : 1) * (this.tBloq > 0 ? 0.35 : 1)) { this.tBloq = 1.3; J.son.toca('escudo', { x: p.x, y: p.y + 1.2, z: p.z, vol: 1 }); J.fx.chispas(p.x + sx * 0.5, p.y + 1.25, p.z + sz * 0.5, sx, 0.4, sz, 12); this.vx -= sx * 1.6; this.vz -= sz * 1.6; this.cd = Math.min(this.cd, 0.35); return 'bloqueo'; }
    if (op.escudazo || op.arcazo) { A.haz('aturdido', 1.4); this.roto = 1.1; this.vx -= sx * 6; this.vz -= sz * 6; J.son.toca('escudo', { x: p.x, y: p.y + 1.2, z: p.z, vol: 1, tono: 0.8 }); return; }
    this.toques++; this.tTo = 0.75; this.vendido = 0; J.cuenta.golpes++; J.son.toca('choque', { x: p.x, y: p.y + 1.2, z: p.z, vol: 0.9, tono: 1.2 }); J.fx.chispas(p.x + sx * 0.4, p.y + 1.2, p.z + sz * 0.4, sx, 0.5, sz, 16); J.hud.marca(false); A.haz('herido'); this.cd = Math.max(this.cd, 0.8); this.vx -= sx * 4.5; this.vz -= sz * 4.5; this.op.alToque?.(this); if (this.toques >= 3) this.cede();
  }
  rematado() { this.estado = 'combate'; this.toques = 3; this.cede(); }
  preso() { this.estado = 'guion'; }
  cede() {
    const { J } = this, q = this.op.fuera || [this.op.x, this.op.z]; this.cede_ = true; this.estado = 'guion'; this.tR = 0; this.vendido = 0; this.ani.accion = null; this.ani.nombre = null; this.ani.foco = null; if (J.turnos) J.turnos = J.turnos.filter((g) => g !== this); J.son.toca('escudo', { x: this.p.x, y: this.p.y + 1, z: this.p.z, vol: 0.6, tono: 1.3 });
    this.control = (g, dt) => { g.tR += dt; if (g.tR < 1.5) { g.frena(dt, 10); g.ani.postura('vencido'); g.g = acercaAng(g.g, Math.atan2(J.jug.p.x - g.p.x, J.jug.p.z - g.p.z), 6, dt); return; } g.ani.postura(g.k.calma); if (!g.llego && !g.anda(q[0], q[1], 2.2, dt, 0.5, g.p.y) && !(g.tR > 14)) return; g.llego = true; g.frena(dt); g.g = acercaAng(g.g, Math.atan2(J.jug.p.x - g.p.x, J.jug.p.z - g.p.z), 3, dt); }; this.op.alCeder?.(this);
  }
}
