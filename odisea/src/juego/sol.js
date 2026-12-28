// El canto noveno: las Sirenas, el estrecho de Escila y Caribdis, y las vacas del Sol. Todo está dicho de antemano: se trata de obedecer.
// Cada misión es una pieza aparte; aquí va lo que comparten: los dos sitios, los cielos, la tripulación en sus bancos, la vela y las dos voces.
import * as THREE from '../../vendor/three.min.js';
import { Vientos } from './vientos.js';
import { Remeros } from './remeros.js';
import { Cera } from './cera.js';
import { Estrecho } from './escila.js';
import { Hambre } from './hambre.js';
import { Prodigio } from './prodigio.js';
import { Rayo } from './rayo.js';
import { cruce, tierra, matanza, queja, ogigia } from './cine9.js';
import { XM, libre } from '../mundo/telepilo.js';
import { cerco } from '../mundo/trinacia.js';
import { Cancion, SIRENAS } from '../nucleo/canto.js';

const TITULO = { 39: ['La cera y el mástil', 'Canto noveno'], 40: ['Las seis cabezas', 'El estrecho'], 41: ['La isla del Sol', 'Trinacia'], 42: ['Las pieles que andan', 'Lo que hicieron mientras dormías'], 43: ['El rayo', 'La higuera sobre el remolino'] };
const ETAPAS = { 39: Cera, 40: Estrecho, 41: Hambre, 42: Prodigio, 43: Rayo }, SITIO = { 39: 'mar', 40: 'mar', 41: 'isla', 42: 'isla', 43: 'mar' }, CIELO = { 39: 'sirenas', 40: 'estrecho', 41: 'trinacia', 42: 'ocaso', 43: 'galerna' }, ESCENA = { 40: cruce, 41: tierra, 42: matanza, 43: queja, 44: ogigia };
const VE = { 39: 'sirenas', 40: 'estrecho', 43: '' };
export class Solar extends Vientos {
  get activa() { return this.fase >= 39; }
  get titulos() { return TITULO; }
  get etapas() { return ETAPAS; }
  get ultima() { return 43; }
  escena(f) { return ESCENA[f]; }
  sitio(n) { const { J } = this, M = this.mundo; M.aSitio(n); J.nav = M.nav = M.navs[n]; libre.pasillo = 0; libre.borde = false; }
  decora(f) { this.fase = f; this.entra(CIELO[f]); this.sitio(SITIO[f]); this.isla = 0; this.J.cuerno = false; const P = this.mundo.paso; P.ve(VE[f] || ''); P.situa(0, 0, 0); this.alta(f); }
  // La nave en alta mar: la vela puesta, o recogida en la verga
  alta(f) { const A = this.mundo.alta, O = A.oceano; if (!A.vela || A.vela.rota > 0) A.montaVela(); A.itaca.visible = A.pirata.visible = false; A.cabos.visible = true; A.vela.g.visible = false; for (const b of [A.escota, ...A.braza]) b.m.visible = false; this.verga(true); O.exC = O.exB = 0; O.meta = O.amp = f === 39 ? 0.15 : f === 43 ? 1.8 : 0.45; O.metaF = O.furia = f === 43 ? 1 : 0; O.vel = f === 39 ? 0.8 : 3; }
  verga(si) { const M = this.mundo; if (!this.rollo) this.rollo = M.pieza(XM, 0, 0, (C) => { C.viga('madera', [-2.5, 7.15, 0.70], [2.5, 7.15, 0.70], 0.062, { tinte: [0.62, 0.52, 0.44], lados: 10 }); const P = []; for (let i = 0; i <= 12; i++) P.push([-2.25 + i * 0.375, 6.97 - 0.05 * Math.sin(i * 1.6), 0.72]); C.cuerda('tela', P, 0.150, { tramos: 40, lados: 12, tinte: [0.92, 0.82, 0.70] }); for (let i = 0; i < 9; i++) { const x = -2.05 + i * 0.51; C.torno('soga', x, 7.02, 0.71, [[0.150, -0.02], [0.185, 0], [0.150, 0.02]], { lados: 14, matriz: new THREE.Matrix4().makeRotationZ(Math.PI / 2) }); } }); this.rollo.visible = si; }
  sale() { cerco.f = null; this.J.lastre = 0; this.calla(); super.sale(); }
  limpia() { cerco.f = null; this.J.lastre = 0; this.calla(); super.limpia(); }
  remeros(op) { return new Remeros(this, op); }
  // Las dos Sirenas cantan: cada voz sale de su piedra. fuerza: 0..1; en: [[x, y, z], [x, y, z]]
  canta(fuerza, en) {
    const s = this.J.son; if (!s.listo) return; if (!this.voz9) { if (!(fuerza > 0)) return; this.voz9 = [0, 1].map((k) => new Cancion(s.ctx, s.fRes, s.rev, { x: 0, y: 5, z: 40, ref: 30, cae: 0.6 }, { frases: SIRENAS, sube: k ? 5 : 0 })); this.voz9[1].f = 0; }
    this.voz9.forEach((v, k) => { v.fuerza((k ? 0.30 : 0.62) * fuerza); if (en?.[k]) v.pon(...en[k]); if (k && fuerza > 0 && !v.on) { v.tE = (v.tE || 0) + 1; } v.canta(fuerza > 0.004); v.paso(); });
  }
  calla() { this.voz9?.forEach((v) => v.quita()); this.voz9 = null; }
  ambiente() { const { J } = this; J.ambiente(); J.son.bucle('grillos', 0); J.son.bucle('selva', 0); J.son.bucle('multitud', 0); }
  oleaje(p) { return this.et?.oleaje?.(p) ?? (p.x < -750 ? 0.4 : 0.25); }
  // Los párpados de siempre; encima, lo que cada misión dibuje con los ojos cerrados
  velo(c, w, h) { super.velo(c, w, h); if (!this.J.cine.activa) this.et?.velo?.(c, w, h); }
  trasBrazos() { this.et?.trasBrazos?.(); }
}
