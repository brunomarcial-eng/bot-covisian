// Carros de guerra de los cícones: dan la vuelta al llano, cogen carrerilla y embisten. Cada carro son cuatro blancos:
// dos caballos y dos hombres, y cada golpe tumba solo a quien le da. Con un caballo sigue, más lento; si cae el que lleva las riendas,
// las coge el otro. Se acaba cuando no le queda caballo (vuelca) o no le queda nadie (los caballos huyen con él).
import * as THREE from '../../vendor/three.min.js';
import { Carro } from './carro.js';
import { Guardia, TIPOS } from './guardia.js';
import { Comandante } from './comandante.js';
import { limita, mezcla, suave, difAng, acercaAng, acerca } from '../nucleo/mates.js';
import { ACCIONES } from '../personajes/animacion.js';

export const CAMPO = { x0: -24.5, x1: 26.5, z0: -14.5, z1: 21.8 }; // el llano, entre los olivos y las viñas
const VUELTA = [[-19, -10], [18, -11], [-20, 15], [20, 15], [0, -12.5], [-21, 3], [22, 3], [0, 19]], SALIDA = [[-38, -15.5], [40, -15.5]]; // el camino al pie de la muralla
const HUELLA = [[0, 1.55], [0.74, 1.45], [-0.74, 1.45], [0.74, 0.3], [-0.74, 0.3], [0.74, -0.8], [-0.74, -0.8]], DUR = 1.5, PASO = 0.1;
const _s = { t: 0, m: 0 }, _v = new THREE.Vector3(), NADIE = [], BULTO = [[0.62, 1.22, 0.42], [0, 1.18, 0.44], [-0.66, 1.22, 0.42], [1.25, 1.80, 0.30]];
export const fuera = (x, z) => x < CAMPO.x0 || x > CAMPO.x1 || z < CAMPO.z0 || z > CAMPO.z1;
const CAPAS = [['castano', 'bayo'], ['negro', 'castano'], ['tordo', 'tordo']];
let turno = 0;
const J_golpe = (J, e) => { J.son.toca('crujido', { x: e.x, y: 0.5, z: e.z, vol: 0.9, tono: 0.7, ref: 10, max: 80 }); J.fx.polvo(e.x, J.col.altura(e.x, e.z), e.z, 14, 1.8); };

export class CarroGuerra {
  constructor(J, { x, z, g = 0, jefe = false, clave = 'c', capas = CAPAS[turno++ % 3], tela = '#8a6524', espera = 0, brio = 1, grande = false }) {
    this.J = J; this.jefe = jefe; this.clave = clave; this.carro = new Carro(J.M.escena, J.col, { capas, tela, jefe: grande }).pon(x, z, g); this.estado = 'lejos'; this.t = 0; this.tT = 0; this.tCarga = 3 + espera; this.gObj = g; this.tDir = 0; this.golpes = new Map(); this.meta = null; this.tCasco = 0; this.vol = 0; this.manos = [new THREE.Vector3(), new THREE.Vector3()]; this.pasadas = 0; this.tNo = 0; this.plan = null; this.brio = brio * (J.dif.vista < 1 ? 0.86 : 1); this.vidaC = jefe ? [112, 112] : [70, 70]; this.tDuele = 0; this.caido = -1; this.solo = -1; this.restos = []; this.tRel = 0;
    this.auriga = this.monta('auriga', -0.21, 0.04); this.lan = this.monta(jefe ? 'eufemo' : 'lancero', 0.22, -0.16); this.guia = this.auriga; this.gente(0);
  }
  get p() { return this.carro.p; }
  get vivo() { return !this.quitado && ((this.auriga.vivo && this.auriga.montado === this) || (this.lan.vivo && this.lan.montado === this)); }
  va(g) { return !!g && g.vivo && g.montado === this; }
  get activo() { return !this.quitado && this.caido < 0 && this.estado !== 'vuelca' && this.estado !== 'huye' && this.estado !== 'quieto' && (this.va(this.auriga) || this.va(this.lan)); }
  // Lo que le queda: [caballo, caballo, auriga, lancero]
  get queda() { return [this.vidaC[0] > 0, this.vidaC[1] > 0, this.va(this.auriga), this.va(this.lan)]; }
  get tiro() { return this.solo < 0 ? 1 : 0.68; } // con un solo caballo corre bastante menos
  monta(tipo, a, b) {
    const { J } = this, C = tipo === 'eufemo' ? Comandante : Guardia, g = new C(J, { tipo, x: this.p.x, z: this.p.z, g: this.carro.g, estado: 'guion' }); g.clave = this.clave; g.montado = this; g.atacable = true; g.sitio0 = [a, b]; g.asienta = function () { this.coloca(); }; g.control = () => {}; g.cd = 1.5 + Math.random() * 2; g.bl = null; g.gi = this.carro.gc;
    const muere = g.muere; g.muere = function (n, op) { const c = this.montado; if (c) { c.cae(this); this.vx = Math.sin(c.carro.gc) * c.carro.v * 0.7; this.vz = Math.cos(c.carro.gc) * c.carro.v * 0.7; c.apea(this, true); } muere.call(this, n, op); }; J.guardias.push(g); return g;
  }
  // Deja de ir en el carro: o cae, o salta y sigue a pie
  apea(g, cae = false) {
    const { J } = this; g.montado = null; delete g.asienta; g.control = null; if (cae) return; const e = this.carro.eje, l = g.sitio0[0] > 0 ? 1.3 : -1.3, c = Math.cos(this.carro.gc), s = Math.sin(this.carro.gc); g.p.x = e.x + c * l - s * 0.6; g.p.z = e.z - s * l - c * 0.6; g.p.y = g.sueloEn(g.p.x, g.p.z, this.p.y + 0.5); g.op.x = g.p.x; g.op.z = g.p.z; g.vx = g.vz = 0; g.ruta = null; g.sinVer = 0; g.deCarro = true; if (g.k0) { g.k = g.k0; g.k0 = null; for (const q of [g.ven, g.arma, g.escudo]) if (q) q.visible = true; g.ani.postura(g.k.alerta); } if (g.tipo === 'lancero') g.k = TIPOS.ciconV; if (g.tipo === 'auriga') { g.k = TIPOS.aurigaP; g.arma.visible = true; g.ani.postura('espadaGuardia'); } g.cd = 1.2; g.estado = 'combate'; g.coloca(); J.fx.polvo(g.p.x, g.p.y, g.p.z, 8, 1);
  }

  // ------------------------------------------------------------ los caballos
  // Bultos de cada caballo, en el mundo: pecho, barriga, grupa y cabeza
  bultosC() { const l = this._b ||= Array.from({ length: 8 }, (_, n) => ({ i: n >> 2, x: 0, y: 0, z: 0, r: 0 })); if (this.caido >= 0) return NADIE; this.carro.corceles.forEach((k, i) => { if (k.suelto) return; const r = k.raiz.position, s = Math.sin(this.carro.g), c = Math.cos(this.carro.g); BULTO.forEach(([z, y, q], n) => { const b = l[i * 4 + n]; b.i = i; b.x = r.x + s * z; b.y = r.y + y; b.z = r.z + c * z; b.r = q; }); }); return this.solo < 0 ? l : l.filter((b) => b.i === this.solo); }
  // Los dos hombres, al pecho
  bultosH() { const l = []; for (const g of [this.auriga, this.lan]) if (this.va(g)) l.push({ g, x: g.p.x, y: g.p.y + 1.22, z: g.p.z, r: 0.27, h: 1 }); return l; }
  // La caja y las ruedas: lo que da ahí se queda clavado y no hiere a nadie
  bultosR() { const l = this._r ||= Array.from({ length: 4 }, () => ({ x: 0, y: 0, z: 0, r: 0 })), C = this.carro; if (C.roto || this.estado === 'vuelca') return NADIE; [[0.20, 0.42, 0.14, 0.44], [-0.20, 0.42, 0.14, 0.44], [0.78, 0, 0, 0.42], [-0.78, 0, 0, 0.42]].forEach(([x, y, z, r], i) => { C.punto(x, y, z, _v); const b = l[i]; b.x = _v.x; b.y = _v.y; b.z = _v.z; b.r = r; }); return l; }
  // El caballo que queda al alcance de un golpe dado desde x, z mirando hacia g; -1 si ninguno
  caballoEn(x, z, g, alc) { if (this.quitado || this.caido >= 0) return -1; let m = -1, mc = alc; for (const b of this.bultosC()) { const d = Math.hypot(b.x - x, b.z - z) - b.r; if (d < mc && Math.abs(difAng(g, Math.atan2(b.x - x, b.z - z))) < 0.9) { mc = d; m = b.i; } } return m; }
  // Dos flechas o una lanza tumban a un caballo; el carro sigue con el otro
  hiereCaballo(i, d, x, z) {
    if (this.quitado || this.caido >= 0 || this.estado === 'vuelca' || this.vidaC[i] <= 0) return; const { J } = this, k = this.carro.corceles[i], r = k.raiz.position, a = Math.atan2(x - r.x, z - r.z); this.vidaC[i] -= d; J.son.toca('pellejo', { x: r.x, y: r.y + 1.2, z: r.z, vol: 0.9, ref: 8, max: 70 }); J.son.toca('relincho', { x: r.x, y: r.y + 1.6, z: r.z, vol: 1, tono: 1.12, ref: 12, max: 90 }); J.fx.sangre(r.x + Math.sin(a) * 0.4, r.y + 1.2, r.z + Math.cos(a) * 0.4, Math.sin(a) * 0.5, 0.3, Math.cos(a) * 0.5, 8); k.susto = 1;
    if (this.vidaC[i] > 0) { this.tDuele = 1.1; this.carro.v *= 0.72; if (this.estado === 'carga') { this.pone('lejos'); this.meta = null; this.tCarga = 3; } J.hud.aviso('Caballo herido', 1.1); return; } if (this.solo < 0) this.pierde(i); else this.tumba(i);
  }
  // Cae el primer caballo: se suelta del yugo, el carro da un bandazo y sigue con el otro
  pierde(i) {
    const { J } = this, C = this.carro, k = C.corceles[i], q = k.raiz.position; this.solo = 1 - i; C.suelta(i); this.restos.push({ k, caja: null }); this.lado = k.tumbado; C.corceles[1 - i].susto = 1; C.v *= 0.55; this.gObj = C.g + k.tumbado * 0.5; if (this.estado !== 'huye') this.pone('tropieza'); J.fx.polvo(q.x, q.y, q.z, 20, 2.1); J.son.toca('bulto', { x: q.x, y: 0.5, z: q.z, vol: 1, tono: 0.75, ref: 12, max: 90 }); J.son.toca('crujido', { x: q.x, y: 0.8, z: q.z, vol: 0.9, tono: 0.8, ref: 10, max: 80 });
    J.gloria(20, 'Un caballo menos'); J.hud.aviso(this.activo ? 'Cae un caballo. ¡El carro sigue con el otro!' : 'Cae un caballo', 2); if (this.jefe) this.alPerder?.();
  }
  // Cae un hombre del carro. Si llevaba las riendas y queda otro, tarda un momento en cogerlas
  cae(g) {
    const { J } = this, o = g === this.auriga ? this.lan : this.auriga, queda = this.va(o); if (this.caido >= 0 || this.estado === 'vuelca') return; if (g === this.guia) { this.guia = null; if (queda) { this.tRel = 1.6; if (this.estado !== 'huye') this.pone('suelto'); for (const k of this.carro.corceles) k.susto = 1; J.son.toca('relincho', { x: this.p.x, y: 1.6, z: this.p.z, vol: 0.9, ref: 12, max: 90 }); } } if (queda) { J.gloria(20, 'Uno menos en el carro'); J.hud.aviso(g === this.auriga ? (this.jefe ? 'Cae el auriga. ¡Eufemo coge las riendas!' : 'Cae el auriga. ¡El otro coge las riendas!') : 'Cae el lancero. ¡El auriga sigue!', 2); if (this.jefe) this.alPerder?.(); }
  }
  // Los cuerpos de los caballos estorban, pero solo cuando el carro ya ha pasado por encima
  estorba() { const { J } = this, C = this.carro, e = C.eje; for (const r of this.restos) { if (r.caja) continue; const h = r.k.raiz.position; if (r.k.vd > 0.3 || Math.hypot(e.x - h.x, e.z - h.z) < 4.2 || Math.hypot(this.p.x - h.x, this.p.z - h.z) < 4.2 || Math.hypot(J.jug.p.x - h.x, J.jug.p.z - h.z) < 1.8) continue; const g = r.k.raiz.rotation.y, s = Math.abs(Math.sin(g)), c = Math.abs(Math.cos(g)), l = r.k.tumbado; r.caja = J.col.caja(h.x + Math.cos(g) * 0.5 * l, h.z - Math.sin(g) * 0.5 * l, 0.45 * c + 0.9 * s, 0.9 * c + 0.45 * s, h.y - 0.5, h.y + 0.62, 0, { vista: false }); J.nav.repasa(h.x - 1.8, h.x + 1.8, h.z - 1.8, h.z + 1.8, J.nav.isla(J.jug.p.x, J.jug.p.z)); } }
  tumba(i) {
    const { J } = this, k = this.carro.corceles[i], o = this.carro.corceles[1 - i]; this.caido = i; k.tumbado = k.raiz.userData.s; k.cae = 0; o.susto = 1; this.lado = k.tumbado; this.gObj = this.carro.g + k.tumbado * 0.35; this.pone('vuelca'); J.fx.polvo(k.raiz.position.x, this.p.y, k.raiz.position.z, 22, 2.2); J.son.toca('bulto', { x: this.p.x, y: 0.5, z: this.p.z, vol: 1, tono: 0.75, ref: 12, max: 90 }); if (this.jefe && this.auriga.vivo) this.auriga.recibe(9999, this.p.x, this.p.z, { de: this.lan, cab: true }); J.hud.aviso('¡El carro vuelca!', 2); this.acaba();
  }
  // Los caballos entran de frente en una lanza bien plantada, o en un muro de escudos: ahí se acaba la carrera
  topa() {
    const { J } = this, C = this.carro, v = Math.abs(C.v), p = this.p, ju = J.jug, T = J.tropa; if (v < 3 || this.caido >= 0 || this.estado === 'vuelca') return false; const s = Math.sin(C.g), c = Math.cos(C.g), en = (u) => { const dx = u.p.x - p.x, dz = u.p.z - p.z; return [dx * s + dz * c, dx * c - dz * s]; };
    if (ju.vivo && ju.planta && ju.tPla > 0.10 && Math.abs(ju.p.y - p.y) < 1.4) { const [lz, lx] = en(ju); if (lz > 0.2 && lz < 3.4 && Math.abs(lx) < 1.75 && Math.abs(difAng(ju.g, Math.atan2(p.x - ju.p.x, p.z - ju.p.z))) < 0.85) {
      C.v *= 0.26; ju.tInv = 1.3; ju.empujon = -0.16; ju.tiembla(0.15); ju.v.x += s * 4.2; ju.v.z += c * 4.2; ju.tEsc = 0.22; J.frena(0.17); J.son.toca('crujido', { vol: 1, tono: 1.3 }); J.son.toca('escudo', { vol: 0.9, tono: 0.7 }); J.son.toca('choque', { vol: 0.9 }); J.fx.chispas(ju.p.x - s * 1.4, ju.p.y + 1.2, ju.p.z - c * 1.4, 0, 0.6, 0, 18); J.cuenta.ensartes = (J.cuenta.ensartes || 0) + 1; J.gloria(50, 'Ensartado'); ju.gastaLanza(); const i = this.solo >= 0 ? this.solo : C.corceles[0].raiz.userData.s * lx >= 0 ? 0 : 1; J.flechas.ensarta(C.corceles[i], ju.g); this.hiereCaballo(i, 999, ju.p.x, ju.p.z); T.anima(0.12); return true; } }
    if (T.orden.muro) { const l = T.l.filter((g) => T.enMuro(g)); if (l.length > 1 && l.some((g) => { const [lz, lx] = en(g); return lz > -0.4 && lz < 2.3 && Math.abs(lx) < 1.6; })) {
      C.v *= 0.24; for (const g of l) { this.golpes.set(g, J.t); const [lz, lx] = en(g); if (Math.abs(lx) < 2.2 && lz < 3) { g.vx += s * 2.6; g.vz += c * 2.6; g.vida = Math.max(20, g.vida - 14); } } J.son.toca('escudo', { x: p.x, y: 1.2, z: p.z, vol: 1, tono: 0.7, ref: 12, max: 90 }); J.son.toca('choque', { x: p.x, y: 1.2, z: p.z, vol: 1, ref: 10, max: 80 }); J.son.toca('crujido', { x: p.x, y: 1.2, z: p.z, vol: 1, ref: 10, max: 80 }); if (Math.hypot(ju.p.x - p.x, ju.p.z - p.z) < 9) ju.tiembla(0.09); J.cuenta.muros = (J.cuenta.muros || 0) + 1; J.gloria(40, 'Muro de escudos'); this.hiereCaballo(this.solo >= 0 ? this.solo : Math.random() < 0.5 ? 0 : 1, 999, l[0].p.x, l[0].p.z); T.anima(0.12); return true; } }
    return false;
  }

  // ------------------------------------------------------------ conducir
  paso_libre(x, z, g, L) { const s = Math.sin(g), c = Math.cos(g), N = this.J.nav; if (fuera(x + s * L, z + c * L) && !fuera(x, z)) return false; for (const o of [0, 1.15, -1.15]) if (!N.recta(x + c * o, z - s * o, x + c * o + s * L, z - s * o + c * L)) return false; return true; }
  // ¿Cabe el tiro en este sitio, mirando hacia g? gc: hacia dónde queda la caja que arrastra
  cabe(x, z, g, gc) {
    const N = this.J.nav, l = N.lib, s = Math.sin(g), c = Math.cos(g); const solo = this.solo >= 0 ? this.carro.corceles[this.solo].raiz.userData.s * 0.55 : 0; for (const [a0, b] of this.huella || HUELLA) { const a = solo ? solo + a0 * 0.2 : a0, k = N.i(x + c * a + s * b, z - s * a + c * b); if (k < 0 || !l[k]) return false; } if (this.carro.roto) return true;
    const S = Math.sin(gc), C = Math.cos(gc), TIRO = this.carro.L, ex = x - S * TIRO, ez = z - C * TIRO; for (const a of [0.8, -0.8]) { const k = N.i(ex + C * a, ez - S * a); if (k < 0 || !l[k]) return false; } return true;
  }
  // Prueba una maniobra con el pensamiento: gira hacia g a esta marcha y dice cuántos segundos y metros hay hasta dar con algo
  sonda(g, v, giro, sal) {
    const q = this.carro, h = this.estado === 'huye'; let { x, z } = q.p, G = q.g, gc = q.gc, w = q.w, dentro = !this.cabe(x, z, G, gc), ya = fuera(x, z), m = 0; v = Math.max(1.2, v);
    for (let t = PASO; t <= DUR + 1e-6; t += PASO) { const W = limita(difAng(G, g) * 3, -giro, giro) * Math.max(0.35, suave(0.2, 2.5, v)); w += (W - w) * Math.min(1, PASO * 5); G += w * PASO; x += Math.sin(G) * v * PASO; z += Math.cos(G) * v * PASO; gc += difAng(gc, G) * Math.min(1, v / q.L * PASO * 1.15); m += v * PASO; const f = fuera(x, z), no = !this.cabe(x, z, G, gc); if (dentro) { if (!no) dentro = false; else if (t > (q.roto ? 1.2 : 0.45)) { sal.t = t - PASO; sal.m = m - v * PASO; return sal; } } else if (no || (f && !ya && !h)) { sal.t = t - PASO; sal.m = m - v * PASO; return sal; } ya &&= f; }
    sal.t = DUR; sal.m = 99; return sal;
  }
  // Avanza sin pasar de la marcha a la que aún se puede frenar
  // Si se queda clavado contra algo, recula unos pasos y sale por otro lado
  conduce(dt, v, op = {}) {
    const C = this.carro; this.tClav = v > 1 && Math.abs(C.v) < 0.7 ? (this.tClav || 0) + dt : 0; if (this.tClav > 0.7) { this.tClav = 0; this.tAtras = 1.3; this.meta = null; if (this.estado === 'huye' && (this.nClav = (this.nClav || 0) + 1) > 2) { this.tAtras = 0; this.pone('quieto'); for (const k of C.corceles) k.susto = 0; return; } } if (this.tAtras > 0) { this.tAtras -= dt; this.tDir = 0; C.paso(dt, -1.9, C.g, { giro: 0.4, acel: 4 }); return; }
    const { m } = this.sonda(this.gObj, Math.abs(C.v), op.giro ?? 1.5, _s), tope = Math.max(1.3, Math.sqrt(2 * 9 * Math.max(0, m - 0.5))); v *= this.tiro; C.paso(dt, Math.min(v, tope), this.gObj, tope < v ? { ...op, freno: 13 } : op);
  }
  // Rumbo hacia un punto: de todas las maniobras posibles, la que más acerca sin dar contra nada
  rumbo(gx, gz, dt) {
    if ((this.tDir -= dt) > 0) return; this.tDir = 0.09; const p = this.p, a = Math.atan2(gx - p.x, gz - p.z), v = Math.min(7, Math.max(2.5, Math.abs(this.carro.v))), giro = this.apuro ? 2.4 : 1.55; let m = null, mc = 1e9, mt = 0;
    for (const q of [0, 0.22, -0.22, 0.45, -0.45, 0.75, -0.75, 1.1, -1.1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const g = a + q; let c = Math.abs(q) * 1.1 + Math.abs(difAng(this.carro.g, g)) * 0.35 + (this.gObj !== undefined ? Math.abs(difAng(this.gObj, g)) * 0.3 : 0); const { t } = this.sonda(g, v, giro, _s); if (t < DUR) c += 2.5 + (DUR - t) * 7; for (const o of this.J.carros) if (o !== this && !o.quitado) { const dx = o.p.x - p.x, dz = o.p.z - p.z, e = Math.hypot(dx, dz); if (e < 9 && Math.abs(difAng(g, Math.atan2(dx, dz))) < 0.7) c += (9 - e) * 0.6; } if (c < mc) { mc = c; m = g; mt = t; } }
    this.gObj = m; this.apuro = mt < DUR * 0.6 || (this.apuro && mt < DUR);
  }
  elige() { // la vuelta más larga que no pase por encima de nadie
    const p = this.p, b = this.blanco() || this.J.jug, l = VUELTA.map(([x, z]) => ({ x, z, d: Math.hypot(x - p.x, z - p.z), e: Math.hypot(x - b.p.x, z - b.p.z), a: Math.abs(difAng(this.carro.g, Math.atan2(x - p.x, z - p.z))) })).filter((q) => q.d > 8).map((q) => ({ ...q, c: q.a * 5 - Math.min(q.e, 24) * 0.8 - Math.min(q.d, 20) * 0.2 + Math.random() * 6 })); l.sort((a, c) => a.c - c.c); return l[0];
  }
  // A quién se echa encima: prefiere a Odiseo, si está en el llano
  blanco() {
    const { J } = this, p = this.p; let m = null, mc = 1e9; const mira = (u, x) => { if (!u.vivo || fuera(u.p.x, u.p.z)) return; const d = Math.hypot(u.p.x - p.x, u.p.z - p.z), c = d * 0.4 + x + (d < 9 ? 14 : 0); if (c < mc) { mc = c; m = u; } }; if (!J.bloqueo) mira(J.jug, J.jug.arma === 'lanza' ? -13 : this.jefe ? -10 : -4); for (const g of J.tropa.l) if (!(g.tMal > 0) && g.estado !== 'guion') mira(g, Math.random() * 6 - (J.tropa.enMuro(g) ? 11 : 0)); return m;
  }
  e_lejos(dt) {
    if (this.tNo > 1.5) this.busca(dt); else if (!this.meta || Math.hypot(this.meta.x - this.p.x, this.meta.z - this.p.z) < 4.5 || this.tT > 8) { this.meta = this.elige(); this.tT = 0; } this.rumbo(this.meta.x, this.meta.z, dt); this.conduce(dt, (this.apuro ? 4 : this.tDuele > 0 ? 5 : 7.4) * this.brio, { giro: this.apuro ? 2.4 : 1.55 });
    if ((this.tCarga -= dt) > 0) return; const b = this.blanco(); if (!b) { this.tCarga = 1; return; } const p = this.p, d = Math.hypot(b.p.x - p.x, b.p.z - p.z), a = Math.atan2(b.p.x - p.x, b.p.z - p.z); if (d < 12 || d > 42 || Math.abs(difAng(this.carro.g, a)) > 0.8 || !this.paso_libre(p.x, p.z, a, Math.min(d, 30)) || !this.paso_libre(p.x, p.z, this.carro.g, 5)) { this.tCarga = 0.15; this.tNo += 0.15; return; } this.tNo = 0; this.plan = null;
    if (this.J.carros.some((o) => o !== this && o.estado === 'carga' && o.bl === b)) { this.tCarga = 1; return; } this.pone('carga'); this.bl = b; this.fijo = 0; const s = this.J.son; s.toca('latigo', { x: p.x, y: 1.4, z: p.z, vol: 0.9, ref: 9, max: 90 }); s.toca('relincho', { x: p.x, y: 1.6, z: p.z, vol: 0.9, ref: 10, max: 90 }); for (const k of this.carro.corceles) k.susto = 0.6; if (this.anuncia) this.anuncia(b); else if (b === this.J.jug) { const con = b.arma === 'lanza'; this.J.hud.pista(con ? 'planta' : 'carro', con); this.J.hud.aviso(con ? '¡Viene a por ti! ¡Planta la lanza!' : '¡Te embiste un carro!', 1.8); } else if (Math.random() < 0.4) this.J.tropa.dice('carro');
  }
  // Un bandazo: la caja se levanta de un lado y vuelve a caer
  e_tropieza(dt) {
    const C = this.carro, u = this.tT / 1.5; C.vuelca = this.lado * 0.34 * Math.sin(Math.min(1, u) * Math.PI); this.conduce(dt, 4.5, { giro: 1.1, acel: 2.5 }); const e = C.eje; if (Math.random() < dt * 22) this.J.fx.polvo(e.x, this.p.y, e.z, 4, 1.4); if (u < 1) return; C.vuelca = 0; J_golpe(this.J, e); for (const k of C.corceles) k.susto = 0; this.meta = null; this.tCarga = 3.2 + Math.random() * 2; this.pone('lejos');
  }
  // Nadie lleva las riendas: el carro sigue como iba hasta que el otro las coge
  e_suelto(dt) {
    const C = this.carro, p = this.p; this.rumbo(p.x + Math.sin(C.g) * 12, p.z + Math.cos(C.g) * 12, dt); this.conduce(dt, Math.max(5, Math.min(9, Math.abs(C.v))), { giro: 1.2 }); if ((this.tRel -= dt) > 0) return; const o = this.va(this.lan) ? this.lan : this.va(this.auriga) ? this.auriga : null; if (!o) return; this.guia = o; if (o === this.lan) { o.k0 = o.k; o.k = { ...o.k, calma: 'riendas', alerta: 'riendas' }; o.ani.accion = null; o.ani.nombre = null; o.ani.postura('riendas'); if (o.ven) o.ven.visible = false; if (o.arma) o.arma.visible = false; if (o.escudo) o.escudo.visible = false; } this.J.son.toca('latigo', { x: p.x, y: 1.4, z: p.z, vol: 0.9, ref: 9, max: 90 }); for (const k of C.corceles) k.susto = 0; this.meta = null; this.tCarga = 2.5 + Math.random() * 1.5; this.pone('lejos');
  }
  // Si pasa el rato y no encuentra por dónde embestir, busca un sitio desde el que tenga el camino abierto
  busca(dt) {
    const p = this.p; if (!this.plan || (this.plan.t += dt) > 9) { this.plan = null; const b = this.blanco(); if (b) for (let i = 0; i < 24 && !this.plan; i++) { const x = mezcla(CAMPO.x0 + 2, CAMPO.x1 - 2, Math.random()), z = mezcla(CAMPO.z0 + 2, CAMPO.z1 - 4, Math.random()), d = Math.hypot(b.p.x - x, b.p.z - z); if (d > 15 && d < 32 && Math.hypot(x - p.x, z - p.z) > 5 && this.paso_libre(x, z, Math.atan2(b.p.x - x, b.p.z - z), d)) this.plan = { x, z, b, t: 0, ya: false }; } if (!this.plan) { this.tNo = 0; this.meta = this.elige(); return; } }
    const q = this.plan; if (!q.ya && Math.hypot(q.x - p.x, q.z - p.z) < 4) q.ya = true; this.meta = q.ya ? { x: q.b.p.x, z: q.b.p.z } : q;
  }
  e_carga(dt) {
    const p = this.p, b = this.bl, d = Math.hypot(b.p.x - p.x, b.p.z - p.z), C = this.carro; if (!this.fijo) { const v = b.v || { x: 0, z: 0 }, k = Math.min(0.5, d / 12); this.gObj = Math.atan2(b.p.x + v.x * k - p.x, b.p.z + v.z * k - p.z); if (d < (b.planta ? 3.2 : 6.2) || !b.vivo) this.fijo = 0.001; } else this.fijo += dt; this.conduce(dt, 10.4 * this.brio, { giro: this.fijo ? 0.25 : 0.95, acel: 5.5 });
    if (this.fijo > 1.7 || this.tT > 7 || !this.paso_libre(p.x, p.z, C.g, 5)) { this.pone('lejos'); this.meta = null; this.pasadas++; this.tCarga = this.jefe ? 3.4 + Math.random() * 2 : (b.arma === 'lanza' ? 3 : 5.5) + Math.random() * 3.5; for (const k of C.corceles) k.susto = 0; }
  }
  // Sin auriga: caballos desbocados que buscan la salida del llano
  e_huye(dt) { const s = this.sal ||= SALIDA.map((q) => [q, Math.hypot(q[0] - this.J.jug.p.x, q[1] - this.J.jug.p.z) - Math.hypot(q[0] - this.p.x, q[1] - this.p.z)]).sort((a, b) => b[1] - a[1])[0][0]; this.rumbo(s[0], s[1], dt); const d = Math.hypot(s[0] - this.p.x, s[1] - this.p.z); this.conduce(dt, d < 2.5 ? 0 : Math.min(this.apuro ? 4 : 8.5, 2 + d), { giro: this.apuro ? 2.4 : 1.55 }); if (d < 2.5 || this.tT > 14) { this.pone('quieto'); for (const k of this.carro.corceles) k.susto = 0; } }
  e_quieto(dt) { this.carro.paso(dt, 0, this.carro.g); if (this.J.guardias.length && this.tT > 5) { const c = this.J.cam.position, seVe = (q) => { const s = this.J.hud.proyecta(q.x, 1, q.z); return Math.hypot(c.x - q.x, c.z - q.z) <= 30 && s.d && s.x >= -120 && s.x <= innerWidth + 120; }; if (![this.p, this.carro.eje, ...this.restos.map((r) => r.k.raiz.position)].some(seVe)) this.quita(); } }
  e_vuelca(dt) {
    const C = this.carro, u = this.tT; C.vuelca = this.lado * limita(u / 0.62) ** 1.5; C.paso(dt, 0, this.gObj, { giro: 0.8, acel: this.caido >= 0 ? 7 : 4 }); if (u < 1 && Math.random() < dt * 26) { const e = C.eje; this.J.fx.polvo(e.x, this.p.y, e.z, 5, 1.6); }
    if (u > 0.62 && !this.cayo) { this.cayo = true; const e = C.eje, { J } = this; J.son.toca('cuerpo', { x: e.x, y: 0.5, z: e.z, vol: 1, ref: 12, max: 90 }); J.son.toca('crujido', { x: e.x, y: 0.5, z: e.z, vol: 1, tono: 0.6, ref: 12, max: 90 }); J.fx.polvo(e.x, this.p.y, e.z, 26, 2.4); if (Math.hypot(J.jug.p.x - e.x, J.jug.p.z - e.z) < 14) J.jug.tiembla(0.08); if (this.lan.vivo && this.lan.montado) { this.apea(this.lan); this.lan.ani.haz('aturdido', 0.9); this.lan.roto = 1.2; this.lan.vendido = this.jefe ? 0 : 2.4; } const k = this.auriga; if (this.caido >= 0 && k.vivo && k.montado === this) { this.apea(k); k.ani.haz('aturdido', 0.8); k.roto = 1.4; k.vendido = 2.8; } }
    if (u > 1.5) { C.rompe(); const e = C.eje, s = Math.abs(Math.sin(C.gc)), c = Math.abs(Math.cos(C.gc)); this.caja = this.J.col.caja(e.x, e.z, 0.55 * c + 0.7 * s, 0.7 * c + 0.55 * s, this.p.y - 0.5, this.p.y + 1.0, 0, { vista: false }); const h = this.caido >= 0 && C.corceles[this.caido].raiz.position; if (h) this.cajaC = this.J.col.caja(h.x + Math.cos(C.g) * 0.5 * this.lado, h.z - Math.sin(C.g) * 0.5 * this.lado, 0.45 * c + 0.9 * s, 0.9 * c + 0.45 * s, this.p.y - 0.5, this.p.y + 0.62, 0, { vista: false }); this.J.nav.repasa(Math.min(e.x, h ? h.x : e.x) - 1.8, Math.max(e.x, h ? h.x : e.x) + 1.8, Math.min(e.z, h ? h.z : e.z) - 1.8, Math.max(e.z, h ? h.z : e.z) + 1.8, this.J.nav.isla(this.J.jug.p.x, this.J.jug.p.z)); this.pone(this.caido >= 0 ? 'quieto' : 'huye'); }
  }
  pone(e) { this.estado = e; this.t = this.tT = 0; this.tDir = 0; }
  acaba() { if (this.contado) return; this.contado = true; const { J } = this; J.cuenta.carros = (J.cuenta.carros || 0) + 1; J.gloria(40, 'Carro detenido'); this.alCaer?.(); J.guion.guerra.alVolcar?.(this); }
  sinAuriga() {
    const { J } = this; for (const k of this.carro.corceles) k.susto = 1; J.son.toca('relincho', { x: this.p.x, y: 1.6, z: this.p.z, vol: 1, tono: 1.1, ref: 12, max: 90 }); this.acaba();
    if (this.jefe) { this.lado = Math.random() < 0.5 ? 1 : -1; this.pone('vuelca'); J.hud.aviso('¡El carro vuelca!', 2); } else { this.pone('huye'); J.hud.aviso('Los caballos huyen con el carro', 1.8); }
  }

  // Dos tiros no caben en el mismo sitio
  separa() { for (const o of this.J.carros) { if (o === this || o.quitado) continue; const A = [this.p, this.carro.eje], B = [o.p, o.carro.eje]; for (let i = 0; i < (this.carro.roto ? 1 : 2); i++) for (let j = 0; j < (o.carro.roto ? 1 : 2); j++) { const dx = A[i].x - B[j].x, dz = A[i].z - B[j].z, d = Math.hypot(dx, dz); if (d > 1e-3 && d < 2.1) { const q = (2.1 - d) * 0.5; this.p.x += dx / d * q; this.p.z += dz / d * q; this.carro.v *= 0.97; } } } }

  // ------------------------------------------------------------ un cuadro
  paso(dt) {
    if (this.quitado) return; const { J } = this, C = this.carro, p = this.p; this.t += dt; this.tT += dt; if (!this.va(this.auriga) && !this.va(this.lan) && ['lejos', 'carga', 'tropieza', 'suelto'].includes(this.estado)) this.sinAuriga(); if (this.estado !== 'vuelca' && this.estado !== 'tropieza' && C.vuelca && !C.roto) C.vuelca *= Math.exp(-7 * dt); this['e_' + this.estado](dt); if (this.quitado) return; if (this.restos.length) this.estorba(); this.separa(); this.tDuele -= dt; this.gente(dt); if (!this.topa()) this.atropella(dt); C.detalle(J.cam.position);
    const d = Math.hypot(J.cam.position.x - p.x, J.cam.position.z - p.z), v = Math.abs(C.v); if (v > 2.5 && (this.tCasco -= dt) <= 0) { this.tCasco = v > 5 ? 0.085 + Math.random() * 0.05 : 0.2; if (d < 60) J.son.toca('casco', { x: p.x, y: p.y, z: p.z, vol: limita(v / 9) * 0.9, ref: 6, max: 70, tono: 0.9 + Math.random() * 0.25 }); const e = C.eje; if (d < 45 && Math.random() < 0.5) J.fx.polvo(e.x + (Math.random() - 0.5) * 1.6, p.y, e.z, 2, 0.9); }
    this.vol = limita(v / 8) / (1 + (d / 9) ** 2);
  }
  // El auriga y el lancero van de pie en la caja
  gente(dt) {
    const { J } = this, C = this.carro, l = this.lan, k = this.guia === l ? l : this.auriga; if (k === l) { l.sitio0[0] += (-0.10 - l.sitio0[0]) * Math.min(1, dt * 4); l.sitio0[1] += (0.02 - l.sitio0[1]) * Math.min(1, dt * 4); } for (const g of [this.auriga, l]) if (g.montado === this && g.vivo) { C.punto(g.sitio0[0], 0.145, g.sitio0[1], _v); g.p.x = _v.x; g.p.y = _v.y; g.p.z = _v.z; g.vx = g.vz = 0; g.g = g === k ? C.gc : g.gi; const F = g.fo || (g.fo = { x: 0, y: 0, z: 0 }); if (g === k) { F.x = C.p.x + Math.sin(C.g) * 8; F.y = 1.3; F.z = C.p.z + Math.cos(C.g) * 8; g.ani.foco = F; } }
    if (k.montado === this && k.arma) k.arma.visible = false; if (k.montado === this && k.vivo) { const s = Math.sin(k.g), c = Math.cos(k.g), e = k.k.paso; [7, 10].forEach((h, i) => { const m = k.per.esq.huesos[h].matrix.elements, x = m[12] * e, y = m[13] * e, z = m[14] * e + 0.05; this.manos[1 - i].set(k.p.x + x * c + z * s, k.p.y + y - 0.03, k.p.z - x * s + z * c); }); C.manos = this.manos; } else C.manos = null;
    if (l.montado !== this || !l.vivo || k === l || this.estado === 'suelto') return; l.cd -= dt; const A = l.ani, ac = A.enCurso; if (ac === 'arroja') { const t = A.t; if (!l.dio && t >= ACCIONES.arroja.golpe) { l.dio = true; if (l.bl?.vivo) l.pega('arroja', ACCIONES.arroja); } if (l.ven) l.fleche('arroja', t); else if (l.arma) l.arma.visible = !(t > ACCIONES.arroja.golpe && t < ACCIONES.arroja.dur - 0.12); } else { if (l.ven) l.ven.visible = true; else if (l.arma) l.arma.visible = true; }
    if ((this.tBl = (this.tBl || 0) - dt) <= 0) { this.tBl = 0.5; let m = null, mc = 27; for (const u of [J.jug, ...J.tropa.l]) { if (!u.vivo || u.tMal > 0) continue; const d = Math.hypot(u.p.x - l.p.x, u.p.z - l.p.z) + (u === J.jug ? -5 : 0); if (d < mc && J.col.libre(l.p.x, l.ojos(), l.p.z, u.p.x, u.ojos(), u.p.z)) { mc = d; m = u; } } l.bl = m; }
    const b = l.bl; if (b && b.vivo) { const F = l.fo; F.x = b.p.x; F.y = b.ojos(); F.z = b.p.z; A.foco = F; const a = C.gc + limita(difAng(C.gc, Math.atan2(b.p.x - l.p.x, b.p.z - l.p.z)), -1.9, 1.9); l.gi = acercaAng(l.gi, a, 5, dt); if (l.cd <= 0 && !ac && !J.bloqueo && Math.abs(difAng(l.gi, a)) < 0.35) { l.lanza('arroja'); l.cd += this.jefe ? 0.6 : 1.6; } } else l.gi = acercaAng(l.gi, C.gc, 3, dt);
  }
  // Quien esté delante de los caballos o de las ruedas sale despedido; los hombres intentan apartarse
  atropella(dt) {
    const { J } = this, C = this.carro, v = Math.abs(C.v), p = this.p; if (v < 3.4) return; const s = Math.sin(C.g), c = Math.cos(C.g);
    for (const u of [J.jug, ...J.tropa.l]) { if (!u.vivo || u.estado === 'guion' || Math.abs(u.p.y - p.y) > 1.3) continue; const dx = u.p.x - p.x, dz = u.p.z - p.z, lz = dx * s + dz * c, lx = dx * c - dz * s; if (u !== J.jug && lz > 0 && lz < 11 && Math.abs(lx) < 1.7 && u.tMal <= 0 && !J.tropa.enMuro(u)) { const q = (lx >= 0 ? 1 : -1) * dt * 22; u.vx += c * q; u.vz -= s * q; }
      if (Math.abs(lx) > (this.semi || 0.98) || lz < -C.L - 0.4 || lz > 1.45) continue; const h = this.golpes.get(u) || -9; if (J.t - h < 1.4) continue; this.golpes.set(u, J.t); const la = lx >= 0 ? 1 : -1, de = { x: u.p.x - s - c * la * 0.8, z: u.p.z - c + s * la * 0.8 }, r = u.hiere((u === J.jug ? 34 * J.dif.dano : 17) * v / 10, de, 'romper', this.va(this.lan) ? this.lan : this.auriga); if (r === 'esquiva') continue; J.son.toca('cuerpo', { x: u.p.x, y: u.p.y + 0.6, z: u.p.z, vol: 1 }); J.fx.polvo(u.p.x, u.p.y, u.p.z, 10, 1.4); if (u === J.jug) { u.v.x += (s * 0.5 + c * la * 0.6) * v * 0.7; u.v.z += (c * 0.5 - s * la * 0.6) * v * 0.7; u.tiembla(0.14); J.cuenta.atropellos = (J.cuenta.atropellos || 0) + 1; } else { u.vx += (s * 0.4 + c * la * 0.7) * v * 0.7; u.vz += (c * 0.4 - s * la * 0.7) * v * 0.7; } }
  }
  quita() { if (this.quitado) return; this.quitado = true; this.carro.quita(); if (this.caja) this.caja.activa = false; if (this.cajaC) this.cajaC.activa = false; for (const r of this.restos) if (r.caja) r.caja.activa = false; for (const g of [this.auriga, this.lan]) if (g.montado === this) g.montado = null; }
}
void acerca;
