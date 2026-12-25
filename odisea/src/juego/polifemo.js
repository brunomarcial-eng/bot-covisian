// Polifemo, el jefe del canto quinto. No tiene una vida que vaciar: es demasiado grande para ti.
//  · Las piernas: es lo que alcanza tu espada. Si las gastas, cae de rodillas y la cabeza queda a tu altura.
//  · El ojo: lo enseña al rugir. Una flecha ahí lo dobla y le hace soltar a quien tenga cogido.
//  · Las manos: cuando golpea el suelo se quedan un momento abajo.
//  · El oído: un caldero que suena se lo lleva a la otra punta; y ciego, es lo único que le queda.
import * as THREE from '../../vendor/three.min.js';
import { creaCiclope, TAM_CICLOPE } from '../personajes/ciclope.js';
import { REPOSO, AGARRE } from '../personajes/esqueleto.js';
import { Animador, ACCIONES } from '../personajes/animacion.js';
import { RITMO } from '../personajes/gigante.js';
import { Andante } from './andante.js';
import { limita, mezcla, suave, acerca, acercaAng, difAng } from '../nucleo/mates.js';

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), az = (k) => (Math.random() - 0.5) * k;
const PALMA = [AGARRE[0].clone().sub(REPOSO[7]), AGARRE[1].clone().sub(REPOSO[10])], OJO = new THREE.Vector3(0, 0.155, 0.115);
// Dónde se le puede tocar desde el suelo: [hueso, radio, desplazamiento hacia delante]
const APOYOS = [[13, 0.60, 0.045], [16, 0.60, 0.045], [12, 0.52, 0], [15, 0.52, 0], [7, 0.46, 0], [10, 0.46, 0], [0, 1.05, 0], [4, 0.72, 0.02]];
// Dónde se clava una flecha: [hueso, radio, alto]
const BULTOS = [[0, 0.72, 0], [1, 0.80, 0.02], [2, 0.92, 0.05], [5, 0.42, 0], [8, 0.42, 0], [6, 0.32, 0], [9, 0.32, 0], [11, 0.55, -0.10], [14, 0.55, -0.10], [12, 0.40, 0], [15, 0.40, 0], [13, 0.36, 0], [16, 0.36, 0]];
const VISTA = 1.15; // medio ángulo de lo que abarca un solo ojo

export class Polifemo extends Andante {
  // Quién es: tamaño, nombre y ficha de pelea. Los lestrigones del canto sexto son de su misma hechura, más pequeños
  ficha() { return { tam: TAM_CICLOPE, tipo: 'polifemo', nombre: 'Polifemo', k: { vida: 300, corre: 3.1, jefe: true } }; }
  hazCuerpo() { return creaCiclope({ detalle: this.J.cal.detalle, sombra: true }); }
  constructor(J, op = {}) {
    super(); this.J = J; this.op = op; const F = this.ficha(op); this.E = F.tam; this.fe = F.tam / TAM_CICLOPE; /* fe: cuánto mide al lado del cíclope */ this.tipo = this.id = F.tipo; this.bando = 't'; this.nombre = this.titulo = F.nombre; this.clave = op.clave || F.tipo; this.k = { nombre: F.nombre, alcance: 4 * this.fe, escudo: 0, paso: F.tam, testa: 0.62 * this.fe, gigante: true, ...F.k };
    const per = this.per = this.hazCuerpo(op), A = this.ani = new Animador(per); A.quieto = true; per.armas ||= []; J.M.escena.add(per.raiz);
    this.p = { x: op.x ?? 0, y: op.y ?? 0, z: op.z ?? 0 }; this.g = op.g ?? 0; this.vx = this.vz = 0; this.vida = this.k.vida; this.estado = 'guion'; this.modo = 'quieto'; this.t = this.tM = 0; this.cd = 1.5; this.cdCoge = 6; this.cdOjo = 0; this.det = 0; this.bl = null; this.tBl = 0; this.tVe = 0; this.uls = { x: this.p.x, y: this.p.y, z: this.p.z }; this.pisa = 0; this.puede = { coge: false, arroja: false, piso: true }; this.ebrio = 0; this.ciego = false; this.presa = null; this.penas = []; this.zona = op.zona || null; this.ap = []; this.tAp = -1; this.giro = 0;
    A.postura(op.pose || 'cicAnda'); this.p.y = this.sueloEn(this.p.x, this.p.z, this.p.y); this.coloca(); for (let i = 0; i < 30; i++) A.paso(0.05); per.detalle(0, J.cal);
  }
  coloca() { const r = this.per.raiz; r.position.set(this.p.x, this.p.y, this.p.z); r.rotation.y = this.g; }
  sueloEn(x, z, y) { return this.J.M.altura(x, z) ?? y; }
  // Un punto de su cuerpo, en el mundo
  punto(i, o = null, sal = {}) { const e = this.per.esq; if (o) _v.copy(o).applyQuaternion(e.q[i]).add(e.p[i]); else _v.copy(e.p[i]); const s = Math.sin(this.g), k = Math.cos(this.g); sal.x = this.p.x + this.E * (_v.x * k + _v.z * s); sal.y = this.p.y + this.E * _v.y; sal.z = this.p.z + this.E * (-_v.x * s + _v.z * k); return sal; }
  mano(s, sal) { return this.punto(s ? 10 : 7, PALMA[s], sal); }
  ojo(sal) { return this.punto(4, OJO, sal); }
  haciaOjo() { const e = this.per.esq; _w.set(0, 0, 1).applyQuaternion(e.q[4]); const s = Math.sin(this.g), k = Math.cos(this.g); return { x: _w.x * k + _w.z * s, y: _w.y, z: -_w.x * s + _w.z * k }; }
  cabeza() { return this.punto(4, _w.set(0, 0.10, 0.03)); }
  ojos() { return this.ojo().y; }
  escalaY() { return 1; }
  // Con cuánta fuerza pega y sacude, al lado del cíclope
  get fu() { return this.k.fuerza ?? 1; }
  hueco() { return 1.2 * this.fe; }
  bultos() { if (this.tBu !== this.J.t) { this.tBu = this.J.t; this.bu = BULTOS.map(([h, r, a], i) => Object.assign(this.punto(h, a ? _w.set(0, a, 0) : null, this.bu?.[i] || {}), { r: r * this.fe, h })); } return this.bu; }
  cual(p) { let m = 2, mc = 1e9; for (const b of this.bultos()) { const d = (b.x - p.x) ** 2 + (b.y - p.y) ** 2 + (b.z - p.z) ** 2; if (d < mc) { mc = d; m = b.h; } } return m; }
  // Lo que toca o casi toca el suelo: ahí se choca y ahí llega la espada
  apoyos() {
    if (this.tAp === this.J.t) return this.ap; this.tAp = this.J.t; const L = this.ap; L.length = 0; for (const [h, r0, f] of APOYOS) { const r = r0 * this.fe, o = this.punto(h, f ? _w.set(0, 0, f) : null); if (o.y - r - this.p.y > 1.55) continue; o.r = r; o.h = h; L.push(o); } return L;
  }
  blanco(p) { let m = null, mc = 1e9; for (const o of this.apoyos()) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz) || 1, q = Math.max(0, d - o.r); if (q < mc) { mc = q; m = { x: o.x + dx / d * o.r * 0.9, y: limita(o.y, this.p.y + 0.2, this.p.y + 1.5), z: o.z + dz / d * o.r * 0.9, h: o.h }; } } return m || this.p; }
  distancia(q) { let m = 1e9; for (const o of this.apoyos()) m = Math.min(m, Math.hypot(q.x - o.x, q.z - o.z) - o.r); return m; }
  quita() { this.quitado = true; this.suelta(true); for (const r of this.penas) this.guarda(r); this.J.M.escena.remove(this.per.raiz); this.per.mat.dispose(); this.per.esq.esqueleto.dispose(); }
  suena(n, vol = 1, tono = 1, o = this.cabeza()) { this.J.son.toca(n, { x: o.x, y: o.y, z: o.z, vol, tono, ref: 13, max: 150 }); }
  ruge(vol = 1, tono = 1, boca = 1.2) { this.suena('rugido', vol, tono); this.ani.grita(boca); }
  di() {} despierta() {} alerta() {} preso() {} rematado() {}
  pon(m, op = {}) { if (this.modo === 'tiene' && m !== 'tiene') this.suelta(); if (this.pena) { const r = this.pena; this.pena = null; if (m === 'golpe') this.pena = r; else this.tira(r, null, { x: r.g.position.x + az(2), z: r.g.position.z + az(2), T: 0.8, dano: 20 }); } this.modo = m; this.tM = 0; this.mo = op; this.hizo = false; if (m !== 'golpe') this.para(); return this; }
  para() { if (this.ani.enCurso) this.ani.para(); }
  // El guion lo pone a pelear, a caminar o a dormir
  pelea(op = {}) { this.estado = 'combate'; this.det = 1; Object.assign(this.puede, op); this.cd = Math.max(this.cd, 1); this.pon(this.ciego ? 'ciego' : 'caza'); }
  posa(postura, op = {}) { this.estado = 'guion'; this.det = 0; this.pon('quieto', { postura, ...op }); this.ani.postura(postura); this.ani.foco = op.foco || null; return this; }
  camina(L, vel, fin, op = {}) { this.estado = 'guion'; this.pon('camino', { L, i: 0, vel, fin, ...op }); return this; }

  paso(dt) {
    this.t += dt; this.tM += dt; this.cd -= dt; this.cdCoge -= dt; this.cdOjo -= dt; this.tBl -= dt; this.tVe -= dt; this.giro = 0; const f = this['m_' + this.modo]; if (f) f.call(this, dt); this.control?.(this, dt); this.mueve(dt); this.llevaPresa(dt); this.vuelan(dt);
  }
  haciaBl(b = this.bl) { const dx = b.p.x - this.p.x, dz = b.p.z - this.p.z; return { d: Math.hypot(dx, dz) || 1, a: Math.atan2(dx, dz) }; }
  vira(a, k, dt, max = 1.7) { const q = limita(difAng(this.g, a) * k, -max, max); this.g += q * dt; this.giro = q; }
  // Anda hacia un sitio rodeando lo que le llega a la rodilla. Devuelve lo que falta
  guia(x, z, vel, dt) {
    const p = this.p, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1; let ux = dx / d, uz = dz / d; for (const o of this.estorbos()) { const ox = o.x - p.x, oz = o.z - p.z, l = Math.hypot(ox, oz) || 1, R = o.r + 1.25 * this.fe; if (l > R + 3.4 || l > d + R) continue; const f = ox * ux + oz * uz; if (f < 0) continue; const c = ox * uz - oz * ux; if (Math.abs(c) < R) { const s = c > 0 ? -1 : 1, w = (1 - Math.abs(c) / R) * suave(R + 3.4, R, l) * 1.6; ux += uz * s * w; uz -= (dx / d) * s * w; } }
    const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n; const v = vel * suave(0, 1.4, d + 0.4) * (0.35 + 0.65 * Math.max(0, Math.cos(difAng(this.g, Math.atan2(ux, uz))))), f = 1 - Math.exp(-3.2 * dt); this.vx += (ux * v - this.vx) * f; this.vz += (uz * v - this.vz) * f; if (d > 0.5 && !this.miraA) this.vira(Math.atan2(ux, uz), 2.6, dt); return d;
  }
  estorbos() { const M = this.J.M; if (!this.zona) return []; const L = this._es ||= []; L.length = 0; L.push({ x: M.hogar.x, z: M.hogar.z, r: 1.5 }); for (const q of M.pilares) if (q.on) L.push({ x: q.x, z: q.z, r: 0.9 }); return L; }
  // No sale de la sala ni se mete en los corrales
  confina() { const p = this.p, S = this.zona; if (!S) return; const [x, z, a, b] = S, u = (p.x - x) / a, v = (p.z - z) / b, l = Math.hypot(u, v); if (l > 1) { p.x = x + u / l * a; p.z = z + v / l * b; } if (p.z < -35 && p.z > -56 && p.x < -4.6) p.x = -4.6; if (p.z < -55.5) p.z = -55.5; for (const o of this.estorbos()) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), R = o.r + 0.75; if (d < R && d > 0.01) { p.x = o.x + dx / d * R; p.z = o.z + dz / d * R; } } }
  frena(dt, k = 4) { super.frena(dt, k); }

  // ------------------------------------------------------------ sin pelear
  m_quieto(dt) { this.frena(dt); const o = this.mo; if (o.g !== undefined) this.vira(o.g, 2, dt); o.mientras?.(this, dt); }
  m_camino(dt) {
    const o = this.mo, L = o.L; if (o.postura) this.ani.postura(o.postura); const q = L[o.i]; if (o.para?.(this)) { this.frena(dt); o.mientras?.(this, dt); return; } const d = this.guia(q[0], q[1], o.vel * (q[2] || 1), dt); if (d < (o.i < L.length - 1 ? 1.6 : 0.7)) { o.i++; if (o.i >= L.length) { o.i = L.length - 1; const f = o.fin; o.fin = null; if (f) f(this); else this.frena(dt); } } o.mientras?.(this, dt);
  }
  // Qué ve cuando busca: delante, y si no te tapa nada. Devuelve 0..1
  ve(q = this.J.jug, alc = 24) { const o = this.ojo(), f = this.haciaOjo(), y = q.ojos(), dx = q.p.x - o.x, dy = y - o.y, dz = q.p.z - o.z, d = Math.hypot(dx, dy, dz); if (d > alc) return 0; const a = Math.acos(limita((dx * f.x + dz * f.z) / ((Math.hypot(dx, dz) * Math.hypot(f.x, f.z)) || 1), -1, 1)); if (a > VISTA) return 0; if (!this.J.col.libre(o.x, o.y, o.z, q.p.x, y + 0.05, q.p.z)) return 0; return (1 - d / alc) * (a > 0.7 ? 0.55 : 1); }

  // ------------------------------------------------------------ la pelea
  postural() { return this.ciego ? 'cicCiego' : this.ebrio > 0.3 ? 'cicEbrio' : 'cicCaza'; }
  elige() { const { J } = this; if (this.bl && this.bl.vivo && this.tBl > 0) return; this.tBl = 5 + Math.random() * 4; this.bl = J.jug; if (Math.random() < 0.28) { let m = null, mc = 9; for (const g of J.tropa.l) if (g.vivo && g.estado === 'combate' && !(g.tMal > 0)) { const d = Math.hypot(g.p.x - this.p.x, g.p.z - this.p.z); if (d < mc) { mc = d; m = g; } } if (m) this.bl = m; } }
  victima() { const { J } = this; let m = null, mc = 15; for (const g of J.tropa.l) { if (!g.vivo || g.estado !== 'combate' || g.tMal > 0 || g === this.ult) continue; const d = Math.hypot(g.p.x - this.p.x, g.p.z - this.p.z) + Math.abs(difAng(this.g, Math.atan2(g.p.x - this.p.x, g.p.z - this.p.z))) * 1.5; if (d < mc) { mc = d; m = g; } } return m; }
  m_caza(dt) {
    const { J } = this, A = this.ani, R = J.dif.ritmo || 1; this.elige(); let b = this.bl; A.postura(this.postural()); if (this.puede.coge && this.cdCoge <= 0 && !this.vic) { this.vic = this.victima(); if (!this.vic) this.cdCoge = 2; } if (this.vic) { if (!this.vic.vivo || this.vic.estado !== 'combate') this.vic = null; else b = this.vic; } if (!b || !b.vivo) { this.frena(dt); return; }
    const { d: d0, a } = this.haciaBl(b), d = d0 / this.fe, da = Math.abs(difAng(this.g, a)); A.foco = this.foco(b); const vel = this.k.corre * (this.ebrio > 0.3 ? 0.72 : 1) * R;
    if (this.cd <= 0) {
      if (this.vic) { if (d > 2.0 && d < 3.5 && da < 0.42) { this.golpea('cicCoge', b); return; } }
      else if (this.toca && this.puede.ruge !== false) { this.toca = false; this.golpea('cicRuge'); return; }
      else if (d < 2.9 && this.puede.piso) { this.golpea(da < 0.9 || Math.random() < 0.5 ? 'cicPiso' : 'cicBarre', b); return; }
      else if (d < 5.0 && da < 0.65) { this.golpea(Math.random() < (this.ult_ === 'cicMazo' ? 0.3 : 0.6) ? 'cicMazo' : 'cicBarre', b); return; }
      else if (this.puede.arroja && d > 8.5 && da < 0.5 && Math.random() < dt * 1.2) { this.golpea('cicArroja', b); return; }
    }
    const para = this.vic ? 2.6 : 3.4; if (d > para + 0.3) this.guia(b.p.x, b.p.z, vel, dt); else { this.frena(dt); this.vira(a, 2.4, dt); if (d < 1.7) { this.vx -= Math.sin(a) * 1.6 * dt; this.vz -= Math.cos(a) * 1.6 * dt; } }
    if (this.ebrio > 0.3) { const q = Math.sin(this.t * 1.3) * 1.1 * this.ebrio; this.vx += Math.cos(this.g) * q * dt * 3; this.vz -= Math.sin(this.g) * q * dt * 3; }
  }
  foco(b) { const f = this._f ||= { x: 0, y: 0, z: 0 }; f.x = b.p.x; f.y = b.ojos ? b.ojos() - 0.3 : b.p.y + 1.3; f.z = b.p.z; return f; }
  golpea(n, b = null) {
    const { J } = this, D = ACCIONES[n], v = (n === 'cicRuge' ? 1 : (J.dif.ritmo || 1)) * (this.ebrio > 0.3 ? 0.86 : 1); this.modo = 'golpe'; this.tM = 0; this.ac = n; this.ult_ = n; this.hizo = false; this.dados = new Set(); this.obj = b; this.ani.haz(n, v); this.ani.pies[1].sube = n === 'cicPiso' ? 0.34 : 0.05; if (n !== 'cicRuge') this.suena('bufon', 0.8, n === 'cicPiso' ? 0.9 : 1.05); this.ani.grita(0.35);
    if (n === 'cicArroja') this.pena = this.saca(); this.alGolpear?.(n, D); return this;
  }
  m_golpe(dt) {
    const { J } = this, A = this.ani, n = this.ac, D = ACCIONES[n]; if (A.enCurso !== n) { if (this.alAcabar?.(n)) return; this.cd = (n === 'cicRuge' ? 0.3 : 0.9 + Math.random() * 0.8) / (J.dif.ritmo || 1) * (this.ebrio > 0.3 ? 1.3 : 1); this.vic = null; this.pon(this.ciego ? 'ciego' : 'caza'); return; } this.frena(dt); const t = A.t, b = this.obj;
    if (b && b.p && t < D.golpe - 0.26) { this.vira(this.haciaBl(b).a, 2.6, dt, 1.4); if (!this.ciego) A.foco = this.foco(b); }
    if (n === 'cicBarre' || n === 'cicTienta') { if (t > D.golpe - 0.14 && t < D.fin) this.arrasa(n === 'cicBarre' ? 1 : 0); if (!this.hizo && t > D.golpe) { this.hizo = true; this.J.son.toca('silbido', { ...this.mano(n === 'cicBarre' ? 1 : 0), vol: 1, tono: 0.42, ref: 10 }); } return; }
    if (this.hizo || t < D.golpe) { if (n === 'cicArroja' && this.pena) this.enManos(this.pena); return; } this.hizo = true;
    if (n === 'cicPiso') { const o = this.punto(16); this.temblor(o, this.fu); this.onda(o, 3.4 * this.fe, 26 * this.fu, 6.4 * this.fe); }
    else if (n === 'cicMazo') { const a = this.mano(0), c = this.mano(1), o = { x: (a.x + c.x) / 2, y: this.p.y, z: (a.z + c.z) / 2 }; this.temblor(o, 1.35 * this.fu); this.onda(o, 2.5 * this.fe ** 0.5, 46 * this.fu, 5.2 * this.fe); this.derriba(o, 2.6); }
    else if (n === 'cicCoge') this.coge(b);
    else if (n === 'cicArroja') this.tira(this.pena, b);
    else if (n === 'cicRuge') { this.ruge(1, 1, 1.5); const d = this.distancia(J.jug.p); J.jug.tiembla(0.10 * suave(26, 4, d)); if (d < 20) J.hud.pista('ojo'); }
  }
  // La tierra se mueve
  temblor(o, f) { const { J } = this, y = this.sueloEn(o.x, o.z, this.p.y); J.son.toca('pisoton', { x: o.x, y, z: o.z, vol: Math.min(1, 0.8 * f), tono: 0.85, ref: 13, max: 150 }); for (let i = 0; i < 5; i++) J.fx.polvo(o.x + az(1.6), y, o.z + az(1.6), 7, 2.4 * f); const d = Math.hypot(J.jug.p.x - o.x, J.jug.p.z - o.z); J.jug.tiembla(0.20 * f * suave(26, 2, d)); this.alTemblar?.(o, f); }
  // Onda por el suelo: fuerte cerca, y un empujón más lejos. Se salta, se esquiva o se para con el escudo a medias
  onda(o, r, dano, r2) {
    const { J } = this; for (const q of [J.jug, ...J.tropa.l]) {
      if (!q.vivo || q.estado === 'guion' || Math.abs(q.p.y - this.p.y) > 1.6) continue; const dx = q.p.x - o.x, dz = q.p.z - o.z, d = Math.hypot(dx, dz) || 1; if (d > r2) continue; const mio = q === J.jug, s = dx / d, c = dz / d, cerca = d < r;
      if (mio) { if (!q.suelo && !cerca) { this.salto(); continue; } if (!cerca && (q.tInv > 0 || q.bloquea)) continue; const re = q.hiere((cerca ? dano * (1 - 0.35 * d / r) : 7) * J.dif.dano, { x: o.x, z: o.z }, cerca ? 'romper' : 'golpe'); if (re === 'esquiva') { J.cuenta.esquivas++; continue; } const f = cerca ? 7.5 : 4; q.v.x += s * f; q.v.z += c * f; if (cerca && q.vivo) { q.v.y = 3; q.suelo = false; } }
      else { q.vx += s * (cerca ? 9 : 5); q.vz += c * (cerca ? 9 : 5); if (cerca) { q.hiere(this.dTropa(q, dano), { x: o.x, z: o.z }, 'golpe', this); if (q.vivo) q.ani.haz('aturdido', 1.1); } else if (!q.ani.enCurso) q.ani.haz('herido'); }
    }
  }
  salto() { const { J } = this; if (this.tSal && J.t - this.tSal < 1) return; this.tSal = J.t; J.gloria(5, 'Bien saltado'); }
  // Sus hombres aguantan más de lo que parece: la muerte se la reserva para el que no se rescata
  dTropa(q, d) { return Math.max(0, Math.min(d * 0.32, (q.vida - 12) / 2)); }
  // La mano pasa barriendo
  arrasa(s) {
    const { J } = this, m = this.mano(s), va = this._ma?.s === s && J.t - this._ma.t < 0.2 ? { x: m.x - this._ma.x, z: m.z - this._ma.z } : { x: 0, z: 0 }; this._ma = { s, t: J.t, x: m.x, z: m.z }; const l = Math.hypot(va.x, va.z) || 1; if (m.y - this.p.y < 1.4 && Math.random() < 0.6) J.fx.polvo(m.x, this.p.y, m.z, 3, 1.6);
    for (const q of [J.jug, ...J.tropa.l]) {
      if (!q.vivo || q.estado === 'guion' || this.dados.has(q)) continue; const alto = q === J.jug ? q.alto : 1.75; if (m.y - 0.75 > q.p.y + alto) continue; const d = Math.hypot(q.p.x - m.x, q.p.z - m.z); if (d > (this.ciego ? 1.75 : 1.35 * this.fe ** 0.4)) continue; this.dados.add(q); const s0 = va.x / l, c0 = va.z / l;
      if (q === J.jug) { const r = q.hiere((this.ciego ? 62 : 34 * this.fu) * J.dif.dano, { x: q.p.x - s0 * 2, z: q.p.z - c0 * 2 }, 'romper'); if (r === 'esquiva') { J.cuenta.esquivas++; continue; } J.son.toca('cuerpo', { vol: 1, tono: 0.8 }); q.v.x += s0 * 9; q.v.z += c0 * 9; if (q.vivo) { q.v.y = 3.4; q.suelo = false; } }
      else { q.vx += s0 * 11; q.vz += c0 * 11; q.hiere(this.dTropa(q, 34), { x: q.p.x - s0, z: q.p.z - c0 }, 'golpe', this); if (q.vivo) q.ani.haz('aturdido', 1.1); }
    }
    this.derriba(m, 1.0);
  }
  // Rompe lo que pilla: pilares, corrales y estantes
  derriba(o, r) { const { J } = this, { M } = J; let n = 0; for (const q of M.rompibles || []) if (q.on && Math.hypot(q.x - o.x, q.z - o.z) < r + (q.r || 1)) { M.rompe(q); n++; const pi = q.tipo === 'pilar' || q.tipo === undefined; J.son.toca(pi ? 'derrumbe' : 'crujido', { x: q.x, y: q.y + 1.5, z: q.z, vol: 1, tono: pi ? 1 : 0.8, ref: 12, max: 120 }); for (let i = 0; i < 6; i++) J.fx.polvo(q.x + az(2), q.y + Math.random() * 2.5, q.z + az(2), 7, 1.8); J.cuenta.destrozos = (J.cuenta.destrozos || 0) + 1; J.nav.repasa?.(q.x - 3, q.x + 3, q.z - 3, q.z + 3, 0); this.alRomper?.(q); } return n; }

  // ------------------------------------------------------------ agarrar
  coge(b) {
    const { J } = this, m = this.mano(0); let q = null; const cerca = (g, r) => g && g.vivo && g.estado !== 'guion' && Math.hypot(g.p.x - m.x, g.p.z - m.z) < r; if (J.jug.vivo && J.jug.modo === 'pie' && this.puede.cogeme !== false && cerca(J.jug, 1.25) && !(J.jug.tInv > 0)) q = J.jug; if (!q && cerca(b, 2.1)) q = b; if (!q) for (const g of J.tropa.l) if (cerca(g, 1.7)) { q = g; break; }
    this.temblor(m, 0.4); if (!q) { this.vic = null; this.cdCoge = 3.5; return; } this.presa = q; this.vic = null; this.tPresa = 0; this.dPresa = 0;
    if (q === J.jug) { q.cogido(this); this.tope = 5.5; } else { q.estado = 'guion'; q.control = null; q.ani.para?.(); q.ani.postura('cicPresa'); q.vx = q.vz = 0; q.bl = null; this.tope = this.op.aguanta || 13; J.hud.pista('presa'); }
    J.son.toca('grunido', { ...this.mano(0), vol: 1, tono: 1.3, ref: 8 }); this.alCoger?.(q);
  }
  m_tiene(dt) {
    const { J } = this, A = this.ani, q = this.presa; if (!q) { this.pon('caza'); return; } A.postura('cicTiene'); const e = this.punto(4); A.foco = this.ff ||= {}; Object.assign(A.foco, this.mano(0)); void e; this.tPresa += dt; const { a, d } = this.haciaBl(J.jug);
    if (q !== J.jug) { if (d < 7) { const S = this.zona, x = S ? limita(this.p.x - Math.sin(a) * 5, S[0] - S[2], S[0] + S[2]) : this.p.x - Math.sin(a) * 5, z = this.p.z - Math.cos(a) * 5; this.miraA = true; this.guia(x, z, 0.95, dt); this.miraA = false; } else this.frena(dt); this.vira(a, 0.8, dt, 0.5); } else this.frena(dt);
    if (this.tPresa > this.tope * (J.dif.ritmo > 1 ? 0.85 : 1)) { if (q === J.jug) { this.presa = null; q.libre(this, 'tira'); this.pon('caza'); this.cd = 1.4; } else { this.modo = 'golpe'; this.ac = 'cicArroja'; this.tM = 0; this.hizo = false; this.obj = { p: { x: this.p.x + Math.sin(this.g) * 12, y: this.p.y, z: this.p.z + Math.cos(this.g) * 12 }, ojos: () => this.p.y + 1 }; this.pena = null; this.ani.haz('cicArroja', 1.1); this.lanzaPresa = true; } }
  }
  // La presa va en el puño; y si la lanza, vuela
  llevaPresa(dt) {
    const { J } = this, q = this.presa; if (!q) { this.vuelo?.(dt); return; } if (this.modo === 'golpe' && this.ac === 'cicCoge' && this.ani.enCurso === 'cicCoge') { if (this.ani.t > 1.35) { this.para(); this.pon2('tiene'); } } else if (this.modo === 'golpe' && this.lanzaPresa && this.hizo) { this.lanzaPresa = false; this.arrojaPresa(q); return; }
    const m = this.mano(0); if (q === J.jug) return; q.p.x = m.x; q.p.z = m.z; q.p.y = m.y - 1.08; q.g = this.g + Math.PI + Math.sin(this.t * 3) * 0.25; q.vx = q.vz = 0; q.vy = 0; q.enVilo = true; q.coloca(); if (Math.random() < dt * 5) q.ani.impulso(az(1.6), az(1.6), 0.5); if ((this.tGri = (this.tGri || 0) - dt) < 0) { this.tGri = 1.6 + Math.random(); J.son.toca('grunido', { x: m.x, y: m.y, z: m.z, vol: 0.8, tono: 1.25 + Math.random() * 0.2, ref: 7 }); q.ani.grita(0.5); }
  }
  pon2(m) { this.modo = m; this.tM = 0; this.hizo = false; }
  arrojaPresa(q) {
    const { J } = this, s = Math.sin(this.g), c = Math.cos(this.g); this.presa = null; let vx = s * 11, vz = c * 11, vy = 2.5, t = 0; this.vuelo = (dt) => { t += dt; vy -= 13 * dt; q.p.x += vx * dt; q.p.z += vz * dt; q.p.y += vy * dt; const x = q.p.x, z = q.p.z; J.col.empuja(q.p, 0.35, 1.2, 0.2); if (Math.hypot(q.p.x - x, q.p.z - z) > 0.02) { vx *= 0.1; vz *= 0.1; } const h = q.sueloEn(q.p.x, q.p.z, q.p.y); q.coloca(); if (q.p.y <= h || t > 2.5) { q.p.y = h; q.enVilo = false; this.vuelo = null; q.estado = 'combate'; q.vida = Math.min(q.vida, 1); J.son.toca('cuerpo', { x: q.p.x, y: h, z: q.p.z, vol: 1, tono: 0.8, ref: 8 }); J.fx.polvo(q.p.x, h, q.p.z, 10, 1.4); if (q.fijo) { q.vida = 30; q.tMal = 10; q.ani.postura(q.k.alerta); q.ani.haz('aturdido', 0.7); } else { q.muere({ dx: s, dz: c, f: 1 }, { deTroyano: true }); J.tropa.cae(q); } this.alPerder?.(q); } }; this.ult = q; this.cdCoge = this.op.cdCoge || 9;
  }
  // Abre la mano
  suelta(mudo = false) {
    const { J } = this, q = this.presa; this.presa = null; if (!q) return; this.ult = q; this.cdCoge = this.op.cdCoge || 9; if (q === J.jug) { q.libre(this, 'suelta'); return; } q.enVilo = false; q.vy = 0; if (q.quitado) return; q.estado = 'combate'; q.ani.postura(q.k.alerta); if (mudo) return; q.tMal = 2.2; q.ani.haz('aturdido', 1); J.tropa.anima(0.18); this.alSoltar?.(q);
  }

  // ------------------------------------------------------------ peñas
  saca() { const M = this.J.M; let r = (M.penas || []).find((q) => !q.usa); if (!r) return null; r.usa = true; r.g.visible = true; r.e = 0; r.t = 0; r.g.scale.setScalar(this.op.pena || 1); { const den = M.interior?.(this.p) > 0.3; r.mat.color.setHex(den ? 0x9a7c5e : 0xcfc4b2); r.mat.emissiveIntensity = den ? 1 : 0; } this.penas.push(r); return r; }
  guarda(r) { r.usa = false; r.g.visible = false; r.som.visible = false; const i = this.penas.indexOf(r); if (i >= 0) this.penas.splice(i, 1); }
  enManos(r) { const a = this.mano(0), c = this.mano(1); r.g.position.set((a.x + c.x) / 2, (a.y + c.y) / 2 + 0.25, (a.z + c.z) / 2); r.g.rotation.set(this.t, this.t * 0.7, 0); }
  tira(r, b, op = {}) {
    if (!r) return; const { J } = this, o = r.g.position, q = op.x !== undefined ? op : b?.p ? { x: b.p.x + (b.v?.x || 0) * 0.55, y: b.p.y, z: b.p.z + (b.v?.z || 0) * 0.55 } : { x: this.p.x, y: this.p.y, z: this.p.z }, y = op.y ?? b?.yo ?? this.sueloEn(q.x, q.z, this.p.y), d = Math.hypot(q.x - o.x, q.z - o.z), T = op.T || limita(d / 17, 0.75, 2.6); r.e = 1; r.t = 0; r.T = T; r.a = { x: o.x, y: o.y, z: o.z }; r.b = { x: q.x, y: y + 0.3, z: q.z }; r.dano = op.dano ?? 42 * this.fu; r.fin = op.fin || b?.fin; r.som.visible = true; r.som.position.set(q.x, y + 0.07, q.z); r.gr = 9.8 * T * T / 2; this.pena = null; J.son.toca('silbido', { x: o.x, y: o.y, z: o.z, vol: 1, tono: 0.35, ref: 14, max: 160 }); if (this.modo === 'golpe') this.ruge(0.6, 1.2, 0.5);
  }
  vuelan(dt) {
    const { J } = this; for (const r of [...this.penas]) { if (r.e !== 1) continue; r.t += dt; const u = Math.min(1, r.t / r.T), a = r.a, b = r.b, g = r.g.position; g.set(mezcla(a.x, b.x, u), mezcla(a.y, b.y, u) + r.gr * u * (1 - u) * 1.0, mezcla(a.z, b.z, u)); r.g.rotation.x += dt * 4; r.g.rotation.z += dt * 2.3; r.som.material.opacity = 0.25 + 0.55 * u; r.som.scale.setScalar(mezcla(1.6, 1, u)); if (u >= 1) { this.temblor(b, 1); this.onda(b, 2.3, r.dano, 4.2); this.derriba(b, 1.6); for (let i = 0; i < 8; i++) J.fx.chispas(b.x + az(1), b.y, b.z + az(1), az(1), 0.9, az(1), 3); r.fin?.(b); this.guarda(r); } }
  }

  // ------------------------------------------------------------ caer, dolerse, distraerse
  m_rodilla(dt) {
    const { J } = this, A = this.ani; this.frena(dt, 6); A.postura('cicRodilla'); A.foco = null; if (!this.hizo && this.tM > 0.35) { this.hizo = true; const o = this.punto(12); this.temblor(o, 1.2); this.derriba(this.cabeza(), 1.6); J.hud.pista('rodilla'); } if (this.tM > (this.mo.dura || 6.5) / (J.dif.ritmo || 1)) { this.vida = this.k.vida; this.alLevantarse?.(); this.toca = true; this.cd = 0.2; this.pon('caza'); }
  }
  hinca(dura) { if (this.modo === 'rodilla') return; const p = this.presa; this.pon('rodilla', { dura }); this.vida = 0; this.suena('rugido', 0.9, 1.25); this.ani.grita(0.9); this.J.frena(0.2); this.gCab = 0; void p; this.alHincar?.(); }
  m_ojo(dt) { this.frena(dt, 3); const b = this.J.jug; if (this.tM < 1.2) { const { a } = this.haciaBl(b); this.vx -= Math.sin(a) * 2.2 * dt; this.vz -= Math.cos(a) * 2.2 * dt; } if (this.ani.enCurso !== 'cicOjo') { this.cd = 0.5; this.pon(this.ciego ? 'ciego' : 'caza'); } }
  deslumbra() { this.suelta(); this.pon('ojo'); this.ani.haz('cicOjo', 0.8); this.suena('rugido', 1, 1.35); this.ani.grita(0.9); this.cdOjo = 9; this.J.cuenta.ojos = (this.J.cuenta.ojos || 0) + 1; this.alOjo?.(); }
  // Un ruido que le puede más que tú
  llama(x, z, s = 7) { if (this.estado !== 'combate' || this.modo === 'rodilla' || this.modo === 'tiene' || (this.modo === 'golpe' && this.presa)) return false; this.vic = null; this.pon('distraido', { x, z, s }); this.suena('bufon', 1, 0.8); return true; }
  m_distraido(dt) {
    const o = this.mo, A = this.ani; A.postura(this.ciego ? 'cicCiego' : 'cicAnda'); A.foco = this.ciego ? null : { x: o.x, y: this.p.y + 1.4, z: o.z }; const d = Math.hypot(o.x - this.p.x, o.z - this.p.z); if (d > 3.0 && this.tM < o.s) { if (this.tM > 0.5) this.guia(o.x, o.z, this.k.corre * 0.9, dt); else { this.frena(dt); this.vira(Math.atan2(o.x - this.p.x, o.z - this.p.z), 3, dt); } return; }
    this.frena(dt); this.golpea(this.ciego ? 'cicTienta' : 'cicMazo', { p: { x: o.x, y: this.p.y, z: o.z }, ojos: () => this.p.y + 1 }); o.llega?.();
  }

  // ------------------------------------------------------------ ciego: solo oye
  m_ciego(dt) {
    const { J } = this, A = this.ani, R = J.dif.ritmo || 1, c = this.cic ||= { e: 'gime', t: 0, d: 5 }, pasa = (e, d) => { c.e = e; c.t = 0; c.d = d; c.n = 0; }; c.t += dt; A.foco = null; const o = this.oido;
    // Ha oído algo: se echa encima
    if (o && c.e !== 'ataca') { pasa('ataca', 4.5); this.lug = { x: o.x, z: o.z }; this.suena('rugido', 1, 1.22); A.grita(0.9); this.alLanzarse?.(o); }
    if (c.e === 'ataca') {
      const q = this.oido || this.lug; this.lug = q; A.postura('cicCiego'); const d = Math.hypot(q.x - this.p.x, q.z - this.p.z), a = Math.atan2(q.x - this.p.x, q.z - this.p.z); if (d < 3.1 && Math.abs(difAng(this.g, a)) < 0.5) { this.oido = null; pasa('palpa', 3.4); this.golpea('cicTienta', { p: { x: q.x, y: this.p.y, z: q.z }, ojos: () => this.p.y + 1 }); return; }
      if (d > 2.5) this.guia(q.x, q.z, 4.5 * R, dt); else this.frena(dt); this.vira(a, 3.2, dt, 2.4); if (c.t > c.d) { this.oido = null; pasa('palpa', 1.6); } return;
    }
    // Ha dado el manotazo: tantea alrededor antes de rendirse
    if (c.e === 'palpa') { A.postura('cicCiego'); this.frena(dt); if (c.t > 0.7 && !c.n && this.lug) { c.n = 1; const a = Math.random() * 6.28; this.golpea('cicTienta', { p: { x: this.lug.x + Math.sin(a) * 1.7, y: this.p.y, z: this.lug.z + Math.cos(a) * 1.7 }, ojos: () => this.p.y + 1 }); return; } if (c.t > c.d) pasa('gime', 4.2 + Math.random() * 1.5); return; }
    // Gime y anda: su propio ruido le tapa el tuyo
    if (c.e === 'gime') {
      A.postura('cicCiego'); if ((c.s = (c.s ?? 0.3) - dt) <= 0) { c.s = 1.7 + Math.random() * 0.5; this.suena('grunido', 0.9, 0.40 + Math.random() * 0.06); A.grita(0.45); }
      if (!this.meta || this.tMeta < J.t || Math.hypot(this.meta[0] - this.p.x, this.meta[1] - this.p.z) < 1.6) { const S = this.zona || [0, -46, 9, 9], q = Math.random() * 6.28, cer = Math.random() < 0.45, j = J.jug.p; this.meta = cer ? [j.x + Math.sin(q) * 5.5, j.z + Math.cos(q) * 5.5] : [S[0] + Math.sin(q) * S[2] * 0.6, S[1] + Math.cos(q) * S[3] * 0.6]; this.tMeta = J.t + 6; }
      this.guia(this.meta[0], this.meta[1], 1.25, dt); if (c.t > c.d) { pasa('avisa', 0.85); this.suena('bufon', 1, 0.72); } return;
    }
    // Y de pronto calla, ladea la cabeza y escucha
    this.frena(dt); A.postura('cicEscucha'); this.vira(this.g + 0.5 * Math.sin(this.t * 0.9), 1, dt, 0.35); if (c.t > c.d) { if (c.e === 'avisa') pasa('escucha', 3.1); else pasa('gime', (4.6 + Math.random() * 2) / R); }
  }
  // Cuánto oye según lo que esté haciendo
  get oidoF() { return { escucha: 2.3, avisa: 1.1, gime: 0.78, palpa: 1.3, ataca: 2.1 }[this.cic?.e] || 1; }
  oye(x, y, z, r, tipo) {
    const d = Math.hypot(x - this.p.x, z - this.p.z); if (this.alOir?.(x, y, z, r, tipo, d)) return; if (!this.ciego || this.estado !== 'combate' || d > r * this.oidoF) return; if (this.oido && this.oido.r > r && this.J.t - this.oido.t < (this.cic?.e === 'ataca' ? 0.25 : 1.5)) return; this.oido = { x: x + az(d * 0.12), z: z + az(d * 0.12), r, t: this.J.t };
  }

  // ------------------------------------------------------------ daño
  hiere() { return 'bloqueo'; }
  recibe(dano, x, z, op = {}) {
    const { J } = this, mio = !op.de; if (this.estado !== 'combate') { this.alProvocar?.(op); return; } const q = { x, z }, rod = this.modo === 'rodilla';
    if (op.flecha) { if (op.cab) { const o = this.cabeza(), f = this.haciaOjo(), a = Math.abs(difAng(Math.atan2(f.x, f.z), Math.atan2(x - o.x, z - o.z))); if (a < 1.0 && !this.ciego) { if (rod) { this.enCabeza(dano * 0.8, mio); return; } if (mio && this.cdOjo <= 0) { this.deslumbra(); J.gloria(20, 'En el ojo'); return; } if (mio && this.presa && this.presa !== J.jug) { this.dPresa += 45; this.duele(); if (this.dPresa >= 90) this.suelta(); return; } } } if (mio) { this.nFl = (this.nFl || 0) + 1; if (this.nFl === 3) J.hud.pista('piel'); } this.gasta(dano * 0.12, mio); return; }
    const o = this.blanco(q), cab = o.h === 4; J.son.toca(op.flecha ? 'carne' : 'pellejo', { x: o.x, y: o.y, z: o.z, vol: 0.9, tono: 0.8 }); const l = Math.hypot(x - o.x, z - o.z) || 1; J.fx.sangre(o.x, o.y + 0.2, o.z, (x - o.x) / l * 0.6, 0.5, (z - o.z) / l * 0.6, op.pesado ? 16 : 9); if (mio) { J.cuenta.golpes++; J.hud.marca(cab); } if (op.escudazo || op.arcazo) dano *= 0.3; if (!mio) dano *= 0.35;
    if (rod) { this.enCabeza(dano * (cab ? 1 : 0.55), mio); return; } if (o.h === 7 || o.h === 10) dano *= 1.6; this.gasta(dano, mio);
  }
  enCabeza(d, mio) { this.gCab += d; this.per.u.uSangre.value = Math.min(0.5, this.per.u.uSangre.value + 0.03); if (mio) this.J.hud.marca(true); if (Math.random() < 0.4) this.suena('grunido', 1, 0.42); this.alHerir?.('cabeza', d); }
  gasta(d, mio) {
    if (this.presa && this.presa !== this.J.jug && mio) { this.dPresa += d; if (this.dPresa >= (this.op.dSuelta || 78)) { this.suelta(); this.duele(true); } } this.vida = Math.max(0, this.vida - d); this.alHerir?.('pierna', d); if (this.vida <= 0 && this.puede.hinca !== false && this.modo !== 'ojo') { this.hinca(); return; } if (d > 20 && (this.tDu || 0) < this.J.t) this.duele();
  }
  duele(si) { this.tDu = this.J.t + 2.5; this.suena('grunido', 1, 0.40); this.ani.grita(0.3); const A = this.ani; if (si || (this.modo === 'caza' && Math.random() < 0.6)) { if (this.modo !== 'caza') this.pon('caza'); A.haz('cicDuele', 0.8); this.cd = Math.max(this.cd, 0.9); } else A.impulso(az(1), -0.6, 0.35); }

  // ------------------------------------------------------------ moverse y dibujarse
  mueve(dt) {
    const { J, p } = this, A = this.ani, v = Math.hypot(this.vx, this.vz); if (v > 0.01) { p.x += this.vx * dt; p.z += this.vz * dt; if (this.estado === 'combate' || this.modo === 'camino') this.confina(); } p.y = acerca(p.y, (this.mo?.alto || 0) + this.sueloEn(p.x, p.z, p.y), 7, dt); this.coloca();
    if (J.batalla) for (const g of J.tropa.l) if (g.vivo && g.estado !== 'guion') for (const o of this.apoyos()) { const dx = g.p.x - o.x, dz = g.p.z - o.z, d = Math.hypot(dx, dz), R = o.r + 0.42; if (d < R && d > 0.01) { g.vx += dx / d * (R - d) * 60 * dt; g.vz += dz / d * (R - d) * 60 * dt; } }
    const s = Math.sin(this.g), k = Math.cos(this.g), q = this.E * RITMO; A.paso(dt * RITMO, (this.vx * k - this.vz * s) / q, (this.vx * s + this.vz * k) / q, 0.2); const cam = J.cam.position; this.dc = Math.hypot(cam.x - p.x, cam.z - p.z); this.per.detalle(this.dc / (this.E * 0.571), J.cal); this.luces(dt);
    const f = Math.floor(A.fase * 2); if (f !== this.pisa) { this.pisa = f; if (v > 0.35) this.zancada(f & 1); }
  }
  // Dentro de la cueva lo alumbra el hogar desde abajo, y las paredes devuelven un poco de esa luz por el lado de quien mira
  luces(dt) {
    const { J, p } = this, u = this.per.u, C = u.uLuzC.value, P = u.uLuzP.value, k = J.M.interior?.(p) || 0, H = J.M.hogar.luz, w = 1 - Math.exp(-5 * dt), hx = J.M.hogar.x - p.x, hz = J.M.hogar.z - p.z, d2 = hx * hx + hz * hz, f = H?.on === false ? 0.1 : 1, a = k * f * 1.9 / (1 + d2 / 46), b = k * (0.16 + 0.34 * f / (1 + d2 / 120)); const cam = J.cam.position, dx = cam.x - p.x, dz = cam.z - p.z, d = Math.hypot(dx, dz) || 1;
    P[0].set(J.M.hogar.x, p.y + 0.9, J.M.hogar.z); P[1].set(cam.x - dz / d * 3, cam.y + 1.8, cam.z + dx / d * 3); C[0].x += (1.0 * a - C[0].x) * w; C[0].y += (0.50 * a - C[0].y) * w; C[0].z += (0.18 * a - C[0].z) * w; C[1].x += (0.80 * b - C[1].x) * w; C[1].y += (0.62 * b - C[1].y) * w; C[1].z += (0.46 * b - C[1].z) * w;
  }
  zancada(s) { const { J } = this, o = this.punto(s ? 16 : 13), d = Math.hypot(J.jug.p.x - o.x, J.jug.p.z - o.z); if (this.callado) return; J.son.toca('pisoton', { x: o.x, y: this.p.y, z: o.z, vol: 0.75 * this.fe, tono: 1.15 / this.fe ** 0.3, ref: 12 * this.fe, max: 150 * this.fe }); J.fx.polvo(o.x, this.p.y, o.z, 6, 1.5 * this.fe); J.jug.tiembla(0.085 * this.fe ** 2 * suave(34 * this.fe, 3, d)); this.alPisar?.(o, d); }
}
void acercaAng;
