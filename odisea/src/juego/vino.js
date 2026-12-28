// El vino de Marón. Nadie en su juicio le tiende un cuenco en la mano a quien come hombres: se le llena el suyo cuando no mira.
// Tres veces, y cada una con su maña:
//  1. Sentado junto al fuego. Vuelve la cabeza de cuando en cuando, y antes gruñe.
//  2. Con hambre. Se levanta y ronda la cueva; hay que llegar al cuenco a su espalda.
//  3. Borracho. Cabecea: mientras ronca se vierte, y cuando abre el ojo no se mueve ni un dedo.
import * as THREE from '../../vendor/three.min.js';
import { limita, mezcla, suave, acerca, difAng } from '../nucleo/mates.js';
import { PISO } from '../mundo/antro.js';

const PI = Math.PI, hyp = Math.hypot, az = (k) => (Math.random() - 0.5) * k;
export const MESA = { x: 5.6, z: -56.6 }, ASIENTO = { x: 3.4, z: -41.4 }, G0 = -2.5;
const junto = (a, r) => [ASIENTO.x + Math.sin(G0 + a) * r, ASIENTO.z + Math.cos(G0 + a) * r];
// Dónde queda el cuenco: a su derecha las dos primeras veces y entre sus piernas la última
const SITIO = [junto(-1.5, 2.35), junto(-1.5, 2.35), junto(0.02, 2.05)], GRIETA = [12.9, -58.4], LLENAR = 5.2;
const VUELTA = [[0.8, -38.5], [1.5, -31.8], [8.0, -33.0], [10.4, -41.5], [7.4, -50.2], [1.4, -51.4], [1.3, -46.8]];
const HUECOS = [[12.2, -58.9], [13.5, -57.9], [12.9, -60.0], [11.7, -57.6], [14.0, -59.2], [12.6, -56.9]];

// El chorro: un hilo continuo que cae en arco, se afina y ondula
const AN = 16, LA = 7;
export class Chorro {
  constructor(J) { const g = new THREE.BufferGeometry(), ix = []; for (let i = 0; i < AN; i++) for (let k = 0; k < LA; k++) { const a = i * LA + k, b = i * LA + (k + 1) % LA; ix.push(a, a + LA, b, b, a + LA, b + LA); } this.P = new Float32Array((AN + 1) * LA * 3); this.N = new Float32Array((AN + 1) * LA * 3); g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N, 3)); g.setIndex(ix); this.m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x4a0716, roughness: 0.12, metalness: 0.05, emissive: 0x24030a, emissiveIntensity: 0.7 })); this.m.frustumCulled = false; this.m.visible = false; this.J = J; J.M.escena.add(this.m); }
  pon(b, vx, vz, T, t, k0 = 1) { const { P, N } = this; for (let i = 0, o = 0; i <= AN; i++) { const u = i / AN, s = u * T, r = k0 * mezcla(0.017, 0.0085, Math.sqrt(u)) * (1 + 0.22 * Math.sin(u * 17 - t * 26) + 0.12 * Math.sin(u * 41 - t * 47)), x = b.x + vx * s + 0.006 * u * Math.sin(t * 9 + u * 7), y = b.y - 4.9 * s * s, z = b.z + vz * s; for (let k = 0; k < LA; k++, o += 3) { const a = k / LA * 6.2832, c = Math.cos(a), d = Math.sin(a); P[o] = x + c * r; P[o + 1] = y; P[o + 2] = z + d * r; N[o] = c; N[o + 1] = 0; N[o + 2] = d; } } const g = this.m.geometry; g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; this.m.visible = true; }
  quita() { this.J.M.escena.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}

export class Vino {
  constructor(S) {
    const { J } = S; this.S = S; this.J = J; this.niv = 0; this.visto = 0; this.odre = S.cu > 0; this.t = 0; this.e = 'mira'; this.tE = 0; this.dE = 3.4; this.mir = G0 + 0.7; this.sin = 0; this.fase = 'sienta';
    const q = this.q = S.ciclope({ ...ASIENTO, y: PISO, g: G0, zona: [0, -46, 15, 17.5], pose: 'cicSentado' }); q.alOir = (x, y, z, r, tipo, d) => { this.oye(x, z, r, tipo, d); return true; }; q.alProvocar = () => this.descubre('¡Un aguijón! ¿Quién anda ahí?'); q.callado = true; S.ata(q); q.alCoger = null;
    this.hilo = new Chorro(J); this.esconden(); this.pon(S.cu); this.odreM = S.deja('odre', MESA.x + 0.1, PISO + 1.32, MESA.z, [0.9, 0.6, 0], 2.1); this.odreM.per.raiz.visible = !this.odre; if (S.cu === 1) this.ronda(); else this.sienta();
  }
  get n() { return this.S.cu; }
  // Cada vez que bebe lo suelta donde le cae
  pon(n) { const c = this.J.M.copa, s = this.sitio = SITIO[Math.min(2, n)]; c.position.set(s[0], PISO, s[1]); c.rotation.set(0, 0.4 + n, 0); c.nivel(this.niv); }
  // Los hombres, al hueco del fondo donde no entra su mano
  esconden() { this.J.tropa.l.forEach((g, i) => { const d = HUECOS[i % 6]; g.estado = 'guion'; g.bl = null; g.oculto = true; g.llego = false; g.control = (o, dt) => { if (!o.llego && hyp(d[0] - o.p.x, d[1] - o.p.z) > 0.5) { o.ani.postura(o.k.calma); if (o.anda(d[0], d[1], 3.8, dt, 0.45, PISO) || o.sinRuta) o.llego = true; } else { o.llego = true; o.frena(dt); o.ani.postura('vencido'); } }; }); }
  salen() { for (const g of this.J.tropa.l) if (g.oculto) { g.oculto = false; g.control = null; g.estado = 'combate'; g.ani.postura(g.k.alerta); } }

  // ------------------------------------------------------------ lo que hace él
  sienta() { const q = this.q; this.fase = 'sienta'; this.e = 'mira'; this.tE = 0; this.dE = this.n > 1 ? 3 : 2.6; q.para(); q.posa('cicSentado', { g: G0 }); q.callado = true; q.ebrio = this.n * 0.3; }
  ronda(i = 0) { const q = this.q; this.fase = 'ronda'; q.callado = false; q.ebrio = 0.3; q.camina([...VUELTA.slice(i), ...VUELTA.slice(0, i)], 2.1, () => this.ronda(i), { postura: 'cicAnda' }); }
  vuelve() { const q = this.q; this.sin = 0; this.visto = 0; q.alAcabar = null; if (this.n === 1) { let i = 0, m = 1e9; VUELTA.forEach(([x, z], k) => { const d = hyp(x - q.p.x, z - q.p.z); if (d < m) { m = d; i = k; } }); this.ronda(i); } else this.aAsiento(() => this.sienta()); this.S.texto(); }
  aAsiento(fin) { const q = this.q, d = hyp(q.p.x - ASIENTO.x, q.p.z - ASIENTO.z); this.fase = 'va'; if (d < 1.2) { fin(); return; } q.camina([[ASIENTO.x, ASIENTO.z]], 2.7, fin, { postura: this.n > 1 ? 'cicEbrio' : 'cicAnda' }); }
  // Lo que alcanza a ver: un cono delante de su mirada, y nada si hay piedra en medio
  ve() {
    const { J, q } = this, ju = J.jug, o = q.ojo(), dx = ju.p.x - o.x, dz = ju.p.z - o.z, d = hyp(dx, dz), a = Math.abs(difAng(this.mir, Math.atan2(dx, dz))), cono = this.fase === 'sienta' && this.n > 1 ? 1.15 : 0.62; if (d > 18 || a > cono || !J.col.libre(o.x, o.y, o.z, ju.p.x, ju.ojos() + 0.05, ju.p.z)) return 0;
    return (1 - 0.55 * d / 18) * (a > cono * 0.7 ? 0.6 : 1) * (ju.agachado ? (d > 7 ? 0.45 : 0.8) : 1);
  }
  oye(x, z, r, tipo, d) { if (this.fase === 'caza' || this.fase === 'bebe' || this.niv >= 1) return; if (tipo === 'caldero') return; if (r < 2 || d > r * 1.1) return; this.visto = limita(this.visto + (r > 9 ? 0.34 : 0.13)); if (this.fase === 'sienta' && this.e === 'mira' && this.n < 2) this.tE = Math.max(this.tE, this.dE - 0.2); this.S.di('oido', ['Euríloco', '¡Agáchate! ¡Te oye andar!', 1.8]); }
  // Un caldero lo entretiene: sentado, mira hacia allí; de ronda, va
  ruido(x, z) { const q = this.q; if (this.fase === 'ronda') { q.camina([[mezcla(x, 1, 0.18), mezcla(z, -46, 0.18)]], 3.0, () => { this.fase = 'va'; q.pon('quieto', {}); q.ani.postura('cicCaza'); this.J.luego(3.4, () => { if (this.fase === 'va' && this.n === 1 && this.niv < 1) this.vuelve(); }); }, { postura: 'cicCaza' }); this.J.hud.aviso('Va hacia el ruido', 1.6); return true; } if (this.fase === 'sienta' && this.n < 2) { this.e = 'fuera'; this.tE = 0; this.dE = 6; this.aFuera = Math.atan2(x - q.p.x, z - q.p.z); this.J.hud.aviso('Mira hacia el ruido', 1.6); return true; } if (this.fase === 'sienta') { this.e = 'avisa'; this.tE = 0; this.dE = 0.5; } return false; }
  descubre(txt) {
    const { J, q, S } = this; if (this.fase === 'caza' || this.fase === 'bebe' || this.fase === 'cae' || this.niv >= 1) return; this.fase = 'caza'; this.t = 0; this.sin = 0; this.visto = 1; J.cuenta.pillado = (J.cuenta.pillado || 0) + 1; q.ani.parpado = 0; q.callado = false; J.hud.aviso('¡Te ha visto!', 1.8); J.hud.subtitulo('Polifemo', txt || '¡Un ladrón! ¡En mi vino!', 2); q.ruge(1, 1.05, 1.2); q.puede.coge = false; q.puede.cogeme = false; q.ebrio = this.n > 1 ? 0.6 : 0; q.toca = false; q.cd = 0.5; q.pelea({ coge: false, arroja: false, piso: true, ruge: false }); q.bl = J.jug; q.tBl = 60; if (J.uso) J.cola(0.15); S.texto(); J.hud.pista('huye');
  }
  mira(dt) {
    const { J, q } = this, A = q.ani; let m = this.mir;
    if (this.fase === 'sienta' && this.n < 2) {
      this.tE += dt; const w = this.tE; if (this.e === 'mira') { m = G0 + 0.75 + 0.25 * Math.sin(this.t * 0.9); if (w > this.dE) { this.e = 'avisa'; this.tE = 0; q.suena('bufon', 0.9, 0.85); A.impulso(0.5, 0, 0.5); } } else if (this.e === 'avisa') { m = G0 + 0.55; if (w > 0.85) { this.e = 'barre'; this.tE = 0; } }
      else if (this.e === 'barre') { m = G0 + mezcla(0.4, -1.55, suave(0, 0.9, w) * (1 - suave(2.0, 2.9, w))); if (w > 2.9) { this.e = 'mira'; this.tE = 0; this.dE = (3.6 + Math.random() * 1.8) / (J.dif.ritmo || 1); } } else if (this.e === 'fuera') { m = G0 + limita(difAng(G0, this.aFuera), -1.5, 1.5); if (w > this.dE) { this.e = 'mira'; this.tE = 0; this.dE = 2; } }
    } else if (this.fase === 'sienta') {
      this.tE += dt; const w = this.tE; m = G0; if (this.e === 'mira') { A.parpado = acerca(A.parpado || 0, 1, 5, dt); if (w > 0.5 && !this.ron) { this.ron = true; q.suena('ronquido', 0.9, 1.02); A.impulso(-0.4, 0, 0.5); } if (w > this.dE) { this.e = 'avisa'; this.tE = 0; this.ron = false; q.suena('bufon', 1, 0.95); A.impulso(0.9, 0.3, 0.7); } }
      else if (this.e === 'avisa') { A.parpado = 0.62 + 0.3 * Math.sin(w * 30); if (w > (this.dE < 1 ? 0.5 : 0.8)) { this.e = 'abre'; this.tE = 0; this.dA = 1.5 + Math.random() * 0.9; } } else { A.parpado = acerca(A.parpado || 0, 0, 14, dt); if (w > this.dA) { this.e = 'mira'; this.tE = 0; this.dE = (2.7 + Math.random() * 1.5) / (J.dif.ritmo || 1); } }
    } else if (this.fase === 'ronda') m = q.g + 0.7 * Math.sin(this.t * 0.85); else m = q.g;
    this.mir += difAng(this.mir, m) * Math.min(1, dt * 5); if (this.fase !== 'caza' && this.fase !== 'bebe') { const F = this.F ||= {}, r = this.n > 1 && this.fase === 'sienta' ? 4.5 : 9; F.x = q.p.x + Math.sin(this.mir) * r; F.z = q.p.z + Math.cos(this.mir) * r; F.y = PISO + (this.n > 1 ? 0.4 : 1.4); A.foco = F; }
  }
  paso(dt) {
    const { J, q, S } = this, ju = J.jug; this.t += dt; this.hilo.m.visible = false; this.mira(dt); if (this.bebe) this.traga(dt); if (!ju.vivo) return; if (J.tropa.l.some((g) => !g.oculto)) this.esconden();
    if (this.fase === 'caza') {
      const o = q.ojo(), d = hyp(ju.p.x - q.p.x, ju.p.z - q.p.z), lib = d < 17 && J.col.libre(o.x, o.y, o.z, ju.p.x, ju.ojos(), ju.p.z), h = hyp(ju.p.x - GRIETA[0], ju.p.z - GRIETA[1]) < 2.4; this.sin = lib && !h ? Math.max(0, this.sin - dt) : this.sin + dt * (h ? 1.6 : 1); if ((this.sin > 2.4 || this.t > 13) && q.modo === 'caza') { q.estado = 'guion'; J.hud.aviso(this.sin > 2.4 ? 'Te ha perdido' : 'Se cansa de buscarte', 1.8); J.hud.subtitulo('Polifemo', 'Bah. Ratones.', 1.6); this.vuelve(); } return;
    }
    if (this.fase === 'bebe' || this.fase === 'cae' || this.niv >= 1) { this.visto = 0; return; }
    let v = this.fase === 'va' ? this.ve() * 0.6 : this.ve(); if (this.fase === 'sienta' && this.n > 1) { /* borracho: solo ve lo que se mueve */ const mv = hyp(ju.v.x, ju.v.z) > 0.35 || this.vierte > 0 || !ju.agachado; v = this.e === 'abre' && this.tE > 0.28 && mv ? v * 1.5 : 0; } this.vierte = Math.max(0, (this.vierte || 0) - dt);
    this.visto = limita(this.visto + (v > 0.02 ? (0.18 + 1.15 * v) * (J.dif.vista ?? 1) : -0.30) * dt); if (this.visto > 0.4) S.di('ojo22', ['Euríloco', '¡Mira hacia ti! ¡Atrás!', 1.6]); if (this.visto >= 1) this.descubre();
  }

  // ------------------------------------------------------------ lo que haces tú
  coge() { const { J, S } = this; this.odre = true; this.odreM.per.raiz.visible = false; J.son.toca('chapoteo', { vol: 0.5, tono: 1.4 }); J.hud.dialogo([['Odiseo', 'Dárselo en la mano es darle la mano. Que beba solo.', 3], ['Euríloco', 'Pues que no te vea llenárselo.', 2]]); S.interactua(); S.texto(); J.luego(2, () => J.hud.pista('vino')); }
  mana(dt, u) {
    const { J } = this, b = u.faena.boca; this.vierte = 0.15; if (!b) return; this.niv = Math.min(1, this.niv + dt / LLENAR); J.usoP = this.niv; J.M.copa.nivel(this.niv); const c = this.sitio, y = PISO + 0.18 + 0.4 * this.niv, T = Math.sqrt(Math.max(0.02, b.y - y) / 4.9), vx = (c[0] - b.x) / T, vz = (c[1] - b.z) / T; this.hilo.pon(b, vx, vz, T, this.t); if (Math.random() < dt * 26) J.fx.una(c[0] + az(0.1), y + 0.02, c[1] + az(0.1), az(0.8), 0.6 + Math.random() * 0.6, az(0.8), 0.3, 0.009, 0.10, 0.008, 0.02, 0.85, 9.8);
    if ((this.tCh = (this.tCh || 0) - dt) <= 0) { this.tCh = 0.55; J.son.toca('chapoteo', { vol: 0.32, tono: 1.5 - 0.3 * this.niv }); } if (this.niv >= 1) { J.cola(0.5); this.lleno(); }
  }
  lleno() { const { J, S, q } = this; this.visto = 0; J.hud.aviso('Lleno. ¡Apártate!', 1.8); q.ani.parpado = 0; J.luego(0.9, () => { if (S.fase !== 22 || this.fase === 'bebe') return; J.hud.subtitulo('Polifemo', ['¿Eh? ¿Quién ha llenado mi cuenco?', 'Huele… huele a vino.', 'Mmm. Lleno otra vez.'][this.n], 2.2); if (this.fase === 'sienta') this.alza(); else this.aAsiento(() => { this.sienta(); this.alza(); }); }); S.interactua(); S.texto(); }
  // Lo coge a dos manos, se lo echa entero y lo suelta
  alza() { const { J, q } = this; this.fase = 'bebe'; q.ani.foco = null; q.para(); q.ani.haz('cicBebe', 0.62); this.bebe = { t: 0, a: [...this.sitio], n: this.n }; J.luego(1.7, () => J.son.toca('grunido', { ...q.cabeza(), vol: 0.9, tono: 0.5, ref: 9 })); }
  traga(dt) {
    const b = this.bebe, { J, q, S } = this, c = J.M.copa; b.t += dt; const A = q.mano(0), B = q.mano(1), w = suave(0.15, 0.85, b.t) * (1 - suave(3.25, 3.85, b.t)), d = b.t > 2 ? SITIO[Math.min(2, b.n + 1)] : b.a, m = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 - 0.35, z: (A.z + B.z) / 2 }; c.position.set(mezcla(d[0], m.x, w), mezcla(PISO, m.y, w), mezcla(d[1], m.z, w)); const v = suave(1.1, 1.7, b.t) * (1 - suave(2.7, 3.2, b.t)); c.rotation.set(-0.95 * v * w, q.g, 0, 'YXZ'); this.niv = 1 - suave(1.3, 2.9, b.t); c.nivel(this.niv);
    if (b.t < 4) return; this.bebe = null; this.niv = 0; const n = ++S.cu; this.pon(Math.min(2, n)); q.ebrio = n * 0.3; J.hud.dialogo({ 1: [['Polifemo', '¡Esto no lo dan mis viñas! ¡Esto lo mana el mismo cielo!', 3.4], ['Polifemo', 'Y ahora… ahora tengo hambre.', 2.2]], 2: [['Polifemo', 'Más. ¡Sea quien sea, que ponga más!', 2.8]], 3: [['Polifemo', '¿Quién…? ¿Quién llena mi cuenco?', 2.8], ['Odiseo', 'Nadie. Nadie me llaman mi madre, mi padre y mis compañeros.', 4], ['Polifemo', 'Pues a Nadie me lo comeré el último. Ese es… mi regalo.', 3.6]] }[n]);
    if (n < 3) { S.logra(['', 'el primer cuenco', 'el segundo cuenco'][n], { p: 0, c: n, en: [limita(J.jug.p.x, 4, 12), limita(J.jug.p.z, -57, -47)] }); if (n === 1) { J.luego(3.4, () => { if (S.fase === 22 && this.fase !== 'cae') { this.ronda(); S.di('ronda', ['Euríloco', 'Se levanta. ¡Viene de caza!', 1.8]); } }); this.fase = 'va'; } else { this.sienta(); J.luego(3, () => S.fase === 22 && J.hud.pista('ebrio')); } }
    else { this.fase = 'cae'; q.posa('cicSentado', { g: G0 }); q.ani.foco = null; J.luego(10.6, () => { if (S.fase === 22 && S.paso_ < 1) { q.ani.parpado = 0; this.salen(); S.duerme22(); } }); } S.interactua(); S.texto();
  }
  usables(U) {
    const { J } = this, ju = J.jug; if (!this.odre) { U.push({ x: MESA.x + 0.1, y: PISO + 1, z: MESA.z, r: 3.0, texto: 'Coger el odre', mant: 0.7, cola: 0.3, faena: { tipo: 'quita', punto: () => ({ x: MESA.x + 0.1, y: PISO + 1.4, z: MESA.z }), sitio: () => { const d = Math.sign(ju.p.z - MESA.z) || 1; return { x: MESA.x + 0.1, z: MESA.z + d * 1.55 }; }, mira: () => ({ x: MESA.x + 0.1, y: PISO + 1.3, z: MESA.z }) }, ok: () => !this.odre, haz: () => this.coge() }); return; }
    if (this.n > 2) return; const c = () => J.M.copa.position, u = { x: this.sitio[0], y: PISO + 1, z: this.sitio[1], r: 2.5, texto: 'Llenar su cuenco', mant: 99, guarda: true, faena: { tipo: 'vierte', lleno: () => this.niv, baja: () => 0.30, punto: () => ({ x: c().x, y: PISO + 0.55, z: c().z }), sitio: () => { const p = c(), dx = ju.p.x - p.x, dz = ju.p.z - p.z, d = hyp(dx, dz) || 1; return { x: p.x + dx / d * 1.18, z: p.z + dz / d * 1.18 }; }, mira: () => ({ x: c().x, y: PISO + 0.92, z: c().z }) }, ok: () => !this.bebe && this.niv < 1 && this.fase !== 'caza' && this.fase !== 'cae', mientras: (_, dt, q) => this.mana(dt, q), suelta: () => { u.faena.boca = null; }, haz() { } }; U.push(u);
  }
  texto(E) {
    const n = this.n; if (this.fase === 'caza') return E('¡Escóndete!', 'En la grieta del fondo no te alcanza'); if (!this.odre) return E('Coge el odre de vino', 'En la mesa del fondo'); if (this.fase === 'cae') return E(''); if (this.bebe || this.niv >= 1) return E('Está bebiendo', 'No te muevas de la sombra');
    return E(`Llena su cuenco (${n + 1} de 3)`, n === 0 ? 'Cuando mire a otro lado. Si gruñe, escóndete' : n === 1 ? 'Busca carne. Llega al cuenco a su espalda' : this.e === 'mira' ? 'Ronca: ¡ahora!' : 'Tiene el ojo abierto: ¡quieto!');
  }
  marcas(l) { if (!this.odre) l.push({ x: MESA.x, y: PISO + 2.5, z: MESA.z }); else if (this.fase === 'caza') l.push({ x: GRIETA[0], y: PISO + 2, z: GRIETA[1], color: '#9fc47a', txt: 'Escondite' }); else if (this.niv < 1 && !this.bebe && this.fase !== 'cae') l.push({ x: this.sitio[0], y: PISO + 1.6, z: this.sitio[1] }); }
  // El ojo sobre su cabeza: hasta dónde te ha visto
  medidor() { if (this.fase === 'bebe' || this.fase === 'cae') return null; const o = this.q.cabeza(), dor = this.fase === 'sienta' && this.n > 1; return { x: o.x, y: o.y + 1.35, z: o.z, v: this.fase === 'caza' ? 1 : this.visto, tipo: 'ojo', abre: dor ? 1 - Math.min(1, this.q.ani.parpado || 0) : this.fase === 'sienta' && this.e === 'mira' ? 0.45 : 1, alerta: this.fase === 'caza' || (this.fase === 'sienta' && (this.e === 'avisa' || this.e === 'barre' || this.e === 'abre')) }; }
  acaba() { this.hilo.quita(); this.q.ani.parpado = 0; for (const g of this.J.tropa.l) if (g.oculto) this.salen(); }
}
void PI;
