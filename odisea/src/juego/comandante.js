// Los jefes de cada pueblo: Deífobo, hijo de Príamo, y Eufemo, hijo de Treceno.
// Tres maneras de pelear y un final que solo puede poner Odiseo.
import { Guardia, TIPOS } from './guardia.js';
import { acercaAng } from '../nucleo/mates.js';

const QUIEN = { comandante: ['Deífobo', 'de', 'Deífobo, hijo de Príamo'], eufemo: ['Eufemo', 'ca', 'Eufemo, jefe de los cícones'], leteo: ['Leteo', 'de', 'Leteo, guardián del loto'] };
export class Comandante extends Guardia {
  constructor(J, op) { super(J, op); this.k = { ...TIPOS[op.tipo] }; [this.nombre, this.voz, this.titulo] = QUIEN[op.tipo]; this.etapa = 1; this.inv = 0; for (const m of this.per.armas) if (m.userData.nombre === 'espada') { this.espada2 = m; m.visible = false; } }
  get minVida() { return this.etapa === 1 ? 0.66 * this.k.vida : this.etapa === 2 ? 0.33 * this.k.vida : 1; }
  mira3() { if (this.montado) return; if (this.estado !== 'muerto' && this.etapa < 4 && this.vida <= this.minVida + 0.01) { if (this.etapa === 3) this.vence(); else this.cambia(); } }
  recibe(dano, x, z, op = {}) {
    if (this.montado) { /* en el carro se cubre con el escudo: a Eufemo no se le mata ahí arriba, se le baja */ if (op.flecha) { const { J, p } = this; J.son.toca('escudo', { x: p.x, y: p.y + 1.2, z: p.z, vol: 1, ref: 8, max: 70 }); J.son.toca('choque', { x: p.x, y: p.y + 1.2, z: p.z, vol: 0.6, ref: 8, max: 70 }); J.fx.chispas(p.x, p.y + 1.25, p.z, 0, 0.5, 0, 12); if (!op.de) J.hud.aviso('Eufemo la para. ¡A los caballos!', 1.6); } return 'bloqueo'; }
    if (this.inv > 0 || this.etapa === 4) { if (!op.de && !op.flecha) this.J.son.toca('escudo', { x: this.p.x, y: this.p.y + 1.2, z: this.p.z, vol: 0.6 }); return; } if (op.escudazo) op = { ...op, escudazo: false, pesado: true }; // el empujón no lo tumba, pero le rompe la guardia
    super.recibe(dano, x, z, op); this.mira3();
  }
  cambia() {
    this.etapa++; this.vida = Math.min(this.vida, (this.etapa === 2 ? 0.66 : 0.33) * this.k.vida); this.inv = 2.1; this.combo = null; this.trasGolpe = null; this.vendido = 0; const A = this.ani; A.haz('cuerno', 1.25); A.grita(1.4); this.J.son.toca('grunido', { x: this.p.x, y: this.p.y + 1.6, z: this.p.z, vol: 1, tono: 0.6, ref: 8 }); this.toco = this.sono = true;
    if (this.etapa === 2) { if (this.arma) this.arma.visible = false; if (this.espada2) this.espada2.visible = true; Object.assign(this.k, { alerta: 'espadaGuardia', ataques: ['tajo', 'reves', 'tajo', 'embiste'], alcance: 2.25, corre: 4.6, escudo: 0.36, aguante: 105 }); } else { if (this.escudo) this.escudo.visible = false; Object.assign(this.k, { ataques: ['mazazo', 'tajo', 'reves', 'mazazo'], corre: 5.0, escudo: 0.06, aguante: 85 }); this.furia = true; }
    this.alPasar?.(this.etapa);
  }
  vence() { this.etapa = 4; this.vida = 1; this.inv = 0; this.combo = null; this.trasGolpe = null; this.ani.haz('aturdido', 0.35); this.roto = 99; this.vendido = 99; this.vx = this.vz = 0; this.J.frena(0.3); this.J.son.toca('grunido', { x: this.p.x, y: this.p.y + 1.6, z: this.p.z, vol: 1, tono: 0.55 }); this.alPasar?.(4); }
  rematado() { if (this.etapa === 4) { this.estado = 'combate'; this.muere({ dx: -Math.sin(this.g), dz: -Math.cos(this.g), f: 0.8 }, { contra: true }); return; } this.estado = 'combate'; this.per.u.uSangre.value = 0.45; this.vida = Math.max(this.minVida, this.vida - 85); this.J.cuenta.golpes++; this.ani.haz('herido'); this.cd = 1.2; this.vendido = 0; this.tVida = 4; this.mira3(); }
  lanza(n) { super.lanza(n); if (this.furia) { this.cd *= 0.72; } if (n === 'embiste') { this.combo = null; this.J.hud.pista('embiste'); } if (this.etapa >= 2 && n === 'tajo' && Math.random() < 0.7) this.combo = 'reves'; if (this.furia && n === 'reves' && Math.random() < 0.4) this.combo = 'mazazo'; }
  e_combate(dt) {
    this.inv -= dt; if (this.etapa === 4) { this.frena(dt, 12); this.ani.postura('vencido'); if (!this.ani.enCurso) this.vendido = 99; const b = this.bl; if (b) this.g = acercaAng(this.g, Math.atan2(this.J.jug.p.x - this.p.x, this.J.jug.p.z - this.p.z), 2, dt); return; }
    if (this.ani.enCurso === 'cuerno') { this.frena(dt); return; }
    const b = this.bl; if (b && b.vivo && this.visto > 0 && this.cd <= 0 && !this.ani.enCurso) { const d = Math.hypot(b.p.x - this.p.x, b.p.z - this.p.z); if (d > 3.4 && d < 6.6 && Math.abs(b.p.y - this.p.y) < 1 && this.etapa < 3 && Math.random() < dt * 1.4) { this.lanza('embiste'); return; } if (this.etapa === 3 && d > 3 && d < 5.4 && Math.random() < dt * 1.2) { this.lanza('mazazo'); return; } }
    super.e_combate(dt);
  }
}
