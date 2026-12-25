// La copa de oro. Beber sabiendo lo que lleva, apretar la hierba mientras la mano se vuelve pezuña, sacar la espada cuando ella alza la vara
// y romperle el hechizo con su propia luz. A Circe no se la mata: se la hace jurar.
//  pasos: 0 beber · 1 el cambio · 2 la vara · 3 la pelea (r: 0 los rayos, 1 a oscuras, 2 los leones) · 4 la espada en el cuello
import { Etapa, PI, hyp, az } from './etapa.js';
import { Rayo, Lazo, brilla } from './maga.js';
import { CASA } from '../mundo/eea.js';
import { limita, mezcla, suave, acerca, acercaAng, difAng } from '../nucleo/mates.js';

const SILLA = [-6.05, -110.2, PI / 2], PIE = [-4.85, -110.2], ELLA = [-3.70, -109.80], TOPE = 0.36, DURA = 23, FLOR = 205;
// Dónde aparece en cada ronda; en la segunda, casi siempre tras el telar o en los rincones
const SITIOS = [[[0, -116.9], [6.7, -114.4], [-6.7, -114.6], [6.4, -106.0], [0, -104.4]], [[0, -119.4], [8.2, -117.2], [-8.0, -117.0], [0, -119.4], [7.6, -104.6]], [[0, -116.9], [6.8, -114.6], [-6.8, -114.6], [0, -104.4]]];
const PLAN = [['rayo', 'rayo', 'lazo', 'vete'], ['doble', 'lazo', 'doble', 'vete'], ['rayo', 'lazo', 'rayo', 'vete']], HITO = ['la espada', 'a oscuras', 'los leones'], LEONES = [[-7.4, -112.8], [7.4, -107.6]];

export class Copa extends Etapa {
  constructor(S) { super(S); this.beb = 0; this.c = 0; this.mx = 0; this.fz = 0; this.ult = 0; this.fl = 0; this.ap = 0; this.z = 0; this.flor = 1; this.r = 0; this.i = 0; this.rayos = []; this.lazos = []; this.ff = []; this.lado = 1; this.tCerca = 0; }
  donde(h, p) { return p > 2 ? [...PIE, PI / 2] : SILLA; }
  oleaje() { return 0; }
  ini(h, p) {
    const { J, S } = this; this.M.casa.abre(0); S.cancion(false); J.manca = [0, 0]; J.muda = [0, 0]; J.mareo = 0; this.r = h?.r || 0; this.flor = h?.flor ?? 1; this.mx = h?.mx || 0;
    this.ella = S.nace([{ tipo: 'circe', x: ELLA[0], z: ELLA[1], y: CASA, g: -PI / 2, clave: 'circe', suelta: (q) => this.suelta(q), enlaza: () => this.enlaza(), rompe: () => this.rompe(), rehecha: () => this.rehecha(), cede: () => this.cede(), acosa: () => this.acosa(), suelo_: () => this.piso(), fuerza: () => (this.r ? 65 : 100) }])[0]; const e = this.ella; e.control = (g, dt) => { const ju = this.ju; g.g = acercaAng(g.g, Math.atan2(ju.p.x - g.p.x, ju.p.z - g.p.z), 4, dt); g.ani.foco = g.foM; };
    this.luz = { x: -5.2, y: CASA + 2.1, z: -109.3, f: 2.6, c: [1, 0.80, 0.56], on: true, dia: true }; J.lucesDin.push(this.luz);
    this.mia({ quita: () => { const n = J.lucesDin.indexOf(this.luz); if (n >= 0) J.lucesDin.splice(n, 1); for (const o of [...this.rayos, ...this.lazos]) o.quita(); J.muda = null; J.manca = null; J.mareo = 0; J.jefe = null; this.levanta(); } });
    if (p < 3) { this.sienta(); e.ani.postura('damaCopa'); if (!p) { this.dice('ini', 'Bebe, extranjero. Lo he mezclado yo misma.', 2.8); J.hud.pista('bebe7', true); } else { e.ani.postura('maga'); this.c = 0.02; J.hud.pista('late7', true); } J.son.estado('tension'); }
    else this.pelea(true);
  }
  // Circe habla, y mueve los labios
  dice(k, t, s) { if (this.S.di(k, ['Circe', t, s])) this.ella.ani.habla(s); }
  // ------------------------------------------------------------ en la silla de plata
  sienta() { const ju = this.ju; ju.coloca(SILLA[0], CASA, SILLA[1], SILLA[2], -0.10); ju.modo = 'guion'; ju.agachado = false; ju.at = null; ju.bloquea = false; document.body.classList.add('bogando'); this.P = this.S.porte = { f: { tipo: 'brinda', ocupa: true, agacha: () => 0.44 * (1 - suave(0.45, 1, this.z)), avance: () => 0 }, p: 0, t: 0, fin: 0 }; }
  levanta() { const { S } = this; if (S.porte === this.P) S.porte = null; S.accion = null; this.J.usando = false; if (this.ju.modo === 'guion') this.ju.modo = 'pie'; document.body.classList.remove('bogando', 'despierta'); }
  asiento(dt) { const ju = this.ju; this.P.t = this.t; ju.p.x = SILLA[0] + 1.0 * suave(0.45, 1, this.z); ju.p.z = SILLA[1]; ju.p.y = CASA; ju.v.x = ju.v.z = 0; ju.g += difAng(ju.g, SILLA[2] + limita(difAng(SILLA[2], ju.g), -0.75, 0.75)) * Math.min(1, dt * 6); ju.cab = acerca(ju.cab, limita(ju.cab, -0.52, 0.42), 5, dt); }
  bebe(dt) {
    const { J, S } = this, si = J.ent.mantiene('usar') && !J.bloqueo; S.accion = { texto: 'Beber' }; J.usando = si; const v = this.beb; this.beb = limita(v + (si ? dt / 2.7 : v > 0.03 ? -dt / 2.2 : 0)); this.P.p = 0.92 * this.beb; if (si && this.beb > 0.3 && Math.floor(this.beb * 6) !== Math.floor(v * 6)) J.son.toca('trago', { vol: 0.5, tono: 0.95 + az(0.1) });
    if (this.beb < 1) return; J.usando = false; S.accion = null; J.son.toca('caldero', { vol: 0.35, tono: 1.7 }); this.ella.ani.postura('maga'); J.jug.tiembla(0.05); this.logra('la hierba', { p: 1 }); S.pasa(1); this.dice('ya', 'Así. Hasta el fondo.', 2.0); J.hud.pista('late7', true);
  }
  // ------------------------------------------------------------ el cambio: al compás del corazón, la hierba en el puño
  cambio(dt) {
    const { J, S } = this, ju = this.ju, t = this.tP, r = J.dif.ritmo || 1, f = this.P.f; if (f.tipo !== 'muda') this.P.f = { ...f, tipo: 'muda', k: () => limita(this.c), aprieta: () => this.ap, saca: () => this.z }; this.P.p = 1; this.ap = acerca(this.ap, 0, 5, dt); this.fl = acerca(this.fl, 0, 4, dt); this.vista(dt);
    if (t < 1.1) { this.c = acerca(this.c, 0.02, 3, dt); return; } if (!this.v1) { this.v1 = true; J.son.toca('chillido', { vol: 0.35, tono: 0.7 }); J.son.toca('grunido', { vol: 0.5, tono: 0.8 }); ju.tiembla(0.06); this.c = 0.15; this.fz = 0.1; S.di('man', ['Odiseo', 'La mano. No es mi mano.', 2.0], ['Odiseo', 'La hierba… Aprieta.', 1.8]); }
    S.accion = { texto: 'Apretar la hierba' }; const u0 = this.fz; this.fz += dt / mezcla(1.42, 0.90, limita(t / DURA)) * Math.sqrt(r); if (Math.floor(this.fz) !== Math.floor(u0)) { J.son.toca('latido', { vol: 0.9, var: 0 }); J.son.toca('latido', { vol: 0.55, en: 0.16, tono: 0.9, var: 0 }); }
    const k = Math.round(this.fz + 0.05), d = this.fz - k, bien = d > -0.20 && d < 0.10; this.c = limita(this.c + dt * 0.017 * r); if (J.ent.pulsa('usar') && !J.bloqueo && this.fz > 0.4) { this.ap = 1; J.usando = true; if (bien && this.ult !== k) { this.ult = k; this.fl = 1; this.c = Math.max(0.05, this.c - 0.052); J.son.toca('energia', { vol: 0.16, tono: 1.3 }); this.destello(9); } else if (this.ult !== k || !bien) { this.fl = -1; this.sube(0.045); } } else if (J.usando) J.usando = J.ent.mantiene('usar');
    const p = Math.floor(this.fz - 0.10); if (p > 0 && p > this.ult && p !== this.per) { this.per = p; this.fl = -1; this.sube(0.062); } if (t > 9 && !this.v2) { this.v2 = true; this.dice('tar', '¿Todavía tienes manos?', 2.0); } if (this.c >= 1) return this.vencido(); if (t > DURA) { S.accion = null; J.usando = false; S.pasa(2); }
  }
  sube(k) { const { J } = this, a = this.c; this.c = limita(a + k * (J.dif.dano > 1 ? 1.15 : 1)); if (a <= TOPE && this.c > TOPE && !this.v3) { this.v3 = true; J.hud.aviso('El cambio pasa de la muñeca', 1.8); } J.son.toca('gruno', { vol: 0.3, tono: 1.5 }); this.ju.tiembla(0.03); }
  destello(n) { const { J } = this, ju = this.ju, s = Math.sin(ju.g), k = Math.cos(ju.g), x = ju.p.x + s * 0.42 + k * 0.13, z = ju.p.z + k * 0.42 - s * 0.13, y = ju.ojos() - 0.20; for (let i = 0; i < n; i++) J.fx.una(x + az(0.08), y + az(0.08), z + az(0.08), az(0.5), 0.2 + Math.random() * 0.5, az(0.5), 0.5 + Math.random() * 0.4, 0.004 + Math.random() * 0.004, 2.0, 1.85, 1.2, 0.9, -0.05); }
  vencido() { const { J } = this; J.finDe = 'Acabas en la pocilga, con los tuyos'; J.son.toca('chillido', { vol: 0.9 }); this.levanta(); const ju = this.ju; ju.tInv = 0; ju.bloquea = false; ju.hiere(999, null, 'caida'); }
  // Lo que se ve de la mano según lo que ha subido: hasta la muñeca es pezuña; después, cerdas brazo arriba
  vista(dt) { const { J } = this, c = this.c * (1 - suave(0, 0.35, this.z)); this.mx = Math.max(this.mx, this.c); J.muda = [0, c < TOPE ? 0.13 * Math.pow(c / TOPE, 0.45) : mezcla(0.13, 1, (c - TOPE) / (1 - TOPE))]; J.mareo = acerca(J.mareo || 0, this.z > 0.3 ? 0 : 0.10 + 0.42 * this.c, 2.5, dt); }
  // ------------------------------------------------------------ cuando alza la vara
  vara(dt) {
    const { J, S } = this, e = this.ella; this.P.t = this.t; this.fl = acerca(this.fl, 0, 4, dt); this.ap = acerca(this.ap, 0, 5, dt); this.vista(dt); J.usando = false;
    if (this.saca) { this.z = limita(this.z + dt / 0.85); if (this.z >= 1) { J.cuenta.munecas = this.mx <= TOPE ? 1 : 0; if (this.mx <= TOPE) J.gloria(60, 'La hierba ha podido más'); this.levanta(); this.logra(HITO[0], { p: 3, r: 0, flor: 1 }); this.pelea(false); } return; }
    if (this.tv === undefined) { this.tv = -0.9; this.dice('var', 'A la pocilga. Échate con los demás.', 2.6); J.hud.pista('vara7', true); document.body.classList.add('despierta'); } const a = this.tv; this.tv += dt; if (a < 0 && this.tv >= 0) { e.ani.haz('alzaVara'); J.son.toca('trinquete', { x: e.p.x, y: e.p.y + 2, z: e.p.z, vol: 0.2, tono: 1.8 }); J.son.toca('alerta', { vol: 0.35 }); } e.enc = this.tv > 0 ? 0.4 + 1.3 * limita(this.tv / 1.9) : 0.35;
    if (this.tv > 0.3 && Math.random() < dt * 40) { const q = e.punta(); brilla(J, q.x, q.y, q.z, 1, 0.5, 0.12); }
    if ((J.ent.pulsa('atacar') || J.ent.pulsa('usar')) && !J.bloqueo) { if (this.tv > 0.35 && this.tv < 2.05) { this.saca = true; this.z = 0.001; J.son.toca('silbido', { vol: 0.6, tono: 1.25 }); J.son.toca('choque', { vol: 0.35, tono: 1.6, en: 0.3 }); J.frena(0.12); e.enc = 0.3; e.ani.para(); e.ani.haz('reves', 1.2); this.dice('qui', '¿Quién eres? Nadie bebe y sigue en pie.', 2.8); return; } if (this.tv < 0.35) J.hud.aviso('Aún no: cuando alce la vara', 1.2); }
    if (this.tv > 2.12) { this.tv = -1.5; const ju = this.ju, q = e.punta(); brilla(J, ju.p.x + 0.7, ju.ojos() - 0.15, ju.p.z, 50, 1.0, 0.2); void q; J.son.toca('energia', { vol: 0.8 }); this.sube(0.24); this.mx = Math.max(this.mx, this.c); ju.tiembla(0.09); J.hud.aviso('Tarde. La hierba aguanta: otra vez', 1.8); if (this.c >= 1) this.vencido(); }
  }
  // ------------------------------------------------------------ la pelea
  pelea(reanuda) {
    const { J, S } = this, ju = this.ju, e = this.ella; J.muda = [0, 0]; J.manca = [0, 0]; ju.modo = 'pie'; ju.arma = 'espada'; ju.escudo = true; ju.coloca(PIE[0], CASA, PIE[1], ju.g, ju.cab); J.jefe = e; this.luz.f = 0; e.vida = this.techo(); this.i = 0; J.son.estado('combate'); this.tR = 0; S.pasa(3); e.vete(...SITIOS[this.r][0]); e.cdA = reanuda ? 2.0 : 2.4; J.hud.pista('rayo7', true); this.luces(this.r !== 1); if (this.r === 2) this.fieras();
  }
  techo(r = this.r) { return 900 - 300 * r; }
  piso() { return Math.max(1, this.techo(this.r + 1)); }
  luces(si) { const { J, M } = this, l = [M.casa.hogar, ...M.casa.braseros]; if (si) { J.horno.varias([...l.map((q) => [q.luz, true]), [M.casa.rebote, true]]); return; } l.forEach((q, i) => J.luego(0.35 + i * 0.28, () => { if (!this.va || this.r !== 1 || !q.luz.on) return; J.horno.enciende(q.luz, false); if (!i) J.horno.enciende(M.casa.rebote, false); J.son.toca('apagar', { x: q.x, y: q.y, z: q.z, vol: 0.9 }); brilla(J, q.x, q.y + 0.2, q.z, 24, 0.9, 0.2, 1); })); }
  fieras() {
    const { J, S } = this; if (this.ff.length) return; this.ff = S.nace(LEONES.map(([x, z], j) => ({ tipo: 'leon', x, z, y: CASA, radio: 3, g: az(3), clave: 'f', manso: true, capa: j, canto: () => this.calma, nota: () => 3, aviso: () => { } }))); for (const g of this.ff) { brilla(J, g.p.x, g.p.y + 0.7, g.p.z, 50, 0.9, 0.5, 0.6); } this.can = false; J.luego(0.9, () => { if (this.va && !this.calma) for (const g of this.ff) if (g.vivo) { g.despierta(); g.suena('ladrido', 1); } });
  }
  get calma() { return this.S.paso_ > 3 || this.ella.modo === 'rota'; }
  // A qué sitio se va: el más apartado de Odiseo de los de su ronda, sin repetir
  huye(f) { const p = this.ju.p, e = this.ella, l = SITIOS[this.r].filter(([x, z]) => hyp(x - e.p.x, z - e.p.z) > 2.5).map((q) => [q, Math.min(11, hyp(q[0] - p.x, q[1] - p.z)) + Math.random() * 4]).sort((a, b) => b[1] - a[1]); e.vete(...l[0][0], f); }
  acosa() { const { J, S } = this; if (!this.v4) { this.v4 = true; J.hud.aviso('Se deshace en humo. Solo su propia luz la rompe', 2.6); } this.huye(); void S; }
  tira(q, golpes) { const { J } = this, ju = this.ju, r = J.dif.ritmo || 1, y = ju.p.y + 1.2; this.rayos.push(new Rayo(this.S, { ...q, dx: ju.p.x + ju.v.x * 0.25 - q.x, dy: y - q.y, dz: ju.p.z + ju.v.z * 0.25 - q.z, vel: [8.2, 8.8, 9.4][this.r] * (0.7 + 0.3 * r), maga: this.ella, golpes })); }
  suelta(q) { const { J } = this; this.tira(q, this.r === 2 ? 1 : 0); if (this.que === 'doble') J.luego(0.62, () => { if (this.va && this.S.paso_ === 3 && this.ella.modo !== 'rota' && this.ella.modo !== 'humo') { this.tira(this.ella.punta(), 0); J.son.toca('energia', { x: q.x, y: q.y, z: q.z, vol: 0.8, tono: 1.2 }); } }); }
  enlaza() { const { J } = this, ju = this.ju, n = this.r ? 3 : 2; J.hud.pista('lazo7', true); for (let i = 0; i < n; i++) J.luego(i * 0.55, () => { if (!this.va || this.S.paso_ !== 3) return; const f = i ? 0.55 : 0, x = limita(ju.p.x + ju.v.x * f, -9, 9), z = limita(ju.p.z + ju.v.z * f, -119, -103); this.lazos.push(new Lazo(this.S, x, z, (this.r ? 1.35 : 1.6) / Math.sqrt(J.dif.ritmo || 1))); }); }
  // Un rayo o un lazo ha llegado a la carne: una mano se vuelve pezuña un rato, y la flor lo paga
  toca() { const { J } = this, ju = this.ju; if (!ju.vivo) return; this.flor = Math.max(0, this.flor - 0.09); const M = J.manca, i = M[1] > 0 ? 1 : M[0] > 0 ? 0 : (this.lado = 1 - this.lado); M[i] = 3.8; ju.at = null; ju.carga = 0; J.mareo = 0.42; J.son.toca('chillido', { vol: 0.4, tono: 0.8 }); J.hud.aviso(i ? 'La mano de la espada: ¡aguanta!' : 'La mano del escudo: ¡esquiva!', 2); J.cuenta.tocado = (J.cuenta.tocado || 0) + 1; }
  rompe() { const { J, S } = this, e = this.ella; e.vida = Math.max(this.piso() + 1, e.vida - 60); e.tVida = 4; for (const o of this.rayos) if (o.vivo && !o.vuelta) o.estalla(20); J.hud.pista('rota7', true); S.di('rot' + this.r, ['Circe', ['Mi propia luz…', 'No me ves. No puedes verme.', '¡Atrás!'][this.r], 1.8]); if (Math.abs(e.p.z + 119.4) < 0.9) e.durR += 1.3; J.gloria(15); S.texto(); }
  rehecha() { this.i = 0; this.huye(); this.S.texto(); }
  cede() {
    const { J, S } = this, e = this.ella; if (this.r >= 2) { this.vencida(); return; } this.r++; this.i = 0; J.gloria(40, this.r === 1 ? 'Primera hebra rota' : 'Segunda hebra rota'); J.frena(0.25); this.flor = Math.min(1, this.flor + 0.06); this.logra(HITO[this.r], { p: 3, r: this.r, flor: +Math.max(0.5, this.flor).toFixed(2) }); e.cdA = 2.6;
    if (this.r === 1) { this.dice('osc', 'A oscuras todos los hombres son iguales.', 2.6); e.vete(0, -119.4); this.luces(false); } else { this.dice('leo', '¡Despertad!', 1.6); this.luces(true); e.vete(0, -116.9); this.fieras(); } S.texto();
  }
  vencida() { const { J, S } = this, e = this.ella; J.frena(0.5); e.pon('escena'); e.enc = 0; e.ani.para(); e.ani.postura('magaCae'); for (const o of [...this.rayos, ...this.lazos]) if (o.vivo) o.estalla ? o.estalla(20) : o.quita(); this.luces(true); J.manca = [0, 0]; J.mareo = 0; brilla(J, e.p.x, e.p.y + 1.1, e.p.z, 120, 2.2, 0.3, 0.6); J.son.toca('derrumbe', { vol: 0.25, tono: 1.7 }); J.gloria(120, 'El hechizo, roto'); J.son.estado('tension'); J.hud.visto('rota7'); S.pasa(4); }
  lucha(dt) {
    const { J } = this, ju = this.ju, e = this.ella, M = J.manca, r = J.dif.ritmo || 1; this.tR += dt; J.mareo = acerca(J.mareo || 0, M[0] > 0 || M[1] > 0 ? 0.20 : 0, 2, dt); for (let i = 0; i < 2; i++) M[i] = Math.max(0, M[i] - dt); J.muda[0] = M[0] > 0.25 ? 0.24 : 0; J.muda[1] = M[1] > 0.25 ? 0.24 : 0; this.proyecta(dt);
    if (ju.vivo) { this.flor = Math.max(0, this.flor - dt / FLOR); if (this.flor <= 0) { J.finDe = 'La flor se ha marchitado'; ju.tInv = 0; ju.bloquea = false; ju.hiere(999, null, 'caida'); return; } if (this.flor < 0.3 && !this.v5) { this.v5 = true; J.hud.aviso('La flor se marchita: date prisa', 2.4); } }
    this.tCerca = e.modo === 'quieta' && e.dJ < 2.0 ? this.tCerca + dt : 0; if (this.tCerca > 0.7) { this.tCerca = 0; this.acosa(); return; }
    if (e.modo !== 'quieta' || e.cdA > 0 || !ju.vivo || J.bloqueo) return; const l = PLAN[this.r], q = this.que = l[this.i++ % l.length]; if (q === 'vete') { this.huye(); e.cdA = 1.0 / r; } else if (q === 'lazo') { e.teje(); e.cdA = 3.1 / r; } else { e.conjura(); e.cdA = (q === 'doble' ? 3.4 : this.r === 2 ? 3.2 : 2.6) / r; }
  }
  proyecta(dt) { for (const o of [...this.rayos, ...this.lazos]) o.paso(dt); this.rayos = this.rayos.filter((o) => o.vivo); this.lazos = this.lazos.filter((o) => o.vivo); }
  // ------------------------------------------------------------ la espada en el cuello
  usables() {
    if (this.S.paso_ !== 4) return []; const { J, S } = this, e = this.ella, G = () => { const c = e.cabeza(); return { x: c.x, y: c.y - 0.13, z: c.z }; }; return [{ get x() { return e.p.x; }, y: e.p.y + 1, get z() { return e.p.z; }, r: 2.4, texto: 'Que jure', mant: 1.7, cola: 0.2, ok: () => true, faena: { tipo: 'cuello', punto: G, mira: G }, empieza: () => { S.di('jur', ['Odiseo', 'Jura.', 1.4]); }, haz: () => { J.cuenta.jura = 1; S.acaba(); } }];
  }
  paso(dt) {
    const p = this.S.paso_; if (p < 3) { this.asiento(dt); if (p === 0) this.bebe(dt); else if (p === 1) this.cambio(dt); else this.vara(dt); return; } if (p === 3) this.lucha(dt); else { this.proyecta(dt); this.J.muda[0] = this.J.muda[1] = 0; if (Math.random() < dt * 8) brilla(this.J, this.ella.p.x, this.ella.p.y + 0.8, this.ella.p.z, 1, 0.3, 0.4, 0.4); }
  }
  texto(E) {
    const p = this.S.paso_, r = this.r, e = this.ella; if (p === 0) E('Bebe de la copa de Circe', 'La hierba de los dioses está en tu cinto'); else if (p === 1) E('Aguanta el cambio', 'Aprieta la hierba con cada latido'); else if (p === 2) this.saca ? E('', '') : E('Saca la espada', 'En cuanto alce la vara'); else if (p === 4) E('Hazla jurar', 'Pon la espada en su cuello'); else if (e.modo === 'rota') E('¡Ahora!', 'Golpéala antes de que se rehaga'); else E('Rompe el hechizo de Circe', ['Devuélvele la luz con el bronce del escudo', 'Busca el brillo de su vara en lo oscuro', 'El escudo aturde a los leones y devuelve la luz'][r]);
  }
  marcas(l) { const p = this.S.paso_, e = this.ella; if (p === 4 || (p === 3 && e.modo === 'rota')) l.push({ x: e.p.x, y: e.p.y + 2.1, z: e.p.z }); else if (p === 3 && this.r !== 1 && e.modo !== 'humo') l.push({ x: e.p.x, y: e.p.y + 2.35, z: e.p.z, color: '#b06ad8', sec: true }); if (p === 3) for (const g of this.ff) if (g.vivo && g.estado === 'combate' && !g.enPaz) l.push({ x: g.p.x, y: g.ojos() + 0.7, z: g.p.z, color: '#c4553c', sec: true }); }
  medidor() {
    const p = this.S.paso_, tac = this.J.ent.modo === 'tactil'; if (p === 1 && this.tP > 1.1) return [{ tipo: 'compas', u: ((this.fz % 1) + 1) % 1, fl: this.fl, fig: 'flor' }, { tipo: 'barra', fig: 'mano', v: this.c, tope: TOPE, color: this.c > TOPE ? '#ff5a3a' : '#e8b48c', dy: tac ? 8 : -34, dia: this.c > TOPE || tac ? '' : 'Que no pase de la muñeca' }];
    if (p === 2 && !this.saca && this.tv > 0.3) return { tipo: 'compas', u: limita((this.tv - 0.3) / 1.75, 0.12, 0.99), fl: 0, fig: 'espada', ya: true }; if (p === 3) return { tipo: 'barra', fig: 'flor', v: this.flor, dy: tac ? 0 : -34 }; return null;
  }
}
