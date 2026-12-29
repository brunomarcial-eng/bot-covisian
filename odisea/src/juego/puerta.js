// «Heracles, el arco fuera de la funda y la flecha en la cuerda» (Odisea XI, 601-627). El último tramo de la cuesta de Sísifo: la sombra que
// apunta, el perro que una vez se llevó y el portón por el que sale Odiseo.
//  pasos de la misión: 5 Heracles · 6 Cerbero (c: cabezas dormidas, h: piedras caídas, las dos en bits) · 7 el portón
import { PI, hyp, az } from './etapa.js';
import { CuerdaArco } from './cuerda.js';
import { cuelga } from '../personajes/armas.js';
import { ensombrece } from '../personajes/sombra.js';
import { ACCIONES } from '../personajes/animacion.js';
import { PATIO, PORTON, ARGOLLA } from '../mundo/erebo.js';
import { LARGO } from './cerbero.js';
import { limita, suave, acerca, acercaAng } from '../nucleo/mates.js';

const HER = [25.6, -16.8], CAMA = [17.4, -8.4], VE = 27, bits = (n) => [0, 1, 2].filter((i) => n & (1 << i)), CADA = 2.3;

// ------------------------------------------------------------------ Heracles, o lo que queda de él
class Heracles {
  constructor(P) { const { J, S } = P; this.P = P; this.J = J; this.t = 0; this.tT = 0.9; this.n = 0; this.e = 'apunta'; this.pre = 0; this.f = S.fig('heracles', { x: HER[0], z: HER[1], g: PI * 0.72, pose: 'arco', talla: 1.24, papel: null }); cuelga(this.f.per, 'arco', 0); this.cu = new CuerdaArco(this.f.per); this.som = ensombrece(this.f.per, { vida: 0, presencia: 0, tono: [0.26, 0.36, 0.30] }); this.f.control = (f, dt) => this.mueve(f, dt); this.quien = { bando: 't', p: this.f.p, vivo: true, k: {}, nombre: 'Heracles' }; }
  quita() { this.som.quita(); this.f.quita(); }
  mueve(f, dt) {
    const { J, P } = this, ju = J.jug, p = ju.p, d = hyp(p.x - f.p.x, p.z - f.p.z), a = Math.atan2(p.x - f.p.x, p.z - f.p.z); this.t += dt; f.vx = f.vz = 0; f.p.y = J.M.altura(f.p.x, f.p.z); this.pre = acerca(this.pre, this.e === 'fuera' ? 0 : d < VE + 6 ? 1 : 0, 1.6, dt); this.som.pon({ presencia: this.pre, pie: f.p.y }); f.ani.foco = { x: p.x, y: ju.ojos(), z: p.z }; const tira = f.ani.enCurso === 'dispara', tA = f.ani.t || 0, D = ACCIONES.dispara, car = tira && tA > 0.35 && tA < D.golpe; f.g = acercaAng(f.g, a, 4, dt); this.cu.pon(car ? 1 : null, car);
    if (this.e === 'apunta' && P.va) { if (d < 8.6 || (this.n >= 4 && d < 13)) { this.conoce(); return; } if (tira) { if (!this.solto && tA >= D.golpe) { this.solto = true; this.dispara(d); } } else if (d < VE && (this.tT -= dt) <= 0 && J.col.libre(f.p.x, f.p.y + 2, f.p.z, p.x, p.y + 1, p.z)) { this.tT = CADA - 1.45; this.solto = false; f.ani.haz('dispara', 1.05 * (J.dif.ritmo || 1)); J.son.toca('arco_tensa', { x: f.p.x, y: f.p.y + 2, z: f.p.z, vol: 1, tono: 0.7, ref: 14, max: 90 }); if (!this.n) P.S.di('her0', ['Odiseo', 'Un arco tendido. ¡El escudo!', 2.2]); } }
    if (this.e === 'habla' && this.t > 11.5) { this.e = 'fuera'; this.humo(); J.son.toca('aliento', { x: f.p.x, y: f.p.y + 1.5, z: f.p.z, vol: 1, tono: 0.5, ref: 9 }); }
  }
  dispara(d) { const { J, f } = this, ju = J.jug, s = Math.sin(f.g), k = Math.cos(f.g), x = f.p.x + s * 0.8, y = f.p.y + 1.82, z = f.p.z + k * 0.8, V = 31, t = d / V, er = 0.25 + 0.012 * d, X = ju.p.x + ju.v.x * t * 0.6 + az(er) - x, Y = ju.ojos() - 0.40 + 0.5 * 7.2 * t * t + az(er * 0.7) - y, Z = ju.p.z + ju.v.z * t * 0.6 + az(er) - z, l = hyp(X, Y, Z); J.flechas.dispara('flecha', x, y, z, X / l, Y / l, Z / l, V, 12, this.quien); J.son.toca('arco_suelta', { x, y, z, vol: 1, tono: 0.8, ref: 10, max: 80 }); this.n++; if (this.n === 1) J.hud.pista('heracles8', true); }
  humo() { const { J, f } = this; for (let i = 0; i < 46; i++) J.fx.una(f.p.x + az(1), f.p.y + Math.random() * 2.3, f.p.z + az(1), az(1.2), 0.3 + Math.random() * 0.8, az(1.2), 1.1 + Math.random() * 0.8, 0.14 + Math.random() * 0.2, 0.20, 0.24, 0.25, 0.32, -0.12); }
  // «Me conoció enseguida, y me habló llorando»
  conoce() { const { P, f, J } = this; this.e = 'habla'; this.t = 0; f.ani.postura('libre'); P.S.di('her1', ['Heracles', 'Odiseo. También tú arrastras una mala suerte.', 2.8], ['Heracles', 'A mí me mandaron aquí a por ese perro.', 2.6], ['Heracles', 'El hierro lo enfada. Lo que lo para es su cadena: que se le enrede en las piedras.', 3.8], ['Heracles', 'Y es goloso. Las tres bocas.', 2.2]); J.gloria(20, 'Heracles te conoce'); P.sigue(); }
}

// ------------------------------------------------------------------ la explanada
export class Puerta {
  constructor(E) { this.E = E; this.S = E.S; this.J = E.J; this.M = E.M; this.t = 0; this.gG = 0; this.tr = [0, 0]; this.vT = [0, 0]; this.ola = 0; this.tO = 0; this.cae = []; this.M.hitos.forEach((h) => h.tumba(0)); this.S.porton(0); this.nav(); const P = this.M.porton; this.J.lucesDin.push(this.luz = { x: P.x - PORTON.dx * 1.9, y: P.y + 2.7, z: P.z - PORTON.dz * 1.9, f: 0, c: [0.62, 0.80, 0.86], on: true, dia: true }); } // la claridad que se cuela por las rendijas
  static donde(p) { return p === 5 ? [34.4, -34.8, -0.44] : p === 6 ? [27.8, -20.6, -0.45] : [18.4, -11.8, -0.8]; }
  get va() { return this.E.va && this.E.pu === this; }
  get ju() { return this.J.jug; }
  nav() { this.J.nav.repasa(11, 34, -21, 3, this.S.isla); }
  quita() { const L = this.J.lucesDin, i = L.indexOf(this.luz); if (i >= 0) L.splice(i, 1); this.her?.quita(); this.her = null; if (this.J.jefe === this.pe) this.J.jefe = null; this.M.hitos.forEach((h) => h.tumba(0)); }
  ini(p, h) {
    const { S, J } = this; for (const i of bits(h.h || 0)) this.M.hitos[i].tumba(1, 0.6 + i * 1.9); this.nav(); for (const i of bits(h.t || 0)) { this.tr[i] = 1; this.M.porton.tranca.pon(i, 0, 1); } this.ola = this.libres; if (p === 5) { this.her = new Heracles(this); J.son.estado('tension'); } this.perro(p === 7 ? [0, 1, 2] : bits(h.c || 0)); if (p === 7) { this.pe.pon('cae'); this.pe.cu.ech = this.pe.cu.echQ = 1; this.pe.echado = true; this.pe.estado = 'guion'; this.pe.control = (o, d) => { o.tM += d; o.m_ronca(d); }; J.son.estado('tension'); } else if (h.c) S.di('otra', ['Odiseo', 'Otra vez en pie. Pero no todas.', 2]);
  }
  perro(dormidas) {
    const { S, J } = this, [g] = S.nace([{ tipo: 'cerbero', x: CAMA[0], z: CAMA[1], g: 1.35, clave: 'k', dormidas, despierta: () => { S.di('des', ['Odiseo', 'Tres cabezas. Y las tres me han visto.', 2.4]); J.son.estado('combate'); S.texto(); }, pelea: (o) => { J.jefe = o; J.hud.pista('cerbero8', true); S.texto(); }, traba: () => { S.interactua(); S.texto(); this.nTr = (this.nTr || 0) + 1; if (this.nTr === 1) S.di('tra', ['Odiseo', 'Ahora no llega. ¡La torta!', 1.8]); }, suelta: () => { S.interactua(); S.texto(); S.di('sue', ['Odiseo', 'Se desenreda. Otra vuelta.', 1.6]); }, cabeza: (o, i, dulce) => this.cabeza(o, i, dulce), arranca: (h, a) => this.arranca(h, a), vencido: () => this.vencido() }]); this.pe = g; g.duerme();
  }
  // Heracles ha hablado: queda el perro
  sigue() { this.E.logra('Heracles', { p: 6 }); this.E.pasa(6); this.J.son.estado('sigilo'); }
  get hechas() { return this.pe.duermen.reduce((a, q, i) => a + (q ? 1 << i : 0), 0); }
  // La tranca: cuántos lados cuelgan ya del suelo
  get libres() { return this.tr[0] + this.tr[1]; }
  get sueltos() { return this.tr[0] + 2 * this.tr[1]; }
  get caidas() { return this.M.hitos.reduce((a, h, i) => a + (h.k > 0 ? 1 << i : 0), 0); }
  cabeza(o, i, dulce) {
    const { S, J } = this, n = o.n; if (dulce) { J.cuenta.tortas8 = (J.cuenta.tortas8 || 0) + 1; J.gloria(30, ['Una duerme', 'Dos duermen', 'Las tres duermen'][n - 1]); } else J.gloria(15, 'Una cabeza menos'); S.interactua(); S.texto(); if (n === 3) return;
    S.di('cab' + n, ...(n === 1 ? [['Odiseo', dulce ? 'Harina y miel. Una duerme.' : 'Una. Quedan dos.', 1.8]] : [['Odiseo', 'Queda una. Y es la que más ladra.', 2]])); J.luego(2.4, () => { if (this.va && this.pe === o && o.n === n) this.E.logra(n === 1 ? 'una cabeza duerme' : 'dos cabezas duermen', { p: 6, c: this.hechas, h: this.caidas, t: this.sueltos }); });
  }
  // La piedra no aguanta el tirón
  arranca(h, a) { const { J } = this; if (h.k > 0) return; h.k = 0.001; this.cae.push({ h, a, v: 0.25 }); J.son.toca('crujido', { x: h.x, y: h.y + 1, z: h.z, vol: 1, tono: 0.5, ref: 12 }); J.fx.polvo(h.x, h.y + 0.2, h.z, 18, 1.4); J.hud.aviso('¡Ha arrancado la piedra!', 1.8); }
  vencido() { const { S, J } = this; J.jefe = null; J.son.estado('tension'); J.cuenta.perro8 = J.cuenta.herido8 ? 0 : 1; S.di('ven', ['Odiseo', 'Duerme. Heracles se lo llevó a la fuerza. Yo solo quiero salir.', 3.2], ['Odiseo', 'Ese ruido. Vienen todos.', 2]); this.E.logra('Cerbero duerme', { p: 7, t: this.sueltos }); this.E.pasa(7); }

  // ------------------------------------------------------------ lo que se puede hacer
  usables() {
    const { J, S, pe, M } = this, l = [], p = S.paso_, yo = this, P = M.porton; if (p < 6 || !pe) return l;
    if (p === 6) { let i = 0; const cual = () => (J.usando && J.uso?.torta ? i : (i = Math.max(0, pe.mas(J.jug.p.x, J.jug.p.z)))), Q = () => pe.morro(cual()); l.push({ torta: true, get x() { return Q().x; }, get y() { return pe.p.y + 1; }, get z() { return Q().z; }, r: 2.5, texto: 'Darle la torta', mant: 0.95, cola: 0.3, bajo: true, ok: () => pe.manso && pe.n < 3, faena: { tipo: 'convida', punto: Q, mira: Q }, empieza: () => { pe.come = true; J.son.toca('gruno', { x: pe.p.x, y: pe.p.y + 1, z: pe.p.z, vol: 0.7, tono: 0.9 }); }, suelta: () => { pe.come = false; }, haz: () => { pe.come = false; if (pe.manso) pe.come_(i); } }); }
    // Primero la tranca: un lado y luego el otro. Si te dan, vuelve a caer en los garfios
    const T = P.tranca, puede = () => S.paso_ === 7 || pe.trabado; if (this.libres < 2) { for (const i of [0, 1]) { if (this.tr[i]) continue; const s = i ? 1 : -1, lado = (a, b) => ({ x: P.x + PORTON.dx * a - PORTON.dz * b, z: P.z + PORTON.dz * a + PORTON.dx * b }), q = lado(-0.75, s * 0.95); l.push({ x: q.x, y: P.y + 1.1, z: q.z, r: 1.9, texto: 'Descolgar la tranca', mant: 2.3, cola: 0.35, bajo: true, ok: () => !this.tr[i] && puede(), faena: { tipo: 'levanta', baja: () => 0.20 * (1 - T.l[i].k), punto: (e) => T.en(s * 0.95 + e * 0.21), mira: () => T.en(s * 0.95), sitio: () => lado(-0.78, s * 0.95), fuerza: () => S.empellon(1) }, empieza: () => J.son.toca('crujido', { x: q.x, y: P.y + 1.4, z: q.z, vol: 0.7, tono: 0.8, ref: 7 }), mientras: (u, dt) => { T.pon(i, suave(0.30, 1, u) + 0.02 * Math.sin(this.t * 31) * suave(0.2, 0.4, u) * suave(1, 0.8, u), 0); J.jug.tiembla(0.003); if (Math.random() < dt * 0.9) J.son.toca('grunido', { vol: 0.3, tono: 0.85 }); }, haz: () => this.descuelga(i) }); } return l; }
    // Con el perro dormido, o mientras no llega, se empuja. Lo que se abre, abierto queda
    const nx = -PORTON.dz, nz = PORTON.dx, K = () => yo.gG, cara = (s, h, y) => { const o = P.hojas[s > 0 ? 1 : 0], a = o.rotation.y, d = 0.86, k = s; return [o.position.x + Math.cos(a) * d * k - PORTON.dx * 0.10, y, o.position.z - Math.sin(a) * d * k - PORTON.dz * 0.10]; }; void nx; void nz; void hyp;
    l.push({ x: P.x - PORTON.dx * 0.9, y: P.y + 1, z: P.z - PORTON.dz * 0.9, r: 2.3, texto: 'Abrir el portón', mant: 5.2, guarda: true, cola: 0.3, ok: puede, faena: { tipo: 'empuja', pie: true, fuerza: () => S.empellon(1), sitio: () => { const k = K() * 1.0; return { x: P.x - PORTON.dx * (0.74 - k), z: P.z - PORTON.dz * (0.74 - k) }; }, mira: () => ({ x: P.x + PORTON.dx, y: P.y + 1.45, z: P.z + PORTON.dz }), manos: () => { const a = cara(-1, 0, P.y + 1.38), b = cara(1, 0, P.y + 1.38), g = J.jug.g, d = (q) => (q[0] - J.jug.p.x) * Math.cos(g) - (q[2] - J.jug.p.z) * Math.sin(g); return d(a) > d(b) ? [a, b] : [b, a]; }, avance: () => 0.08 + 0.10 * (S.fE || 0) },
      mientras: (k, dt) => { this.abre(Math.max(this.gG, 0.62 * suave(0, 1, k))); J.jug.tiembla(0.004); if (Math.random() < dt * 1.6) J.son.toca('crujido', { x: P.x, y: P.y + 1, z: P.z, vol: 0.9, tono: 0.55, ref: 9 }); if (Math.random() < dt * 0.7) J.son.toca('grunido', { vol: 0.3, tono: 0.85 }); }, haz: () => this.sale() });
    return l;
  }
  // Un lado fuera del garfio: cae a plomo
  descuelga(i) {
    const { J, S } = this; this.tr[i] = 1; this.vT[i] = 0.4; J.gloria(10); if (this.libres === 2) { S.di('tr2', ['Odiseo', '¡Fuera! Ahora, a empujar.', 1.8]); if (S.paso_ === 7) this.E.logra('la tranca, en el suelo', { p: 7, t: 3 }); } else S.di('tr1', ['Odiseo', 'Un lado. Falta el otro.', 1.6]); S.interactua(); S.texto();
  }
  // Vienen todos: los muertos acuden al ruido por la cuesta y, cuando cae la tranca, cierran el paso por detrás
  acuden(n) {
    const { S, J } = this; this.ola = n; if (n === 3) { const x = PORTON.x - PORTON.dx * 10.5, z = PORTON.z - PORTON.dz * 10.5; S.fila(S.baja(4, 5), x, z, -PORTON.dx, -PORTON.dz, 8); S.di('ol3', ['Odiseo', 'Vienen en fila. Como un muro.', 2]); } else { S.sombras(S.baja(3, 4) + n - 1, PATIO.x, PATIO.z, { arrojo: 1 }, 3, 9); if (n === 1) S.di('ol1', ['Odiseo', 'La puerta está atrancada. Y ya los tengo encima.', 2.4]); }
    J.son.estado('combate'); J.son.toca('aliento', { x: PATIO.x, y: PATIO.y + 1.5, z: PATIO.z, vol: 1, tono: 0.6, ref: 12 });
  }
  abre(k) { const P = this.M.porton, a = P.k < 0.5; this.gG = k; P.pon(k); if (a && k >= 0.5) this.J.nav.repasa(P.x - 3.5, P.x + 3.5, P.z - 3.5, P.z + 3.5, this.S.isla); }
  sale() { if (this.fuera_) return; this.fuera_ = true; const { J, S } = this; this.S.porton(1); J.son.toca('derrumbe', { x: PORTON.x, y: PATIO.y + 1, z: PORTON.z, vol: 0.8, tono: 1.5, ref: 12 }); if (S.paso_ === 6) J.gloria(25, 'Por delante de sus narices'); J.luego(0.35, () => { if (this.va) S.acaba(); }); }

  // ------------------------------------------------------------ el paso del tiempo
  paso(dt) {
    const { J, S, pe, ju, M } = this, p = S.paso_; this.t += dt; this.luz.f = acerca(this.luz.f, p >= 6 ? 1.7 * suave(16, 6, hyp(ju.p.x - this.luz.x, ju.p.z - this.luz.z)) : 0, 2, dt); for (const c of [...this.cae]) { c.v += dt * 2.2 * (0.25 + c.h.k); const k = Math.min(1, c.h.k + c.v * dt); c.h.tumba(k, c.a); if (k >= 1) { this.cae.splice(this.cae.indexOf(c), 1); const X = c.h.x + Math.sin(c.a) * 1.3, Z = c.h.z + Math.cos(c.a) * 1.3; J.son.toca('derrumbe', { x: X, y: c.h.y, z: Z, vol: 1, tono: 1.0, ref: 14 }); J.fx.polvo(X, c.h.y + 0.2, Z, 34, 2.2); ju.tiembla(0.08 * suave(14, 2, hyp(ju.p.x - X, ju.p.z - Z))); this.nav(); if (hyp(ju.p.x - X, ju.p.z - Z) < 1.1) ju.hiere(16 * J.dif.dano, { x: c.h.x, z: c.h.z }, 'caida'); } }
    const T = M.porton.tranca; for (const i of [0, 1]) { const c = T.l[i]; if (this.tr[i]) { if (c.f < 1) { this.vT[i] += dt * 5.5; const f = Math.min(1, c.f + this.vT[i] * dt); T.pon(i, c.k, f); if (f >= 1) { const q = T.en(i ? 1.5 : -1.5); J.son.toca('bulto', { x: q.x, y: q.y, z: q.z, vol: 1, tono: 0.7, ref: 10 }); J.son.toca('derrumbe', { x: q.x, y: q.y, z: q.z, vol: 0.6, tono: 1.7, ref: 10 }); J.fx.polvo(q.x, q.y, q.z, 14, 1.2); ju.tiembla(0.03); } } } else if (c.k > 0 && !(J.usando && J.uso?.texto === 'Descolgar la tranca')) T.pon(i, Math.max(0, c.k - dt * 4), 0); }
    if (!pe) return; if (p === 7) { this.tO += dt; const ag = S.agarran(dt); J.lastre = ag > 0.1 && !J.uso ? 1 - 0.86 * ag : 0; if (this.ola < 1 && this.tO > 2.6) this.acuden(1); else if (this.ola < 2 && this.libres > 0 && this.tO > 1) this.acuden(2); else if (this.ola < 3 && this.libres === 2 && this.tO > 1) this.acuden(3); }
    const d = hyp(ju.p.x - pe.p.x, ju.p.z - pe.p.z), v = hyp(ju.v.x, ju.v.z); if (p === 6 && pe.modo === 'duerme') { if (d < 13) S.di('ve', ['Odiseo', 'Ahí está. Duerme delante de la única puerta.', 2.6]); if (d < 6.2 || (d < 10.5 && v > 3.6)) pe.alza(); }
    if (p === 6 && pe.modo === 'tope') J.hud.pista('cerbero8');
  }
  medidor() { const { pe, S } = this; if (!pe || S.paso_ !== 6 || pe.modo === 'duerme' || pe.n === 3) return null; const g = limita(pe.cad.gastada / (LARGO - 3.0)); return { tipo: 'barra', fig: 'cadena', v: pe.trabado ? limita(1 - pe.tM / pe.dT) : g, color: pe.trabado ? '#9fd67a' : '#ffb04a', dy: -92 }; }
  texto(E) { const { pe, S } = this, p = S.paso_, n = pe ? 3 - pe.n : 3; if (p === 5) E('Baja con el escudo en alto', 'Hay un arquero al pie de la cuesta'); else if (p === 6) { if (pe.modo === 'duerme') E('Llega al portón', 'El perro duerme delante'); else if (pe.manso) E('¡Dale la torta!', n === 1 ? 'Queda una cabeza despierta' : `Quedan ${n} cabezas despiertas`); else E('Enreda su cadena', 'Corre alrededor de una piedra: te seguirá'); } else if (this.libres < 2) E('Quita la tranca', this.libres ? 'Falta el otro lado' : 'Descuélgala por los dos lados'); else E('Abre el portón', 'Al otro lado, el bosque y la nave'); }
  marcas(l) { const { pe, S, M, her } = this, p = S.paso_, P = M.porton; if (p === 5 && her) l.push({ x: her.f.p.x, y: her.f.p.y + 2.9, z: her.f.p.z, color: '#c9c2b0' }); else if (p === 6 && pe) { if (pe.manso) { const q = pe.cabeza(); l.push({ x: q.x, y: q.y + 0.7, z: q.z, color: '#ffb04a' }); } else if (pe.modo === 'duerme') l.push({ x: P.x, y: P.y + 3.2, z: P.z, color: '#ffb04a' }); else for (const h of M.hitos) if (!h.k) l.push({ x: h.x, y: h.y + h.h + 0.5, z: h.z, color: '#ffb04a' }); } else if (this.libres < 2) { for (const i of [0, 1]) if (!this.tr[i]) { const q = P.tranca.en(i ? 0.95 : -0.95); l.push({ x: q.x, y: q.y + 0.75, z: q.z, color: '#ffb04a' }); } } else l.push({ x: P.x, y: P.y + 2.6, z: P.z, color: '#ffb04a' }); }
}
void ARGOLLA;
