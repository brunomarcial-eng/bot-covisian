// La despensa del gigante (canto sexto, dentro de «El puerto cerrado»). Detrás de la sala, colgado de una viga con los jamones, sigue vivo Macareo.
//  pasos de la misión: 6 llegar a la puerta · 7 bajar la red mientras salen las ratas · 8 el despensero y las tres cargas · 9 salir
import * as THREE from '../../vendor/three.min.js';
import { PI, hyp, az } from './etapa.js';
import { hebras } from './faenas.js';
import { camina } from './cine8.js';
import { AGUJEROS } from '../mundo/despensa.js';
import { DESPENSA, HUECO, PORTON, SALA6, PLAZA } from '../mundo/telepilo.js';
import { limita, mezcla, suave, acerca } from '../nucleo/mates.js';

const Y = PLAZA, G = 16, LENTO = 8, RADIO = 1.65, ZP = SALA6.z0 - 0.28, _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();
const V = (p) => ({ x: p[0], y: p[1], z: p[2] });
// Cuándo sale cada camada: cuánto ha bajado la red y cuántas ratas (móvil, ordenador). Con la última viene la madre
const CAMADAS = [[0.10, 2, 2], [0.36, 2, 3], [0.60, 3, 3], [0.84, 1, 2]], AGUJERO_MADRE = 1;
// Lo más cerca que pasan dos tramos rectos, a–b y c–d
const tramo = (a, b, c, d) => { let m = 1e9; for (let i = 0; i <= 8; i++) { const t = i / 8, x = mezcla(a.x, b.x, t), y = mezcla(a.y, b.y, t), z = mezcla(a.z, b.z, t), ux = d.x - c.x, uy = d.y - c.y, uz = d.z - c.z, l = ux * ux + uy * uy + uz * uz || 1, k = limita(((x - c.x) * ux + (y - c.y) * uy + (z - c.z) * uz) / l); m = Math.min(m, hyp(x - c.x - ux * k, y - c.y - uy * k, z - c.z - uz * k)); } return m; };

export class Despensa {
  constructor(C) {
    this.C = C; this.S = C.S; this.J = C.J; this.M = C.M; const D = this.D = this.M.puerto.despensa, g = this.g = this.M.sitios.puerto.g; this.t = 0; this.baja = 0; this.mano = 0; this.cam = 0; this.golpes = 0; this.quien = null; this.empP = 0; this.kP = 0; this.kT = 0; this.kO = 0;
    const cabo = (r, n) => { const c = this.M.alta.cabo(r, n); g.add(c.m); return c; };
    this.cu = D.cuerdas.map((c) => ({ ...c, gancho: cabo(0.021, 2), alto: cabo(0.021, 10), poste_: cabo(0.021, 6) })); this.red = this.cu.find((c) => c.n === 'red');
    this.car = D.cargas.map((q) => { q.g.position.set(q.x, q.y, q.z); q.g.rotation.set(0, 0, 0); q.col.activa = false; const an = new THREE.Mesh(new THREE.RingGeometry(RADIO - 0.16, RADIO, 56), new THREE.MeshBasicMaterial({ color: 0xffb45a, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false })); an.rotation.x = -PI / 2; an.position.set(q.x, Y + 0.045, q.z); an.visible = false; g.add(an); return { q, c: this.cu.find((c) => c.n === q.n), e: 0, v: 0, luz: 0, an }; }); /* e: 0 colgada, 1 cayendo, 2 en el suelo */
    D.puerta.pon(0); D.puerta.col.activa = true; D.porton.pon(0); D.porton.col.activa = true; D.tranca.pon(0); D.red.g.visible = true; D.red.g.scale.set(1, 1, 1); D.red.g.rotation.set(0, 0, 0); this.cuelgaRed();
  }
  quita() {
    const { D, J } = this; for (const c of this.cu) for (const k of ['gancho', 'alto', 'poste_']) c[k].quita(); for (const o of this.car) { o.an.removeFromParent(); o.an.geometry.dispose(); o.an.material.dispose(); o.q.col.activa = false; o.q.g.position.set(o.q.x, o.q.y, o.q.z); o.q.g.rotation.set(0, 0, 0); } D.puerta.pon(0); D.puerta.col.activa = true; D.porton.pon(0); D.tranca.pon(0); this.nav(); if (J.jefe === this.jefe) J.jefe = null;
  }
  nav() { this.J.nav.repasa(HUECO.x - 2, HUECO.x + 2, ZP - 1, ZP + 1); }
  get ju() { return this.J.jug; }
  get her() { return this.C.her; }
  // Un punto en el suelo, a la derecha de la puerta según se entra
  ini(p) {
    const { D, S, C } = this; if (p < 7) return; this.dentro = true; D.tranca.pon(this.kT = this.tT = 1); this.aguanta(this.her, -2.75); C.reina?.per.raiz && (C.reina.per.raiz.visible = false); if (p === 7) this.cuelga();
    if (p > 7) { this.baja = 1; D.red.g.visible = false; this.mac = S.fig('perimedes', { x: -4.45, z: ZP - 1.0, g: 0, pose: 'libre' }); this.aguanta(this.mac, -4.45); } if (p === 8) this.tG = 1.4; if (p > 8) this.abreSalida();
  }
  // Los que sujetan la puerta con el hombro
  aguanta(f, x) { if (!f) return; f.control = (o, dt) => { o.vx = o.vz = 0; o.p.y = this.S.suelo(o.p.x, o.p.z); o.g = acerca(o.g, 0, 6, dt); }; f.p.x = x; f.p.z = ZP - 0.92; f.g = 0; f.vx = f.vz = 0; f.ani.postura('empujaPena'); f.ani.foco = null; }

  // ------------------------------------------------------------ 6: la puerta de detrás de la mesa
  avisa() {
    const { S, J, her } = this; J.hud.dialogo([['Heraldo', '¡Se lo ha comido! ¡Delante de mí se lo ha comido!', 2.6], ['Heraldo', 'A Macareo lo colgó ahí detrás, en la despensa. Todavía grita.', 3.2], ['Odiseo', 'Pues no se queda ahí.', 1.8]]); camina(S, her, [[-7.3, -73.6], [-6.4, -76.2], [-5.5, -76.9]], 1.9, (o) => { o.ani.postura('silencio'); o.g = 0.5; });
  }
  entra() { const { J, S, D } = this; this.abre = 1; D.puerta.col.activa = false; this.nav(); J.son.toca('crujido', { x: HUECO.x, y: Y + 2, z: ZP, vol: 1, tono: 0.55, ref: 7 }); S.interactua(); S.texto(); }
  cierra() {
    const { J, S, D, C, her } = this; this.dentro = true; this.abre = 0; D.puerta.col.activa = true; this.nav(); const rey = C.rey; this.rabia = rey?.estado === 'combate' ? 6 : 0; if (rey) { const l = J.guardias, i = l.indexOf(rey); if (i >= 0) l.splice(i, 1); rey.quita(); C.vig = C.vig.filter((q) => q !== rey); C.rey = null; C.peor = null; S.pol = null; } for (const g of [...J.guardias]) if (g.vivo && g.k.gigante) { J.guardias.splice(J.guardias.indexOf(g), 1); g.quita(); } if (C.reina) C.reina.per.raiz.visible = false;
    her.p.x = -3.6; her.p.z = ZP - 1.1; camina(S, her, [[-2.75, ZP - 0.95]], 1.8, (o) => this.aguanta(o, -2.75)); J.luego(0.55, () => { J.son.toca('cuerpo', { x: HUECO.x, y: Y + 1, z: ZP, vol: 1, tono: 0.7, ref: 8 }); this.ju.tiembla(0.03); this.tT = 1; }); J.luego(1.15, () => J.son.toca('paso_madera', { x: HUECO.x, y: Y + 1.3, z: ZP, vol: 1, tono: 0.7 }));
    J.hud.hecho('pastor'); J.hud.hecho('piernas');
    this.cuelga(); C.logra('dentro de la despensa', { p: 7 }); C.pasa(7); J.hud.dialogo(this.rabia ? [['Heraldo', '¡La tranca! ¡Yo sujeto!', 2], ['Macareo', '¡Aquí arriba!', 1.6]] : [['Macareo', '¿Quién anda ahí? ¡Aquí arriba!', 2.2], ['Heraldo', 'Yo sujeto la puerta. Bájalo tú.', 2.2]]); J.luego(3.4, () => J.hud.pista('red6'));
  }
  // El rey, al otro lado
  aporrea(dt) {
    const { J, D } = this; if (!(this.rabia > 0)) return; if ((this.tR = (this.tR ?? 1.8) - dt) > 0) return; this.tR = 1.15 + Math.random() * 0.8; this.rabia--; this.sac = 1; const d = hyp(this.ju.p.x - HUECO.x, this.ju.p.z - ZP); J.son.toca('pisoton', { x: HUECO.x, y: Y + 2, z: ZP, vol: 1, tono: 1.1, ref: 9 }); J.son.toca('crujido', { x: HUECO.x, y: Y + 2, z: ZP, vol: 0.9, tono: 0.7, ref: 7 }); if (Math.random() < 0.5) J.son.toca('rugido', { x: HUECO.x, y: Y + 3, z: ZP + 2, vol: 0.55, tono: 0.8, ref: 9 }); J.fx.polvo(HUECO.x + az(2), Y + 3 + az(2), ZP - 0.3, 8, 0.8); this.ju.tiembla(0.07 * suave(16, 2, d)); for (const f of [this.her, this.mac]) f?.ani.impulso(0, -0.5, 0.35);
    if (!this.rabia) J.luego(2.2, () => { if (this.C.va) J.hud.dialogo([['Heraldo', 'Se ha ido.', 1.4], ['Heraldo', 'O viene por el otro lado.', 2]]); }); void D;
  }

  // ------------------------------------------------------------ 7: la red
  cuelgaRed() { const r = this.D.red; r.g.position.set(r.x, mezcla(r.y0, r.y1, this.baja), r.z); }
  cuelga() {
    const { S, D } = this; this.mac?.quita(); const f = this.mac = S.fig('perimedes', { x: D.red.x, z: D.red.z, y: Y, g: PI, pose: 'atadoSentado' }), r = D.red.g; f.control = (o, dt) => { void dt; o.vx = o.vz = 0; const a = this.t; o.p.x = r.position.x + 0.03 * Math.sin(a); o.p.z = r.position.z; o.p.y = r.position.y - 1.80; o.g = PI + 0.35 * Math.sin(a * 0.7) + r.rotation.y; const j = this.ju; o.ani.foco = { x: j.p.x, y: j.ojos(), z: j.p.z }; };
  }
  // La cuerda pasa de una mano a otra: mientras una frena, la otra sube a buscar más
  agarre(i) { const c = this.red, u = ((this.mano * 0.62 + i * 0.5) % 1 + 1) % 1, h = u < 0.62 ? mezcla(0.02, 0.50, u / 0.62) : mezcla(0.50, 0.02, suave(0, 1, (u - 0.62) / 0.38)); return this.enCuerda(c, h); }
  enCuerda(c, h) { const q = c.P(1.20, 0.10, Y + 1.22), b = [q[0] - c.s * 0.47, q[1], q[2] - 0.05], a = c.anilla, dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2], l = hyp(dx, dy, dz); return [b[0] + dx / l * h, b[1] + dy / l * h, b[2] + dz / l * h]; }
  arria() {
    const c = this.red, yo = this, { J, S } = this, sit = c.P(1.20, 0.10, Y); return { x: c.nudo[0], y: Y + 1, z: c.nudo[2], r: 2.0, texto: 'Bajar la red', bajo: true, mant: 90, guarda: true, ok: () => S.paso_ === 7 && yo.baja < 1, faena: { tipo: 'agarra', gesto: 'cerrada', pie: true, max: 0.66, sitio: () => ({ x: sit[0], z: sit[2] }), mira: () => ({ x: -4.6, y: mezcla(Y + 2.5, Y + 1.5, yo.baja), z: c.z + 0.1 }), manos: () => { const a = yo.agarre(0), b = yo.agarre(1); return c.s < 0 ? [a, b] : [b, a]; }, eje: () => [[0.05, 1, 0.05], [0.05, 1, 0.05]] },
      empieza: () => { yo.tira = 1; J.son.toca('cuerda', { vol: 0.7 }); }, mientras: (_, dt) => { yo.tira = 1; yo.tE = (yo.tE || 0) + dt; if (yo.tE > 0.45) { yo.mano += dt; yo.baja = Math.min(1, yo.baja + dt / LENTO); if ((yo.tS = (yo.tS || 0) - dt) < 0) { yo.tS = 0.42; J.son.toca('trinquete', { x: c.polea[0], y: c.polea[1], z: c.polea[2], vol: 0.55, tono: 0.55, ref: 6 }); if (Math.random() < 0.4) J.son.toca('crujido', { x: c.polea[0], y: c.polea[1], z: c.polea[2], vol: 0.35, tono: 1.1 }); } } J.usoP = yo.baja; if (yo.baja >= 1) { J.uso = null; J.usoP = 0; J.usoHecho = true; yo.tira = 0; yo.enTierra(); } }, suelta: () => { yo.tira = 0; yo.tE = 0; J.son.toca('cuerda', { vol: 0.6, tono: 0.8 }); }, haz() { } };
  }
  camada(i) { const { J, S } = this, n = S.baja(CAMADAS[i][1], CAMADAS[i][2]), l = []; for (let k = 0; k < n; k++) { const h = AGUJEROS[(i + k) % 3]; l.push({ tipo: 'rata', x: h[0] + Math.sin(h[2]) * 1.2, z: h[1] + Math.cos(h[2]) * 1.2, sale: h, espera: 0.25 + k * 0.55, capa: (i + k) % 3, tam: 0.94 + Math.random() * 0.16, clave: 'rata', muerde: () => { J.cuenta.mordidas6 = (J.cuenta.mordidas6 || 0) + 1; } }); } if (i === CAMADAS.length - 1) { const h = AGUJEROS[AGUJERO_MADRE]; l.push({ tipo: 'rata', madre: true, x: h[0] + Math.sin(h[2]) * 1.4, z: h[1] + Math.cos(h[2]) * 1.4, sale: h, espera: 0.6, capa: 1, clave: 'rata', muerde: () => { J.cuenta.mordidas6 = (J.cuenta.mordidas6 || 0) + 1; } }); J.luego(0.9, () => { if (this.C.va) J.hud.dialogo([['Macareo', '¡Esa es la madre!', 1.6]]); }); } S.nace(l); J.son.estado('combate'); if (!i) { J.hud.dialogo([['Macareo', '¡Las ratas! ¡Han olido la cuerda!', 2]]); J.luego(0.8, () => J.hud.pista('rata6')); } }
  enTierra() { const { J, S, D } = this; J.son.toca('bulto', { x: D.red.x, y: Y, z: D.red.z, vol: 0.9, tono: 0.8 }); J.fx.polvo(D.red.x, Y, D.red.z, 8, 0.8); J.gloria(15, 'En el suelo'); J.hud.hecho('red6'); S.interactua(); S.texto(); }
  corta() {
    const { J, S, D } = this, r = D.red, ju = this.ju, yo = this; let a = null; const di = () => { if (a === null) a = Math.atan2(ju.p.x - r.x, ju.p.z - r.z); return [Math.sin(a), Math.cos(a)]; };
    return { x: r.x, y: Y + 1, z: r.z, r: 2.1, texto: 'Cortar la red', mant: 1.9, cola: 0.2, ok: () => S.paso_ === 7 && yo.baja >= 1 && !yo.corto, empieza: () => { a = null; }, faena: { tipo: 'corta', sitio: () => { const [s, c] = di(); return { x: r.x + s * 1.12, z: r.z + c * 1.12 }; }, mira: () => { const [s, c] = di(); return { x: r.x + s * 0.3, y: Y + 1.05, z: r.z + c * 0.3 }; }, punto: () => { const [s, c] = di(); return { x: r.x + s * 0.60, y: Y + 1.12 - 0.25 * (J.usoP || 0), z: r.z + c * 0.60, tx: c, ty: 0.25, tz: -s }; } }, mientras: (q, dt) => { const [s, c] = di(); if (Math.random() < dt * 14) hebras(J, { x: r.x + s * 0.6, y: Y + 1.12 - 0.25 * q, z: r.z + c * 0.6 }, 2, 0.8); }, haz: () => yo.libera() };
  }
  libera() {
    const { J, S, C, D } = this, r = D.red; this.corto = true; J.gloria(60, 'Macareo, libre'); J.son.toca('cuerda', { vol: 0.9 }); hebras(J, { x: r.x, y: Y + 1.1, z: r.z }, 26, 1.4); const f = this.mac; f.ani.postura('libre'); f.p.y = Y; f.ani.foco = null; this.caeRed = 0.001; J.hud.dialogo([['Macareo', 'Creí que erais otra rata.', 2], ['Odiseo', '¿Puedes correr?', 1.5], ['Macareo', 'De aquí, sí.', 1.4]]); camina(S, f, [[-3.6, -86.6], [-4.4, ZP - 1.4], [-4.45, ZP - 0.95]], 2.3, (o) => this.aguanta(o, -4.45));
    C.logra('Macareo, libre', { p: 8 }); C.pasa(8); this.tG = 3.4;
  }

  // ------------------------------------------------------------ 8: el que guarda la despensa
  llega(dt) {
    const { J, S, D } = this; if (this.jefe || !(this.tG > -9)) return; const t0 = this.tG; this.tG -= dt; const pasa = (t) => t0 > t && this.tG <= t; for (const t of [1.9, 1.2, 0.5]) if (pasa(t)) { J.son.toca('pisoton', { x: 14 - (1.9 - t) * 2, y: Y, z: PORTON.z, vol: 0.9, tono: 1.2, ref: 10 }); this.ju.tiembla(0.03); }
    if (pasa(0.9)) J.son.estado('tension'); if (pasa(0)) { this.kPo = 1; J.son.toca('crujido', { x: DESPENSA.x1, y: Y + 2, z: PORTON.z, vol: 1, tono: 0.5, ref: 9 }); const [g] = S.nace([{ tipo: 'despensero', x: 13.6, z: PORTON.z, y: Y, g: -PI / 2, clave: 'd' }]); g.p.x = 13.6; g.p.z = PORTON.z; g.libre = true; g.posa('cicAnda'); this.quien = g; g.camina([[10.4, PORTON.z], [7.0, PORTON.z]], 2.3, () => { g.pon('quieto', { g: -PI / 2 }); this.kPo = 0; this.tV = 0; }, { postura: 'cicAnda' }); J.hud.dialogo([['El despensero', '¡Otra vez ratas!', 1.8]]); }
    void D;
  }
  empieza() { const { J, S } = this, g = this.quien, yo = this; g.libre = false; g.alcance = 1; g.pelea(); g.bl = J.jug; g.tBl = 99; g.ruge(1, 1.15); J.son.estado('combate'); this.jefe = { titulo: 'El despensero', quien: g, k: { vida: g.k.cabeza }, get vida() { return Math.max(0, g.k.cabeza - g.gCab); }, get estado() { return g.estado; } }; J.jefe = this.jefe; const gu = g.guia; g.guia = function (x, z, v, dt) { const q = this.modo === 'caza' && yo.rumbo(this); return q ? gu.call(this, q[0], q[1], v, dt) : gu.call(this, x, z, v, dt); }; J.luego(1.6, () => { if (this.C.va) J.hud.dialogo([['Macareo', '¡Las cuerdas! ¡Échale encima lo que cuelga!', 2.8]]); }); J.luego(2.4, () => J.hud.pista('carga6')); S.interactua(); S.texto(); }
  // Si lo esperas junto a una cuerda, viene por debajo de la viga (una vez por espera), salvo que ya lo tengas encima
  rumbo(g) { const j = this.ju.p; for (const o of this.car) { if (o.e || hyp(o.c.nudo[0] - j.x, o.c.nudo[2] - j.z) > 2.1) { o.fue = false; continue; } const d = hyp(g.p.x - o.q.x, g.p.z - o.q.z); if (d < 0.7) o.fue = true; if (o.fue || hyp(g.p.x - j.x, g.p.z - j.z) < 3.4) continue; return [o.q.x, o.q.z]; } return null; }
  // Va a pasar por debajo: es ahora
  bajo(o) { const g = this.quien; if (!g?.vivo || g.estado !== 'combate' || o.e) return false; const c = g.cabeza(), t = 0.30, r = RADIO * (this.J.dif.vista < 1 ? 1.25 : 1); return hyp(c.x - o.q.x, c.z - o.q.z) < r * 0.8 || hyp(c.x + g.vx * t - o.q.x, c.z + g.vz * t - o.q.z) < r * 0.75; }
  suelta(o, flecha) { const { J, S } = this, c = o.c; if (o.e) return; o.e = 1; o.v = 0; o.t = 0; o.dio = false; c.fuera = 0.001; J.son.toca('cuerda', { x: c.amarre[0], y: c.amarre[1], z: c.amarre[2], vol: 1, tono: 0.9 }); J.son.toca('silbido', { x: o.q.x, y: Y + 4, z: o.q.z, vol: 0.7, tono: 0.5 }); hebras(J, flecha || V(c.amarre), 14, 1.2); if (flecha) J.gloria(15, 'De un flechazo'); J.hud.hecho('carga6'); S.interactua(); S.texto(); }
  cae(o, dt) {
    const { J } = this, q = o.q, g = this.quien, P = q.g.position; if (o.e !== 1) return; o.t += dt; o.v += G * dt; P.y -= o.v * dt; if (o.dio) { P.x += o.dx * dt; P.z += o.dz * dt; q.g.rotation.z += o.gi * dt; }
    const abajo = P.y - q.alto; if (!o.dio && g?.vivo && g.estado === 'combate') { const c = g.cabeza(); if (abajo < c.y + 0.25 && abajo > c.y - 1.2 && hyp(c.x - q.x, c.z - q.z) < RADIO * (J.dif.vista < 1 ? 1.25 : 1)) { o.dio = true; const j = this.ju.p, a = Math.atan2(j.x - c.x, j.z - c.z) + PI / 2, la = Math.sin(a) * (0 - c.x) + Math.cos(a) * (-86.2 - c.z) > 0 ? 1 : -1; /* rueda a un lado, hacia el centro: no se queda entre tú y él */ o.dx = Math.sin(a) * 2.5 * la; o.dz = Math.cos(a) * 2.5 * la; o.gi = az(3); o.v *= -0.12; J.son.toca(q.n === 'lena' ? 'hachazo' : 'bulto', { x: c.x, y: c.y, z: c.z, vol: 1, tono: 0.7, ref: 12 }); J.son.toca('brutal', { x: c.x, y: c.y, z: c.z, vol: 0.9, tono: 0.8, ref: 12 }); J.fx.polvo(c.x, c.y, c.z, 12, 1.6); J.frena(0.32); this.ju.tiembla(0.10); J.gloria(40, { jamon: '¡Un jamón en la coronilla!', queso: '¡Un queso en la coronilla!', lena: '¡La leña en la coronilla!' }[q.n]); g.aplasta(); J.hud.pista('rodilla'); } }
    if (!o.dio && abajo < Y + 1.7) { const j = this.ju; if (j.vivo && !o.yo && hyp(j.p.x - P.x, j.p.z - P.z) < 0.85) { o.yo = true; j.hiere(24 * J.dif.dano, { x: P.x, z: P.z }, 'romper'); } }
    if (abajo <= Y && o.v > 0) { P.y = Y + q.alto; if (o.v > 2.4) { if (!o.pum) { o.pum = true; J.son.toca('derrumbe', { x: P.x, y: Y, z: P.z, vol: 0.8, tono: 1.3, ref: 9 }); J.fx.polvo(P.x, Y, P.z, 16, 1.6); this.ju.tiembla(0.05); if (!o.dio) J.hud.aviso('Ha caído en vacío', 1.6); } o.v *= -0.22; o.dx = (o.dx || 0) * 0.5; o.dz = (o.dz || 0) * 0.5; o.gi = (o.gi || 0) * 0.5; o.dio ||= 'suelo'; } else { o.e = 2; o.v = 0; if (hyp(this.ju.p.x - P.x, this.ju.p.z - P.z) > 1.4) this.J.col.mueve(q.col, P.x, P.z); q.col.activa = hyp(this.ju.p.x - P.x, this.ju.p.z - P.z) > 1.4; J.nav.repasa(P.x - 2, P.x + 2, P.z - 2, P.z + 2); } }
  }
  // Una flecha también corta
  flechazos(dt) { const { J } = this; for (const f of J.flechas.l) { if (f.e !== 1 || f.de) continue; _a.copy(f.p).addScaledVector(f.v, -Math.max(dt, 0.017)); for (const o of this.car) { if (o.e) continue; const c = o.c, P = o.q.g.position; _c.set(P.x, P.y, P.z); _b.set(...c.polea); const an = V(c.anilla), am = V(c.amarre); if (tramo(_a, f.p, _c, _b) < 0.30 || tramo(_a, f.p, V(c.baja), an) < 0.24 || tramo(_a, f.p, an, am) < 0.22) { this.suelta(o, { x: f.p.x, y: f.p.y, z: f.p.z }); break; } } } }
  corteDe(o) { const { S } = this, c = o.c, yo = this, sit = c.P(1.10, 0.10, Y); return { x: c.nudo[0], y: Y + 1, z: c.nudo[2], r: 1.95, get texto() { return yo.bajo(o) ? '¡Corta!' : 'Cortar la cuerda'; }, bajo: true, mant: 0.26, cola: 0.25, ok: () => S.paso_ === 8 && !o.e && !!yo.jefe, faena: { tipo: 'corta', sitio: () => ({ x: sit[0], z: sit[2] }), punto: () => { const p = c.P(0.52, 0.06, Y + 1.50); return { x: p[0], y: p[1], z: p[2], tx: 0, ty: 1, tz: 0 }; } }, haz: () => yo.suelta(o) }; }
  alCaer(g) {
    const { J, S, C } = this; if (g.tipo !== 'despensero') return; J.frena(0.4); J.gloria(80, 'El despensero, en el suelo'); if ((J.cuenta.cargas || 0) >= 3) J.logro('cargas6'); C.logra('el despensero, en el suelo', { p: 9 }); J.luego(2.6, () => { if (!C.va) return; J.jefe = null; J.son.estado('sigilo'); C.pasa(9); this.abreSalida(); J.hud.dialogo([['Heraldo', 'En la sala no se oye nada.', 2], ['Odiseo', 'Entonces, ahora.', 1.6]]); }); S.texto();
  }

  // ------------------------------------------------------------ 9: fuera
  abreSalida() { const { J, S, D } = this; this.sale = true; this.tT = 0; for (const [f, x, k] of [[this.her, -1.2, 0], [this.mac, -6.0, 1]]) { f.ani.postura('libre'); camina(S, f, [[x, ZP - 1.7 - k * 0.2]], 1.6, (o) => { o.g = k ? 1.2 : -1.2; }); } J.luego(1.0, () => { if (!this.C.va) return; this.abre = 1; D.puerta.col.activa = false; this.nav(); J.son.toca('crujido', { x: HUECO.x, y: Y + 2, z: ZP, vol: 0.9, tono: 0.55, ref: 7 }); S.texto(); }); }

  // ------------------------------------------------------------ cada instante
  paso(dt) {
    const { J, S, D, C } = this, p = S.paso_, ju = this.ju; this.t += dt; this.sac = acerca(this.sac || 0, 0, 7, dt);
    const meta = this.abre ? 1 : p === 6 && J.uso?.puerta ? 0.20 * J.usoP : 0; this.kP = acerca(this.kP, meta, this.abre ? 3.2 : 6, dt); if (Math.abs(this.kP - meta) < 0.004) this.kP = meta; D.puerta.pon(this.kP - 0.016 * this.sac * Math.sin(this.t * 60)); if (this.kT !== (this.tT || 0)) { this.kT += limita((this.tT || 0) - this.kT, -dt * 1.9, dt * 1.9); D.tranca.pon(this.kT); } this.kO = acerca(this.kO, this.kPo || 0, this.kPo ? 2.6 : 5, dt); D.porton.pon(this.kO);
    if (p === 6 && this.abre && !this.dentro && ju.p.z < ZP - 1.5) this.cierra();
    if (p === 7) { this.aporrea(dt); for (; this.cam < CAMADAS.length && this.baja > CAMADAS[this.cam][0]; this.cam++) this.camada(this.cam); }
    if (p === 7 || this.caeRed) { if (this.caeRed) { this.caeRed += dt * 2.6; const k = suave(0, 1, this.caeRed), r = D.red.g; r.scale.set(1 + 0.35 * k, Math.max(0.05, 1 - k), 1 + 0.35 * k); r.position.y = Y + 0.02 + 1.84 * Math.max(0.05, 1 - k); } else { this.cuelgaRed(); const w = (1 - this.baja) * (this.tira ? 0.06 : 0.035); D.red.g.rotation.set(w * Math.sin(this.t * 1.7), 0.3 * Math.sin(this.t * 0.45), w * Math.cos(this.t * 1.4)); } }
    if (p === 8) { this.llega(dt); if (this.tV !== undefined && !this.jefe) { this.tV += dt; const g = this.quien; g.ani.foco = { x: ju.p.x, y: ju.ojos(), z: ju.p.z }; g.mo.g = Math.atan2(ju.p.x - g.p.x, ju.p.z - g.p.z); if (!this.dijo) { this.dijo = true; J.hud.dialogo([['El despensero', 'Una rata con espada.', 1.9]]); } if (this.tV > 1.9) this.empieza(); } }
    if (this.jefe) { this.flechazos(dt); for (const o of this.car) { this.cae(o, dt); const b = this.bajo(o); if (b && !o.ya) J.son.toca('aviso', { vol: 0.35, tono: 1.3 }); o.ya = b; o.luz = acerca(o.luz, o.e ? 0 : b ? 1 : 0.24, b ? 16 : 5, dt); o.an.visible = o.luz > 0.01 && this.quien.estado === 'combate'; o.an.material.opacity = o.luz * (b ? 0.8 + 0.2 * Math.sin(this.t * 22) : 1); } }
    if (p === 9 && this.sale && this.abre && ju.p.z > SALA6.z0 + 0.3) S.acaba();
    this.cuerdas(dt);
  }
  cuerdas(dt) {
    const { D } = this; for (const c of this.cu) {
      const o = this.car.find((q) => q.c === c), red = c === this.red, P = red ? D.red.g.position : o.q.g.position, fuera = red ? !!this.caeRed || this.baja >= 1 && !D.red.g.visible : c.fuera; c.gancho.ve = !fuera; if (!fuera) c.gancho.pon({ x: P.x, y: P.y - 0.02, z: P.z }, V(c.polea), 0, 0);
      const fl = red && this.caeRed ? (c.fuera = (c.fuera || 0) + dt) : fuera && !red ? (c.fuera += dt) : 0, k = Math.min(1, fl * 1.6); if (red && !D.red.g.visible || k >= 1) { c.alto.ve = c.poste_.ve = false; continue; } const an = V(c.anilla), b = V(red && this.tira ? this.enCuerda(c, 0) : c.amarre); if (fl) { an.y -= 5 * fl * fl * 2.2; b.y = Math.max(Y + 0.05, b.y - 4 * fl * fl * 2); an.y = Math.max(Y + 0.05, an.y); } c.alto.pon(V(c.baja), an, 0.10 + 2.2 * k, 0); c.poste_.pon(an, b, 0, fl ? 0.2 : 0.004 * (red && this.tira ? 1 : 0));
    }
  }
  usables() {
    const { S, J } = this, p = S.paso_, yo = this; if (p === 6 && !this.abre) return [{ puerta: true, x: HUECO.x, y: Y + 1, z: SALA6.z0, r: 2.1, texto: 'Empujar la puerta', mant: 1.7, cola: 0.35, ok: () => S.paso_ === 6 && !yo.abre, faena: { tipo: 'empuja', sitio: () => ({ x: HUECO.x + 0.35, z: SALA6.z0 + 0.52 }), mira: () => ({ x: HUECO.x + 0.35, y: Y + 1.45, z: SALA6.z0 - 0.5 }), manos: () => { const q = yo.D.puerta.g, m = (x) => { _d.set(x, 1.40, 0.12); q.updateMatrixWorld(); q.localToWorld(_d); return [_d.x, _d.y, _d.z]; }; return [m(1.36), m(1.96)]; }, avance: () => 0.10 + 0.25 * J.usoP }, mientras: (q, dt) => { if (Math.random() < dt * 2.2) J.son.toca('crujido', { x: HUECO.x, y: Y + 1.5, z: ZP, vol: 0.45, tono: 0.6 }); }, haz: () => yo.entra() }];
    if (p === 7) return [this.arria(), this.corta()]; if (p === 8 && this.jefe) return this.car.filter((o) => !o.e).map((o) => this.corteDe(o)); return [];
  }
  ratas() { return this.S.vivos('rata'); }
  texto(E) {
    const p = this.S.paso_, n = this.ratas(); if (p === 6) E(this.abre ? 'Entra en la despensa' : 'Saca a Macareo de la despensa', this.abre ? '' : this.C.rey?.estado === 'combate' ? '¡A la puerta! ¡Corre!' : 'La puerta, detrás de la mesa'); else if (p === 7) this.baja < 1 ? E('Baja la red de Macareo', n ? 'Primero, las ratas' : 'La cuerda está atada al poste') : E('Corta la red'); else if (p === 8) !this.jefe ? E(this.quien ? '' : 'Algo viene') : !this.quien.vivo ? E('') : this.quien.modo === 'rodilla' ? E('¡A la cabeza, ahora!') : this.car.some((o) => !o.e) ? E('Derriba al despensero', 'Llévalo bajo una carga y corta su cuerda') : E('Derriba al despensero', 'A las piernas, hasta que caiga'); else if (p === 9) E('Salid por la sala');
  }
  marcas(l, m) {
    const p = this.S.paso_; void m; if (p === 6) l.push({ x: HUECO.x, y: Y + 2.9, z: SALA6.z0 }); if (p === 9 && this.abre) l.push({ x: HUECO.x, y: Y + 2.6, z: SALA6.z0 }); if (p === 7) { if (this.baja < 1) { if (!this.tira) l.push({ x: this.red.nudo[0], y: Y + 2.1, z: this.red.nudo[2] }); } else l.push({ x: this.D.red.x, y: Y + 2.4, z: this.D.red.z }); this.S.enemigos(l, 'rata'); }
    if (p === 8 && this.jefe && this.quien.vivo) { const c = this.quien.cabeza(), ro = this.quien.modo === 'rodilla'; l.push({ x: c.x, y: c.y + 0.9, z: c.z, color: '#c4553c', sec: !ro }); if (!ro) for (const o of this.car) if (!o.e) l.push({ x: o.c.nudo[0], y: Y + 2.1, z: o.c.nudo[2], sec: !this.bajo(o), color: this.bajo(o) ? '#ffb04a' : undefined }); }
  }
  medidor() { return this.S.paso_ === 7 && this.baja > 0.01 && this.baja < 1 && (this.tira || !this.ratas()) ? { tipo: 'barra', fig: 'mano', v: this.baja, dia: 'La red de Macareo', color: '#d8b98a', dy: -92 } : null; }
}
void _b;
