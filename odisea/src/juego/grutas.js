// «Sacad la nave a tierra y guardad los aparejos en las grutas» (Odisea X, 403-404). La segunda mitad de «Los que eran hombres»: rodillos bajo la
// quilla, la gruta que ya tenía dueña, y Euríloco plantado en mitad de la senda.
//  pasos de la misión: 3 la nave en seco (c: rodillos puestos) · 4 la gruta de la osa · 5 los aparejos y la senda
import * as THREE from '../../vendor/three.min.js';
import { PI, hyp, az } from './etapa.js';
import { camina } from './cine8.js';
import { Cabo } from '../graficos/vela.js';
import { altura, OSERA, enGruta } from '../mundo/eea.js';
import { L2 } from '../mundo/nave.js';
import { limita, mezcla, suave, acerca, acercaAng, difAng } from '../nucleo/mates.js';

const Z0 = 50.9, TRAMO = 1.8, N = 3, POPA = L2 * 1.02, PILA = [6.8, 44.4], LARGO = 2.3, RR = 0.115, VT = 0.62, TEA = [40.2, 44.4], CAMA = [OSERA.cub.x + 0.2, OSERA.cub.z], SENDA = [1.6, 34.2];
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _d = V(), _x = new THREE.Vector3(1, 0, 0), _q = new THREE.Quaternion();
// Quién tira de cada maroma y a qué distancia de la popa
const TIRAN = [['griegoB', -0.78, 2.4], ['polites', 0.78, 2.5], ['perimedes', -0.80, 3.7], ['euribates', 0.80, 3.8], ['vuelto', -0.78, 5.0], ['vueltoB', 0.80, 5.1]];

export class Grutas {
  constructor(P) { this.P = P; this.S = P.S; this.J = P.J; this.M = P.M; this.t = 0; this.n = 0; this.av = 0; this.v = 0; this.est = 'quieto'; this.rod = []; this.hom = []; this.b = this.M.barcas[0]; this.b0 = this.b.col.map((c) => ({ cx: c.cx, cz: c.cz, y0: c.y0, y1: c.y1 })); this.luz = { x: OSERA.grieta[0], y: 2.6, z: OSERA.grieta[1], f: 0, c: [0.80, 0.92, 1.0], on: true }; this.J.lucesDin.push(this.luz); }
  static donde(p) { return p === 3 ? [3.6, 42.6, -PI / 2 - 0.4] : p === 4 ? [22, 42.6, PI / 2] : [27.4, 43.0, -PI / 2]; }
  get ju() { return this.J.jug; }
  get va() { return this.P.va && this.P.gr === this; }
  get popa() { return Z0 - this.av - POPA; }
  y(x, z) { return altura(x, z); }
  quita() {
    const { J, b } = this, i = J.lucesDin.indexOf(this.luz); if (i >= 0) J.lucesDin.splice(i, 1); this.J.lastre = 0; if (this.S.porte === this.carga) this.S.porte = null; for (const c of this.cab || []) c.quita(); for (const r of this.rod) { r.g.removeFromParent(); r.g.traverse((m) => m.geometry?.dispose()); }
    b.col.forEach((c, k) => { const o = this.b0[k]; J.col.mueve(c, o.cx, o.cz); c.y0 = o.y0; c.y1 = o.y1; }); b.g.position.set(b.x, b.y, b.z); b.g.rotation.set(0.055, b.giro, 0, 'YXZ'); this.nav(); if (J.jefe === this.osa) J.jefe = null; this.M.osera.haz.m.visible = false; this.fardo?.removeFromParent();
  }
  nav() { this.J.nav.repasa(-3, 3, 33, 55); }

  ini(p, h) {
    const { S, J, M } = this; this.n = p > 3 ? N : h?.c || 0; this.av = this.n * TRAMO; for (let i = 0; i < N; i++) this.rodillo(i); this.coloca(); this.nav(); J.son.bucle('mar', 0.5); void M;
    if (p === 3) { this.tripula(); this.cab = [0, 1].map(() => new Cabo(J.M.escena, J.M.tex, 0.026, 12)); if (!this.n) { S.di('nave7', ['Odiseo', '¡A la maroma! ¡La nave, en seco!', 2.4], ['Euríloco', 'Los rodillos, delante. Si no, no se mueve.', 2.8]); J.luego(1.2, () => J.hud.pista('rodillo7')); } }
    else if (p === 4) { this.tripula(true); this.aLaGruta(false); }
    else { this.aparejos(); }
    if (p < 5) this.guarida();
  }
  // ------------------------------------------------------------ los hombres
  tripula(suelta) {
    const { S, J } = this, n = J.cal.rango < 1 ? 4 : 6; for (const [m, x, d] of TIRAN.slice(0, n)) { if (suelta && m === 'perimedes') continue; const z = suelta ? 40.5 - d : this.popa - d, f = S.fig(m, { x: suelta ? x * 2.2 + 2 : x, z, g: suelta ? PI / 2 : PI, pose: 'libre', talla: 1.05 }); f.d0 = d; f.x0 = x; f.quien = m; this.hom.push(f); if (!suelta) f.control = (o, dt) => this.tiran(o, dt); else f.ani.foco = { x: 34, y: 1, z: 42 }; }
  }
  tiran(o, dt) {
    const e = this.est, T = e === 'tira' || e === 'resbala', z = this.popa - o.d0; if (o.pt !== T) { o.pt = T; o.ani.postura(T ? 'tira' : 'libre'); o.ani.foco = T ? null : { x: this.ju.p.x, y: this.ju.ojos(), z: this.ju.p.z }; } if (!T && Math.random() < 0.05) o.ani.foco = { x: this.ju.p.x, y: this.ju.ojos(), z: this.ju.p.z }; o.p.z = z; o.p.x = acerca(o.p.x, o.x0, 3, dt); o.vx = 0; o.vz = -this.v; o.p.y = this.S.suelo(o.p.x, z); o.g = acercaAng(o.g, PI, 5, dt); if (T) { o.tI = (o.tI ?? Math.random()) - dt; if (o.tI < 0) { o.tI = 0.85; o.ani.impulso(0, e === 'tira' ? 0.35 : -0.6, e === 'tira' ? 0.5 : -0.5); } }
  }
  // ------------------------------------------------------------ los rodillos y la nave
  rodillo(i) {
    const { M } = this, g = M.pieza(0, 0, 0, (C) => { C.viga('madera', [-LARGO / 2, 0, 0], [LARGO / 2, 0, 0], RR, { r2: RR * 0.92, lados: 16, tinte: [0.80, 0.66, 0.48] }); for (const s of [-1, 1]) C.torno('madera', s * LARGO / 2, 0, 0, [[RR, -0.004], [RR * 0.9, 0.012], [0, 0.014]], { lados: 16, tinte: [1.15, 0.98, 0.72], matriz: new THREE.Matrix4().makeRotationZ(-s * PI / 2) }); }), r = { g, i, st: 0, u: 0, A: V(), rot: i }; this.rod.push(r);
    if (i < this.n) { r.st = 2; r.z = this.sitioRod(i) + (this.n - 1 - i) * TRAMO / 2; r.x = 0; } else { r.x = PILA[0] + [-0.13, 0.14, 0][i % 3]; r.z = PILA[1]; r.pila = true; } this.asienta(r);
  }
  sitioRod(i) { return Z0 - (i + 1) * TRAMO - 5.6; } // dónde acaba el rodillo que se metió en el tramo i
  asienta(r) { const y = this.y(r.x, r.z) + RR + (r.pila && r.i === 2 ? 0.20 : 0); r.g.position.set(r.x, y, r.z); r.g.rotation.set(r.rot, r.pila ? PI / 2 : 0, 0, 'YXZ'); if (r.pila) r.g.rotation.set(0, PI / 2 + 0.05 * (r.i - 1), 0, 'YXZ'); }
  coloca() {
    const { b, J } = this, z = Z0 - this.av, d = z - Z0, k = Math.min(1, this.av / 0.8), y = b.y + this.y(0, z - 4) - this.y(0, Z0 - 4) + 0.12 * k, pen = (q) => Math.atan((this.y(0, q - 7) - this.y(0, q + 3)) / 10), g = b.g; g.position.set(b.x, y, z); g.rotation.set(0.055 + (pen(z) - pen(Z0)) * k, b.giro, 0.012 * Math.sin(this.av * 5) * Math.min(1, Math.abs(this.v) * 3), 'YXZ'); b.col.forEach((c, i) => { const o = this.b0[i]; J.col.mueve(c, o.cx, o.cz + d); c.y0 = o.y0 + y - b.y; c.y1 = o.y1 + y - b.y; });
  }
  llevada(A, B, k = 1) { // el rodillo, a lo ancho y a la altura de la cintura
    const { J } = this, ju = J.jug, o = J.cam.position, s = Math.sin(ju.g), c = Math.cos(ju.g), b = ju.bob || 0, f = ju.fase * PI, y = o.y - 0.60 + 0.016 * b * Math.sin(f * 2), w = 0.05 * b * Math.sin(f); for (const [q, r] of [[1, A], [-1, B]]) r.set(o.x + s * 0.60 - c * q * LARGO / 2, y + q * w, o.z + c * 0.60 + s * q * LARGO / 2); void k;
  }
  enMano(r) { this.llevada(_a, _b); this.pone(r, _a, _b); }
  pone(r, A, B) { r.g.position.copy(A).add(B).multiplyScalar(0.5); _d.copy(A).sub(B).normalize(); r.g.quaternion.setFromUnitVectors(_x, _d); r.A.copy(A); r.B ||= V(); r.B.copy(B); }
  manos() { const r = this.lleva || this.tomo || this.mete || this.ult; if (!r?.B) return [[0, 0, 0], [0, 0, 0]]; this.ult = r; _d.copy(r.A).sub(r.B).normalize(); const p = r.g.position, y = p.y + 0.075; /* A: a la derecha */ const m = (q) => [p.x + _d.x * q, y + _d.y * q, p.z + _d.z * q]; const l = Math.cos(this.ju.g) * _d.x - Math.sin(this.ju.g) * _d.z > 0 ? 1 : -1; return [m(0.27 * l), m(-0.27 * l)]; }
  eje() { const r = this.lleva || this.tomo || this.mete || this.ult; if (!r?.B) return [[1, 0, 0], [-1, 0, 0]]; _d.copy(r.A).sub(r.B).normalize(); const l = Math.cos(this.ju.g) * _d.x - Math.sin(this.ju.g) * _d.z > 0 ? 1 : -1, e = [_d.x * l, _d.y * l, _d.z * l]; return [e.map((q) => -q), e]; }
  libre() { return this.rod.filter((r) => r.st === 0).sort((a, b) => b.i - a.i)[0]; }
  coge(r) { const { J, S } = this, T0 = J.t; this.lleva = r; this.tomo = null; r.st = 1; r.pila = false; this.carga = { f: { tipo: 'agarra', gesto: 'cerrada', ocupa: true, max: 0.70, manos: () => this.manos(), eje: () => this.eje() }, get t() { return J.t - T0; }, p: 1, fin: 0 }; S.porte = this.carga; J.lastre = 0.60; J.son.toca('paso_madera', { vol: 0.6, tono: 0.7 }); S.interactua(); S.texto(); }
  metido(r) {
    const { J, S } = this; this.lleva = this.mete = null; S.porte = null; J.lastre = 0; r.st = 2; r.x = 0; r.z = this.popa + 1.75; r.rot = 0; this.asienta(r); J.hud.hecho('rodillo7'); J.son.toca('bulto', { x: 0, y: r.g.position.y, z: r.z, vol: 0.8, tono: 1.1 }); J.gloria(8, 'Rodillo dentro'); this.est = 'tira'; this.meta = this.n * TRAMO + TRAMO; this.pasoMal = this.n === 1 ? this.n * TRAMO + TRAMO * 0.5 : 99;
    J.hud.dialogo([[['Euríloco', '¡Tirad!', 1.2], ['Polites', '¡Ahora! ¡Todos a una!', 1.8], ['Euríloco', '¡Ya casi! ¡Tirad!', 1.6]][this.n]]); J.son.toca('crujido', { x: 0, y: 0, z: this.popa, vol: 1, tono: 0.5, ref: 9 }); S.interactua(); S.texto();
  }
  arrastra(dt) {
    const { J, S } = this, e = this.est; let v = 0; if (e === 'tira') v = VT * (0.75 + 0.35 * Math.sin(this.t * 7.4)); else if (e === 'resbala') { this.tRes += dt; v = this.tira ? 0.40 + 0.22 * Math.sin(this.t * 6) : -Math.min(0.42, 0.10 + this.tRes * 0.22); if (!this.tira && this.av <= this.n * TRAMO + 0.05) v = 0; }
    this.v = acerca(this.v, v, e === 'resbala' ? 5 : 8, dt); if (e === 'quieto') { this.v = 0; return; } const a = this.av; this.av += this.v * dt; const dz = this.av - a; for (const r of this.rod) if (r.st === 2) { r.z -= dz / 2; r.rot -= dz / 2 / RR; this.asienta(r); } if (Math.abs(this.v) > 0.08) { if (Math.random() < dt * 9) J.fx.polvo(az(1.6), this.y(0, this.popa + 3), this.popa + 2 + Math.random() * 4, 1, 0.7); if ((this.tC = (this.tC || 0) - dt) < 0) { this.tC = 0.42; J.son.toca('crujido', { x: 0, y: 0.4, z: this.popa + 3, vol: 0.55, tono: 0.45 + Math.random() * 0.14, ref: 8 }); } }
    if (e === 'tira' && this.av > this.pasoMal) { this.est = 'resbala'; this.tRes = 0; this.pasoMal = 99; J.son.toca('cuerda', { x: 0, y: 1, z: this.popa - 2, vol: 1, tono: 0.7 }); J.son.toca('crujido', { x: 0, y: 1, z: this.popa, vol: 1, tono: 0.8 }); for (const f of this.hom) f.ani.impulso(0, -1.2, -1.2); J.hud.dialogo([['Euríloco', '¡Se nos va! ¡Odiseo, a la maroma!', 2.4]]); J.hud.pista('maroma7'); J.son.estado('tension'); S.interactua(); S.texto(); }
    if (this.av >= this.meta) { this.av = this.meta; this.est = 'quieto'; this.v = 0; this.n++; if (e === 'resbala') { if (this.tRes < 7) J.gloria(20, 'Ni un palmo atrás'); J.son.estado('viaje'); if (J.uso?.maroma) { J.uso = null; J.usoP = 0; J.usoHecho = true; this.tira = 0; } J.hud.hecho('maroma7'); } this.coloca(); this.nav(); J.son.toca('bulto', { x: 0, y: 0, z: this.popa + 3, vol: 1, tono: 0.5, ref: 9 }); if (this.n < N) { this.P.logra(this.n === 1 ? 'el primer rodillo' : 'la maroma, sujeta', { p: 3, c: this.n, en: [+this.ju.p.x.toFixed(1), +this.ju.p.z.toFixed(1)], g: +this.ju.g.toFixed(2) }); S.interactua(); S.texto(); } else this.enSeco(); return; }
    this.coloca();
  }
  cuerdas() {
    if (!this.cab) return; const T = this.est !== 'quieto'; this.cab.forEach((c, i) => { const s = i ? 1 : -1, l = this.hom.filter((f) => Math.sign(f.x0) === s), u = l[l.length - 1]; if (!u) return; const x = s * 0.5, a = { x, y: this.b.g.position.y + 1.25, z: this.popa + 0.9 }, f = this.tira && i, fin = f ? { x: this.cabP.x, y: this.cabP.y, z: this.cabP.z } : { x: u.p.x + s * 0.02, y: u.p.y + (T ? 1.0 : 0.9), z: u.p.z - (T ? 0.15 : 0.3) }; c.pon(a, fin, T ? 0.05 : 0.42, T ? 0.012 : 0); });
  }
  // Al pie de la maroma, de cara a la nave: las manos van una detrás de otra
  agarre(i) { const j = this.ju, q = (((this.mano || 0) * 0.9 + i * 0.5) % 1 + 1) % 1, h = q < 0.65 ? mezcla(0.16, -0.20, q / 0.65) : mezcla(-0.20, 0.16, suave(0, 1, (q - 0.65) / 0.35)), P = this.cabP; return [P.x + 0.01 * i, P.y + 0.02 + h * 0.12, P.z + 0.10 + h]; void j; }
  get cabP() { const j = this.ju; return { x: 0.80, y: this.y(0.8, this.popa - 6) + 1.24, z: this.popa - 6.1 }; void j; }
  maroma() {
    const yo = this, { J } = this; return { maroma: true, get x() { return 0.9; }, get y() { return yo.cabP.y; }, get z() { return yo.popa - 6.5; }, r: 2.7, texto: 'Aguantar la maroma', mant: 90, guarda: true, ok: () => yo.est === 'resbala', faena: { tipo: 'agarra', gesto: 'cerrada', pie: true, max: 0.66, sitio: () => ({ x: 0.86, z: yo.popa - 6.66 }), mira: () => ({ x: 0.3, y: yo.cabP.y - 0.55, z: yo.popa }), manos: () => [yo.agarre(0), yo.agarre(1)], eje: () => [[0, 0.1, 1], [0, 0.1, 1]], avance: () => -0.06 - 0.05 * Math.sin(yo.t * 7) },
      empieza: () => { yo.tira = 1; yo.mano = 0; J.son.toca('cuerda', { vol: 0.8 }); }, mientras: (_, dt) => { yo.tira = 1; yo.mano += dt; J.usoP = limita((yo.av - yo.n * TRAMO) / TRAMO); }, suelta: () => { yo.tira = 0; }, haz() { } };
  }
  enSeco() {
    const { J, S } = this; J.gloria(30, 'La nave, en seco'); J.son.estado('gloria'); this.P.logra('la nave, en seco', { p: 4 }); S.usables = []; J.luego(1.7, () => { if (!this.va) return; J.son.estado('tension'); J.son.toca('rugido', { x: 34, y: 1.5, z: 42, vol: 1, tono: 0.9, ref: 26, max: 160 }); this.ju.tiembla(0.03); for (const f of this.hom) { f.control = null; f.vx = f.vz = 0; f.ani.postura('libre'); f.ani.foco = { x: 34, y: 1, z: 42 }; } J.luego(0.9, () => { if (!this.va) return; this.est = 'fin'; for (const c of this.cab) c.quita(); this.cab = null; S.pasa(4); this.aLaGruta(true); }); });
  }

  // ------------------------------------------------------------ 4: la gruta de la osa
  aLaGruta(habla) {
    const { J, S } = this, i = this.hom.findIndex((f) => f.quien === 'perimedes'), v = i >= 0 ? this.hom.splice(i, 1)[0] : null, x = v ? v.p.x : 19, z = v ? v.p.z : 41.4; if (v) { const k = S.gente.indexOf(v); if (k >= 0) S.gente.splice(k, 1); v.quita(); } const f = this.per = S.fig('perimedes', { x, z, g: PI / 2, armas: 't', pose: 'tea', alumbra: true, talla: 1.05 }); f.luz.f = 8; f.luz.dia = false;
    for (const o of this.hom) o.control = (q, dt) => { q.vx = q.vz = 0; q.g = acercaAng(q.g, Math.atan2(34 - q.p.x, 42 - q.p.z), 3, dt); }; const guia = () => { this.tP = 0; camina(S, f, x < 12 ? [[4.5, 39.4], [16, 41.4], [26.6, 43.0]] : [[26.6, 43.0]], 3.0, (o) => { o.g = PI / 2; this.espera = true; }); };
    if (habla) { S.di('ruge7', ['Polites', '¿Qué ha sido eso?', 1.6], ['Euríloco', 'La gruta. Ya tiene dueño.', 2.2], ['Odiseo', 'Pues habrá que pedirle sitio. Perimedes, una tea.', 3.0]); J.luego(2.2, () => this.va && guia()); } else guia();
  }
  guarida() {
    const { J, S } = this, { x, z, r } = OSERA.cub; void r; const [b] = S.nace([{ tipo: 'osa', x: CAMA[0], z: CAMA[1], g: -PI / 2 - 0.2, clave: 'osa', puerta: [47.2, 40.4], tea: () => (this.enTea ? this.per.p : null), lejos: (p) => p.x < 32.5 || enGruta(p.x, p.z) > 1, salida: [[41, 41.6], [34, 42.4], [27.0, 43.2], [20.5, 38.6], [24.6, 28.2], [33.6, 17.4], [36, 6]], despierta: () => { J.son.estado('tension'); S.di('ojos7', ['Perimedes', '¡Ahí! ¡Los ojos!', 1.6]); }, pelea: (o) => { J.jefe = o; J.son.estado('combate'); S.texto(); J.luego(0.4, () => J.hud.pista('osa7')); }, duda: () => S.di('duda7', ['Perimedes', '¡No le gusta el fuego! ¡Ponte a mi lado!', 2.4]), rinde: () => this.rinde(), sale: (o, i) => { if (i === 3) this.marcha(); }, fuera: () => { if (!this.osa) return; const i = J.guardias.indexOf(this.osa); if (i >= 0) J.guardias.splice(i, 1); this.osa.quita(); this.osa = null; } }]); b.p.x = CAMA[0]; b.p.z = CAMA[1]; b.duerme(); b.coloca(); this.osa = b; void x; void z;
  }
  rinde() { const { J, S } = this; this.rendida = true; J.jefe = null; J.son.estado('tension'); S.di('rin7', ['Perimedes', '¡Espera! ¿Y si también ella fue alguien?', 2.8]); J.luego(0.6, () => J.hud.pista('deja7')); S.texto(); }
  // Ha salido a la luz: los hombres se apartan y ella se pierde monte arriba
  marcha() { const { J, S } = this; if (this.hecha) return; this.hecha = 'viva'; J.cuenta.osa7 = 1; J.logro?.('osa7'); J.gloria(70, 'La dejas marchar'); this.osa.suelta(); S.di('mar7', ['Odiseo', 'Que se vaya. Hoy ya hemos deshecho bastantes hechizos.', 3.4]); this.recogen(); }
  recogen() { const { J } = this; J.jefe = null; J.son.estado('viaje'); this.P.logra(this.hecha === 'viva' ? 'la osa, monte arriba' : 'la gruta, vuestra', { p: 5, o: this.hecha === 'viva' ? 1 : 0 }); J.luego(this.hecha === 'viva' ? 3.0 : 1.6, () => { if (!this.va) return; this.aparejos(); this.S.pasa(5); }); }
  alCaer(g) { const { J, S } = this; if (g !== this.osa) return; this.osa = null; J.jefe = null; if (this.hecha) { this.S.texto(); return; } this.hecha = 'muerta'; J.gloria(40, 'La osa de la gruta'); J.frena(0.4); S.di('mue7', ['Perimedes', 'La gruta es nuestra.', 1.8]); this.recogen(); }

  // ------------------------------------------------------------ 5: los aparejos, y Euríloco
  aparejos() {
    const { J, S } = this, quita = (f) => { const k = S.gente.indexOf(f); if (k >= 0) S.gente.splice(k, 1); f.quita(); }; for (const f of this.hom) quita(f); this.hom = []; if (this.per && !(hyp(this.per.p.x - this.ju.p.x, this.per.p.z - this.ju.p.z) < 1)) { camina(S, this.per, [[38, 41.8], [32.6, 42.8]], 1.4, (o) => { o.g = -PI / 2; }); }
    // dos llevan el mástil con la vela enrollada; otro los remos
    const y = (x, z) => S.suelo(x, z), a = S.fig('polites', { x: 13.0, z: 43.4, g: PI / 2, pose: 'lanza', talla: 1.05 }), b = S.fig('vuelto', { x: 8.2, z: 43.6, g: PI / 2, pose: 'lanza', talla: 1.05 }); const m = this.fardo = J.M.pieza(0, 0, 0, (C) => { C.viga('madera', [0, 0, -3.3], [0, 0, 3.3], 0.075, { r2: 0.05, lados: 12, tinte: [0.75, 0.68, 0.6] }); C.torno('tela', 0, 0, -2.3, [[0.08, 0], [0.17, 0.25], [0.19, 1.2], [0.20, 2.3], [0.185, 3.5], [0.16, 4.4], [0.07, 4.65]], { lados: 16, tinte: [0.98, 0.86, 0.68], matriz: new THREE.Matrix4().makeRotationX(PI / 2) }); for (const z of [-1.7, -0.4, 0.9, 2.0]) C.torno('soga', 0, 0, z, [[0.19, -0.03], [0.215, 0], [0.19, 0.03]], { lados: 14, matriz: new THREE.Matrix4().makeRotationX(PI / 2) }); });
    const V0 = 1.25, R = [[26, 43.0], [34, 42.4], [40, 41.8], [44.8, 41.4]]; camina(S, a, R, V0); let k = 0; b.control = (o, dt) => { const dx = a.p.x - o.p.x, dz = a.p.z - o.p.z, d = hyp(dx, dz), v = d > 4.7 ? V0 * (1 + (d - 4.7)) : 0; o.vx = acerca(o.vx, dx / d * v, 6, dt); o.vz = acerca(o.vz, dz / d * v, 6, dt); o.g = acercaAng(o.g, Math.atan2(dx, dz), 5, dt); o.p.y = acerca(o.p.y, y(o.p.x, o.p.z), 10, dt); k++; }; this.par = [a, b]; void m;
    this.eu = S.fig('griegoB', { x: SENDA[0], z: SENDA[1], g: 0.6, pose: 'libre', talla: 1.05, armas: 'e' }); this.eb = S.fig('euribates', { x: 5.6, z: 37.4, g: PI, pose: 'libre', talla: 1.05 }); this.el = S.fig('elpenor', { x: 3.6, z: 38.6, g: PI, pose: 'libre', talla: 1.05 }); if (J.cal.rango >= 1) this.vu = S.fig('vueltoB', { x: -1.8, z: 35.6, g: 1.2, pose: 'libre', talla: 1.05 });
    S.di('vel7', ['Odiseo', 'Las velas y los remos, al fondo, donde no llegue la sal.', 3.0], ['Odiseo', 'Y todos, conmigo. Circe nos espera.', 2.2]); this.f5 = 0; this.t5 = 0;
  }
  planta(dt) {
    const { J, S } = this, ju = this.ju, e = this.eu, d = hyp(ju.p.x - e.p.x, ju.p.z - e.p.z); this.t5 += dt; const a = Math.atan2(ju.p.x - e.p.x, ju.p.z - e.p.z); if (this.f5 < 3) { e.g = acercaAng(e.g, a, 4, dt); e.ani.foco = { x: ju.p.x, y: ju.ojos(), z: ju.p.z }; }
    if (this.f5 === 0 && d < 7.5) { this.f5 = 1; this.t5 = 0; J.son.estado('tension'); J.hud.dialogo([['Euríloco', '¿Adónde vais, desgraciados? ¿A casa de Circe?', 2.8], ['Euríloco', 'Nos hará a todos cerdos, o lobos, o leones.', 2.6], ['Euríloco', 'Como con el Cíclope. Murieron por la locura de este.', 3.0]]); e.ani.habla?.(8); S.texto(); }
    if (this.f5 === 1 && this.t5 > 6.2) { this.f5 = 2; this.t5 = 0; S.texto(); J.hud.pista('alza7'); }
    if (this.f5 === 2 && (ju.carga > 0.62 || ju.at)) { ju.carga = 0; this.contienen(true); }
    // si no echas mano a la espada, lo que lo mueve es quedarse solo
    if (this.f5 === 2 && this.t5 > 9) this.contienen(false);
    if (this.f5 === 3) { if (this.t5 > (this.saca ? 7.4 : 5.0)) { this.f5 = 4; this.t5 = 0; J.son.estado('viaje'); S.texto(); camina(S, e, [[SENDA[0] + 2.2, SENDA[1] + 1.0]], 1.0, (o) => { o.ani.foco = null; this.sigue = true; }); this.eb.ani.postura('libre'); this.eb.ani.foco = null; camina(S, this.eb, [[5.2, 36.2], [3.4, 32.6]], 1.5); } }
    if (this.f5 >= 4) { if (this.sigue && this.t5 > 3) { this.sigue = false; let k = 0; e.control = (o, dt2) => { const x = ju.p.x + Math.sin(ju.g + PI) * 2.6, z = ju.p.z + Math.cos(ju.g + PI) * 2.6, l = hyp(x - o.p.x, z - o.p.z), v = l > 1 ? Math.min(2.6, l) : 0; o.vx = acerca(o.vx, (x - o.p.x) / (l || 1) * v, 4, dt2); o.vz = acerca(o.vz, (z - o.p.z) / (l || 1) * v, 4, dt2); if (v) o.g = acercaAng(o.g, Math.atan2(o.vx, o.vz), 4, dt2); o.p.y = acerca(o.p.y, S.suelo(o.p.x, o.p.z), 10, dt2); k++; }; } if (ju.p.z < SENDA[1] - 1.4 && Math.abs(ju.p.x - SENDA[0]) < 9 || this.t5 > 40) S.acaba(); }
  }
  contienen(saca) {
    const { J, S } = this; if (this.f5 !== 2) return; this.f5 = 3; this.t5 = 0; this.saca = saca; const e = this.eu, ju = this.ju; J.hud.hecho('alza7'); if (saca) { J.son.toca('energia', { vol: 0.8, tono: 1.3 }); J.gloria(15, 'La espada en alto'); const s = Math.sin(ju.g), c = Math.cos(ju.g); camina(S, this.eb, [[ju.p.x + s * 1.3 - c * 0.55, ju.p.z + c * 1.3 + s * 0.55]], 3.2, (o) => { o.ani.postura('ofrece'); o.g = Math.atan2(ju.p.x - o.p.x, ju.p.z - o.p.z); o.ani.foco = { x: ju.p.x, y: ju.ojos(), z: ju.p.z }; }); J.hud.dialogo([['Euríbates', '¡No, Odiseo! Es de los tuyos.', 2.2], ['Euríbates', 'Que se quede aquí, guardando la nave.', 2.2], ['Odiseo', 'El que quiera, que me siga.', 2.0]]); }
    else J.hud.dialogo([['Euríbates', 'Yo vuelvo con él. Allí hay pan, y fuego.', 2.4], ['Odiseo', 'Quédate tú, si quieres, guardando la nave.', 2.4]]); void e; S.interactua(); S.texto();
  }

  // ------------------------------------------------------------
  usables() {
    const { J, S } = this, p = S.paso_, U = [], yo = this, ju = this.ju; if (p === 3) {
      const r = this.libre(); if (!this.lleva && r && this.est !== 'resbala' && this.n + (this.est === 'tira' ? 1 : 0) < N) U.push({ x: r.x, y: this.y(r.x, r.z) + 1, z: r.z, r: 2.4, texto: 'Coger un rodillo', mant: 0.65, ok: () => yo.lleva === null || yo.lleva === undefined, faena: { tipo: 'agarra', gesto: 'cerrada', max: 0.72, baja: (q) => 0.86 * (1 - suave(0.40, 1, q)), sitio: () => { const s = ju.p.x < r.x ? -1 : 1; return { x: r.x + s * 0.62, z: limita(ju.p.z, r.z - 0.3, r.z + 0.3) }; }, mira: () => ({ x: r.g.position.x, y: r.g.position.y, z: r.g.position.z }), manos: () => yo.manos(), eje: () => yo.eje() }, empieza: () => { yo.tomo = r; const s = Math.cos(ju.g) >= 0 ? 1 : 1; void s; _d.set(1, 0, 0).applyQuaternion(r.g.quaternion); const lado = _d.x * -Math.cos(ju.g) + _d.z * Math.sin(ju.g) > 0 ? 1 : -1; r.a0 = r.g.position.clone().addScaledVector(_d, lado * LARGO / 2); r.b0 = r.g.position.clone().addScaledVector(_d, -lado * LARGO / 2); r.A.copy(r.a0); (r.B ||= V()).copy(r.b0); }, mientras: (q) => { const u = suave(0.38, 1, q); yo.llevada(_a, _b); _a.lerpVectors(r.a0, _a, u); _b.lerpVectors(r.b0, _b, u); yo.pone(r, _a, _b); }, suelta: () => { if (r.st === 0) { yo.asienta(r); r.B = null; } yo.tomo = null; }, haz: () => yo.coge(r) });
      if (this.lleva && this.est === 'quieto') U.push({ x: 0, y: this.y(0, this.popa) + 1, z: this.popa + 0.4, r: 3.0, texto: 'Meter el rodillo', mant: 0.95, cola: 0.25, guarda: true, ok: () => !!yo.lleva && yo.est === 'quieto', faena: { tipo: 'agarra', gesto: 'cerrada', max: 0.74, baja: (q) => 0.94 * suave(0.05, 0.62, q), sitio: () => ({ x: 0, z: yo.popa - 0.55 }), mira: () => ({ x: 0, y: yo.y(0, yo.popa) + 0.15, z: yo.popa + 1.1 }), manos: () => yo.manos(), eje: () => yo.eje() }, empieza: () => { S.porte = null; yo.mete = yo.lleva; yo.mA = yo.lleva.A.clone(); yo.mB = yo.lleva.B.clone(); }, mientras: (q) => { const u = suave(0.1, 0.72, q), w = suave(0.70, 1, q), z = yo.popa + 0.22 + 0.55 * w, y = yo.y(0, z) + RR + 0.02, l = yo.mA.x > yo.mB.x ? 1 : -1; _a.set(l * LARGO / 2, y, z); _b.set(-l * LARGO / 2, y, z); _a.lerpVectors(yo.mA, _a, u); _b.lerpVectors(yo.mB, _b, u); yo.pone(yo.lleva, _a, _b); }, suelta: () => { yo.mete = null; if (yo.lleva) S.porte = yo.carga; }, haz: () => yo.metido(yo.lleva) });
      if (this.est === 'resbala') U.push(this.maroma());
    }
    return U;
  }
  suelta() { const { J, S } = this, r = this.lleva; if (!r) return; if (J.uso) { J.uso = null; J.usoP = 0; J.usoHecho = true; } this.lleva = this.mete = null; S.porte = null; J.lastre = 0; const ju = J.jug; r.st = 0; r.x = limita(ju.p.x + Math.sin(ju.g) * 0.8, -14, 14); r.z = limita(ju.p.z + Math.cos(ju.g) * 0.8, 35, 50); if (Math.abs(r.x) < 2.6 && r.z > this.popa - 1) r.x = r.x < 0 ? -2.8 : 2.8; r.rot = 0; r.g.quaternion.identity(); this.asienta(r); J.son.toca('paso_madera', { vol: 0.8, tono: 0.7 }); S.interactua(); S.texto(); }
  paso(dt) {
    const { J, S, M } = this, p = S.paso_, ju = this.ju; this.t += dt; const den = M.interior(ju.p); this.luz.f = acerca(this.luz.f, ju.p.x > 20 && p >= 4 ? 5.5 : 0, 2, dt); { const o = M.osera; if (ju.p.x > 24 && p >= 4) o.haz.pon(o.HAZ, 1.1); else o.haz.m.visible = false; } void den;
    if (p === 3) { this.arrastra(dt); if (this.lleva && !this.mete) { this.enMano(this.lleva); J.lastre = 0.60; if (ju.vivo && !J.uso && J.ent.pulsa('atacar')) this.suelta(); } this.cuerdas(); }
    if (p === 4) this.enLaGruta(dt); if (p === 5) this.planta(dt);
    if (this.fardo && this.par) { const [a, b] = this.par, m = this.fardo, s = Math.sin(a.g), c = Math.cos(a.g); m.position.set((a.p.x + b.p.x) / 2 - c * 0.24, (a.p.y + b.p.y) / 2 + 1.56, (a.p.z + b.p.z) / 2 + s * 0.24); m.rotation.set(0, Math.atan2(a.p.x - b.p.x, a.p.z - b.p.z), 0); }
  }
  enLaGruta(dt) {
    const { J, S } = this, ju = this.ju, b = this.osa, f = this.per; if (this.espera && ju.p.x > 23.2) { this.espera = false; camina(S, f, [[34, 42.4], [38.4, 42.6], TEA], 2.4, (o) => { o.g = 1.9; this.enTea = true; }); S.di('ent7', ['Perimedes', 'Huele a bicho. A bicho grande.', 2.2]); }
    if (b?.modo === 'duerme') { const d = hyp(ju.p.x - b.p.x, ju.p.z - b.p.z); if (ju.p.x > 38.6 && (this.enTea || ju.p.x > 42) || d < 8) b.alza(); }
    if (this.enTea && b) { const q = b.p, a = Math.atan2(q.x - f.p.x, q.z - f.p.z); f.g += difAng(f.g, a) * Math.min(1, dt * 3); f.ani.foco = { x: q.x, y: q.y + 1.2, z: q.z }; }
  }
  texto(E) {
    const p = this.S.paso_; if (p === 3) { if (this.est === 'resbala') E('¡Aguanta la maroma!', 'La nave se va al agua'); else if (this.lleva) E('Mete el rodillo bajo la popa', this.est === 'tira' ? 'Cuando dejen de tirar' : `${this.n} de ${N}`); else if (this.n >= N) E('', ''); else E('Saca la nave a tierra', this.est === 'tira' && this.n + 1 >= N ? 'Un tirón más' : 'Trae un rodillo del montón'); }
    if (p === 4) { const b = this.osa; E(this.hecha ? '' : this.rendida ? 'Déjala salir, o acaba con ella' : !b || b.modo === 'duerme' ? 'Entra en la gruta' : b.modo === 'asoma' ? '' : 'La osa de la gruta', !b || this.hecha || this.rendida ? '' : b.modo === 'duerme' ? 'Perimedes lleva la luz' : b.modo === 'asoma' ? '' : 'Que se estampe contra la roca'); }
    if (p === 5) E(this.f5 === 0 ? 'Vuelve con todos a casa de Circe' : this.f5 === 2 ? 'Alza la espada' : this.f5 < 4 ? 'Euríloco no se aparta' : 'Sube por la senda', this.f5 === 0 ? 'La senda, detrás de la nave' : this.f5 === 2 ? 'Euríloco no se aparta' : '');
  }
  marcas(l, m) {
    const p = this.S.paso_; if (p === 3) { if (this.est === 'resbala') { if (!this.tira) m(0.9, this.popa - 6.4, 2.0); } else if (this.lleva) { if (this.est === 'quieto') m(0, this.popa + 0.1, 1.5); } else { const r = this.libre(); if (r) m(r.x, r.z, 1.3); } }
    if (p === 4) { const b = this.osa; if (b && b.vivo && b.modo !== 'duerme' && !this.hecha) { const c = b.cabeza(); l.push({ x: c.x, y: c.y + 0.9, z: c.z, color: this.rendida ? '#e8c48a' : '#c4553c', sec: true }); } else if (!this.hecha) enGruta(this.ju.p.x, this.ju.p.z) < 0 ? m(46.5, 41, 2.0) : m(31.6, 42.8, 2.4); }
    if (p === 5) this.f5 < 4 ? m(SENDA[0], SENDA[1], 2.4) : m(2, 32, 2.2);
  }
  medidor() { return this.S.paso_ === 3 && this.est === 'resbala' ? { tipo: 'barra', fig: 'mano', v: limita((this.av - this.n * TRAMO) / TRAMO), dia: 'La nave', color: '#d8b98a', dy: -92 } : null; }
}
