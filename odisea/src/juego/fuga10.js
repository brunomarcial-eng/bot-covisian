// «Siete años». Odiseo ha intentado irse muchas noches; esta es la última. De la cueva a la cala, a la luz de la luna, bajo los ojos de los búhos.
// La mirada de un búho es un redondel de luz: si te pilla dentro, ulula y despierta a un guardián de cedro. La espada apenas los araña: se corre, se rodea o se esconde uno.
//  un solo paso, en tres tramos: 0 de la cueva a las fuentes · 1 el bosque de los cedros huecos · 2 el cañaveral
import { Etapa, hyp } from './etapa.js';
import { Cedro } from './cedro.js';
import { Vigia, Mochuelo, Alfombra } from './vigia10.js';
import { BAJA, CEDROS, CANAS, alturaO, FUENTES } from '../mundo/ogigia.js';
import { limita, mezcla } from '../nucleo/mates.js';

// Por dónde pasa cada mirada, percha a percha: [x, z, pausa]
const MIRADAS = [
  [[-2.2, -43.6, 0.8], [2.8, -40.6, 0.5], [-3.6, -36.8, 1.0], [0.4, -40.0, 0.4]], [[3.4, -39.2, 0.5], [-1.0, -34.6, 1.1], [2.6, -31.6, 0.7]],
  [[-11.4, -31.0, 0.9], [-6.2, -29.4, 0.6], [-9.6, -24.6, 1.1]], [[-4.6, -25.8, 0.9], [-7.4, -20.6, 0.8], [-2.0, -19.4, 1.0]], [[1.6, -15.4, 0.8], [6.2, -12.4, 0.7], [2.0, -10.4, 1.0]], [[1.0, -14.0, 0.6], [2.4, -7.8, 1.1], [6.6, -8.6, 0.7]],
  [[7.8, -4.6, 0.8], [6.0, 0.6, 0.7], [9.4, 1.6, 0.9]], [[0.0, 6.0, 0.9], [2.8, 10.2, 0.6], [-2.2, 11.4, 1.0]], [[4.4, 11.0, 0.8], [-0.4, 16.4, 0.9], [3.2, 16.8, 0.6]],
];
const HITOS = [[2.15, 'las fuentes'], [5.2, 'el bosque']], POSTE = [0.55, 1.2, 1.9, 2.7, 3.5, 4.3, 5.1, 6.1, 7.1, 8.05];
const en = (a) => { const i = Math.min(BAJA.length - 2, Math.floor(a)), t = a - i, [x0, z0] = BAJA[i], [x1, z1] = BAJA[i + 1]; return [mezcla(x0, x1, t), mezcla(z0, z1, t)]; };
export class Fuga extends Etapa {
  constructor(S, h) { super(S); this.av = 0; this.i = h?.i || 0; this.vig = []; this.oculto = false; this.tOc = 0; this.iG = 0; this.tSil = 0; }
  donde() { return [0.4, -54.5, 0]; }
  oleaje(p) { return 0.05 + 0.22 * limita((p.z + 16) / 44); }
  ini(h) {
    const { J, S, M } = this; this.sue = new Alfombra(alturaO, -20, 20, -54, 24); const p = J.jug.p; J.jug.arma = 'espada'; J.son.estado('sigilo'); S.isla = 0; this.av = this.i ? HITOS[this.i - 1][0] : 0; if (!h) J.cuenta.buhos10 = 0;
    CEDROS.forEach(([x, z, g], k) => { if (z < p.z - 14) return; const q = new Cedro(J, { tipo: k % 2 ? 'cedroL' : 'cedro', x, z, g, y: alturaO(x, z), hueco: [x, z, g], duerme: true, pierde: 2.4, clave: 'c', meta: null, alDespertar: () => this.despierto(q), alPerder: () => this.perdido(q) }); q.k.corre = 4.7; J.guardias.push(q); this.mia({ quita: () => { q.quita(); const i = J.guardias.indexOf(q); if (i >= 0) J.guardias.splice(i, 1); } }); (this.ced ||= []).push(q); });
    M.perchas.forEach((q, k) => { if (q.z < p.z - 12) return; this.vig.push(this.mia(new Vigia(this, q, MIRADAS[k], { i: k, r: k < 2 ? 2.0 : 2.25, vel: k < 2 ? 1.9 : 2.3 }))); });
    this.iG = POSTE.findIndex((a) => a > this.av + 0.4); const [x, z] = this.poste(); this.mo = this.mia(new Mochuelo(J, x, this.sue.en(x, z) + 0.05, z)); J.hud.pista('buho10'); J.hud.pista('mata10'); if (!h) J.hud.dialogo([['Odiseo', 'Duerme. Esta noche hay luna.', 2.2], ['Odiseo', 'Un mochuelo blanco. No es de los de ella.', 2.6]]);
  }
  poste(i = this.iG) { const a = POSTE[Math.min(POSTE.length - 1, i)], [x, z] = en(a), [x2, z2] = en(Math.min(8.9, a + 0.1)), dx = x2 - x, dz = z2 - z, l = hyp(dx, dz) || 1, s = i % 2 ? 1.5 : -1.5; return [x + dz / l * s, z - dx / l * s]; }
  // ¿Está Odiseo donde no se le ve? Agachado en una mata o entre las cañas
  tapado(ju) { if (!ju.agachado) return false; for (const r of this.M.T.refugios) if (hyp(r.x - ju.p.x, r.z - ju.p.z) < r.r + 0.35) return true; return hyp(ju.p.x - CANAS.x, ju.p.z - CANAS.z) < CANAS.r - 3.5; }
  // ------------------------------------------------------------ los delatan
  delata(v) {
    const { J, S } = this, p = this.ju.p, b = v.b.p; J.cuenta.buhos10 = (J.cuenta.buhos10 || 0) + 1; J.son.toca('buho', { x: b.x, y: b.y, z: b.z, vol: 1.2, ref: 14 }); J.hud.aviso('¡El búho te ha visto!', 1.8); const [ax, az] = en(Math.min(8.9, this.av + 1.1)), l = this.ced.filter((g) => g.vivo && g.modoC === 'duerme').sort((a, c) => hyp(a.p.x - ax, a.p.z - az) - hyp(c.p.x - ax, c.p.z - az)) /* el que le corta el paso, no el que ya dejó atrás */, ya = this.ced.filter((g) => g.vivo && g.modoC === 'pelea').length;
    if (l[0] && ya < 3 && hyp(l[0].p.x - p.x, l[0].p.z - p.z) < 34) J.luego(0.4, () => { if (S.et !== this) return; l[0].despierta(p, 0.6); if (this.ju.sprint) l[1]?.despierta(p, 0.6); }); J.hud.pista('cedro10');
  }
  despierto(q) { const { J, S } = this; J.son.estado('combate'); S.di('desp', ['Odiseo', 'Ese cedro ha abierto los ojos.', 2]); void q; J.hud.pista('huye10', true); S.texto(); }
  perdido() { const { J } = this; J.hud.aviso('Te ha perdido', 1.6); if (!this.ced.some((g) => g.vivo && g.modoC === 'pelea')) J.son.estado('sigilo'); this.S.texto(); }
  // Correr junto a un cedro hueco, o entre las cañas, también los despierta
  ruidos(dt) {
    const { J } = this, ju = this.ju, v = hyp(ju.v.x, ju.v.z), corre = v > 3.6 && !ju.agachado, ca = hyp(ju.p.x - CANAS.x, ju.p.z - CANAS.z) < CANAS.r - 3; if (ca && v > 0.8 && (this.tCa = (this.tCa || 0) - dt * v) < 0) { this.tCa = 1.5; J.son.toca('hojas', { x: ju.p.x, y: ju.p.y + 0.5, z: ju.p.z, vol: corre ? 0.9 : 0.25, tono: corre ? 0.8 : 1.2 }); }
    for (const g of this.ced) { if (g.modoC !== 'duerme') continue; const d = hyp(g.p.x - ju.p.x, g.p.z - ju.p.z), R = ju.sprint ? 9 : ca ? 8 : 4.6; g.oidoC = limita((g.oidoC || 0) + (corre && d < R ? dt / (ju.sprint ? 0.5 : 1.1) : -dt * 0.5)); if (g.oidoC > 0.25 && !g.av1) { g.av1 = true; g.cruje(0.7, 0.6); J.hud.pista('ruido10'); } if (g.oidoC <= 0) g.av1 = false; if (g.oidoC > 0) g.per.talla.uAscua.value = g.asc = g.oidoC * 0.7; if (g.oidoC >= 1) { g.oidoC = 0; g.despierta(ju.p, 0.9); } }
  }
  // ------------------------------------------------------------ el que guía
  guia(dt) {
    const { S } = this, m = this.mo, p = this.ju.p; if (this.oculto) { m.ojos = 1; } const pel = this.ced.some((g) => g.vivo && g.modoC === 'pelea'), peligro = pel || this.vig.some((v) => v.k > 0.2 && (v.dentro(p, 2.6) || v.modo === 'sigue')); m.ojos = peligro ? 0 : 1; if (peligro && !this.pel) S.di('ojos', ['Odiseo', 'Ha cerrado los ojos. Quieto.', 1.8]); this.pel = peligro;
    if (m.posado && hyp(p.x - m.p.x, p.z - m.p.z) < 5.2 && !pel && this.iG < POSTE.length - 1) { this.iG++; const [x, z] = this.poste(); m.va(x, this.sue.en(x, z) + 0.05, z); } if (m.posado && (m.tU -= dt) < 0 && !peligro) m.ulula(0.55); m.paso(dt);
  }
  avanza() { const p = this.ju.p; let m = 1e9, a = 0; for (let i = 1; i < BAJA.length; i++) { const [ax, az] = BAJA[i - 1], [bx, bz] = BAJA[i], dx = bx - ax, dz = bz - az, t = limita(((p.x - ax) * dx + (p.z - az) * dz) / (dx * dx + dz * dz)), d = hyp(p.x - ax - dx * t, p.z - az - dz * t); if (d < m) { m = d; a = i - 1 + t; } } if (a > this.av) this.av = a; const h = HITOS[this.i]; if (h && this.av >= h[0] && !this.ced.some((g) => g.vivo && g.modoC === 'pelea') && !this.vig.some((v) => v.modo === 'sigue')) { this.i++; this.logra(h[1], { p: 0, i: this.i, en: [+p.x.toFixed(1), +p.z.toFixed(1)], g: +this.ju.g.toFixed(2) }); this.S.di('t' + this.i, this.i === 1 ? ['Odiseo', 'Seis cedros huecos. Que no se despierten.', 2.2] : ['Odiseo', 'Ya huelo el mar.', 1.6]); } }
  paso(dt) {
    const { J, S } = this, ju = this.ju; const o = this.tapado(ju); this.oculto = o; for (const v of this.vig) v.paso(dt); this.ruidos(dt); this.guia(dt); this.avanza(); if (!this.va) return; const pe = this.ced.some((g) => g.vivo && g.modoC === 'pelea'); if (pe !== this.pe) { this.pe = pe; J.son.estado(pe ? 'combate' : 'sigilo'); }
    // las cuatro fuentes suenan
    if ((this.tF = (this.tF || 0) - dt) < 0) { this.tF = 0.9; for (const f of FUENTES) if (hyp(f.x - ju.p.x, f.z - ju.p.z) < 14 && Math.random() < 0.4) J.son.toca('chapoteo', { x: f.x, y: 8.4, z: f.z, vol: 0.12, tono: 1.5 }); }
    // con los guardianes en los talones no hay playa que valga: primero, que le pierdan
    if (ju.p.z > 20.5) { if (this.ced.some((g) => g.vivo && g.modoC === 'pelea' && hyp(g.p.x - ju.p.x, g.p.z - ju.p.z) < 13)) { if (!(this.tSg > J.t)) { this.tSg = J.t + 9; J.hud.aviso('¡Te siguen hasta la playa!', 1.8); S.di('sig', ['Odiseo', 'A las cañas. Agachado no me verán.', 2]); } return; } if (!J.cuenta.buhos10) J.cuenta.sinBuhos = 1; S.acaba(); }
  }
  texto(E) { const pe = this.ced?.some((g) => g.vivo && g.modoC === 'pelea'); if (pe) E('Que te pierdan de vista', 'Agáchate en una mata o entre las cañas'); else E('Llega a la cala', this.i > 1 ? 'Agachado, las cañas te tapan' : 'Que ningún búho te mire'); }
  marcas(l, pon) { this.S.enemigos(l, undefined); const g = l.filter(() => false); void g; for (let i = l.length; i--;) if (l[i].color === '#c4553c' && !this.ced.some((c) => c.vivo && c.modoC !== 'duerme' && Math.abs(c.p.x - l[i].x) < 0.1 && Math.abs(c.p.z - l[i].z) < 0.1)) l.splice(i, 1); const m = this.mo?.p; if (m) l.push({ x: m.x, y: m.y + 1.25, z: m.z }); void pon; }
  medidor() { let q = null; for (const v of this.vig) if (v.vis > 0.02 && (!q || v.vis > q.vis) || v.modo === 'sigue') q = v; if (!q) return null; const b = q.b.p; return { tipo: 'ojo', x: b.x, y: b.y + 1.1, z: b.z, v: q.modo === 'sigue' ? 1 : q.vis, alerta: q.vis > 0.05, abre: 1 }; }
}
