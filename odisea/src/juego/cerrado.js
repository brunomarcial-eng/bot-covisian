// El puerto cerrado. Odiseo amarra fuera, sube al otero, cruza el prado de los gigantes y sigue a una muchacha hasta la casa de su padre.
//  pasos: 0 amarrar · 1 otear · 2 cruzar hasta la fuente · 3 el gigante de la fuente · 4 seguir a la muchacha · 5 la sala
//         y en despensa.js: 6 la puerta de la despensa · 7 la red y las ratas · 8 el despensero · 9 salir
import { Etapa, PI, hyp } from './etapa.js';
import { FUENTE, OTERO, SALA6, PLAZA } from '../mundo/telepilo.js';
import { limita, suave, acerca, difAng } from '../nucleo/mates.js';
import { hebras } from './faenas.js';
import { Despensa } from './despensa.js';

// Rondas de los pastores: [x, z, pausa, hacia dónde mira al pararse]
const RONDAS = [['lestrigonB', [[21.5, 28.5, 3, -0.6], [25, 17, 1.5, 2.2], [23, 7.5, 3.5, PI]]], ['lestrigonP', [[24, 3, 3, 0.2], [26, -2.5, 2.5, 1.2], [19.4, 0.6, 3, -2.4], [14.6, -1.5, 2.5, -1.4]]], ['lestrigon', [[10.4, 15.5, 3, 0.4], [10.2, 2, 2.5, 1.5], [9.6, -13, 3.5, PI]]]];
const REY = [[4.6, -70.8, 7.5, 2.5], [2.4, -65.2, 1.5, -1.9], [3.4, -57.4, 6, -2.6], [0.6, -54.2, 4.5, 0], [3.6, -62.5, 1.0, 1.6]], VUELTA = [[20.6, -19.5], [17, -26.5], [6.5, -36.6], [0.6, -45.5], [0, -51.2], [6.0, -53.4]], POSTE = { x: -6.6, z: -70.9 };
export class Cerrado extends Etapa {
  constructor(S, h, p) { super(S); this.vig = []; this.tV = 0; void h; void p; }
  donde(h, p) { return p > 8 ? [-3.8, -82.0, 0] : p > 7 ? [-3.6, -86.4, 1.2] : p > 6 ? [-3.8, -81.4, PI] : p > 5 ? [-7.6, -70.2, 2.8] : p > 4 ? [-4.6, -45.8, 2.6] : p > 3 ? [17.0, -13.2, 1.7] : p > 2 ? [14.8, -9.4, 1.7] : p > 1 ? [13.4, 35.6, 2.4] : p > 0 ? [11.6, 57.4, 1.8] : [10.9, 58.5, -0.9]; }
  oleaje(p) { return p.z < -44 ? 0.03 : undefined; }
  ini(h, p) {
    const { J, S, M } = this; M.propia.g.velas.visible = false; M.propia.g.remos.visible = false; this.tapaM = { x: -3.8, z: -69.2 }; J.jug.flechas = Math.max(J.jug.flechas, 18);
    if (p < 2) for (const [x, z, g, m, po] of [[13.9, 60.2, -2.4, 'griegoB', 'libre'], [15.6, 58.6, -1.9, 'griego', 'lanza']]) S.fig(m, { x, z, g, pose: po, armas: po === 'lanza' ? 'ls' : 's' });
    if (p === 0) { J.hud.dialogo([['Euríloco', 'Las otras once han entrado al puerto. Dentro no hay ni una ola.', 3], ['Odiseo', 'Por eso. Nosotros, aquí fuera.', 2]]); } else this.amarra(); if (p === 1) this.sale(); if (p > 1 && p < 4) this.pastores(h);  if (p === 4) this.muchacha(); if (p > 4) this.casa(p);
  }

  // ------------------------------------------------------------ fuera del puerto
  amarra() { const { M } = this; if (this.cabo) return; const n = M.puerto.noray, b = M.propia, c = this.cabo = this.mia(M.alta.cabo(0.030, 14)); M.sitios.puerto.g.add(c.m); void b; c.pon({ x: n[0], y: n[1] + 0.10, z: n[2] }, { x: 6.86, y: 0.76, z: 59.6 }, 0.28, 0); }
  sale() { const { J } = this; J.hud.dialogo([['Odiseo', 'El heraldo salió al alba con dos hombres. Ya tendría que estar aquí.', 3.2], ['Odiseo', 'Voy yo. Si oís el cuerno, cortad la amarra.', 2.6]]); }
  // ------------------------------------------------------------ los que miran
  gigante(tipo, R, clave, i = 0) { const { S, J } = this, [q] = S.nace([{ tipo: 'lestrigon', modelo: tipo, s: (i * 0.37) % 1, x: R[i % R.length][0], z: R[i % R.length][1], g: 0, clave, arpon: tipo === 'lestrigonP' }]); q.posa('libre'); q.vis = 0; q.R = R; q.iRo = i % R.length; q.alProvocar = () => this.descubre(q, true); this.vig.push(q); this.anda(q); void J; return q; }
  anda(q) { const n = q.nR = (q.nR || 0) + 1; q.iRo = (q.iRo + 1) % q.R.length; const [x, z, s, g] = q.R[q.iRo]; q.camina([[x, z]], q.vR || 1.9, () => { q.pon('quieto', { g, postura: 'libre', mientras: (o, dt) => this.otea(o, dt) }); q.ani.postura('libre'); this.J.luego(s, () => { if (this.S.et === this && q.vivo && q.estado === 'guion' && q.nR === n) this.anda(q); }); }, { postura: 'cicAnda', para: () => q.vis > 0.42, mientras: (o, dt) => this.otea(o, dt) }); }
  otea(q, dt) { const F = q._of ||= {}; if (q.vis > 0.30) { const ju = this.ju; F.x = ju.p.x; F.y = ju.ojos(); F.z = ju.p.z; q.vira(Math.atan2(ju.p.x - q.p.x, ju.p.z - q.p.z), 1.4, dt, 0.9); } else { const a = q.g + 0.85 * Math.sin(q.t * 0.55 + q.p.x); F.x = q.p.x + Math.sin(a) * 14; F.z = q.p.z + Math.cos(a) * 14; F.y = q.p.y + 1.2; } q.ani.foco = F; }
  tapado(ju, q) {
    if (!ju.agachado) return false; if (ju.p.z < SALA6.z1 && Math.abs(ju.p.x - this.tapaM.x) < 2.0 && Math.abs(ju.p.z - this.tapaM.z) < 4.5) return hyp(q.p.x - ju.p.x, q.p.z - ju.p.z) > 2.4;
    for (const r of this.M.T.refugios) { const d = hyp(r.x - ju.p.x, r.z - ju.p.z); if (r.tipo === 'laurel' ? d < r.r + 0.8 && hyp(q.p.x - r.x, q.p.z - r.z) > 4.5 : d < r.r + 0.9 && Math.cos(difAng(Math.atan2(r.x - ju.p.x, r.z - ju.p.z), Math.atan2(q.p.x - ju.p.x, q.p.z - ju.p.z))) > 0.25) return true; } return false;
  }
  vigila(dt) {
    const { J } = this, ju = J.jug; this.peor = null; for (const q of this.vig) {
      if (!q.vivo) continue; const d = hyp(q.p.x - ju.p.x, q.p.z - ju.p.z); if (q.estado === 'combate') { q.sin = d > 20 && !q.ve(ju, 44) ? (q.sin || 0) + dt : 0; if (q.sin > 4.5 && !q.fijo) { q.sin = 0; q.para(); q.pon('quieto'); q.estado = 'guion'; q.vis = 0.2; q.det = 0; J.hud.aviso('Te ha perdido', 1.6); this.anda(q); } continue; }
      if (q.estado !== 'guion') continue; const v = this.tapado(ju, q) ? 0 : q.ve(ju, q.alc || 34) * (ju.agachado ? 0.55 : 1), corre = hyp(ju.v.x, ju.v.z) > 3.4 && d < 12 && !ju.agachado; q.vis = limita(q.vis + (v > 0.03 ? (0.14 + v * 0.95) * (J.dif.vista ?? 1) * dt : -0.20 * dt) + (corre ? 0.45 * dt : 0)); if (q.vis > 0.35 && !q.avi) { q.avi = true; q.suena('bufon', 0.8, 1.2); J.hud.pista('pastor'); } if (q.vis < 0.1) q.avi = false; if (!this.peor || q.vis > this.peor.vis) this.peor = q; if (q.vis >= 1) this.descubre(q, false);
    }
  }
  descubre(q, golpe) {
    const { J, S } = this; if (!q.vivo || q.estado === 'combate') return; if (q.tipo === 'muchacha') { this.grita(q); return; } J.cuenta.vistos = (J.cuenta.vistos || 0) + (golpe ? 0 : 1); q.vis = 1; q.nR = (q.nR || 0) + 1; q.ani.foco = null; q.pelea(); q.bl = J.jug; q.tBl = 9; q.ruge(0.9, 1.1); if (golpe) q.gasta(26, true); else J.hud.aviso(q.tipo === 'antifates' ? '¡Antífates te ha visto!' : '¡Te ha visto!', 1.8); J.hud.pista('piernas', true); S.texto();
  }

  // ------------------------------------------------------------ el prado
  pastores(h) { RONDAS.forEach(([m, R], i) => { if (h?.k?.includes(i)) return; const q = this.gigante(m, R, 'g', i === 0 ? 2 : 0); q.nP = i; }); if (!h?.fu) this.enFuente(); }
  caidos() { return RONDAS.map((_, i) => i).filter((i) => !this.vig.some((q) => q.nP === i && q.vivo)); }
  enFuente() { const { J, S } = this, q = this.gigante('lestrigonB', [[24.0, -10.6, 9, 1.9], [22.4, -12.6, 4, 2.6]], 'f', 1); q.vR = 1.4; q.alc = 22; q.fijo = true; this.fu = q; void S; void J; }
  // ------------------------------------------------------------ la muchacha
  muchacha() { const { J, S } = this, [q] = S.nace([{ tipo: 'muchacha', x: 17, z: -26.5, g: 0.6, clave: 'm' }]); q.posa('libre'); q.vis = 0; q.alc = 26; q.alProvocar = () => this.grita(q); this.mu = q; this.fM = 'viene'; J.hud.dialogo([['Odiseo', 'Viene alguien. Escóndete.', 1.8]]); q.camina([[20.6, -19.5], [24.2, -14.6]], 2.4, () => { this.fM = 'llena'; q.pon('quieto', { g: 1.2 }); q.ani.postura('libre'); this.tM = 0; J.son.toca('chapoteo', { x: FUENTE.x, y: 15, z: FUENTE.z, vol: 0.5, tono: 1.3 }); }, { postura: 'cicAnda' }); }
  grita(q) { const { J, S } = this; if (this.tGr > J.t) return; this.tGr = J.t + 14; q.vis = 0; J.cuenta.vistos = (J.cuenta.vistos || 0) + 1; q.suena('grunido', 1, 1.9); q.ani.grita(1.2); J.hud.aviso('¡Ha gritado!', 1.8); J.hud.subtitulo('La muchacha', '¡Padre! ¡Hombrecillos! ¡Hay hombrecillos!', 2.6); const l = [[17, -27], [26, -5.5], [6, -37], [12, -10]].filter(([x, z]) => hyp(x - this.ju.p.x, z - this.ju.p.z) > 12).sort((a, b) => hyp(a[0] - this.ju.p.x, a[1] - this.ju.p.z) - hyp(b[0] - this.ju.p.x, b[1] - this.ju.p.z))[0] || [26, -5.5]; const g = this.gigante('lestrigon', [[l[0], l[1], 2, 0], [this.ju.p.x, this.ju.p.z, 3, 0]], 'g', 0); g.vis = 0; J.luego(0.4, () => { if (S.et === this && g.vivo) { g.pelea(); g.bl = J.jug; g.tBl = 9; g.fijo = true; } }); }
  sigue(dt) {
    const { J, S } = this, q = this.mu, ju = J.jug, d = hyp(q.p.x - ju.p.x, q.p.z - ju.p.z), pelea = this.vig.some((g) => g.vivo && g.estado === 'combate'); this.tM = (this.tM || 0) + dt; if (this.fM === 'llena') { if (this.tM > 5 && !pelea) { this.fM = 'va'; this.iV = 0; this.tM = 0; this.tG = 7; J.hud.pista('sigue', true); S.di('si', ['Odiseo', 'Ahora la casa. Despacio.', 1.8]); this.echa(q); S.texto(); } }
    else if (this.fM === 'va') { const para = this.para = pelea || d > 24 || this.gira > 0; if (!pelea && this.iV < 4) { if (this.gira > 0) { this.gira -= dt; if (this.gira <= 0) { q.mo.g = undefined; this.echa(q); this.tG = 6.5 + Math.random() * 3.5; } } else if ((this.tG -= dt) <= 0) { this.gira = 2.7; q.pon('quieto', { g: Math.atan2(ju.p.x - q.p.x, ju.p.z - q.p.z) + (Math.random() - 0.5) * 1.1 }); q.ani.postura('libre'); q.suena('bufon', 0.5, 1.7); } } void para; }
    if (this.fM !== 'fuera' && q.estado === 'guion' && !pelea) { const v = this.tapado(ju, q) ? 0 : q.ve(ju, 28) * (ju.agachado ? 0.55 : 1); q.vis = limita(q.vis + (v > 0.03 ? (0.14 + v * 0.9) * (J.dif.vista ?? 1) * dt : -0.25 * dt) + (hyp(ju.v.x, ju.v.z) > 3.4 && d < 10 && !ju.agachado ? 0.45 * dt : 0) + (d < 5 ? 0.6 * dt : 0)); if (!this.peor || q.vis > this.peor.vis) this.peor = q; if (q.vis >= 1) this.grita(q); }
    if (this.fM === 'fuera' && d < 13 && ju.p.z < -40 && !pelea) { this.logra('la casa de Antífates', { p: 5 }); this.casa(); this.pasa(5); }
  }
  echa(q) { q.camina(VUELTA.slice(this.iV).map((v) => v), 2.05, () => { this.fM = 'fuera'; q.quita(); const l = this.J.guardias, i = l.indexOf(q); if (i >= 0) l.splice(i, 1); if (this.peor === q) this.peor = null; this.S.texto(); }, { postura: 'cicAnda', para: () => this.para && !(this.gira > 0), mientras: (o) => { this.iV = VUELTA.length - o.mo.L.length + o.mo.i; } }); }

  // ------------------------------------------------------------ la sala de Antífates
  casa(p = 5) {
    const { J, S } = this; this.de = this.mia(new Despensa(this)); if (p > 6) { this.her = S.fig('heraldo', { x: -2.75, z: -79.2, g: 0, pose: 'libre' }); this.listo = true; this.de.ini(p); return; } for (const g of [...this.vig]) if (g.estado !== 'combate') { const l = J.guardias, i = l.indexOf(g); if (i >= 0) l.splice(i, 1); g.quita(); } this.vig = this.vig.filter((g) => J.guardias.includes(g)); const [q] = S.nace([{ tipo: 'antifates', x: REY[0][0], z: REY[0][1], g: 2.5, clave: 'r' }]); q.posa('libre'); q.vis = 0; q.R = REY; q.iRo = 4; q.vR = 1.7; q.alc = 24; q.fijo = true; q.alProvocar = () => this.descubre(q, true); this.rey = q; S.pol = q; this.vig.push(q); this.anda(q);
    this.her = S.fig('heraldo', { x: POSTE.x + 0.52, z: POSTE.z, g: PI / 2, pose: p > 5 ? 'libre' : 'atado' }); this.reina = S.fig('reina', { x: 2.3, z: -63.4, g: -0.75, pose: 'libre', talla: 2.75 }); this.reina.p.y = PLAZA; if (p > 5) { this.listo = true; return; } S.di('sala', ['Odiseo', 'Está vivo. El heraldo está vivo.', 2.2]);
  }
  suelta() { const { J, S } = this; J.gloria(60, 'El heraldo, libre'); J.son.toca('cuerda', { vol: 0.8 }); hebras(J, { x: POSTE.x + 0.4, y: PLAZA + 1.1, z: POSTE.z }, 16, 1.2); this.her.ani.postura('libre'); this.listo = true; this.logra('el heraldo, libre', { p: 6 }); this.pasa(6); this.de.avisa(); }
  alCaer(g) { this.de?.alCaer(g); }

  usables() {
    const { S, J, M } = this, p = S.paso_, n = M.puerto.noray, yo = this;
    if (p === 0) return [{ x: n[0], y: n[1] + 0.7, z: n[2], r: 2.2, texto: 'Amarrar la nave a la roca', mant: 2.2, cola: 0.3, ok: () => S.paso_ === 0, faena: { tipo: 'ata', sitio: () => ({ x: n[0] + 0.72, z: n[2] - 0.55 }), punto: () => ({ x: n[0] + 0.18, y: n[1] + 0.20, z: n[2] - 0.14 }), mira: () => ({ x: n[0], y: n[1] + 0.16, z: n[2] }) }, haz: () => { this.amarra(); J.gloria(10); this.logra('la nave, amarrada fuera', { p: 1 }); this.sale(); this.pasa(1); } }];
    if (p === 1) return [{ x: OTERO.x, y: S.suelo(OTERO.x, OTERO.z) + 1, z: OTERO.z, r: 2.6, texto: 'Otear', mant: 2.6, ok: () => S.paso_ === 1, mientras: (q, dt) => { const ju = J.jug; ju.g += difAng(ju.g, Math.atan2(1 - ju.p.x, -46 - ju.p.z)) * Math.min(1, dt * 2.4); ju.cab = acerca(ju.cab, -0.02, 2, dt); J.cam.fov = J.fov * (1 - 0.30 * suave(0, 0.6, q)); J.cam.updateProjectionMatrix(); }, haz: () => { this.logra('el humo, a la vista', { p: 2 }); this.pastores(); this.pasa(2); J.hud.dialogo([['Odiseo', 'Humo. Ni un campo labrado, ni un buey. Solo humo.', 3], ['Odiseo', '¿Qué clase de hombre necesita un carro así?', 2.6]]); J.hud.pista('pastor', true); } }];
    if (p === 5 && !this.listo) return [{ x: POSTE.x, y: PLAZA + 1.1, z: POSTE.z, r: 1.9, texto: 'Soltar al heraldo', mant: 2.4, cola: 0.2, ok: () => !yo.listo, guarda: this, faena: { tipo: 'corta', punto: () => ({ x: POSTE.x + 0.30, y: PLAZA + 1.02, z: POSTE.z - 0.30, tx: 0.2, ty: 0.1, tz: 1 }), mira: () => ({ x: POSTE.x + 0.3, y: PLAZA + 1.1, z: POSTE.z }) }, mientras: (q, dt) => { if (Math.random() < dt * 14) hebras(J, { x: POSTE.x + 0.3, y: PLAZA + 1.02, z: POSTE.z - 0.3 }, 2, 0.8); if (q > 0.1) S.di('cal', ['Heraldo', 'No hagas ruido. Por lo que más quieras.', 2.2]); }, haz: () => yo.suelta() }]; return p > 5 ? this.de?.usables() || [] : [];
  }
  paso(dt) {
    const { S, J } = this, p = S.paso_, ju = J.jug; this.de?.paso(dt); if (p > 6) return; this.vigila(dt); if (p === 2) { if (this.tP > 9 && ju.p.z < 24) S.di('mi', ['Odiseo', 'Ese pastor mide como un mástil.', 2.2]); if (hyp(ju.p.x - FUENTE.x, ju.p.z - FUENTE.z) < 14.5 && !this.vig.some((q) => q.vivo && q.estado === 'combate')) { J.cuenta.callada = !J.cuenta.vistos; this.logra('la fuente Artacia', { p: 3, k: this.caidos() }); if (this.fu.vivo) S.di('fu', ['Odiseo', 'Ese no se mueve de la fuente. Y hay que llegar al agua.', 3]); this.pasa(3); } }
    if (p === 3 && this.fu && !this.fu.vivo) { this.fu = null; this.logra('el gigante, en el suelo', { p: 4, k: this.caidos() }); J.luego(2.2, () => { if (this.va) { this.pasa(4); this.muchacha(); } }); } if (p === 4 && this.mu) this.sigue(dt);
  }
  texto(E) { const p = this.S.paso_; if (p > 5) { this.de?.texto(E); return; } if (p === 0) E('Amarra la nave fuera', 'Al noray de piedra'); else if (p === 1) E('Sube al otero', 'Busca señales de gente'); else if (p === 2) E('Llega hasta la fuente', 'Que no te vean los pastores'); else if (p === 3) E(this.fu ? 'Derriba al gigante de la fuente' : ''); else if (p === 4) E(this.fM === 'viene' || this.fM === 'llena' ? 'Escóndete' : this.fM === 'fuera' ? 'Entra en la casa' : 'Síguela sin que te vea', this.fM === 'va' ? 'Ni muy cerca, ni muy lejos' : ''); else if (p === 5) E(this.listo ? '' : 'Suelta al heraldo', this.listo ? '' : this.rey?.estado === 'combate' ? '¡Te ha visto! ¡Date prisa!' : 'Pasa por debajo de la mesa'); }
  marcas(l, m) {
    const p = this.S.paso_, n = this.M.puerto.noray; if (p === 0) l.push({ x: n[0], y: n[1] + 1.8, z: n[2] }); if (p === 1) { const q = this.ju.p; q.z > 50 ? m(24.4, 54.2, 2) : q.z > 42 && q.x > 20 ? m(23.2, 43.4, 2) : m(OTERO.x, OTERO.z, 2.4); } if (p === 2) l.push({ x: FUENTE.x, y: this.S.suelo(FUENTE.x - 3, FUENTE.z + 2) + 3.4, z: FUENTE.z });
    for (const q of this.vig) if (q.vivo) { const o = q.cabeza(), d = hyp(q.p.x - this.ju.p.x, q.p.z - this.ju.p.z); if (d < 40 || q.estado === 'combate') l.push({ x: o.x, y: o.y + 1.1, z: o.z, color: q.estado === 'combate' ? '#c4553c' : q.vis > 0.7 ? '#ff4a2a' : q.vis > 0.28 ? '#ffb04a' : '#cfd6c8', sec: true }); } if (p === 4 && this.mu && this.fM !== 'fuera') { const o = this.mu.cabeza(); l.push({ x: o.x, y: o.y + 1.6, z: o.z }); } if (p === 4 && this.fM === 'fuera') m(0, -48, 3); if (p === 5 && !this.listo) l.push({ x: POSTE.x, y: PLAZA + 2.7, z: POSTE.z }); if (p > 5) this.de?.marcas(l, m);
  }
  medidor() { const d = this.de?.medidor(); if (d) return d; const q = this.peor; if (!q || !q.vivo || q.vis < 0.02 || q.estado !== 'guion') return null; const o = q.cabeza(); return { x: o.x, y: o.y + 1.4, z: o.z, tipo: 'ojo', v: q.vis, abre: 1, alerta: q.vis > 0.6 }; }
}
