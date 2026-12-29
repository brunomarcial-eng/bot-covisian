// La tierra sin sol. De la nave a la peña con una tea en la mano y el carnero negro atado detrás. Los cimerios cazan a oscuras: la luz los ciega, y se llevan la víctima si te descuidas.
// La tea se gasta; alzarla la gasta el triple. En cada claro hay leña: encenderla rellena la tea y limpia de cimerios el sitio.
//  pasos: 0 el camino, con tres hogueras, y el cerco junto a la peña · 1 la peña
import { Etapa, hyp, az } from './etapa.js';
import { Res } from './rebano.js';
import { Cabo } from '../graficos/vela.js';
import { FOSO, SENDA } from '../mundo/erebo.js';
import { RASCA } from './faenas.js';
import { limita, acerca, difAng } from '../nucleo/mates.js';

// Las hogueras, y dónde empieza la partida desde cada una
const FUEGOS = [[-13.6, 19.2, 'la primera hoguera'], [-8.6, 4.4, 'la segunda hoguera'], [6.8, -5.4, 'la tercera hoguera']];
// Lo que sale de la niebla. t: tramo que lo despierta (0: de la nave a la primera hoguera…); en: al llegar cerca de qué punto; cuántos y cuántos roban
const ASALTOS = [
  { t: 0, en: [-2.4, 35], r: 5, n: 1, ladrones: 0 }, { t: 0, en: [-8, 27.4], r: 5, n: 2, ladrones: 1 }, { t: 0, fuego: 0, n: 3, ladrones: 1 },
  { t: 1, en: [-10, 14], r: 4.5, n: 2, ladrones: 1 }, { t: 1, fuego: 1, n: 4, ladrones: 1 },
  { t: 2, en: [-1, 2.4], r: 5, n: 3, ladrones: 1 }, { t: 2, fuego: 2, n: 4, ladrones: 2 },
  { t: 3, en: [3.6, -13], r: 5, n: 4, ladrones: 2 },
];
const LLAMA = 78, ALCANCE = 6.6, ABRE = 0.95;

// El carnero negro: va detrás de quien lleva la cuerda
class Victima extends Res {
  constructor(J, op) { super(J, op); this.ladron = null; this.on = true; this.estado = 'llevado'; }
  get x() { return this.p.x; } get y() { return this.p.y; } get z() { return this.p.z; }
  frena(dt, k) { if (this.estado !== 'llevado' || this.enTira || !this.quien) { super.frena(dt, k); return; } this.enTira = true; const q = this.quien, d = hyp(q.x - this.p.x, q.z - this.p.z), L = this.ladron ? 1.5 : 2.3; this.cu.cabQ = this.ladron ? -0.15 : 0.12; if (d > L) this.anda(q.x, q.z, limita(1.1 + (d - L) * 1.9, 0.6, 5.6), dt, L - 0.2, q.y); else super.frena(dt, 5); this.enTira = false; }
}

export class Brumas extends Etapa {
  constructor(S) { super(S); this.llama = 1; this.alza = 0; this.hechos = new Set(); this.cuerda = true; this.tCaptura = 0; this.cer = 0; this.tCer = 0; }
  donde(h, p) { if (h?.i) { const [x, z] = FUEGOS[h.i - 1]; return [x + (h.i === 3 ? -2.2 : 2.4), z - 1.2, 3.0]; } return [1.6, 40.0, 3.6]; }
  ini(h) {
    const { J, S } = this, ju = this.ju, p = ju.p, i = this.i = h?.i || 0; ju.escudo = false; ju.tea = true; this.fu = FUEGOS.map(([x, z], k) => S.hoguera(x, z, k < i)); S.hombres(p.x, p.z + 0.4, ju.g); J.tropa.ordena({ tipo: 'sigue' });
    const g = ju.g, a = [p.x - Math.sin(g) * 2.2 + 0.4, p.z - Math.cos(g) * 2.2]; this.res = this.mia(new Victima(J, { x: a[0], z: a[1], g, tam: 1.12, capa: 4 })); this.cabo = this.mia(new Cabo(J.M.escena, J.M.tex, 0.017, 12)); this.F = { x: p.x, y: p.y + 1.4, z: p.z, tam: 0.15, halo: 0.55, tipo: 'mano', luz: { on: true }, enc: 1 }; J.M.fuego.lista.push(this.F); J.M.fuego.refresca(); this.L = { x: p.x, y: p.y + 1.6, z: p.z, f: 6, on: true, dia: true }; J.lucesDin.push(this.L); this.presa = this.res; this.arde(0);
    if (!i) { S.di('ini', ['Euríloco', 'Aquí nunca ha salido el sol.', 2.2], ['Odiseo', 'Circe lo dijo: un carnero negro, y no soltarlo hasta la peña.', 3.2]); J.luego(6.5, () => { if (this.va && !this.v1) J.hud.pista('tea', true); }); }
  }
  fin() { const { J } = this, l = J.M.fuego.lista, i = l.indexOf(this.F); if (i >= 0) l.splice(i, 1); J.M.fuego.refresca(); const k = J.lucesDin.indexOf(this.L); if (k >= 0) J.lucesDin.splice(k, 1); this.ju.tea = false; this.ju.escudo = true; super.fin(); }
  // ------------------------------------------------------------ la tea
  arde(dt) {
    const { J, F, L } = this, ju = this.ju; const al = this.alza, v = 0.25 + 0.75 * limita(this.llama * 2.2), T = 0.150 * v * (1 + 0.22 * al); if (Math.abs(T - F.tam) > 0.008) { F.tam = T; J.M.fuego.refresca(); } const s = Math.sin(ju.g), c = Math.cos(ju.g); L.x = ju.p.x + s * 0.5 + c * 0.35; L.z = ju.p.z + c * 0.5 - s * 0.35; L.y = ju.ojos() + 0.45; L.f = acerca(L.f, (1.0 + 2.0 * v) * (1 + 0.8 * al), 9, dt || 1);
  }
  trasBrazos() { const { J, F } = this, ju = this.ju; if (!J.brazos.puntaTea(F)) { const s = Math.sin(ju.g), c = Math.cos(ju.g); F.x = ju.p.x + c * 0.5 - s * 0.2; F.z = ju.p.z - s * 0.5 - c * 0.2; F.y = ju.ojos() - 0.45; } J.M.fuego.mueve(F); }
  tea(dt) {
    const { J } = this, ju = this.ju, arriba = ju.bloquea && ju.arma !== 'arco' && this.llama > 0.02; this.alza = acerca(this.alza, arriba ? 1 : 0, 11, dt); if (arriba && !this.arriba) J.son.toca('encender', { vol: 0.42, tono: 1.5 }); this.arriba = arriba; const junto = this.fu.some((f) => f.on && hyp(f.x - ju.p.x, f.z - ju.p.z) < 3.6); if (junto) { if (this.llama < 0.9 && !this.dichoLl) { this.dichoLl = true; J.son.toca('encender', { vol: 0.6 }); } this.llama = Math.min(1, this.llama + dt * 0.9); } else { this.dichoLl = false; this.llama = Math.max(0, this.llama - dt / LLAMA * (arriba ? 3.2 : 1)); }
    if (this.llama <= 0 && !this.aviso0) { this.aviso0 = true; J.son.toca('apagar', { vol: 0.5 }); this.S.di('sinll', ['Odiseo', 'Quedan brasas. Hay que llegar a la leña.', 2.2]); } if (this.llama > 0.3) this.aviso0 = false;
    for (const g of J.guardias) {
      if (!g.ciega || !g.vivo) continue; const dx = g.p.x - ju.p.x, dz = g.p.z - ju.p.z, d = hyp(dx, dz); if (arriba && this.alza > 0.5 && d < ALCANCE && Math.abs(difAng(ju.g, Math.atan2(dx, dz))) < ABRE && Math.abs(g.p.y - ju.p.y) < 1.6) { if (g.ciega(2.7, ju.p)) { this.v1 = true; if (J.cuenta.cegados === 1) this.S.di('cie', ['Perimedes', '¡La luz les quema los ojos!', 1.8]); } }
      for (const f of this.fu) if (f.on && hyp(g.p.x - f.x, g.p.z - f.z) < 5.6) { if (!(g.tHarto > 0)) g.ciega(1.6, f); else if (!(g.tCiego > 0)) { g.luzDe.x = f.x; g.luzDe.z = f.z; g.tHuye = 0.3; } } // junto a una hoguera no se acercan
    }
  }
  // ------------------------------------------------------------ el carnero y su cuerda
  mano() { const ju = this.ju, s = Math.sin(ju.g), c = Math.cos(ju.g); return { x: ju.p.x - s * 0.22 + c * 0.24, y: ju.p.y + (ju.agachado ? 0.62 : 0.98), z: ju.p.z - c * 0.22 - s * 0.24 }; }
  carnero(dt) {
    const { J, S } = this, r = this.res, ju = this.ju; r.quien = this.cuerda ? ju.p : r.ladron ? r.ladron.p : null; r.estado = r.quien ? 'llevado' : 'atado'; r.paso(dt); if (!this.va) return; r.aparta(ju.p); const M = r.cu, s = Math.sin(r.g), c = Math.cos(r.g), t = r.tam, cu = { x: r.p.x + s * 0.44 * t, y: r.p.y + 0.70 * t, z: r.p.z + c * 0.44 * t }; void M;
    const m = this.cuerda ? this.mano() : r.ladron ? { x: r.ladron.p.x - Math.sin(r.ladron.g) * 0.25, y: r.ladron.p.y + 0.95, z: r.ladron.p.z - Math.cos(r.ladron.g) * 0.25 } : { x: r.p.x + s * 1.5, y: J.M.altura(r.p.x + s * 1.5, r.p.z + c * 1.5) + 0.03, z: r.p.z + c * 1.5 }, d = hyp(m.x - cu.x, m.z - cu.z); this.cabo.pon(cu, m, this.cuerda || r.ladron ? limita(0.45 - d * 0.11, 0.04, 0.45) : -0.02, r.ladron ? 0.02 : 0);
    if (r.ladron) { this.tCaptura += dt; if ((this.tBa = (this.tBa || 0) - dt) < 0) { this.tBa = 2.2; r.bala(1); } }
  }
  alCoger(g) { const { J, S } = this; this.cuerda = false; this.tCaptura = 0; J.cuenta.suelta8 = (J.cuenta.suelta8 || 0) + 1; this.res.bala(1); J.hud.aviso('¡Se llevan el carnero!', 1.8); S.di('rob', ['Euríloco', '¡Se lo llevan! ¡Al de la cuerda!', 1.8]); if (J.tropa.orden.tipo === 'sigue') J.tropa.l.forEach((h) => { if (!h.bl) { h.bl = g; h.tDec = 1.2; } }); S.interactua(); S.texto(); }
  alSoltar() { const { S } = this; if (!this.va) return; this.res.bala(0.8); S.di('sue', ['Odiseo', 'La cuerda. Rápido.', 1.4]); S.interactua(); S.texto(); }
  // ------------------------------------------------------------ los asaltos
  asalta(o, k) {
    const { J, S } = this; this.hechos.add(k); const n = Math.max(1, Math.min(o.n, S.baja(3, 9)) + (J.dif.dano > 1.3 && o.n > 2 ? 1 : 0)), c = o.en || FUEGOS[o.fuego], l = []; for (let i = 0; i < n; i++) { const [x, z] = S.puesto(c[0], c[1], 9, 15, 10), roba = i < o.ladrones; let b = S.puesto(c[0], c[1], 9, 14, 9); l.push({ tipo: i % 2 ? 'cimerioL' : 'cimerioK', x, z, g: Math.atan2(c[0] - x, c[1] - z), clave: 'c', roba, guia: !!o.guia && i === n - 1, presa: this.res, borde: b, estado: 'combate', alCoger: (g) => this.alCoger(g), alSoltar: (g) => this.alSoltar(g) }); }
    for (const g of S.nace(l)) { g.estado = 'combate'; g.bl = J.jug; } J.son.toca('alerta', { x: l[0].x, y: this.ju.p.y + 1.5, z: l[0].z, vol: 0.8, tono: 0.7, ref: 12 }); J.son.estado('combate'); if (k === 0) { S.di('a0', ['Perimedes', 'Ahí hay alguien. Mirad cómo husmea.', 2]); J.luego(1.6, () => { if (this.va) J.hud.pista('tea', true); }); } S.texto();
  }
  // Junto a la peña ya no hay leña: lo que quede de tea, la espada y los dos hombres. Dos oleadas, y con la segunda viene el que los guía
  cerca() {
    const { S } = this, k = ++this.cer, en = [FOSO.x, FOSO.z + 6]; this.tCer = 2.4; if (k === 1) S.di('cer1', ['Odiseo', 'La peña. Aquí es.', 1.6], ['Euríloco', '¡Nos han rodeado! ¡Espaldas a la piedra!', 2.2]); else S.di('cer2', ['Perimedes', 'Ese es más alto que los otros. Le abren paso.', 2.4], ['Odiseo', 'Es el que los guía. ¡El carnero, detrás de mí!', 2.4]);
    this.asalta(k === 1 ? { en, n: 5, ladrones: 1 } : { en, n: 5, ladrones: 2, guia: true }, 20 + k);
  }
  quedan() { return this.S.vivos('c'); }
  usables() {
    const { J, S } = this, l = []; if (S.paso_ !== 0) return l; const r = this.res;
    this.fu.forEach((f, i) => { if (f.on) return; const ju = this.ju, n = () => { const dx = ju.p.x - f.x, dz = ju.p.z - f.z, d = hyp(dx, dz) || 1; return [dx / d, dz / d]; }, P = () => { const [x, z] = n(); return { x: f.x + x * 0.34, y: f.y + 0.40, z: f.z + z * 0.34 }; }; l.push({ x: f.x, y: f.y + 0.9, z: f.z, r: 2.8, texto: 'Encender la hoguera', mant: 1.7, cola: 0.35, guarda: true, ok: () => !f.on && i === this.i, faena: { tipo: 'prende', baja: () => 0.42, punto: P, mira: P, sitio: () => { const [x, z] = n(); return { x: f.x + x * 1.12, z: f.z + z * 1.12 }; } }, mientras: (p, dt) => { const q = P(); if (Math.random() < 0.25 + p) J.fx.una(q.x + az(0.2), q.y, q.z + az(0.2), az(0.3), 0.6 + Math.random() * p * 1.4, az(0.3), 0.5, 0.012 + 0.02 * p, 2.6, 0.95, 0.2, 0.9, -0.3); if (Math.random() < dt * 5) J.son.toca('hojas', { vol: 0.25, tono: 1.4 }); }, haz: () => this.prende(i) }); });
    l.push({ get x() { return r.p.x; }, get y() { return r.p.y + 0.9; }, get z() { return r.p.z; }, r: 2.3, texto: 'Coger la cuerda', mant: 0.5, cola: 0.2, ok: () => !this.cuerda && !r.ladron, faena: { tipo: 'agarra', pie: true, baja: () => 0.35, manos: () => { const s = Math.sin(r.g), c = Math.cos(r.g), q = [r.p.x + s * 0.62, r.p.y + 0.72, r.p.z + c * 0.62]; return [[q[0] - 0.08, q[1], q[2]], [q[0] + 0.08, q[1] + 0.04, q[2]]]; }, eje: () => [[0, 1, 0], [0, 1, 0]], mira: () => ({ x: r.p.x, y: r.p.y + 0.7, z: r.p.z }) }, haz: () => { this.cuerda = true; J.son.toca('cuerda', { vol: 0.7 }); S.texto(); S.interactua(); } }); return l;
  }
  prende(i) {
    const { J, S } = this, f = this.fu[i]; f.enciende(); this.i = i + 1; this.llama = 1; for (const g of J.guardias) if (g.ciega && g.vivo && hyp(g.p.x - f.x, g.p.z - f.z) < 13) { g.tHarto = 0; g.ciega(3.4, f); } J.gloria(25, 'Luz en la niebla'); J.tropa.anima(0.2); S.di('f' + i, ...[[['Euríloco', 'Retroceden. Aguantad junto al fuego.', 2]], [['Perimedes', 'El segundo claro. El bosque de Perséfone, como dijo ella.', 2.6]], [['Odiseo', 'Una más y estamos. Se oye el agua de los dos ríos.', 2.6]]][i]); this.pend = i + 1; S.interactua(); S.texto();
  }
  // ------------------------------------------------------------ el paso del tiempo
  paso(dt) {
    const { J, S } = this, ju = this.ju, p = ju.p; this.carnero(dt); this.tea(dt); this.arde(dt); if (!this.va) return; if (S.paso_ !== 0) { if (this.tP > 1.4 && !this.acab) { this.acab = true; S.acaba(); } return; }
    ASALTOS.forEach((o, k) => { if (this.hechos.has(k) || o.t !== this.i) return; if (o.en ? hyp(p.x - o.en[0], p.z - o.en[1]) < o.r || (o.t === this.i && this.pasado(o.en)) : hyp(p.x - FUEGOS[o.fuego][0], p.z - FUEGOS[o.fuego][1]) < 6.4) this.asalta(o, k); });
    const n = this.quedan(); if (this.pend && !n && this.cuerda) { const i = this.pend; this.pend = 0; const [x, z, q] = FUEGOS[i - 1]; void x; void z; this.logra(q, { p: 0, i, en: [+p.x.toFixed(1), +p.z.toFixed(1)], g: +ju.g.toFixed(2) }); } if (this.nV && !n) { J.son.estado('sigilo'); S.texto(); } this.nV = n;
    if (this.i >= 3 && !n && hyp(p.x - FOSO.x, p.z - (FOSO.z + 5)) < 5) { if (this.cuerda && hyp(this.res.p.x - p.x, this.res.p.z - p.z) < 9) { if (this.cer < 2) { if ((this.tCer -= dt) <= 0) this.cerca(); return; } J.cuenta.carnero = J.cuenta.suelta8 ? 0 : 1; J.gloria(60, 'La peña de los dos ríos'); S.di('pena', ['Odiseo', 'La peña. Los dos ríos. Es aquí.', 2.4]); this.pasa(1); } else if (!this.cuerda) S.di('sinC', ['Odiseo', 'Sin el carnero no hay nada que hacer aquí.', 2.2]); }
  }
  pasado([x, z]) { const s = (X, Z) => { let m = 1e9, a = 0; for (let i = 1; i < SENDA.length; i++) { const [ax, az_] = SENDA[i - 1], [bx, bz] = SENDA[i], dx = bx - ax, dz = bz - az_, t = limita(((X - ax) * dx + (Z - az_) * dz) / (dx * dx + dz * dz)), d = hyp(X - ax - dx * t, Z - az_ - dz * t); if (d < m) { m = d; a = i + t; } } return a; }; return s(this.ju.p.x, this.ju.p.z) > s(x, z) + 0.05; }
  texto(E) {
    if (this.S.paso_ !== 0) return E('', ''); const n = this.quedan(); if (this.res.ladron) E('Se llevan el carnero', 'Ciega o golpea al que tira de la cuerda'); else if (!this.cuerda) E('Coge la cuerda del carnero', 'No llegues sin él'); else if (n && this.cer) E(this.cer < 2 ? 'Defiende el carnero' : 'Acaba con el que los guía', this.llama > 0.02 ? 'Espaldas a la peña' : 'Sin tea: esquiva y golpea'); else if (n && this.llama > 0.02) E('Ciégalos con la tea', 'Alzada los deja vendidos, pero se gasta'); else if (this.i < 3) E('Llega a la leña y enciéndela', `Hogueras: ${this.i} de 3`); else E('Lleva el carnero hasta la peña', n ? 'Quedan cimerios en la niebla' : 'Donde se juntan los dos ríos');
  }
  marcas(l, m) { if (this.S.paso_ !== 0) return; const r = this.res; if (!this.cuerda) l.push({ x: r.p.x, y: r.p.y + 1.7, z: r.p.z, color: r.ladron ? '#ff5a3a' : '#ffb04a' }); else if (this.i < 3) m(FUEGOS[this.i][0], FUEGOS[this.i][1], 1.7); else m(FOSO.x, FOSO.z + 3, 2.4); if (this.quedan() < 3) this.S.enemigos(l, 'c'); }
  medidor() { return this.S.paso_ === 0 ? { tipo: 'barra', fig: 'tea', v: this.llama, dia: this.llama < 0.02 ? 'Busca leña' : '' } : null; }
}
