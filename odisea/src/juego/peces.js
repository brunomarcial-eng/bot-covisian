// Como peces: la carrera por el filo del acantilado con el rey detrás, el salto a la nave, la amarra de un tajo y el puerto que se queda atrás.
//  pasos: 0 el filo · 1 la bajada · 2 el salto · 3 la nave (cortar y remar)
import * as THREE from '../../vendor/three.min.js';
import { Etapa, PI, hyp, az } from './etapa.js';
import { Bogada } from './bogada.js';
import { Figurante } from './figurante.js';
import { hebras, TALA } from './faenas.js';
import { SUBIDA, OTERO, REPISA } from '../mundo/telepilo.js';
import { L2 } from '../mundo/nave.js';
import { limita, mezcla, suave, acerca, difAng } from '../nucleo/mates.js';

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), PIE = [0.40, 1.12, -L2 * 0.76], NORAY = [9.2, 59.6], FIN = 152, MITAD = 108;
// Los que pescan desde el filo: [x, z, modelo]
const FILO = [[1.9, -19, 'lestrigon'], [1.7, -3.5, 'lestrigonP'], [1.9, 12.5, 'lestrigonB'], [4.4, 27.5, 'lestrigon']];
const BANCOS = [[-0.55, -3.4], [0.5, -2.1], [-0.5, 0.6], [0.55, 1.9], [-0.5, 3.1], [0.5, -0.4]], SITIOS = [[0.1, -4.4], [0.35, 4.3], [-0.3, 4.9], [0.0, 1.2]];
const NAUF = [4.5, -3.5, -8.5, -2, 5.5, 12, 6, -1.5, -8, 1.5].map((x, i) => [5.6 + x, 80 + i * 7.4]);
export class Peces extends Etapa {
  constructor(S) { super(S); this.v = 0; this.b = 0; this.bien = 0; this.fl = 0; this.f = ''; this.rem = []; this.nad = []; this.iN = 0; this.vx = 0; this.casco = 3; this.tomb = 0; }
  donde(h, p) { return p > 1 ? [11.4, 57.2, -PI / 2] : p > 0 ? [16.4, 39.9, 1.2] : h?.m ? [4.8, 3.4, 0] : [1.4, -43.5, 0.05]; }
  ini(h, p) {
    const { J, S, M } = this; M.propia.g.velas.visible = false; M.propia.g.remos.visible = true; J.jug.flechas = Math.max(J.jug.flechas, 18); this.n = { b: M.propia, i: 0 }; this.puerto(p > 2 ? 5 : p > 0 ? 3 : h?.m ? 2 : 0);
    if (p < 3) { const n = M.puerto.noray, c = this.cabo = this.mia(M.alta.cabo(0.030, 14)); M.sitios.puerto.g.add(c.m); c.pon({ x: n[0], y: n[1] + 0.10, z: n[2] }, { x: 6.86, y: 0.76, z: 59.6 }, 0.28, 0); }
    if (p < 2) FILO.forEach((o, i) => { if (p || (h?.m && i < 2)) { if (i < 3) return; } this.pescador(...o, i); });
    if (p < 3) this.rey(p > 1 ? [24.4, 54.2] : p ? [9.5, 34.5] : h?.m ? [3.4, -11] : [0.4, -53.5], p); this.tripula(p > 2);
    if (p === 0 && !h?.m) { J.hud.dialogo([['Odiseo', '¡A la nave! ¡Corre!', 1.6]]); J.hud.pista('corre', true); } if (p === 3) this.zarpa(h?.m ? 1 : 0);
  }
  // ------------------------------------------------------------ el puerto: once naves en agua quieta, y rocas
  puerto(n) { this.nav = this.M.flota.children.map((o) => { const u = o.userData; o.visible = true; o.position.set(u.x, u.y, u.z); o.rotation.set(0, u.g, 0); return { o, u, v: 2, h: 0, l: Math.random() < 0.5 ? -1 : 1 }; }); for (let i = 0; i < n; i++) { const q = this.nav[(i * 4 + 3) % this.nav.length]; q.v = 0; q.h = 0.7 + 0.3 * Math.random(); } }
  flotan(dt) { const t = this.t; for (const q of this.nav) { const { o, u } = q; if (q.v <= 0) q.h = Math.min(1, q.h + dt * 0.085); const k = q.h, e = suave(0, 1, k); if (k >= 1) { o.visible = false; continue; } o.position.y = u.y - 2.3 * e + 0.03 * Math.sin(t * 0.9 + u.f); o.rotation.z = q.l * (0.12 * (2 - Math.max(0, q.v)) * (1 - e) + 0.75 * e) + 0.012 * Math.sin(t * 0.7 + u.f); o.rotation.x = 0.30 * e; if (q.v <= 0 && Math.random() < dt * 9) this.salpica(u.x + az(5), u.z + az(5), 2, 0.4); } }
  presa() { const l = this.nav.filter((q) => q.v > 0); return l.length ? l[Math.floor(Math.random() * l.length)] : this.nav[Math.floor(Math.random() * this.nav.length)]; }
  golpeNave(q, b) {
    const { J } = this; this.salpica(b.x, b.z, 70, 0.9); J.son.toca('chapoteo', { x: b.x, y: 0, z: b.z, vol: 1, tono: 0.45, ref: 18, max: 200 }); if (q.v <= 0) return; q.v--; J.son.toca('derrumbe', { x: b.x, y: 0, z: b.z, vol: 0.9, tono: 1.15, ref: 18, max: 200 }); J.son.toca('grunido', { x: b.x, y: 0, z: b.z, vol: 0.9, tono: 1.1, ref: 18, max: 200 });
    for (let i = 0; i < 34; i++) J.fx.una(b.x + az(2.4), 0.8 + Math.random(), b.z + az(2.4), az(8), 4 + Math.random() * 6, az(8), 1.8, 0.05 + Math.random() * 0.10, 0.34, 0.23, 0.14, 0.95, 9.8); if (q.v <= 0) this.S.di('peces', ['Odiseo', 'Los ensartan. Como a peces.', 2.4]);
  }
  salpica(x, z, n, f) { const { J } = this; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = Math.random() * 1.6 * f; J.fx.una(x + Math.sin(a) * r, 0.2, z + Math.cos(a) * r, Math.sin(a) * (1 + Math.random() * 3) * f, (4 + Math.random() * 7) * f, Math.cos(a) * (1 + Math.random() * 3) * f, 1.2 + Math.random() * 0.9, 0.05 + Math.random() ** 2 * 0.30, 0.62, 0.70, 0.74, 0.55, 9.8); } }
  gotas(x, z) { for (let i = 0; i < 5; i++) this.J.fx.una(x + az(0.5), 0.1, z + az(0.5), az(1.2), 1.2 + Math.random() * 1.6, -0.8 + az(1), 0.6, 0.03 + Math.random() * 0.04, 0.62, 0.70, 0.74, 0.5, 9.8); }

  // ------------------------------------------------------------ los que pescan: de espaldas al camino, hasta que alguien los distrae
  pescador(x, z, modelo, i) {
    const { S, J } = this, arp = modelo === 'lestrigonP', [q] = S.nace([{ tipo: 'lestrigon', modelo, s: (i * 0.41) % 1, x, z, g: -PI / 2, clave: 'p', arpon: arp }]); q.posa('libre'); q.tT = 0.6 + i * 0.7; q.pescador = true; q.pon('quieto', { g: -PI / 2 });
    q.alAcabar = () => { if (q.estado !== 'guion' || !q.vivo) return false; q.pon('quieto', { g: -PI / 2 }); q.ani.postura('libre'); q.tT = 1.4 + Math.random() * 1.6; return true; };
    q.control = (o, dt) => { if (q.estado !== 'guion' || !q.vivo || q.modo !== 'quieto') return; if ((q.tT -= dt) > 0) return; const n = this.presa(), b = { p: { x: n.u.x + az(3), y: 0, z: n.u.z + az(3) }, yo: 0.3, ojos: () => 1.2 }; b.fin = (s) => this.golpeNave(n, s); if (arp) { q.arma.visible = true; b.p.y = -0.6; q.golpea('arroja', b); J.luego(1.5, () => S.et === this && this.golpeNave(n, { x: b.p.x, z: b.p.z })); q.tT = 3; } else q.golpea('cicArroja', b); };
    q.alProvocar = (op, d, px, pz) => { q.estado = 'combate'; if (d) q.recibe(d, px, pz, op); if (q.vivo && q.estado === 'combate') this.embiste(q); }; return q;
  }
  embiste(q) { if (q.modo !== 'rodilla') { q.pelea(); q.ruge(0.8, 1.1); } else { q.estado = 'combate'; q.det = 1; } q.bl = this.ju; q.tBl = 9; this.J.hud.pista('aplasta', true); this.S.texto(); }
  // ------------------------------------------------------------ el rey: no se cansa. A buen paso no te alcanza; parado, sí
  rey([x, z], p) { const { S, J } = this, [q] = S.nace([{ tipo: 'antifates', x, z, g: 0, clave: 'r' }]); this.r = q; S.pol = q; q.pelea(); q.bl = J.jug; q.tBl = 1e9; q.cd = p ? 2.5 : 1.6; q.elige = () => { q.bl = J.jug; }; J.luego(0.5, () => S.et === this && q.ruge(1, 0.85, 1.5)); return q; }
  persigue(dt) {
    const { J, S } = this, q = this.r, ju = J.jug, p = S.paso_; if (!q || q.fuera) return; const d = hyp(q.p.x - ju.p.x, q.p.z - ju.p.z), k = J.dif.ritmo || 1; q.k.corre = d > 20 ? 6.4 : d > 9 ? 4.7 * k : 3.5 * k; q.puede.arroja = d > 11 && p < 2;
    if (p === 1 && q.p.z > 33 && ju.p.z > 47 && q.modo === 'caza' && !this.alto) { this.alto = true; q.estado = 'guion'; q.camina([[15.5, 41.2]], 5, () => { q.pon('quieto', {}); q.tT = 0.2; }, { postura: 'cicCaza' }); q.alAcabar = () => { if (!this.alto) return false; q.pon('quieto', {}); q.tT = 0.9 / k; return true; }; q.control = (o, t) => { if (!this.alto || q.modo !== 'quieto' || (q.tT -= t) > 0) return; q.golpea('cicArroja', { p: { x: ju.p.x + ju.v.x * 1.3 + az(1.4), y: ju.p.y, z: ju.p.z + ju.v.z * 1.3 + az(1.4) }, ojos: () => ju.p.y + 1, yo: ju.p.y }); }; q.alProvocar = (op, da, x, z) => { q.estado = 'combate'; q.recibe(da || 0, x, z, op); if (q.estado === 'combate' && q.modo !== 'rodilla' && q.vivo) q.estado = 'guion'; }; S.di('alto', ['Odiseo', '¡Desde arriba! ¡Pégate a la pared!', 1.8]); }
  }
  baja() { const q = this.r; if (!q) return; this.alto = false; q.control = null; q.alAcabar = null; if (q.p.z < 45) { const [x, z] = [22.6, 44.2]; q.p.x = x; q.p.z = z; q.p.y = this.S.suelo(x, z); } q.estado = 'guion'; q.camina([[24.6, 47], [25.6, 50.6], [23.6, 54.4], [18.6, 57.2], [13.4, 58.2]], 4.6, () => { q.pon('quieto', { g: 0 }); q.enRepisa = true; q.ruge(1, 0.85, 1.4); }, { postura: 'cicCaza' }); }

  // ------------------------------------------------------------ la nave
  tripula(ya) {
    const { J, S, M } = this, g = M.propia.g; this.rem = BANCOS.slice(0, J.cal.rango < 1 ? 4 : 6).map(([x, z], i) => { const f = new Figurante(J, i % 3 === 1 ? 'griegoB' : 'griego', { x, y: 0.30, z, g: PI, pose: 'remaA', padre: g }); f.ani.miradaV = -0.2; S.gente.push(f); return f; }); const e = this.eur = new Figurante(J, 'griegoB', { x: 0.15, y: 0.45, z: 4.6, g: PI, pose: 'libre', padre: g }); S.gente.push(e); void ya;
    if (!this.cana) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 1, 10), new THREE.MeshStandardMaterial({ color: 0x7a5c3c, roughness: 0.85 })); m.castShadow = true; m.frustumCulled = false; g.add(m); this.cana = m; m.visible = false; this.mia({ quita: () => { g.remove(m); m.geometry.dispose(); m.material.dispose(); } }); }
  }
  salta() {
    const { J, S, M } = this, ju = J.jug; ju.modo = 'guion'; ju.agachado = false; ju.tirando = false; ju.at = null; if (ju.arma !== 'espada') ju.cambia('espada'); this.a = { x: ju.p.x, y: ju.p.y, z: ju.p.z }; this.f = 'salta'; this.tF = 0; S.accion = null; J.son.toca('grunido', { vol: 0.6 }); this.x = M.propia.x; this.z = M.propia.z; this.g0 = 0; this.logra('a bordo', { p: 3 }); this.pasa(3); this.baja();
  }
  zarpa(m) {
    const { J, S, M } = this, ju = J.jug; if (this.cabo) this.cabo.ve = false; document.body.classList.add('bogando'); this.f = 'rema'; this.tF = 0; this.mira = 0; this.tV = m ? 1.5 : 0; this.tR = 3.2; ju.modo = 'guion'; ju.vida = Math.max(ju.vida, 70); if (ju.arma !== 'espada') ju.cambia('espada'); this.cana.visible = true; this.x ??= M.propia.x; this.z = m ? MITAD : this.z ?? M.propia.z; this.v = 1.4;
    if (!this.r) { const q = this.rey([13.2, 57.8], 3); q.estado = 'guion'; q.pon('quieto', { g: 0 }); q.enRepisa = true; } this.r.alProvocar = null; if (!this.otro) { const [q] = S.nace([{ tipo: 'lestrigon', modelo: 'lestrigonB', s: 0.8, x: 14.6, z: 41.6, g: 0, clave: 'o' }]); q.posa('libre'); q.pon('quieto', { g: 0 }); q.alProvocar = null; this.otro = q; } for (const q of [this.r, this.otro]) { q.op.pena = 1.5; q.alAcabar = () => { q.pon('quieto', { g: 0 }); q.ani.postura('libre'); return true; }; } for (const g of [...J.guardias]) if (g.pescador) { J.guardias.splice(J.guardias.indexOf(g), 1); g.quita(); }
    while (this.iN < NAUF.length && NAUF[this.iN][1] < this.z + 8) this.iN++; J.son.bucle('mar', 0.9); J.hud.pista('compas', true); J.luego(5, () => S.et === this && J.hud.pista('naufrago', true)); if (!m) { this.logra('lejos del puerto', { p: 3 }); J.hud.dialogo([['Odiseo', '¡Remad! ¡Remad o acabáis como ellos!', 2.4]]); } S.texto();
  }
  corta(dt) {
    const { J, S, M } = this, E = J.ent, n = M.puerto.noray, P = { x: 7.4, y: 0.88, z: 59.6 }; if (this.f === 'cuerda') { S.accion = { texto: 'Cortar la amarra' }; if (E.pulsa('usar') || E.pulsa('atacar')) { this.f = 'tajo'; this.tF = 0; S.accion = null; } }
    if (this.f === 'tajo') { S.porte = { f: { tipo: 'tala', ocupa: true, punto: () => P }, p: 0, t: this.tF, fin: suave(TALA * 0.8, TALA, this.tF) }; if (!this.dado && this.tF > TALA * 0.655) { this.dado = true; J.son.toca('cuerda', { vol: 1, tono: 1.3 }); J.son.toca('crujido', { vol: 0.7, tono: 1.3 }); hebras(J, P, 40, 2.2); J.jug.tiembla(0.08); J.frena(0.1); J.gloria(20, 'De un tajo'); } if (this.tF > TALA) { S.porte = null; this.zarpa(0); return; } }
    if (this.cabo) { if (this.dado) { const u = suave(0, 0.5, this.tF - TALA * 0.655); this.cabo.pon({ x: n[0], y: n[1] + 0.10, z: n[2] }, { x: mezcla(6.86, 9.0, u), y: mezcla(0.76, -0.4, u), z: 59.6 }, 0.2 + 0.4 * u, 0); } else this.cabo.pon({ x: n[0], y: n[1] + 0.10, z: n[2] }, { x: 6.86, y: 0.76, z: 59.6 }, 0.10, 0.01); }
  }
  // La roca que va a la nave: su sombra corre por el agua
  arroja() {
    const { J } = this, l = [this.r, this.otro].filter((q) => q && q.vivo && q.modo === 'quieto' && (q !== this.r || q.enRepisa)); if (!l.length) return false; const q = l[Math.floor(Math.random() * l.length)], T = 3.9, x = this.x + this.vx * 1.4 + az(3), z = this.z + this.v * T + az(5); q.golpea('cicArroja', { p: { x, y: 0, z }, ojos: () => 1, yo: 0.1, fin: (b) => this.cae(b) }); void J; return true;
  }
  cae(b) {
    const { J } = this, ju = J.jug, dx = b.x - this.x, dz = b.z - this.z, d = hyp(dx, dz); this.salpica(b.x, b.z, 120, 1); J.son.toca('chapoteo', { x: b.x, y: 0, z: b.z, vol: 1, tono: 0.42, ref: 16, max: 200 }); ju.tiembla(0.16 * suave(26, 4, d)); this.tomb += suave(22, 4, d) * (dx > 0 ? 1 : -1) * 0.20; if (this.f !== 'rema') return;
    if (Math.abs(dx) < 2.4 && Math.abs(dz) < L2 + 0.7) { this.casco--; J.cuenta.casco = (J.cuenta.casco || 0) + 1; J.son.toca('crujido', { vol: 1, tono: 0.6 }); J.son.toca('derrumbe', { vol: 0.6, tono: 1.2 }); ju.tiembla(0.3); this.v *= 0.4; for (let i = 0; i < 30; i++) J.fx.una(b.x + az(1.5), 1, b.z + az(1.5), az(6), 3 + Math.random() * 4, az(6), 1.2, 0.03 + Math.random() * 0.05, 0.30, 0.20, 0.12, 0.95, 9.8); if (this.casco <= 0) { J.finDe = 'La nave se ha ido a pique'; this.S.accion = this.S.porte = null; ju.modo = 'pie'; ju.tInv = 0; ju.bloquea = false; ju.hiere(999, null, 'caida'); this.f = 'fin'; return; } J.hud.aviso(`¡Han dado en el casco! Aguanta ${this.casco === 1 ? 'uno más' : 'dos más'}`, 2.2); this.S.texto(); } else if (d < 9) J.hud.aviso('¡Por poco!', 1);
  }
  // ------------------------------------------------------------ los que nadan: tres cuerpos que se van turnando por los sitios
  nadan(dt) {
    const { J, S } = this; while (this.nad.length < 3 && this.iN < NAUF.length) { const [x, z] = NAUF[this.iN++], f = this.libreN?.pop() || S.fig(this.iN % 2 ? 'griego' : 'griegoB', { x, z, y: -1.3, pose: 'vitorea' }); f.p.x = x; f.p.z = z; f.per.raiz.visible = true; f.fN = Math.random() * 6; f.control = (o) => { o.p.y = -1.24 + 0.10 * Math.sin(this.t * 1.7 + o.fN); o.g = Math.atan2(this.x - o.p.x, this.z - o.p.z); if (Math.random() < 0.10) this.gotas(o.p.x, o.p.z); }; this.nad.push(f); }
    for (const f of [...this.nad]) { const dx = Math.abs(f.p.x - this.x), dz = f.p.z - this.z; if (dx < 3.3 && dz < L2 * 0.8 && dz > -L2) { this.sube(f); this.quitaN(f); } else if (dz < -L2 - 2) { this.quitaN(f); J.hud.aviso('Uno se queda atrás', 1.4); } else if (dz < 22 && !f.llama) { f.llama = true; J.son.toca('grunido', { x: f.p.x, y: 0, z: f.p.z, vol: 0.9, tono: 1.2, ref: 14 }); J.hud.subtitulo('', ['¡Aquí! ¡Aquí!', '¡Odiseo!', '¡No me dejes!', '¡A mí!'][this.iN % 4], 1.4); } } void S;
  }
  quitaN(f) { this.nad.splice(this.nad.indexOf(f), 1); f.per.raiz.visible = false; f.control = null; f.llama = false; (this.libreN ||= []).push(f); }
  sube(f) { const { J, S, M } = this, n = J.cuenta.naufragos = (J.cuenta.naufragos || 0) + 1; J.gloria(20, n === 1 ? 'Uno a bordo' : n + ' a bordo'); J.son.toca('chapoteo', { vol: 0.8, tono: 0.9 }); J.son.toca('grunido', { vol: 0.5, tono: 0.95 }); this.salpica(f.p.x, f.p.z, 20, 0.5); this.tomb += (f.p.x > this.x ? 1 : -1) * 0.05; const s = SITIOS[this.nS = (this.nS ?? -1) + 1]; if (s && J.cal.rango > 0) { const q = new Figurante(J, 'griego', { x: s[0], y: 0.34, z: s[1], g: PI + az(1), pose: 'sentado', padre: M.propia.g }); S.gente.push(q); } }

  // ------------------------------------------------------------ cada instante
  usables() { const { S, J } = this, ju = J.jug; if (S.paso_ !== 2 && S.paso_ !== 1) return []; return [{ x: 8.9, y: REPISA_Y + 1, z: 58.0, r: 2.6, texto: 'Saltar a la nave', mant: 0.05, ok: () => ju.modo === 'pie' && !this.f, haz: () => this.salta() }]; }
  oleaje(p) { return p.z > 50 ? 0.7 : undefined; }
  paso(dt) {
    const { J, S } = this, p = S.paso_, ju = J.jug; this.flotan(dt); if (p < 3) this.persigue(dt);
    if (p === 0) { if (ju.p.z > 1 && !this.med) { this.med = true; if (!J.hitoDe(28)?.m) this.logra('a mitad del filo', { p: 0, m: 1 }); } if (ju.p.z > 35.5) { this.logra('el otero', { p: 1 }); this.pasa(1); J.hud.dialogo([['Euríloco', '¡Odiseo! ¡Salta! ¡Salta ya!', 1.8]]); } for (const q of J.guardias) if (q.pescador && q.vivo && q.estado === 'guion' && q.modo !== 'golpe') { const d = hyp(q.p.x - ju.p.x, q.p.z - ju.p.z); q.nota = d < (ju.agachado ? 3 : 4.6) ? (q.nota || 0) + dt : 0; if (q.nota > 0.5 && !J.guardias.some((g) => g !== q && g.pescador && g.vivo && g.estado === 'combate')) this.embiste(q); } }
    if (p === 1 && hyp(ju.p.x - REPISA.x, ju.p.z - REPISA.z) < 5) { this.logra('la nave, a un salto', { p: 2 }); this.pasa(2); }
    if (p === 3) this.enNave(dt); void OTERO; void SUBIDA;
  }
  enNave(dt) {
    const { J, S } = this, ju = J.jug; if (this.f === 'fin') return; this.tF += dt; this.tV = (this.tV || 0) + dt; this.fl = acerca(this.fl, 0, 4, dt);
    if (this.f === 'salta') { this.coloca(dt, false); const T = 0.72, u = Math.min(1, this.tF / T), q = this.pie(), a = this.a; ju.p.x = mezcla(a.x, q.x, u); ju.p.z = mezcla(a.z, q.z, u); ju.p.y = mezcla(a.y, q.y, u) + 3.4 * u * (1 - u); ju.caida = ju.p.y; ju.v.x = ju.v.y = ju.v.z = 0; ju.g += difAng(ju.g, Math.atan2(q.x - a.x, q.z - a.z)) * Math.min(1, dt * 6); if (u >= 1) { this.f = 'cuerda'; this.tF = 0; this.tV = 0; this.mira = 0.62; this.tomb = 0.14; J.son.toca('paso_madera', { vol: 1, tono: 0.7 }); J.son.toca('crujido', { vol: 0.7 }); ju.tiembla(0.10); J.hud.dialogo([['Euríloco', '¡La amarra! ¡Corta la amarra!', 1.6]]); S.texto(); } return; }
    if (this.f === 'cuerda' || this.f === 'tajo') { this.corta(dt); if (this.f !== 'rema') { this.coloca(dt, true); return; } }
    this.boga(dt); this.timon(dt); if (this.z < 76) this.x = limita(this.x, 1.5, 14); this.z += this.v * dt; if ((this.tR -= dt) <= 0 && this.z < FIN - 10 && this.arroja()) { this.tR = (4.6 + Math.random() * 1.2) / (J.dif.ritmo || 1); if (!this.av) { this.av = true; J.hud.aviso('¡Sombra en el agua! Apártate', 2); } } this.nadan(dt);
    if (this.z > MITAD && !this.mit) { this.mit = true; if (!J.hitoDe(28)?.m || J.hitoDe(28).p !== 3) this.logra('mar adentro', { p: 3, m: 1 }); } this.coloca(dt, true); if (Math.random() < dt * 3 * this.v) this.gotas(this.x + (Math.random() < 0.5 ? -1.5 : 1.5), this.z + L2 * 0.8); if (this.z > FIN) { this.f = 'fin'; S.accion = S.porte = null; document.body.classList.remove('bogando'); S.acaba(); }
  }
  pie() { const o = this.M.propia.g; o.updateMatrixWorld(true); return o.localToWorld(_v.set(...PIE)); }
  // La nave en su sitio, Odiseo a popa y las manos en la caña
  coloca(dt, fijo) {
    const { J, S, M } = this, o = M.propia.g, ju = J.jug, t = this.t, rema = this.f === 'rema'; this.tomb *= Math.exp(-1.3 * dt); o.position.set(this.x, -0.60 + 0.07 * Math.sin(t * 0.9), this.z); o.rotation.set(Math.sin(t * 0.8) * 0.018, limita(this.vx * 0.05, -0.28, 0.28), Math.sin(t * 0.65) * 0.03 + this.tomb * Math.cos(t * 3.1) - this.vx * 0.018, 'YXZ'); const u = this.b % 1, a = rema ? 1 : 0.1; o.remos.rotation.x = -0.07 * Math.cos(u * 2 * PI) * a; o.remos.position.z = 0.55 * Math.sin(u * 2 * PI) * a; o.updateMatrixWorld(true); if (!fijo) return;
    const p = this.pie(); ju.p.x = p.x; ju.p.y = p.y; ju.p.z = p.z; ju.caida = p.y; ju.v.x = ju.v.y = ju.v.z = 0; ju.bob = 0; if (this.tV < 2.4 && this.mira !== undefined) { ju.g += difAng(ju.g, this.mira) * (1 - Math.exp(-3.4 * dt)); if (this.tV < 1.4) ju.cab = acerca(ju.cab, rema ? -0.04 : -0.34, 3, dt); } if (!rema) return;
    const pon = (m, A, B) => { _w.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]); const l = _w.length(); m.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(Y, _w.divideScalar(l)); }, mB = (this.mB ||= new THREE.Matrix4()).copy(this.mS || o.matrixWorld), w = (q) => { const v = _v.set(...q).applyMatrix4(mB); return [v.x, v.y, v.z]; }, eje = (A, B) => { const c = w(A), b = w(B), d = b.map((v, i) => v - c[i]), l = Math.hypot(...d); return d.map((v) => v / l); }, en = (A, B, s) => A.map((v, i) => mezcla(v, B[i], s));
    const k = this.tim || 0, A = [0.98, 1.95, PIE[2] - 1.15], B = [PIE[0] - 0.17 + 0.16 * k, 2.43, PIE[2] + 0.60]; pon(this.cana, A, B); if (Math.cos(ju.g) > 0.25) S.porte = { f: { tipo: 'agarra', ocupa: true, max: 0.50, manos: () => [w(en(A, B, 0.84)), w(en(A, B, 0.985))], eje: () => { const d = eje(B, A); return [d, d]; } }, p: 0, t, fin: 0 }; else S.porte = { f: { tipo: 'agarra', ocupa: true, max: 0.5, manos: () => [w([-0.5, 1.9, PIE[2] - 0.8]), w([0.6, 1.9, PIE[2] - 0.8])], eje: () => [[1, 0, 0], [1, 0, 0]] }, p: 0, t, fin: 0 }; (this.mS ||= new THREE.Matrix4()).copy(o.matrixWorld);
  }
  texto(E) { const p = this.S.paso_, n = this.J.cuenta.naufragos || 0; if (p === 0) E('Corre a la nave', 'Por el filo, hasta el otero'); else if (p === 1) E('Baja a la repisa', 'No te pares'); else if (p === 2) E('Salta a la nave'); else if (this.f === 'cuerda') E('Corta la amarra', 'De un tajo'); else if (this.f === 'rema') E('Rema mar adentro', `Casco: ${this.casco} de 3 · A bordo: ${n}`); else E(''); }
  marcas(l, m) {
    const p = this.S.paso_, z = this.ju.p.z; if (p === 0) { const q = z < -14 ? [5.2, -8] : z < 8 ? [5.4, 14] : z < 24 ? [7, 30] : [OTERO.x, OTERO.z]; m(q[0], q[1], 2.2); } if (p === 1) { const q = z < 43.2 ? [23.2, 43.6] : this.ju.p.x > 21.5 && z < 53 ? [24.6, 53.6] : [REPISA.x, REPISA.z]; m(q[0], q[1], 2.2); } if (p === 2) l.push({ x: 7.4, y: 2.8, z: 58.0 }); if (p < 3 && this.r && !this.r.fuera) { const o = this.r.cabeza(); l.push({ x: o.x, y: o.y + 1.2, z: o.z, color: '#c4553c', sec: true }); }
    for (const q of this.J.guardias) if (q.pescador && q.vivo && hyp(q.p.x - this.ju.p.x, q.p.z - this.ju.p.z) < 34) { const o = q.cabeza(); l.push({ x: o.x, y: o.y + 1.1, z: o.z, color: q.estado === 'combate' ? '#c4553c' : '#cfd6c8', sec: true }); } if (this.f === 'rema') for (const f of this.nad) l.push({ x: f.p.x, y: 1.5, z: f.p.z });
  }
  medidor() { return this.f === 'rema' ? { tipo: 'compas', u: this.b % 1, fl: this.fl } : null; }
  fin() { const { J, M } = this; super.fin(); document.body.classList.remove('bogando'); const o = M.propia.g; o.remos.position.z = 0; o.remos.rotation.x = 0; o.position.set(M.propia.x, M.propia.y, M.propia.z); o.rotation.set(0, M.propia.giro, 0, 'YXZ'); this.S.accion = this.S.porte = null; if (J.jug.modo === 'guion') J.jug.modo = 'pie'; }
}
const REPISA_Y = 0.95; Peces.prototype.boga = Bogada.prototype.boga; Peces.prototype.timon = Bogada.prototype.timon;
