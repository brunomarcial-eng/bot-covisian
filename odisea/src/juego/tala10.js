// «El hacha». Tres árboles para una balsa: el chopo, el aliso y el abeto del mástil. Se cortan con el mismo botón con que se pelea,
// y caen hacia donde uno mira: también encima de quien viene a impedirlo.
//  pasos: 0 el chopo · 1 el aliso, y los que vienen en fila · 2 los que quedan · 3 el abeto, hacia la cala · 4 los últimos
import { Etapa, hyp } from './etapa.js';
import { Arbol10 } from './arboles10.js';
import { Mochuelo } from './vigia10.js';
import { ASTILLERO, SOTO } from '../mundo/ogigia.js';

const GOLPES = [3, 4, 5], FILA = [['cedro', 12.0, 3.4], ['cedroL', 10.6, 4.6], ['cedro', 10.4, 2.6]], RESTO = [['cedro', 11.4, 3.2], ['cedroL', 15.4, 24.6], ['cedro', 17.0, 25.4]];
export class Hachero extends Etapa {
  donde(h, p) { return p > 2 ? [22.4, 8.0, -0.6] : p > 1 ? [22.0, 6.0, -1.6] : p > 0 ? [22.0, 5.4, 0.9] : [9.6, 2.6, 1.45]; }
  ini(h, p) {
    const { J, S, M } = this; J.jug.arma = 'espada'; J.jug.escudo = false; J.jug.hacha = true; const nc = p > 3 ? 3 : p > 2 ? 2 : p > 0 ? (p > 1 ? 2 : 1) : 0; S.arboles(45, nc); this.ar = M.talables.map((a, i) => (i < nc ? null : this.mia(new Arbol10(this, a, { golpes: GOLPES[i], an: i === 2 ? 1.7 : 1.55, tono: i === 2 ? 1.15 : 1.5, prisa: i === 2 ? 1.6 : 2.4, rumbo: i === 2 ? Math.atan2(ASTILLERO.x - a.x, ASTILLERO.z - 6 - a.z) : undefined, holgura: 0.62, espera: i === 1 ? (o) => !this.vienen || this.pronto(o) : undefined }))));
    this.mo = this.mia(new Mochuelo(J, 15.2, M.altura(15.2, 3.0) + 0.05, 3.0)); this.vuela(); if (p === 0) { J.hud.pista('tala10'); J.hud.dialogo([['Odiseo', 'Aliso, chopo y abeto. Secos de años: flotarán.', 2.8]]); } if (p === 2) this.manda(FILA.slice(0, 2)); if (p === 4) this.manda(RESTO);
  }
  arbol() { const p = this.S.paso_; return this.ar?.[p > 2 ? 2 : p > 0 ? 1 : 0]; }
  vuela() { const a = this.arbol()?.a; if (!a || !this.mo) return; const x = a.x + (a.i === 1 ? 2.2 : -1.8), z = a.z + 1.8; this.mo.va(x, this.M.altura(x, z) + 0.05, z); }
  // Los que vienen: el mochuelo se posa del lado del que llegan y ulula
  manda(L) {
    const { J, S } = this; const l = S.nace(L.map(([tipo, x, z]) => ({ tipo, x, z, g: Math.atan2(SOTO.x - x, SOTO.z - z), clave: 'v' }))); for (const g of l) { g.alerta?.(); g.estado = 'combate'; g.cd = 1; } const [, x, z] = L[0], dx = SOTO.x - x, dz = SOTO.z - z, d = hyp(dx, dz) || 1, mx = x + dx / d * 4, mz = z + dz / d * 4 + 1.6; this.mo.va(mx, this.M.altura(mx, mz) + 0.05, mz); this.mo.mira = { x, y: this.M.altura(x, z), z }; J.luego(0.9, () => { if (S.et === this) this.mo.ulula(1.2, 1.12); }); J.son.toca('buho', { x, y: this.M.altura(x, z) + 5, z, vol: 0.9, ref: 14 }); J.son.estado('combate'); this.pelea = true; return l;
  }
  espadazo(n, d) { const a = this.arbol(); if (!a) return false; if (!this.ju.hacha) { if (a.alLado(this.ju)) this.ju.pideHacha(); return false; } return a.golpe(this.ju, d); }
  alTajo(a) {
    const { J, S } = this, p = S.paso_; if (p === 1 && a.n >= a.golpes - 1 && !this.vienen) { this.vienen = true; this.tV = J.t; for (const g of this.manda(FILA)) g.k.corre = 2.5; J.hud.aviso('¡Vienen por la senda!', 1.8); J.hud.pista('fila10', true); S.texto(); }
    if (p === 3 && a.n >= 2 && !this.segunda) { this.segunda = true; this.manda(RESTO); S.di('dos', ['Odiseo', 'Otra vez. No quieren que me vaya.', 2]); S.texto(); }
  }
  // El último hachazo se guarda hasta que haya alguien debajo, o encima de uno: quien aporrea el botón no malgasta el árbol
  pronto(o) { if (this.J.t - this.tV > 12) return false; return !this.J.guardias.some((g) => g.vivo && g.clave === 'v' && (o.debajo(g.p, 0.3) || hyp(g.p.x - this.ju.p.x, g.p.z - this.ju.p.z) < 2.6)); }
  aguanta() { if (this.vienen) this.S.di('aun', ['Odiseo', 'Está a punto de caer. Que se acerquen.', 1.9]); }
  torcido() { this.S.di('torc', ['Odiseo', 'Así no. Que caiga hacia la cala.', 1.8]); this.J.hud.pista('rumbo10', true); }
  alSuelo(a, n) {
    const { J, S } = this, p = S.paso_; if (p === 0) { S.di('uno', ['Odiseo', 'Uno.', 1.0]); this.logra('el chopo', { p: 1 }); S.pasa(1); this.vuela(); J.hud.pista('hojas10'); return; }
    if (p === 1) { for (const g of J.guardias) if (g.vivo && g.clave === 'v') g.k.corre = 3.5; if (n) S.di('zas', ['Odiseo', n > 2 ? 'Los tres. Buen árbol.' : 'Leña.', 1.6]); this.logra('el aliso', { p: this.quedanV() ? 2 : 3 }); if (this.quedanV()) { S.pasa(2); J.hud.pista('parte10'); } else this.tercero(); return; }
    if (p === 3) { S.di('mas', ['Odiseo', 'Ya tengo mástil.', 1.4]); this.logra('el mástil', { p: 4 }); S.pasa(4); this.mira(); }
  }
  quedanV() { return this.J.guardias.filter((g) => g.vivo && g.clave === 'v').length; }
  tercero() { this.pelea = false; this.J.son.estado('sigilo'); this.S.pasa(3); this.logra('el soto', { p: 3 }); this.mo.mira = null; this.vuela(); this.J.hud.pista('rumbo10'); }
  mira() { if (this.S.paso_ === 4 && !this.quedanV() && !this.fuera) { this.fuera = true; this.J.son.estado('sigilo'); this.J.luego(1.6, () => { if (this.va) this.S.acaba(); }); } }
  alCaer() { if (this.quedanV()) return; const p = this.S.paso_; if (p === 2) this.tercero(); else if (p === 4) this.mira(); else this.J.son.estado('sigilo'); }
  paso(dt) { for (const a of this.ar) a?.paso(dt); this.mo.paso(dt); const p = this.S.paso_; if (p === 2 && !this.quedanV()) this.tercero(); }
  texto(E) { const p = this.S.paso_, a = this.arbol(); if (p === 0) E('Tala el chopo', a?.n ? 'Cae hacia donde miras' : 'Golpea el tronco con el hacha'); else if (p === 1) this.vienen ? E('Tírales el aliso encima', 'Que estén dentro de la franja') : E('Tala el aliso', 'Al fondo del soto'); else if (p === 2 || p === 4) E('Acaba con los guardianes', 'El hacha parte los escudos'); else if (p === 3) E('Tala el abeto del mástil', 'Que caiga hacia la cala'); }
  marcas(l, pon) { const a = this.arbol(); if (a?.enPie) pon(a.a.x, a.a.z, 2.4); this.S.enemigos(l, 'v'); }
  medidor() { const a = this.arbol(); return a?.enPie && a.n ? { tipo: 'barra', fig: { p: { x: a.a.x, y: a.a.y, z: a.a.z }, cabeza: () => ({ x: a.a.x, y: a.a.y + 1.7, z: a.a.z }), ojos: () => a.a.y + 1.7 }, v: a.n / a.golpes, color: '#e8c06a', dy: 0.4 } : null; }
}
