// Como peces: el filo del acantilado con el rey detrás, el salto a la nave, la amarra de un tajo y el puerto que se queda atrás.
// Las dos mitades van unidas. En el filo hay cuatro gigantes y cuatro lanzas, una para cada uno: huir o arriesgarse. El que siga
// en pie cuando saltes a la nave te tirará rocas en el mar. Huir sale más caro, pero siempre se puede: los de arriba se van quedando
// sin alcance de uno en uno, nunca tapan todo el paso, y cada naufragio afloja un poco el siguiente intento.
//  pasos: 0 el filo · 1 la bajada · 2 el salto · 3 la nave (cortar y remar)
import * as THREE from '../../vendor/three.min.js';
import { Etapa, PI, hyp, az } from './etapa.js';
import { Bogada } from './bogada.js';
import { Figurante } from './figurante.js';
import { hebras, TALA } from './faenas.js';
import { SUBIDA, OTERO, REPISA } from '../mundo/telepilo.js';
import { L2 } from '../mundo/nave.js';
import { limita, mezcla, suave, acerca, difAng } from '../nucleo/mates.js';

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), PIE = [0.40, 1.12, -L2 * 0.76], NORAY = [9.2, 59.6], FIN = 152, MITAD = 108, SALE = 60, CASCO = 4, TRIPA = 6;
// Los que pescan desde el filo: [x, z, modelo]
const FILO = [[1.9, -19, 'lestrigon'], [1.7, -3.5, 'lestrigonP'], [1.9, 12.5, 'lestrigonB'], [4.4, 27.5, 'lestrigon']];
// Una lanza para cada uno, clavada en el camino unos pasos antes
const LANZAS = [[3.6, -31.5], [5.6, -15.5], [5.4, 0.4], [6.2, 16.2]];
// Desde dónde tiran cuando la nave ya ha salido, hasta qué parte del recorrido llega cada uno, y cada cuánto cae una según cuántos queden
const PUESTOS = [[14.6, 41.6], [10.6, 38.6], [8.4, 35.6], [12.4, 42]], ALCANCE = [0.25, 0.45, 0.62, 0.80], CADA = [0, 4.8, 3.4, 2.5, 1.9, 1.5];
const BANCOS = [[-0.55, -3.4], [0.5, -2.1], [-0.5, 0.6], [0.55, 1.9], [-0.5, 3.1], [0.5, -0.4]], SITIOS = [[0.1, -4.4], [0.35, 4.3], [-0.3, 4.9], [0.0, 1.2]];
const NAUF = [4.5, -3.5, -8.5, -2, 5.5, 12, 6, -1.5, -8, 1.5].map((x, i) => [5.6 + x, 80 + i * 7.4]);
export class Peces extends Etapa {
  constructor(S) { super(S); this.v = 0; this.b = 0; this.bien = 0; this.fl = 0; this.f = ''; this.rem = []; this.nad = []; this.iN = 0; this.vx = 0; this.casco = CASCO; this.tomb = 0; this.lan = []; this.tir = []; this.cai = []; this.esf = 0; this.tEsf = 0; this.gi = 4; this.men = 0; }
  donde(h, p) { return p > 1 ? [11.4, 57.2, -PI / 2] : p > 0 ? [16.4, 39.9, 1.2] : [1.4, -43.5, 0.05]; }
  ini(h, p) {
    const { J, S, M } = this; M.propia.g.velas.visible = false; M.propia.g.remos.visible = true; J.jug.flechas = Math.max(J.jug.flechas, 18); this.n = { b: M.propia, i: 0 }; this.puerto(p > 2 ? 5 : p > 0 ? 3 : 0); this.gi = h?.gi ?? 4; this.men = h?.re || 0; this.puestas = p > 0;
    if (p < 3) { const n = M.puerto.noray, c = this.cabo = this.mia(M.alta.cabo(0.030, 14)); M.sitios.puerto.g.add(c.m); c.pon({ x: n[0], y: n[1] + 0.10, z: n[2] }, { x: 6.86, y: 0.76, z: 59.6 }, 0.28, 0); }
    if (p < 1) { FILO.forEach((o, i) => this.pescador(...o, i)); LANZAS.forEach((o, i) => this.clava(...o, i)); }
    if (p < 3) this.rey(p > 1 ? [24.4, 54.2] : p ? [9.5, 34.5] : [0.4, -53.5], p); this.tripula();
    if (p === 0) { J.cuenta.filo = 0; J.hud.pista('corre', true); J.luego(5.2, () => S.et === this && S.paso_ === 0 && J.hud.aviso('Aquí no se guarda hasta que saltes a la nave', 3.4)); } if (p === 3) this.zarpa(h?.m ? 1 : 0);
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
    const { S, J } = this, arp = modelo === 'lestrigonP', [q] = S.nace([{ tipo: 'lestrigon', modelo, s: (i * 0.41) % 1, x, z, g: -PI / 2, clave: 'p', arpon: arp }]); q.posa('libre'); q.tT = 0.6 + i * 0.7; q.pescador = true; q.iF = i; q.pon('quieto', { g: -PI / 2 });
    q.alAcabar = () => { if (q.estado !== 'guion' || !q.vivo) return false; q.pon('quieto', { g: -PI / 2 }); q.ani.postura('libre'); q.tT = this.cerca(q) ? 0.7 + Math.random() * 0.5 : 1.4 + Math.random() * 1.6; return true; };
    q.control = (o, dt) => {
      if (q.estado !== 'guion' || !q.vivo) return; if (q.modo === 'golpe' && !q.hizo) { /* sopesa la roca, buscando nave: es el momento de la lanza */ if (this.cerca(q) && q.sop > 0 && q.ani.t > (arp ? 0.48 : 0.56)) { if (!this.enVuelo()) q.sop -= dt; q.ani.t -= dt * q.ani.vel; } return; } if (q.modo !== 'quieto') return; if (this.cerca(q)) q.tT = Math.min(q.tT, 1.1); if ((q.tT -= dt) > 0) return; q.sop = 1.5;
      const n = this.presa(), b = { p: { x: n.u.x + az(3), y: 0, z: n.u.z + az(3) }, yo: 0.3, ojos: () => 1.2 }; b.fin = (s) => this.golpeNave(n, s); if (arp) { q.arma.visible = true; b.p.y = -0.6; const v = q.arpon; q.arpon = (k) => { q.arpon = v; q.arpon(k); J.luego(0.7, () => S.et === this && this.golpeNave(n, { x: b.p.x, z: b.p.z })); }; q.golpea('arroja', b); q.tT = 3; } else q.golpea('cicArroja', b);
    };
    q.diana = () => (q.vivo ? (q.modo === 'golpe' && !q.hizo && (q.ac === 'cicArroja' || q.ac === 'arroja') ? 1 : 0) : -1);
    const bu = q.bultos; q.bultos = () => { const l = bu.call(q); if (q.diana() === 1) for (const b of l) if (b.h < 3) b.r = 0.74; return l; };
    q.alMorir = () => { this.gi = this.enPie(); J.cuenta.filo = (J.cuenta.filo || 0) + 1; const n = this.gi; J.hud.hecho('lanza6'); J.hud.aviso(n ? `Uno menos en el mar. Quedan ${n}` : 'Los cuatro han caído: solo queda el rey', 2.4); S.texto(); };
    q.alFlecha = (op, d) => { if (this.traspasa(q, op)) return true; const o = op.p || q.cabeza(); J.fx.sangre(o.x, o.y, o.z, 0.3, 0.4, 0, 7); q.gasta(op.lanza ? 26 : d * 0.10, !op.de); return true; };
    q.alProvocar = (op, d, px, pz) => { if (op.flecha && this.traspasa(q, op)) return; q.estado = 'combate'; if (d) q.recibe(d, px, pz, op); if (q.vivo && q.estado === 'combate') this.embiste(q); }; return q;
  }
  cerca(q) { const p = this.J.jug.p; return hyp(q.p.x - p.x, q.p.z - p.z) < 19; }
  // Con la lanza ya en el aire, la roca espera: cuenta el momento en que se suelta, no el de llegada
  enVuelo() { const { J } = this; return (J.jug.at && J.jug.arma === 'lanza') || J.flechas.l.some((f) => f.n === 'lanza' && f.e === 1 && !f.de && f.dano > 0); }
  enPie() { return this.J.guardias.filter((g) => g.pescador && g.vivo).length; }
  // La lanza, con la roca en alto o en la cabeza, lo tumba. En otro momento, o con flechas, solo lo enfada
  traspasa(q, op) { if (!op.lanza || op.de || !(op.cab || q.diana() === 1)) return false; if (q.pena && q.modo === 'golpe' && !q.hizo) q.rocaEncima(true); else { this.J.gloria(40, 'De una lanzada'); this.J.frena(0.22); q.muere({ dx: -0.9, dz: 0.4, f: 1.1, baja: 1.2 }, {}); } return true; }
  // Las lanzas del camino. La que se arroja, se parte: una oportunidad por gigante
  clava(x, z, i) { const { J } = this, y = J.col.suelo(x, z, 40, 0.1, 60), f = J.flechas.dispara('lanza', x, y + 0.98, z, 0.16, -1, 0.10, 1, 0, null); J.flechas.orienta(f); f.e = 2; f.t = 0; f.puesta = true; this.lan.push({ i, f, x, z, y, e: 0 }); }
  lanzas() {
    const { J } = this, ju = J.jug; for (const l of this.lan) if (l.e === 0 && (l.f.e !== 2 || l.f.n !== 'lanza' || !l.f.puesta)) { l.e = 1; J.hud.visto('corre'); J.hud.fija('lanza6'); }
    for (const f of J.flechas.l) if (f.n === 'lanza' && f.e && f.puesta && !this.lan.some((l) => l.f === f && l.e === 0)) f.puesta = false;
    for (const f of J.flechas.l) if (f.n === 'lanza' && f.e === 2 && !f.puesta && !f.de && f.dano > 0 && !f.arpon && (!f.gu || !f.rota)) { if (f.rota) continue; f.rota = true; const q = f.gu; if (q && !q.vivo) continue; hebras(J, f.p, 18, 1.6); J.son.toca('crujido', { x: f.p.x, y: f.p.y, z: f.p.z, vol: 0.9, tono: 1.5 }); if (!q) J.flechas.recoge(f); J.hud.aviso(q ? 'Solo lo has enfadado. Esa lanza ya no sirve' : 'Has fallado, y la lanza se ha partido', 2.4); if (!q) for (const g of J.guardias) if (g.pescador && g.vivo && g.estado === 'guion' && hyp(g.p.x - ju.p.x, g.p.z - ju.p.z) < 16) { this.embiste(g); break; } }
    for (const f of J.flechas.l) if (f.n === 'lanza' && f.e !== 2) f.rota = false;
  }
  embiste(q) { if (q.modo !== 'rodilla') { q.pelea(); q.ruge(0.8, 1.1); } else { q.estado = 'combate'; q.det = 1; } q.bl = this.ju; q.tBl = 9; this.S.texto(); }
  // ------------------------------------------------------------ el rey: no se cansa. A buen paso no te alcanza; parado, sí
  rey([x, z], p) { const { S, J } = this, [q] = S.nace([{ tipo: 'antifates', x, z, g: 0, clave: 'r' }]); this.r = q; S.pol = q; q.pelea(); q.bl = J.jug; q.tBl = 1e9; q.cd = p ? 2.5 : 1.6; q.elige = () => { q.bl = J.jug; }; J.luego(0.5, () => S.et === this && q.ruge(1, 0.85, 1.5)); return q; }
  persigue(dt) {
    const { J, S } = this, q = this.r, ju = J.jug, p = S.paso_; if (!q || q.fuera) return; const d = hyp(q.p.x - ju.p.x, q.p.z - ju.p.z), k = J.dif.ritmo || 1; const lu = p === 0 && J.guardias.some((g) => g.pescador && g.vivo && g.p.z > ju.p.z - 3 && hyp(g.p.x - ju.p.x, g.p.z - ju.p.z) < 19); q.k.corre = d > 17 ? 6.4 : d > 9 ? (lu ? 3.3 : 4.7) * k : (lu ? 3.0 : 3.5) * k; q.puede.arroja = !lu && d > 11 && p < 2;
    if (p === 1 && q.p.z > 33 && ju.p.z > 47 && q.modo === 'caza' && !this.alto) { this.alto = true; q.estado = 'guion'; q.camina([[15.5, 41.2]], 5, () => { q.pon('quieto', {}); q.tT = 0.2; }, { postura: 'cicCaza' }); q.alAcabar = () => { if (!this.alto) return false; q.pon('quieto', {}); q.tT = 0.9 / k; return true; }; q.control = (o, t) => { if (!this.alto || q.modo !== 'quieto' || (q.tT -= t) > 0) return; q.golpea('cicArroja', { p: { x: ju.p.x + ju.v.x * 1.3 + az(1.4), y: ju.p.y, z: ju.p.z + ju.v.z * 1.3 + az(1.4) }, ojos: () => ju.p.y + 1, yo: ju.p.y }); }; q.alProvocar = (op, da, x, z) => { q.estado = 'combate'; q.recibe(da || 0, x, z, op); if (q.estado === 'combate' && q.modo !== 'rodilla' && q.vivo) q.estado = 'guion'; }; S.di('alto', ['Odiseo', '¡Desde arriba! ¡Pégate a la pared!', 1.8]); }
  }
  baja() { const q = this.r; if (!q) return; this.alto = false; q.control = null; q.alAcabar = null; if (q.p.z < 45) { const [x, z] = [22.6, 44.2]; q.p.x = x; q.p.z = z; q.p.y = this.S.suelo(x, z); } q.estado = 'guion'; q.camina([[24.6, 47], [25.6, 50.6], [23.6, 54.4], [18.6, 57.2], [13.4, 58.2]], 4.6, () => { q.pon('quieto', { g: 0 }); q.enRepisa = true; q.ruge(1, 0.85, 1.4); }, { postura: 'cicCaza' }); }

  // ------------------------------------------------------------ la nave
  tripula() {
    const { J, S, M } = this, g = M.propia.g; this.rem = BANCOS.slice(0, J.cal.rango < 1 ? 4 : 6).map(([x, z], i) => { const f = new Figurante(J, i % 3 === 1 ? 'griegoB' : 'griego', { x, y: 0.30, z, g: PI, pose: 'remaA', padre: g }); f.ani.miradaV = -0.2; S.gente.push(f); return f; }); const e = this.eur = new Figurante(J, 'griegoB', { x: 0.15, y: 0.45, z: 4.6, g: PI, pose: 'libre', padre: g }); S.gente.push(e); for (let i = 0; i < Math.min(this.men, this.rem.length - 1); i++) this.pierde();
    if (!this.cana) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 1, 10), new THREE.MeshStandardMaterial({ color: 0x7a5c3c, roughness: 0.85 })); m.castShadow = true; m.frustumCulled = false; g.add(m); this.cana = m; m.visible = false; this.mia({ quita: () => { g.remove(m); m.geometry.dispose(); m.material.dispose(); } }); }
  }
  salta() {
    const { J, S, M } = this, ju = J.jug; ju.modo = 'guion'; ju.agachado = false; ju.tirando = false; ju.at = null; if (ju.arma !== 'espada') ju.cambia('espada'); this.a = { x: ju.p.x, y: ju.p.y, z: ju.p.z }; this.f = 'salta'; this.tF = 0; S.accion = null; J.son.toca('grunido', { vol: 0.6 }); this.x = M.propia.x; this.z = M.propia.z; this.g0 = 0; this.gi = this.puestas ? this.gi : this.enPie(); this.men = 0; J.hund = 0; J.hud.hecho('corre'); this.logra('a bordo', { p: 3, gi: this.gi, re: 0 }); this.pasa(3); this.baja();
  }
  zarpa(m) {
    const { J, S, M } = this, ju = J.jug; if (this.cabo) this.cabo.ve = false; document.body.classList.add('bogando'); this.f = 'rema'; this.tF = 0; this.mira = 0; this.tV = m ? 1.5 : 0; this.tR = 3.4; ju.modo = 'guion'; ju.vida = Math.max(ju.vida, 70); if (ju.arma !== 'espada') ju.cambia('espada'); this.cana.visible = true; this.x ??= M.propia.x; this.z = m ? MITAD : this.z ?? M.propia.z; this.v = 1.4;
    if (!this.r) { const q = this.rey([13.2, 57.8], 3); q.estado = 'guion'; q.pon('quieto', { g: 0 }); q.enRepisa = true; } this.r.alProvocar = null; for (const g of [...J.guardias]) if (g.pescador) { J.guardias.splice(J.guardias.indexOf(g), 1); g.quita(); }
    if (!this.tir.length) this.apostan(); while (this.iN < NAUF.length && NAUF[this.iN][1] < this.z + 8) this.iN++; J.son.bucle('mar', 0.9); J.hud.fija('timon6'); J.luego(9, () => S.et === this && this.f === 'rema' && J.hud.pista('boga6', true)); J.luego(20, () => S.et === this && this.f === 'rema' && J.hud.pista('naufrago', true));
    if (!m) { this.logra('lejos del puerto', { p: 3, gi: this.gi, re: this.men }); J.hud.dialogo([['Odiseo', this.gi > 2 ? '¡Remad! ¡Los tenemos a todos encima!' : this.gi ? '¡Remad! ¡Remad o acabáis como ellos!' : '¡Remad! ¡Ya solo nos sigue el rey!', 2.4]]); } S.texto();
  }
  // Los que quedaron en pie se apostan en lo alto. Cada uno llega hasta un punto del mar; el rey, hasta el final
  apostan() {
    const { J, S } = this, n = this.gi, l = PUESTOS.slice(0, n).map(([x, z], i) => { const [q] = S.nace([{ tipo: 'lestrigon', modelo: ['lestrigonB', 'lestrigon', 'lestrigonP', 'lestrigonB'][i], s: 0.2 + 0.23 * i, x, z, g: 0, clave: 'o' }]); q.posa('libre'); q.pon('quieto', { g: 0 }); q.alProvocar = null; q.hasta = ALCANCE[ALCANCE.length - n + i]; return q; });
    this.r.hasta = 9; this.tir = [this.r, ...l]; for (const q of this.tir) { q.op.pena = 1.5; q.alAcabar = () => { q.pon('quieto', { g: 0 }); q.ani.postura('libre'); return true; }; } void J;
  }
  get lleva() { return (this.z - SALE) / (FIN - SALE); }
  tiran() { const u = this.lleva; for (const q of this.tir) if (!q.corto && u > q.hasta) { q.corto = true; q.ruge?.(0.7, 1.1); this.J.hud.aviso('A uno ya no le llegan las rocas', 1.8); this.J.gloria(8); } return this.tir.filter((q) => !q.corto && q.vivo); }
  hombres() { return TRIPA - this.men + (this.J.cuenta.naufragos || 0); }
  // Una roca, un hombre
  pierde() { const f = this.rem.pop(), l = this.S.gente; if (!f) return; const i = l.indexOf(f); if (i >= 0) l.splice(i, 1); f.quita(); }
  corta(dt) {
    const { J, S, M } = this, E = J.ent, n = M.puerto.noray, P = { x: 7.4, y: 0.88, z: 59.6 }; if (this.f === 'cuerda') { S.accion = { texto: 'Cortar la amarra' }; if (E.pulsa('usar') || E.pulsa('atacar')) { this.f = 'tajo'; this.tF = 0; S.accion = null; } }
    if (this.f === 'tajo') { S.porte = { f: { tipo: 'tala', ocupa: true, punto: () => P }, p: 0, t: this.tF, fin: suave(TALA * 0.8, TALA, this.tF) }; if (!this.dado && this.tF > TALA * 0.655) { this.dado = true; J.son.toca('cuerda', { vol: 1, tono: 1.3 }); J.son.toca('crujido', { vol: 0.7, tono: 1.3 }); hebras(J, P, 40, 2.2); J.jug.tiembla(0.08); J.frena(0.1); J.gloria(20, 'De un tajo'); } if (this.tF > TALA) { S.porte = null; this.zarpa(0); return; } }
    if (this.cabo) { if (this.dado) { const u = suave(0, 0.5, this.tF - TALA * 0.655); this.cabo.pon({ x: n[0], y: n[1] + 0.10, z: n[2] }, { x: mezcla(6.86, 9.0, u), y: mezcla(0.76, -0.4, u), z: 59.6 }, 0.2 + 0.4 * u, 0); } else this.cabo.pon({ x: n[0], y: n[1] + 0.10, z: n[2] }, { x: 6.86, y: 0.76, z: 59.6 }, 0.10, 0.01); }
  }
  // La roca que va a la nave: su sombra corre por el agua. Entre dos que caen casi a la vez siempre cabe la nave
  arroja() {
    const l = this.tiran().filter((q) => q.modo === 'quieto' && (q !== this.r || q.enRepisa)); if (!l.length) return false; const q = l[Math.floor(Math.random() * l.length)], T = 0.92 / (this.J.dif.ritmo || 1) + limita(hyp(this.x - q.p.x, this.z + 8 - q.p.z) / 17, 0.75, 2.6), t = this.t + T, pr = !this.av; let x = this.x + this.vx * 1.4 + az(3), z = this.z + this.v * T + az(5); if (pr) x = this.x + (this.x > 8 ? -5.4 : 5.4); /* la primera no da: enseña la sombra */
    this.cai = this.cai.filter((c) => c.t > this.t); for (const c of this.cai) { const d = x - c.x; if (Math.abs(c.t - t) < 2.1 && Math.abs(c.z - z) < 2 * L2 + 4 && Math.abs(d) > 0.8 && Math.abs(d) < 6.6) x = c.x + (Math.abs(d) < 3 ? Math.sign(d) * 0.6 : Math.sign(d) * 6.8); }
    this.cai.push({ x, z, t }); this.aro(x, z, T); q.golpea('cicArroja', { p: { x, y: 0, z }, ojos: () => 1, yo: 0.1, fin: (b) => this.cae(b) }); return true;
  }
  // Dónde va a caer: un aro de fuego en el agua que se cierra hasta el golpe
  aro(x, z, T) {
    const A = this.aros ||= []; let a = A.find((q) => !q.m.visible); if (!a) { const m = new THREE.Group(), g = new THREE.RingGeometry(2.25, 2.60, 56), d = new THREE.CircleGeometry(2.25, 40), mat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, fog: false }), f = [new THREE.Mesh(d, mat(0x120a08, 0.5)), new THREE.Mesh(g, mat(0xff7a30, 0.95)), new THREE.Mesh(g, mat(0xffc070, 0.8))]; f.forEach((o, i) => { o.rotation.x = -PI / 2; o.position.y = 0.02 * i; o.renderOrder = 3 + i; o.frustumCulled = false; m.add(o); }); this.M.escena.add(m); a = { m, f }; A.push(a); this.mia({ quita: () => { this.M.escena.remove(m); g.dispose(); d.dispose(); for (const o of f) o.material.dispose(); } }); }
    a.t = 0; a.T = T; a.m.visible = true; a.m.position.set(x, 0.42, z);
  }
  laten(dt) { for (const a of this.aros || []) { if (!a.m.visible) continue; a.t += dt; const u = Math.min(1, a.t / a.T), [d, g, c] = a.f; if (a.t > a.T + 0.15) { a.m.visible = false; continue; } d.material.opacity = 0.15 + 0.60 * u; g.material.opacity = 0.55 + 0.40 * Math.abs(Math.sin(a.t * (3 + 7 * u))); const e = mezcla(2.5, 1, u); c.scale.set(e, e, 1); c.material.opacity = 0.75 * suave(0, 0.15, u); } }
  // Hacia dónde apartarse, solo hasta que se ha hecho una vez
  salida() { if (this.J.hud.hechas.has('timon6')) return 0; const c = this.cai.find((o) => o.t > this.t && Math.abs(o.x - this.x) < 3 && Math.abs(o.z - (this.z + this.v * (o.t - this.t))) < L2 + 2.5); if (!c) return 0; const e = this.x >= c.x ? 1 : -1, libre = (x) => (this.z > 74 || (x > 1.6 && x < 13.8)) && !this.cai.some((o) => o !== c && o.t > this.t && Math.abs(o.t - c.t) < 2.4 && Math.abs(o.x - x) < 2.9); return libre(c.x + e * 3) || !libre(c.x - e * 3) ? e : -e; }
  cae(b) {
    const { J } = this, ju = J.jug, dx = b.x - this.x, dz = b.z - this.z, d = hyp(dx, dz); this.salpica(b.x, b.z, 120, 1); J.son.toca('chapoteo', { x: b.x, y: 0, z: b.z, vol: 1, tono: 0.42, ref: 16, max: 200 }); ju.tiembla(0.16 * suave(26, 4, d)); this.tomb += suave(22, 4, d) * (dx > 0 ? 1 : -1) * 0.20; if (this.f !== 'rema') return;
    if (Math.abs(dx) < 2.4 && Math.abs(dz) < L2 + 0.7) {
      this.casco--; this.men++; J.cuenta.casco = (J.cuenta.casco || 0) + 1; J.son.toca('crujido', { vol: 1, tono: 0.6 }); J.son.toca('derrumbe', { vol: 0.6, tono: 1.2 }); J.son.toca('grunido', { vol: 1, tono: 1.2 }); ju.tiembla(0.3); this.v *= 0.5; this.pierde(); this.salpica(b.x, b.z, 30, 0.6); for (let i = 0; i < 30; i++) J.fx.una(b.x + az(1.5), 1, b.z + az(1.5), az(6), 3 + Math.random() * 4, az(6), 1.2, 0.03 + Math.random() * 0.05, 0.30, 0.20, 0.12, 0.95, 9.8);
      if (this.casco <= 0) { J.hund = (J.hund || 0) + 1; J.finDe = 'La nave se ha ido a pique'; this.S.accion = this.S.porte = null; ju.modo = 'pie'; ju.tInv = 0; ju.bloquea = false; ju.hiere(999, null, 'caida'); this.f = 'fin'; return; } J.hud.aviso('La roca se ha llevado a un hombre', 2); this.S.texto();
    } else { if (this.giro > 0.5) J.hud.hecho('timon6'); if (d < 9) J.hud.aviso('¡Por poco!', 1); }
  }
  // Los remeros reman solos, al compás del tambor. El botón les pide un esfuerzo; luego tienen que recobrar el aliento
  boga(dt) {
    const { J, S } = this, E = J.ent, antes = this.b; this.b += dt / (this.esf > 0 ? 0.95 : 1.45); const u = this.b % 1; if (Math.floor(this.b) !== Math.floor(antes)) { J.son.toca('tambor', { vol: 0.7, tono: this.esf > 0 ? 1.3 : 1.1 }); J.son.toca('chapoteo', { vol: 0.5, tono: 0.8 }); }
    this.esf -= dt; this.tEsf -= dt; const listo = this.tEsf <= 0; S.accion = { texto: listo ? '¡Más fuerte!' : 'Recobran el aliento' }; if (listo && !J.bloqueo && (E.pulsa('usar') || E.pulsa('atacar'))) { this.esf = 1.7; this.tEsf = 5.2; J.hud.visto('boga6'); J.son.toca('grunido', { vol: 0.6, tono: 0.9 }); J.jug.tiembla(0.02); }
    this.v = acerca(this.v, this.esf > 0 ? 4.4 : 2.4, this.esf > 0 ? 3 : 1.4, dt); const w = u < 0.45; if (w !== this.rA) { this.rA = w; for (const f of this.rem) f.ani.postura(w ? 'remaB' : 'remaA'); if (w) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) this.gotas(this.x + s * 3.6, this.z - 3 + i * 2); }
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
    if (p === 0) { this.lanzas(); if (ju.p.z > 35.5) { this.pasa(1); J.hud.hecho('corre'); J.hud.dialogo([['Euríloco', '¡Odiseo! ¡Salta! ¡Salta ya!', 1.8]]); } for (const q of J.guardias) if (q.pescador && q.vivo && q.estado === 'guion' && q.modo !== 'golpe') { const d = hyp(q.p.x - ju.p.x, q.p.z - ju.p.z); q.nota = d < (ju.agachado ? 3 : 4.6) ? (q.nota || 0) + dt : 0; if (q.nota > 0.5 && !J.guardias.some((g) => g !== q && g.pescador && g.vivo && g.estado === 'combate')) this.embiste(q); } }
    if (p === 1 && hyp(ju.p.x - REPISA.x, ju.p.z - REPISA.z) < 5) this.pasa(2);
    if (p === 3) this.enNave(dt); void OTERO; void SUBIDA;
  }
  enNave(dt) {
    const { J, S } = this, ju = J.jug; if (this.f === 'fin') return; this.tF += dt; this.tV = (this.tV || 0) + dt; 
    if (this.f === 'salta') { this.coloca(dt, false); const T = 0.72, u = Math.min(1, this.tF / T), q = this.pie(), a = this.a; ju.p.x = mezcla(a.x, q.x, u); ju.p.z = mezcla(a.z, q.z, u); ju.p.y = mezcla(a.y, q.y, u) + 3.4 * u * (1 - u); ju.caida = ju.p.y; ju.v.x = ju.v.y = ju.v.z = 0; ju.g += difAng(ju.g, Math.atan2(q.x - a.x, q.z - a.z)) * Math.min(1, dt * 6); if (u >= 1) { this.f = 'cuerda'; this.tF = 0; this.tV = 0; this.mira = 0.62; this.tomb = 0.14; J.son.toca('paso_madera', { vol: 1, tono: 0.7 }); J.son.toca('crujido', { vol: 0.7 }); ju.tiembla(0.10); J.hud.dialogo([['Euríloco', '¡La amarra! ¡Corta la amarra!', 1.6]]); S.texto(); } return; }
    if (this.f === 'cuerda' || this.f === 'tajo') { this.corta(dt); if (this.f !== 'rema') { this.coloca(dt, true); return; } }
    this.boga(dt); this.timon(dt); this.giro = Math.max((this.giro || 0) - dt * 0.12, Math.abs(this.tim || 0)); this.x = this.z < 76 ? limita(this.x, 1.5, 14) : limita(this.x, -12, 24); this.z += this.v * dt; if ((this.tR -= dt) <= 0 && this.z < FIN - 10 && this.arroja()) { this.tR = CADA[this.tiran().length] * (0.88 + 0.24 * Math.random()) * (1 + 0.20 * Math.min(4, J.hund || 0)) / (J.dif.ritmo || 1); if (!this.av) { this.av = true; J.hud.aviso('¡Roca! Aparta la nave del aro', 2); } } this.laten(dt); this.nadan(dt);
    if (this.z > MITAD && !this.mit) { this.mit = true; if (!J.hitoDe(28)?.m || J.hitoDe(28).p !== 3) this.logra('mar adentro', { p: 3, m: 1, gi: this.gi, re: this.men }); } this.coloca(dt, true); if (Math.random() < dt * 3 * this.v) this.gotas(this.x + (Math.random() < 0.5 ? -1.5 : 1.5), this.z + L2 * 0.8); if (this.z > FIN) { this.f = 'fin'; S.accion = S.porte = null; document.body.classList.remove('bogando'); const n = this.hombres(); J.cuenta.hombres = n; J.gloria(10 * n, `Salís ${n} con vida`); S.acaba(); }
  }
  pie() { const o = this.M.propia.g; o.updateMatrixWorld(true); return o.localToWorld(_v.set(...PIE)); }
  // La nave en su sitio, Odiseo a popa y las manos en la caña
  coloca(dt, fijo) {
    const { J, S, M } = this, o = M.propia.g, ju = J.jug, t = this.t, rema = this.f === 'rema'; this.tomb *= Math.exp(-1.3 * dt); o.position.set(this.x, -0.60 + 0.07 * Math.sin(t * 0.9), this.z); o.rotation.set(Math.sin(t * 0.8) * 0.018, limita(this.vx * 0.05, -0.28, 0.28), Math.sin(t * 0.65) * 0.03 + this.tomb * Math.cos(t * 3.1) - this.vx * 0.018, 'YXZ'); const u = this.b % 1, a = rema ? 1 : 0.1; o.remos.rotation.x = -0.07 * Math.cos(u * 2 * PI) * a; o.remos.position.z = 0.55 * Math.sin(u * 2 * PI) * a; o.updateMatrixWorld(true); if (!fijo) return;
    const p = this.pie(); ju.p.x = p.x; ju.p.y = p.y; ju.p.z = p.z; ju.caida = p.y; ju.v.x = ju.v.y = ju.v.z = 0; ju.bob = 0; if (this.tV < 2.4 && this.mira !== undefined) { ju.g += difAng(ju.g, this.mira) * (1 - Math.exp(-3.4 * dt)); if (this.tV < 1.4) ju.cab = acerca(ju.cab, rema ? -0.04 : -0.34, 3, dt); } if (!rema) return;
    const pon = (m, A, B) => { _w.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]); const l = _w.length(); m.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(Y, _w.divideScalar(l)); }, mB = (this.mB ||= new THREE.Matrix4()).copy(this.mS || o.matrixWorld), w = (q) => { const v = _v.set(...q).applyMatrix4(mB); return [v.x, v.y, v.z]; }, eje = (A, B) => { const c = w(A), b = w(B), d = b.map((v, i) => v - c[i]), l = Math.hypot(...d); return d.map((v) => v / l); }, en = (A, B, s) => A.map((v, i) => mezcla(v, B[i], s));
    const k = this.tim || 0, A = [0.98, 1.95, PIE[2] - 1.15], B = [PIE[0] - 0.17 + 0.16 * k, 2.43, PIE[2] + 0.60]; pon(this.cana, A, B); if (Math.cos(ju.g) > 0.25) S.porte = { f: { tipo: 'agarra', ocupa: true, max: 0.50, manos: () => [w(en(A, B, 0.84)), w(en(A, B, 0.985))], eje: () => { const d = eje(B, A); return [d, d]; } }, p: 0, t, fin: 0 }; else S.porte = { f: { tipo: 'agarra', ocupa: true, max: 0.5, manos: () => [w([-0.5, 1.9, PIE[2] - 0.8]), w([0.6, 1.9, PIE[2] - 0.8])], eje: () => [[1, 0, 0], [1, 0, 0]] }, p: 0, t, fin: 0 }; (this.mS ||= new THREE.Matrix4()).copy(o.matrixWorld);
  }
  texto(E) { const p = this.S.paso_; if (p === 0) { const k = this.enPie(); E(k ? 'Huye a la nave, o derríbalos' : 'Corre a la nave', k ? `En pie: ${k} de 4. Cada uno te tirará rocas en el mar` : 'Arriba no queda ninguno'); } else if (p === 1) E('Baja a la repisa', 'No te pares'); else if (p === 2) E('Salta a la nave'); else if (this.f === 'cuerda') E('Corta la amarra', 'De un tajo'); else if (this.f === 'rema') E('Rema mar adentro', `Casco: ${this.casco} de ${CASCO} · Hombres: ${this.hombres()}`); else E(''); }
  marcas(l, m) {
    const p = this.S.paso_, z = this.ju.p.z; if (p === 0) { const q = z < -14 ? [5.2, -8] : z < 8 ? [5.4, 14] : z < 24 ? [7, 30] : [OTERO.x, OTERO.z]; m(q[0], q[1], 2.2); } if (p === 1) { const q = z < 43.2 ? [23.2, 43.6] : this.ju.p.x > 21.5 && z < 53 ? [24.6, 53.6] : [REPISA.x, REPISA.z]; m(q[0], q[1], 2.2); } if (p === 2) l.push({ x: 7.4, y: 2.8, z: 58.0 }); if (p < 3 && this.r && !this.r.fuera) { const o = this.r.cabeza(); l.push({ x: o.x, y: o.y + 1.2, z: o.z, color: '#c4553c', sec: true }); }
    for (const q of this.J.guardias) if (q.pescador && q.vivo && hyp(q.p.x - this.ju.p.x, q.p.z - this.ju.p.z) < 34) { const o = q.cabeza(); l.push({ x: o.x, y: o.y + 1.1, z: o.z, color: q.diana() === 1 ? '#ffc93a' : q.estado === 'combate' ? '#c4553c' : '#cfd6c8', sec: q.diana() !== 1 }); } if (p === 0) { const lz = this.ju.arma === 'lanza' ? null : this.lan.find((o) => o.e === 0 && o.z > z - 3 && this.J.guardias.some((g) => g.iF === o.i && g.vivo)); if (lz) l.push({ x: lz.x, y: lz.y + 2.3, z: lz.z, color: '#9fd0f0' }); } if (this.f === 'rema') for (const f of this.nad) l.push({ x: f.p.x, y: 1.5, z: f.p.z });
  }
  // Cinco figuras: el rey y los cuatro del acantilado. 1 en pie, 0 en el suelo, 2 sin alcance
  medidor() {
    const p = this.S.paso_, l = [1]; if (this.f === 'rema') for (let i = 0; i < 4; i++) l.push(i >= this.gi ? 0 : this.tir[i + 1]?.corto ? 2 : 1); else if (p < 1) { l.length = 1; for (let i = 0; i < 4; i++) l.push(this.J.guardias.some((g) => g.iF === i && g.vivo) ? 1 : 0); } else for (let i = 0; i < 4; i++) l.push(i < this.gi ? 1 : 0);
    return { tipo: 'gigantes', l, esq: this.f === 'rema' ? this.salida() * (Math.cos(this.ju.g) >= 0 ? -1 : 1) : 0 };
  }
  fin() { const { J, M } = this; super.fin(); document.body.classList.remove('bogando'); const o = M.propia.g; o.remos.position.z = 0; o.remos.rotation.x = 0; o.position.set(M.propia.x, M.propia.y, M.propia.z); o.rotation.set(0, M.propia.giro, 0, 'YXZ'); this.S.accion = this.S.porte = null; if (J.jug.modo === 'guion') J.jug.modo = 'pie'; }
}
const REPISA_Y = 0.95; Peces.prototype.timon = Bogada.prototype.timon;
