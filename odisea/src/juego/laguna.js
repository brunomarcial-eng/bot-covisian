// El señor de la laguna (canto cuarto): un cocodrilo de seis metros que se lleva a uno de los rescatados. Primero, que lo suelte.
// Después, matarlo: por el lomo no entra el bronce; hay que esperarlo en la orilla con una estaca y plantársela en la boca abierta.
// Mientras la estaca aguanta, se retuerce panza arriba, y ahí sí. Tres veces.
import * as THREE from '../../vendor/three.min.js';
import { Constructor } from '../mundo/constructor.js';
import { LAGUNA, enLaguna } from '../mundo/isla.js';
import { Cocodrilo } from '../personajes/cocodrilo.js';
import { Fiera, FIERAS } from './jabali.js';
import { enBoca } from './cine4.js';
import { limita, mezcla, suave, acerca, acercaAng, difAng } from '../nucleo/mates.js';

const PI = Math.PI, hyp = Math.hypot, az = (k) => (Math.random() - 0.5) * k, V = () => new THREE.Vector3(), _a = V(), _b = V(), _d = V(), _w = V(), _q = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0);
export const CUENCA = { x: -18.6, z: -63 }; // la mitad de poniente, donde no estorban las pasarelas
const ESTACAS = [[-26.8, -61.6], [-26.4, -66.4], [-23.4, -57.2], [-22.2, -71.4], [-17.6, -54.9], [-16.6, -73.2]], LARGO = 1.42, TOPES = [0.64, 0.30, 0], AIRE = 52;
FIERAS.cocodrilo = { nombre: 'El señor de la laguna', vida: 460, corre: 2.6, carga: 9.4, dano: 36, tam: 1.12, testa: 0.34, duro: true };
const enCuenca = (x, z) => enLaguna(x, z) < 0.62 && x < -14.6;
// El punto de la cuenca más cercano a donde se diga
const aCuenca = (x, z) => { for (let u = 0; u < 1; u += 0.04) { const X = mezcla(x, CUENCA.x, u), Z = mezcla(z, CUENCA.z, u); if (enCuenca(X, Z)) return [X, Z]; } return [CUENCA.x, CUENCA.z]; };

export class Saurio extends Fiera {
  constructor(J, L, op) { super(J, { tipo: 'cocodrilo', calma: false, ...op }); this.L = L; Object.assign(this.k, { jefe: true, gigante: true, escudo: 0 }); this.titulo = 'El señor de la laguna'; this.clave = 'coco'; this.vez = 0; this.hondo = 0; this.bl = J.jug; this.pon(op.presa ? 'presa' : 'ronda'); this.toques = 0; this.a = 0; this.cu.min = J.cal.rango < 1 ? 1 : 0; }
  crea(tam) { return new Cocodrilo(tam); }
  get etereo() { return this.modo === 'acecha' || (this.modo === 'ronda' && this.hondo > 0.5); }
  get recula() { return this.L.e === 1 && this.modo !== 'atasco'; } // sus hombres solo se arriman cuando está panza arriba
  get agua() { return LAGUNA.y; }
  pon(m) { this.modo = m; this.tM = 0; this.ruta = null; this.tRuta = 0; }
  despierta() {} alerta() {} rematado() {} preso() {}
  cabeza() { return this.punto(3, 0, 0.46, 1.62); } ojos() { return this.p.y + 0.9 * this.tam; } escalaY() { return 0.7; }
  punto(h, x, y, z) { this.cu.sobre(h, x, y, z, _w).multiplyScalar(this.tam); const s = Math.sin(this.g), k = Math.cos(this.g); return { x: this.p.x + _w.x * k + _w.z * s, y: this.p.y + _w.y, z: this.p.z - _w.x * s + _w.z * k }; }
  bultos() { return [[1, 0.34, 0.66, 0.36], [0, 0.34, 0.05, 0.40], [5, 0.33, -0.55, 0.36], [3, 0.30, 2.0, 0.24]].map(([h, y, z, r]) => { const o = this.punto(h, 0, y, z); o.r = r * this.tam; o.h = h; return o; }); }
  cual(p) { let m = 9, h = 1; for (const b of this.bultos()) { const d = hyp(b.x - p.x, b.y - (p.y ?? b.y), b.z - p.z); if (d < m) { m = d; h = b.h; } } return h; }
  // Lo que alcanza una espada: cualquier punto del hocico a la mitad de la cola
  blanco(p) { const a = this.punto(3, 0, 0.3, 2.35), b = this.punto(6, 0, 0.3, -1.3), dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1, k = limita(((p.x - a.x) * dx + (p.z - a.z) * dz) / l), x = a.x + dx * k, z = a.z + dz * k, ex = p.x - x, ez = p.z - z, d = hyp(ex, ez) || 1, r = Math.min(d, (k < 0.12 ? 0.22 : 0.42) * this.tam); return { x: x + ex / d * r, y: this.p.y + 0.4, z: z + ez / d * r }; }
  hueco() { return 1.2 * this.tam; }
  mojado(n, f = 1) { const c = this.cabeza(); this.J.fx.gotas(c.x, this.agua, c.z, n, f); this.J.vado.onda(c.x, this.agua, c.z, 1.6 * f, 0.3, 1.2); }

  paso(dt) {
    const { J } = this; this.t += dt; if (this.estado === 'muerto') { this.muerto(dt); return; } this.tM += dt; this.tVida -= dt; this.bl = J.jug; const { cu } = this; cu.bocaQ = 0; cu.cabQ = 0; cu.giraQ = 0; cu.vuelcoQ = 0; cu.brio = 1; if (this.estado === 'guion') { this.control?.(this, dt); } else { this.visto = 1; this['m_' + this.modo](dt); }
    this.muevete(dt);
  }
  // Nada con el lomo a ras de agua; en la orilla el suelo lo va sacando
  muevete(dt) {
    const { J, p, cu } = this, g0 = this.gA ?? this.g; p.x += this.vx * dt; p.z += this.vz * dt; const s = Math.sin(this.g), k = Math.cos(this.g), h = J.M.altura(p.x, p.z), hd = Math.max(0, this.agua - h), dentro = suave(0.22, 0.42, hd); this.hondoQ ??= 0.34; const flota = this.agua - mezcla(0.40, 0.66, this.hundeQ || 0) * this.tam, y = Math.max(h - 0.02, hd > 0.05 ? flota : h); p.y = acerca(p.y, y, 9, dt); this.hondo = hd; cu.nada = acerca(cu.nada, dentro, 5, dt); cu.mat.userData.u.uMoja.value = acerca(cu.mat.userData.u.uMoja.value, hd > 0.1 ? 1 : 0.35, 0.3, dt);
    const L = 1.3 * this.tam, a = limita(Math.atan2(J.M.altura(p.x - s * L, p.z - k * L) - J.M.altura(p.x + s * L, p.z + k * L), 2 * L), -0.3, 0.3) * (1 - dentro * 0.6); this.in = acerca(this.in || 0, a * (Math.cos(cu.vuelco) > 0 ? 1 : -1), 6, dt); this.lejania(); const gi = dt > 0 ? limita(difAng(g0, this.g) / dt, -3, 3) : 0; this.gA = this.g; cu.raiz.position.set(p.x, p.y, p.z); cu.raiz.rotation.set(this.in, this.g, 0); const v = this.vx * s + this.vz * k; cu.paso(dt, v, gi);
    if (hd > 0.12 && Math.abs(v) > 0.8 && Math.random() < dt * (4 + 3 * Math.abs(v))) { const c = this.punto(3, az(0.7), 0.2, 2.3); J.fx.gotas(c.x, this.agua, c.z, 2, 0.5 + 0.08 * Math.abs(v)); } if ((this.tOn = (this.tOn || 0) - dt) <= 0 && hd > 0.12) { this.tOn = 0.55 / (0.6 + Math.abs(v) * 0.5); const c = this.punto(3, 0, 0.2, 1.6); J.vado.onda(c.x, this.agua, c.z, 0.9 + 0.25 * Math.abs(v), 0.20, 1.5); }
    if (hd < 0.12 && Math.abs(v) > 0.6 && Math.random() < dt * 16) J.fx.polvo(p.x + az(1), p.y, p.z + az(1), 1, 0.7);
  }
  lejania() { const c = this.J.cam.position; this.dc = hyp(c.x - this.p.x, c.z - this.p.z); this.cu.detalle(this.dc); }
  nadaA(x, z, v, dt, gi = 1.7) { const dx = x - this.p.x, dz = z - this.p.z, d = hyp(dx, dz); this.g = acercaAng(this.g, Math.atan2(dx, dz), gi, dt); const q = v * (0.35 + 0.65 * Math.max(0, Math.cos(difAng(this.g, Math.atan2(dx, dz))))); this.vx = acerca(this.vx, Math.sin(this.g) * q, 3.4, dt); this.vz = acerca(this.vz, Math.cos(this.g) * q, 3.4, dt); return d; }

  // Con el hombre en la boca, dando vueltas en mitad de la cuenca
  m_presa(dt) {
    this.hundeQ = 0; this.a += dt * 0.55 * (this.J.dif.ritmo || 1); const R = 2.9, s = Math.max(0, this.sac || 0); this.sac = s - dt; this.nadaA(CUENCA.x + Math.sin(this.a) * R, CUENCA.z + Math.cos(this.a) * R, 1.7, dt, 1.5); this.cu.bocaQ = 0.42; this.cu.cabQ = 0.34; if (s > 0) this.cu.giraQ = 0.7 * Math.sin(this.t * 22); if (Math.random() < dt * 7) this.mojado(4, 0.8);
    if ((this.tGr -= dt) <= 0) { this.tGr = 2.2 + Math.random() * 2; this.suena('rugido', 0.5, 0.62); }
  }
  // Ronda la orilla hasta tener enfrente a Odiseo
  m_ronda(dt) {
    const b = this.bl, [x, z] = aCuenca(b.p.x, b.p.z); this.hundeQ = acerca(this.hundeQ || 0, this.tM > 0.8 ? 0.8 : 0.2, 2, dt); const a = Math.atan2(CUENCA.x - x, CUENCA.z - z) + 0.9 * Math.sin(this.t * 0.8), d = this.nadaA(x + Math.sin(a) * 3.0, z + Math.cos(a) * 3.0, 3.0, dt, 2.2); if ((d < 1.4 && this.tM > 1.6 / this.J.dif.ritmo) || this.tM > 5) this.pon('acecha');
  }
  // Solo los ojos fuera: gira hacia él y se acerca
  m_acecha(dt) {
    const { J } = this, b = this.bl, dx = b.p.x - this.p.x, dz = b.p.z - this.p.z, d = hyp(dx, dz), an = Math.atan2(dx, dz); this.hundeQ = acerca(this.hundeQ || 0, 1, 2, dt); this.g = acercaAng(this.g, an, 2.0, dt); const ce = enCuenca(this.p.x + Math.sin(this.g) * 1.2, this.p.z + Math.cos(this.g) * 1.2), v = d > 6.4 && ce ? 1.5 : d < 3.6 ? -1.3 : 0; this.vx = acerca(this.vx, Math.sin(this.g) * v, 3, dt); this.vz = acerca(this.vz, Math.cos(this.g) * v, 3, dt);
    if (d > 13) { this.L.lejos_(dt); if (this.tM > 4) this.pon('ronda'); return; } if (this.tM > 1.1 / (J.dif.ritmo || 1) && d < 9.2 && Math.abs(difAng(this.g, an)) < 0.2 && b.vivo) { this.pon('avisa'); this.suena('aliento', 1, 0.45); this.suena('rugido', 0.9, 0.55); J.hud.pista(this.L.lleva ? 'aguanta4' : 'saurio'); this.mojado(16, 1.4); } else if (this.tM > 4) this.pon('ronda');
  }
  // Saca la cabeza y abre la boca: es la señal
  m_avisa(dt) {
    const { J } = this, b = this.bl, an = Math.atan2(b.p.x - this.p.x, b.p.z - this.p.z), T = 1.05 / (J.dif.ritmo || 1), u = this.tM / T; this.hundeQ = acerca(this.hundeQ || 0, 0, 6, dt); this.frena(dt, 5); this.g = acercaAng(this.g, an, 2.6, dt); this.cu.bocaQ = 0.95 * suave(0.05, 0.55, u); this.cu.cabQ = 0.42 * suave(0, 0.5, u); if (Math.random() < dt * 26) this.mojado(3, 0.7); if (u >= 1) { this.pon('lanza'); const d = hyp(b.p.x - this.p.x, b.p.z - this.p.z); this.recorre = Math.min(9.5, d - 0.6); this.g = acercaAng(this.g, an, 99, 1); this.suena('chapoteo', 1, 0.6); this.mojado(34, 2.2); this.dio = false; }
  }
  m_lanza(dt) {
    const { J, p, L } = this, ju = J.jug, v = Math.min(this.k.carga, 3 + this.tM * 26) * (this.hondo > 0.3 ? 1 : 0.92); this.hundeQ = 0; this.cu.bocaQ = 1.0; this.cu.cabQ = 0.26; const s = Math.sin(this.g), k = Math.cos(this.g); this.vx = s * v; this.vz = k * v; this.recorre -= v * dt; const c = this.punto(3, 0, 0.3, 2.25), dx = ju.p.x - c.x, dz = ju.p.z - c.z, f = dx * s + dz * k, l = Math.abs(dx * k - dz * s);
    if (!this.dio && ju.vivo && f < 0.85 && f > -1.4 && l < 0.85) { this.dio = true; const fr = Math.abs(difAng(ju.g, Math.atan2(this.p.x - ju.p.x, this.p.z - ju.p.z))); if (L.planta && fr < 0.95) { this.clavada(); return; } this.muerde(ju, s, k); return; }
    for (const q of J.tropa.l) { if (!q.vivo || q.estado === 'guion' || this.dados.has(q)) continue; const X = q.p.x - c.x, Z = q.p.z - c.z; if (hyp(X, Z) < 1.1) { this.dados.add(q); q.hiere(10, p, 'romper', this); q.vx += s * 5; q.vz += k * 5; } }
    if (this.recorre <= 0 || this.tM > 1.5) { this.cu.haz('muerde', 1.5); this.J.son.toca('choque', { x: c.x, y: c.y, z: c.z, vol: 0.8, tono: 0.5, ref: 7 }); this.vuelveA('varado'); if (!this.dio) J.gloria(8, 'Ha mordido el aire'); }
  }
  vuelveA(m) { this.dados.clear(); this.pon(m); }
  muerde(ju, s, k) {
    const { J, L } = this; this.cu.haz('muerde', 1.3); const r = ju.hiere(this.k.dano * J.dif.dano, this.p, 'romper', this); if (r === 'esquiva') { J.gloria(12, 'Por un palmo'); this.vuelveA('varado'); return; } this.suena('carne', 1, 0.6); J.cuenta.mordiscos = (J.cuenta.mordiscos || 0) + 1; ju.tiembla(0.2); ju.v.x += s * 7; ju.v.z += k * 7; if (r === 'golpe' && ju.vivo) { ju.v.y = 2.4; ju.suelo = false; } if (L.lleva) L.tira(); this.vuelveA('varado');
  }
  // La estaca, de punta a punta entre las dos quijadas
  clavada() {
    const { J, L } = this, ju = J.jug; this.vuelveA('atasco'); this.vx *= 0.1; this.vz *= 0.1; L.encaja(this); this.cu.haz('atasco'); this.lado = Math.random() < 0.5 ? 1 : -1; this.vida0 = this.vida; this.suena('crujido', 1, 0.6); this.suena('rugido', 1, 0.8); ju.tiembla(0.16); const s = Math.sin(this.g), k = Math.cos(this.g); ju.v.x += s * 4; ju.v.z += k * 4; J.frena(0.28); J.gloria(35, '¡En la boca!'); J.cuenta.estacas = (J.cuenta.estacas || 0) + 1; J.tropa.anima(0.12); J.hud.hecho('aguanta4'); J.hud.pista('panza4'); L.S.interactua(); L.S.texto();
  }
  // Se retuerce y acaba panza arriba
  m_atasco(dt) { const T = 6.4 / Math.sqrt(this.J.dif.ritmo || 1); this.frena(dt, 6); this.cu.bocaQ = 0.98; if (this.tM < 0.5) this.cu.giraQ = 0.8 * Math.sin(this.tM * 24); this.cu.vuelcoQ = this.tM > 0.45 && this.tM < T - 0.55 ? this.lado * PI : 0; if (Math.random() < dt * 14) this.J.fx.polvo(this.p.x + az(3), this.p.y, this.p.z + az(3), 1, 0.9); if ((this.tGr -= dt) <= 0) { this.tGr = 1.1; this.suena('rugido', 0.6, 0.9); } if (this.tM > T || this.vida <= this.k.vida * TOPES[this.vez] + 0.5) this.parte(); }
  parte() { const { J, L } = this; if (this.vida <= this.k.vida * TOPES[this.vez] + 0.5) this.vez = Math.min(2, this.vez + 1); L.parte(); this.cu.accion = null; this.cu.haz('coletazo', 1); this.lado *= -1; this.cu.lado = this.lado; this.golpeo = false; this.pon('coletazo'); J.hud.pista('cola4'); L.S.interactua(); L.S.texto(); }
  // Con la cola barre lo que tenga detrás y a los lados
  m_coletazo(dt) { const { J } = this; this.frena(dt, 8); const u = this.tM / 0.95; if (u > 0.36 && !this.golpeo) { this.golpeo = true; this.suena('silbido', 1, 0.5); const s = Math.sin(this.g), k = Math.cos(this.g); for (const q of [J.jug, ...J.tropa.l]) { if (!q.vivo || q.estado === 'guion') continue; const dx = q.p.x - this.p.x, dz = q.p.z - this.p.z, f = dx * s + dz * k, d = hyp(dx, dz); if (d > 3.9 * this.tam || f > 0.4) continue; const r = q.hiere(q === J.jug ? 15 * J.dif.dano : 6, this.p, 'romper', this); if (r === 'esquiva') continue; if (q === J.jug) { q.tiembla(0.12); q.v.x += dx / d * 6; q.v.z += dz / d * 6; } else { q.vx += dx / d * 6; q.vz += dz / d * 6; } this.suena('bulto', 1, 0.8); } } if (u >= 1) this.pon('vuelve'); }
  m_varado(dt) { this.frena(dt, 5); const b = this.bl; if (this.tM > 0.5) this.g = acercaAng(this.g, Math.atan2(b.p.x - this.p.x, b.p.z - this.p.z), 0.5, dt); if (this.tM > 1.3) { const s = Math.sin(this.g), k = Math.cos(this.g), dx = b.p.x - this.p.x, dz = b.p.z - this.p.z; if (dx * s + dz * k < 0.5 && hyp(dx, dz) < 4) { this.cu.haz('coletazo', 1); this.lado = dx * k - dz * s > 0 ? 1 : -1; this.cu.lado = this.lado; this.golpeo = false; this.pon('coletazo'); } else this.pon('vuelve'); } }
  m_vuelve(dt) { const [x, z] = aCuenca(this.p.x, this.p.z), d = this.nadaA(mezcla(x, CUENCA.x, 0.35), mezcla(z, CUENCA.z, 0.35), 3.4, dt, 2.3); this.hundeQ = 0; if (this.hondo > 0.42 && (d < 1.6 || this.tM > 3)) this.pon('ronda'); else if (this.tM > 6) { this.pon('ronda'); } }

  hiere(d, de, tipo, quien) { this.recibe(d, de.x, de.z, { de: quien || this }); return 'golpe'; }
  recibe(dano, x, z, op = {}) {
    const { J, p, L } = this, mio = !op.de || op.de === J.jug; if (this.estado !== 'combate' || this.etereo) return; if (mio) J.cuenta.golpes++; const P = op.p || this.blanco({ x, z }), a = Math.atan2(x - p.x, z - p.z), sx = Math.sin(a), sz = Math.cos(a); this.per.u.uSangre.value = Math.min(0.9, this.per.u.uSangre.value + 0.05); if (mio && !op.flecha) J.hud.marca(false);
    if (this.modo === 'presa') { this.sac = 0.35; this.cu.haz('herido'); this.suena('rugido', 0.8, 0.9); J.fx.sangre(P.x, p.y + 0.6, P.z, sx * 0.5, 0.4, sz * 0.5, 7); J.son.toca('pellejo', { x: P.x, y: p.y + 0.5, z: P.z, vol: 1, tono: 0.8 }); this.toques += mio ? (op.pesado ? 1.6 : 1) : 0.07; if (this.toques >= 4) L.suelta(); else L.S.texto(); return; }
    if (this.modo === 'atasco' && this.tM > 0.4) { const min = this.k.vida * TOPES[this.vez]; this.vida = Math.max(min, this.vida - dano * (mio ? 1.15 : 0.35)); this.tVida = 4; J.fx.sangre(P.x, p.y + 0.6, P.z, sx * 0.6, 0.7, sz * 0.6, op.pesado ? 18 : 12); J.son.toca('carne', { x: P.x, y: p.y + 0.5, z: P.z, vol: 1, tono: 0.75 }); this.per.u.uSangre.value = Math.min(0.9, this.per.u.uSangre.value + 0.12); if (this.vida <= 0) this.muere({ dx: -sx, dz: -sz }, op); return; }
    // escamas como tejas: el bronce resbala
    this.vida = Math.max(this.k.vida * TOPES[this.vez] + 1, this.vida - dano * (mio ? 0.10 : 0.02)); J.son.toca('escudo', { x: P.x, y: p.y + 0.5, z: P.z, vol: 0.55, tono: 0.62 }); if (mio) { J.fx.polvo(P.x, p.y + 0.6, P.z, 3, 0.4); if ((this.nCo = (this.nCo || 0) + 1) > 1) J.hud.pista('coraza4'); }
  }
  muere(n, op = {}) { const { J, L } = this; this.estado = 'muerto'; this.t = 0; this.vida = 0; this.vx = this.vz = 0; this.cu.vuelcoQ = this.lado * PI; this.cu.accion = null; J.cuerpos.push(this); J.alCaer(this, op); this.suena('rugido', 1, 0.5); this.suena('estertor', 1, 0.5); J.frena(0.4); L.gana(); }
  muerto(dt) { const { cu, J } = this; if (this.t > 9) { this.lejania(); return; } cu.brio = Math.max(0, 1 - this.t * 0.45); cu.bocaQ = mezcla(0.95, 0.42, suave(1, 3, this.t)); cu.vuelcoQ = this.lado * PI; cu.giraQ = 0.4 * Math.sin(this.t * 9) * cu.brio; this.muevete(dt); if (this.t < 1.6 && Math.random() < dt * 12) J.fx.polvo(this.p.x + az(3), this.p.y, this.p.z + az(3), 1, 0.9); }
}

// Los juncos de la orilla: por donde pasa el animal, quedan tumbados
class Juncos {
  constructor(J) {
    this.J = J; const { M } = J; this.l = M.juncos ||= (() => { const l = [], m = new THREE.Matrix4(); M.raiz.traverse((o) => { const r = o.isInstancedMesh && o.name === 'hojas' && o.geometry.getAttribute('aRec'); if (!r) return; for (let i = 0; i < o.count; i++) { if (r.getX(i) !== 0.75 || r.getY(i) !== 0) continue; o.getMatrixAt(i, m); const x = m.elements[12], y = m.elements[13], z = m.elements[14]; if (hyp((x - CUENCA.x) / 13, (z - CUENCA.z) / 12) < 1 && y < Math.max(LAGUNA.y, M.altura(x, z)) + 0.3) l.push({ o, i, x, y, z, m: m.clone(), k: 0, q: 0, d: new THREE.Vector3(m.elements[8], m.elements[9], m.elements[10]).normalize(), giro: new THREE.Quaternion() }); } }); return l; })(); for (const j of this.l) { j.k = j.q = 0; this.pon(j); }
  }
  pon(j) { _q.identity().slerp(j.giro, j.k); _m.makeRotationFromQuaternion(_q); _n.makeTranslation(-j.x, -j.y, -j.z); _m.multiply(_n); _n.makeTranslation(j.x, j.y - 0.05 * j.k, j.z); _n.multiply(_m).multiply(j.m); j.o.setMatrixAt(j.i, _n); j.o.instanceMatrix.needsUpdate = true; }
  tumba(x, z, r, a = null) { for (const j of this.l) { if (j.q) continue; const dx = j.x - x, dz = j.z - z, d = hyp(dx, dz); if (d > r) continue; const g = (a ?? Math.atan2(dx, dz)) + az(1.0), e = 0.10 + 0.16 * Math.random(); j.q = 1; _d.set(Math.sin(g) * Math.cos(e), Math.sin(e), Math.cos(g) * Math.cos(e)); j.giro.setFromUnitVectors(j.d, _d); } }
  paso(dt) { for (const j of this.l) if (j.k !== j.q) { j.k = Math.abs(j.q - j.k) < 0.01 ? j.q : j.k + (j.q - j.k) * Math.min(1, dt * 7); this.pon(j); } }
}
const _m = new THREE.Matrix4(), _n = new THREE.Matrix4();

export class Laguna {
  // e: 0 tiene al hombre, 1 a por él, 2 muerto
  constructor(S, e = 0) {
    this.S = S; this.J = S.J; const { J } = this; this.t = 0; this.e = e; this.aire = AIRE; this.tL = 0; this.V = null; this.ju = new Juncos(J); this.ju.tumba(-24.5, -61.8, 2.3, -PI / 2); this.lleva = null; this.planta = 0; this.cayo = null; this.G = J.M.estacas ||= this.piezas(); J.M.raiz.add(this.G.g); this.est = ESTACAS.map(([x, z], i) => { const m = this.G.l[i], y = S.y(x, z), a = i * 2.4; m.visible = true; m.scale.set(1, 1, 1); const E = { i, m, x, y, z, st: 0, A: V().set(x + 0.10 * Math.sin(a), y + LARGO - 0.32, z + 0.10 * Math.cos(a)), B: V().set(x, y - 0.32, z) }; this.coloca(E); return E; });
    const [x, z] = [CUENCA.x, CUENCA.z + 2.9]; this.c = new Saurio(J, this, { x, z, y: LAGUNA.y - 0.4, g: PI / 2, presa: !e }); J.guardias.push(this.c); J.jefe = e ? this.c : null; J.luego(0, () => { });
  }
  piezas() { const { J } = this, g = new THREE.Group(), l = ESTACAS.map((_, i) => { const C = new Constructor({ caja() { } }), m = new THREE.Group(); C.torno('madera', 0, 0, 0, [[0, 0], [0.012, 0.02], [0.034, 0.17], [0.043, 0.30], [0.045, 0.75], [0.042, 1.14], [0.032, 1.26], [0.010, LARGO - 0.02], [0, LARGO]], { lados: 14, tinte: [0.92, 0.74, 0.52].map((q) => q * (0.9 + 0.05 * (i % 4))) }); for (const y of [0.52, 0.545, 0.57]) C.torno('soga', 0, y, 0, [[0.044, 0], [0.054, 0.012], [0.044, 0.024]], { lados: 12, tinte: [0.8, 0.7, 0.55] }); for (const [k, q] of Object.entries(C.termina())) { const n = new THREE.Mesh(q, J.M.mats[k]); n.castShadow = n.receiveShadow = true; m.add(n); } g.add(m); return m; }); g.name = 'estacas'; return { g, l }; }
  coloca(E) { _d.copy(E.A).sub(E.B).normalize(); E.m.position.copy(E.B); E.m.quaternion.copy(_q.setFromUnitVectors(_y, _d)); }
  en(E, u, o) { return o.lerpVectors(E.B, E.A, u); }

  // ------------------------------------------------------------ el hombre en la boca
  agarra(g) {
    this.V = g; const { J } = this; g.per.raiz.visible = false; g.control = (q) => { q.vx = q.vz = 0; }; this.fi = enBoca(J, this.c.cu); this.S.lleva.forEach((q, i) => { if (q !== g) q.sitio = { x: -30.4, z: -58.0 - i * 1.6, g: PI / 2, sienta: true }; });
  }
  suelta() {
    const { J, c, S } = this, g = this.V, b = c.punto(3, 0, 0.3, 2.3); this.e = 1; this.fi?.quita(); this.fi = null; c.pon('vuelve'); c.vez = 0; J.jefe = c; J.gloria(30, `${g.nombre}, libre`); J.son.toca('chapoteo', { x: b.x, y: 2, z: b.z, vol: 1, tono: 0.7 }); J.fx.gotas(b.x, LAGUNA.y, b.z, 24, 1.5); J.tropa.anima(0.12);
    g.per.raiz.visible = true; g.p.x = b.x; g.p.z = b.z; g.p.y = J.M.altura(b.x, b.z); g.ruta = null; S.sujeta(g); g.sitio = { x: -30.2, z: -62.4, g: PI / 2, sienta: true }; this.S.logra(`${g.nombre}, fuera del agua`, { cr: 1, en: [-27.6, -62.6] }); J.hud.hecho('saurio'); J.hud.dialogo([['Euríloco', '¡El bronce no le entra en el lomo!', 2.4], ['Odiseo', 'Pues por la boca. ¡Esas estacas!', 2.6]]); J.luego(1.2, () => J.hud.pista('estaca4')); S.interactua(); S.texto();
  }
  lejos_(dt) { if ((this.tL -= dt) <= 0) { this.tL = 9; this.J.hud.aviso('No sale si no te acercas a la orilla', 2.4); } }

  // ------------------------------------------------------------ la estaca en las manos
  // k = 1: plantado, con la punta por delante a la altura de la boca que viene
  llevada(A, B, k) { const { J } = this, ju = J.jug, b = ju.bob || 0, f = ju.fase * PI, s = Math.sin(ju.g), c = Math.cos(ju.g), o = J.cam.position, P = (d, h, l, r) => r.set(o.x + s * d + c * l, o.y + h + 0.012 * b * Math.sin(f), o.z + c * d - s * l), te = 0.006 * k * Math.sin(J.t * 31); P(mezcla(0.72, 1.12, k), mezcla(0.00, -0.06, k) + te, mezcla(0.40, 0.02, k), A); P(mezcla(0.52, 0.86, k), mezcla(-0.98, -1.44, k), mezcla(-0.42, -0.02, k), B); _d.copy(A).sub(B).normalize(); A.copy(B).addScaledVector(_d, LARGO); }
  manos() { const E = this.ult = this.lleva || this.tomo || this.ult; const a = this.en(E, 0.66, _a), b = this.en(E, 0.38, _b); return [[a.x, a.y, a.z], [b.x, b.y, b.z]]; }
  eje() { const E = this.lleva || this.tomo || this.ult; _d.copy(E.A).sub(E.B).normalize(); return [[_d.x, _d.y, _d.z], [_d.x, _d.y, _d.z]]; }
  coge(E) { const { J, S } = this, T0 = J.t; this.lleva = E; this.tomo = null; E.st = 1; this.carga = { f: { tipo: 'agarra', gesto: 'cerrada', ocupa: true, max: 0.66, manos: () => this.manos(), eje: () => this.eje() }, get t() { return J.t - T0; }, p: 1, fin: 0 }; S.porte = this.carga; J.hud.hecho('estaca4'); J.hud.pista('aguanta4'); S.interactua(); S.texto(); }
  tira() { const { J, S } = this, E = this.lleva, ju = J.jug; if (!E) return; if (J.uso) { J.uso = null; J.usoP = 0; J.usoHecho = true; } this.planta = 0; this.lleva = null; S.porte = null; const x = ju.p.x + Math.sin(ju.g) * 0.7, z = ju.p.z + Math.cos(ju.g) * 0.7, c = Math.cos(ju.g) * LARGO / 2, s = Math.sin(ju.g) * LARGO / 2; E.st = 0; E.x = x; E.z = z; E.y = S.y(x, z); E.A.set(x + c, S.y(x + c, z - s) + 0.05, z - s); E.B.set(x - c, S.y(x - c, z + s) + 0.05, z + s); this.coloca(E); J.son.toca('paso_madera', { vol: 0.7, tono: 0.8 }); S.interactua(); S.texto(); }
  encaja(c) { const { J, S } = this, E = this.lleva; if (J.uso) { J.uso = null; J.usoP = 0; J.usoHecho = true; } this.planta = 0; this.lleva = null; S.porte = null; E.st = 2; this.en_ = E; void c; }
  parte() { const { J, S } = this, E = this.en_; if (!E) return; this.en_ = null; E.st = 3; E.m.visible = false; const p = this.en(E, 0.5, _a); J.son.toca('crujido', { x: p.x, y: p.y, z: p.z, vol: 1, tono: 1.1, ref: 8 }); J.son.toca('hachazo', { x: p.x, y: p.y, z: p.z, vol: 0.9, tono: 0.8 }); for (let i = 0; i < 22; i++) J.fx.una(p.x, p.y, p.z, az(5), 1 + Math.random() * 3, az(5), 0.7 + Math.random() * 0.6, 0.02 + Math.random() * 0.05, 0.42, 0.30, 0.18, 0.95, 9.8); if (this.est.every((e) => e.st > 1)) { for (const e of this.est.slice(0, 3)) { const [x, z] = ESTACAS[e.i], y = S.y(x, z); Object.assign(e, { st: 0, x, y, z }); e.A.set(x + 0.08, y + LARGO - 0.32, z); e.B.set(x, y - 0.32, z); e.m.visible = true; e.m.scale.set(1, 1, 1); this.coloca(e); } J.hud.subtitulo('Euríloco', '¡Más estacas! ¡Ahí las tienes!', 2.4); } }
  gana() { const { J, S } = this; this.e = 2; this.tFin = 2.6; if (this.lleva) this.tira(); S.interactua(); S.texto(); J.cuenta.saurio = (J.cuenta.saurio || 0) + 1; }

  usables(U) {
    const { J, S } = this, ju = J.jug; if (this.e !== 1) return; const yo = this;
    if (!this.lleva && !this.en_) for (const E of this.est) if (E.st === 0) { const m = () => this.en(E, 0.62, _a), hinc = E.A.y - E.B.y > 0.8; U.push({ x: E.x, y: E.y + 1, z: E.z, r: 2.2, texto: hinc ? 'Arrancar la estaca' : 'Coger la estaca', mant: hinc ? 0.8 : 0.5, faena: { tipo: 'agarra', gesto: 'cerrada', max: 0.70, baja: (p) => (hinc ? 0.10 : 0.95) * (1 - suave(0.4, 1, p)), sitio: () => { const a = Math.atan2(ju.p.x - E.x, ju.p.z - E.z); return { x: E.x + Math.sin(a) * 0.62, z: E.z + Math.cos(a) * 0.62 }; }, mira: () => { const q = m(); return { x: q.x, y: q.y, z: q.z }; }, manos: () => yo.manos(), eje: () => yo.eje() }, ok: () => yo.e === 1 && !yo.lleva && !yo.en_ && E.st === 0, empieza: () => { yo.tomo = E; yo.a0 = E.A.clone(); yo.b0 = E.B.clone(); J.son.toca('crujido', { vol: 0.5, tono: 1.2 }); }, mientras: (p) => { yo.llevada(_a, _b, 0); const u = suave(0.35, 1, p), h = hinc ? 0.10 * suave(0, 0.35, p) : 0, w = hinc ? 0.03 * Math.sin(p * 30) * (1 - u) : 0; E.A.lerpVectors(yo.a0, _a, u); E.B.lerpVectors(yo.b0, _b, u); E.A.y += h * (1 - u); E.B.y += h * (1 - u); E.A.x += w; yo.coloca(E); }, suelta: () => { if (E.st === 0 && yo.a0) { E.A.copy(yo.a0); E.B.copy(yo.b0); yo.coloca(E); } yo.tomo = null; }, haz: () => yo.coge(E) }); }
    if (this.lleva) U.push({ get x() { return ju.p.x; }, get y() { return ju.p.y + 1; }, get z() { return ju.p.z; }, r: 9, texto: 'Aguantar la estaca', bajo: true, mant: 90, guarda: true, faena: { tipo: 'agarra', gesto: 'cerrada', ocupa: true, pie: true, max: 0.80, manos: () => yo.manos(), eje: () => yo.eje() }, ok: () => !!yo.lleva, empieza: () => { S.porte = null; yo.planta = 1; }, mientras: () => { yo.planta = 1; J.usoP = 0; }, suelta: () => { yo.planta = 0; if (yo.lleva) S.porte = yo.carga; }, haz() { } });
  }
  paso(dt) {
    const { J, S, c } = this, ju = J.jug; this.t += dt; if (c.vivo && hyp(c.vx, c.vz) > 0.5 || c.modo === 'atasco' || c.modo === 'coletazo') for (const z of [2.1, 0.7, -0.8]) { const q = c.punto(z > 1 ? 3 : z > 0 ? 1 : 5, 0, 0.3, z); this.ju.tumba(q.x, q.z, 0.95, c.g + (z < 0 ? 0.5 : 0)); } this.ju.paso(dt); if (this.fi && this.e === 0) { const q = c.punto(3, 0, 0.3, 2.3); if (this.V) { this.V.p.x = q.x; this.V.p.z = q.z; } if (!J.bloqueo) this.aire -= dt * (J.dif.vista < 1 ? 0.6 : 1); if (this.aire < 14 && !this.av) { this.av = true; J.hud.aviso(`${this.V.nombre} no aguanta más`, 2.4); } if (this.aire <= 0 && ju.vivo) { J.finDe = `${this.V.nombre} no volvió a salir del agua`; ju.tInv = 0; ju.bloquea = false; ju.hiere(999, null, 'caida'); } }
    if (this.lleva) { const E = this.lleva; this.kP = acerca(this.kP || 0, this.planta ? 1 : 0, 9, dt); this.llevada(E.A, E.B, this.kP); this.coloca(E); if (this.kLa !== true) { this.kLa = true; } if (ju.vivo && !J.uso && J.ent.pulsa('atacar')) this.tira(); }
    if (this.en_) { const E = this.en_, a = c.punto(3, 0, 0.30, 2.02), b = c.punto(4, 0, 0.27, 2.02); E.A.set(a.x, a.y, a.z); E.B.set(b.x, b.y, b.z); _d.copy(E.A).sub(E.B); const l = _d.length() || 1; _d.multiplyScalar(1 / l); E.A.addScaledVector(_d, 0.10); E.B.addScaledVector(_d, -0.10); this.coloca(E); E.m.scale.set(1, (l + 0.2) / LARGO, 1); }
    if (this.e === 2 && (this.tFin -= dt) <= 0 && !this.fin) { this.fin = true; J.jefe = null; if (this.en_) this.en_.st = 3; S.lagunaHecha(); }
  }
  medidor() { return this.e === 0 && this.t > 0.5 ? { tipo: 'barra', fig: 'mano', v: limita(this.aire / AIRE), dia: `${this.V?.nombre || ''} se ahoga`, color: this.aire < 14 ? '#e0523c' : '#7fb8d8', dy: J_(this.J) } : null; }
  texto(E) { if (this.e === 0) E(`Que suelte a ${this.V?.nombre || 'tu hombre'}`, 'Entra en el agua y golpéalo'); else if (this.e === 1) this.c.modo === 'atasco' ? E('¡Al vientre, ahora!', 'La estaca no aguantará mucho') : this.lleva ? E('Espéralo de frente', 'Aguanta la estaca cuando abra la boca') : E('Acaba con él', 'Coge una estaca de la orilla'); else E(''); }
  marcas(l) { const { c, J } = this, p = J.jug.p, m = c.punto(3, 0, 0.9, 1.6); if (this.e === 0 || (this.e === 1 && (this.lleva || this.en_))) l.push({ x: m.x, y: m.y + 0.8, z: m.z, color: '#c4553c' }); else if (this.e === 1) { this.est.filter((e) => e.st === 0).sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z)).slice(0, 2).forEach((e, i) => l.push({ x: e.x, y: e.y + 1.7, z: e.z, sec: i > 0 })); l.push({ x: m.x, y: m.y + 0.7, z: m.z, color: '#c4553c', sec: true }); } }
  quita() { const { J, S } = this; if (S.porte === this.carga) S.porte = null; this.fi?.quita(); this.fi = null; this.G.g.removeFromParent(); if (J.jefe === this.c) J.jefe = null; }
}
const J_ = (J) => (J.ent.modo === 'tactil' ? -92 : 0);
