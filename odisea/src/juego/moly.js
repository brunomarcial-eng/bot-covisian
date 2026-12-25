// La flor de los dioses. Hermes señala una hierba de raíz negra y flor blanca: hay que descubrir la raíz con el puñal, tirar de ella sin
// partirla y segar las zarzas que se cierran con la otra mano. Con la flor en el cinto, a la puerta de Circe.
//  pasos: 0 escarbar · 1 tirar de la raíz · 2 camino de la casa
import * as THREE from '../../vendor/three.min.js';
import { Etapa, PI, hyp, az } from './etapa.js';
import { MOLYS } from '../mundo/rodal.js';
import { ARROYOS, PORTAL, CASA } from '../mundo/eea.js';
import { matMoly } from '../personajes/modelo.js';
import { geoArma } from '../personajes/armas.js';
import { limita, mezcla, suave, acerca, difAng } from '../nucleo/mates.js';

const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), K = 2.05, LEJOS = 0.98, OLAS = [[0.30, [0, 1, 3]], [0.66, [2, 0, 1, 5]]], TAJO = 0.46;
// Las fieras del camino, todas mansas: aquí la canción no calla
const CORTE7 = [['lobo', -18.4, -53.8, 3], ['lobo', -9.8, -61.4, 3], ['leon', -3.6, -69.8, 3], ['lobo', 4.4, -75.2, 4, 2], ['leon', -5.2, -86.6, 1.5], ['leon', 5.0, -87.4, 1.5], ['lobo', 7.6, -92.6, 3, 2]];

export class Moly extends Etapa {
  constructor(S) { super(S); this.i = 0; this.cav = 0; this.ten = 0; this.av = 0; this.gr = 0; this.ideal = 0.5; this.tO = 0; this.arma = 0; this.tT = -1; this.lado = 1; this.fuera = 0; this.ola = 0; this.vz = []; this.caen = []; }
  get sitio() { return MOLYS[this.i % MOLYS.length]; }
  // Hacia dónde mira quien tira: del centro del claro hacia fuera
  get rumbo() { const p = this.sitio; return Math.atan2(p.x - ARROYOS.x, p.z - ARROYOS.z); }
  pie() { const p = this.sitio, g = this.rumbo; return [p.x - Math.sin(g) * LEJOS, p.z - Math.cos(g) * LEJOS, g]; }
  donde(h, p) { if (p === 1) return this.i = h?.i || 0, this.pie(); return p > 1 ? [-20, -56, 2.2] : [-25.4, -57.6, -1.0]; }
  ini(h, p) {
    const { J, S, M } = this; this.i = h?.i || 0; this.r = M.rodal; this.r.g.visible = true; this.planta = new THREE.Mesh(geoArma('moly'), matMoly()); this.planta.castShadow = this.planta.receiveShadow = true; this.planta.frustumCulled = false; M.escena.add(this.planta); this.otras = MOLYS.map((q) => { const m = new THREE.Mesh(geoArma('moly'), matMoly()); m.castShadow = true; m.position.set(q.x, M.altura(q.x, q.z), q.z); m.rotation.x = -PI / 2; m.scale.setScalar(K); M.escena.add(m); return m; });
    this.luz = { x: 0, y: 0, z: 0, f: 1.5, c: [1, 0.93, 0.78], on: true, dia: true }; J.lucesDin.push(this.luz);
    this.mia({ quita: () => { const n = J.lucesDin.indexOf(this.luz); if (n >= 0) J.lucesDin.splice(n, 1); this.planta.removeFromParent(); for (const m of this.otras) m.removeFromParent(); this.r.g.visible = false; this.guarda(); } }); S.cancion(true, 1); this.pon();
    if (p < 2) { this.hermes(); if (p === 1) { this.cav = 3; this.destapa(); this.agarra(); } else if (!this.i) { S.di('ini', ['Hermes', 'Ahí la tienes. Los dioses la llaman moly.', 2.8], ['Hermes', 'Descubre la raíz. Entera, o no sirve.', 2.6]); J.hud.pista('escarba7', true); } }
    else { this.otras[this.i % 3].visible = false; this.planta.visible = false; this.r.g.visible = false; this.fieras(); J.hud.pista('camino7', true); }
  }
  // El rodal, la mata y las zarzas en su sitio de partida
  pon() { const p = this.r.alla(this.i, this.rumbo + PI); this.r.terrones.forEach((t, i) => { t.visible = i >= this.cav; t.scale.setScalar(1); }); this.guarda(); this.base = this.M.altura(p.x, p.z) + 0.055; this.av = 0; this.gr = 0; this.ola = 0; this.vz = []; this.ten = 0; this.otras.forEach((m, i) => { m.visible = i !== this.i % 3 && !this.rotas?.has(i); }); this.planta.visible = true; this.mata(0); }
  guarda() { for (const z of this.r.zarzas) { this.vuelve(z); z.pie.visible = false; } this.caen = []; }
  vuelve(z) { if (z.punta.parent !== z.pie) { z.pie.add(z.punta); } z.punta.position.copy(z.m); z.punta.rotation.set(0, 0, 0); z.punta.scale.setScalar(1); z.punta.visible = true; z.k = 0; z.viva = false; z.fin = 0; }
  // La mata, que sube con cada palmo de raíz que cede y se cimbrea cuando se tira
  mata(dt) {
    const p = this.sitio, m = this.planta, t = this.t, q = this.ten; void dt; this.alto = this.base + 0.030 + 0.17 * this.av; m.position.set(p.x, this.alto, p.z); m.rotation.set(-PI / 2 + 0.05 * Math.sin(t * 1.3) + 0.03 * q * Math.sin(t * 38), 0.04 * Math.sin(t * 1.7), 0); m.scale.setScalar(K); this.alumbra(p.x - Math.sin(this.rumbo) * 0.25, this.alto + 0.62, p.z - Math.cos(this.rumbo) * 0.25, 1.5); this.r.raices.position.y = 0.075 * this.av + 0.010 * q; this.r.raices.scale.setScalar(1 + 0.05 * q);
    if (Math.random() < 0.12) this.J.fx.una(p.x + az(0.5), this.alto + 0.1 + Math.random() * 0.4, p.z + az(0.5), az(0.12), 0.10 + Math.random() * 0.14, az(0.12), 1.4 + Math.random(), 0.007 + Math.random() * 0.007, 1.9, 1.75, 1.2, 0.8, -0.01);
  }
  // La flor da su propia luz; ya en el cinto, acompaña
  alumbra(x, y, z, f) { const l = this.luz; l.x = x; l.y = y; l.z = z; l.f = f * (1 + 0.10 * Math.sin(this.t * 2.3)); }
  hermes() { const { S } = this, p = this.sitio, g = this.rumbo, x = p.x + Math.sin(g + 0.95) * 1.75, z = p.z + Math.cos(g + 0.95) * 1.75; if (!this.he) { this.he = S.fig('hermes', { x, z, g: g + PI + 0.9, armas: 'b' }); } const h = this.he; h.p.x = x; h.p.z = z; h.p.y = S.suelo(x, z); h.g = Math.atan2(p.x - Math.sin(g) * LEJOS - x, p.z - Math.cos(g) * LEJOS - z); h.coloca(); }
  // ------------------------------------------------------------ escarbar
  terron(i) { this.r.g.updateMatrixWorld(true); const t = this.r.terrones[i]; return t.getWorldPosition(_v), { x: _v.x, y: _v.y + 0.05, z: _v.z }; }
  destapa() { this.r.terrones.forEach((t, i) => { t.visible = i >= this.cav; }); }
  tierra(P, n, f = 1) { const s = Math.sin(this.ju.g), c = Math.cos(this.ju.g); for (let i = 0; i < n; i++) this.J.fx.una(P.x + az(0.1), P.y, P.z + az(0.1), c * 0.9 * f * Math.random() + az(0.9), 0.7 + Math.random() * 1.3 * f, -s * 0.9 * f * Math.random() + az(0.9), 0.5 + Math.random() * 0.4, 0.008 + Math.random() * 0.018, 0.085, 0.060, 0.040, 1, 9); }
  usables() {
    const { J, S } = this, p = S.paso_; if (p === 0 && this.cav < 3) {
      const o = this.sitio, i = this.cav, P = this.terron(i), T = this.r.terrones[i], c = { x: o.x, y: P.y, z: o.z }; return [{ x: o.x, y: P.y + 0.6, z: o.z, r: 1.75, texto: 'Descubrir la raíz', mant: 1.85, cola: 0.35, ok: () => true, faena: { tipo: 'escarba', pie: true, baja: () => 0.78, punto: () => P, mira: () => ({ x: mezcla(P.x, c.x, 0.5), y: P.y, z: mezcla(P.z, c.z, 0.5) }) }, mientras: (k, dt) => { T.scale.setScalar(1 - 0.55 * k); const n = Math.floor(k * 3); if (n !== this.nE) { this.nE = n; this.tierra(P, 16); J.son.toca('paso_tierra', { vol: 0.55, tono: 0.7 }); } void dt; }, suelta: () => { T.scale.setScalar(1); }, haz: () => { this.nE = -1; this.cav++; this.destapa(); this.tierra(P, 34, 1.4); J.son.toca('derrumbe', { vol: 0.12, tono: 1.8 }); if (this.cav === 1 && !this.i) S.di('negra', ['Odiseo', 'Negra como la pez.', 1.8]); if (this.cav > 2) { this.logra('la raíz', { p: 1, i: this.i }); this.pasa(1); this.agarra(); } else { S.interactua(); S.texto(); } } }];
    }
    if (p === 2) { const x = PORTAL.x + 0.35, z = PORTAL.z + 0.42, P = { x, y: CASA + 1.42, z: z - 0.30 }; return [{ x: PORTAL.x, y: CASA + 1, z: z + 0.2, r: 2.2, texto: 'Llamar a la puerta', mant: 1.65, cola: 0.35, ok: () => true, faena: { tipo: 'llama', pie: true, punto: () => P, mira: () => P }, empieza: () => { this.nL = 0; }, mientras: (k) => { const n = Math.floor(limita((k * 1.65 - 0.25) / 0.42 - 0.45, -1, 9) + 1); if (n > (this.nL || 0)) { this.nL = n; J.son.toca('cuerpo', { vol: 0.8, tono: 1.5 }); } }, haz: () => { J.cuenta.llamo = 1; S.cancion(false); S.acaba(); } }]; }
    return [];
  }
  // ------------------------------------------------------------ tirar
  agarra() {
    const { J, S } = this, ju = this.ju, [x, z, g] = this.pie(); ju.coloca(x, S.suelo(x, z), z, g, -0.56); ju.modo = 'guion'; ju.agachado = false; ju.at = null; ju.tirando = false; document.body.classList.add('bogando', 'despierta'); this.ten = 0; this.fuera = 0; this.hecho = false; this.arma = 0; this.tT = -1; this.tP = 0; J.son.estado('tension'); J.hud.pista('raiz7', true); S.interactua(); S.texto();
    this.P = S.porte = { f: { tipo: 'arranca', ocupa: true, agacha: () => 0.86 * (1 - 0.75 * suave(0.2, 1, this.fuera)), punto: () => ({ x: this.sitio.x, y: this.alto + 0.075, z: this.sitio.z }), ten: () => (this.fuera ? 0 : this.ten), arma: () => this.arma, tajo: () => (this.tT >= 0 ? this.tT : null), lado: () => this.lado, fuera: () => this.fuera, enMano: () => this.hecho, avance: () => 0 }, p: 0, t: 0, fin: 0 };
  }
  suelta() { const { S } = this; if (S.porte === this.P) S.porte = null; S.accion = null; this.J.usando = false; this.ju.modo = 'pie'; document.body.classList.remove('bogando', 'despierta'); }
  tira(dt) {
    const { J, S } = this, ju = this.ju, E = J.ent, t = this.tP, r = J.dif.ritmo || 1; this.P.t = this.t; const [x, z, g] = this.pie(); ju.p.x = x; ju.p.z = z; ju.g += difAng(ju.g, g + limita(difAng(g, ju.g), -0.55, 0.55)) * Math.min(1, dt * 6); ju.cab = acerca(ju.cab, limita(ju.cab, -0.80, -0.30), 5, dt);
    if (this.hecho) return this.saca(dt); const si = E.mantiene('usar') && !J.bloqueo; S.accion = { texto: 'Tirar de la raíz' }; J.usando = si; const v = this.ten; this.ten = limita(v + (si ? 0.50 : -0.46) * dt, 0, 1);
    this.ideal = acerca(this.ideal, limita(0.55 + 0.13 * Math.sin(t * 0.62) + 0.06 * Math.sin(t * 1.31 + 1), 0.36, 0.74), 1.6, dt); this.an = Math.min(0.34, 0.155 / r * (1 + 0.28 * this.i)); /* cada raíz partida enseña: la siguiente perdona más */ const d = this.ten - this.ideal, ok = Math.abs(d) < this.an && t > 0.4;
    if (ok) { const a = this.av; this.av = Math.min(1, this.av + dt / 11.5 * (1 + 0.15 * Math.min(4, this.i))); if (Math.floor(a * 14) !== Math.floor(this.av * 14)) { this.tierra(this.P.f.punto(), 7, 0.6); J.son.toca('crujido', { vol: 0.14, tono: 0.55 + Math.random() * 0.2 }); } this.mal = Math.max(0, (this.mal || 0) - dt); } else if (d > this.an) { this.mal = (this.mal || 0) + dt; if (!(this.tRu > J.t)) { this.tRu = J.t + 0.35; J.son.toca('crujido', { vol: 0.45, tono: 1.5 }); } if (this.mal > 0.75 + 0.25 * Math.min(4, this.i)) { this.mal = 0; this.grieta(); } } else this.av = Math.max(this.piso || 0, this.av - dt * 0.012);
    if (si && !(this.tGr > J.t)) { this.tGr = J.t + 2.8; J.son.toca('grunido', { vol: 0.22, tono: 0.85 }); } this.zarzal(dt); if (this.av >= 1 && !this.vz.some((q) => q.viva) && S.et === this) this.sale();
  }
  grieta() { const { J } = this, ju = this.ju; this.gr++; this.ten *= 0.62; ju.tiembla(0.05); J.son.toca('crujido', { vol: 0.9, tono: 1.05 }); this.tierra(this.P.f.punto(), 12); if (this.gr >= 3) { this.parte(); return; } J.hud.aviso(this.gr > 1 ? 'Otra grieta más y se parte' : 'La raíz se agrieta: afloja', 1.8); }
  // De golpe se parte: la flor se deshace, y hay que ir a por otra mata
  parte() {
    const { J, S } = this; J.cuenta.raiz = 2; J.cuenta.partidas = (J.cuenta.partidas || 0) + 1; const P = this.P.f.punto(); for (let i = 0; i < 40; i++) J.fx.una(P.x + az(0.2), P.y + Math.random() * 0.3, P.z + az(0.2), az(1.4), 0.4 + Math.random(), az(1.4), 1.2 + Math.random(), 0.010 + Math.random() * 0.012, 0.30, 0.29, 0.26, 0.9, 1.6); J.son.toca('flecha_clava', { vol: 0.7, tono: 0.6 }); (this.rotas ||= new Set()).add(this.i % 3); if (this.rotas.size > 2) this.rotas.clear(); this.suelta(); this.i++; this.cav = 0; this.pon(); this.hermes(); J.hud.aviso('Se ha partido', 2); this.S.dichos.delete('otra'); S.di('otra', ['Hermes', this.i > 1 ? 'Otra. A los dioses nos sobra tiempo.' : 'Partida no vale. Mira, ahí tienes otra.', 2.8]); J.son.estado('sigilo'); this.logra('otra mata', { p: 0, i: this.i, en: [+this.ju.p.x.toFixed(1), +this.ju.p.z.toFixed(1)], g: +this.ju.g.toFixed(2) }); this.pasa(0);
  }
  // ------------------------------------------------------------ las zarzas
  zarzal(dt) {
    const { J, S } = this, o = OLAS[this.ola], r = J.dif.ritmo || 1; if (o && this.av >= o[0]) { this.ola++; const l = J.cal.rango < 1 ? o[1].slice(0, 3) : o[1]; l.forEach((i, n) => { const z = this.r.zarzas[i]; this.vuelve(z); z.pie.visible = true; z.viva = true; z.k = -0.10 * n; this.vz.push(z); }); this.vz = [...new Set(this.vz)]; J.son.toca('hojas', { vol: 0.9, tono: 0.7 }); J.son.toca('alerta', { vol: 0.4 }); if (this.ola === 1) { S.di('zar', ['Odiseo', 'Las zarzas. Se cierran solas.', 1.8]); J.hud.pista('zarzas7', true); } S.texto(); }
    const hay = this.vz.some((z) => z.viva); this.arma = acerca(this.arma, hay || this.tT >= 0 ? 1 : 0, hay ? 7 : 4, dt); if (J.ent.pulsa('atacar') && this.tT < 0 && this.arma > 0.6) { this.tT = 0; this.dio = false; const z = this.vz.filter((q) => q.viva).sort((a, b) => b.k - a.k)[0]; this.lado = z ? (Math.sin(z.a) >= 0 ? 1 : -1) : -this.lado; this.pres = z; J.son.toca('silbido', { vol: 0.5, tono: 0.95 }); }
    if (this.tT >= 0) { this.tT += dt / TAJO; if (this.tT > 0.42 && !this.dio) { this.dio = true; if (this.pres?.viva) this.siega(this.pres); } if (this.tT >= 1) this.tT = -1; }
    for (const z of this.vz) if (z.viva) { z.k += dt / 5.6 * r; if (Math.random() < dt * 3) J.son.toca('hojas', { vol: 0.12, tono: 1.4 }); if (z.k >= 1) { z.k = 0.45; this.ju.tInv = 0; this.ju.hiere(9 * (J.dif.dano || 1), null, 'zarza'); J.hud.aviso('Las zarzas te muerden el brazo', 1.6); if (this.ju.vivo) this.grieta(); if (this.S.paso_ !== 1 || !this.va) return; } } else z.fin += dt; this.zarzas(dt);
  }
  zarzas(dt) {
    for (const z of this.r.zarzas) { if (!z.pie.visible) continue; const k = z.viva ? Math.max(0, z.k) : Math.max(0, 0.55 - z.fin * 0.8), e = z.e * mezcla(0.22, 1, suave(0, 0.55, k)), t = this.t; z.pie.scale.set(e, e, e); z.pie.rotation.set(0.05 * Math.sin(t * 2.1 + z.a * 3), z.giro + 0.05 * Math.sin(t * 1.3 + z.a), mezcla(1.05, 0, suave(0.05, 1, k)) + 0.03 * Math.sin(t * 3 + z.a * 5)); if (!z.viva && z.fin > 0.9 && z.punta.parent !== z.pie) z.pie.visible = false; }
    for (let i = this.caen.length - 1; i >= 0; i--) { const c = this.caen[i], p = c.o.position; c.t += dt; c.v.y -= 9.8 * dt; p.addScaledVector(c.v, dt); c.o.quaternion.premultiply(_q.setFromAxisAngle(c.w, c.a * dt)); const y = this.M.altura(p.x, p.z) + 0.05; if (p.y < y) { p.y = y; c.v.set(0, 0, 0); c.a *= Math.exp(-9 * dt); } if (c.t > 6) { c.o.visible = false; this.caen.splice(i, 1); } }
  }
  siega(z) { const { J } = this; z.viva = false; z.fin = 0; const s = Math.sin(this.ju.g), c = Math.cos(this.ju.g), o = z.punta; this.M.escena.attach(o); o.getWorldPosition(_v); const l = this.lado; this.caen.push({ o, t: 0, a: 4 + Math.random() * 3, w: new THREE.Vector3(s, 0.3, c).normalize(), v: new THREE.Vector3(-c * l * 1.7 + s * 0.6, 1.1, s * l * 1.7 + c * 0.6) }); for (let i = 0; i < 22; i++) J.fx.una(_v.x + az(0.2), _v.y + az(0.2), _v.z + az(0.2), -c * l * 2 + az(1.6), 0.6 + Math.random(), s * l * 2 + az(1.6), 0.8 + Math.random() * 0.6, 0.010 + Math.random() * 0.018, 0.16, 0.22, 0.07, 0.95, 3.4); J.son.toca('hojas', { vol: 0.8, tono: 1.5 }); J.son.toca('crujido', { vol: 0.4, tono: 1.7 }); J.gloria(5); this.ju.tiembla(0.02); this.S.texto(); }
  // ------------------------------------------------------------ la flor en la mano
  sale() { const { J } = this; this.hecho = true; this.tH = 0; this.planta.visible = false; this.r.raices.visible = false; this.tierra(this.P.f.punto(), 50, 1.6); J.son.toca('derrumbe', { vol: 0.22, tono: 1.5 }); J.son.toca('energia', { vol: 0.6 }); J.frena(0.35); this.S.accion = null; J.usando = false; if (J.cuenta.raiz !== 2) J.cuenta.raiz = 1; J.gloria(J.cuenta.raiz === 1 ? 80 : 40, 'La flor de los dioses'); for (let i = 0; i < 60; i++) { const p = this.sitio; J.fx.una(p.x + az(0.5), this.alto + Math.random() * 0.4, p.z + az(0.5), az(0.8), 0.3 + Math.random() * 0.9, az(0.8), 1.4 + Math.random(), 0.007 + Math.random() * 0.010, 2.2, 1.9, 1.1, 0.9, -0.05); } }
  saca(dt) {
    const { J, S } = this; this.tH += dt; this.fuera = limita(this.tH / 0.9); this.ju.cab = acerca(this.ju.cab, -0.20, 3, dt); this.arma = acerca(this.arma, 0, 5, dt); this.zarzas(dt); J.usando = false; if (this.tH < 2.5) return;
    this.r.raices.visible = true; this.r.g.visible = false; this.suelta(); this.ju.coloca(this.ju.p.x, this.ju.p.y, this.ju.p.z, this.ju.g, this.ju.cab); J.son.estado('sigilo'); const h = this.he; if (h) { h.ani.foco = null; S.dichos.delete('con'); S.di('con', ['Hermes', 'En el cinto, donde puedas apretarla.', 2.4], ['Hermes', 'Beberás. Y cuando alce la vara, saca la espada.', 3.0], ['Hermes', 'No bajes la guardia hasta que jure por los dioses.', 3.0]); J.luego(8.9, () => this.marcha()); }
    this.logra('la flor', { p: 2, en: [+this.ju.p.x.toFixed(1), +this.ju.p.z.toFixed(1)], g: +this.ju.g.toFixed(2) }); this.fieras(); this.pasa(2);
  }
  // Hermes se va como vino: un soplo de alas y luz
  marcha() { const { J, S } = this, h = this.he; if (!h || S.et !== this || !J.figurantes.includes(h)) return; this.he = null; const p = h.p; for (let i = 0; i < 90; i++) { const a = Math.random() * 6.28, r = Math.random() * 0.45; J.fx.una(p.x + Math.sin(a) * r, p.y + Math.random() * 1.8, p.z + Math.cos(a) * r, Math.sin(a) * 0.6, 1.0 + Math.random() * 2.6, Math.cos(a) * 0.6, 0.9 + Math.random() * 1.1, 0.010 + Math.random() * 0.016, 2.4, 1.9, 0.8, 0.95, -0.4); } J.son.toca('silbido', { x: p.x, y: p.y + 1, z: p.z, vol: 0.8, tono: 0.7 }); J.son.toca('energia', { vol: 0.25 }); h.quita(); const l = S.gente.indexOf(h); if (l >= 0) S.gente.splice(l, 1); }
  // ------------------------------------------------------------ el camino de la casa
  fieras() { const { J, S } = this; if (this.ff) return; const baja = J.cal.rango < 1; this.ff = S.nace(CORTE7.filter((q) => !(baja && q[4])).map(([tipo, x, z, radio], j) => ({ tipo, x, z, radio, echado: tipo === 'leon', g: az(6), clave: 'f', manso: true, capa: 3 + j, canto: () => true, nota: () => 0, aviso: () => { } }))); for (const g of this.ff) { g.mudo7 = true; } }
  camina() {
    const { J, S } = this, p = this.ju.p; if (!this.v1 && this.ff.some((g) => hyp(g.p.x - p.x, g.p.z - p.z) < 5)) { this.v1 = true; S.di('van', ['Odiseo', 'Vienen conmigo. Como si supieran a qué voy.', 2.6]); }
    if (!this.m1 && p.z < -66) { this.m1 = true; this.logra('la casa de Circe', { p: 2, en: [+p.x.toFixed(1), +p.z.toFixed(1)], g: +this.ju.g.toFixed(2) }); } if (!this.v2 && p.z < -84) { this.v2 = true; S.di('piedra', ['Odiseo', 'Piedra pulida. Aquí entraron todos menos uno.', 2.6]); }
  }
  paso(dt) {
    const p = this.S.paso_; if (p < 2) { this.mata(dt); if (this.he) this.he.ani.foco = { x: this.ju.p.x, y: this.ju.ojos(), z: this.ju.p.z }; } if (p === 1) this.tira(dt); else { this.zarzas(dt); if (p === 2) { const j = this.ju.p, s = Math.sin(this.ju.g), c = Math.cos(this.ju.g); this.alumbra(j.x + s * 0.5, j.y + 1.0, j.z + c * 0.5, 0.45); this.camina(); } }
  }
  alCaer(g) { if (this.ff?.includes(g)) for (const o of this.ff) if (o.vivo && o.modo === 'manso' && hyp(o.p.x - g.p.x, o.p.z - g.p.z) < 9) o.despierta(); }
  fin() { if (this.S.paso_ === 1 && this.P) this.suelta(); super.fin(); }
  texto(E) {
    const p = this.S.paso_; if (p === 0) E('La hierba moly', this.cav ? 'Sigue escarbando alrededor de la raíz' : 'Raíz negra, flor blanca. Escarba junto a ella'); else if (p === 1) this.hecho ? E('', '') : this.vz.some((z) => z.viva) ? E('Corta las zarzas', 'Con la otra mano, sin soltar la raíz') : E('Saca la raíz entera', 'Tira con tiento: en lo verde cede, por encima se agrieta'); else E('Llama a la puerta de Circe', 'Las fieras no te harán nada mientras cante');
  }
  marcas(l, m) { const p = this.S.paso_; if (p === 0) m(this.sitio.x, this.sitio.z, 0.95); else if (p === 2) { const z = this.ju.p.z, w = z > -60 && this.ju.p.x < -15 ? [-13, -57] : z > -70 ? [-4, -71.5] : z > -84 ? [0, -86] : null; w ? m(...w, 2.2) : l.push({ x: PORTAL.x, y: CASA + 2.4, z: PORTAL.z }); } }
  medidor() { if (this.S.paso_ !== 1 || this.hecho) return null; const tac = this.J.ent.modo === 'tactil'; return [{ tipo: 'escota', v: this.ten, ideal: this.ideal, an: this.an || 0.15, nom: ['Floja', 'Se parte'], dia: this.gr ? `Grietas: ${this.gr} de 3` : '' }, { tipo: 'barra', fig: 'flor', v: this.av, color: '#efe8d4', dy: tac ? -36 : 10 }]; }
}
