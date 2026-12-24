// La huida por mar, jugada: Odiseo a popa, sus hombres a los remos y un ciego en la playa que arranca peñascos.
//  1. Bogar al compás del tambor, en silencio.
//  2. La primera burla: el peñasco cae por delante y la ola devuelve la nave a la playa.
//  3. La pértiga: apartarla a pulso mientras él entra en el agua.
//  4. Bogar y llevar el timón entre las piedras que caen, hasta donde ya no llega su brazo.
import * as THREE from '../../vendor/three.min.js';
import { Figurante } from './figurante.js';
import { navega } from './cine3.js';
import { limita, mezcla, suave, acerca, difAng } from '../nucleo/mates.js';
import { NIVEL } from '../mundo/isla.js';
import { L2 } from '../mundo/nave.js';

const PI = Math.PI, hyp = Math.hypot, az = (k) => (Math.random() - 0.5) * k, _v = new THREE.Vector3(), _w = new THREE.Vector3(), _m = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0);
const BANCOS = [[-0.55, -3.4], [0.5, -2.1], [-0.5, 0.6], [0.55, 1.9], [-0.5, 3.1], [0.5, -0.4]], PIE = [0.40, 1.12, -L2 * 0.76], COMPAS = 1.45, LEJOS = 134;

export class Bogada {
  constructor(S, m = 0) {
    const { J } = S, n = this.n = S.mia; document.body.classList.add('bogando'); /* a los remos no hacen falta las armas en pantalla */ this.S = S; this.J = J; this.t = 0; this.x = n.x; this.z = 63; this.v = 0; this.vx = 0; this.lad = 0; this.cab = 0; this.casco = 3; this.b = 0; this.bien = 0; this.tB = 0; this.fl = 0; this.rocas = []; this.tir = 0; this.S.porte = null;
    for (const g of [...J.guardias]) if (g !== S.pol) { const i = J.guardias.indexOf(g); J.guardias.splice(i, 1); g.quita(); } J.tropa.vacia(); J.ordenes.limpia(); for (const r of S.res) r.quita(); S.res = [];
    this.rem = BANCOS.slice(0, J.cal.rango < 1 ? 4 : 6).map(([x, z], i) => { const f = new Figurante(J, i % 3 === 1 ? 'griegoB' : 'griego', { x, y: 0.30, z, g: PI, pose: 'remaA', padre: n.b.g }); f.ani.miradaV = -0.2; S.gente.push(f); return f; });
    const madera = new THREE.MeshStandardMaterial({ color: 0x7a5c3c, roughness: 0.85 }), palo = (a, b) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, 1, 10), madera); o.castShadow = true; o.frustumCulled = false; n.b.g.add(o); return o; }; this.cana = palo(0.026, 0.036); this.perti = palo(0.030, 0.026); this.perti.visible = false; this.mat = madera;
    let q = S.pol; if (!q) q = S.ciclope({ x: 2.4, y: S.y(2.4, 46), z: 46, g: 0, pose: 'cicCiego' }); this.q = q; q.ciego = true; q.estado = 'guion'; q.alOir = () => true; q.alProvocar = null; q.p.x = limita(q.p.x, -3, 6); q.p.z = Math.max(q.p.z, 44); if (q.p.z > 48) q.p.z = 48; q.op.pena = 1.9; q.pon('quieto', { g: 0 }); q.ani.postura('cicCiego'); q.alAcabar = () => { q.pon('quieto', { g: Math.atan2(this.x - q.p.x, this.z - q.p.z) }); q.ani.postura('cicCiego'); return true; }; q.tira = (r, b) => this.suelta(r, b);
    const ju = J.jug; ju.modo = 'guion'; ju.at = null; ju.agachado = false; ju.tirando = false; if (ju.arma !== 'espada') ju.cambia('espada'); ju.vida = Math.max(ju.vida, 70); J.son.bucle('mar', 0.9); this.pasa(m ? 'huye' : 'sale'); if (m) this.z = 73; this.coloca(0.016);
  }
  pasa(f) {
    const { J, S } = this; this.f = f; this.tF = 0; this.tV = 0; S.accion = null; this.perti.visible = f === 'pertiga'; this.cana.visible = f !== 'pertiga';
    if (f === 'sale') { this.mira = 0; J.hud.dialogo([['Odiseo', '¡A los remos! ¡Y ni una palabra!', 2.2]]); J.hud.pista('compas', true); }
    if (f === 'burla') { this.mira = PI; J.hud.dialogo([['Odiseo', '¡Cíclope! ¡No eran de un cobarde los hombres que te comiste!', 3.4], ['Euríloco', '¿Qué haces? ¡Calla!', 1.6]]); }
    if (f === 'ola') { this.z0 = this.z; J.hud.aviso('¡La ola os devuelve!', 2.2); J.jug.tiembla(0.12); }
    if (f === 'pertiga') { this.mira = PI; this.emp = 0; J.hud.dialogo([['Euríloco', '¡La playa! ¡Nos lleva a la playa!', 1.8], ['Odiseo', '¡La pértiga! ¡Dádmela!', 1.6]]); J.hud.pista('pertiga', true); this.q.camina([[this.x + 0.6, 49], [this.x + 0.3, 55.5]], 1.05, () => { }, { postura: 'cicCiego' }); }
    if (f === 'huye') { this.mira = 0; this.tR = 2.6; this.nR = 0; S.logra('lejos de su mano', { p: 6, m: 1, en: [6.4, 47] }); J.hud.dialogo([['Odiseo', '¡Remad! ¡Remad como si os fuera la vida!', 2.4]]); J.hud.pista('timon', true); this.q.pon('quieto', { g: 0 }); this.q.ani.postura('cicCiego'); }
    if (f === 'ultima') { this.mira = PI; J.hud.subtitulo('Euríloco', '¡Esa es más grande que la nave!', 2); this.lanza(this.x + 1.5, this.z - L2 - 5.5, 2.6); }
    S.texto();
  }
  // El peñasco: vuela por encima y su sombra corre por el agua
  lanza(x, z, T = 2.4) { const q = this.q; if (q.modo === 'golpe') return false; q.mo && (q.mo.g = 0); this.T = T; q.golpea('cicArroja', { p: { x, y: NIVEL, z }, ojos: () => NIVEL + 1 }); this.avisa = { x, z }; return true; }
  suelta(r, b) { const { J, q } = this, o = r.g.position; r.e = 2; q.pena = null; this.rocas.push({ r, t: 0, T: this.T, a: { x: o.x, y: o.y, z: o.z }, b: { x: b.p.x, z: b.p.z }, gr: 4.4 * this.T * this.T }); r.som.visible = true; r.som.position.set(b.p.x, NIVEL + 0.28, b.p.z); q.ruge(0.7, 1.15, 0.6); J.son.toca('silbido', { x: o.x, y: o.y, z: o.z, vol: 1, tono: 0.32, ref: 20, max: 200 }); }
  vuelan(dt) {
    const { J, q } = this; for (const k of [...this.rocas]) { k.t += dt; const u = Math.min(1, k.t / k.T), g = k.r.g.position; g.set(mezcla(k.a.x, k.b.x, u), mezcla(k.a.y, NIVEL, u) + k.gr * u * (1 - u), mezcla(k.a.z, k.b.z, u)); k.r.g.rotation.x += dt * 3.4; k.r.g.rotation.z += dt * 1.9; k.r.som.material.opacity = 0.30 + 0.5 * u; k.r.som.scale.setScalar(mezcla(2.6, 1.7, u)); if (u >= 1) { this.rocas.splice(this.rocas.indexOf(k), 1); q.guarda(k.r); this.cae(k.b); } } void J;
  }
  salpica(x, z, n, f) { const { J } = this; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = Math.random() * 1.6 * f; J.fx.una(x + Math.sin(a) * r, NIVEL + 0.2, z + Math.cos(a) * r, Math.sin(a) * (1 + Math.random() * 3) * f, (4 + Math.random() * 7) * f, Math.cos(a) * (1 + Math.random() * 3) * f, 1.2 + Math.random() * 0.9, 0.05 + Math.random() ** 2 * 0.30, 0.62, 0.70, 0.74, 0.55, 9.8); } }
  cae(b) {
    const { J } = this, ju = J.jug, dx = b.x - this.x, dz = b.z - this.z, d = hyp(dx, dz); this.salpica(b.x, b.z, 130, 1); J.son.toca('chapoteo', { x: b.x, y: NIVEL, z: b.z, vol: 1, tono: 0.42, ref: 16, max: 200 }); J.son.toca('pisoton', { x: b.x, y: NIVEL, z: b.z, vol: 1, tono: 0.7, ref: 14, max: 200 }); ju.tiembla(0.16 * suave(26, 4, d)); this.tomb = (this.tomb || 0) + suave(22, 4, d) * (dx > 0 ? 1 : -1) * 0.20;
    if (this.f === 'burla') { this.pasa('ola'); return; } if (this.f === 'ultima') { this.empuje = 9; this.tF = 0; this.fin = true; J.hud.aviso('¡La ola os empuja mar adentro!', 2.4); J.jug.tiembla(0.2); return; }
    if (Math.abs(dx) < 2.5 && Math.abs(dz) < L2 + 0.8) { this.casco--; J.cuenta.casco = (J.cuenta.casco || 0) + 1; J.son.toca('crujido', { vol: 1, tono: 0.6 }); J.son.toca('derrumbe', { vol: 0.6, tono: 1.2 }); ju.tiembla(0.3); this.v *= 0.4; for (let i = 0; i < 30; i++) J.fx.una(b.x + az(1.5), NIVEL + 1, b.z + az(1.5), az(6), 3 + Math.random() * 4, az(6), 1.2, 0.03 + Math.random() * 0.05, 0.30, 0.20, 0.12, 0.95, 9.8); if (this.casco <= 0) { J.finDe = 'La nave se ha ido a pique'; this.muere(); return; } J.hud.aviso(`¡Han dado en el casco! Aguanta ${this.casco === 1 ? 'uno más' : 'dos más'}`, 2.2); this.S.texto(); } else if (d < 9) J.hud.aviso('¡Por poco!', 1);
  }
  muere() { const { J } = this, ju = J.jug; this.S.accion = this.S.porte = null; ju.modo = 'pie'; ju.tInv = 0; ju.bloquea = false; ju.hiere(999, null, 'caida'); this.muerto = true; }

  // ------------------------------------------------------------ el compás: el aro se cierra con el tambor
  boga(dt) {
    const { J } = this, E = J.ent, antes = this.b; this.b += dt / COMPAS; const u = this.b % 1, vuelta = Math.floor(this.b) !== Math.floor(antes); this.S.accion = { texto: '¡Boga!' };
    if (vuelta) { J.son.toca('tambor', { vol: 0.7, tono: 1.1 }); this.dado = this.antici ? 1 : 0; this.antici = false; if (!this.dado) this.pend = true; }
    if (E.pulsa('usar') || E.pulsa('atacar')) { const c = Math.min(u, 1 - u) * COMPAS, tarde = u < 0.5; if (c < 0.30 && !(tarde && !this.pend)) { this.bien++; this.fl = 1; this.v = Math.min(5.2, this.v + 1.25); J.son.toca('chapoteo', { vol: 0.6, tono: 0.8 }); J.son.toca('grunido', { vol: 0.35, tono: 0.9 }); if (tarde) this.pend = false; else this.antici = true; J.jug.tiembla(0.012); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const p = this.n.b.g.localToWorld(_v.set(s * 3.6, 0, -3 + i * 2)); this.gotas(p.x, p.z); } } else { this.fl = -1; this.v *= 0.92; } }
    if (u > 0.5) this.pend = false; this.v = Math.max(0.9, this.v - (0.32 + this.v * 0.16) * dt); const w = u < 0.45; if (w !== this.rA) { this.rA = w; for (const f of this.rem) f.ani.postura(w ? 'remaB' : 'remaA'); }
  }
  gotas(x, z) { for (let i = 0; i < 5; i++) this.J.fx.una(x + az(0.5), NIVEL + 0.1, z + az(0.5), az(1.2), 1.2 + Math.random() * 1.6, -0.8 + az(1), 0.6, 0.03 + Math.random() * 0.04, 0.62, 0.70, 0.74, 0.5, 9.8); }
  timon(dt) { const E = this.J.ent, m = limita(E.mx || 0, -1, 1), dir = Math.cos(this.J.jug.g) >= 0 ? -1 : 1; this.tim = acerca(this.tim || 0, m * dir, 5, dt); this.vx = acerca(this.vx, this.tim * (2.0 + 0.42 * this.v), 2.4, dt); this.x = limita(this.x + this.vx * dt, -26, 30); }

  paso(dt) {
    const { J, q, S } = this, ju = J.jug; if (this.muerto || this.ido) return; this.t += dt; this.tF += dt; this.tV += dt; this.fl = acerca(this.fl, 0, 4, dt); this.vuelan(dt); if (this.muerto) return; const f = this.f;
    if (f === 'sale') { this.boga(dt); this.z += this.v * dt; if (this.z > 87) this.pasa('burla'); }
    else if (f === 'burla') { S.accion = null; this.v = acerca(this.v, 0.4, 1, dt); this.z += this.v * dt; if (this.tF > 3.0 && !this.tiro) { this.tiro = this.lanza(this.x + 0.6, this.z + L2 + 7.5, 2.5); } if (this.rocas.length) { const g = this.rocas[0].r.g.position; this.mira = Math.atan2(g.x - ju.p.x, g.z - ju.p.z); this.tV = 0.4; } }
    else if (f === 'ola') { const u = Math.min(1, this.tF / 3.6); this.z = mezcla(this.z0, 63.4, suave(0, 1, u)); this.cab = 0.16 * Math.sin(u * PI) * Math.cos(u * 7); if (Math.random() < dt * 20) this.gotas(this.x + az(5), this.z + az(12)); if (u >= 1) this.pasa('pertiga'); }
    else if (f === 'pertiga') {
      const si = J.ent.mantiene('usar') || J.ent.mantiene('atacar'); S.accion = { texto: 'Hacer fuerza con la pértiga' }; J.usando = si; this.pu = acerca(this.pu || 0, si ? 1 : 0, 6, dt); const c = 0.5 - 0.5 * Math.cos(this.tF * 3.4); this.fE = c * this.pu; this.emp = Math.max(0, this.emp + (si ? 0.16 + 0.16 * c : -0.05) * dt); J.usoP = Math.min(1, this.emp); this.z = 63.4 + 9.6 * suave(0, 1, this.emp); if (si && Math.random() < dt * 2) J.son.toca('crujido', { vol: 0.5, tono: 0.9 }); if ((this.tG = (this.tG || 0) - dt) < 0 && si) { this.tG = 1.7; J.son.toca('grunido', { vol: 0.6, tono: 0.85 }); }
      const d = hyp(q.p.x - ju.p.x, q.p.z - ju.p.z); if (this.emp >= 1) { S.porte = null; this.pasa('huye'); } else if (d < 3.0 && this.tF > 3) { q.golpea('cicCoge', null); J.finDe = 'Su mano ha llegado a la nave'; this.muere(); return; } else if (d < 6.5) S.di('mano23', ['Euríloco', '¡Está aquí! ¡Empuja!', 1.4]);
    } else if (f === 'huye') {
      this.boga(dt); this.timon(dt); this.z += this.v * dt; if ((this.tR -= dt) <= 0 && this.z < LEJOS - 12) { if (this.lanza(this.x + this.vx * 0.9 + az(1.6), this.z + this.v * 2.9 + az(4), 2.3)) { this.tR = (4.4 + Math.random()) / (J.dif.ritmo || 1); this.nR++; if (this.nR === 1) J.hud.aviso('¡Sombra en el agua! Apártate', 2); } } if (this.z > LEJOS && !this.rocas.length && q.modo !== 'golpe') this.pasa('ultima');
    } else if (f === 'ultima') { this.v = acerca(this.v, 1.4, 1, dt); if (this.empuje) { this.empuje = acerca(this.empuje, 2, 0.8, dt); this.cab = 0.13 * Math.cos(this.tF * 2.2) * Math.exp(-this.tF * 0.7); if (this.tF > 2.8) { this.ido = true; this.acaba(); S.alNombre(); return; } } this.z += (this.v + (this.empuje || 0)) * dt; }
    if (this.rocas.length && f === 'huye' && this.mira === 0 && this.tV > 9) this.tV = 9; this.coloca(dt); if (Math.random() < dt * 3 * this.v) this.gotas(this.x + (Math.random() < 0.5 ? -1.5 : 1.5), this.z + L2 * 0.8);
  }
  // La nave en su sitio, Odiseo a popa y las manos en la caña o en la pértiga
  coloca(dt) {
    const { J, S, n } = this, o = n.b.g, ju = J.jug; this.tomb = (this.tomb || 0) * Math.exp(-1.3 * dt); navega(n, this.x, this.z, limita(this.vx * 0.05, -0.28, 0.28), this.t); o.velas.visible = false; o.rotation.z += this.tomb * Math.cos(this.t * 3.1) - this.vx * 0.018; o.rotation.x -= this.cab || 0; const u = this.b % 1, a = (this.f === 'sale' || this.f === 'huye') ? 1 : 0.15; o.remos.rotation.x = -0.07 * Math.cos(u * 2 * PI) * a; o.remos.position.z = 0.55 * Math.sin(u * 2 * PI) * a; o.updateMatrixWorld(true);
    const p = o.localToWorld(_v.set(...PIE)); ju.p.x = p.x; ju.p.y = p.y; ju.p.z = p.z; ju.caida = p.y; ju.v.x = ju.v.y = ju.v.z = 0; ju.bob = 0; if (this.tV < 2.6) { const k = this.f === 'burla' && this.rocas.length ? 5 : 3.2; ju.g += difAng(ju.g, this.mira) * (1 - Math.exp(-k * dt)); if (this.tV < 1.2) ju.cab = acerca(ju.cab, this.f === 'pertiga' ? -0.13 : -0.04, 3, dt); }
    const pon = (m, A, B) => { _w.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]); const l = _w.length(); m.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(Y, _w.divideScalar(l)); }, mB = (this.mB = this.mB || new THREE.Matrix4()).copy(this.mS || o.matrixWorld), w = (q) => { const v = _v.set(...q).applyMatrix4(mB); return [v.x, v.y, v.z]; } /* la nave como estaba en el fotograma que ve la cámara */, eje = (A, B) => { const a = w(A), b = w(B), d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); return d.map((v) => v / l); }, en = (A, B, s) => A.map((v, i) => mezcla(v, B[i], s));
    if (this.f === 'pertiga') {
      /* La vara pasa por el puño derecho y baja hasta la arena; el izquierdo la coge más abajo */
      const e = this.fE || 0, k = suave(0, 1, this.emp || 0), M = (J.cam.updateMatrixWorld(true), J.brazos.faena), g = M.mundo([0.200, -0.165 - 0.02 * e, 0.36 + 0.06 * e]), b = w([PIE[0] + 1.9, -1.75, PIE[2] - 9.5 - 3.6 * k]), d = [b[0] - g.x, b[1] - g.y, b[2] - g.z], l = Math.hypot(...d), D = d.map((v) => v / l), P = (s) => [g.x + D[0] * s, g.y + D[1] * s, g.z + D[2] * s], inv = _m.copy(mB).invert(), loc = (q) => { const v = _v.set(...q).applyMatrix4(inv); return [v.x, v.y, v.z]; };
      pon(this.perti, loc(P(-1.25)), loc(b)); S.porte = { f: { tipo: 'agarra', ocupa: true, max: 0.40, manos: () => [P(0.30), P(0)], eje: () => { const u = D.map((v) => -v); return [u, u]; }, avance: () => 0.05 + 0.10 * e }, p: 0, t: this.t, fin: 0 };
    }
    else if (Math.cos(ju.g) > 0.25) { const t = this.tim || 0, A = [0.98, 1.95, PIE[2] - 1.15], B = [PIE[0] - 0.17 + 0.16 * t, 2.43, PIE[2] + 0.60]; pon(this.cana, A, B); S.porte = { f: { tipo: 'agarra', ocupa: true, max: 0.50, manos: () => [w(en(A, B, 0.84)), w(en(A, B, 0.985))], eje: () => { const d = eje(B, A); return [d, d]; } }, p: 0, t: this.t, fin: 0 }; } else S.porte = { f: { tipo: 'agarra', ocupa: true, max: 0.5, manos: () => [w([-0.5, 1.9, PIE[2] - 0.8]), w([0.6, 1.9, PIE[2] - 0.8])], eje: () => [[1, 0, 0], [1, 0, 0]] }, p: 0, t: this.t, fin: 0 };
    this.mS = this.mS || o.matrixWorld.clone(); this.mS.copy(o.matrixWorld);
  }
  texto(E) { const f = this.f; return f === 'sale' ? E('Aléjate de la playa', 'Pulsa cuando el aro se cierre') : f === 'burla' ? E('') : f === 'ola' ? E('¡Agárrate!') : f === 'pertiga' ? E('¡Aparta la nave de la playa!', 'Mantén la fuerza en la pértiga') : f === 'huye' ? E('¡Fuera de su alcance!', `Esquiva las sombras. Casco: ${this.casco} de 3`) : E(''); }
  marcas(l) { const o = this.q.cabeza(); l.push({ x: o.x, y: o.y + 1.3, z: o.z, color: '#c4553c', sec: true }); }
  medidor() { return this.f === 'sale' || this.f === 'huye' ? { tipo: 'compas', u: this.b % 1, fl: this.fl } : null; }
  acaba() { const { J, S, q, n } = this; document.body.classList.remove('bogando'); for (const k of this.rocas) q.guarda(k.r); this.rocas = []; delete q.tira; for (const m of [this.cana, this.perti]) { n.b.g.remove(m); m.geometry.dispose(); } this.mat.dispose(); n.b.g.remos.position.z = 0; S.accion = S.porte = null; if (J.jug.modo === 'guion') J.jug.modo = 'pie'; J.usando = false; S.mar = null; }
}
