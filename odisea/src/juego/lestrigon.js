// Los lestrigones del canto sexto: gigantes de cuatro metros. Son de la hechura del cíclope, pero a estos sí se les derriba.
//  · Las piernas: a golpes o a flechazos doblan la rodilla, y con la cabeza a tu altura se acaba el trabajo.
//  · La roca: mientras la levantan, una flecha en el brazo o en la cara y se les cae encima.
//  · El arpón: vuela recto y hondo; si se clava en el suelo, se arranca y se devuelve.
// Antífates es otra cosa: no hay quien lo tumbe. Se le frena, y se corre.
import * as THREE from '../../vendor/three.min.js';
import { Polifemo } from './polifemo.js';
import { iluminaPersonaje } from './guardia.js';
import { creaPersonaje } from '../personajes/modelo.js';
import { cuelga, sigueManos } from '../personajes/armas.js';
import { ACCIONES } from '../personajes/animacion.js';
import { Caida, ArmaSuelta } from '../personajes/caida.js';
import { REPOSO } from '../personajes/esqueleto.js';
import { difAng } from '../nucleo/mates.js';

const az = (k) => (Math.random() - 0.5) * k, hyp = Math.hypot, _v = new THREE.Vector3();
export const TALLA = 2.32;
export class Lestrigon extends Polifemo {
  ficha(op) { return { tam: op.tam || TALLA * (0.96 + 0.09 * (op.s ?? Math.random())), tipo: 'lestrigon', nombre: op.nombre || 'Lestrigón', k: { vida: 92, cabeza: 54, corre: 3.9, fuerza: 0.60, testa: 0.40 } }; }
  hazCuerpo(op) { const per = creaPersonaje(op.modelo || 'lestrigon', { detalle: this.J.cal.detalle, sombra: true }); per.raiz.scale.setScalar(this.E); return per; }
  constructor(J, op = {}) {
    super(J, { pena: 0.62, pose: 'libre', ...op }); this.ani.puedeCaer = true; this.gCab = 0; this.puede.arroja = !op.arpon; if (op.arpon) { this.arma = cuelga(this.per, 'lanza', 1); this.tArp = 0; } sigueManos(this.per);
  }
  sueloEn(x, z, y) { return this.J.col.suelo(x, z, y, 0.1, 0.6); }
  postural() { return this.arma?.visible ? 'lanzaGuardia' : 'cicCaza'; }
  luces(dt) { iluminaPersonaje(this.J, this, dt); }
  suena(n, vol = 1, tono = 1, o) { super.suena(n, vol * 0.85, tono * (n === 'rugido' || n === 'grunido' || n === 'bufon' ? 1.32 : 1), o); }

  // ------------------------------------------------------------ andar: si no hay línea recta, por la rejilla
  guia(x, z, vel, dt) {
    const { J, p } = this, N = J.nav; if (N && !N.recta(p.x, p.z, x, z)) { if (!this.rut || (this.tRut -= dt) <= 0) { const r = N.ruta(p.x, p.z, p.y, x, z, null); this.rut = r; this.iR = 0; this.tRut = 0.8 + Math.random() * 0.4; } const R = this.rut; if (R?.length) { while (this.iR < R.length - 1 && hyp(R[this.iR][0] - p.x, R[this.iR][1] - p.z) < 0.9) this.iR++; const q = R[this.iR]; super.guia(q[0], q[1], vel, dt); return hyp(x - p.x, z - p.z); } } else this.rut = null;
    return super.guia(x, z, vel, dt);
  }
  estorbos() { const L = this._es ||= []; if (this.tEs === this.J.t) return L; this.tEs = this.J.t; L.length = 0; for (const g of this.J.guardias) if (g !== this && g.vivo && g.k.gigante && hyp(g.p.x - this.p.x, g.p.z - this.p.z) < 6) L.push({ x: g.p.x, z: g.p.z, r: 0.5 }); return L; }
  // Ni por el agua ni por dentro de las paredes
  confina() { const { J, p } = this, N = J.nav, k = N.i(p.x, p.z); if (k >= 0 && N.lib[k]) { (this.ux ||= [0, 0])[0] = p.x; this.ux[1] = p.z; return; } if (this.ux && !this.libre) { const kx = N.i(p.x, this.ux[1]), kz = N.i(this.ux[0], p.z); if (kx >= 0 && N.lib[kx]) p.z = this.ux[1]; else if (kz >= 0 && N.lib[kz]) p.x = this.ux[0]; else { p.x = this.ux[0]; p.z = this.ux[1]; this.vx *= 0.3; this.vz *= 0.3; } } }
  mueve(dt) { super.mueve(dt); sigueManos(this.per); }

  // ------------------------------------------------------------ el arpón
  m_caza(dt) {
    if (this.op.arpon) { this.tArp -= dt; if (!this.arma.visible && this.tArp <= 0) { this.arma.visible = true; this.suena('grunido', 0.5, 1); } const b = this.bl; if (b?.vivo && this.arma.visible && this.cd <= 0) { const { d, a } = this.haciaBl(b); if (d > 4.6 && d < (this.op.alc || 20) && Math.abs(difAng(this.g, a)) < 0.35 && this.J.col.libre(this.p.x, this.ojos(), this.p.z, b.p.x, b.ojos(), b.p.z)) { this.golpea('arroja', b); return; } } }
    super.m_caza(dt);
  }
  m_golpe(dt) {
    if (this.ac !== 'arroja') { super.m_golpe(dt); return; } const A = this.ani, D = ACCIONES.arroja; if (A.enCurso !== 'arroja') { if (this.alAcabar?.('arroja')) return; this.cd = 1.4 + Math.random() * 1.2; this.pon('caza'); return; } this.frena(dt); if (this.obj && A.t < D.golpe - 0.1) { this.vira(this.haciaBl(this.obj).a, 4, dt, 2.2); A.foco = this.foco(this.obj); } if (!this.hizo && A.t >= D.golpe) { this.hizo = true; this.arpon(this.obj); }
  }
  arpon(b) {
    const { J, p } = this, o = this.mano(1), vel = 26, q = b.p, D = hyp(q.x - o.x, q.z - o.z), t = D / vel, er = (b === J.jug ? J.dif.punteria : 1) * (0.25 + D * 0.018), tx = q.x + (b.v?.x || 0) * t * 0.5 + az(er), tz = q.z + (b.v?.z || 0) * t * 0.5 + az(er), ty = (b.ojos ? b.ojos() - 0.45 : q.y + 1) + 4.9 * t * t + az(er * 0.6), dx = tx - o.x, dy = ty - o.y, dz = tz - o.z, l = hyp(dx, dy, dz) || 1; const f = J.flechas.dispara('lanza', o.x, o.y, o.z, dx / l, dy / l, dz / l, vel, 30 * J.dif.dano, this); f.arpon = true; f.m.scale.setScalar(1.35); this.arma.visible = false; this.tArp = 3.4; J.son.toca('silbido', { x: o.x, y: o.y, z: o.z, vol: 1, tono: 0.55, ref: 9 }); this.suena('grunido', 1, 0.8); void p; J.hud.pista('arpon');
  }

  // ------------------------------------------------------------ daño
  recibe(dano, x, z, op = {}) {
    if (!this.vivo) return; const { J } = this, mio = !op.de; if (this.estado !== 'combate') { this.alProvocar?.(op, dano, x, z); return; }
    if (op.flecha && this.alFlecha?.(op, dano)) return;
    if (op.flecha) {
      const h = op.cab ? 4 : op.p ? this.cual(op.p) : 1; if (this.modo === 'golpe' && this.ac === 'cicArroja' && !this.hizo && this.pena && h > 2 && h < 11) { this.rocaEncima(mio); return; }
      const q = op.p || this.cabeza(), l = hyp(x - q.x, z - q.z) || 1; J.fx.sangre(q.x, q.y, q.z, (x - q.x) / l * 0.6, 0.4, (z - q.z) / l * 0.6, 9); if (op.lanza) dano *= 1.15; if (this.modo === 'rodilla') { this.enCabeza(dano * (op.cab ? 1 : 0.6), mio); return; } this.gasta(dano * (op.cab ? 0.40 : 0.60), mio); return;
    }
    super.recibe(dano, x, z, op);
  }
  enCabeza(d, mio) { super.enCabeza(d, mio); if (this.puede.muere !== false && this.gCab >= this.k.cabeza && this.vivo) { const b = this.J.jug.p, l = hyp(this.p.x - b.x, this.p.z - b.z) || 1; this.muere({ dx: (this.p.x - b.x) / l, dz: (this.p.z - b.z) / l, f: 0.8 }, { de: mio ? null : this.J.tropa.l[0] }); } }
  // La roca se le va de las manos: le cae a él, y a quien tenga al lado
  rocaEncima(mio) {
    const { J, p } = this, r = this.pena, s = Math.sin(this.g), c = Math.cos(this.g); this.pena = null; this.hizo = true; this.para(); this.modo = 'quieto'; this.mo = {}; this.estado = 'guion'; this.suena('rugido', 1, 1.2); this.ani.grita(1.2); J.frena(0.28);
    this.tira(r, null, { x: p.x + s * 0.5, z: p.z + c * 0.5, y: this.sueloEn(p.x, p.z, p.y), T: 0.55, dano: 0 }); J.luego(0.16, () => { if (!this.vivo) return; if (mio) { J.cuenta.aplastados = (J.cuenta.aplastados || 0) + 1;  J.hud.visto('aplasta'); } for (const g of J.guardias) if (g !== this && g.vivo && g.k.gigante && g.estado === 'combate' && hyp(g.p.x - p.x, g.p.z - p.z) < 3.4) g.gasta(60, mio); this.muere({ dx: -s, dz: -c, f: 0.7, baja: 1.8 }, { de: mio ? null : J.tropa.l[0], roca: true }); });
  }
  muere(n, op = {}) {
    if (!this.vivo) return; const { J } = this, A = this.ani, q = A.ant; if (this.pena) { const r = this.pena; this.pena = null; this.tira(r, null, { x: r.g.position.x, z: r.g.position.z, T: 0.7, dano: 14 }); } this.para(); this.estado = 'muerto'; this.modo = 'muerto'; this.t = 0; this.golpeo = false; A.foco = null; A.accion = null; A.nombre = null; A.caida = new Caida(A, J.col, { ...n, antes: q && q[3] > 1 ? q[0] : null, dt: q ? q[2] : 0.016 });
    this.sueltas = []; for (const m of this.per.armas || []) if (m.visible) this.sueltas.push(new ArmaSuelta(this.per, m, m.userData.nombre, J.col, J.M.escena, [this.vx + n.dx, 0.4, this.vz + n.dz])); J.cuerpos.push(this); J.alCaer(this, op); if (!op.de) J.gloria(op.roca ? 70 : 30, op.roca ? 'Aplastado por su roca' : 'Un gigante menos'); this.suena('rugido', 1, 0.80); this.suena('estertor', 1, 0.6); J.jug.tiembla(0.05); this.alMorir?.(this);
  }
  muerto(dt) {
    const { J, p, ani } = this; this.t += dt; this.vuelan(dt); for (const s of this.sueltas || []) s.paso(dt); if (ani.caida && !ani.caida.fin) { ani.paso(dt); const r = this.per.raiz.position; p.x = r.x; p.y = r.y; p.z = r.z; if (!this.golpeo && (ani.caida.toco || ani.caida.t > 1.1)) { this.golpeo = true; this.temblor(p, 0.8); } } this.luces(dt); const cam = J.cam.position; this.per.detalle(hyp(cam.x - p.x, cam.z - p.z) / (this.E * 0.571), J.cal);
  }
  paso(dt) { if (this.estado === 'muerto') { this.muerto(dt); return; } super.paso(dt); }
  quita() { super.quita(); for (const s of this.sueltas || []) s.m.removeFromParent(); }
}

// ------------------------------------------------------------------ el rey. Las rodillas se le doblan; la cabeza, no
export class Antifates extends Lestrigon {
  ficha() { return { tam: 3.0, tipo: 'antifates', nombre: 'Antífates', k: { vida: 150, cabeza: 1e9, corre: 5.0, fuerza: 0.85, testa: 0.50, jefe: true } }; }
  constructor(J, op = {}) { super(J, { modelo: 'antifates', pena: 0.8, ...op }); this.puede.muere = false; this.puede.ruge = false; }
  suena(n, vol, tono = 1, o) { super.suena(n, vol, tono * 0.80, o); }
  rocaEncima(mio) { const { J, p } = this, r = this.pena, s = Math.sin(this.g), c = Math.cos(this.g); this.pena = null; this.hizo = true; this.tira(r, null, { x: p.x + s * 1.2, z: p.z + c * 1.2, y: this.sueloEn(p.x, p.z, p.y), T: 0.5, dano: 0 }); if (mio) J.gloria(20, 'La roca, a sus pies'); this.hinca(3.2); }
}

// ------------------------------------------------------------------ la hija del rey, que va por agua con el cántaro en la cabeza
export class Muchacha extends Lestrigon {
  ficha(op) { return { tam: op.tam || 2.5, tipo: 'muchacha', nombre: op.nombre || 'La muchacha', k: { vida: 1e9, corre: 2.2, fuerza: 0.6, testa: 0.42 } }; }
  constructor(J, op = {}) { super(J, { modelo: 'muchacha', ...op }); this.puede.arroja = false; if (op.cantaro !== false) { const g = this.jarra = cantaro(); this.per.raiz.add(g); g.matrixAutoUpdate = false; } }
  mueve(dt) { super.mueve(dt); if (this.jarra) { const e = this.per.esq; _v.set(0, 1.815 - REPOSO[4].y, 0.030).applyQuaternion(e.q[4]).add(e.p[4]); this.jarra.matrix.makeTranslation(_v.x, _v.y, _v.z); this.jarra.matrixWorldNeedsUpdate = true; } }
  recibe() { this.alProvocar?.({}); }
}
let GEO = null;
function cantaro() {
  GEO ||= (() => { const P = [[0, 0], [0.052, 0], [0.056, 0.012], [0.078, 0.05], [0.112, 0.115], [0.122, 0.165], [0.104, 0.215], [0.062, 0.252], [0.040, 0.275], [0.038, 0.31], [0.058, 0.33], [0.060, 0.338], [0.046, 0.335], [0.030, 0.305], [0, 0.300]].map(([x, y]) => new THREE.Vector2(x, y)); return new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(46), 40); })();
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0x9a5a34, roughness: 0.72 }); mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vJ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvJ=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vJ;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float y=vJ.y, a=atan(vJ.x,vJ.z), b=smoothstep(.003,.001,abs(y-.135))+smoothstep(.003,.001,abs(y-.205))+smoothstep(.004,.002,abs(y-.17-.012*asin(sin(a*14.))))*step(.145,y)*step(y,.195)+smoothstep(.31,.318,y)+smoothstep(.02,.015,y); diffuseColor.rgb=mix(diffuseColor.rgb*(.9+.14*sin(y*900.)*.3),vec3(.028,.020,.016),clamp(b,0.,1.)*.86); }'); };
  const m = new THREE.Mesh(GEO, mat), asa = new THREE.TorusGeometry(0.030, 0.0085, 10, 22, Math.PI); m.castShadow = true; g.add(m); for (const s of [-1, 1]) { const a = new THREE.Mesh(asa, mat); a.position.set(s * 0.112, 0.18, 0); a.rotation.set(0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2); a.castShadow = true; g.add(a); } return g;
}
