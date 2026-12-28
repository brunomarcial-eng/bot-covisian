// Los hombres de Odiseo: siguen, cubren, empujan y pelean. Obedecen siempre; lo que cambia es su empuje.
import { Guardia } from './guardia.js';
import { GRIEGOS as GRITOS } from '../datos/frases.js';
import { sigueManos } from '../personajes/armas.js';
import { limita, mezcla, acercaAng, difAng } from '../nucleo/mates.js';

const NOMBRES = ['Euríloco', 'Polites'], OTROS = ['Alcimo', 'Macareo', 'Eurílao', 'Ántifo', 'Licaón', 'Estenelao', 'Hipsenor', 'Climeno'];
// Sitio de cada uno alrededor de Odiseo: [a su izquierda, hacia delante]
const FILA = { m: [[2.0, 0.1], [-2.0, 0.1], [3.3, -1.0], [-3.3, -1.0], [1.4, -2.0], [-1.6, -2.0], [2.9, -2.3], [-3.0, -2.3], [0, -3.0], [4.3, -2.0], [-4.3, -2.0], [1.6, -4.2]], a: [[-1.3, -2.9], [1.5, -3.3], [0, -4.2]] };

export class Griego extends Guardia {
  constructor(J, op) { super(J, { ...op, estado: 'combate' }); this.bando = 'g'; this.nombre = op.nombre || 'Griego'; this.fijo = !!op.fijo; this.voz = { 'Euríloco': 'eu', Polites: 'po' }[this.nombre] || (this.id % 2 ? 'g0' : 'g1'); this.tDec = Math.random() * 0.3; this.tMal = 0; this.cd = Math.random(); }
  fuerza() { return this.J.tropa.fuerza(this); }
  anclaje() { return this.J.tropa.sitio(this); }
  // Elige a quién atacar según la orden que haya
  decide() {
    const { J, p, k } = this, T = J.tropa, o = T.orden; let m = null, mc = 1e9; if (this.tMal > 0) { this.bl = null; return; } const a = this.anclaje(); if (o.empuja && !k.lejos && !T.acosado(this)) { this.bl = null; return; }
    const alcance = k.lejos ? 30 : o.tipo === 'sigue' ? 8 : o.tipo === 'lugar' ? 6.5 : 7;
    for (const g of J.guardias) {
      if (!g.vivo || g.estado === 'preso' || (g.estado === 'guion' && !g.atacable) || ((g.montado || g.recula) && !k.lejos)) continue; if (o.muro && !k.lejos && !T.esObjetivo(g) && Math.hypot(g.p.x - p.x, g.p.z - p.z) > (g.deCarro ? 9 : 2.9)) continue; const d = Math.hypot(g.p.x - p.x, g.p.z - p.z), alto = Math.abs(g.p.y - p.y) > 1.7 && !J.alcanzable(g), ob = o.tipo === 'blanco' && T.esObjetivo(g); if (d > 34) continue; let c = d + (g === this.bl ? -2.5 : 0) + T.cuantos(g, this) * 2.2;
      if (k.lejos) { if (!ob && d > alcance) continue; if (!this.alcanzo(g)) c += 18; if (!ob) c += o.tipo === 'blanco' ? 30 : 0; } else { if (alto) { if (!ob || !this.arma || k.armas[0] !== 'l' || d > 17) continue; c += 12; } else if (!ob && d > 3.2 && Math.hypot(g.p.x - a.x, g.p.z - a.z) > (g.deCarro ? 9 : alcance)) continue; }
      if (ob) c -= 40; if (c < mc) { mc = c; m = g; }
    }
    this.bl = m;
  }
  alcanzo(g) { return this.J.col.libre(this.p.x, this.ojos(), this.p.z, g.p.x, g.ojos(), g.p.z); }
  paso(dt) {
    const { J } = this, T = J.tropa; this.t += dt; if (this.estado === 'muerto') { this.muerto(dt); return; } if (this.estado === 'guion') { this.control?.(this, dt); this.mueve(dt, false); return; }
    this.cd -= dt; this.tBloq -= dt; this.tVe -= dt; this.tMal -= dt; if ((this.tDec -= dt) <= 0) { this.tDec = 0.28 + Math.random() * 0.2; this.decide(); } if (this.bl && !this.bl.vivo) this.bl = null;
    this.visto = this.veBlanco(); this.miraA = false; this.ani.mirada *= Math.exp(-4 * dt); if (!this.bl && this.vida < this.k.vida) this.vida = Math.min(this.k.vida, this.vida + 5 * dt);
    const cerca = this.bl ? Math.hypot(this.bl.p.x - this.p.x, this.bl.p.z - this.p.z) : 99; this.cubre = !!this.escudo && T.lluvia > 0 && cerca > 2.8 && !this.ani.enCurso;
    if (this.bl && this.tMal <= 0) this.e_combate(dt); else this.forma(dt); if (this.cubre) this.ani.postura(this.k.armas[0] === 'l' ? 'muro' : 'muroEspada');
    this.mira(); this.mueve(dt); T.rezaga(this, dt);
  }
  // En su sitio: mira hacia donde está el peligro, empuja si hay algo que empujar
  forma(dt) {
    const { J, p, ani } = this, T = J.tropa, o = T.orden, a = this.anclaje(); if (ani.enCurso === 'herido' || ani.enCurso === 'aturdido') { this.frena(dt, 7); return; } this.fleche(null, 0); const d = Math.hypot(a.x - p.x, a.z - p.z); this.enSitio = false;
    if (o.movil && !this.k.lejos && d < 1.5) { // empujando algo que avanza: se camina con ello
      this.quieto = true; this.enSitio = d < 1.25; const f = 1 - Math.exp(-8 * dt); this.vx += ((a.x - p.x) * 2.4 - this.vx) * f; this.vx += (o.movil.vx || 0) * f; this.vz += ((a.z - p.z) * 2.4 + o.movil.v - this.vz) * f; this.g = acercaAng(this.g, a.g, 6, dt); ani.postura('cabrestante'); return; }
    if (d > (this.quieto ? (o.muro ? 0.7 : 1.3) : o.muro ? 0.28 : 0.55)) { this.quieto = false; const v = this.cubre ? 2.6 : d > 5 ? this.k.corre * 1.18 : d > 2 ? this.k.corre * 0.85 : 2.2; ani.postura(d > 4 && !J.tropa.peligro ? this.k.calma : this.k.alerta); if (this.anda(a.x, a.z, v, dt, 0.4, a.y)) this.quieto = true; if (this.sinRuta && d > 9) this.salta0 = (this.salta0 || 0) + dt; return; }
    this.quieto = true; this.enSitio = true; this.frena(dt); this.g = acercaAng(this.g, a.g, 4, dt); if (o.muro && !this.k.lejos) { ani.postura(this.k.armas[0] === 'l' ? 'muro' : 'muroEspada'); ani.mirada = 0; return; } if (o.empuja && !this.k.lejos) { ani.postura('cabrestante'); this.vz += Math.sin(this.t * 3.1) * 0.02; } else ani.postura(T.tFiesta > 0 ? 'vitorea' : T.peligro ? this.k.alerta : this.k.calma); ani.mirada = Math.sin(this.t * 0.6 + this.id * 1.7) * 0.4;
  }
  hiere(d, de, tipo, quien) {
    if (!this.vivo || this.tMal > 0 || this.estado === 'guion') return 'esquiva'; const { J, p } = this, ang = Math.atan2(de.x - p.x, de.z - p.z), sx = Math.sin(ang), sz = Math.cos(ang), frente = Math.abs(difAng(this.g, ang)) < 1.15, ac = this.ani.enCurso; let pb = this.escudo ? this.k.escudo : 0.22; if (tipo === 'proyectil') pb = this.escudo ? (this.cubre ? 0.94 : 0.6) : 0.1; else if (this.cubre) pb = 0.8;
    if (tipo !== 'romper' && frente && ac !== 'herido' && ac !== 'aturdido' && Math.random() < pb) { const L = Math.hypot(J.cam.position.x - p.x, J.cam.position.z - p.z); if (L < 26) { const bi = quien?.k?.animal; J.son.toca(this.escudo ? 'escudo' : bi ? 'pellejo' : 'choque', { x: p.x, y: p.y + 1.2, z: p.z, vol: 0.7 }); if (!bi) J.fx.chispas(p.x + sx * 0.45, p.y + 1.25, p.z + sz * 0.45, sx, 0.4, sz, 8); } this.vx -= sx * 1.3; this.vz -= sz * 1.3; return 'bloqueo'; }
    this.vida -= d * this.J.don.tropa * (this.fijo ? 1 : 2); if (quien && (!this.bl || Math.random() < 0.5) && Math.abs(quien.p.y - p.y) < 1.5) { this.bl = quien; this.tDec = 1.2; } this.per.u.uSangre.value = Math.min(0.6, this.per.u.uSangre.value + 0.1); J.fx.sangre(p.x + sx * 0.25, p.y + 1.2, p.z + sz * 0.25, sx * 0.5, 0.4, sz * 0.5, 7); J.son.toca('carne', { x: p.x, y: p.y + 1.2, z: p.z, vol: 0.55 }); this.vx -= sx * 2; this.vz -= sz * 2;
    if (this.vida <= 0) { if (this.fijo) { this.vida = 34; this.tMal = 7; this.bl = null; this.ani.haz('aturdido', 0.8); J.tropa.dice('mal', this); } else { this.muere({ dx: -sx, dz: -sz, f: tipo === 'proyectil' ? 0.7 : 1 }, { deTroyano: true }); J.tropa.cae(this); } return 'golpe'; }
    if (tipo === 'romper') this.ani.haz('aturdido', 1.2); else if (!ac && Math.random() < 0.7) this.ani.haz('herido'); return 'golpe';
  }
  posa(dt) { this.ani.paso(dt); sigueManos(this.per); this.luces(dt); this.coloca(); } // en las cinemáticas
  recibe() { /* el fuego amigo no cuenta */ }
}

export class Tropa {
  constructor(J) { this.J = J; this.l = []; this.vacia(); }
  vacia() { for (const g of this.l) g.quita(); this.l = []; this.orden = { tipo: 'sigue' }; this.empuje = 0.5; this.lluvia = 0; this.peligro = false; this.tInac = 0; this.suelo = null; this.gir = 0; this.tDicho = 0; this.fila = new Map(); this.tFila = 0; this.nOtro = 0; this.tope = 6; this.tFiesta = 0; this.bronce = 1; }
  // Codo con codo en el muro de escudos, y en pie
  enMuro(g) { return !!this.orden.muro && !g.k.lejos && g.vivo && !(g.tMal > 0) && !!g._a && Math.hypot(g.p.x - g._a.x, g.p.z - g._a.z) < 1.3; }
  // El muro se vuelve hacia el carro que viene, o el más cercano
  encara(dt) { const o = this.orden; let m = null, mc = 1e9; for (const c of this.J.carros) if (c.activo) { const d = Math.hypot(c.p.x - o.x, c.p.z - o.z) - (c.estado === 'carga' ? 30 : 0); if (d < mc) { mc = d; m = c; } } if (!m) return; const q = difAng(o.g, Math.atan2(m.p.x - o.x, m.p.z - o.z)); if (Math.abs(q) > 0.12) o.g += limita(q, -1.3 * dt, 1.3 * dt); }
  get arqueros() { return this.l.filter((g) => g.k.lejos && g.vivo); }
  recluta(tipo, x, z, g = Math.PI) { const n = this.l.filter((q) => q.fijo).length, fijo = n < 2 && tipo !== 'arqueroG', o = new Griego(this.J, { tipo, x, z, g, fijo, nombre: fijo ? (this.l.some((q) => q.nombre === NOMBRES[0]) ? this.J.M.n === 8 ? 'Perimedes' : NOMBRES[1] : NOMBRES[0]) : OTROS[this.nOtro++ % OTROS.length] }); this.l.push(o); return o; }
  // Completa el grupo con quien falte; llegan corriendo desde x,z
  refuerza(x, z, tope = this.tope) { const pide = ['hoplita', 'peltasta', 'arqueroG', 'arqueroG', 'hoplita', 'hoplita', 'peltasta'].slice(0, tope), hay = this.l.filter((g) => g.vivo).map((g) => g.tipo); let n = 0; for (const t of pide) { const i = hay.indexOf(t); if (i >= 0) { hay.splice(i, 1); continue; } const k = this.J.nav.cerca(x + ((n % 3) - 1) * 1.1, z + Math.floor(n / 3) * 1.2, null, 6), q = k >= 0 ? this.J.nav.xz(k) : [x, z]; const h = this.recluta(t, q[0], q[1]); if (this.J.M.n > 2 && k >= 0) { h.p.y = this.J.nav.h[k]; h.coloca(); } n++; } for (const g of this.l) if (g.vivo) g.vida = g.k.vida; return n; }
  coloca(x, z, g = Math.PI) { this.gir = g; { const k = this.J.M.n > 2 ? this.J.nav.cerca(x, z, null, 6) : -1; this.suelo = { x, y: k >= 0 ? this.J.nav.h[k] : this.J.col.suelo(x, z, 0, 0.1, 0.5), z }; } this.fila.clear(); this.reparte(); for (const h of this.l) { const a = this.sitio(h), k = this.J.nav.cerca(a.x, a.z, null, 6), q = k >= 0 ? this.J.nav.xz(k) : [a.x, a.z]; h.p.x = q[0]; h.p.z = q[1]; h.p.y = h.sueloEn(q[0], q[1], this.suelo.y); h.g = g; h.vx = h.vz = 0; h.ruta = null; h.coloca(); } }
  cae(g) { this.J.cuenta.perdidos = (this.J.cuenta.perdidos || 0) + 1; this.empuje = Math.max(0.12, this.empuje - 0.08); this.dice('baja', g); this.l = this.l.filter((q) => q !== g); this.fila.clear(); this.reparte(); }
  anima(v) { this.empuje = limita(this.empuje + v, 0.12, 1); if (v > 0) this.tInac = 0; }
  fuerza(g) { const e = this.empuje, b = mezcla(0.26, 0.72, e) * (this.J.dif.tropa ?? 1) * (this.bronce || 1); return g.bl && g.bl.k?.jefe ? b * 0.35 : b; }
  avisa(q) { const b = q.bl; if (b && b !== this.J.jug) this.lluvia = Math.max(this.lluvia, 2.2); else if (b && this.suelo && this.l.some((g) => Math.hypot(g.p.x - b.p.x, g.p.z - b.p.z) < 6)) this.lluvia = Math.max(this.lluvia, 1.8); if (this.lluvia > 2 && Math.random() < 0.10) this.dice('cubre'); }
  acosado(g) { return this.J.guardias.some((q) => q.vivo && !q.k.lejos && Math.abs(q.p.y - g.p.y) < 1.5 && Math.hypot(q.p.x - g.p.x, q.p.z - g.p.z) < 2.6); }
  cuantos(b, yo) { let n = 0; for (const g of this.l) if (g !== yo && g.bl === b) n++; return n; }
  esObjetivo(g) { const o = this.orden; return o.obj === g || !!o.grupo?.includes(g); }
  // A quién se tira un troyano: lo más cercano, sin amontonarse, y con ganas de Odiseo
  paraTroyano(q) {
    const { J } = this, ju = J.jug, r = q.op.radio, cuantos = (b) => { let n = 0; for (const g of J.guardias) if (g !== q && g.bl === b && g.vivo) n++; return n; }; let m = null, mc = 1e9;
    const mira = (b, x) => { if (!b.vivo || b.estado === 'guion') return; const d = Math.hypot(b.p.x - q.p.x, b.p.z - q.p.z), dy = Math.abs(b.p.y - q.p.y); if (r && d > 3.6 && Math.hypot(b.p.x - q.op.x, b.p.z - q.op.z) > r) return; let c = d + dy * (q.k.lejos ? 0.3 : 2.4) + cuantos(b) * (q.k.lejos ? 1 : 2.1) + x - (b === q.bl ? 2.2 : 0); if (q.k.lejos && !J.col.libre(q.p.x, q.ojos(), q.p.z, b.p.x, b.ojos(), b.p.z)) c += 16; if (c < mc) { mc = c; m = b; } };
    if (!J.bloqueo) mira(ju, q.k.jefe ? -9 : q.op.fijado ? -14 : -1.2); for (const g of this.l) if (g.tMal <= 0) mira(g, q.k.jefe ? 4 : 0); return m;
  }
  // d: lo que tarda Odiseo en decirlo; contestan cuando acaba
  ordena(o, d = 0) { this.orden = o; for (const g of this.l) { g.tDec = Math.random() * 0.18; g.quieto = false; g.ruta = null; } this.fila.clear(); this.reparte(); this.dice(o.tipo === 'sigue' ? 'vuelve' : o.empuja ? 'empuja' : o.tipo === 'blanco' ? (o.alto ? 'arqueros' : 'blanco') : 'lugar', null, Math.max(0.55, d + 0.12)); }
  reparte() { const m = [], a = []; for (const g of this.l) if (g.vivo && !g.cercado) (g.k.lejos ? a : m).push(g); m.forEach((g, i) => this.fila.set(g, FILA.m[i % FILA.m.length])); a.forEach((g, i) => this.fila.set(g, FILA.a[i % FILA.a.length])); this.nm = m.length; }
  // Dónde le toca estar ahora mismo
  sitio(g) {
    if (g.cercado) return g.cercado; // rodeado, lejos de los demás: pelea donde está
    const o = this.orden, f = this.fila.get(g) || [0, -2], q = g._a || (g._a = { x: 0, y: 0, z: 0, g: 0 }); let bx, bz, by, a;
    if (o.tipo === 'lugar') { bx = o.x; bz = o.z; by = o.y; a = o.g; if (o.muro) { const l = [...this.fila.keys()], n = l.filter((x) => !x.k.lejos), S = Math.sin(a), C = Math.cos(a), i = g.k.lejos ? l.filter((x) => x.k.lejos).indexOf(g) : n.indexOf(g), e = g.k.lejos ? (i % 2 ? -0.9 : 0.9) * (1 + (i >> 1)) : o.hueco ? (i % 2 ? -0.94 : 0.94) * (1 + (i >> 1)) : (i - (n.length - 1) / 2) * 0.86, z = g.k.lejos ? -2.3 : 0; q.x = bx + C * e + S * z; q.z = bz - S * e + C * z; q.y = by; q.g = a; return q; } if (o.empuja && !g.k.lejos) { const i = [...this.fila.keys()].indexOf(g); if (o.L?.puesto) { [q.x, q.z, q.g] = o.L.puesto(i); q.y = by; return q; } q.x = bx + (i - (this.nm - 1) / 2) * (o.L?.sep ?? 1.15); q.z = bz; q.y = by; q.g = a; return q; } if (!g.k.lejos) { bx += Math.sin(a) * 0.6; bz += Math.cos(a) * 0.6; } }
    else { const s = o.tipo === 'blanco' && o.alto && this.J.jug.p.y > 2 ? this.suelo : this.suelo; bx = s ? s.x : 0; bz = s ? s.z : 0; by = s ? s.y : 0; a = this.gir; }
    const S = Math.sin(a), C = Math.cos(a); q.x = bx + C * f[0] + S * f[1]; q.z = bz - S * f[0] + C * f[1]; q.y = by; q.g = a;
    // si el hueco cae dentro de una pared, se arrima al sitio
    const t = (g._t = (g._t || 0) - 1); if (t <= 0 || g._bx === undefined) { g._t = 14 + Math.floor(Math.random() * 8); const k = this.J.nav.cerca(q.x, q.z, by, 7), z = k >= 0 ? this.J.nav.xz(k) : [bx, bz]; g._bx = z[0] - bx; g._bz = z[1] - bz; } q.x = bx + g._bx; q.z = bz + g._bz; return q;
  }
  // Nadie se queda atrás: si anda perdido y no se le ve, aparece cerca
  rezaga(g, dt) { if (this.orden.tipo !== 'sigue' || !this.suelo || g.cercado) { g.lejos = 0; return; } const d = Math.hypot(g.p.x - this.suelo.x, g.p.z - this.suelo.z); g.lejos = d > 20 || (d > 9 && g.sinRuta) ? (g.lejos || 0) + dt : 0; if (g.lejos < 2.5 || g.montado) return; const v = this.J.hud.proyecta(g.p.x, g.p.y + 1, g.p.z); if (v.d && v.x > -40 && v.x < innerWidth + 40 && d < 45) return; const a = this.gir + Math.PI + (Math.random() - 0.5), k = this.J.nav.cerca(this.suelo.x + Math.sin(a) * 6, this.suelo.z + Math.cos(a) * 6, this.suelo.y, 6); if (k < 0) return; const q = this.J.nav.xz(k); g.p.x = q[0]; g.p.z = q[1]; g.p.y = g.sueloEn(q[0], q[1], this.suelo.y + 0.3); g.ruta = null; g.lejos = 0; }
  // q: qué se dice; g: quién (en 'mal') o quién no puede ser; v: con cuánto retraso
  dice(q, g, v = 0) {
    const { J } = this, L = GRITOS[q], V = J.voces, di = (h, s) => { const t = V.elige(h.voz, L), c = h.cabeza(), d = V.di(h.voz, t, { x: c.x, y: c.y, z: c.z, ref: 6, max: 48 }); J.hud.grito(h.nombre, t, Math.max(s, d)); h.ani.habla(d || 1.2, d ? V.boca(h.voz, t) : null); if (!d) J.son.toca('grunido', { x: c.x, y: c.y, z: c.z, vol: 0.6, tono: 1.2 }); };
    if (q === 'mal') { di(g, 2.2); return; } if (!L || (J.t < this.tDicho && !v)) return; this.tDicho = J.t + 7; const h = this.l.filter((x) => x.vivo && x !== g).sort((a, b) => (b.fijo ? 1 : 0) - (a.fijo ? 1 : 0) + (Math.random() - 0.5) * 1.6)[0]; if (h) J.luego(v, () => { if (h.vivo) di(h, 2); });
  }
  paso(dt) {
    const { J } = this, ju = J.jug; this.lluvia -= dt; this.tFiesta -= dt; let pel = false; for (const g of J.guardias) if (g.vivo && g.estado !== 'guion') { pel = true; break; } this.peligro = pel; this.tInac += dt; if (pel && this.tInac > 9) this.empuje = Math.max(0.2, this.empuje - 0.018 * dt); else if (!pel) this.empuje += (0.5 - this.empuje) * (1 - Math.exp(-0.05 * dt));
    if (ju.vivo) { const y = J.col.suelo(ju.p.x, ju.p.z, ju.p.y, 0.1, 0.5), k = J.nav.i(ju.p.x, ju.p.z); if (k >= 0 && J.nav.lib[k] && Math.abs(J.nav.h[k] - y) < 0.6 && Math.abs(ju.p.y - y) < 1) { const s = this.suelo || (this.suelo = {}); s.x = ju.p.x; s.y = ju.p.y; s.z = ju.p.z; } this.gir += difAng(this.gir, ju.g) * (1 - Math.exp(-1.1 * dt)); }
    const o = this.orden; if (o.muro) this.encara(dt); if (o.tipo === 'blanco') { if (o.grupo) o.grupo = o.grupo.filter((g) => g.vivo); if (!(o.obj && o.obj.vivo)) { if (o.grupo?.length) o.obj = o.grupo[0]; else J.ordenes?.cumplida(); } }
    for (let i = this.l.length - 1; i >= 0; i--) this.l[i].paso(dt);
  }
}
