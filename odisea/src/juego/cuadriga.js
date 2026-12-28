// La cuadriga de Eufemo: cuatro caballos cubiertos de bronce. Lanzada no hay lanza ni flecha que le entre. Solo la frena el muro de escudos
// con Odiseo en el centro: choca, empuja, y cuando no puede más se vuelve y pasa de largo enseñando el costado. Ahí entra la lanza.
// Tres lanzadas: los dos caballos de fuera y uno del yugo. Entonces vuelca, y Eufemo sigue a pie.
import { CarroGuerra, CAMPO, fuera } from './carros.js';
import { limita, difAng } from '../nucleo/mates.js';

const ANCHA = [[0, 1.8], [0.9, 1.7], [-0.9, 1.7], [1.95, 1.4], [-1.95, 1.4], [1.95, 0.2], [-1.95, 0.2], [0.9, -0.9], [-0.9, -0.9]], BULTO = [[0.70, 1.40, 0.48], [0, 1.36, 0.50], [-0.76, 1.40, 0.48], [1.42, 2.05, 0.34]];
const hyp = Math.hypot, AGUANTE = [1.7, 1.9, 2.7], PASA = [2.7, 2.5, 2.4];
export class Cuadriga extends CarroGuerra {
  constructor(J, op) {
    super(J, { ...op, jefe: true, grande: true, capas: ['negro', 'negro'], tela: '#7a1c14' }); this.cuadriga = true; this.heridas = 0; this.huella = ANCHA; this.semi = 2.1; this.abierta = false; this.tReb = 0; this.nFalla = 0; this.pres = 0; this._bl = { p: { x: 0, z: 0 }, v: { x: 0, z: 0 }, vivo: true, muro: true };
    for (const g of [this.auriga, this.lan]) { const r = g.recibe, yo = this; g.recibe = function (d, x, z, o) { if (this.montado !== yo || yo.fin) return r.call(this, d, x, z, o); yo.rebota(this.p.x, this.p.y + 1.3, this.p.z); return 'bloqueo'; }; }
    for (let i = 0; i < (op.heridas || 0); i++) this.quitaFuera(2 + i); this.heridas = op.heridas || 0;
  }
  quitaFuera(i) { const k = this.carro.corceles[i]; k.suelto = k.fijo = true; k.raiz.visible = false; k.raiz.position.y = -30; this.ajusta(); }
  ajusta() { const l = this.carro.corceles, a = [2, 3].filter((i) => !l[i].suelto); this.semi = a.length > 1 ? 2.1 : a.length ? 1.7 : 1.15; if (!a.length) this.huella = null; }
  get queda() { const l = this.carro.corceles; return [!l[2].suelto, this.vidaC[0] > 0, this.vidaC[1] > 0, !l[3].suelto, this.va(this.auriga), this.va(this.lan)]; }
  get tiro() { return 1; }
  get trabada() { return this.estado === 'traba' || this.estado === 'recula' || this.estado === 'pasa'; }
  // Los caballos caídos no cierran el paso; cuando nadie los mira, se los llevan
  estorba() { const { J } = this, c = J.cam.position; for (let i = this.restos.length - 1; i >= 0; i--) { const k = this.restos[i].k, q = k.raiz.position, s = J.hud.proyecta(q.x, q.y + 0.4, q.z); if (this.tT < 1.5 || this.estado === 'tropieza' || (Math.hypot(c.x - q.x, c.z - q.z) < 45 && s.d && s.x > -160 && s.x < innerWidth + 160)) continue; k.raiz.visible = false; this.restos.splice(i, 1); } }
  bultosC() { if (this.caido >= 0) return []; const l = this._b4 ||= Array.from({ length: 16 }, () => ({ i: 0, x: 0, y: 0, z: 0, r: 0 })), s = Math.sin(this.carro.g), c = Math.cos(this.carro.g), sal = []; this.carro.corceles.forEach((k, i) => { if (k.suelto) return; const r = k.raiz.position; BULTO.forEach(([z, y, q], n) => { const b = l[i * 4 + n]; b.i = i; b.x = r.x + s * z; b.y = r.y + y; b.z = r.z + c * z; b.r = q; sal.push(b); }); }); return sal; }

  // ------------------------------------------------------------ el muro
  muro() { const T = this.J.tropa; return T.orden.muro ? T.l.filter((g) => T.enMuro(g)) : []; }
  // 0: no hay muro; 1: hay muro, falta Odiseo en su sitio; 2: en su sitio, sin cubrirse; 3: aguantando
  puesto() { const { J } = this, ju = J.jug, o = J.tropa.orden; if (!o.muro || !ju.vivo) return 0; const d = hyp(ju.p.x - o.x, ju.p.z - o.z), p = this.p; if (d > 1.6) return 1; return ju.bloquea && Math.abs(difAng(ju.g, Math.atan2(p.x - ju.p.x, p.z - ju.p.z))) < 1.25 ? 3 : 2; }
  blanco() { const o = this.J.tropa.orden; if (this.muro().length > 1) { this._bl.p.x = o.x; this._bl.p.z = o.z; return this._bl; } return super.blanco(); }
  anuncia(b) { const { J } = this; J.son.toca('cuerno', { x: this.p.x, y: 1.5, z: this.p.z, vol: 0.7, tono: 0.62, ref: 16, max: 140 }); J.hud.aviso(b.muro ? '¡Ya viene! ¡Aguantad!' : b === J.jug ? '¡Va a por ti! Apártate' : '¡Quitaos de en medio!', 2); }
  // Entre carga y carga da la vuelta ancha por donde cabe, y arranca siempre desde un sitio con la carrera limpia
  paso_libre(x, z, g, L) { const s = Math.sin(g), c = Math.cos(g), N = this.J.nav, q = this.semi - 0.45; if (fuera(x + s * L, z + c * L) && !fuera(x, z)) return false; for (const o of [0, q, -q]) if (!N.recta(x + c * o, z - s * o, x + c * o + s * L, z - s * o + c * L)) return false; return true; }
  ancho(x, z) { for (let g = 0; g < 6.2; g += 0.785) if (!this.paso_libre(x, z, g, 3.2)) return false; return true; }
  e_lejos(dt) { if (this.espera?.()) this.tCarga = Math.max(this.tCarga, 1.2); this.tNo = 2; super.e_lejos(dt); if (this.estado === 'lejos') this.tNo = 2; }
  busca(dt) {
    const p = this.p, q = this.plan; if (q && (q.t += dt) < 9) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (!q.ya && d < 4.5) { if (this.tCarga < 0.6) q.ya = true; else this.plan = null; } if (this.plan) { const b = q.b.p; this.meta = q.ya ? { x: b.x, z: b.z } : q; if (q.ya && hyp(b.x - p.x, b.z - p.z) < 12.5) this.plan = null; return; } }
    const b = this.blanco() || this.J.jug, l = []; for (let i = 0; i < 60 && l.length < 6; i++) { const x = CAMPO.x0 + 3.5 + Math.random() * (CAMPO.x1 - CAMPO.x0 - 7), z = CAMPO.z0 + 3.5 + Math.random() * (CAMPO.z1 - CAMPO.z0 - 8), d = hyp(b.p.x - x, b.p.z - z), e = hyp(x - p.x, z - p.z); if (d < 16 || d > 30 || e < 6 || !this.ancho(x, z) || !this.paso_libre(x, z, Math.atan2(b.p.x - x, b.p.z - z), d)) continue; l.push({ x, z, b, t: 0, ya: false, c: e * 0.5 + Math.abs(difAng(this.carro.g, Math.atan2(x - p.x, z - p.z))) * 4 + Math.random() * 4 }); }
    l.sort((a, c) => a.c - c.c); this.plan = l[0] || null; this.meta = this.plan || this.elige();
  }
  topa() {
    const { J } = this, C = this.carro, p = this.p, v = Math.abs(C.v), o = J.tropa.orden; if (this.estado !== 'carga' || v < 3 || this.caido >= 0) return false; const l = this.muro(); if (l.length < 2) return false;
    const s = Math.sin(C.g), c = Math.cos(C.g), dx = o.x - p.x, dz = o.z - p.z, lz = dx * s + dz * c, lx = dx * c - dz * s; if (lz > 2.75 || lz < -0.5 || Math.abs(lx) > 2.4) return false; const q = this.puesto();
    if (q === 3) { this.choca(l); return true; } if (lz < 2.5 && !this.rompio) { this.rompio = true; this.nFalla++; J.hud.aviso(q === 1 ? 'El muro se abre: falta Odiseo en el centro' : 'Te pilló sin cubrir. Mantén el escudo en alto', 2.8); this.revienta(l); } return false;
  }
  choca(l) {
    const { J } = this, C = this.carro, p = this.p, ju = J.jug, s = Math.sin(C.g), c = Math.cos(C.g); C.v = 0.5; this.lz0 = [p.x, p.z]; this.pone('traba'); this.pres = 0; this.tSin = 0; this.tGol = 0.5; ju.tInv = 1; ju.tiembla(0.20); ju.empujon = -0.14; J.frena(0.20);
    for (const [n, vo, to] of [['escudo', 1, 0.55], ['choque', 1, 0.7], ['crujido', 1, 0.8], ['relincho', 1, 0.9], ['brutal', 0.9, 0.8]]) J.son.toca(n, { x: p.x + s * 2, y: 1.2, z: p.z + c * 2, vol: vo, tono: to, ref: 14, max: 120 }); for (let i = -2; i < 3; i++) { const x = p.x + s * 2.4 + c * i * 0.8, z = p.z + c * 2.4 - s * i * 0.8; J.fx.chispas(x, p.y + 1.2, z, s * 0.3, 0.8, c * 0.3, 10); J.fx.polvo(x, p.y, z, 7, 1.8); }
    for (const g of l) { this.golpes.set(g, J.t); g.vx += s * 1.6; g.vz += c * 1.6; } this.golpes.set(ju, J.t); J.cuenta.muros = (J.cuenta.muros || 0) + 1; J.gloria(40, 'El muro aguanta'); this.alChocar?.();
  }
  revienta(l) { const { J } = this, C = this.carro, s = Math.sin(C.g), c = Math.cos(C.g); J.son.toca('escudo', { x: this.p.x, y: 1, z: this.p.z, vol: 1, tono: 0.8, ref: 12, max: 90 }); for (const g of l) { const dx = g.p.x - this.p.x, dz = g.p.z - this.p.z, la = dx * c - dz * s >= 0 ? 1 : -1; if (Math.abs(dx * c - dz * s) > this.semi + 0.5) continue; this.golpes.set(g, J.t); g.vx += (s * 0.6 + c * la) * 5; g.vz += (c * 0.6 - s * la) * 5; if (g.fijo) { g.tMal = 3.2; g.ani.haz('aturdido', 0.8); } else { g.vida = Math.max(14, g.vida - 26); g.ani.haz('aturdido', 1); } } J.tropa.anima(-0.08); }
  // Pecho contra escudo: los de fuera se encabritan, los del yugo empujan
  e_traba(dt) {
    const { J } = this, C = this.carro, ju = J.jug, D = AGUANTE[Math.min(2, this.heridas)], t = this.tT, s = Math.sin(C.g), c = Math.cos(C.g); C.paso(dt, 0.5 * Math.sin(t * 7), C.g, { giro: 0.2, acel: 9, freno: 26 }); C.corceles.forEach((k, i) => { k.susto = 1; k.alzaQ = t < D - 0.3 ? (i > 1 ? 0.62 : 0.22 + 0.2 * Math.sin(t * 5 + i * 2)) : 0; });
    ju.res = Math.max(ju.res, 22); ju.tInv = Math.max(ju.tInv, 0.2); this.pres = limita(t / D); if ((this.tGol -= dt) <= 0) { this.tGol = 0.55; ju.tiembla(0.07); ju.empujon = -0.05; const x = this.p.x + s * 2.4, z = this.p.z + c * 2.4; J.son.toca('escudo', { x, y: 1.2, z, vol: 0.8, tono: 0.7 + Math.random() * 0.2, ref: 10, max: 80 }); J.son.toca('grunido', { vol: 0.4, tono: 0.85 }); J.son.toca('crujido', { x, y: 1, z, vol: 0.6, tono: 0.8 }); J.fx.chispas(x + c * (Math.random() - 0.5) * 3, this.p.y + 1.2, z - s * (Math.random() - 0.5) * 3, 0, 0.6, 0, 6); J.fx.polvo(x, this.p.y, z, 5, 1.2); for (const g of this.muro()) { g.vx += s * 0.7; g.vz += c * 0.7; } }
    this.tSin = this.puesto() === 3 ? 0 : this.tSin + dt; if (this.tSin > 0.5) { this.nFalla++; this.rompio = true; for (const k of C.corceles) k.alzaQ = 0; J.hud.aviso('Bajaste el escudo y el muro se abrió', 2.6); this.revienta(this.muro()); C.v = 5; this.pone('carga'); this.fijo = 0.9; return; }
    if (t < D) return; const o = J.tropa.orden, l = C.corceles; this.g0 = C.g; // se vuelve hacia donde enseñe un caballo de los de fuera; si da igual, hacia donde haya más sitio
    const libre = (e) => { const g = C.g - e * 1.6; let n = 0; for (let q = 2; q < 14; q += 1.5) { if (fuera(o.x - s * 3 + Math.sin(g) * q, o.z - c * 3 + Math.cos(g) * q)) break; n++; } return n; }; const a = !l[2].suelto, b = !l[3].suelto; this.lado4 = a && !b ? 1 : b && !a ? -1 : libre(1) >= libre(-1) ? 1 : -1; this.abierta = true; this.pone('recula'); J.hud.aviso('¡Ahora! ¡La lanza!', 1.8); J.son.toca('relincho', { x: this.p.x, y: 1.6, z: this.p.z, vol: 1, tono: 1.15, ref: 12, max: 90 }); this.alAbrir?.();
  }
  e_recula(dt) { const C = this.carro; C.paso(dt, -3.0, this.g0, { giro: 0.3, acel: 13 }); for (const k of C.corceles) k.alzaQ = 0; if (this.tT > 0.62) this.pone('pasa'); }
  // Pasa de largo, despacio, a dos pasos de los escudos
  e_pasa(dt) { const C = this.carro, t = this.tT; C.paso(dt, t < 0.5 ? 2.6 : 3.3, this.g0 - this.lado4 * 1.62, { giro: 2.5, acel: 9 }); if (t < PASA[Math.min(2, this.heridas)]) return; this.abierta = false; this.nFalla++; this.J.hud.aviso('Se escapa. Vuelve a cerrar el muro', 2.2); this.sale(); }
  sale() { for (const k of this.carro.corceles) { k.alzaQ = 0; k.susto = 0; } this.abierta = false; this.rompio = false; this.meta = null; this.tCarga = 3.5 + Math.random() * 1.5; this.pone('lejos'); }
  pone(e) { super.pone(e); if (e === 'lejos') this.rompio = false; }
  // El caballo que enseña el costado
  get flanco() { if (!this.abierta) return null; const l = this.carro.corceles, i = this.lado4 > 0 ? (l[2].suelto ? 0 : 2) : l[3].suelto ? 1 : 3, k = l[i]; return { i, k, x: k.raiz.position.x, y: k.raiz.position.y + 1.45, z: k.raiz.position.z }; }

  // ------------------------------------------------------------ las heridas
  rebota(x, y, z) { const { J } = this; J.son.toca('escudo', { x, y, z, vol: 0.9, tono: 1.25, ref: 10, max: 80 }); J.son.toca('choque', { x, y, z, vol: 0.6, tono: 1.2, ref: 10, max: 80 }); J.fx.chispas(x, y, z, 0, 0.8, 0, 16); if (J.t < this.tReb) return; this.tReb = J.t + 2.5; J.hud.aviso(this.abierta ? 'Ahí es todo bronce. ¡Al caballo de este lado!' : 'Resbala en el bronce. Solo lo frena el muro de escudos', 2.4); }
  hiereCaballo(i, d, x, z) {
    const { J } = this, C = this.carro, k = C.corceles[i]; if (this.quitado || this.caido >= 0 || this.estado === 'vuelca' || !k || k.suelto) return; const r = k.raiz.position; if (!this.abierta) { this.rebota(r.x, r.y + 1.4, r.z); return; } if (J.jug.arma !== 'lanza' && d < 100) { J.son.toca('escudo', { x: r.x, y: 1.4, z: r.z, vol: 0.8, tono: 1.3 }); J.hud.aviso('Con eso no entra. ¡La lanza!', 1.6); return; }
    const f = this.flanco.i, q = C.corceles[f], p = q.raiz.position, a = Math.atan2(x - p.x, z - p.z); this.abierta = false; this.heridas++; J.frena(0.22); J.jug.tiembla(0.10); J.son.toca('carne', { x: p.x, y: p.y + 1.3, z: p.z, vol: 1, tono: 0.8 }); J.son.toca('pellejo', { x: p.x, y: p.y + 1.3, z: p.z, vol: 1, ref: 10, max: 80 }); J.son.toca('relincho', { x: p.x, y: p.y + 1.7, z: p.z, vol: 1, tono: 1.05, ref: 14, max: 110 }); J.fx.sangre(p.x + Math.sin(a) * 0.5, p.y + 1.3, p.z + Math.cos(a) * 0.5, Math.sin(a) * 0.6, 0.4, Math.cos(a) * 0.6, 14); J.tropa.anima(0.15); for (const h of C.corceles) h.alzaQ = 0; J.gloria(60, 'Lanzada en el costado');
    if (f < 2) { this.fin = true; J.hud.aviso('¡Vuelca la cuadriga!', 2.4); this.tumba(f); return; }
    C.suelta(f); this.restos.push({ k: q, caja: null }); this.lado = q.tumbado; C.v *= 0.6; this.gObj = C.g + q.tumbado * 0.4; this.ajusta(); this.pone('tropieza'); J.fx.polvo(p.x, p.y, p.z, 24, 2.2); J.son.toca('bulto', { x: p.x, y: 0.5, z: p.z, vol: 1, tono: 0.7, ref: 12, max: 90 }); J.hud.aviso(this.heridas === 1 ? 'Cae un caballo. ¡Otra vez al muro!' : 'Solo le quedan los del yugo. ¡Una más!', 2.6); this.alHerir?.(this.heridas);
  }
}

