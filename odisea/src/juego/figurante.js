// Personajes de escena: compañeros, gentío y ejército. Sin inteligencia, solo dirección.
import * as THREE from '../../vendor/three.min.js';
import { creaPersonaje } from '../personajes/modelo.js';
import { cuelga, sigueManos, GIRO_ESCUDO } from '../personajes/armas.js';
import { Animador } from '../personajes/animacion.js';
import { iluminaPersonaje } from './guardia.js';
const PAPELES = { circe: 'dama', doncella: 'dama', ninfa: 'dama', hermes: 'sereno', eolo: 'sereno', heraldo: 'sereno', anticlea: 'dama', antenor: 'sereno', tiresias: 'sereno', agamenon: 'sereno' };
export class Figurante {
  constructor(J, modelo, op) {
    this.J = J; const per = this.per = creaPersonaje(modelo, { detalle: op.detalle ?? J.cal.detalle, sombra: op.sombra ?? true }); this.ani = new Animador(per); this.p = { x: op.x, y: op.y, z: op.z }; this.g = op.g || 0; this.vx = 0; this.vz = 0; this.padre = op.padre || J.M.escena; this.fijo = !!op.padre; const a = op.armas || '';
    if (a.includes('l')) cuelga(per, 'lanza', 1); if (a.includes('e')) cuelga(per, 'espada', 1); if (a.includes('s')) cuelga(per, 'escudo', 0, GIRO_ESCUDO); if (a.includes('m')) cuelga(per, 'pelta', 0, GIRO_ESCUDO); if (a.includes('v')) cuelga(per, 'venablo', 1); for (const [q, n] of [['h', 'hoz'], ['k', 'maza'], ['f', 'flor'], ['r', 'lazada'], ['b', 'vara'], ['c', 'copa'], ['u', 'tarro']]) if (a.includes(q)) cuelga(per, n, 1); if (a.includes('t')) this.tea = cuelga(per, 'tea', op.manoTea ?? 0);
    if (this.tea) { this.fuego = { x: op.x, y: op.y + 2, z: op.z, tam: 0.42, tipo: 'mano', luz: { on: true }, enc: 1 }; J.M.fuego.lista.push(this.fuego); J.M.fuego.refresca(); if (op.alumbra) { this.luz = { x: op.x, y: op.y + 2, z: op.z, f: 5, on: true }; J.lucesDin.push(this.luz); } }
    if (op.papel !== null) this.ani.actua(op.papel || PAPELES[modelo] || 'hombre'); this.ani.postura(op.pose || 'libre'); this.padre.add(per.raiz); per.raiz.scale.setScalar(op.talla || 1); if (op.lejos) per.pon(2); for (let i = 0; i < 30; i++) this.ani.paso(0.05); this.lejos = op.lejos; this.control = op.control; J.figurantes.push(this); this.coloca(); sigueManos(per);
  }
  dice(t) { this.ani.habla(Math.min(3, 0.3 + t * 0.7)); }
  coloca() { const r = this.per.raiz; r.position.set(this.p.x, this.p.y, this.p.z); r.rotation.y = this.g; }
  paso(dt) {
    this.control?.(this, dt); if (!this.fijo) { this.p.x += this.vx * dt; this.p.z += this.vz * dt; } this.coloca(); const s = Math.sin(this.g), k = Math.cos(this.g); this.ani.paso(dt, this.vx * k - this.vz * s, this.vx * s + this.vz * k, 0.3); sigueManos(this.per);
    if (this.tea) { const m = this.tea.matrix.elements, x = m[12] + m[8] * 0.42, y = m[13] + m[9] * 0.42, z = m[14] + m[10] * 0.42, F = this.fuego; F.x = this.p.x + x * k + z * s; F.y = this.p.y + y; F.z = this.p.z - x * s + z * k; this.J.M.fuego.mueve(F); if (this.luz) { this.luz.x = F.x; this.luz.y = F.y; this.luz.z = F.z; } }
    iluminaPersonaje(this.J, this, dt);
  }
  quita() { const { J } = this; this.padre.remove(this.per.raiz); this.per.mat.dispose(); this.per.esq.esqueleto.dispose(); if (this.fuego) { const l = J.M.fuego.lista; l.splice(l.indexOf(this.fuego), 1); J.M.fuego.refresca(); } if (this.luz) J.lucesDin.splice(J.lucesDin.indexOf(this.luz), 1); const i = J.figurantes.indexOf(this); if (i >= 0) J.figurantes.splice(i, 1); }
}
void THREE;
