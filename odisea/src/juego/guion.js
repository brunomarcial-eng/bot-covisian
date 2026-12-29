// El primer canto: objetivos, guardias, oleadas y puntos de control.
import { quitaTrozos } from './hacha.js';
import { Guerra } from './guerra.js';
import { Helena } from './helena.js';
import { Cuartel } from './cuartel.js';
import { Saqueo } from './saqueo.js';
import { Loto } from './loto.js';
import { Cueva } from './cueva.js';
import { Vientos } from './vientos.js';
import { Hechizo } from './hechizo.js';
import { Muertos } from './muertos.js';
import { Solar } from './sol.js';
import { Ninfa } from './ninfa.js';
import { Guardia } from './guardia.js';
import { Figurante } from './figurante.js';
import { prologo, senal, asalto, hojas } from './cine.js';
import { CABALLO } from '../mundo/mundo.js';
import { SUELO_VIENTRE } from '../mundo/caballo.js';
import { limita, mezcla, acerca } from '../nucleo/mates.js';
import { RASCA, tirones } from './faenas.js';
const PI = Math.PI;
// Reparto de la guardia por zonas
const PLAZA = [
  { id: 'ronda', tipo: 'guardia', x: -5.2, z: -53.5, puntos: [[-5.2, -53.5, 2.2, 0.9], [-5.4, -68.2, 2.6, 2.6], [5.2, -68.4, 1.8, -2.2], [5.4, -54.6, 2.4, -0.8]], clave: 1 },
  { id: 'brasero', tipo: 'espada', x: -4.9, z: -47.4, g: PI * 0.95, clave: 1 },
  { id: 'mesas', tipo: 'guardia', x: 14.2, z: -65.5, puntos: [[14.4, -66, 3.4, -1.4], [15.6, -53.0, 2.8, -2.4], [6.8, -49.6, 2.0, 2.4], [15.6, -53.0, 0]], clave: 1 },
  { id: 'borracho1', tipo: 'espada', x: 17.0, z: -58.2, g: -PI / 2 + 0.15, estado: 'duerme' }, { id: 'borracho2', tipo: 'guardia', x: -18.7, z: -53.9, g: PI / 2 - 0.2, estado: 'duerme' },
];
const CALLE = [
  { id: 'farol', tipo: 'tea', x: 0.6, z: -30, puntos: [[0.6, -29.5, 2.4, 0], [-0.8, -40.5, 2.6, PI]] },
  { id: 'patio1', tipo: 'guardia', x: 7.5, z: -22.5, puntos: [[7.5, -22.6, 2.4, 0.6], [-7.0, -23.4, 2.6, -0.8], [-1.5, -14.5, 1.6, PI]] },
  { id: 'patio2', tipo: 'espada', x: -8.4, z: -15.2, g: PI * 0.92 },
  { id: 'escalera', tipo: 'guardia', x: 24, z: -9, puntos: [[25.6, -8.9, 2.6, -2.2], [13.6, -9.1, 2.8, -1.8]] },
];
const MURO = [
  { id: 'adarve', tipo: 'arquero', x: 16, y: 7, z: -3.2, puntos: [[14.6, -3.2, 3.6, PI], [28.0, -3.2, 3.2, PI]] },
  { id: 'torre', tipo: 'espada', x: 6.0, y: 11, z: -5.0, g: PI * 0.96, clave: 2 },
];
export const NOMBRES = ['El vientre del caballo', 'La plaza', 'La torre', 'Las Puertas Esceas', 'La calle de las flechas', 'La plaza del caballo', 'El contraataque', 'Las gradas', 'La casa de Deífobo', 'El desembarco', 'Ísmaro', 'Las naves', 'El jefe de los cícones', 'Al mar', 'La costa sin nombre', 'El barranco', 'Los que olvidaron', 'El recinto del loto', 'Contra el olvido', 'La tierra del cíclope', 'La cueva', 'La estaca', 'Nadie', 'Bajo el carnero', 'La isla de bronce', 'Nueve días', 'Los vientos sueltos', 'El puerto cerrado', 'Como peces', 'El gran ciervo', 'Mientras ella canta', 'La flor de los dioses', 'La copa de oro', 'Los que eran hombres', 'La tierra sin sol', 'El hoyo', 'Los que dejaste en Troya', 'La cuesta de Sísifo', 'No mires atrás', 'La cera y el mástil', 'Las seis cabezas', 'La isla del Sol', 'Las pieles que andan', 'El rayo', 'Siete años', 'El hacha', 'La balsa', 'La Osa a la izquierda', 'La ola de Poseidón'];
// En qué canto cae cada fase
export const cantoDe = (f) => (f > 43 ? 10 : f > 38 ? 9 : f > 33 ? 8 : f > 28 ? 7 : f > 23 ? 6 : f > 18 ? 5 : f > 13 ? 4 : f > 8 ? 3 : f > 3 ? 2 : 1), ORDINAL = ['', 'primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo'], INICIO = [0, 0, 4, 9, 14, 19, 24, 29, 34, 39, 44];
export class Guion {
  constructor(J) { this.J = J; this.fase = -1; this.t = 0; this.usables = []; this.aliados = []; this.troya = new Guerra(J, this); this.saqueo = null; }
  // Quien lleva la batalla en el escenario que está a la vista
  get guerra() { const n = this.J.M.n; return n === 10 ? this.ninfa ||= new Ninfa(this.J, this) : n === 9 ? this.solar ||= new Solar(this.J, this) : n === 8 ? this.hades ||= new Muertos(this.J, this) : n === 7 ? this.hechizo ||= new Hechizo(this.J, this) : n === 6 ? this.vientos ||= new Vientos(this.J, this) : n === 5 ? this.cueva ||= new Cueva(this.J, this) : n === 4 ? this.loto ||= new Loto(this.J, this) : n === 3 ? this.saqueo ||= new Saqueo(this.J, this) : this.troya; }
  lugares() { return this.guerra.activa ? this.guerra.lugares() : []; }
  borra() { const { J } = this; for (const c of J.carros) c.quita(); J.carros.length = 0; J.guardias.forEach((g) => g.quita()); J.guardias.length = 0; J.cuerpos.length = 0; quitaTrozos(J); [...J.figurantes].forEach((f) => f.quita()); this.aliados = []; J.flechas.limpia(); J.lucesDin.length = 0; J.lampara(false); J.cuerno = false; J.jefe = null; J.citas = []; this.usables = []; this.he?.quita(); this.he = null; this.cu?.quita(); this.cu = null; this.ola = 0; this.giro = null; J.usoP = 0; J.usando = false; }
  pon(l) { const m = this.muertos || []; for (const o of l) { if (o.id && m.includes(o.id)) continue; const g = new Guardia(this.J, o); g.clave = o.clave; this.J.guardias.push(g); } }
  luces() { const { J } = this; for (const a of J.M.T.antorchas) { const on = !a.dentro && !['senal', 'incendio', 'guerra', 'palacio'].includes(a.tipo); J.horno.enciende(a.luz, on); } for (const q of J.M.antenor.luces) J.horno.enciende(q, false); J.M.faroles.forEach((f) => { f.luz.on = false; }); }
  // Prepara el mundo para empezar en una fase (también al reintentar)
  prepara(f) {
    if (f >= 4) { this.borra(); this.J.hud.olvida(); this.t = 0; this.guerra.prepara(f); return; } this.guerra.sale();
    const { J } = this, { M } = J, ju = J.jug, h = J.hitoDe(f), p = h?.p || 0; this.borra(); J.hud.olvida(); this.fase = f; this.t = 0; this.muertos = h?.m || []; J.noche = true; M.uHorno.value = 1; M.cielo.pon('noche'); M.cielo.radioSombra(J.cal.radioSombra); M.caballo.position.set(CABALLO.x, 0, CABALLO.z); M.caballo.rotation.set(0, 0, 0); hojas(J, 0); this.luces(); const v = J.arma0; ju.nuevo(); if (v) ju.arma = v; J.repone(h); M.cabrestante.rotation.y = 0.4; this.tramo = f === 3 ? h?.tramo || 0 : 0; J.adentro = null;
    const abierta = f > 0; this.sinTranca = this.abierta = false; this.trA = 1; M.tranca.position.set(abierta ? 0.98 : 0, abierta ? 4.44 : 4.48, 0); M.tranca.rotation.set(0, abierta ? PI / 2 : 0, 0); M.tapa.rotation.x = abierta ? 1.62 : 0; this.tapaA = M.tapa.rotation.x; this.tapaV = 0; M.vientre.tapa.activa = !abierta; for (const c of M.vientre.cajas) c.activa = !abierta; M.cuerda.visible = abierta; J.dentro = !abierta;
    if (f === 0) { J.lampara(true); ju.coloca(CABALLO.x + 0.06, SUELO_VIENTRE, CABALLO.z + 1.45, PI, -0.45); this.pon(PLAZA); this.pon(CALLE); this.pon(MURO); this.companeros(); if (p < 1) this.he = new Helena(this); }
    else if (f === 1) { ju.coloca(CABALLO.x, 1.24, CABALLO.z + 0.2, PI * 0.0 + PI, 0); ju.agachado = true; this.pon(PLAZA); this.pon(CALLE); this.pon(MURO); }
    else if (f === 2) { this.cu = new Cuartel(this); if (h?.pos) { ju.coloca(...h.pos, 0); ju.agachado = p < 2; } else ju.coloca(-1.8, 0, -47.0, 0, 0); this.pon(PLAZA.filter((o) => !o.clave)); this.pon(CALLE); this.pon(MURO); this.diomedes(); }
    else if (f === 3) { this.cu = new Cuartel(this); J.horno.enciende(M.T.zonas.senal.luz, true); M.faroles.forEach((q) => { q.luz.on = true; }); if (this.tramo) { const c = M.cabrestante.position; ju.coloca(c.x + (c.x > 0 ? -1.9 : 1.9), 0, c.z + 0.8, PI, 0); hojas(J, this.tramo / 3 * 0.62); if (this.tramo === 1) this.ola2(); else if (!h.jefe) this.capitan(); } else { ju.coloca(7, 11, -6.3, PI, -0.12); this.puertas(); } }
    this.interactua(); this.texto(); for (const g of J.guardias) g.clave1 = g.clave; J.son.estado('sigilo'); J.ambiente();
  }
  companeros() { const { J } = this, cab = J.M.caballo, Y = 4.40; for (const [m, x, z, g, po, a] of [['diomedes', 1.0, -1.15, -PI / 2 + 0.35, 'sentadoArma', 'e'], ['epeo', 1.0, 1.75, -PI / 2 - 0.4, 'sentado', ''], ['neoptolemo', -1.0, -1.6, PI / 2 - 0.3, 'sentadoArma', 'e']]) { const f = new Figurante(J, m, { x, y: Y, z, g, pose: po, armas: a, padre: cab }); f.dentro = true; f.p2 = { x: x + CABALLO.x, y: Y, z: z + CABALLO.z }; this.aliados.push(f); } }
  diomedes() { const { J } = this, f = new Figurante(J, 'diomedes', { x: 3.6, y: 0, z: -59.6, g: 0.25, pose: 'espada', armas: 'es' }); this.aliados.push(f); }
  // Helena se ha ido: ya se puede bajar
  trasHelena() { const { J } = this; this.interactua(); this.texto(); J.logra({ p: 1, n: 'nadie ha contestado' }); }
  medidor() { return this.fase === 0 && this.he?.activa ? this.he.medidor() : null; }
  // ---------------------------------------------------------------- acciones del guion
  interactua() {
    const { J } = this, { M } = J, U = this.usables = [], S = M.T.zonas.senal, cab = M.cabrestante.position;
    if (this.fase === 0 && this.he?.activa) { U.push(...this.he.usables()); return; }
    if (this.fase === 0) {
      U.push({ x: 0, y: 4.5, z: CABALLO.z, r: 1.7, texto: 'Quitar la tranca', mant: 1.6, cola: 0.35, faena: { tipo: 'agarra', baja: () => 0.78, sitio: () => ({ x: CABALLO.x, z: CABALLO.z + 0.82 }), mira: () => ({ x: CABALLO.x, y: 4.52, z: CABALLO.z + 0.05 }), manos: () => { const x = CABALLO.x + M.tranca.position.x - 0.10; return [[x - 0.26, 4.53, CABALLO.z], [x + 0.26, 4.53, CABALLO.z]]; }, eje: () => [[1, 0, 0], [-1, 0, 0]] }, ok: () => !this.sinTranca, mientras: (p) => { M.tranca.position.x = 0.42 * tirones(p, 3); if (Math.random() < 0.06) J.son.toca('crujido', { vol: 0.18, tono: 1.3 }); }, haz: () => { this.sinTranca = true; J.hud.olvida(); this.trA = 0; J.son.toca('trinquete', { vol: 0.5 }); J.son.toca('crujido', { vol: 0.35 }); this.texto(); } });
      U.push({ x: 0, y: 4.5, z: CABALLO.z, r: 1.7, texto: 'Abrir la trampilla', mant: 1.4, cola: 0.4, faena: { tipo: 'empuja', baja: () => 0.80, fuerza: () => limita(this.tapaA * 12), sitio: () => ({ x: CABALLO.x, z: CABALLO.z + 0.86 }), mira: () => ({ x: CABALLO.x, y: 4.40, z: CABALLO.z + 0.14 }), manos: () => { const a = Math.min(0.5, this.tapaA), z = CABALLO.z - 0.48 + Math.cos(a) * 0.72, y = 4.43 - Math.sin(a) * 0.72; return [[CABALLO.x - 0.19, y, z], [CABALLO.x + 0.19, y, z]]; } }, ok: () => this.sinTranca && !this.abierta, mientras: (p) => { this.tapaA = 0.13 * tirones(p, 2); if (Math.random() < 0.05) J.son.toca('crujido', { vol: 0.3 }); }, haz: () => { this.abierta = true; this.tapaV = 1.2; M.vientre.tapa.activa = false; M.cuerda.visible = true; J.son.toca('crujido', { vol: 0.6, tono: 0.8 }); J.son.toca('paso_madera', { vol: 0.5, tono: 0.6, en: 0.55 }); J.hud.subtitulo('Diomedes', 'Ve tú primero. Esperamos tu señal.', 3.2); J.hud.pista('cuerda'); this.texto(); } });
      U.push({ x: 0, y: 4.6, z: CABALLO.z, r: 1.9, texto: 'Bajar por la cuerda', ok: () => this.abierta && J.jug.modo === 'pie' && J.jug.p.y > 3.5, haz: () => J.jug.agarraCuerda(CABALLO.x, CABALLO.z, 1.24, 3.4, () => this.pisaTroya()) });
    }
    if (this.fase === 2 && this.cu?.pide) this.cu.usables(U);
    if (this.fase === 2) U.push({ x: S.x, y: 12.2, z: S.z, r: 2.4, texto: 'Encender la señal', mant: 2.4, faena: this.yesca(S), mientras: (p, dt, u) => this.chispea(p, u), ok: () => true, traba: () => J.guardias.some((g) => g.estado !== 'muerto' && g.p.y > 10) ? 'Antes, limpia la torre' : null, haz: () => { J.cuenta.sinAlarma = J.cuenta.alarmas === 0; J.punto(3); J.cine.empieza(senal(J), () => { this.prepara(3); J.hud.rotulo('Las Puertas Esceas', 'Abre el paso al ejército', 4); }); } });
    if (this.fase === 3) U.push({ x: cab.x, y: 1.1, z: cab.z, r: 2.1, texto: 'Empujar el cabrestante', mant: 5.2, guarda: true, faena: this.barra(), ok: () => this.tramo < 3 && J.jug.p.y < 1, traba: () => (this.tramo === 2 && J.jefe && J.jefe.estado !== 'muerto' ? 'El capitán te lo impide' : null), empieza: () => { const a = Math.atan2(J.jug.p.x - cab.x, J.jug.p.z - cab.z), t = M.cabrestante.rotation.y, k = Math.round((a + 0.39 - t) / (PI / 2)); this.giro = { a: t + k * PI / 2 - 0.39 }; J.jug.modo = 'guion'; }, mientras: (p, dt) => this.empuja(p, dt), suelta: () => { if (J.jug.modo === 'guion') J.jug.modo = 'pie'; this.giro = null; J.son.bucle('puerta', 0); }, haz: () => { this.tramo++; J.son.toca('trinquete', { vol: 1 }); J.son.bucle('puerta', 0); this.giro = null; if (J.jug.modo === 'guion') J.jug.modo = 'pie'; this.tras(); } });
  }
  // Las manos en la barra: la derecha por fuera, la izquierda junto al árbol
  barra() { const c = this.J.M.cabrestante, q = c.position, en = (r) => { const a = this.giro ? this.giro.a + 0.39 : 0; return [q.x + Math.sin(a) * r, 1.22, q.z + Math.cos(a) * r]; }; return { tipo: 'agarra', manos: () => (this.giro ? (this.manosB = [en(0.92), en(1.27)]) : this.manosB || [en(0.92), en(1.27)]), eje: () => { const a = this.giro ? this.giro.a + 0.39 : 0, s = Math.sin(a), k = Math.cos(a); return [[s, 0, k], [-s, 0, -k]]; }, avance: () => 0.05 + 0.03 * Math.sin(this.J.jug.fase * PI) }; }
  // Pedernal sobre la leña de la señal, por el lado en que esté
  yesca(S) { const ju = this.J.jug, n = () => { const dx = ju.p.x - S.x, dz = ju.p.z - S.z, d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; }, P = () => { const [x, z] = n(); return { x: S.x + x * 0.72, y: 12.20, z: S.z + z * 0.72 }; }; return { tipo: 'enciende', pie: true, baja: () => 0.10, punto: P, mira: P, sitio: () => { const [x, z] = n(); return { x: S.x + x * 1.42, z: S.z + z * 1.42 }; } }; }
  chispea(p, u) {
    const { J } = this, P = u.faena.punto(), v = Math.floor(u.t * RASCA + 0.24); if (v !== u.v) { u.v = v; if (v) { J.son.toca('choque', { vol: 0.35, tono: 1.9 }); J.fx.chispas(P.x, P.y + 0.09, P.z, 0, -0.5, 0, 9); } } if (p > 0.45 && Math.random() < 0.5) { const a = (p - 0.45) / 0.55; J.fx.una(P.x + (Math.random() - 0.5) * 0.12, P.y, P.z + (Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.15, 0.35 + Math.random() * 0.5 * a, (Math.random() - 0.5) * 0.15, 0.35 + 0.3 * a, 0.010 + 0.020 * a, 2.6, 0.9, 0.18, 0.9, -0.4); }
  }
  empuja(p, dt) { const { J } = this, c = J.M.cabrestante, q = c.position, ju = J.jug, w = 0.62; this.giro.a += w * dt; c.rotation.y += w * dt; const a = this.giro.a, r = 1.13; ju.p.x = acerca(ju.p.x, q.x + Math.sin(a) * r, 9, dt); ju.p.z = acerca(ju.p.z, q.z + Math.cos(a) * r, 9, dt); ju.p.y = 0; const g = a + PI / 2; ju.g += limita(((g - ju.g + PI * 5) % (PI * 2)) - PI, -1, 1) * Math.min(1, 6 * dt); ju.cab = acerca(ju.cab, -0.42, 3, dt); ju.fase += dt * 1.5; ju.bob = 0.5; const A = (this.tramo + p) / 3; hojas(J, A * 0.62); J.son.bucle('puerta', 0.7); this.clic = (this.clic || 0) + dt; if (this.clic > 0.42) { this.clic = 0; J.son.toca('trinquete', { vol: 0.6 }); J.ruido(q.x, 1, q.z, 18); } }
  tras() {
    const { J } = this; this.texto(); if (this.tramo === 1) { J.hud.subtitulo('Troyano', '¡La puerta! ¡Están abriendo la puerta!', 2.6); J.son.toca('cuerno', { vol: 0.6 }); this.ola2(); J.logra({ tramo: 1, n: 'primera vuelta' }); }
    if (this.tramo === 2) { this.capitan(); J.logra({ tramo: 2, n: 'el capitán' }); }
    if (this.tramo === 3) { J.puertaIni = J.puerta; J.punto(4, { cine: 1 }); this.fin(); }
  }
  nuevos(l) { const n = J_n(this.J); this.pon(l); for (const g of this.J.guardias.slice(n)) { g.alerta(false); } }
  puertas() { const { J } = this; this.pon([{ tipo: 'guardia', x: 1.5, z: -16.5, g: -0.4 }, { tipo: 'espada', x: -5.2, z: -19, g: 0.3 }, { tipo: 'tea', x: 0.5, z: -38, puntos: [[0.5, -26, 1, 0], [-0.5, -38, 1, PI]] }]); void J; }
  ola2() { this.nuevos([{ tipo: 'espada', x: 0.5, z: -33 }, { tipo: 'guardia', x: 14.4, z: -20 }]); this.delCuartel(['espada', 'guardia']); }
  // Los que duermen en el cuartel: si la puerta está apuntalada, solo se les oye
  delCuartel(l) { const { J, cu } = this; if (cu?.p === 2) { J.luego(3, () => { if (this.fase === 3) cu.aporrea(); }); return; } this.nuevos(l.map((tipo, i) => ({ tipo, x: 20 + (i - 0.5) * 1.4, z: -9.7 }))); J.luego(3, () => { if (this.fase === 3 && J.jug.vivo) J.hud.subtitulo('Troyano', '¡Fuera del cuartel! ¡Todos a la puerta!', 2.6); }); }
  capitan() { const { J } = this; this.nuevos([{ tipo: 'capitan', x: 0, z: -34 }, { tipo: 'guardia', x: -14.4, z: -21 }]); this.delCuartel(['espada']); J.jefe = J.guardias.find((g) => g.k.jefe); J.hud.subtitulo('Capitán', '¡Ningún aqueo saldrá vivo de esta plaza!', 3); J.son.toca('grunido', { vol: 0.8, tono: 0.6 }); J.hud.pista('capitan'); }
  pisaTroya() { const { J } = this; J.dentro = false; for (const c of J.M.vientre.cajas) c.activa = false; J.punto(1); this.fase = 1; this.t = 0; this.pAlto = 0; this.sinTranca = this.abierta = false; this.usables = []; J.jug.agachado = true; J.hud.rotulo('Troya', 'Medianoche', 3.4); this.texto(); J.hud.pista('sigilo'); J.luego(2.5, () => { for (const f of this.aliados) if (f.dentro) f.per.raiz.visible = false; J.lampara(false); }); }
  fin() { const { J } = this; J.usando = false; J.cine.empieza(asalto(J), () => J.victoria()); }

  texto() {
    if (this.fase >= 4) { this.guerra.texto(); return; } const { J } = this, h = J.hud; if (this.fase === 0 && this.he?.activa) this.he.texto(h); else if (this.fase === 0) h.objetivo(this.abierta ? 'Baja por la cuerda' : this.sinTranca ? 'Abre la trampilla' : 'Quita la tranca', 'En silencio. La ciudad duerme.'); else if (this.fase === 1) { const n = J.guardias.filter((g) => g.clave === 1 && g.estado === 'muerto').length; h.objetivo('Elimina a la guardia de la plaza', `${n} de 3`); } else if (this.fase === 2 && this.cu?.pide && J.jug.p.y < 6) this.cu.texto(h); else if (this.fase === 2) h.objetivo('Toma la torre de la puerta', J.jug.p.y > 10 ? (J.guardias.some((g) => g.estado !== 'muerto' && g.p.y > 10) ? 'Acaba con el centinela' : 'Enciende la señal') : 'Busca la escalera de la muralla, al este'); else if (this.fase === 3) h.objetivo(this.tramo === 2 && J.jefe && J.jefe.estado !== 'muerto' ? 'Derrota al capitán' : 'Abre las Puertas Esceas', this.tramo === 2 && J.jefe?.estado !== 'muerto' ? 'Defiende el cabrestante' : `Cabrestante: ${this.tramo} de 3 vueltas`);
  }
  marcas() {
    if (this.fase >= 4) return this.guerra.marcas(); const { J } = this, ju = J.jug, l = []; if (this.fase === 0 && this.he?.activa) return this.he.marcas(); if (this.fase === 0 && !this.abierta) return l; if (this.fase === 1) for (const g of J.guardias) if (g.clave === 1 && g.estado !== 'muerto') l.push({ x: g.p.x, y: g.p.y + 2.25, z: g.p.z, sec: Math.hypot(g.p.x - ju.p.x, g.p.z - ju.p.z) > 60 });
    if (this.fase === 2) { if (ju.p.y > 10) l.push({ x: 7, y: 13, z: -1.6 }); else if (ju.p.y > 6.3 && ju.p.z > -7.6) l.push({ x: 10.7, y: 8.6, z: -3 }); else if (this.cu?.pide) this.cu.marca(l); else if (ju.p.x > 12 && ju.p.z > -11.5 && ju.p.x < 27.5) l.push({ x: 25.8, y: 1.6, z: -6.6 }); else l.push({ x: 13.5, y: 1.6, z: -9 }); }
    if (this.fase === 3) { if (this.tramo === 2 && J.jefe && J.jefe.estado !== 'muerto') l.push({ x: J.jefe.p.x, y: 2.5, z: J.jefe.p.z, color: '#c4553c' }); else l.push({ x: J.M.cabrestante.position.x, y: 1.9, z: J.M.cabrestante.position.z }); } return l;
  }
  // Bajas que ya no vuelven, y el sitio desde el que se sigue
  caidos() { return [...(this.muertos || [])]; }
  alCaer(g) {
    if (this.fase >= 4) { this.guerra.alCaer(g); return; } const { J } = this; if (g.op.id) (this.muertos ||= []).push(g.op.id); this.texto(); if (this.fase === 1 && g.clave === 1) { const q = J.guardias.filter((o) => o.clave === 1 && o.estado !== 'muerto').length; if (q) J.luego(1.2, () => { if (this.fase === 1 && J.jug.vivo) J.logra({ m: this.caidos(), n: q === 1 ? 'queda un centinela' : `quedan ${q} centinelas` }); }); }
    if (this.fase === 2 && g.clave === 2) J.luego(0.8, () => { if (this.fase === 2 && J.jug.vivo && J.jug.p.y > 10) J.logra({ p: 2, m: this.caidos(), pos: [7, 11, -6.3, 0], n: 'la torre es tuya' }); });
    if (this.fase === 1 && J.guardias.filter((q) => q.clave === 1 && q.estado !== 'muerto').length === 0) { J.luego(1.4, () => { if (this.fase !== 1 || !J.jug.vivo) return; this.fase = 2; this.t = 0; J.logra({ m: this.caidos() }); this.cu = new Cuartel(this); this.interactua(); this.texto(); this.diomedes(); J.hud.rotulo('La plaza es nuestra', 'Ahora, la torre', 3.6); J.hud.dialogo([['Diomedes', 'Yo sostengo la plaza. Tú, a la torre: enciende la señal.', 4]]); J.jug.flechas = Math.max(J.jug.flechas, 8); J.hud.pista('trepa'); }); } if (g.k.jefe) { J.hud.rotulo('El capitán ha caído', 'Termina de abrir la puerta', 3.6); J.frena(0.35); if (this.fase === 3) J.luego(1, () => { if (J.jug.vivo && this.fase === 3 && this.tramo === 2) J.logra({ tramo: 2, jefe: true, n: 'la última vuelta' }); }); }
  }

  paso(dt) {
    if (this.fase >= 4) { this.guerra.paso(dt); return; } const { J } = this, { M } = J, ju = J.jug; this.t += dt; // trampilla con peso
    if (this.fase <= 1 || this.tapaV) { if (this.abierta || this.fase >= 1) { this.tapaV += (-(this.tapaA - 1.57) * 26 - this.tapaV * 1.7) * dt; this.tapaA += this.tapaV * dt; if (this.fase > 1 && Math.abs(this.tapaV) < 0.002) this.tapaV = 0; } M.tapa.rotation.x = this.tapaA; if (this.sinTranca || this.fase >= 1) { this.trA = Math.min(1, (this.trA ?? 1) + dt * 1.8); M.tranca.position.x = mezcla(0.42, 0.98, this.trA); M.tranca.rotation.y = this.trA * PI / 2; } }
    if (M.cuerda.visible) { const q = ju.modo === 'cuerda' ? 0.02 : 0.008; M.cuerda.rotation.x = Math.sin(J.t * 1.1) * q; M.cuerda.rotation.z = Math.cos(J.t * 0.9) * q; }
    if (this.he?.cierra) this.he.marcha(dt); if (this.he?.activa) { this.he.paso(dt); return; } this.cu?.paso(dt);
    if (this.fase === 0) { if (this.t > 0.8) J.hud.pista('mueve'); if (ju.modo === 'pie' && ju.p.y < 3.6 && this.abierta) this.pisaTroya(); }
    else if (this.fase === 1) { if (this.t > 11) J.hud.pista('remate'); if (this.t > 26) J.hud.pista('silbo'); if (this.t > 48) J.hud.pista('arco'); if (this.t > 70) J.hud.pista('fuego'); }
    else if (this.fase === 2) { this.tTx = (this.tTx || 0) - dt; if (this.tTx <= 0) { this.tTx = 0.5; this.texto(); } if (!(J.hito?.p > 0) && ju.p.y > 6.3 && ju.p.y < 8 && ju.modo === 'pie' && ju.suelo && ju.p.z > -7.6 && !J.guardias.some((g) => g.estado === 'combate')) J.logra({ p: 1, m: this.caidos(), pos: [ju.p.x, ju.p.y, ju.p.z, ju.g], n: 'en lo alto de la muralla' }); if (this.t > 14) J.hud.pista('aire'); }
    else if (this.fase === 3) { if (this.t > 1.5) J.hud.pista('salto'); if (Math.hypot(ju.p.x - M.cabrestante.position.x, ju.p.z - M.cabrestante.position.z) < 6) J.hud.pista('cabrestante'); }
    for (const a of this.aliados) if (!a.dentro) a.g = acerca(a.g, Math.sin(J.t * 0.2) * 0.8, 1, dt);
  }
}
const J_n = (J) => J.guardias.length;
export { prologo };
