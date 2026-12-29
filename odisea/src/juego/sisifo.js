// El prado de los asfódelos y la cuesta de Sísifo. Orión caza en el prado: de rodillas se le deshace, y un rato después se levanta otra vez.
// Se le puede dejar atrás, pero entonces sube detrás: la peña lo aplasta también a él. En la cuesta la peña baja siempre, por un lado o por el otro, y barre lo que pilla:
// a Odiseo y a las sombras que lo siguen. Arriba queda encajada entre dos rocas, y a esa hay que empujarla con el que la empuja desde siempre.
//  pasos: 0 el vado · 1 Orión · 2 la cuesta · 3 la peña encajada · 4 bajar · 5 Heracles · 6 Cerbero · 7 el portón (en puerta.js)
import { Etapa, hyp, az, PI } from './etapa.js';
import { CUESTA, VADO, PASO, cerco } from '../mundo/erebo.js';
import { roca } from '../mundo/ciudadela.js';
import { ensombrece } from '../personajes/sombra.js';
import { creaPena, R_PENA } from './pena.js';
import { Puerta } from './puerta.js';
import { limita, suave, acerca, acercaAng } from '../nucleo/mates.js';

// La cuesta medida en metros desde el prado: de 0 a TOPE se sube; de ahí a FINAL se baja
const TR = []; let L = 0; for (let i = 1; i < CUESTA.length; i++) { const [ax, , ] = CUESTA[i - 1], az0 = CUESTA[i - 1][1], [bx, bz] = CUESTA[i], l = hyp(bx - ax, bz - az0); TR.push({ ax, az: az0, dx: (bx - ax) / l, dz: (bz - az0) / l, l, s: L }); L += l; }
export const TOPE = TR[4].s, FINAL = L, GARGANTA = TOPE - 6.2;
const recta = (s) => { let t = TR[0]; for (const q of TR) if (s >= q.s) t = q; const k = s - t.s; return [t.ax + t.dx * k, t.az + t.dz * k, t.dx, t.dz]; };
// Un punto del camino, con las esquinas redondeadas; o: metros hacia la derecha de quien sube
export const enCamino = (s, o = 0) => { let x = 0, z = 0, dx = 0, dz = 0; for (const k of [-2.4, -1.2, 0, 1.2, 2.4]) { const q = recta(s + k); x += q[0] / 5; z += q[1] / 5; dx += q[2]; dz += q[3]; } const l = hyp(dx, dz) || 1; dx /= l; dz /= l; return { x: x - dz * o, z: z + dx * o, dx, dz }; };
// Por dónde de la cuesta anda alguien: [metros, a cuánto del eje]
export const metros = (x, z) => { let m = 1e9, s = 0; for (const t of TR) { const k = limita((x - t.ax) * t.dx + (z - t.az) * t.dz, 0, t.l), d = hyp(x - t.ax - t.dx * k, z - t.az - t.dz * k); if (d < m) { m = d; s = t.s + k; } } return [s, m]; };

const LADO = 1.2, MEDIO = 25, ENTRA = [-3, -73], HOGAR = [2.5, -84.5]; // Orión aguarda al pie mismo de la cuesta

// ------------------------------------------------------------------ Sísifo y su peña
class Penado {
  constructor(E) { const { J, S } = E; this.E = E; this.J = J; this.S = S; this.pe = creaPena(J); this.f = S.fig('sisifo', { x: 38, z: -58, g: 0, pose: 'empujaPena', papel: null }); this.som = ensombrece(this.f.per, { vida: 0.3, presencia: 0 }); this.pre = 0; this.meta = 0; this.lado = 0; this.o = 0; this.n = 0; this.v = 0; this.e = 'fuera'; this.t = 0; this.s = 0; this.fs = 0; this.f.control = (g, dt) => this.mueve(g, dt); this.pe.g.visible = false; }
  quita() { this.pe.quita(); this.som.quita(); this.f.quita(); }
  pon(e) { this.e = e; this.t = 0; }
  humo(x, z, n = 26) { const { J } = this, y = J.M.altura(x, z); for (let i = 0; i < n; i++) J.fx.una(x + az(2.4), y + Math.random() * 2.4, z + az(2.4), az(1.4), 0.3 + Math.random() * 0.8, az(1.4), 1.1 + Math.random() * 0.8, 0.16 + Math.random() * 0.22, 0.20, 0.22, 0.25, 0.30, -0.12); }
  asoma(s) { const q = enCamino(s); this.s = s; this.o = this.lado = 0; this.pe.g.visible = true; this.pe.pon(q.x, q.z); this.fs = s - 1.90; this.meta = 1; this.humo(q.x, q.z, 34); this.f.ani.postura('empujaPena'); }
  // Un hombre muerto que empuja: va siempre detrás de su peña; cuando se le escapa, baja a buscarla sin prisa
  mueve(g, dt) {
    const q = enCamino(this.fs, this.fo || 0), y = this.J.M.altura(q.x, q.z), k = Math.min(1, dt * 12); g.vx = (q.x - g.p.x) * (this.salto ? 0 : 9); g.vz = (q.z - g.p.z) * (this.salto ? 0 : 9); if (this.salto) { g.p.x = q.x; g.p.z = q.z; g.p.y = y; this.salto = false; } g.p.y += (y - g.p.y) * k; g.g = acercaAng(g.g, Math.atan2(q.dx, q.dz) + (this.vuelto ? PI : 0), 5, dt); this.pre = acerca(this.pre, this.meta, this.meta ? 2.4 : 1.6, dt); this.som.pon({ vida: 0.3, presencia: this.pre, pie: g.p.y });
  }
  // La peña no se atraviesa: quieta o despacio, aparta a quien se le arrima
  aparta(p) { if (!this.pe.g.visible) return; const dx = p.x - this.pe.x, dz = p.z - this.pe.z, d = hyp(dx, dz) || 1, m = R_PENA + 0.32 - d; if (m > 0 && Math.abs(p.y - this.pe.y) < 2.4) { p.x += dx / d * m; p.z += dz / d * m; } }
  lleva(s, dt, ruido) { const q = enCamino(s, this.o); this.s = s; this.pe.rueda(q.x, q.z, dt, undefined, ruido); return q; }
  paso(dt) {
    const { J, E } = this, ju = J.jug, p = ju.p, [sj] = metros(p.x, p.z), en = E.S.paso_; this.t += dt; const cerca = en === 2 ? this.s - sj : 99;
    if (this.e === 'fuera') { this.meta = 0; if (en === 2 && sj > 2.5 && this.t > (this.n ? 1.5 : 0)) { this.vuelto = false; this.salto = true; this.fo = 0; if (sj > GARGANTA - 15) { this.asoma(GARGANTA); this.encaja(); } else { this.asoma(Math.min(GARGANTA - 9, sj + 31)); this.pon('sube'); } } return; }
    if (this.e === 'sube') { // cuesta arriba, poco a poco, hasta que le puede el peso
      const u = 0.55 + 0.45 * Math.sin(this.t * 2.6), v = (cerca < 13 && this.s > GARGANTA - 14 ? 2.3 : 0.85) * u; this.lleva(Math.min(GARGANTA, this.s + v * dt), dt, 0.35); this.fs = this.s - 1.90; if (Math.random() < dt * 0.8) J.son.toca('aliento', { x: this.f.p.x, y: this.f.p.y + 1.4, z: this.f.p.z, vol: 0.8, tono: 0.7, ref: 8 }); this.aparta(p);
      if (this.s >= GARGANTA - 0.05) { this.encaja(); return; } if (!(cerca < 13 && this.s > GARGANTA - 14) && cerca > 9 && this.t > (this.n ? 2.6 : 1.4)) this.suelta(); return;
    }
    if (this.e === 'rueda') { if (en === 2 && this.s < sj - 7 && sj > GARGANTA - 15) { this.meta = 0; this.pe.g.visible = false; this.humo(this.pe.x, this.pe.z, 30); this.pon('fuera'); this.t = 9; return; } this.rueda(dt); return; }
    if (this.e === 'encajada') { this.aparta(p); this.fs = acerca(this.fs, this.s - 1.90, 8, dt); if (!J.uso && Math.random() < dt * 0.7) J.son.toca('crujido', { x: this.pe.x, y: this.pe.y, z: this.pe.z, vol: 0.7, tono: 0.6, ref: 7 }); return; }
    if (this.e === 'vacila') { // en lo alto, un momento
      const k = Math.sin(this.t * 9) * 0.05 * Math.min(1, this.t); this.lleva(this.s0 + k - 0.5 * suave(1.1, 1.7, this.t) ** 2, dt, 0.4); this.aparta(p); if (this.t > 1.7) { this.lado = 0; this.vuelto = true; this.suelta(true); }
    }
  }
  encaja() { const { J, E } = this; this.pon('encajada'); this.fo = -0.62; J.son.toca('derrumbe', { x: this.pe.x, y: this.pe.y, z: this.pe.z, vol: 0.7, tono: 1.3, ref: 12 }); E.S.di('enc', ['Odiseo', 'Se le ha encajado. Solo no puede.', 2.4]); if (E.S.paso_ === 2) E.pasa(3); }
  // Se le va de las manos. final: la de la cima, por el medio
  suelta(final = false) {
    const { J, E } = this; this.pon('rueda'); this.v = final ? 1.6 : 1; this.dio = false; this.final = final; this.n++; this.lado = final ? 0 : (this.n % 2 ? 1 : -1) * LADO; this.gira = !final && this.n > 1 ? this.s - 9 - Math.random() * 5 : null; this.f.ani.postura('vencido'); J.son.toca('rugido', { x: this.pe.x, y: this.pe.y, z: this.pe.z, vol: 0.35, tono: 0.5, ref: 16, max: 150 }); J.son.toca('derrumbe', { x: this.pe.x, y: this.pe.y, z: this.pe.z, vol: 1, tono: 0.8, ref: 18, max: 160 }); J.hud.aviso(final ? '¡Se vuelve! ¡Apártate!' : '¡Baja la peña!', 1.5); if (!final) J.hud.pista('pena8', this.n === 1); E.S.di('p' + this.n, ...([[['Odiseo', 'Casi arriba. Y se le vuelve.', 2]], [['Odiseo', 'Otra vez arriba. ¿Cuántas llevará?', 2.2]]][this.n - 1] || []));
  }
  rueda(dt) {
    const { J, E } = this, ju = J.jug, p = ju.p, R = J.dif.ritmo || 1; this.v = this.s > 0 ? Math.min(8.4 * (0.75 + 0.25 * R), this.v + dt * (this.s > 6 ? 3.4 : -2)) : Math.max(0.6, this.v - dt * 5.5); if (this.gira !== null && this.s < this.gira) { this.gira = null; this.lado *= -1; this.choque(); } this.o = acerca(this.o, this.lado, 1.9, dt); const q = this.lleva(this.s - Math.max(1, this.v) * dt, dt, 1), d = hyp(p.x - this.pe.x, p.z - this.pe.z), al = Math.abs(p.y + 1 - this.pe.y); if (d < 22) ju.tiembla(0.020 * (1 - d / 22) * Math.min(1, this.v / 5));
    if (d < R_PENA + 0.30 && al < 2.2 && this.v > 2.2 && !this.dio) { this.dio = true; if (!(ju.tInv > 0)) { J.cuenta.roce8 = (J.cuenta.roce8 || 0) + 1; ju.hiere(34 * J.dif.dano, { x: this.pe.x, z: this.pe.z }, 'caida'); const l = (p.x - this.pe.x) * -q.dz + (p.z - this.pe.z) * q.dx >= 0 ? 1 : -1; ju.v.x += -q.dz * l * 5; ju.v.z += q.dx * l * 5; J.son.toca('pisoton', { vol: 1, tono: 0.7 }); J.frena(0.2); E.S.di('roce', ['Odiseo', 'Viene por un lado. Yo, por el otro.', 2]); } } else if (d < R_PENA + 0.3 && this.v <= 2.2) this.aparta(p);
    for (const g of [...J.guardias]) if (g.etereo && g.vivo && !g.rota && !g.k?.gigante && hyp(g.p.x - this.pe.x, g.p.z - this.pe.z) < R_PENA + 0.45) { if (g.corta) g.corta(9, false); else g.recibe(99, this.pe.x, this.pe.z, { de: g }); J.cuenta.barridas = (J.cuenta.barridas || 0) + 1; J.gloria(15, J.cuenta.barridas === 1 ? 'La peña se los lleva' : undefined); }
    { const o = E.or; if (o && !o.rota && this.v > 2.2 && hyp(o.p.x - this.pe.x, o.p.z - this.pe.z) < R_PENA + 1.8) E.aplasta(this.pe); }
    if (this.t < 3.4) { this.vuelto = true; this.fs -= dt * 0.8; this.fo = acerca(this.fo || 0, 0, 1, dt); } else this.meta = 0; // baja unos pasos detrás y se lo traga la niebla
    if (this.final && this.s < sinPeligro) this.meta = this.t < 9 ? 1 : 0; if (this.s < -8 || (!this.final && this.s < metros(p.x, p.z)[0] - 22) || (this.final && this.s < TOPE - 40)) { this.humo(this.pe.x, this.pe.z, 44); this.pe.g.visible = false; J.son.toca('aliento', { x: this.pe.x, y: this.pe.y, z: this.pe.z, vol: 1, tono: 0.5, ref: 9 }); this.pon(this.final ? 'nada' : 'fuera'); }
  }
  // Un bote contra la piedra del borde: cambia de lado, y se ve
  choque() { const { J } = this, { x, y, z } = this.pe; J.son.toca('derrumbe', { x, y, z, vol: 0.9, tono: 1.4, ref: 14 }); J.fx.chispas(x, y - 0.8, z, 0, 0.8, 0, 20); J.fx.polvo(x, y - 0.9, z, 14, 1.8); }
}
const sinPeligro = TOPE - 16, BAJADA = metros(34.6, -36)[0];

export class Sisifo extends Etapa {
  constructor(S) { super(S); this.vis = 0; this.ol = 0; }
  donde(h, p) { if (p >= 5) return Puerta.donde(p); if (p >= 4) return [38, -45, -0.35]; if (p >= 2) { const q = enCamino(h?.m ? MEDIO : h?.or ? 13 : 1.5); return [q.x, q.z, Math.atan2(q.dx, q.dz)]; } if (p === 1) return [...ENTRA, PI + 0.4]; return [-5.4, -34.4, Math.atan2(PASO[1][0] + 5.4, PASO[1][1] + 34.4)]; }
  ini(h, p) {
    const { J, S, M } = this; if (p < 2) S.hoguera(5.4, -35.2, true); this.garganta(); this.si = this.mia(new Penado(this)); if (p < 2) { const q = enCamino(FINAL - 7); cerco.f = (x, z) => { const [s, d] = metros(x, z); return Math.min(-(x - q.x) * q.dx - (z - q.z) * q.dz, 6.5 - d, s - FINAL + 24); }; } /* por donde se sale no se entra */ this.medio = !!h?.m; if (this.medio) this.ol = 1; this.cj2 = null; void M;
    if (!p) S.di('ini', ['Odiseo', 'Id delante con la nave. Yo salgo por la cuesta.', 2.6], ['Odiseo', 'El vado. Al otro lado, el prado de los asfódelos.', 2.6]); else if (p === 1 || h?.or) this.caza(); else if (p >= 5) { this.si.pon('nada'); this.puerta(p, h); } else if (p === 4) { this.si.pon('nada'); S.di('baja', ['Odiseo', 'Abajo, el bosque. Y al fondo, la nave.', 2.2]); }
  }
  fin() { const { J } = this; cerco.f = null; for (const c of this.cj || []) c.activa = false; J.nav.repasa(33.5, 42.5, -56, -50, this.S.isla); super.fin(); }
  // Dos rocas que estrechan el paso antes de la cima: entre ellas cabe la peña, y nada más
  garganta() {
    const { J, M } = this, q = enCamino(GARGANTA), nx = -q.dz, nz = q.dx, y = M.altura(q.x, q.z); this.cj = []; for (const l of [-1, 1]) { const x = q.x + nx * 2.78 * l, z = q.z + nz * 2.78 * l, g = M.pieza(x, M.altura(x, z), z, (C) => { roca(C, 'roca', 0, 0, 0, 1.42, { ex: 0.92, ey: 1.12, ez: 1.15, hunde: 0.35, sem: 3.1 + l * 1.7, grano: 0.5, tinte: [0.70, 0.69, 0.70] }); roca(C, 'roca', l * 1.0, 0, 0.9 * l, 0.92, { hunde: 0.35, sem: 8 + l, grano: 0.4, tinte: [0.66, 0.65, 0.66] }); }); this.mia({ quita: () => { g.removeFromParent(); g.traverse((m) => m.geometry?.dispose()); } }); this.cj.push(J.col.caja(x + nx * l * 0.35, z + nz * l * 0.35, 1.45, 1.10, y - 1.5, y + 2.6, 0, { son: 'piedra' })); } J.nav.repasa(33.5, 42.5, -56, -50, this.S.isla);
  }
  get s() { return metros(this.ju.p.x, this.ju.p.z)[0]; }
  camino(s, o) { return enCamino(s, o); }
  // ------------------------------------------------------------ el prado
  caza() {
    const { J, S } = this; if (this.or) return; const [x, z] = HOGAR, [o] = S.nace([{ tipo: 'orion', x, z, g: Math.atan2(this.ju.p.x - x, this.ju.p.z - z), clave: 'o', sitio: HOGAR, vuelve: 38, fin: () => S.paso_ > 2 || (S.paso_ === 2 && this.s > 4), alRomper: (g, n) => this.roto(n) }]); this.or = o; o.alHincar = () => S.di('hin', ['Odiseo', '¡Ahora, la cabeza!', 1.4]); o.pelea(); J.jefe = o; J.son.estado('combate'); o.suena('rugido', 1, 0.7);
    if (J.cuenta.d8aquiles) { this.aquiles(); S.di('ori', ['Odiseo', 'Orión. Y Aquiles cumple: a las fieras ya las tiene él.', 3]); } else { S.di('ori', ['Odiseo', 'Orión. Sigue cazando lo que mató en vida.', 2.6]); const n = S.baja(2, 3), l = []; for (let i = 0; i < n; i++) { const [a, b] = S.puesto(x + 6, z + 2, 5, 10, 11); l.push({ tipo: i === 2 ? 'leonS' : 'loboS', x: a, z: b, g: 0, clave: 'f' }); } for (const g of S.nace(l)) { g.despierta(); g.bl = J.jug; } } J.hud.pista('orion8', true);
  }
  roto(n) {
    const { J, S } = this; J.jefe = null; J.cuenta.orion8 = 1; if (S.paso_ === 1) { S.di('rot', ['Odiseo', 'Se levantará otra vez. A la cuesta, antes de que vuelva.', 2.8]); this.logra('Orión, deshecho', { p: 2 }); this.pasa(2); } else if (S.paso_ > 1) { this.retira(); S.texto(); } else if (n > 1) J.gloria(20);
  }
  // Se le deja atrás, y viene detrás. Cuesta arriba no hay sitio para él y para la peña
  sigue() { const { J, S } = this; S.di('huy', ['Odiseo', '¡Viene detrás! Pues que suba.', 2]); this.logra('el pie de la cuesta', { p: 2, or: 1 }); this.pasa(2); J.hud.pista('sube8', true); }
  // La peña, contra el cazador
  aplasta(pe) { const { J, S } = this, o = this.or; J.son.toca('pisoton', { x: pe.x, y: pe.y, z: pe.z, vol: 1, tono: 0.6, ref: 14 }); J.jug.tiembla(0.05); J.frena(0.3); J.cuenta.barridas = (J.cuenta.barridas || 0) + 1; o.deshace(); S.di('apl', ['Odiseo', 'La peña no mira a quién se lleva.', 2.2]); }
  retira(calla = true) { const { J, S } = this, o = this.or; if (!o) return; J.jefe = null; this.or = null; o.op.vuelve = 0; o.op.alRomper = null; if (!o.rota) { o.rota = true; o.tR = 0; o.para(); o.estado = 'guion'; o.modo = 'quieto'; o.mo = {}; o.humo(); } J.luego(1.5, () => { const i = J.guardias.indexOf(o); if (i >= 0) J.guardias.splice(i, 1); if (!o.quitado) o.quita(); }); if (!calla) S.di('noS', ['Odiseo', 'No sube más. Hasta aquí llega su prado.', 2.2]); }
  // Lo que prometió Aquiles: las fieras de Orión van a por él, y ahí se quedan
  aquiles() {
    const { J, S } = this, a = this.aq = S.fig('aquiles', { x: 9, z: -80, g: -2, armas: 'es', pose: 'espadaGuardia', papel: 'sereno' }); a.som = ensombrece(a.per, { vida: 0.75, presencia: 0 }); a.pre = 0; let t = 0.5, n = 0; const l = new Set(); a.control = (f, dt) => {
      f.pre = Math.min(1, f.pre + dt); f.som.pon({ vida: 0.75, presencia: f.pre, pie: f.p.y }); f.vx = f.vz = 0; t -= dt; if (t <= 0 && n < 5 && this.va && S.paso_ < 3) { t = 4.4; n++; const g0 = -2.4 + Math.random() * 2.4, [q] = S.nace([{ tipo: n % 3 ? 'loboS' : 'leonS', x: f.p.x + Math.sin(g0) * 9, z: f.p.z + Math.cos(g0) * 9, g: g0 + PI, clave: 'x' }]); q.despierta(); q.estado = 'guion'; l.add(q); q.control = (b, d2) => { const D = hyp(f.p.x - b.p.x, f.p.z - b.p.z); if (D > 1.7) { b.anda(f.p.x, f.p.z, 4.6, d2, 1.4, b.p.y); return; } b.control = null; b.vx = b.vz = 0; f.ani.haz(n % 2 ? 'tajo' : 'reves', 1.2); J.luego(0.26, () => { if (!b.quitado) { b.estado = 'combate'; b.recibe(99, f.p.x, f.p.z, { de: f }); } l.delete(b); }); }; }
      let m = null, mc = 12; for (const q of l) { const D = hyp(q.p.x - f.p.x, q.p.z - f.p.z); if (D < mc) { mc = D; m = q; } } const o = m ? m.p : this.ju.p; f.g = acercaAng(f.g, Math.atan2(o.x - f.p.x, o.z - f.p.z), 6, dt); f.ani.foco = { x: o.x, y: o.y + (m ? 0.8 : 1.6), z: o.z };
    }; this.mia({ quita: () => a.som.quita() });
  }
  // ------------------------------------------------------------ al pie de la bajada
  puerta(p, h) { this.pu ||= this.mia(new Puerta(this)); this.pu.ini(p, h || {}); }
  // ------------------------------------------------------------ la cima
  usables() {
    const { J, S } = this, l = [], si = this.si, pe = si.pe; if (S.paso_ > 4) return this.pu?.usables() || l; if (S.paso_ !== 3) return l; const Q = () => enCamino(si.s), nx = (q) => -q.dz, nz = (q) => q.dx, O = 0.55; const l1 = () => (J.uso ? this.lp : (this.lp = this.s < si.s ? -1 : 1)); // quien adelanta a la peña se queda al otro lado: entonces tira de ella
    l.push({ get x() { return pe.x; }, get y() { return pe.y; }, get z() { return pe.z; }, r: 3.4, get texto() { return l1() < 0 ? 'Empujar con Sísifo' : 'Tirar con Sísifo'; }, mant: 4.6, cola: 0.25, guarda: true, ok: () => si.e === 'encajada', faena: { tipo: 'empuja', pie: true, fuerza: () => S.empellon(1), sitio: () => { const q = Q(); return { x: q.x + l1() * q.dx * (R_PENA + 0.62) + nx(q) * O, z: q.z + l1() * q.dz * (R_PENA + 0.62) + nz(q) * O }; }, mira: () => { const q = Q(); return { x: q.x + nx(q) * O * 0.8, y: pe.y + 0.15, z: q.z + nz(q) * O * 0.8 }; }, manos: () => { const q = Q(), P = (o, y) => { const h = Math.sqrt(Math.max(0.2, R_PENA * R_PENA - o * o - y * y)); return [q.x + l1() * q.dx * h + nx(q) * o, pe.y + y, q.z + l1() * q.dz * h + nz(q) * o]; }; return [P(O + l1() * 0.24, 0.26), P(O - l1() * 0.24, 0.26)]; }, avance: () => 0.08 + 0.10 * (S.fE || 0) }, mientras: (p, dt) => { const s = GARGANTA + 5.4 * suave(0, 1, p) * 0.98; si.lleva(Math.max(si.s, s), dt, 0.6); si.fs = si.s - 1.90; J.jug.tiembla(0.006); if (Math.random() < dt * 0.9) J.son.toca('grunido', { vol: 0.3, tono: 0.85 }); if (p > 0.15) S.di('emp', ['Odiseo', l1() < 0 ? '¡Empuja!' : '¡Tira!', 1]); }, haz: () => this.cima() }); return l;
  }
  cima() { const { J, S, si } = this; si.s0 = si.s; si.pon('vacila'); J.gloria(50, 'La peña, en lo alto'); S.di('cim', ['Odiseo', 'Ya está…', 1.2]); J.cuenta.pena8 = J.cuenta.roce8 ? 0 : 1; this.arriba = true; S.interactua(); S.texto(); }
  // ------------------------------------------------------------ el paso del tiempo
  paso(dt) {
    const { J, S } = this, ju = this.ju, p = ju.p; if (this.va) this.si.paso(dt); if (!this.va) return; const e = S.paso_, u = this.M.turba.prado.material.uniforms; if (e < 2) { const [q, d] = metros(p.x, p.z); if (d < 5 && q > FINAL - 9) S.di('atajo', ['Odiseo', 'Por ahí se sale. Antes, el vado y el prado.', 2.4]); } else cerco.f = null;
    if (e === 0) { if (!this.v0 && hyp(p.x - VADO.x, p.z - VADO.z) < 9.5) { this.v0 = true; const l = S.sombras(S.baja(3, 4), -15, -56, { arrojo: 1 }, 1, 5); void l; J.son.estado('combate'); S.di('vad', ['Odiseo', 'También guardan el vado.', 1.8]); } if (p.z < -69) { this.logra('el prado de los asfódelos', { p: 1 }); this.caza(); this.pasa(1); } }
    else if (e === 1) { if (metros(p.x, p.z)[1] < 3.6 && this.s > 7 && p.z < -78) this.sigue(); }
    else if (e === 2) {
      const s = metros(p.x, p.z)[1] < 5 ? this.s : 0; if (s > MEDIO && !this.medio) { this.medio = true; this.logra('a media cuesta', { p: 2, m: 1 }); } if (this.or) { if (s > GARGANTA - 15) this.retira(false); } else { if (s > 5 && this.ol < 1) { this.ol = 1; this.suben(2, 3); } if (s > MEDIO - 3 && this.ol < 2) { this.ol = 2; this.suben(3, 4); } } const g = S.agarran(dt); J.lastre = g > 0.1 ? 1 - 0.86 * g : 0;
    } else if (e === 3) { const g = S.agarran(dt); J.lastre = g > 0.1 && !J.uso ? 1 - 0.86 * g : 0; if (this.arriba && this.si.e === 'rueda' && this.si.t > 1.5) { J.cuenta.pena8 = J.cuenta.roce8 ? 0 : 1; S.di('ni', ['Odiseo', 'Ni entre los dos.', 1.8], ['Odiseo', 'Él baja a por ella otra vez. Yo no vuelvo.', 2.8]); this.corona(); } }
    else if (e >= 4) { const s = this.s, k = suave(TOPE + 8, FINAL - 4, s); for (const q of Object.values(this.M.turba)) q.material.uniforms.uGrito.value = e === 7 ? 0.8 : k * 0.35; if ((this.tG = (this.tG ?? 2) - dt) <= 0) { this.tG = 3.4 - 2.2 * k; J.son.toca('aliento', { x: p.x + az(16), y: p.y + 2, z: p.z + az(16), vol: 0.5 + 0.5 * k, tono: 0.45 + Math.random() * 0.4, ref: 12 }); } if (e === 4 && s > BAJADA) { this.logra('la bajada', { p: 5 }); this.puerta(5); this.pasa(5); } this.pu?.paso(dt); } void u;
  }
  suben(a, b) { const { S, J } = this, q = enCamino(this.s + 10); S.fila(S.baja(a, b), q.x, q.z, q.dx, q.dz, 5.6); J.son.estado('combate'); S.di('sub' + this.ol, this.ol < 2 ? ['Odiseo', 'Cierran la cuesta. Que la peña los pille a ellos.', 2.6] : ['Odiseo', 'Más. Y la peña, otra vez.', 1.8]); }
  corona() { const { J, S } = this; J.lastre = 0; this.retira(); S.dispersa(); J.son.estado('sigilo'); this.logra('la peña, arriba', { p: 4 }); this.pasa(4); }
  texto(E) {
    const p = this.S.paso_; if (p === 0) E('Cruza el vado', 'El prado está al otro lado de los ríos'); else if (p === 1) E(this.or?.modo === 'rodilla' ? 'Está de rodillas: ¡a la cabeza!' : 'Derriba a Orión', this.or?.modo === 'rodilla' ? '' : 'Golpéale las piernas · o llévalo cuesta arriba, bajo la peña'); else if (p === 2) E('Sube la cuesta de Sísifo', this.si.e === 'rueda' ? '¡La peña baja! Échate al otro lado' : this.or ? 'Orión te sigue: que la peña lo aplaste' : 'La peña baja por un lado del camino'); else if (p === 3) E(this.arriba ? '¡Apártate de la peña!' : this.lp > 0 ? 'Sube la peña con Sísifo' : 'Empuja la peña con Sísifo', ''); else if (p > 4) this.pu?.texto(E); else E('Baja hasta el bosque', 'La nave espera al otro lado');
  }
  medidor() { return this.pu?.medidor() || null; }
  alCaer(g) { this.pu?.alCaer?.(g); }
  marcas(l, m) { const p = this.S.paso_; if (p > 4) return void this.pu?.marcas(l, m); if (p === 0) { const o = this.ju.p.z > -45 ? VADO : { x: ENTRA[0], z: ENTRA[1] }; m(o.x, o.z, 1.8); this.S.enemigos(l, 's'); } else if (p === 1) { if (this.or) l.push({ x: this.or.p.x, y: this.or.ojos() + 1.2, z: this.or.p.z, color: '#c4553c' }); m(CUESTA[0][0], CUESTA[0][1], 2); this.S.enemigos(l, 'f'); } else if (p === 2) { const q = enCamino(Math.min(GARGANTA, this.s + 16)); m(q.x, q.z, 2); if (this.or) l.push({ x: this.or.p.x, y: this.or.ojos() + 1.2, z: this.or.p.z, color: '#c4553c' }); this.S.enemigos(l, 's'); this.S.enemigos(l, 'f'); } else if (p === 3) { if (!this.arriba) l.push({ x: this.si.pe.x, y: this.si.pe.y + 1.8, z: this.si.pe.z, color: '#ffb04a' }); } else m(CUESTA[6][0], CUESTA[6][1], 2.4); }
}
