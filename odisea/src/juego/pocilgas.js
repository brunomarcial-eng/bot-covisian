// Los que eran hombres. En las pocilgas de Circe hay veintidós cerdos, y cada uno conserva la costumbre del hombre que fue. Hay que mirar,
// reconocer, llamarlo por su nombre mientras se le pasa el ungüento, y vérselas con los jabalíes del corral.
//  pasos: 0 tomar el tarro · 1 buscar a los seis (n: cuántos van) · 2 los demás se levantan solos y se sale con ellos
//  y después, en la playa (grutas.js): 3 la nave en seco · 4 la gruta de la osa · 5 los aparejos y la senda
import { Etapa, PI, hyp, az } from './etapa.js';
import { brilla } from './maga.js';
import { Grutas } from './grutas.js';
import { regreso } from './cine7.js';
import { CASA, CORRAL, CANCELA } from '../mundo/eea.js';
import { limita, suave, acerca, acercaAng, difAng } from '../nucleo/mates.js';

// La obra nombra a Polites, Euríbates, Perimedes y Elpénor; Macareo y Anfíalo, y la costumbre de cada uno, son nuestros
const TUYOS = [
  { n: 'Polites', m: 'polites', zona: 'patio', pista: 'Cojea desde el puerto de los gigantes', ve: [-29, -97.6], dice: [['Polites', 'Odiseo… Tenía hambre, y no tenía manos.', 3.0]], llama: ['Alcimo', '¡Alcimo! ¡Arriba, hermano!'] },
  { n: 'Euríbates', m: 'euribates', zona: 'patio', pista: 'Va siempre el último de la fila', ve: [-29.6, -99.4], dice: [['Euríbates', '¿Soy el último?', 1.6], ['Odiseo', 'Esta vez no.', 1.6]], llama: ['Licaón', '¡Licaón, despierta!'] },
  { n: 'Perimedes', m: 'perimedes', zona: 5, pista: 'Esté donde esté, mira al mar', dice: [['Perimedes', '¿Se ve el mar desde aquí?', 2.0], ['Odiseo', 'Se huele. Con eso basta.', 2.2]], llama: ['Climeno', '¡Climeno! ¡Que nos vamos!'] },
  { n: 'Elpénor', m: 'elpenor', zona: 0, pista: 'Se duerme en lo más alto que encuentra', dice: [['Elpénor', 'Déjame dormir otro poco…', 2.0], ['Odiseo', 'Arriba. Y baja con cuidado.', 2.2]], llama: ['Hipsenor', '¡Hipsenor! ¡Tú también!'] },
  { n: 'Macareo', m: 'vuelto', zona: 1, pista: 'Nunca come antes que los demás', dice: [['Macareo', 'Que coman ellos. Yo comeré en Ítaca.', 2.6]], llama: ['Ántifo', '¡Ántifo, deja eso!'] },
  { n: 'Anfíalo', m: 'vueltoB', zona: 'patio', pista: 'No se separa de ti', ve: [-27, -97.4], dice: [['Anfíalo', 'Te seguía. No sabía cómo decírtelo.', 2.6]], llama: ['Eurílao', '¡Eurílao! ¡Es Odiseo!'] },
];
// zona, qué hace, x, z y, si es de los seis, cuál
const PIARA = [
  ['patio', 'pasea', -25.2, -96.4, 0], ['patio', 'fila', -29.6, -99.6], ['patio', 'fila', -31, -99.8], ['patio', 'fila', -32.2, -100.6], ['patio', 'fila', -33, -102.6, 1],
  ['patio', 'pasea', -23.6, -100.6, 5], ['patio', 'pasea', -33.6, -95.4], ['patio', 'hoza', -22.6, -106.8], ['patio', 'pasea', -30.6, -107.6], ['patio', 'hoza', -36.4, -106.2],
  [5, 'mar', -43.0, -95.75, 2], [5, 'pasea', -42.4, -99.4], [5, 'come', -40.95, -95.65, undefined, PI],
  [0, 'duerme', -40.35, -116.25, 3], [0, 'echado', -43.2, -116.5, undefined, 1.5], [0, 'pasea', -41.6, -114.4], [0, 'come', -42.95, -115.0, undefined, 0],
  [1, 'ayuna', -33.35, -116.2, 4, -0.9], [1, 'come', -37.55, -113.6, undefined, PI / 2], [1, 'come', -36.45, -115.05, undefined, 0], [1, 'hoza', -33.7, -114.2], [1, 'hoza', -35.2, -116.4],
];
const ZONA = { patio: [-38.2, -20.2, -109.2, -92.3], 0: [-43.9, -39.6, -117.0, -113.6], 1: [-37.6, -32.9, -117.0, -113.6], 5: [-44.0, -40.4, -101.4, -95.2] };
// Los jabalíes: cuántos hombres van cuando rompen su puerta, qué cochiquera y cuáles. A los de las cochiqueras se los ve por encima de la
// tapia y se los puede matar antes de tiempo: un peligro menos. El verraco viejo está en la caseta cerrada, y no existe hasta que sale
const JAURIA = [[2, 3, [[-22.6, -115.4, 1]]], [4, 2, [[-29.6, -115.4, 1], [-27.6, -115.4, 0.92]]], [6, 4, [[-42.0, -106.65, 1.26]]]], VIEJO = 4;
const DOSIS = 10, PIL = [-29.6, -103.2], ALCANCE = 1.95, FUERA = [[-13.6, -92.4], [-12.0, -93.4], [-14.6, -91.0], [-11.2, -91.6], [-13.0, -90.0], [-10.0, -93.0], [-9.4, -90.4], [-15.0, -89.2], [-11.4, -88.6], [-8.4, -92.0], [-7.6, -89.0], [-13.4, -87.4], [-9.6, -87.4], [-6.8, -91.0], [-15.2, -87.0], [-11.6, -86.2], [-7.8, -86.8], [-5.6, -88.4], [-5.2, -92.6], [-13.8, -85.6], [-9.8, -85.4], [-6.4, -85.2]];

export class Pocilgas extends Etapa {
  constructor(S) { super(S); this.n = 0; this.dosis = DOSIS; this.piara = []; this.mudas = []; this.pie = 0; this.jab = []; this.ang = 0; this.intento = 0; this.vistos = 0; this.abre = []; }
  donde(h, p) { return p > 2 ? Grutas.donde(p) : p ? [-22.2, -97, -PI / 2] : [-10.4, -97.6, -PI / 2]; }
  oleaje() { return this.gr ? undefined : 0; }
  get quien() { return TUYOS[this.n]; }
  ini(h, p) {
    if (p > 2) { this.S.cancion(false); this.gr = this.mia(new Grutas(this)); this.gr.ini(p, h); return; }
    const { J, S, M } = this, K = M.corral, baja = J.cal.rango < 1; this.n = h?.c || 0; this.dosis = Math.max(h?.d ?? DOSIS, Math.min(DOSIS, 7 - this.n)); this.rota = h?.b || 0; this.limpias = new Set(h?.x || []); this.jab = []; this.presos = {}; this.tV = 0; S.cancion(false); this.caja = [CORRAL.x0 - 1, CORRAL.x1 + 1, CORRAL.z0 - 1, CORRAL.z1 + 1]; this.mia({ quita: () => { K.puertas.forEach((q) => { q.pon(0); q.g.rotation.y = q.giro; }); K.cancela.pon(0); this.repasa(this.caja); } });
    K.cancela.pon(p ? 1 : 0); this.repasa(this.caja); this.circe = S.fig('circe', { x: -15.4, z: -95.5, g: 2.3, armas: p ? 'b' : 'u', pose: p ? 'dama' : 'damaCopa' });
    // los que ya están en pie, fuera, con ella; y los cerdos que quedan
    const idos = new Set(); for (let i = 0; i < this.n; i++) { const k = PIARA.findIndex((q) => q[4] === i); idos.add(k); const o = this.companero(TUYOS[i].zona, idos); if (o >= 0) idos.add(o); }
    PIARA.forEach((q, k) => { if (idos.has(k) || (baja && q[4] === undefined && k % 3 === 2)) return; this.cria(q, k); }); let f = 0; for (const k of idos) { const q = PIARA[k]; if (f < (baja ? 5 : 12)) this.fuera(q[4] ?? -1, f); f++; } this.pie = idos.size;
    for (const [cuando, celda, l] of JAURIA) if (this.limpias.has(celda) || celda === VIEJO && !(this.n >= cuando && this.rota)) continue; else if (this.n < cuando || (this.n === cuando && !this.rota)) this.encierra(celda, l); else this.abierta(celda, 1);
    if (p) { for (let i = 0; i < this.n; i++) if (TUYOS[i].zona !== 'patio') this.abierta(TUYOS[i].zona, 1); J.son.estado('sigilo'); J.hud.pista('unge7', true); if (this.n >= 6) this.rota ? this.todos() : J.luego(1.5, () => this.revienta()); else if (JAURIA.some((q) => q[0] === this.n) && !this.rota) J.luego(2.2, () => this.revienta()); }
    else { J.son.estado('sigilo'); S.di('ini', ['Circe', 'Ahí los tienes. Yo ya no sé cuál es cuál.', 2.8], ['Circe', 'Úntalos mientras los llamas. Sin su nombre, no prende.', 3.2]); }
  }
  repasa([a, b, c, d]) { this.J.nav.repasa(a, b, c, d); this.S.isla = this.J.nav.isla(-24, -97); } // al abrir o cerrar algo se rehace qué está unido con qué
  celda(z) { this.repasa([Math.min(z.px, z.x - z.w / 2) - 0.6, Math.max(z.px, z.x + z.w / 2) + 0.6, Math.min(z.pz, z.z - z.d / 2) - 0.6, Math.max(z.pz, z.z + z.d / 2) + 0.6]); } // al abrirse, la cochiquera pasa a ser parte del corral
  companero(zona, idos) { return PIARA.findIndex((q, k) => q[0] === zona && q[4] === undefined && !idos.has(k)); }
  // ------------------------------------------------------------ la piara
  cria([zona, hace, x, z, i, g], k) {
    const { J, S, M } = this, alto = hace === 'duerme' ? M.corral.monton.y : CASA, [c] = S.nace([{ tipo: 'cerdo', x, z, y: alto, g: g ?? az(6), clave: 'p', estado: 'guion', capa: k % 4, tam: 0.94 + 0.12 * ((k * 0.618) % 1), alPegar: () => this.pegado(c) }]); Object.assign(c, { zona, hace, quien: i ?? -1, k, x0: x, z0: z, g0: c.g, tE: Math.random() * 3, tG: Math.random() * 6 }); if (i === 0) c.cu.cojo = 1;
    if (hace === 'fila') { c.fila = this.piara.filter((q) => q.hace === 'fila').length; } if (hace === 'duerme' || hace === 'echado') { c.cu.caido = 1; c.cu.lado = k % 2 ? 1 : -1; } c.control = (o, dt) => this.vive(o, dt); this.piara.push(c); return c;
  }
  pegado(c) { const { J, S } = this; c.suena('chillido', 0.8); c.susto = 1.4; this.intento++; S.di('esp' + (this.intento % 40), ['Odiseo', 'Quieto. Puede ser cualquiera de ellos.', 2.2]); void J; }
  // Lo que hace cada uno. Va recto, sin salirse de su sitio ni subirse encima de otro
  vive(c, dt) {
    const { J } = this, ju = this.ju, cu = c.cu, p = c.p, Z = ZONA[c.zona], d = hyp(ju.p.x - p.x, ju.p.z - p.z), a = Math.atan2(ju.p.x - p.x, ju.p.z - p.z); c.t += 0; c.tE -= dt; c.susto = Math.max(0, (c.susto || 0) - dt); let vx = 0, vz = 0, g = null; cu.giraQ = 0; cu.oreQ = 0; cu.cabQ = 0.2;
    if ((c.tG -= dt) <= 0) { c.tG = 3 + Math.random() * 7; if (c.hace === 'duerme') { c.suena('ronquido', 0.35, 1.5); c.tG = 3.4; } else if (d < 16) c.suena('gruno', 0.32, 0.9 + Math.random() * 0.35); }
    const ve = (x, z, v, parar = 0.35) => { const dx = x - p.x, dz = z - p.z, l = hyp(dx, dz); if (l < parar) return true; vx = dx / l * v; vz = dz / l * v; return false; };
    if (c.quieto) { cu.cabQ = c.atento ? -0.55 : 0.35; cu.oreQ = c.atento ? 0.9 : 0; cu.giraQ = c.atento ? limita(difAng(c.g, a), -1, 1) : 0.55 * Math.sin(c.t * 7) * (c.tira || 0); }
    else if (this.jab.length && c.zona === 'patio' && c.hace !== 'fila') { const b = this.jab[0], l = hyp(p.x - b.p.x, p.z - b.p.z) || 1; if (l < 7) { vx = (p.x - b.p.x) / l * 3.2; vz = (p.z - b.p.z) / l * 3.2; } cu.oreQ = 1; }
    else if (c.susto > 0) { const l = d || 1; vx = (p.x - ju.p.x) / l * 3.4; vz = (p.z - ju.p.z) / l * 3.4; cu.oreQ = 1; }
    else if (c.quien === 5 && this.n === 5 && this.S.paso_ === 1) { if (d > 2.1) ve(ju.p.x, ju.p.z, d > 6 ? 3.2 : 1.9, 2.0); else g = a; cu.cabQ = -0.15; cu.giraQ = limita(difAng(c.g, a), -1, 1); }
    else if (c.hace === 'fila') { const l = this.piara.filter((q) => q.hace === 'fila' && !q.ido), i = l.indexOf(c), at = this.ang - i * 0.46 - (c.quien === 1 ? 0.38 + 0.16 * Math.sin(this.t * 0.45) : 0); ve(PIL[0] + Math.sin(at) * 3.7, PIL[1] + Math.cos(at) * 3.3, limita(1.3 * hyp(PIL[0] + Math.sin(at) * 3.7 - p.x, PIL[1] + Math.cos(at) * 3.3 - p.z), 0, 2.4), 0.12); cu.cabQ = 0.45; }
    else if (c.hace === 'come' || c.hace === 'hoza') { if (!ve(c.x0, c.z0, 1.0, 0.25)) { } else { g = c.g0; cu.cabQ = c.hace === 'hoza' ? 2.0 : 1.35 + 0.15 * Math.sin(c.t * 5); if (c.hace === 'hoza' && c.tE < 0) { c.tE = 5 + Math.random() * 5; c.x0 = limita(c.x0 + az(3), Z[0] + 0.4, Z[1] - 0.4); c.z0 = limita(c.z0 + az(3), Z[2] + 0.4, Z[3] - 0.4); c.g0 = az(6); } } }
    else if (c.hace === 'mar') { if (ve(c.x0, c.z0, 0.9, 0.2)) g = 0; cu.cabQ = -0.45; cu.oreQ = 0.35; }
    else if (c.hace === 'ayuna') { if (ve(c.x0, c.z0, 0.9, 0.2)) g = c.g0; cu.cabQ = -0.30; cu.giraQ = d < 7 ? limita(difAng(c.g, a), -0.9, 0.9) : 0; }
    else if (c.hace === 'duerme' || c.hace === 'echado') { c.vx = c.vz = 0; cu.caido = acerca(cu.caido, c.alza ? 0 : 1, 1.6, dt); const r = cu.raiz.scale; r.y = cu.tam * (1 + 0.022 * Math.sin(c.t * 1.7) * cu.caido); return; }
    else { if (c.tE < 0 || !c.meta) { c.tE = 3 + Math.random() * 6; const x = Z[0] + 0.4 + Math.random() * (Z[1] - Z[0] - 0.8), z = Z[2] + 0.4 + Math.random() * (Z[3] - Z[2] - 0.8); c.meta = Math.random() < 0.72 ? [x, z] : null; } if (c.meta && ve(...c.meta, c.quien === 0 ? 0.85 : 1.05)) c.meta = null; if (!c.meta) cu.cabQ = 1.7; }
    if (c.quieto) { c.vx = acerca(c.vx, 0, 9, dt); c.vz = acerca(c.vz, 0, 9, dt); return; }
    // el abrevadero, las estacas, los demás y Odiseo, al que dejan pasar
    if (c.zona === 'patio') for (const [x, z, r] of [[...PIL, 2.0], [-23.4, -106.4, 0.6], [-35.6, -100.2, 0.6], [-25.2, -94.6, 0.6]]) { const dx = p.x - x, dz = p.z - z, l = hyp(dx, dz) || 1; if (l < r + 0.5) { const k = (r + 0.5 - l) * 5, s = dx * vz - dz * vx > 0 ? 1 : -1; vx += dx / l * k - dz / l * s * 0.9; vz += dz / l * k + dx / l * s * 0.9; } }
    if (d < 1.0 && c.susto <= 0) { vx -= Math.sin(a) * (1.0 - d) * 4; vz -= Math.cos(a) * (1.0 - d) * 4; } if (c.hace !== 'come' && c.hace !== 'ayuna' && c.hace !== 'mar') for (const o of this.piara) if (o !== c && o.zona === c.zona && !o.ido) { const dx = p.x - o.p.x, dz = p.z - o.p.z, l = hyp(dx, dz) || 1; if (l < 1.15) { vx += dx / l * (1.15 - l) * 4; vz += dz / l * (1.15 - l) * 4; } }
    const v = hyp(vx, vz), m = c.susto > 0 || this.jab.length ? 3.6 : 2.6; if (v > m) { vx *= m / v; vz *= m / v; } if (p.x < Z[0] && vx < 0 || p.x > Z[1] && vx > 0) vx = 0; if (p.z < Z[2] && vz < 0 || p.z > Z[3] && vz > 0) vz = 0;
    const co = c.quien === 0 ? 0.62 + 0.38 * Math.sin(cu.f * 6.283) : 1; c.vx = acerca(c.vx, vx * co, 6, dt); c.vz = acerca(c.vz, vz * co, 6, dt); if (hyp(vx, vz) > 0.25) g = Math.atan2(vx, vz); if (g !== null) c.g = acercaAng(c.g, g, 4, dt); void J;
  }
  quita(c) { const { J } = this, i = J.guardias.indexOf(c); if (i >= 0) J.guardias.splice(i, 1); if (!c.quitado) c.quita(); }
  // ------------------------------------------------------------ las puertas y los jabalíes
  abierta(i, k = 0) { const q = this.M.corral.puertas[i], z = this.M.corral.celdas[i]; if (k) { q.pon(1); this.celda(z); } else if (!this.abre.some((o) => o.q === q)) this.abre.push({ q, z, t: 0 }); }
  puertas(dt) { for (const o of this.abre) { const a = o.q.abierta; o.t = Math.min(1, o.t + dt / (o.v || 0.7)); o.q.pon(suave(0, 1, o.t) * (o.v ? 1.15 : 1)); if (a < 0.45 && o.q.abierta >= 0.45) this.celda(o.z); } this.abre = this.abre.filter((o) => o.t < 1); }
  encierra(celda, l) {
    const { S, M } = this, z = M.corral.celdas[celda], P = M.corral.puertas[celda]; const v = S.nace(l.map(([x, zz, tam], j) => ({ tipo: 'jabali', x, z: zz, y: CASA, g: az(6), clave: 'j' + celda, estado: 'guion', tam, capa: j + celda }))); for (const b of v) {
      b.celda = celda; if (b.tam > 1.15) { b.nombre = b.titulo = 'El verraco viejo'; b.k.vida = b.vida = b.vidaT = 210; b.k.duro = true; b.k.dano *= 1.25; } let t = 1 + Math.random() * 3, em = 0; const x0 = b.p.x, z0 = b.p.z, dx = z.px - z.x, dz = z.pz - z.z, L = hyp(dx, dz), ux = dx / L, uz = dz / L;
      b.control = (o, dt) => { // da vueltas y se tira contra su puerta
        const d = hyp(this.ju.p.x - z.px, this.ju.p.z - z.pz); t -= dt; o.cu.cabQ = 0.7; let vx = 0, vz = 0; if (em > 0) { em -= dt; vx = ux * 4; vz = uz * 4; const s = (o.p.x - z.px) * ux + (o.p.z - z.pz) * uz; if (s > -1.0) { em = 0; o.vx = -ux * 2; o.vz = -uz * 2; o.cu.haz('choque'); P.golpe = 1; this.J.son.toca('bulto', { x: z.px, y: CASA + 0.6, z: z.pz, vol: 0.8, tono: 0.7 }); this.J.son.toca('crujido', { x: z.px, y: CASA + 0.8, z: z.pz, vol: 0.5, tono: 0.7 }); this.J.fx.polvo(z.px, CASA + 0.2, z.pz, 5, 0.6); } } else { const a = this.t * 0.5 + x0, tx = x0 + Math.sin(a) * 0.7 - o.p.x, tz = z0 + Math.cos(a) * 0.5 - o.p.z; vx = tx; vz = tz; if (t < 0 && d < 12) { t = 3.5 + Math.random() * 4; em = 0.9; o.suena('bufido', 0.7); } }
        o.vx = acerca(o.vx, vx, 7, dt); o.vz = acerca(o.vz, vz, 7, dt); if (hyp(vx, vz) > 0.3) o.g = acercaAng(o.g, Math.atan2(vx, vz), 6, dt); if (o.tGr === undefined || (o.tGr -= dt) < 0) { o.tGr = 2 + Math.random() * 3; if (d < 14) o.suena('gruno', 0.5, 0.75); }
      };
    } this.presos[celda] = v;
  }
  // En la caseta no se ve nada: se oye. Bufa, se tira contra la puerta y levanta polvo; no hay a qué disparar
  acecha(dt) {
    if (this.limpias.has(VIEJO) || this.rota && this.n >= 6 || this.jab.length || this.S.paso_ !== 1) return; const { J } = this, z = this.M.corral.celdas[VIEJO], P = this.M.corral.puertas[VIEJO], d = hyp(this.ju.p.x - z.px, this.ju.p.z - z.pz); if ((this.tV -= dt) > 0) return; const cerca = d < 7; this.tV = (cerca ? 2.2 : 4) + Math.random() * 3.5; if (d > 17) return; const o = { x: z.px - 0.8, y: CASA + 0.7, z: z.pz, ref: 5, max: 40 };
    J.son.toca('gruno', { ...o, vol: 0.9, tono: 0.55 }); if (Math.random() < (cerca ? 0.75 : 0.35)) J.luego(0.35, () => { if (!this.va || this.jab.length) return; P.golpe = 1; J.son.toca('bulto', { ...o, vol: 1, tono: 0.55 }); J.son.toca('crujido', { ...o, vol: 0.7, tono: 0.6 }); J.fx.polvo(z.px + 0.2, CASA + 0.1, z.pz, 6, 0.7); }); if (cerca) this.S.di('caseta', ['Odiseo', 'Ahí dentro hay algo grande. Mejor no abrir.', 2.6]);
  }
  // Rompen la puerta y salen a por él
  revienta() {
    const { J, S, M } = this, j = JAURIA.find((q) => q[0] === this.n); if (!j || !this.va || this.rota || this.jab.length) return; const c = j[1]; if (c === VIEJO) this.encierra(c, j[2]); const v = (this.presos[c] || []).filter((b) => b.vivo); if (!v.length) { this.calma(); return; } /* ya los mató por encima de la tapia */ const z = M.corral.celdas[c], P = M.corral.puertas[c]; this.abre.push({ q: P, z, t: 0, v: 0.22 }); P.golpe = 0; J.son.toca('derrumbe', { x: z.px, y: CASA, z: z.pz, vol: 0.5, tono: 1.5 }); J.son.toca('crujido', { x: z.px, y: CASA + 1, z: z.pz, vol: 1, tono: 0.7 }); J.fx.polvo(z.px, CASA + 0.4, z.pz, 24, 1.4); for (let i = 0; i < 26; i++) J.fx.una(z.px + az(1.4), CASA + 0.4 + Math.random(), z.pz + az(0.4), az(4), 1 + Math.random() * 3, az(4), 0.9, 0.012 + Math.random() * 0.03, 0.20, 0.13, 0.07, 1, 9);
    this.jab = v; this.jab.forEach((b, i) => J.luego(0.25 + i * 0.7, () => { if (!b.vivo || !this.va) return; b.control = null; b.estado = 'combate'; b.pon('mide'); b.bl = this.ju; b.det = 1; b.cd = 1.2 + i * 1.5; if (b.vidaT) { b.vida = b.vidaT; J.jefe = b; } b.suena('bufido', 1); })); J.son.estado('combate'); J.hud.pista('jabali'); S.di('jab' + c, c === 3 ? ['Odiseo', 'Ese no es de los míos.', 1.8] : c === 2 ? ['Euríbates', '¡Rompen la puerta!', 1.6] : ['Anfíalo', '¡El verraco viejo! ¡Cuidado!', 2.0]); S.interactua(); S.texto();
  }
  alCaer(g) {
    if (this.gr) { this.gr.alCaer(g); return; } const { J, S } = this; if (this.jab.includes(g)) { this.jab = this.jab.filter((b) => b !== g); if (this.jab.length) return; if (J.jefe === g) J.luego(1.2, () => { if (J.jefe === g) J.jefe = null; }); J.gloria(this.n > 5 ? 60 : 30, this.n > 5 ? 'El verraco viejo' : 'El corral, en calma'); this.calma(); return; }
    // muerto antes de que rompiera la puerta: ya no saldrá
    const c = g.celda, v = this.presos[c]; if (!v || this.limpias.has(c) || v.some((b) => b.vivo)) return; this.limpias.add(c); J.gloria(20, 'Un peligro menos'); S.di('antes' + c, ['Odiseo', 'Ese ya no romperá la puerta.', 2.2]); if (S.paso_ === 1) this.guarda('un peligro menos');
  }
  calma() { const { J, S } = this; this.rota = 1; J.son.estado('sigilo'); this.guarda('el corral, en calma'); if (this.n >= 6) J.luego(1.0, () => this.va && this.todos()); S.interactua(); S.texto(); }
  guarda(n) { const p = this.ju.p; this.logra(n, { p: 1, c: this.n, d: this.dosis, b: this.rota, x: [...this.limpias], en: p.x < CORRAL.x1 - 0.5 && p.z > -110 && p.x > -38.4 ? [+p.x.toFixed(1), +p.z.toFixed(1)] : [-24, -98], g: +this.ju.g.toFixed(2) }); }
  // ------------------------------------------------------------ llamarlos
  usables() {
    if (this.gr) return this.gr.usables(); const { J, S, M } = this, p = S.paso_, U = []; if (p === 0) { const c = this.circe, P = () => { const m = c.ani && c.per.armas?.find((a) => a.name === 'tarro'); void m; return { x: c.p.x + Math.sin(c.g) * 0.42, y: CASA + 1.12, z: c.p.z + Math.cos(c.g) * 0.42 }; }; return [{ x: c.p.x, y: CASA + 1, z: c.p.z, r: 2.3, texto: 'Tomar el ungüento', mant: 1.0, cola: 0.4, ok: () => true, faena: { tipo: 'recibe', pie: true, punto: P, mira: P }, mientras: (k) => { if (k > 0.5 && !this.dado) { this.dado = true; this.toma(); } }, haz: () => { this.dado || this.toma(); this.dado = true; this.empieza(); } }]; }
    if (p !== 1 || this.jab.length) return U; M.corral.celdas.forEach((z, i) => { if (!ZONA[i] || M.corral.puertas[i].abierta > 0.5 || (this.n < 6 && this.quien.zona !== i)) return; const P = { x: z.px, y: CASA + 0.85, z: z.pz }, vx = z.sx - z.px, vz = z.sz - z.pz, l = hyp(vx, vz) || 1, L = (e) => ({ x: z.px + vz / l * 0.2 * e, y: CASA + 0.92, z: z.pz + vx / l * 0.2 * e }); U.push({ ...P, y: CASA + 1, r: 2.1, texto: 'Abrir la pocilga', mant: 0.7, cola: 0.3, ok: () => M.corral.puertas[i].abierta < 0.3 && !this.jab.length, faena: { tipo: 'empuja', pie: true, manos: () => [L(vx + vz > 0 ? -1 : 1), L(vx + vz > 0 ? 1 : -1)], mira: () => P }, haz: () => { this.abierta(i); J.son.toca('trinquete', { ...P, vol: 0.6, tono: 0.8 }); J.son.toca('crujido', { ...P, vol: 0.4, tono: 0.9 }); J.luego(0.5, () => S.interactua()); } }); });
    if (this.n < 6) for (const c of this.piara) if (!c.ido) U.push(this.llamar(c)); return U;
  }
  toma() { const { S, J } = this; J.son.toca('caldero', { vol: 0.25, tono: 2.2 }); const o = this.circe, x = o.p.x, z = o.p.z, g = o.g; o.quita(); const i = S.gente.indexOf(o); if (i >= 0) S.gente.splice(i, 1); this.circe = S.fig('circe', { x, z, g, armas: 'b', pose: 'dama' }); }
  empieza() { const { J, S, M } = this; J.son.toca('crujido', { x: CORRAL.x1, y: CASA + 1, z: CANCELA.z, vol: 0.6, tono: 0.8 }); this.can = 0; J.cuenta.nombres = 0; J.cuenta.confunde = 0; this.guarda('el ungüento'); S.pasa(1); S.di('uno', ['Odiseo', 'Cada uno conserva lo suyo. Basta con mirarlos.', 3.0]); J.hud.pista('unge7', true); void M; }
  llamar(c) {
    const { J, S, M } = this, s = this, mio = () => c.quien === this.n; return {
      get x() { return c.p.x; }, get y() { return c.p.y + 0.6; }, get z() { return c.p.z; }, r: ALCANCE, get texto() { return 'Llamar a ' + (s.quien?.n || ''); }, mant: 2.5, cola: 0.35, ok: () => !c.ido && this.n < 6 && !this.jab.length && !this.muda1 && c.susto <= 0 && (c.zona === 'patio' || M.corral.puertas[c.zona].abierta > 0.5 || hyp(c.p.x - this.ju.p.x, c.p.z - this.ju.p.z) < 1.2),
      faena: { tipo: 'unta', pie: true, baja: () => (c.hace === 'duerme' ? 0.30 : 0.52), punto: () => c.punto(1, 0, 0.855 - 0.42 * c.cu.caido, -0.10), a_lo_largo: () => [-Math.sin(c.g), 0, -Math.cos(c.g)], mira: () => c.punto(1, 0, 0.76 - 0.4 * c.cu.caido, 0) },
      empieza: () => { c.quieto = true; c.atento = false; c.tira = 0; this.vo = 0; S.dichos.delete('nom'); S.di('nom', ['Odiseo', `¿${this.quien.n}?`, 1.3]); }, mientras: (k, dt) => { void dt; if (k > 0.34 && !this.vo) { this.vo = 1; if (mio()) { c.atento = true; c.alza = true; c.cu.haz('escarba', 1.4); c.suena('gruno', 0.8, 1.5); J.son.toca('latido', { vol: 0.5 }); } else c.suena('gruno', 0.6, 0.8); } if (this.vo && !mio()) c.tira = limita((k - 0.34) * 2.5); if (this.vo && mio() && Math.random() < 0.5) brilla(J, c.p.x, c.p.y + 0.75, c.p.z, 1, 0.4, 0.35, 0.4); },
      suelta: () => { c.quieto = c.atento = false; if (!c.ido) c.alza = false; }, haz: () => { c.quieto = c.atento = false; this.dosis--; mio() ? this.acierta(c) : this.yerra(c); },
    };
  }
  yerra(c) {
    const { J, S } = this; J.cuenta.confunde = (J.cuenta.confunde || 0) + 1; c.susto = 1.6; c.alza = false; c.suena('chillido', 1); for (let i = 0; i < 18; i++) J.fx.una(c.p.x + az(0.5), c.p.y + 0.8, c.p.z + az(0.6), az(1), 0.3 + Math.random(), az(1), 0.7, 0.010 + Math.random() * 0.01, 0.55, 0.50, 0.38, 0.8, 2); J.hud.aviso(`No es ${this.quien.n}. Una dosis menos`, 2); S.dichos.delete('no'); S.di('no', ['Odiseo', ['No. No es su manera.', 'Este no me conoce.', 'Mira mejor, Odiseo.'][J.cuenta.confunde % 3], 1.8]);
    if (this.dosis < 6 - this.n) { const ju = this.ju; J.finDe = 'No queda ungüento para todos'; ju.tInv = 0; ju.bloquea = false; J.luego(0.6, () => { if (this.va) ju.hiere(999, null, 'caida'); }); } S.interactua(); S.texto();
  }
  acierta(c) {
    const { J, S } = this, q = this.quien, n = this.n; J.cuenta.nombres = (J.cuenta.nombres || 0) + 1; J.gloria(25, q.n); J.frena(0.2); this.muda1 = true; this.levanta(c, 0, n); this.n++; this.rota = 0; const o = this.piara.find((x) => x.zona === c.zona && x.quien < 0 && !x.ido && x.hace !== 'fila') || this.piara.find((x) => x.zona === c.zona && x.quien < 0 && !x.ido);
    J.luego(2.7, () => { if (!this.va) return; S.dichos.delete('q' + n); S.di('q' + n, ...q.dice, [q.n, q.llama[1], 1.8]); }); const T = 2.9 + q.dice.reduce((s, l) => s + l[2], 0); if (o) J.luego(T, () => { if (this.va) this.levanta(o, 0, -1); });
    if (!this.v1) { this.v1 = true; J.luego(T + 2.4, () => this.va && S.di('ven', ['Circe', 'Quien vuelve llama al que dormía a su lado.', 2.8])); }
    J.luego(1.9, () => { if (!this.va) return; this.muda1 = false; this.guarda(q.n + ', en pie'); S.interactua(); S.texto(); }); if (JAURIA.some((x) => x[0] === this.n)) J.luego(T + 0.6, () => this.revienta()); S.interactua(); S.texto();
  }
  // ------------------------------------------------------------ de cerdo a hombre
  levanta(c, en, quien) { if (c.ido) return; c.ido = true; c.quieto = true; c.atento = true; this.mudas.push({ c, t: -en, quien, h: null }); }
  fuera(quien, i) { const [x, z] = FUERA[i], h = this.S.fig(quien >= 0 ? TUYOS[quien].m : 'vuelto', { x, z, g: Math.atan2(CORRAL.x1 - x, -97 - z), pose: 'libre', talla: 1.05 }); (this.hombres ||= []).push(h); return h; }
  muda(m, dt) {
    const { J, S } = this, c = m.c, a = m.t, p = c.p; m.t += dt; const t = m.t; if (t < 0) return true; if (a < 0.02) { J.son.toca('energia', { x: p.x, y: p.y + 0.8, z: p.z, vol: 0.5, tono: 1.25 }); J.son.toca('chillido', { x: p.x, y: p.y + 0.8, z: p.z, vol: 0.3, tono: 0.8 }); }
    if (c.quitado) { /* ya no queda nada del cerdo */ } else { c.cu.mat.userData.u.uDes.value = suave(0.25, 1.75, t); if (c.cu.caido > 0) c.cu.caido = acerca(c.cu.caido, 0, 2, dt); if (t > 1.8) { this.quita(c); this.piara = this.piara.filter((q) => q !== c); } }
    if (t < 1.7) { if (Math.random() < dt * 60) for (let i = 0; i < 3; i++) J.fx.una(p.x + az(0.5), p.y + 0.35 + Math.random() * 0.5, p.z + az(0.8), az(0.5), 0.1 + Math.random() * 0.4, az(0.5), 0.9 + Math.random() * 0.5, 0.004 + Math.random() * 0.006, 0.16, 0.11, 0.08, 1, 3.6); if (Math.random() < dt * 34) brilla(J, p.x, p.y + 0.5, p.z, 2, 0.5, 0.5, 0.9); }
    if (t > 0.3 && !m.h) { m.h = S.fig(m.quien >= 0 ? TUYOS[m.quien].m : 'vuelto', { x: p.x, z: p.z, y: p.y, g: c.g, pose: 'vencido', talla: 1.05 }); m.h.per.raiz.visible = false; const h = m.h; h.y0 = p.y; } const h = m.h; if (!h) return true; h.per.raiz.visible = t > 0.7; h.per.raiz.scale.setScalar(1.05 * (0.80 + 0.20 * suave(0.7, 1.9, t)));
    const ju = this.ju, A = Math.atan2(ju.p.x - h.p.x, ju.p.z - h.p.z); if (t > 1.9 && a <= 1.9) { h.ani.postura('libre'); this.pie++; J.son.toca('aliento', { x: h.p.x, y: h.p.y + 1.5, z: h.p.z, vol: 0.9, tono: 1.05 }); S.texto(); } if (t > 1.9 && t < 5) { h.g = acercaAng(h.g, A, 2.6, dt); h.ani.foco = { x: ju.p.x, y: ju.ojos(), z: ju.p.z }; }
    if (t > (m.quien >= 0 ? 7.5 : 4.4)) { this.sale(h); return false; } return true;
  }
  // Sale andando por la cancela y se queda con los demás
  sale(h) {
    const { J, S } = this, i = (this.nF = (this.nF ?? this.hombres?.length ?? 0)) % FUERA.length; this.nF++; const F = FUERA[i]; (this.hombres ||= []).push(h); h.ani.foco = null; const R = J.nav.ruta(h.p.x, h.p.z, h.p.y, CORRAL.x1 + 2.6, -97, CASA) || [[h.p.x < -38 ? -37 : h.p.x, h.p.z < -110 ? -109.8 : h.p.z], [CORRAL.x1 + 2.6, -97]]; const l = [...R, [...F]]; let k = 0;
    h.control = (f, dt) => { const q = l[k]; if (!q) { f.vx = acerca(f.vx, 0, 6, dt); f.vz = acerca(f.vz, 0, 6, dt); f.g = acercaAng(f.g, Math.atan2(CORRAL.x1 - f.p.x, -97 - f.p.z), 2, dt); if (hyp(f.vx, f.vz) < 0.02) f.control = null; return; } const dx = q[0] - f.p.x, dz = q[1] - f.p.z, d = hyp(dx, dz); if (d < 0.4) { k++; return; } f.vx = acerca(f.vx, dx / d * 1.75, 4, dt); f.vz = acerca(f.vz, dz / d * 1.75, 4, dt); f.g = acercaAng(f.g, Math.atan2(dx, dz), 5, dt); f.p.y = acerca(f.p.y, S.suelo(f.p.x, f.p.z), 10, dt); };
    if (J.cal.rango < 1 && this.hombres.length > 7) { const v = this.hombres.find((o) => !o.control && o !== h); if (v) { v.quita(); this.hombres.splice(this.hombres.indexOf(v), 1); const g = S.gente.indexOf(v); if (g >= 0) S.gente.splice(g, 1); } }
  }
  // Los seis llaman a los demás, y el corral entero se pone en pie
  todos() {
    const { J, S } = this; if (this.fin1) return; this.fin1 = true; this.tT = 0; S.pasa(2); S.di('tod', ['Euríbates', '¡Estenelao! ¡Hipsenor! ¡Todos arriba!', 2.6], ['Circe', 'Veintidós entraron. Veintidós salen.', 2.8]); const p = this.ju.p, l = this.piara.filter((c) => !c.ido).sort((a, b) => hyp(a.p.x - p.x, a.p.z - p.z) - hyp(b.p.x - p.x, b.p.z - p.z)); l.forEach((c, i) => { c.alza = true; this.levanta(c, 0.8 + i * 0.55, -1); }); this.falta = 22 - this.pie - l.length; J.son.estado('gloria');
  }
  paso(dt) {
    if (this.gr) { this.gr.paso(dt); return; } const { J, S, M } = this, p = S.paso_, K = M.corral; this.ang += dt * 0.33; this.puertas(dt); for (const q of K.puertas) if (q.golpe > 0) { q.golpe = Math.max(0, q.golpe - dt * 2.2); q.g.rotation.y = q.giro + 0.10 * q.golpe * Math.sin(this.t * 40); } this.mudas = this.mudas.filter((m) => this.muda(m, dt)); this.circe.ani.foco = { x: this.ju.p.x, y: this.ju.ojos(), z: this.ju.p.z }; this.acecha(dt);
    // pase lo que pase, el corral nunca se queda esperando a un jabalí que no va a venir
    if (p === 1 && !this.mudas.length) { const pend = !this.jab.length && !this.rota && JAURIA.some((q) => q[0] === this.n); this.tS = pend || this.jab.length && this.jab.every((b) => !b.vivo) ? (this.tS || 0) + dt : 0; if (this.tS > 9) { this.tS = 0; if (pend) this.revienta(); else { this.jab = []; this.calma(); } } }
    if (p === 1) { if (this.can !== undefined && this.can < 1) { this.can = Math.min(1, this.can + dt / 0.9); K.cancela.pon(suave(0, 1, this.can)); if (this.can >= 1) this.repasa([CORRAL.x1 - 2, CORRAL.x1 + 2, -99.5, -94.5]); } }
    if (p === 2) { this.tT += dt; if (this.falta > 0 && this.mudas.length < 3 && this.tT > 5) { this.pie += this.falta; this.falta = 0; } const j = this.ju.p; if (this.tT > 5 && !this.mudas.some((m) => m.t < 1.9) && j.x > CORRAL.x1 + 0.3) { this.pie = 22; J.gloria(20, 'Los veintidós'); this.logra('los veintidós, en pie', { p: 3 }); S.enlaza(regreso); return; } } void J;
  }
  texto(E) {
    if (this.gr) return this.gr.texto(E); const p = this.S.paso_; if (p === 0) return E('Toma el ungüento de Circe', 'Con él, y con su nombre, volverán'); if (p === 2) return E(this.pie >= 21 ? 'Sal con los tuyos' : 'En pie: ' + Math.min(22, this.pie) + ' de 22', this.pie >= 21 ? 'Los veintidós, en pie' : 'Se llaman unos a otros'); if (this.jab.length) return E(this.jab.length > 1 ? 'Jabalíes en el corral' : this.n > 5 ? 'El verraco viejo' : 'Un jabalí en el corral', 'Párale la embestida con el escudo, o que se estampe'); if (this.n < 6) E('Busca a ' + this.quien.n, this.quien.pista); else E('', '');
  }
  marcas(l, m) {
    if (this.gr) return this.gr.marcas(l, m); const p = this.S.paso_, z = this.M.corral.celdas; if (p === 0) return m(this.circe.p.x, this.circe.p.z, 2.1); if (p === 2) return m(CORRAL.x1 + 1.4, -97, 2.2); if (this.jab.length || this.n > 5) return; const q = this.quien; if (q.zona === 'patio') { if (this.ju.p.x > CORRAL.x1 - 0.5) m(CORRAL.x1, -97, 2.2); return; } const c = z[q.zona]; if (this.M.corral.puertas[q.zona].abierta < 0.5 || hyp(c.x - this.ju.p.x, c.z - this.ju.p.z) > 5.5) l.push({ x: c.px, y: CASA + 1.9, z: c.pz });
  }
  medidor() { if (this.gr) return this.gr.medidor(); const p = this.S.paso_; if (p !== 1 || this.jab.length || this.n > 5) return null; const tac = this.J.ent.modo === 'tactil'; return { tipo: 'barra', fig: 'tarro', v: this.dosis / DOSIS, tope: (6 - this.n) / DOSIS, color: '#e6cf8c', dy: tac ? 0 : -34 }; }
}
