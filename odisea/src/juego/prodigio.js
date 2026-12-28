// Las pieles que andan. Odiseo despierta en el monte y huele la grasa: mientras dormía, los suyos han matado las mejores vacas. Los dioses contestan:
// las pieles se arrastran, la carne muge en los asadores, y baja el toro del Sol con los cuernos encendidos. No se le puede matar: hay que encerrarlo.
//  pasos: 0 bajar del monte · 1 las pieles · 2 cansar al toro · 3 llevarlo al cercado y cerrar
import * as THREE from '../../vendor/three.min.js';
import { Etapa, PI, hyp, az } from './etapa.js';
import { PielViva } from './pieles.js';
import { ToroSol } from './toro.js';
import { CuerpoPiel } from '../personajes/piel.js';
import { Cabo } from '../graficos/vela.js';
import { TRIPULA } from './remeros.js';
import { CERCA, ALTAR, PRADO } from '../mundo/trinacia.js';
import { limita, mezcla, suave, acerca, difAng } from '../nucleo/mates.js';

const rnd = Math.random, ASA = { x: 2, z: -27 }, PZ = CERCA.z + CERCA.r * 0.965, HOJA = 2.24, GIRA = 1.75;
const HOM = [['Euríloco', 'griegoB', -1.4, -24.2], [...TRIPULA[0], 5.2, -24.6], [...TRIPULA[1], 5.6, -29.2], [...TRIPULA[2], -1.6, -29.8]];
// Dónde están tendidas las pieles y en qué oleada se levantan; ju: va antes a por Odiseo
const PIELES = [[7.6, -21.2, 0], [-5.2, -21.6, 0, 'ju'], [9.0, -30.5, 1], [-6.4, -31.0, 1, 'ju'], [1.6, -34.4, 1], [10.4, -25.6, 2, 'ju'], [-7.4, -26.4, 2], [4.6, -35.6, 2, 'ju']];
const AHOGO = 15, TIRON = 2.6;

export class Prodigio extends Etapa {
  constructor(S, h) { super(S); this.nH = h?.n; this.her = h?.w || 0; this.hom = []; this.ti = 0; this.encima = null; this.dado9 = 0; }
  donde(h, p) { return p === 3 ? [2, -40, PI] : p ? [0, -18.5, PI] : [ALTAR.x + 0.6, ALTAR.z + 2.2, 0.35]; }
  oleaje() { return 0.12; }
  ini(h, p) {
    const { J, S, M } = this; this.asa = this.mia(this.asador()); this.hom = HOM.map(([nom, mod, x, z], i) => { const f = S.fig(mod, { x, z, g: Math.atan2(ASA.x - x, ASA.z - z), pose: 'libre' }); return { i, nom, f, x, z, aire: AHOGO, piel: null, fuera: false }; }); (h?.f || []).forEach((i) => this.cae(this.hom[i], true));
    M.puerta.pon(1); this.lum = this.mia(this.fuegos_()); if (p === 0) { S.di('p0', ['Odiseo', 'Me he dormido… ¿Qué es ese olor?', 2.4], ['Odiseo', 'Grasa quemada. ¿Qué habéis hecho?', 2.2]); this.suelta1(); J.son.estado('tension'); }
    if (p <= 1) this.tendidas = PIELES.map(([x, z, o, ju], i) => { const c = new CuerpoPiel(1, i, J.cal.rango >= 1); c.brio = 0; c.on = 0; c.raiz.position.set(x, M.altura(x, z), z); c.raiz.rotation.y = i * 1.7; c.forma(); M.escena.add(c.raiz); return this.mia({ c, x, z, o, ju, g: i * 1.7, quita() { if (!this.ido) { this.ido = true; c.quita(); } } }); });
    if (p === 1) this.levanta(0); if (p >= 2) this.toro(p === 3 ? 0 : 1);
  }
  // Los asadores: dos horquillas, el espetón y la carne, sobre un lecho de brasas
  asador() {
    const { M, J } = this, y = M.altura(ASA.x, ASA.z), g = M.pieza(ASA.x, y, ASA.z, (C) => {
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; C.torno('roca', Math.sin(a) * 1.75, 0.05, Math.cos(a) * 0.95, [[0.001, -0.14], [0.15, -0.09], [0.17, 0], [0.12, 0.10], [0.001, 0.13]], { lados: 10, tinte: [0.62, 0.58, 0.52] }); }
      for (const z of [-0.42, 0.42]) for (const s of [-1, 1]) { C.viga('madera', [s * 1.62, -0.1, z], [s * 1.62, 0.98, z], 0.045, { tinte: [0.42, 0.34, 0.26] }); for (const k of [-1, 1]) C.viga('madera', [s * 1.62, 0.95, z], [s * 1.62, 1.16, z + k * 0.10], 0.030, { tinte: [0.42, 0.34, 0.26] }); }
      for (let i = 0; i < 7; i++) C.viga('madera', [-1.3 + i * 0.42, 0.04, -0.5], [-1.1 + i * 0.40, 0.16, 0.5], 0.045, { tinte: [0.22, 0.17, 0.14] });
    }), esp = [-0.42, 0.42].map((z, k) => { const e = M.pieza(ASA.x, y + 1.06, ASA.z + z, (C) => { C.viga('madera', [-1.95, 0, 0], [1.95, 0, 0], 0.026, { tinte: [0.36, 0.28, 0.2] }); for (let i = 0; i < 5; i++) { const x = -1.05 + i * 0.52, r = 0.13 + 0.035 * Math.sin(i * 2.3 + k); C.torno('adobe', x, 0, 0, [[0.001, -0.20], [r * 0.7, -0.17], [r, -0.05], [r * 0.95, 0.08], [r * 0.6, 0.18], [0.001, 0.21]], { lados: 14, matriz: new THREE.Matrix4().makeRotationZ(PI / 2), tinte: i % 2 ? [0.55, 0.24, 0.15] : [0.40, 0.17, 0.11] }); } }); return e; });
    const c = J.col.caja(ASA.x, ASA.z, 1.75, 0.9, y - 0.4, y + 1.1, 0, { vista: false }); return { g, esp, y, quita() { g.removeFromParent(); esp.forEach((e) => e.removeFromParent()); c.activa = false; } };
  }
  fuegos_() { const { J, asa } = this, l = [-0.9, 0, 0.9].map((x) => ({ x: ASA.x + x, y: asa.y + 0.16, z: ASA.z, tam: 0.62, tipo: 'hoguera', luz: { on: true }, enc: 1 })), L = { x: ASA.x, y: asa.y + 2.3, z: ASA.z, f: 6, on: true, dia: true }; J.M.fuego.lista.push(...l); J.M.fuego.refresca(); J.lucesDin.push(L); return { quita() { const q = J.M.fuego.lista; for (const f of l) { const i = q.indexOf(f); if (i >= 0) q.splice(i, 1); } J.M.fuego.refresca(); const k = J.lucesDin.indexOf(L); if (k >= 0) J.lucesDin.splice(k, 1); } }; }

  // ------------------------------------------------------------ las pieles
  opPiel(o = {}) { return { clave: 'p', presas: () => (this.S.paso_ === 1 ? this.hom : []), alCoger: (g, h) => this.coge(g, h), alSoltar: (g) => this.suelta(g), alSalvar: (h) => this.salva(h), ahoga: (g, h, dt) => this.ahoga(g, h, dt), ...o }; }
  nacePiel(x, z, o) { const { J } = this, g = new PielViva(J, { x, z, ...this.opPiel(o) }); g.clave = 'p'; g.estado = 'combate'; J.guardias.push(g); return g; }
  // La primera, sola, en la bajada del monte
  suelta1() { const g = this.nacePiel(-36.6, -56.5, { capa: 1, gusta: 'ju', g: 0.2 }); g.vida = 50; this.una = g; }
  levanta(o) {
    const { J, S } = this, l = this.tendidas.filter((q) => q.o === o && !q.ido), n = J.cal.rango < 1 ? 2 : 3; this.oleada = o; l.slice(0, n).forEach((q, k) => J.luego(k * 0.9, () => { if (!this.va || q.ido) return; q.quita(); const g = this.nacePiel(q.x, q.z, { capa: PIELES.findIndex((e) => e[0] === q.x), gusta: q.ju, g: q.g }); g.pon('tendida'); g.dT = 1.1; g.cu.brio = 1; J.son.toca('mugido', { x: q.x, y: 7, z: q.z, vol: 0.9, tono: 0.6, ref: 10, max: 90 }); J.fx.polvo(q.x, g.p.y, q.z, 10, 1); }));
    if (o === 0) { J.hud.pista('piel9'); J.son.estado('combate'); } else S.di('ol' + o, ['Odiseo', o === 1 ? 'Se levantan más. Que nadie se quede solo.' : '¡Las últimas! Junto al fuego.', 2]); this.tOl = 0; S.texto();
  }
  coge(g, h) { const { J, S } = this; if (h) { h.piel = g; h.f.ani.postura('atado'); J.hud.grito(h.nom, ['¡Odiseo! ¡No resp…!', '¡Quitádmela!', '¡Me ahoga!'][h.i % 3], 1.8); J.hud.pista('hombre9'); } else { this.encima = g; this.arr = 0; J.lastre = 1; J.hud.pista('encima9', true); J.son.toca('aliento', { vol: 0.9, tono: 0.8 }); } S.interactua(); S.texto(); }
  suelta(g) { if (this.encima === g) { this.encima = null; this.J.lastre = 0; } this.S.interactua(); this.S.texto(); }
  salva(h) { const { J } = this; if (h.fuera) return; h.f.ani.postura('libre'); J.gloria(12, `${h.nom} respira`); J.cuenta.pieles9 = (J.cuenta.pieles9 || 0) + 1; this.S.texto(); }
  ahoga(g, h, dt) {
    const { J, ju } = this; if (h) { h.aire -= dt * (J.dif.vista < 1 ? 0.7 : 1); if (h.aire <= 0) { this.cae(h); g.suelta(1.2); } return; }
    if (!ju.vivo) return; ju.vida -= 5.5 * J.dif.dano * dt; ju.dano = Math.max(ju.dano, 0.25); if ((this.tJ = (this.tJ || 0) - dt) < 0) { this.tJ = 1.1; J.son.toca('aliento', { vol: 0.7, tono: 0.9 }); } g.cu.abre = this.arr; if (!J.uso) this.arr = Math.max(0, this.arr - dt * 0.5); if (ju.vida <= 0) { J.finDe = 'La piel te ha ahogado'; ju.fin('golpe'); }
  }
  // Sin aire: al suelo, sin sentido
  cae(h, ya = false) { const { J, S } = this; h.fuera = true; h.piel = null; h.busca = null; h.f.ani.postura('duerme'); if (ya) return; J.hud.aviso(`${h.nom} ha perdido el sentido`, 2.6); J.son.toca('cuerpo', { x: h.f.p.x, y: h.f.p.y, z: h.f.p.z, vol: 1 }); if (this.hom.filter((q) => !q.fuera).length < 2) { J.finDe = 'Has dejado solos a los tuyos'; const { ju } = this; ju.tInv = 0; ju.bloquea = false; J.luego(0.6, () => this.va && ju.hiere(999, null, 'caida')); } S.texto(); }

  // ------------------------------------------------------------ el toro
  toro(furia) {
    const { J, S } = this, [x, z] = furia ? [3.5, -52] : [2, -52], g = this.T = new ToroSol(J, { x, z, g: 0, furia, alPasar: (t) => this.pasa_(t), alChocar: (t) => this.pasa_(t, true), alCansar: () => this.cansa(), alHerir: (t, c) => this.hiere(t, c) }); g.clave = 't'; J.guardias.push(g); g.cd = furia ? 2.6 : 3; g.heridas = this.her; g.cu.haz('muge'); J.son.toca('mugido', { x, y: 8, z, vol: 1, tono: 0.62, ref: 26, max: 200 }); J.son.estado('combate');
    this.hom.forEach((h) => { if (!h.fuera) { h.f.ani.postura('apura'); h.f.ani.foco = g.p; } }); J.hud.rotulo('El toro del Sol', furia ? 'Nadie puede matarlo. Tú tampoco' : 'Está cansado: te seguirá', 3.2); if (furia) { S.di('t0', ['Euríloco', '¡Los cuernos! ¡Le arden los cuernos!', 2], ['Odiseo', '¡No lo toquéis! Es suyo. ¡Que me siga a mí!', 2.6]); J.hud.pista('toro9'); } else J.hud.pista('cita9'); S.interactua(); S.texto();
  }
  pasa_(t, muro) { const { J } = this; J.gloria(muro ? 12 : 8, muro ? 'Contra la piedra' : 'Esquivado'); this.S.texto(); }
  hiere(t, c) { const { J, S } = this; this.her = t.heridas; J.hud.aviso(t.heridas < 4 ? 'No lo hieras: es del Sol' : 'Si lo matas, no quedará perdón para nadie', 2.4); if (t.vida <= 0 || t.estado === 'muerto') { J.finDe = 'Has matado al toro del Sol'; const { ju } = this; ju.tInv = 0; ju.bloquea = false; J.luego(0.8, () => this.va && ju.hiere(999, null, 'caida')); } if (c) S.pasa(S.paso_); S.texto(); }
  cansa() { const { J, S } = this; if (S.paso_ < 3) { S.paso_ = 3; this.logra('el toro, cansado', { p: 3, w: this.her, f: this.hom.filter((h) => h.fuera).map((h) => h.i) }); J.gloria(25, 'El toro se cansa'); S.di('t3', ['Odiseo', 'Ya resuella. Ahora, al cercado: que entre él y salga yo.', 2.8]); } J.hud.pista('cita9'); S.interactua(); S.texto(); }
  dentro(p, r = -0.6) { return hyp(p.x - CERCA.x, p.z - CERCA.z) < CERCA.r + r && p.z < PZ - 0.5; }
  // Tirar de la soga: las dos hojas vienen a la vez. k: 0 abiertas, 1 cerradas
  punta(s) { const h = this.M.puerta.hojas[s], a = h.g.rotation.y, l = -h.s * HOJA; return { x: h.x + Math.cos(a) * l, y: h.g.position.y + 0.95, z: h.z - Math.sin(a) * l }; }
  cierra() { const { J, S, M } = this; M.puerta.pon(0); this.cerr = true; this.tC = 0; J.lastre = 0; J.son.toca('hachazo', { x: CERCA.x, y: 7, z: PZ, vol: 1, tono: 0.6 }); J.son.toca('choque', { x: CERCA.x, y: 7, z: PZ, vol: 0.4, tono: 0.5 }); J.gloria(60, 'El toro está encerrado'); if (!this.her && !J.cuenta.toro9) { J.cuenta.toro9 = 1; J.gloria(40, 'Ni un rasguño'); } J.son.estado('nada'); S.interactua(); S.texto(); S.di('fin', ['Odiseo', 'Ya está. Uno queda. Ojalá baste.', 2.6], ['Euríloco', 'Prefiero que me trague el mar de una vez a morir de hambre poco a poco.', 4]); J.luego(7.4, () => this.va && S.acaba()); }
  usables() {
    const { S, J, M } = this, p = S.paso_, yo = this, ju = this.ju, U = []; if (this.cerr) return U;
    if (p <= 1) U.push({ get x() { return ju.p.x; }, get y() { return ju.p.y + 1; }, get z() { return ju.p.z; }, r: 3, texto: 'Arrancarte la piel', mant: 0.95, guarda: 'piel', ok: () => !!yo.encima, faena: { tipo: 'agarra', max: 0.42, gesto: 'cerrada', mira: () => null, manos: () => { const c = J.cam.position, g = ju.g, s = Math.sin(g), k = Math.cos(g), a = 0.05 + 0.20 * yo.arr, t = J.t * 14, l = 0.36, y = c.y - 0.13; return [[c.x + s * l + k * a, y + 0.01 * Math.sin(t), c.z + k * l - s * a], [c.x + s * l - k * a, y + 0.01 * Math.cos(t), c.z + k * l + s * a]]; }, eje: () => [[0.1, 1, 0], [-0.1, 1, 0]] }, mientras: (k) => { yo.arr = k; }, haz: () => { const g = yo.encima; if (!g) return; yo.arr = 0; J.hud.hecho('encima9'); J.son.toca('pellejo', { vol: 1, tono: 1.2 }); const a = ju.g; g.recibe(18, ju.p.x + Math.sin(a), ju.p.z + Math.cos(a), { arranca: true }); if (yo.encima === g) { yo.encima = null; J.lastre = 0; } J.jug.tInv = 0.8; S.interactua(); S.texto(); } });
    if (p >= 2) U.push({ get x() { return yo.T.p.x; }, get y() { return ju.p.y + 1; }, get z() { return yo.T.p.z; }, r: 26, texto: 'Citar al toro', ok: () => yo.T.cansado && ['mide', 'derrapa'].includes(yo.T.modo) && !(yo.cerca_(3.4)), haz: () => { if (!yo.T.cita()) return; J.jug.tEsc = 0.24; J.son.toca('escudo', { vol: 1, tono: 1.1 }); J.son.toca('escudo', { vol: 1, tono: 1.15, en: 0.22 }); J.hud.hecho('cita9'); J.ruido?.(ju.p.x, ju.p.y, ju.p.z, 20); S.texto(); } });
    if (p === 3) U.push({ x: CERCA.x, y: M.altura(CERCA.x, PZ + 2.4) + 1, z: PZ + 2.4, r: 3.0, texto: 'Tirar de la puerta', mant: TIRON, guarda: 'puerta', ok: () => yo.dentro(yo.T.p), faena: { tipo: 'agarra', max: 0.60, pie: true, mira: () => ({ x: CERCA.x, y: ju.p.y + 1.1, z: PZ - 1 }), manos: () => yo.punos(), eje: () => { const g = ju.g, s = Math.sin(g), c = Math.cos(g); return [[c * 0.3 - s * 0.5, 0.3, -s * 0.3 - c * 0.5], [-c * 0.3 - s * 0.5, 0.3, s * 0.3 - c * 0.5]]; } }, empieza: () => { J.hud.hecho('puerta9'); }, haz: () => yo.cierra() });
    return U;
  }
  cerca_(r) { const { p } = this.ju; return hyp(p.x - CERCA.x, p.z - PZ - 2.4) < r; }
  // Los dos puños en la soga, a tirones
  punos() { const { ju, J } = this, g = ju.g, s = Math.sin(g), c = Math.cos(g), v = 0.5 - 0.5 * Math.cos(J.t * 6.4), l = mezcla(0.56, 0.36, v), y = ju.ojos() - 0.36; this.tV = v; return this.PU = [[ju.p.x + s * l + c * 0.13, y + 0.03, ju.p.z + c * l - s * 0.13], [ju.p.x + s * (l - 0.05) - c * 0.13, y, ju.p.z + c * (l - 0.05) + s * 0.13]]; }
  sogas() { // de la punta de cada hoja a las manos, o al suelo delante de la puerta
    const { J, M } = this; if (!this.so) this.so = [0, 1].map(() => { const c = this.mia(new Cabo(J.M.escena, J.M.tex, 0.013, 18)); return c; }); const y = M.altura(CERCA.x, PZ + 2.2) + 0.05, T = J.uso?.guarda === 'puerta' && this.PU; this.so.forEach((c, s) => { const a = this.punta(s), x = s ? 0.35 : -0.35; c.ve ||= true; c.pon(a, T ? { x: T[s][0], y: T[s][1], z: T[s][2] } : { x: CERCA.x + x, y, z: PZ + 2.3 }, T ? 0.10 : 0.45, 0); });
  }
  paso(dt) {
    const { J, S, M, ju } = this, p = S.paso_; for (const [k, e] of this.asa.esp.entries()) { e.rotation.x += dt * (0.25 + 0.1 * k); e.position.y = this.asa.y + 1.06 + 0.015 * Math.max(0, Math.sin(this.t * 7 + k)); }
    if ((this.tM = (this.tM ?? 3) - dt) < 0) { this.tM = 5 + rnd() * 5; J.son.toca('mugido', { x: ASA.x, y: 7, z: ASA.z, vol: 0.55, tono: 0.72 + rnd() * 0.1, ref: 9, max: 70 }); if (hyp(ju.p.x - ASA.x, ju.p.z - ASA.z) < 14) J.hud.pista('carne9'); }
    for (const g of J.guardias) if (g.clave === 'p' && g.vivo && g.modo !== 'envuelve' && J.M.fuego.toca(g.p, 0.4, 0.45)) { if ((g.tFu = (g.tFu || 0) - dt) < 0) { g.tFu = 0.5; J.son.toca('encender', { x: g.p.x, y: g.p.y, z: g.p.z, vol: 0.7 }); J.fx.chispas(g.p.x, g.p.y + 0.3, g.p.z, 0, 1, 0, 14); g.recibe(24, g.p.x + az(1), g.p.z + az(1), { fuego: true }); } }
    if (p === 0) { if (hyp(ju.p.x - 0, ju.p.z + 24) < 13 && ju.p.x > -14) { S.paso_ = 1; this.logra('las pieles', { p: 1 }); S.di('p1', ['Odiseo', 'Lo jurasteis.', 1.4], ['Euríloco', 'El hambre es peor que cualquier dios. Eran las mejores.', 2.8], ['Odiseo', 'Callad. ¿Oís eso? La carne… muge.', 2.4]); J.luego(5.6, () => this.va && S.paso_ === 1 && this.levanta(0)); this.oleada = -1; S.interactua(); S.texto(); } }
    else if (p === 1 && this.oleada >= 0) { this.tOl += dt; if (this.tOl > 2.4 && !S.vivos('p')) { this.tCal = (this.tCal || 0) + dt; if (this.tCal > 1.2) { this.tCal = 0; if (this.oleada < 2) this.levanta(this.oleada + 1); else this.alToro(); } } }
    else if (p >= 2 && this.T) this.lidia(dt); if (this.T || p === 3) this.sogas(); for (const h of this.hom) if (h.piel) { h.f.g += Math.sin(this.t * 9 + h.i) * dt * 1.6; }
  }
  alToro() { const { J, S } = this, f = this.hom.filter((h) => h.fuera).map((h) => h.i); S.paso_ = 2; if (!f.length) J.gloria(30, 'Todos respiran'); this.logra('el toro del Sol', { p: 2, f }); this.toro(1); }
  lidia(dt) {
    const { J, S, M, T, ju } = this, k = 1 - M.puerta.k; if (this.cerr) { this.tC += dt; if (T.modo !== 'aturdido' && !T.manso) { T.manso = true; T.estado = 'guion'; T.modo = 'mide'; T.control = (g, d) => { g.frena(d); g.cu.cabQ = 0.6; }; } return; }
    if (J.uso?.guarda === 'puerta') { this.abi = Math.min(1, (this.abi || 0) + dt / TIRON); M.puerta.pon(1 - suave(0, 1, this.abi) * 0.999); J.uso.t = Math.max(J.uso.t, this.abi * TIRON * 0.999); if ((this.tCr = (this.tCr || 0) - dt) < 0) { this.tCr = 0.55; J.son.toca('crujido', { x: CERCA.x, y: 7, z: PZ, vol: 0.7, tono: 0.7, ref: 6 }); } } else if (this.abi > 0) { this.abi = Math.max(0, this.abi - dt * 0.35); M.puerta.pon(1 - suave(0, 1, this.abi)); }
    // Si llega a la puerta antes de que esté cerrada, la abre de un golpe
    if (this.abi > 0.02 && T.modo === 'embiste' && T.p.z > PZ - 2.4 && Math.abs(T.p.x - CERCA.x) < 3) { this.abi = 0; M.puerta.pon(1); if (J.uso) J.uso.t = 0; J.son.toca('hachazo', { x: CERCA.x, y: 7, z: PZ, vol: 1, tono: 0.5 }); J.hud.aviso('Ha reventado la puerta', 1.8); ju.tHerido = 0.35; }
    const dT = this.dentro(T.p); if (dT !== this.dT_) { this.dT_ = dT; if (dT && S.paso_ === 3) J.hud.pista('puerta9'); S.interactua(); S.texto(); } void [k, limita, acerca, difAng, PRADO];
  }
  medidor() { const { T, encima } = this; if (encima) return { tipo: 'barra', fig: 'mano', v: this.arr, dia: 'Arráncatela' }; if (this.cerr) return null; if (this.S.paso_ === 1) { let m = null; for (const h of this.hom) if (h.piel && (!m || h.aire < m.aire)) m = h; return m ? { tipo: 'barra', fig: 'almas', v: limita(m.aire / AHOGO), dia: `${m.nom} se ahoga` } : null; } if (T && T.vivo && !T.cansado) return { tipo: 'barra', fig: 'toro', v: T.furia, color: '#ff8a3a', dia: 'Furia' }; if (this.abi > 0) return { tipo: 'barra', fig: 'mano', v: this.abi, dia: 'La puerta' }; return null; }
  texto(E) {
    const p = this.S.paso_; if (this.cerr) { E('', ''); return; } if (this.encima) { E('Arráncate la piel', 'Mantén el botón de acción'); return; } if (p === 0) E('Baja al prado', this.una?.vivo ? 'Hay algo en el camino' : 'Sigue el humo'); else if (p === 1) { const n = this.S.vivos('p'), h = this.hom.find((q) => q.piel); if (this.oleada < 0) E('Habla con los tuyos', 'Junto a los asadores'); else E(h ? `Quítale la piel a ${h.nom}` : 'Protege a los tuyos de las pieles', n ? `${n} ${n === 1 ? 'piel se arrastra' : 'pieles se arrastran'}` : 'Se mueve otra…'); }
    else if (p === 2) E('Cansa al toro del Sol', 'Apártate de sus embestidas. No lo hieras'); else if (!this.T?.cansado) E('El toro se ha enfurecido', 'Esquívalo hasta que se canse'); else if (this.dentro(this.T.p)) E('Cierra el cercado', 'Sal y tira de la soga de la puerta'); else E('Lleva al toro al cercado', 'Ponte dentro, cítalo y apártate');
  }
  marcas(l, pon) {
    const p = this.S.paso_; if (this.cerr) return; if (p === 0) { const { z, x } = this.ju.p; const q = x < -33 && z < -52 ? [-37, -50] : x < -26 && z < -42 ? [-31, -40] : [0, -26]; if (this.una?.vivo) this.S.enemigos(l, 'p'); pon(q[0], q[1], 1.8); } else if (p === 1) { this.S.enemigos(l, 'p'); for (const h of this.hom) if (h.piel) l.push({ x: h.f.p.x, y: h.f.p.y + 2.5, z: h.f.p.z, color: '#ffb04a', txt: h.nom }); }
    else if (this.T) { l.push({ x: this.T.p.x, y: this.T.p.y + 3.1, z: this.T.p.z, color: '#ffb04a', sec: true }); if (p === 3 && this.T.cansado) { if (this.dentro(this.T.p)) pon(CERCA.x, PZ + 2.4, 1.6, { txt: 'Puerta' }); else if (!this.dentro(this.ju.p, -1.5)) pon(CERCA.x, CERCA.z, 1.8, { txt: 'Cercado' }); } }
  }
  fin() { this.J.lastre = 0; this.M.puerta.pon(1); super.fin(); }
}
