// El perro del Hades. Tres cabezas que muerden por turno, una cadena con largo de verdad y una serpiente para quien se quede detrás.
// Persigue por el rastro: si se corre alrededor de una piedra hincada, la cadena se enrolla en ella y lo deja trabado.
// A Cerbero no se le mata: ya está en la casa de los muertos. Se le duerme (cabeza a cabeza, con la torta de miel) o se le tumba.
import * as THREE from '../../vendor/three.min.js';
import { Cerbero as Cuerpo } from '../personajes/cerbero.js';
import { Fiera, FIERAS } from './jabali.js';
import { ARGOLLA, PATIO } from '../mundo/erebo.js';
import { limita, mezcla, suave, acerca, acercaAng, difAng } from '../nucleo/mates.js';

const az = (k) => (Math.random() - 0.5) * k, hyp = Math.hypot, PI = Math.PI, TAU = PI * 2, V = () => new THREE.Vector3();
Object.assign(FIERAS, { cerbero: { nombre: 'Cerbero', vida: 390, corre: 4.5, carga: 9.2, dano: 26, tam: 2.1, testa: 0.24, duro: true } });
export const LARGO = 14.6; // metros de cadena
const POR_CABEZA = 130, RP = 0.80, ESLABON = 0.150, GIRO = 0.80, TRABA = 3.0; // vida de cada cabeza · radio al que se enrolla · paso de eslabón · cuánto se abren las cabezas de los lados · con menos cadena suelta que esto, no llega a nadie

// ------------------------------------------------------------------ la cadena: un hilo tirante en planta, que se dobla en las piedras
export class Cadena {
  constructor(J) {
    this.J = J; const M = J.M; this.a = { x: ARGOLLA[0], z: ARGOLLA[1], y: PATIO.y + 0.72 }; this.v = []; this.tiron = 0; this.tensa = 0; this.pts = new Map(); this.V = Array.from({ length: 40 }, V); for (const h of M.hitos) this.pts.set(h, Array.from({ length: 10 }, (_, k) => ({ h, x: h.x + RP * Math.cos(k / 10 * TAU), z: h.z + RP * Math.sin(k / 10 * TAU) })));
    const gt = new THREE.TorusGeometry(0.046, 0.0145, 7, 14).rotateX(PI / 2).scale(1, 1, 1.62); this.g = M.pieza(0, 0, 0, (C) => C.malla('bronce', gt, null, { tinte: [0.42, 0.40, 0.38] })); const o = this.g.children[0]; this.n = Math.ceil(LARGO / ESLABON) + 2; const m = this.m = new THREE.InstancedMesh(o.geometry, o.material, this.n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.name = 'cadena'; this.g.remove(o); this.g.add(m);
    this.aro = M.pieza(this.a.x, this.a.y, this.a.z, (C) => { C.torno('bronce', 0, -0.10, 0, [[0.17, 0], [0.16, 0.07], [0.09, 0.11], [0, 0.12]], { lados: 14, tinte: [0.55, 0.50, 0.42] }); C.malla('bronce', new THREE.TorusGeometry(0.115, 0.026, 8, 20).translate(0, 0.10, 0), null, { tinte: [0.62, 0.55, 0.42] }); });
  }
  quita() { for (const g of [this.g, this.aro]) { g.removeFromParent(); g.traverse((m) => m.geometry?.dispose()); } this.m.dispose(); }
  get fin() { return this.v.length ? this.v[this.v.length - 1] : this.a; }
  get gastada() { let l = 0, u = this.a; for (const q of this.v) { l += hyp(q.x - u.x, q.z - u.z); u = q; } return l; }
  get suelta() { return LARGO - this.gastada; }
  // Cuánto se ha doblado en la piedra en la que está ahora (radianes)
  get vuelta() { const l = this.v; if (!l.length) return 0; const h = l[l.length - 1].h; let t = 0; for (let i = l.length - 1; i >= 0 && l[i].h === h; i--) { const u = i ? l[i - 1] : this.a, s = i < l.length - 1 ? l[i + 1] : { x: this.x, z: this.z }; t += Math.abs(difAng(Math.atan2(l[i].x - u.x, l[i].z - u.z), Math.atan2(s.x - l[i].x, s.z - l[i].z))); } return t; }
  get hito() { return this.v.length ? this.v[this.v.length - 1].h : null; }
  llega(p, r = 0) { const f = this.fin; return hyp(p.x - f.x, p.z - f.z) < this.suelta + r; }
  olvida(h) { this.v = h ? this.v.filter((q) => q.h !== h) : []; }
  // El collar va de donde estaba a (x, z): se suelta de las esquinas que ya no dobla y se dobla en las que barre
  sigue(x, z) {
    let px = this.x ?? x, pz = this.z ?? z; const { v } = this; let quito = false; for (let n = 0; n < 16 && v.length; n++) { const q = v[v.length - 1], u = v.length > 1 ? v[v.length - 2] : this.a; if (((q.x - u.x) * (z - q.z) - (q.z - u.z) * (x - q.x)) * q.s >= 0) break; v.pop(); quito = true; }
    if (!quito && hyp(x - px, z - pz) > 1e-4) for (let n = 0; n < 16; n++) {
      const u = this.fin, ax = px - u.x, az0 = pz - u.z, bx = x - u.x, bz = z - u.z, S = ax * bz - az0 * bx, s = Math.sign(S); if (Math.abs(S) < 1e-7) break; let m = null, mc = 9; for (const [h, l] of this.pts) { if (h.k > 0) continue; for (const q of l) { if (q === u.q) continue; const cx = q.x - u.x, cz = q.z - u.z, c1 = (ax * cz - az0 * cx) * s, c2 = (cx * bz - cz * bx) * s, c3 = ((x - px) * (q.z - pz) - (z - pz) * (q.x - px)) * s; if (c1 < -1e-9 || c2 < 0 || c3 < 0) continue; const a = Math.atan2(c1, ax * cx + az0 * cz) - 1e-4 * hyp(cx, cz); if (a < mc) { mc = a; m = q; } } }
      if (!m) break; const cx = m.x - u.x, cz = m.z - u.z, dx = x - px, dz = z - pz, D = cx * dz - cz * dx, t = Math.abs(D) < 1e-9 ? 0 : limita((cx * (u.z - pz) - cz * (u.x - px)) / D); v.push({ x: m.x, z: m.z, s, q: m, h: m.h }); px += dx * t; pz += dz * t;
    } this.x = x; this.z = z;
  }
  // Lo que no da la cadena no lo anda el perro. Devuelve lo que hay que correrlo
  sujeta(x, z) { this.sigue(x, z); const f = this.fin, l = this.suelta, d = hyp(x - f.x, z - f.z); this.tensa = d / Math.max(0.3, l); if (d <= l) return null; const nx = (x - f.x) / d, nz = (z - f.z) / d, k = Math.max(0.35, l); this.sigue(f.x + nx * k, f.z + nz * k); return { nx, nz, m: d - k }; }
  // Eslabón a eslabón: de la argolla a las piedras y al collar; lo que sobra, amontonado al pie
  dibuja(cuello, lado) {
    const { a, v, V: P } = this, G = PATIO.y; let n = 0; const mas = (x, y, z) => { if (n < P.length) P[n++].set(x, y, z); }; mas(a.x, a.y + 0.02, a.z); { const u = v[0] || cuello, d = hyp(u.x - a.x, u.z - a.z) || 1; mas(a.x + (u.x - a.x) / d * 0.95, this.suelo(a.x + (u.x - a.x) / d * 0.95, a.z + (u.z - a.z) / d * 0.95) + 0.10, a.z + (u.z - a.z) / d * 0.95); } v.forEach((q, i) => mas(q.x, this.suelo(q.x, q.z) + 0.20 + 0.055 * i, q.z)); const f = P[n - 1], yf = f.y;
    const dx = cuello.x - f.x, dz = cuello.z - f.z, d = hyp(dx, dz) || 1, T = suave(0.55, 0.99, this.tensa), K = 7, x0 = f.x, z0 = f.z, w = lado.w * suave(0.6, 2.4, d); for (let i = 1; i <= K; i++) { const u = i / K, e = Math.pow(u, mezcla(5.5, 1, T)), pa = w * Math.sin(PI * suave(0.35, 1, u)), x = x0 + dx * u + lado.x * pa + (1 - T) * 0.22 * Math.sin(u * 9 + 1) * dz / d * Math.sin(PI * u), z = z0 + dz * u + lado.z * pa - (1 - T) * 0.22 * Math.sin(u * 9 + 1) * dx / d * Math.sin(PI * u); mas(x, i === K ? cuello.y : Math.max(mezcla(yf, cuello.y, e), this.suelo(x, z) + 0.03) * 1 - (T > 0.9 ? 0.10 * Math.sin(PI * u) : 0), z); }
    let k = 0, i = 0, r = 0; const o = _o, M = this.m; for (; i < n - 1; i++) { _d.subVectors(P[i + 1], P[i]); const l = _d.length(); if (l < 1e-4) continue; _d.divideScalar(l); while (r < l && k < this.n) { o.position.copy(P[i]).addScaledVector(_d, r); this.pone(k++, _d); r += ESLABON; } r -= l; }
    for (let j = 0; k < this.n; j++) { const g = j * 0.52, R = 0.34 + 0.05 * Math.sin(j * 1.3) + 0.0016 * j; o.position.set(a.x - 0.95 + Math.cos(g) * R * 1.2, 0, a.z + 0.95 + Math.sin(g) * R); o.position.y = this.suelo(o.position.x, o.position.z) + 0.03 + 0.05 * Math.floor(j / 12); this.pone(k++, _d.set(-Math.sin(g), 0.06 * Math.sin(j * 2.1), Math.cos(g)).normalize()); } M.instanceMatrix.needsUpdate = true; void G;
  }
  suelo(x, z) { return this.J.M.altura(x, z); }
  pone(k, d) { const o = _o; o.quaternion.setFromUnitVectors(_z, d); o.quaternion.multiply(k % 2 ? _q1 : _q0); o.updateMatrix(); this.m.setMatrixAt(k, o.matrix); }
}
const _o = new THREE.Object3D(), _d = V(), _z = new THREE.Vector3(0, 0, 1), _q0 = new THREE.Quaternion().setFromAxisAngle(_z, 0.35), _q1 = new THREE.Quaternion().setFromAxisAngle(_z, 0.35 + PI / 2), _w = V();

// ------------------------------------------------------------------ el perro
export class Cerbero extends Fiera {
  constructor(J, op) {
    super(J, { tipo: 'cerbero', ...op }); this.per.nombre = 'cerbero'; this.titulo = 'Cerbero'; this.vidaL = [0, 1, 2].map(() => POR_CABEZA); this.duermen = [false, false, false]; this.ras = []; this.tS = 0; this.tP = 3; this.nT = 0; this.cad = new Cadena(J); for (const i of op.dormidas || []) this.apaga(i, true); this.suma(); this.atado();
  }
  crea(tam) { return new Cuerpo(tam); }
  quita() { super.quita(); this.cad.quita(); }
  apaga(i, ya) { this.duermen[i] = true; this.vidaL[i] = 0; const c = this.cu.L[i]; c.sueñoQ = 1; if (ya) c.sueño = 1; this.suma(); }
  suma() { this.vida = this.vidaL[0] + this.vidaL[1] + this.vidaL[2]; }
  get despiertas() { return [0, 1, 2].filter((i) => !this.duermen[i]); }
  get n() { return this.duermen.filter((q) => q).length; }
  get trabado() { return this.modo === 'trabado'; }
  // Con la boca al alcance y sin poder morder: ahí se le da la torta
  get manso() { return this.modo === 'trabado' || this.modo === 'aturdido'; }
  detalleQ() { return this.J.cal.rango < 1 ? 9.5 : 0; }
  lejania() { const c = this.J.cam.position; this.dc = hyp(c.x - this.p.x, c.z - this.p.z); this.cu.detalle(Math.max(this.dc, this.detalleQ())); }

  // ------------------------------------------------------------ partes del cuerpo
  local(q) { const s = Math.sin(this.g), k = Math.cos(this.g), t = this.tam; return { x: this.p.x + (q.x * k + q.z * s) * t, y: this.p.y + q.y * t, z: this.p.z + (-q.x * s + q.z * k) * t }; }
  morro(i) { return this.local(this.cu.morro(i, _w)); }
  collar() { return this.punto(3, 0, 0.605, 0.40); }
  // La cabeza despierta más cercana a un punto
  mas(x, z) { let m = -1, mc = 1e9; for (const i of this.despiertas) { const q = this.morro(i), d = hyp(q.x - x, q.z - z); if (d < mc) { mc = d; m = i; } } return m; }
  cabeza() { const j = this.J.jug.p, i = this.mas(j.x, j.z); return i < 0 ? this.punto(4, 0, 0.74, 0.62) : this.morro(i); }
  ojos() { return this.p.y + 0.92 * this.tam; } escalaY() { return 0.8; }
  bultos() { const a = this.punto(1, 0, 0.60, 0.16), b = this.punto(0, 0, 0.60, -0.28); a.r = 0.25 * this.tam; b.r = 0.20 * this.tam; return [a, b, ...this.despiertas.map((i) => Object.assign(this.morro(i), { r: 0.115 * this.tam }))]; }
  hueco(nx, nz) { return (0.55 + 0.62 * Math.abs(nx * Math.sin(this.g) + nz * Math.cos(this.g))) * this.tam; }
  suena(n, vol = 0.8, tono = 1) { const q = { bufido: ['rugido', 1.05, 0.5], gruno: ['gruno', 0.62, 1], chillido: ['aullido', 0.80, 0.7] }[n] || [n, 1, 1], p = this.p; this.J.son.toca(q[0], { x: p.x, y: p.y + 1.2, z: p.z, vol: vol * q[2], tono: q[1] * tono, ref: 8, max: 110 }); }
  tintin(vol = 0.7, tono = 1) { const p = this.p; this.J.son.toca('trinquete', { x: p.x, y: p.y + 0.6, z: p.z, vol, tono: tono * (0.75 + 0.2 * Math.random()), ref: 7, max: 60 }); this.J.son.toca('choque', { x: p.x, y: p.y + 0.6, z: p.z, vol: vol * 0.22, tono: 0.5 * tono, ref: 6, max: 60 }); }
  despierta() { } turno() { return true; }

  // ------------------------------------------------------------ cada fotograma
  paso(dt) {
    this.rastro(); if (this.modo !== 'duerme' && this.estado === 'combate') this.sierpe(dt); super.paso(dt); const L = this.cu.L; for (const i of [0, 1, 2]) { const c = L[i]; if (this.duermen[i]) { c.giraQ = c.alzaQ = c.bocaQ = 0; } }
    const c = this.collar(), s = Math.sin(this.g), k = Math.cos(this.g), f = this.cad.fin, dx = f.x - this.p.x, dz = f.z - this.p.z, d = hyp(dx, dz) || 1, tras = -(dx * s + dz * k) / d, l = dx * k - dz * s; this.lC = acerca(this.lC ?? 1, l >= 0 ? 1 : -1, 4, dt); this.cad.dibuja(c, { x: k * this.lC, z: -s * this.lC, w: 0.27 * this.tam * suave(0.2, 0.9, tras) });
  }
  // Todo lo que anda pasa por aquí: la cadena manda más que las patas
  asienta(dt) { this.atado(); super.asienta(dt); }
  atado() {
    if (!this.cad) return; const s = Math.sin(this.g) * 0.36 * this.tam, k = Math.cos(this.g) * 0.36 * this.tam, r = this.cad.sujeta(this.p.x + s, this.p.z + k); this.tenso = (this.tenso || 0) * 0.9; if (!r) return; this.p.x -= r.nx * r.m; this.p.z -= r.nz * r.m; const v = this.vx * r.nx + this.vz * r.nz; if (v > 0) { this.vx -= r.nx * v; this.vz -= r.nz * v; this.tenso = Math.max(this.tenso, v); if (v > 3 && !(this.J.t - this.tTin < 0.5)) { this.tTin = this.J.t; this.tintin(1, 0.8); } }
  }
  // Por dónde ha pasado Odiseo: es lo que sigue cuando no lo tiene delante
  rastro() { const p = this.J.jug.p, l = this.ras, u = l[l.length - 1]; if (!u || hyp(u[0] - p.x, u[1] - p.z) > 0.35) l.push([p.x, p.z]); if (l.length > 70) { l.shift(); if (this.iR > 0) this.iR--; } }
  // Las cabezas miran cada una por su lado, pero todas hacia ti
  mira(b, dt, k = 1) { if (!b) return; const a = difAng(this.g, Math.atan2(b.p.x - this.p.x, b.p.z - this.p.z)); this.cu.L.forEach((c, i) => { if (this.duermen[i]) return; const o = i === 1 ? GIRO : i === 2 ? -GIRO : 0; c.giraQ = limita(a - o * 0.9, -0.95, 0.95) * k; c.alzaQ = -0.10 + 0.05 * Math.sin(this.t * 1.3 + i * 2); c.bocaQ = Math.max(0, 0.16 + 0.16 * Math.sin(this.t * 2.2 + i * 1.9)); }); void dt; }

  // Echado junto a su argolla. Lo despiertan los pasos
  m_duerme(dt) { this.cu.echQ = 1; this.cu.cabQ = 0.7; this.frena(dt); this.cu.L.forEach((c, i) => { if (!this.duermen[i]) { c.sueñoQ = i === 0 ? 0.55 : 0.85; c.giraQ = 0; } }); this.tR = (this.tR ?? 1) - dt; if (this.tR <= 0) { this.tR = 1.5 + Math.random(); this.J.son.toca('ronquido', { x: this.p.x, y: this.p.y + 0.6, z: this.p.z, vol: 0.9, tono: 0.5 + 0.14 * Math.random(), ref: 9, max: 60 }); } }
  duerme() { this.estado = 'guion'; this.atacable = true; this.modo = 'duerme'; this.cu.ech = this.cu.echQ = 1; this.cu.L.forEach((c, i) => { c.sueño = c.sueñoQ = this.duermen[i] ? 1 : i ? 0.85 : 0.55; }); this.control = (o, dt) => { o.tM += dt; o.m_duerme(dt); }; }
  alza() { if (this.modo !== 'duerme') return; this.estado = 'combate'; this.atacable = false; this.control = null; this.cu.echQ = 0; this.pon('asoma'); this.rugio = false; this.tintin(0.9); this.suena('gruno', 1, 0.9); this.op.despierta?.(this); }
  m_asoma(dt) { const b = this.bl; this.frena(dt); this.cu.echQ = 0; this.cu.cabQ = -0.1; this.cu.L.forEach((c, i) => { if (!this.duermen[i]) c.sueñoQ = this.tM > 0.25 + 0.35 * i ? 0 : c.sueñoQ; }); if (b && this.tM > 0.8) this.g = acercaAng(this.g, this.haciaBl().a, 3.5, dt); this.mira(b, dt); if (this.tM > 1.35 && !this.rugio) { this.rugio = true; this.cu.haz('ruge'); this.ruge(); } if (this.tM > 3.5) { this.cd = 1.2; this.pon('mide'); this.op.pelea?.(this); } }
  ruge() { const { J, p } = this, j = J.jug, d = hyp(j.p.x - p.x, j.p.z - p.z); this.despiertas.forEach((i, k) => J.son.toca('rugido', { x: p.x, y: p.y + 1.6, z: p.z, vol: 0.9 - 0.15 * k, tono: [0.80, 0.98, 1.16][i], ref: 13, max: 140, en: 0.09 * k })); j.tiembla(0.07 * suave(16, 2, d)); }

  m_mide(dt) {
    const { J, k, cad, cu } = this, b = this.bl; cu.echQ = 0; cu.cabQ = 0.1; if (!b || !b.vivo) { this.frena(dt); return; } const { d, a } = this.haciaBl(), des = difAng(this.g, a); this.mira(b, dt);
    if (cad.suelta < TRABA && cad.vuelta > 1.25) { this.traba(); return; }
    const m = this.n, v = k.corre + 0.35 * m, alc = cad.llega(b.p, 1.7);
    if (d < 3.35 && this.cdC <= 0 && Math.abs(des) < 0.75) { this.tarasca(); return; } if (d < 3.1 && Math.abs(des) >= 0.75) { this.frena(dt, 8); this.g = acercaAng(this.g, a, 3.4, dt); return; }
    if (this.cd <= 0 && d > 4.0 && d < 7.6 && this.visto > 0 && Math.abs(des) < 0.30) { this.pon('agazapa'); cu.haz('salta', 1); this.suena('gruno', 1, 1.2); if (b === J.jug) J.hud.pista('salta8'); return; }
    if (d < 2.2 && this.cdC > 0) { const s = -1.6; this.vx = acerca(this.vx, Math.sin(a) * s, 5, dt); this.vz = acerca(this.vz, Math.cos(a) * s, 5, dt); this.g = acercaAng(this.g, a, 3.4, dt); return; }
    // Detrás de ti: derecho si te ve y la cadena está libre; si no, por donde has pasado
    const recto = this.visto > 0 && (cad.vuelta < 0.5 || d < 3.4); if (!alc && recto) { this.tope(dt, b, d, a); return; } if (recto) { this.iR = null; if (d < 2.5) { this.frena(dt, 6); this.g = acercaAng(this.g, a, 4, dt); } else { this.miraA = false; this.anda(b.p.x, b.p.z, v, dt, 2.3, b.p.y); } return; }
    const l = this.ras; if (this.iR == null) { let q = 0, mc = 1e9; l.forEach((o, i) => { const e = hyp(o[0] - this.p.x, o[1] - this.p.z) - i * 0.02; if (e < mc) { mc = e; q = i; } }); this.iR = q; } while (this.iR < l.length - 1 && hyp(l[this.iR][0] - this.p.x, l[this.iR][1] - this.p.z) < 1.5) this.iR++; const o = l[Math.min(this.iR, l.length - 1)], ax = Math.atan2(o[0] - this.p.x, o[1] - this.p.z), f = 1 - Math.exp(-6 * dt); this.vx += (Math.sin(ax) * v - this.vx) * f; this.vz += (Math.cos(ax) * v - this.vz) * f; this.g = acercaAng(this.g, ax, 5.5, dt); if (this.iR >= l.length - 1 && d > 3) this.iR = null; if (this.tenso > 1.2) this.tope(dt, b, d, a);
  }
  // La cadena no da más: tira, ladra y no llega
  tope(dt, b, d, a) { const { cad } = this; this.miraA = false; if (cad.tensa < 0.97) this.anda(b.p.x, b.p.z, 3.2, dt, 2.3, b.p.y); else { this.frena(dt, 7); this.g = acercaAng(this.g, a, 4, dt); } this.tT = (this.tT ?? 0) - dt; if (this.tT <= 0 && cad.tensa > 0.94) { this.tT = 1.6 + Math.random(); this.cu.haz('tira', 1.4); this.tintin(1, 0.8); this.suena('ladrido', 1, 0.55); if (this.bl === this.J.jug) this.J.hud.pista('cerbero8'); } }

  // Tres dentelladas seguidas, una por cada cabeza que siga despierta. Todas se pueden parar
  tarasca() { this.pon('cornada'); const l = this.despiertas, b = this.bl, i0 = this.mas(b.p.x, b.p.z); l.sort((p, q) => (p === i0 ? -1 : q === i0 ? 1 : p - q)); this.turnos = l; this.iT = 0; this.tD = 0.16; this.mord = -1; this.cu.haz('tarasca', 1.75 / (0.35 + 0.52 * l.length)); this.suena('gruno', 1, 1.1); }
  m_cornada(dt) {
    const b = this.bl, { J } = this, R = J.dif.ritmo || 1; if (!b) { this.pon('mide'); return; } this.mira(b, dt); this.cu.cabQ = 0.25; const { d, a } = this.haciaBl(); this.g = acercaAng(this.g, a, 2.6, dt); const f = d > 2.5 ? 2.4 : 0; this.vx = acerca(this.vx, Math.sin(this.g) * f, 9, dt); this.vz = acerca(this.vz, Math.cos(this.g) * f, 9, dt);
    if (this.mord < 0) { if ((this.tD -= dt * R) <= 0) { if (this.iT >= this.turnos.length) { this.cdC = 1.5 + Math.random() * 0.7 - 0.2 * this.n; this.cd = Math.max(this.cd, 0.8); this.pon('mide'); return; } this.mord = 0; this.dio = false; this.cu.muerde(this.turnos[this.iT]); } }
    else { this.mord += dt; if (!this.dio && this.mord > 0.27) { this.dio = true; const i = this.turnos[this.iT], q = this.morro(i); J.son.toca('chillido', { x: q.x, y: q.y, z: q.z, vol: 0.32, tono: 0.42, ref: 6 }); J.son.toca('crujido', { x: q.x, y: q.y, z: q.z, vol: 0.5, tono: 1.9, ref: 5 }); if (b.vivo && d < 3.25 && Math.abs(difAng(this.g, a)) < 1.1 && Math.abs(b.p.y - this.p.y) < 1.4) { const r = b.hiere(this.k.dano * 0.5 * J.dif.dano, this.p, 'golpe', this); if (r === 'parada') { this.cu.accion = null; this.aturde(2.6); J.hud.pista('torta8'); return; } if (r === 'golpe' || r === 'bloqueo') { const h = r === 'golpe' ? 3.6 : 2; b.v.x += Math.sin(a) * h; b.v.z += Math.cos(a) * h; b.tiembla(r === 'golpe' ? 0.09 : 0.04); } } } if (this.mord > 0.46) { this.mord = -1; this.iT++; this.tD = 0.06; } }
  }
  // El salto: se agazapa, y si pillas el lado pasa de largo. En el aire no gira, y la cadena lo devuelve al suelo
  m_agazapa(dt) { this.frena(dt, 12); this.cu.cabQ = 0.5; const { a } = this.haciaBl(); this.g = acercaAng(this.g, a, 5, dt); this.mira(this.bl, dt); if (this.tM > 0.36) { this.dados.clear(); this.pon('salta'); } }
  m_salta(dt) {
    const { J, k, p } = this, b = this.bl, s = Math.sin(this.g), c = Math.cos(this.g), v = k.carga * (this.tM < 0.62 ? 1 : Math.max(0, 1 - (this.tM - 0.62) * 5)); this.vx = s * v; this.vz = c * v; this.cu.L.forEach((q, i) => { if (!this.duermen[i]) q.bocaQ = 0.9; }); this.cu.cabQ = 0;
    if (this.tenso > 4.5 && this.tM < 0.7) { this.tenso = 0; this.tintin(1, 0.6); J.son.toca('bulto', { x: p.x, y: p.y + 0.6, z: p.z, vol: 1, tono: 0.7, ref: 9 }); J.fx.polvo(p.x, p.y, p.z, 14, 1.4); this.cu.accion = null; J.gloria(10, 'La cadena lo frena'); this.aturde(2.3); return; }
    if (!this.dados.has(b) && b?.vivo && Math.abs(b.p.y - p.y) < 1.4) { const dx = b.p.x - p.x, dz = b.p.z - p.z, f = dx * s + dz * c, l = Math.abs(dx * c - dz * s); if (f > -0.4 && f < 2.1 && l < 1.05) { this.dados.add(b); const r = b.hiere(k.dano * J.dif.dano, p, 'romper', this); if (r === 'parada') { this.aturde(2.8); return; } if (r !== 'esquiva') { J.son.toca('bulto', { x: b.p.x, y: b.p.y + 1, z: b.p.z, vol: 1, tono: 0.7 }); b.tiembla(0.12); b.v.x += s * 6; b.v.z += c * 6; if (b.vivo) { b.v.y = 2.2; b.suelo = false; } } else if (b === J.jug) J.cuenta.esquivas++; } }
    if (this.tM > 0.85) { J.son.toca('pisoton', { x: p.x, y: p.y, z: p.z, vol: 0.6, tono: 1.3, ref: 8 }); J.fx.polvo(p.x, p.y, p.z, 10, 1.3); this.cd = 2.6 + Math.random() * 1.6 - 0.4 * this.n; this.cdC = Math.max(this.cdC, 0.5); this.pon('mide'); }
  }
  // Contra una de las piedras
  choca() { const { J, p } = this, x = p.x + Math.sin(this.g) * 1.6, z = p.z + Math.cos(this.g) * 1.6; J.son.toca('derrumbe', { x, y: p.y + 1, z, vol: 0.7, tono: 1.4, ref: 10 }); J.son.toca('bulto', { x, y: p.y + 1, z, vol: 1, tono: 0.6, ref: 9 }); J.fx.polvo(x, p.y + 0.8, z, 18, 1.8); J.jug.tiembla(0.06); this.cu.accion = null; this.aturde(3.0); J.gloria(10, 'Contra la piedra'); }
  mueve(dt, ch = true) { const { p } = this, x = p.x, z = p.z; super.mueve(dt, ch); if (this.modo === 'salta' && dt > 0) { const v = hyp(this.vx, this.vz), av = ((p.x - x) * this.vx + (p.z - z) * this.vz) / (v * v * dt || 1); this.fr = v > 6 && av < 0.45 && this.tenso < 2 ? (this.fr || 0) + 1 : 0; if (this.fr > 1) { this.fr = 0; this.choca(); } } }

  // ------------------------------------------------------------ trabado
  traba() { const { J } = this; this.pon('trabado'); this.cu.accion = null; this.dT = 7.5 - 0.6 * this.n; this.nT++; this.tP = 0; this.tintin(1, 0.7); this.suena('chillido', 1, 1.1); J.hud.aviso('¡Se ha trabado!', 1.6); J.hud.pista('torta8', this.nT < 3); if (this.nT === 1) J.gloria(20, 'La cadena, en la piedra'); this.op.traba?.(this); }
  m_trabado(dt) {
    const { cu } = this, b = this.bl; this.frena(dt, 9); cu.cabQ = 0.35; if (b) this.g = acercaAng(this.g, this.haciaBl().a, 1.1, dt); this.mira(b, dt, 0.9); this.cu.L.forEach((c, i) => { if (!this.duermen[i]) { c.bocaQ = 0.35 + 0.2 * Math.sin(this.t * 5 + i * 2); c.alzaQ = -0.05; } }); if (this.come) return void (this.tM -= dt); /* mientras huele la torta no se suelta */
    if ((this.tP -= dt) <= 0) { this.tP = 1.5 + Math.random() * 0.4; cu.haz('tira', 1.15); this.tintin(0.9, 1); this.suena('gruno', 0.9, 1.1); const h = this.cad.hito; if (h) this.J.fx.polvo(h.x, h.y + 0.3, h.z, 5, 0.8); } if (this.tM > this.dT) { this.suena('ladrido', 1, 0.6); this.pon('desenreda'); this.op.suelta?.(this); }
  }
  // Se acuerda de por dónde vino y deshace la vuelta
  m_desenreda(dt) {
    const { cad, p } = this, h = cad.hito, b = this.bl; this.mira(b, dt); if (!h || cad.vuelta < 0.35 || this.tM > 4.5) { if (h && cad.vuelta >= 0.35) cad.olvida(); this.cd = Math.max(this.cd, 0.8); this.cdC = 0.4; this.iR = null; this.pon('mide'); return; }
    if (b?.vivo && this.haciaBl().d < 2.9 && this.cdC <= 0 && Math.abs(difAng(this.g, this.haciaBl().a)) < 0.8) { this.tarasca(); return; } const s = cad.v[cad.v.length - 1].s, r = Math.max(1.9, hyp(p.x - h.x, p.z - h.z)), t = Math.atan2(p.z - h.z, p.x - h.x) - s * 0.75, X = h.x + Math.cos(t) * Math.min(r, 2.6), Z = h.z + Math.sin(t) * Math.min(r, 2.6), a = Math.atan2(X - p.x, Z - p.z), f = 1 - Math.exp(-6 * dt); this.vx += (Math.sin(a) * 4.2 - this.vx) * f; this.vz += (Math.cos(a) * 4.2 - this.vz) * f; this.g = acercaAng(this.g, a, 6, dt);
  }
  m_aturdido(dt) { this.frena(dt, 8); this.cu.cabQ = 0.8; this.cu.L.forEach((c, i) => { if (!this.duermen[i]) { c.giraQ = 0.4 * Math.sin(this.t * 5 + i * 2.1); c.bocaQ = 0.3; } }); if (this.come) return void (this.tM -= dt); if (this.tM > 0.7 && !this.cu.accion && this.tM < 1.2) this.cu.haz('sacude', 0.9); if (this.tM > this.dAt) { this.cd = 0.8 + Math.random(); this.cdC = 0.4; this.pon('mide'); } }
  aturde(s) { this.pon('aturdido'); this.dAt = s; this.vendido = s - 0.15; this.vx *= 0.15; this.vz *= 0.15; this.cu.haz('herido'); this.suena('gruno', 1, 0.75); }

  // ------------------------------------------------------------ dormirlo
  // La torta, en la boca de una cabeza
  come_(i) { const { J } = this, q = this.morro(i); this.come = false; this.vendido = 0; this.cu.muerde(i); J.son.toca('trago', { x: q.x, y: q.y, z: q.z, vol: 1, tono: 0.55, ref: 6 }); for (let k = 0; k < 16; k++) J.fx.una(q.x + az(0.2), q.y, q.z + az(0.2), az(1.2), 0.4 + Math.random(), az(1.2), 0.7, 0.012 + Math.random() * 0.012, 0.85, 0.62, 0.25, 0.9, 6); this.apaga(i); J.luego(0.9, () => J.son.toca('ronquido', { x: q.x, y: q.y, z: q.z, vol: 1, tono: 0.7, ref: 8 })); this.sigue_(i, true); }
  // Una cabeza menos: o se acaba, o las otras se enfadan y arrancan la piedra
  sigue_(i, dulce) { const h = this.trabado ? this.cad.hito : null; this.op.cabeza?.(this, i, dulce); if (this.n === 3) { this.pon('cae'); this.estado = 'combate'; this.vendido = 0; this.cu.accion = null; return; } this.arr = h; this.pon('furia'); this.rugio = false; this.vendido = 0; }
  m_furia(dt) {
    const b = this.bl; this.frena(dt, 8); this.cu.cabQ = -0.1; this.mira(b, dt); if (this.tM > 0.75 && !this.rugio) { this.rugio = true; this.cu.haz('ruge'); this.ruge(); } if (this.arr && this.tM > 1.5) { const h = this.arr; this.arr = null; this.cu.haz('tira', 1.6); this.tintin(1, 0.6); this.op.arranca?.(h, Math.atan2(this.p.x - h.x, this.p.z - h.z)); this.cad.olvida(h); } if (b && this.tM > 1.2) this.g = acercaAng(this.g, this.haciaBl().a, 2.4, dt);
    if (this.tM > 3.0) { if (this.cad.hito) this.pon('desenreda'); else this.pon('mide'); this.cd = 1; this.cdC = 0.8; this.iR = null; }
  }
  // Las tres dormidas (o las tres por tierra): se echa donde está
  m_cae(dt) { this.frena(dt, 8); this.cu.echQ = suave(0.4, 1.2, this.tM); this.cu.cabQ = 0.9; if (this.tM > 1.4 && !this.echado) { this.echado = true; const { J, p } = this; J.son.toca('bulto', { x: p.x, y: p.y, z: p.z, vol: 1, tono: 0.55, ref: 9 }); J.fx.polvo(p.x, p.y, p.z, 20, 1.6); this.tintin(0.8, 0.8); this.estado = 'guion'; this.atacable = false; this.control = (o, d) => { o.tM += d; o.m_ronca(d); }; this.op.vencido?.(this); } }
  m_ronca(dt) { this.frena(dt); this.cu.echQ = 1; this.cu.cabQ = 0.9; if ((this.tR = (this.tR ?? 0.6) - dt) <= 0) { this.tR = 1.1 + Math.random() * 0.7; this.J.son.toca('ronquido', { x: this.p.x, y: this.p.y + 0.5, z: this.p.z, vol: 0.9, tono: 0.5 + 0.25 * Math.random(), ref: 9, max: 60 }); } }

  // ------------------------------------------------------------ la serpiente de la cola
  sierpe(dt) {
    const { J } = this, j = J.jug, cu = this.cu, dx = j.p.x - this.p.x, dz = j.p.z - this.p.z, d = hyp(dx, dz), tras = -(dx * Math.sin(this.g) + dz * Math.cos(this.g)) / (d || 1), en = j.vivo && d < 3.4 && tras > 0.55 && Math.abs(j.p.y - this.p.y) < 1.4 && this.modo !== 'furia' && this.modo !== 'cae'; this.cS = Math.max(0, (this.cS || 0) - dt); if (en && !this.cS) { if (!this.tS) { J.son.toca('aliento', { x: this.p.x, y: this.p.y + 1.4, z: this.p.z, vol: 1, tono: 2.3, ref: 6 }); J.hud.pista('sierpe8'); } this.tS += dt; } else this.tS = Math.max(0, this.tS - dt * 2);
    cu.silba = acerca(cu.silba, this.tS > 0.05 ? Math.min(1, this.tS / 0.8) : 0, 7, dt); if (this.tS > 0.95) { this.tS = 0; this.cS = 2.6; J.son.toca('silbido', { x: j.p.x, y: j.p.y + 1, z: j.p.z, vol: 0.8, tono: 1.6 }); if (en) j.hiere(9 * J.dif.dano, this.p, 'golpe', this); }
  }

  // ------------------------------------------------------------ daño
  recibe(dano, x, z, op = {}) {
    const { J, p } = this, mio = !op.de; if (this.estado === 'muerto' || this.n === 3) return; if (this.modo === 'duerme') { this.alza(); return; } if (mio) { this.bl = J.jug; this.tBl = 4; } if (this.modo === 'asoma' || this.modo === 'furia') dano *= 0.35; else if (this.manso) dano *= 1.8; if (op.flecha) dano *= 0.32; const i = this.mas(x, z), q = i < 0 ? this.cabeza() : this.morro(i), a = Math.atan2(x - p.x, z - p.z), tras = Math.abs(difAng(this.g, a)) > 1.7; if (tras) dano *= 0.5; if (i < 0) return;
    this.vidaL[i] = Math.max(0, this.vidaL[i] - dano); this.suma(); if (mio) { J.cuenta.golpes++; J.cuenta.herido8 = 1; this.tVida = 4; if (!op.flecha) J.hud.marca(false); } this.per.u.uSangre.value = Math.min(0.8, this.per.u.uSangre.value + 0.12); const o = tras ? this.punto(0, 0, 0.6, -0.4) : q; J.fx.sangre(o.x, o.y, o.z, Math.sin(a) * 0.6, 0.4, Math.cos(a) * 0.6, op.pesado ? 16 : 10); J.son.toca(op.flecha ? 'carne' : 'pellejo', { x: o.x, y: o.y, z: o.z, vol: op.flecha ? 0.9 : 1.1 }); this.suena(dano > 24 ? 'chillido' : 'gruno', 0.8, 1.15);
    if (this.vidaL[i] <= 0) { this.apaga(i); this.cu.accion = null; J.frena(0.3); this.sigue_(i, false); return; } if (op.escudazo && this.modo === 'agazapa') { this.aturde(2.2); return; } if (op.pesado && this.modo === 'mide') { this.pon('herido'); this.cu.haz('herido'); this.cd = Math.min(this.cd, 0.9); }
  }
  rematado() { const { J } = this, i = this.mas(J.jug.p.x, J.jug.p.z); this.estado = 'combate'; this.vendido = 0; this.per.u.uSangre.value = 0.8; if (i < 0) return; J.cuenta.golpes++; J.cuenta.herido8 = 1; this.vidaL[i] = Math.max(0, this.vidaL[i] - 90); this.suma(); if (this.vidaL[i] <= 0) { this.apaga(i); this.sigue_(i, false); return; } this.pon('herido'); this.cu.haz('herido'); this.suena('chillido', 1, 0.9); }
  muere() { }
}
