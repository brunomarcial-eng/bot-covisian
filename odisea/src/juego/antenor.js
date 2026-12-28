// La casa de Anténor. El troyano que sentó a su mesa a Odiseo y a Menelao cuando fueron a pedir a Helena; la noche de la
// caída, los suyos lo toman por traidor. Odiseo echa abajo la puerta, lo saca de apuros, cuelga en la fachada la piel del
// leopardo para que ningún griego toque la casa y defiende el umbral.
import * as THREE from '../../vendor/three.min.js';
import { Registro } from './registro.js';
import { Figurante } from './figurante.js';
import { hebras } from './faenas.js';
import { limita, mezcla, suave, acerca, acercaAng } from '../nucleo/mates.js';

const PI = Math.PI, hyp = Math.hypot, _v = new THREE.Vector3(), GOLPE = 0.94;
export class Antenor extends Registro {
  constructor(S, c) { super(S, c); this.fig = []; this.p = -1; this.salvo = 1; this.lista = new THREE.Vector3(); this.pon(-1); }
  // p: -1 sin empezar, 0 la puerta, 1 dentro, 2 la piel, 3 colgarla, 4 el umbral, 5 hecho
  pon(p, h) {
    const { J, c } = this, T = c.talamo; this.quita(); this.repone(p > 0 ? [1] : null); this.p = p; this.t = this.tOla = 0; this.ola = 0; this.v = 1; this.umbral = 1; this.salvo = h?.sa ?? 1; this.aT = p > 1 ? 1.62 : 0; this.wT = 0; this.metaT = this.aT; T.g.rotation.y = this.aT; T.col.activa = p < 2; this.S.porte = null;
    c.piel.visible = p < 4; c.piel.position.copy(this.sitioPiel(_v)); c.piel.rotation.set(0, 0, 0); c.piel.scale.setScalar(1); c.colgada.visible = p > 3; c.colgada.position.set(c.clavo.x - 0.05, c.clavo.y, c.clavo.z); c.colgada.scale.set(1, 1, 1); if (p < 0) return;
    this.repasa(); if (p === 1) { this.puebla(); this.duenos(); this.cubren(); } if (p > 1) { this.duenos(p > 2); if (p === 3) this.coge(); if (p === 4) this.tOla = 3; }
  }
  quita() { for (const f of this.fig || []) f.quita(); this.fig = []; this.viejo = this.hijo = null; }
  sitioPiel(v) { const { c } = this; return v.set(c.cx, c.y + 1.36, c.z1 - 0.56); }
  get activa() { return this.p >= 0 && this.p < 5; }
  logra(n, an, en) { this.S.logra(n, { ola: 4, an, sa: this.salvo, en }); }

  // ------------------------------------------------------------ quién hay dentro
  duenos(fuera = false) {
    const { J, c } = this; if (this.viejo) return; const a = c.talamo.x + 1.45, z = c.cz; this.viejo = new Figurante(J, 'antenor', { x: fuera ? 22.0 : a, y: c.y, z: fuera ? z + 2.3 : z - 0.75, g: -PI / 2 }); this.hijo = new Figurante(J, 'helicaon', { x: a + 0.1, y: c.y, z: z + 0.15, g: -PI / 2 }); this.fig = [this.viejo, this.hijo]; for (const f of this.fig) { f.L = []; f.control = (o, dt) => this.anda(o, dt); } if (!this.salvo) this.hiere();
  }
  hiere() { const f = this.viejo; if (!f) return; f.per.u.uSangre.value = 0.45; }
  anda(f, dt) { // va de punto en punto y, al llegar, mira a Odiseo
    const q = f.L[0], ju = this.J.jug; let vx = 0, vz = 0, g = Math.atan2(ju.p.x - f.p.x, ju.p.z - f.p.z); if (q) { const dx = q[0] - f.p.x, dz = q[1] - f.p.z, d = hyp(dx, dz); if (d < 0.18) f.L.shift(); else { const v = 1.25; vx = dx / d * v; vz = dz / d * v; g = Math.atan2(dx, dz); } } else f.ani.foco = null; f.vx = acerca(f.vx, vx, 7, dt); f.vz = acerca(f.vz, vz, 7, dt); f.g = acercaAng(f.g, g, q ? 6 : 2.5, dt);
  }
  // Uno pegado a la puerta, dos aporreando la del tálamo y el resto alrededor del hogar
  puebla() {
    const { S, P, c } = this, m = S.baja(0, 1), z = c.cz; const l = S.nace([{ tipo: 'espada', x: P.x + 1.7, z, clave: 'n', g: -PI / 2 }, { tipo: 'espada', x: c.x1 - 0.9, z: z - 0.5, clave: 'n', g: PI / 2 }, { tipo: 'espada', x: c.x1 - 0.9, z: z + 0.5, clave: 'n', g: PI / 2 }, { tipo: 'oficial', x: c.cx + 0.4, z: z + 2.9, clave: 'n', g: -PI / 2 }, { tipo: 'guardia', x: c.cx - 0.5, z: z - 2.8, clave: 'n', g: -PI / 2 }, ...(m ? [{ tipo: 'oficial', x: c.cx + 2.6, z: z - 3.4, clave: 'n', g: -PI / 2 }] : [])]);
    this.tras = this.ab ? null : l[0]; this.gente = l; for (const g of l) { g.op.radio = 10; g.op.x = c.cx; g.op.z = z; } for (const [i, g] of [l[1], l[2]].entries()) this.pega(g, i ? 0.52 : -0.52);
  }
  pega(g, lz) { g.estado = 'guion'; g.atacable = true; g.aporrea = true; g.lz = lz; g.tA = 0.4 + Math.random(); g.gp = 0; g.vio = 0; g.vida0 = g.vida; g.control = (o, dt) => this.aporrea(o, dt); g.ani.postura(g.k.alerta); }
  vuelve(g) { if (!g.aporrea) return; g.aporrea = false; if (!g.vivo) return; g.estado = 'combate'; g.control = null; g.det = 1; g.tComb = 0; g.cd = 0.4 + Math.random() * 0.4; g.bl = null; g.tBl = 0; }
  aporrea(g, dt) {
    const { J, c } = this, ju = J.jug, x = c.x1 - 0.78, z = c.cz + g.lz, dx = x - g.p.x, dz = z - g.p.z, d = hyp(dx, dz), f = 1 - Math.exp(-8 * dt); if (d > 0.28) { const v = 2.6; g.vx += (dx / d * v - g.vx) * f; g.vz += (dz / d * v - g.vz) * f; g.g = acercaAng(g.g, Math.atan2(dx, dz), 8, dt); } else { g.vx -= g.vx * f; g.vz -= g.vz * f; g.g = acercaAng(g.g, PI / 2 - g.lz * 0.5, 8, dt); g.tA -= dt; if (g.tA <= 0 && !g.ani.enCurso) { g.ani.haz('mazazo', 1.1); g.tA = 2.0 + Math.random() * 0.5; g.gp = GOLPE; } if (g.gp > 0 && (g.gp -= dt) <= 0) this.astilla(g); }
    /* se vuelve si le pegan o si tiene a Odiseo encima; si es el último, también */ const q = hyp(ju.p.x - g.p.x, ju.p.z - g.p.z); g.vio = q < 2.3 ? g.vio + dt : 0; if (g.vida < g.vida0 || g.vio > 0.9) this.vuelve(g);
  }
  astilla(g) {
    const { J, c } = this, T = c.talamo, Q = { x: T.x - 0.06, y: c.y + 1.35, z: c.cz + g.lz * 0.5 }, lejos = !this.ab; J.son.toca('hachazo', { ...Q, vol: lejos ? 0.55 : 1, tono: lejos ? 0.55 : 0.75 + Math.random() * 0.15, ref: 8, max: 70 }); J.son.toca('crujido', { ...Q, vol: lejos ? 0.2 : 0.5, tono: 0.8 }); if (lejos || this.p !== 1 || this.v <= 0) return; this.wT += 1.5; hebras(J, Q, 9, 1.8); J.fx.polvo(Q.x, Q.y, Q.z, 4, 0.6);
    this.v -= 0.027 * (J.dif.ritmo || 1); if (this.v < 0.5 && !this.grito) { this.grito = true; J.hud.subtitulo('Helicaón', '¡La puerta no aguanta! ¡Por Atenea, ayudadnos!', 2.6); } if (this.v <= 0) this.cede();
  }
  // La puerta del tálamo cae: Anténor sale herido, pero la casa todavía se puede salvar
  cede() { const { J, c } = this, T = c.talamo; this.v = 0; this.salvo = 0; this.metaT = 1.9; this.wT = 5; T.col.activa = false; this.repasa(); J.son.toca('derrumbe', { x: T.x, y: 1, z: T.z, vol: 0.6, tono: 1.4 }); J.jug.tiembla(0.08); J.fx.polvo(T.x, 1, T.z, 14, 1.4); for (const g of this.gente) this.vuelve(g); this.hiere(); J.hud.aviso('Han herido a Anténor', 2.6); J.hud.subtitulo('Helicaón', '¡No! ¡Es un anciano!', 2.2); }

  // ------------------------------------------------------------ la puerta de la calle
  empieza() { const { J } = this; this.pon(0); this.logra('la casa de Anténor', 0); J.hud.dialogo([['Euríloco', 'Se retiran. ¡Se retiran!', 2], ['Polites', '¡La casa de las columnas, Odiseo! ¡La asaltan los suyos!', 3], ['Odiseo', 'Es la de Anténor. Me sentó a su mesa cuando vine a pedir a Helena.', 3.8]]); }
  abre() { const { J } = this; super.abre(); this.p = 1; this.t = 0; this.duenos(); this.logra('dentro de la casa', 1, [18.9, this.c.cz]); this.cubren(); J.hud.dialogo([['Helicaón', '¡Aquí! ¡Quieren matar a mi padre por haberte dado de cenar!', 3], ['Odiseo', '¡Polites, cubrid la calle! ¡Esto es cosa mía!', 2.4]]); this.S.interactua(); this.S.texto(); }
  cubren() { const { J, c } = this; J.tropa.ordena({ tipo: 'lugar', x: c.X0 - 2.0, y: c.y, z: c.cz, g: -PI / 2 }); J.ordenes.pinta?.(); }
  libres() { // todos muertos: padre e hijo salen
    const { J, c, S } = this, z = c.cz; this.p = 2; this.t = 0; if (this.salvo) { J.cuenta.antenor = true; J.gloria(60, 'Huésped de honor'); } this.metaT = 1.62; c.talamo.col.activa = false; this.repasa(); J.son.toca('crujido', { x: c.talamo.x, y: 1, z, vol: 0.8, tono: 0.7 }); this.viejo.L = [[c.x1 + 0.2, z], [c.x1 - 1.35, z + 0.75]]; this.hijo.L = [[c.x1 + 0.5, z + 0.05]]; this.logra('Anténor está a salvo', 2, [c.x1 - 2, z + 2.6]);
    J.hud.dialogo([['Anténor', this.salvo ? 'Odiseo. Diez años, y vuelves a entrar en mi casa.' : 'Llegas tarde, Odiseo… pero llegas.', 3], ['Odiseo', 'Aquí me libraste de los que querían matarme. No lo he olvidado.', 3.4], ['Anténor', 'Los míos tampoco. Me llaman traidor.', 2.6], ['Odiseo', 'La piel del leopardo. Colgada en la puerta, ningún griego tocará esta casa.', 3.8]]); S.interactua(); S.texto();
  }

  // ------------------------------------------------------------ la piel
  usables(U) {
    if (this.p === 0) { super.usables(U); return; } const { J, c } = this, k = c.clavo; if (this.p === 2) U.push({ x: c.cx, y: c.y + 1, z: c.z1 - 0.9, r: 2.3, texto: 'Coger la piel del leopardo', mant: 1.5, faena: this.descuelga(), ok: () => this.p === 2, mientras: (p) => this.alza(p), suelta: () => { if (this.p === 2) this.alza(0); }, haz: () => { this.logra('la piel del leopardo', 3, [c.cx, c.z1 - 2.6]); this.coge(); } });
    if (this.p === 3) U.push({ x: k.x - 0.4, y: c.y + 1, z: k.z, r: 2.4, texto: 'Colgar la piel en la puerta', mant: 2.9, guarda: true, cola: 0.4, faena: this.clava(), ok: () => this.p === 3 && J.jug.p.x < c.X0 + 0.1, empieza: () => { this.S.porte = null; this.nC = 0; }, mientras: (p, dt, u) => this.cuelga(p, u), suelta: () => { if (this.p !== 3) return; c.colgada.visible = false; c.piel.visible = true; }, haz: () => this.colgada() });
  }
  // Doblada sobre los antebrazos: el lomo cruza por delante del pecho
  brazos(v, k = 1) { const { J } = this, ju = J.jug, M = J.brazos.faena, b = ju.bob || 0, f = (ju.fase || 0) * PI; J.cam.updateMatrixWorld(true); const n = M.mundo([0.010 * b * Math.sin(f), -0.235 - 0.012 * b * Math.abs(Math.cos(f)), 0.52], this.nB ||= {}); return v.set(n.x, n.y - 0.15 * k, n.z); }
  agarra2(v, w = 0.23) { const g = this.J.jug.g, s = Math.sin(g), k = Math.cos(g); return [[v.x + k * w, v.y + 0.15, v.z - s * w], [v.x - k * w, v.y + 0.15, v.z + s * w]]; }
  ejes() { const g = this.J.jug.g, s = Math.sin(g), k = Math.cos(g); return [[-k * 0.80 + s * 0.45, 0.25, s * 0.80 + k * 0.45], [k * 0.80 + s * 0.45, 0.25, -s * 0.80 + k * 0.45]]; }
  descuelga() { const { c } = this; return { tipo: 'agarra', gesto: 'abarca', max: 0.55, pie: true, sitio: () => ({ x: c.cx, z: c.z1 - 1.62 }), mira: () => ({ x: c.cx, y: c.piel.position.y, z: c.z1 - 0.6 }), manos: () => this.agarra2(c.piel.position), eje: () => this.ejes() }; }
  alza(p) { const { J, c } = this, a = suave(0.30, 1, p), P = c.piel; this.sitioPiel(P.position); this.brazos(this.lista); P.position.lerp(this.lista, a); P.position.y += 0.16 * Math.sin(PI * a); P.rotation.y = mezcla(0, J.jug.g - PI, a) * (Math.abs(J.jug.g) < 2 ? 0 : 1); if (a > 0 && !this.oye) { this.oye = true; J.son.toca('blando', { vol: 0.5 }); J.fx.polvo(c.cx, c.y + 1.4, c.z1 - 0.7, 6, 0.5); } if (!a) this.oye = false; }
  coge() {
    const { J, c, S } = this; this.p = 3; this.t = 0; const T0 = J.t; this.carga_ = { f: { tipo: 'agarra', gesto: 'abarca', ocupa: true, max: 0.55, manos: () => this.agarra2(c.piel.position), eje: () => this.ejes() }, get t() { return J.t - T0; }, p: 1, fin: 0 }; S.porte = this.carga_; if (this.viejo) { const z = c.cz; this.viejo.L = this.viejo.p.x > 24 ? [[c.x1 - 1.4, z + 3.0], [c.x0 + 1.5, z + 3.0], [c.x0 + 1.5, z + 1.7]] : []; } S.interactua(); S.texto();
  }
  clava() { const { J, c } = this, k = c.clavo; return { tipo: 'agarra', gesto: 'abarca', max: 0.60, pie: true, sitio: () => ({ x: k.x - 0.72, z: k.z }), mira: (p) => ({ x: k.x, y: mezcla(k.y - 0.75, k.y - 0.22, suave(0, 0.4, J.usoP)), z: k.z }), manos: (p) => { const q = c.colgada, a = suave(0.76, 0.98, p), w = mezcla(0.32, 0.20, a), h = 0.03 - 0.62 * a; return [[q.position.x - 0.05, q.position.y + h - this.gancho(p, 0), q.position.z - w], [q.position.x - 0.05, q.position.y + h - this.gancho(p, 1), q.position.z + w]]; }, eje: () => [[0.35, 0.9, 0.15], [0.35, 0.9, -0.15]] }; }
  gancho(p, s) { const a = s ? 0.60 : 0.46; return 0.05 * Math.sin(PI * limita((p - a) / 0.12)); }
  cuelga(p, u) {
    const { J, c } = this, k = c.clavo, q = c.colgada, a = suave(0.02, 0.44, p); c.piel.visible = false; q.visible = true; this.brazos(this.lista, 0); q.position.set(mezcla(this.lista.x, k.x - 0.05, a), mezcla(this.lista.y, k.y, a), mezcla(this.lista.z, k.z, a)); q.scale.y = mezcla(0.24, 1, suave(0.72, 0.92, p)); q.rotation.x = 0.0; const n = p > 0.92 ? 4 : p > 0.74 ? 3 : p > 0.65 ? 2 : p > 0.51 ? 1 : 0; if (n > this.nC) { this.nC = n; if (n < 3) J.son.toca('choque', { x: k.x, y: k.y, z: k.z, vol: 0.35, tono: 1.5 }); else J.son.toca('blando', { vol: 0.6, tono: n > 3 ? 0.8 : 1.1 }); } void u;
  }
  colgada() {
    const { J, c, S } = this, k = c.clavo; this.p = 4; this.t = 0; this.ola = 0; this.tOla = 3.6; c.piel.visible = false; c.colgada.visible = true; c.colgada.position.set(k.x - 0.05, k.y, k.z); c.colgada.scale.set(1, 1, 1); S.porte = null; J.gloria(20, 'La casa se respeta'); this.logra('la piel, en la puerta', 4, [17.0, c.cz + 1.2]);
    J.hud.dialogo([['Odiseo', 'Que lo vean todos: esta casa no se toca.', 2.6], ['Polites', 'Los griegos lo verán. Los que vienen por ahí son troyanos.', 3]]); S.interactua(); S.texto();
  }

  // ------------------------------------------------------------ el umbral
  asalto() {
    const { J, S, c } = this, m = S.baja(0, 1), n = this.ola++, z = c.cz, A = (x, z) => ({ tipo: 'arquero', x, y: 3.6, z, clave: 'n', g: PI, alto: true }), N = (tipo, dz = 0) => ({ tipo, x: 18.8, z: -76.5 - dz, clave: 'n' }), U = (tipo, dz = 0) => ({ tipo, x: 18.9, z: -50.5 + dz, clave: 'n' }), W = (tipo, dx = 0) => ({ tipo, x: -1.5 - dx, z: -78.4, clave: 'n' });
    const l = S.nace([[N('guardia'), N('espada', 1.6), U('espada')], [U('oficial'), N('guardia'), W('espada'), ...(m ? [W('guardia', 1.8), U('guardia', 1.8)] : [])], [A(9.4, -35.2), N('oficial'), U('espada'), W('guardia'), ...(m ? [A(6.2, -35.4), U('guardia', 1.8), N('espada', 1.6)] : [])]][n]); for (const g of l) { if (g.op.alto) { g.op.radio = 46; continue; } g.op.x = c.X0 - 1.5; g.op.z = z; g.op.radio = 11; g.op.tira = true; } this.gente = [...this.gente.filter((g) => g.vivo), ...l]; this.tOla = 32; J.son.toca('tambor', { vol: 0.8, tono: 0.7 }); J.hud.aviso(['Vienen a por Anténor', 'Vienen más: aguanta el umbral', 'La última. Y con arqueros en los tejados'][n], 2.6);
  }
  enUmbral(dt) {
    const { J, S, c } = this, x = c.X0 - 0.6, z = c.cz; if ((this.tOla -= dt) <= 0 && this.ola < 3) this.asalto(); else if (this.ola && this.ola < 3 && this.tOla > 2 && S.vivos('n') <= 1) this.tOla = 2;
    let en = 0, am = 0; for (const g of J.guardias) if (g.vivo && g.clave === 'n' && (hyp(g.p.x - x, g.p.z - z) < 2.6 || this.lejos(g.p) < 0.1)) en++; for (const g of J.tropa.l) if (g.vivo && !(g.tMal > 0) && hyp(g.p.x - x, g.p.z - z) < 4) am++; if (hyp(J.jug.p.x - x, J.jug.p.z - z) < 4) am += 2;
    if (en > am) { this.umbral -= dt * 0.06 * Math.min(2, en - am) * (J.dif.ritmo || 1); if (this.umbral < 0.5 && !this.g2) { this.g2 = true; J.hud.subtitulo('Helicaón', '¡Están en la puerta!', 2); } if (this.umbral <= 0) { this.umbral = 0; if (this.salvo) { this.salvo = 0; this.hiere(); J.cuenta.antenor = false; J.hud.aviso('Han herido a Anténor', 2.6); } } } else if (!en) this.umbral = Math.min(1, this.umbral + dt * 0.04);
    if (this.ola >= 3 && this.t > 5 && S.vivos('n') === 0) this.acaba();
  }
  acaba() {
    const { J, S } = this, ju = J.jug; this.p = 5; this.t = 0; J.tropa.tFiesta = 3; J.tropa.anima(0.2); ju.vino = Math.min(4, ju.vino + 1); J.son.toca('cuerno', { vol: 0.8, tono: 1.12 }); if (this.viejo) this.viejo.L = [[this.c.x0 + 1.3, this.c.cz + 0.3]];
    J.hud.dialogo([['Anténor', 'Estamos en paz, huésped. Coge mi elixir: a mí ya no me hace falta.', 3.4], ['Anténor', 'Han cerrado las gradas. Por los tejados del oeste se llega a las sogas.', 3.6], ['Odiseo', 'A la ciudadela, entonces. Hasta el final.', 2.6]]); J.luego(9.8, () => { if (ju.vivo && S.fase === 6) S.sigue(7); }); S.interactua(); S.texto();
  }

  // ------------------------------------------------------------ cada paso
  medidor() { const rojo = '#ff5a3a', oro = '#ffd27a', dy = this.J.ent.modo === 'tactil' ? -92 : 0; if (this.p === 1 && this.v > 0 && this.lejos(this.J.jug.p) < 6) return { tipo: 'barra', fig: 'espada', v: this.v, color: this.v < 0.4 ? rojo : oro, dia: 'La puerta del tálamo', dy }; if (this.p === 4 && this.ola) return { tipo: 'barra', fig: 'espada', v: this.umbral, color: this.umbral < 0.4 ? rojo : oro, dia: 'El umbral', dy }; return null; }
  paso(dt) {
    super.paso(dt); const { J, S, c } = this, T = c.talamo; this.t += dt; if (this.aT !== this.metaT || this.wT) { const suelta = this.metaT > 0; this.wT += ((this.metaT - this.aT) * (suelta ? 14 : 240) - this.wT * (suelta ? 5 : 12)) * dt; this.aT += this.wT * dt; if (!suelta) this.aT = limita(this.aT, 0, 0.09); if (Math.abs(this.metaT - this.aT) < 0.001 && Math.abs(this.wT) < 0.01) { this.aT = this.metaT; this.wT = 0; } T.g.rotation.y = this.aT; }
    if (this.p === 1) { const V = this.gente.filter((g) => g.vivo), A = V.filter((g) => g.aporrea); if (A.length && A.length === V.length && (this.tSolo = (this.tSolo || 0) + dt) > 3.5) { this.tSolo = 0; this.vuelve(A[0]); } if (!V.length && this.t > 1) this.libres(); }
    if (this.p === 3 && S.porte === this.carga_) { c.piel.visible = true; this.brazos(c.piel.position); c.piel.rotation.y = J.jug.g - PI; } else if (this.p === 3 && !J.uso && J.jug.vivo) S.porte = this.carga_;
    if (this.p === 4) this.enUmbral(dt); if ((this.tTx = (this.tTx || 0) - dt) <= 0) { this.tTx = 0.4; if (this.activa) S.texto(); }
  }
  texto(E) {
    const p = this.p, n = this.gente.filter((g) => g.vivo).length; if (p === 0) E('La casa de Anténor', this.n ? 'Otra patada' : 'Echa abajo la puerta de la casa de las columnas'); else if (p === 1) E('Salva a Anténor', `Que no caiga la puerta del tálamo · Quedan ${n}`); else if (p === 2) E('Coge la piel del leopardo', 'Está en el trono'); else if (p === 3) E('Cuelga la piel en la puerta', 'En la fachada, a la vista de todos'); else if (p === 4) E('Defiende el umbral', this.ola ? `Quedan ${this.S.vivos('n')}${this.ola < 3 ? ', y vienen más' : ''}` : 'Ya vienen'); else E('La casa está a salvo', '');
  }
  marcas(l) { const { c, P, p } = this, roja = '#c4553c'; if (p === 0) super.marcas(l); else if (p === 1) { if (this.lejos(this.J.jug.p) > 2.5) l.push({ x: P.x, y: P.y + 2.9, z: P.z }); else for (const g of this.gente) if (g.vivo && (g.aporrea || g.p.x > c.x1 - 1.5)) l.push({ x: g.p.x, y: g.ojos() + 0.75, z: g.p.z, color: roja }); } else if (p === 2) l.push({ x: c.cx, y: c.y + 2.0, z: c.z1 - 0.7 }); else if (p === 3) l.push({ x: c.clavo.x - 0.2, y: c.clavo.y + 0.45, z: c.clavo.z }); else if (p === 4) { l.push({ x: P.x - 0.3, y: P.y + 2.9, z: P.z, color: this.umbral < 0.7 ? '#e08a3c' : '#ece3d0' }); if (this.gente.filter((g) => g.vivo).length < 3) for (const g of this.gente) if (g.vivo) l.push({ x: g.p.x, y: g.ojos() + 0.75, z: g.p.z, color: roja, sec: true }); } }
  lugares(l) { const { c } = this; if (this.p >= 0 && this.p < 5) l.push({ x: c.X0 - 0.3, y: c.y + 1.7, z: c.cz, sx: c.X0 - 1.9, sz: c.cz, r: 1.8, g: -PI / 2, nombre: 'Defender la puerta de Anténor', corto: 'La puerta' }); }
}
