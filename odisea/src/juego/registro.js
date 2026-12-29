// Registrar una casa por dentro: la puerta a patadas, los que esperan detrás, el botín y lo que pase después.
import * as THREE from '../../vendor/three.min.js';
import { Patada } from './patada.js';
import { hebras } from './faenas.js';
import { enCasa } from '../mundo/casas.js';
import { uMundo } from '../graficos/materiales.js';
import { geometria, materialPersonaje } from '../personajes/modelo.js';
import { geoArma } from '../personajes/armas.js';
import { limita, mezcla, suave, difAng } from '../nucleo/mates.js';

const PI = Math.PI, _v = new THREE.Vector3(), CAIDA = -1.545, PLAZO = 44;
const CASA = {
  armas: { titulo: 'La armería', puerta: 'Echar abajo la puerta', hecho: 'las armas de Ísmaro' },
  mercader: { titulo: 'El mercader', puerta: 'Echar abajo la puerta', hecho: 'el tesoro del mercader' },
};
CASA.antenor = { titulo: 'La casa de Anténor', puerta: 'Echar abajo la puerta', hecho: 'la casa de Anténor' };
const arranca = (l, x) => { const i = l.indexOf(x); if (i >= 0) l.splice(i, 1); };

export class Registro {
  constructor(S, c) { this.S = S; this.J = S.J; this.c = c; this.k = CASA[c.n]; this.P = c.puerta; this.f = []; this.luz = []; this.P.tablas.forEach((t) => { t.userData.x0 = t.position.x; }); this.J.patada ||= new Patada(this.J); this.repone(null); }
  // e: [puerta, ...botín] tal como se guardó; null, la casa intacta
  repone(e) {
    const { J, c, P } = this, ab = !!e?.[0]; this.n = ab ? 3 : 0; this.ab = ab; this.a = ab ? CAIDA : 0; this.va = 0; this.suelto = []; this.gente = []; this.tras = null; this.cruje = false; this.t = 0; this.dentro = false; this.aviso_ = false; this.tF = null; this.hundida = false; this.apaga();
    P.tablas.forEach((t, i) => { P.g.add(t); t.position.set(t.userData.x0, 0, 0); t.rotation.set(0, 0, 0); t.visible = !ab || i !== 2; }); P.g.rotation.x = this.a; P.col.activa = !ab; J.horno.enciende(c.luzP, ab); c.botin.forEach((l, i) => { const v = e ? e[i + 1] : 0; l.on = !v; l.perdido = v === 2; this.enSitio(l); l.g.visible = l.cofre || l.on; if (l.col.cx !== undefined) l.col.activa = l.cofre || l.on; if (l.cofre) { l.tapa.rotation.x = v ? -1.8 : 0; l.oro.visible = !v; l.oro.scale.y = 1; } }); if (c.caida) { c.caida.visible = false; c.caida.position.y = c.caida.userData.y0; this.yV = 0; } if (ab) this.viste(); this.repasa();
  }
  enSitio(l) { l.g.position.set(l.x, l.y, l.z); }
  repasa() { const { c } = this; this.J.nav?.repasa(c.X0 - 1, c.X1 + 1, c.Z0 - 1, c.Z1 + 1); }
  // abierta cuenta como hecha solo si ya no queda nadie dentro: al volver, los de dentro siguen esperando
  estado() { return [this.ab && !this.gente.some((g) => g.vivo) ? 1 : 0, ...this.c.botin.map((l) => (l.on ? 0 : l.perdido ? 2 : 1))]; }
  get quedan() { return this.c.botin.filter((l) => l.on).length; }
  get hecha() { return this.ab && !this.quedan; }
  lejos(p) { const { c } = this; return Math.hypot(Math.max(0, c.X0 - p.x, p.x - c.X1), Math.max(0, c.Z0 - p.z, p.z - c.Z1)); }

  // ------------------------------------------------------------ las armas que hay a la vista son armas de verdad
  viste() {
    const { J, c } = this; if (c.vestida || c.n !== 'armas') return; c.vestida = true; const l = J.horno.en(c.cx - 1, c.y + 1.4, c.cz, {}), R = c.ajuar, mats = [8, 9, 1].map((e) => { const m = materialPersonaje({ paleta: { 2: '#7a2f1d', 3: '#3a4a5c', 4: '#5a3d26', 5: '#8d6430' }, detalle: false, manchas: -1 }), u = m.userData.u; u.uEsc.value = e; for (const [i, q, f] of [[0, l.a, l.fa], [1, l.b, l.fb]]) if (q) { u.uLuzP.value[i].set(q.x, q.y, q.z); u.uLuzC.value[i].set(q.r * f, q.g * f, q.b * f); } return m; });
    const pon = (geo, x, y, z, rot, padre = R, m = 0, e = 1) => { const o = new THREE.Mesh(geo, mats[m]); o.position.set(x, y, z); o.rotation.set(...rot, 'YXZ'); o.scale.setScalar(e); o.receiveShadow = true; o.castShadow = false; padre.add(o); return o; }, A = c.astillero, Q = c.perchas, pieza = (n) => geometria([n])[J.cal.rango < 1 ? 2 : 1];
    for (let i = 0; i < 9; i++) pon(geoArma('lanza'), A.x - 1.80 + i * 0.40, A.y + 1.26, A.z - 0.02 + 0.01 * (i % 2), [-PI / 2 - 0.05, i * 0.7, 0]); for (let i = 0; i < 4; i++) pon(geoArma(i % 2 ? 'pelta' : 'escudo'), Q.x + 0.07, Q.y + 0.10 + 0.05 * (i % 2), Q.z - 1.15 + i * 0.77, [0, PI / 2, 0], R, i % 3);
    for (let i = 0; i < 3; i++) pon(geoArma('espada'), c.mesa.x + 0.42 + i * 0.19, c.mesa.y + 0.025, c.mesa.z - 0.10 + 0.05 * i, [0.02, 0.5 + 0.16 * i, PI / 2]);
    for (const b of c.botin) if (b.coraza) { pon(pieza('coraza_placas'), 0, 0.02, 0.0, [0, 0, 0], b.g); pon(pieza('casco_capitan'), 0, -0.06, 0, [0, 0, 0], b.g, 1); } else if (b.yelmos) for (const [i, x] of [[0, -0.20], [1, 0.04], [2, 0.25]]) pon(pieza(i === 1 ? 'casco_colmillos' : 'casco_troyano'), x, -1.44, (i - 1) * 0.03, [0, 0.4 * (i - 1), 0], b.g, i);
  }

  // ------------------------------------------------------------ la puerta
  patea() { const { J, P } = this; J.patada.da(P, () => this.golpe()); }
  golpe() {
    const { J, P, S } = this, y = P.y + 1.02; this.n++; const n = this.n, Q = { x: P.x, y, z: P.z }; J.son.toca('cuerpo', { ...Q, vol: 1, tono: 0.62, ref: 10, max: 90 }); J.son.toca('escudo', { ...Q, vol: 0.7, tono: 0.45 }); J.son.toca('crujido', { ...Q, vol: 0.9, tono: 0.7 + 0.15 * n, en: 0.03 }); J.fx.polvo(P.x, P.y + 1.9, P.z, 9, 0.9); J.fx.polvo(P.x, P.y + 0.1, P.z, 7, 0.8); hebras(J, Q, 14 + 6 * n, 2.2); this.va = -[0, 2.1, 2.9, 4.6][n]; J.ruido?.(P.x, P.y, P.z, 16, 'golpe');
    if (n === 1) { P.tablas[1].rotation.z = 0.030; P.tablas[1].position.z = -0.03; this.puebla(); } if (n === 2) { this.suelta(2, 1.4); P.tablas[3].rotation.z = -0.028; } if (n >= 3) this.abre(); S.texto();
  }
  // Con el hacha sobran las patadas: cada golpe hace lo que una, y el cargado vale por dos
  hachazo(d) {
    const { J, P } = this, ju = J.jug, dx = P.x - ju.p.x, dz = P.z - ju.p.z; if (this.ab || J.patada.activa || Math.hypot(dx, dz) > 2.4 || Math.abs(ju.p.y - P.y) > 1.3 || -(dx * P.nx + dz * P.nz) < 0.1 || Math.abs(difAng(ju.g, Math.atan2(dx, dz))) > 0.95) return false;
    const Q = { x: P.x + P.nx * 0.08, y: P.y + 1.25, z: P.z + P.nz * 0.08 }; J.son.toca('hachazo', { ...Q, vol: 1.1, tono: 0.72 }); hebras(J, Q, 16, 2.6); for (let i = 0; i < (d.pesado ? 2 : 1) && !this.ab; i++) this.golpe(); J.cuenta.puertasH = (J.cuenta.puertasH || 0) + (this.ab ? 1 : 0); return true;
  }
  suelta(i, f) { const { J, P } = this, t = P.tablas[i]; J.M.raiz.attach(t); this.suelto.push({ t, vx: -P.nx * f + (Math.random() - 0.5) * 0.5, vy: 1.2, vz: -P.nz * f + (Math.random() - 0.5) * 0.5, w: -1.6 - Math.random(), q: 0 }); t.rotation.order = 'YXZ'; }
  abre() {
    const { J, P, c, S } = this; this.ab = true; P.col.activa = false; J.horno.enciende(c.luzP, true); this.repasa(); this.viste(); J.son.toca('derrumbe', { x: P.x, y: P.y, z: P.z, vol: 0.45, tono: 1.5 }); J.jug.tiembla(0.10); J.gloria(20, 'Puerta abajo'); J.hud.rotulo(this.k.titulo, '', 2.4);
    /* al que estaba detrás le cae encima: queda vendido */ const g = this.tras; if (g?.vivo) { g.recibe(34, P.x, P.z, { de: J.jug }); if (g.vivo) { g.ani.haz('aturdido'); g.roto = 2.6; g.vendido = 2.6; } } this.tras = null; if (c.n === 'mercader') J.hud.subtitulo('Mercader', '¡Antes arde que sea de un griego!', 2.4); S.casaAbierta?.(this);
  }
  // Los de dentro: uno pegado a la puerta y los demás al fondo
  puebla() {
    const { S, P, c } = this, m = S.baja(0, 1), D = (d, l) => ({ x: P.x - P.nx * d - P.nz * l, z: P.z - P.nz * d + P.nx * l, g: Math.atan2(P.nx, P.nz), clave: 'd' });
    const l = S.nace(c.n === 'armas' ? [{ tipo: 'ciconE', ...D(1.7, 0) }, { tipo: 'ciconL', ...D(4.4, 1.0) }, ...(m ? [{ tipo: 'ciconE', ...D(4.6, -1.5) }] : [])] : [{ tipo: 'ciconL', ...D(1.7, 0) }, { tipo: 'ciconT', ...D(4.3, 1.8), nombre: 'Mercader' }, ...(m ? [{ tipo: 'ciconE', ...D(4.6, -0.4) }] : [])]); this.tras = l[0]; this.gente = l;
  }

  // ------------------------------------------------------------ el botín
  usables(U) {
    const { J, S, P, c } = this; if (!this.ab) { U.push({ x: P.x, y: P.y + 1, z: P.z, r: 2.2, texto: this.k.puerta, ok: () => !this.ab && !J.patada.activa && (J.jug.p.x - P.x) * P.nx + (J.jug.p.z - P.z) * P.nz > 0.1, haz: () => this.patea() }); return; }
    for (const l of c.botin) if (l.on) U.push({ x: l.x, y: c.y + 1, z: l.z, r: 1.95, texto: (l.cofre ? 'Vaciar el cofre' : 'Cargar ' + l.nom), mant: l.cofre ? 2.3 : 1.15, cola: 0.45, guarda: !!l.cofre, faena: l.cofre ? this.cofre(l) : this.carga(l), mientras: (p) => (l.cofre ? this.vacia(l, p) : S.alza(l, p, 0)), suelta: () => { if (l.on && !l.cofre) { this.enSitio(l); J.son.toca('cuerpo', { vol: 0.3, tono: 1.3 }); } }, ok: () => l.on, haz: () => this.coge(l) });
  }
  carga(l) { const f = this.S.carga(l), b = f.baja, k = l.y > this.c.y + 0.4 ? 0.18 : l.coraza ? 0.12 : 1; f.baja = (p, fin) => k * b(p, fin); return f; }
  // La tapa sube con las dos manos en el borde; después, a puñados
  cofre(l) {
    const { jug: ju } = this.J, en = (x, y, z, o) => { const v = o.localToWorld(_v.set(x, y, z)); return [v.x, v.y, v.z]; };
    return { tipo: 'agarra', pie: true, gesto: 'abarca', max: 0.56, baja: (p, fin) => 0.42 * suave(0, 0.12, p) * (1 - fin), sitio: () => ({ x: l.x + l.fx * 0.74, z: l.z + l.fz * 0.74 }), mira: () => ({ x: l.x, y: l.y + 0.46, z: l.z }), manos: (p, t) => { const a = suave(0.44, 0.56, p), q = Math.sin(t * 7), T = [en(-0.20, 0.05, 0.57, l.tapa), en(0.20, 0.05, 0.57, l.tapa)], O = [en(-0.17, 0.52 + 0.07 * q, 0.05, l.g), en(0.17, 0.52 - 0.07 * q, 0.05, l.g)], r = [0, 1].map((s) => T[s].map((v, i) => mezcla(v, O[s][i], a))); return r; }, eje: () => { const s = Math.sin(ju.g), k = Math.cos(ju.g); return [[-k * 0.9 + s * 0.2, 0.35, s * 0.9 + k * 0.2], [k * 0.9 + s * 0.2, 0.35, -s * 0.9 + k * 0.2]]; } };
  }
  vacia(l, p) { const { J } = this, a = suave(0.06, 0.44, p); l.tapa.rotation.x = -1.8 * a; if (a > 0 && !l.oye) { l.oye = true; J.son.toca('crujido', { vol: 0.5, tono: 1.3 }); } l.oro.scale.y = 1 - 0.75 * suave(0.55, 1, p); const n = Math.floor(suave(0.52, 1, p) * 6); if (n !== l.nO) { l.nO = n; if (n) J.son.toca('choque', { vol: 0.16, tono: 2.1 + 0.2 * (n % 3) }); } }
  coge(l) {
    const { J, S, c } = this, ju = J.jug, T = J.tropa; l.on = false; l.oye = false; l.nO = 0; if (l.cofre) l.oro.visible = false; else if (l.col.cx !== undefined) l.col.activa = false; J.son.toca('cuerda', { vol: 0.7 }); J.son.toca('choque', { vol: 0.25, tono: l.cofre || l.nom === 'las joyas' ? 1.9 : 0.8 });
    const D = { 'las flechas': () => { ju.flechas += 12; J.hud.masFlechas(12); return 'Doce flechas más en la aljaba'; }, 'los yelmos': () => { T.anima(0.18); return 'Yelmos para todos: suben los ánimos'; }, 'la coraza': () => { for (const g of T.l) g.vida = g.k.vida * 1.35; return 'Bronce bueno: tus hombres aguantan más'; }, 'el oro': () => { J.gloria(50, 'El oro'); return 'El oro, a la nave'; }, 'las joyas': () => { J.gloria(40, 'Las joyas'); return 'Las copas y las joyas, a la nave'; }, 'los víveres': () => { ju.vida = 100; ju.vino = 4; return 'Pan, queso y jamón para el viaje. Y elixir'; } }[l.nom]?.(); if (D) J.hud.aviso(D, 2.6);
    this.repasa(); if (this.hecha) { J.gloria(30, this.k.hecho); if (c.n === 'mercader') J.hud.subtitulo('Euríloco', '¡Fuera! ¡El techo no aguanta!', 2.2); } else if (c.n === 'armas' && !this.aviso_) { this.aviso_ = true; this.vuelven(); } S.hito10(this.hecha ? this.k.hecho : l.nom, {}); S.interactua(); S.texto();
  }
  // Los dueños de las armas vuelven a por ellas: hay que aguantar la puerta
  vuelven() { const { J, S, P } = this, m = S.baja(0, 1); J.luego(1.6, () => { if (S.fase !== 10) return; S.nace([{ tipo: 'ciconE', x: P.x + P.nx * 7, z: P.z - 12, clave: 'r' }, { tipo: 'ciconL', x: P.x + P.nx * 5, z: P.z - 13, clave: 'r' }, ...(m ? [{ tipo: 'ciconO', x: P.x + P.nx * 6, z: P.z - 14.5, clave: 'r' }] : [])]); S.cuerno(P.x + 6, P.z - 12); J.hud.aviso('¡Vuelven por sus armas! Aguanta la puerta', 2.8); S.texto(); }); }

  // ------------------------------------------------------------ el fuego
  prende(q, nave = false) { const { J } = this, f = { x: q.x, y: q.y, z: q.z, tam: q.tam, tipo: 'nave', luz: { on: true }, enc: 0 }; f.aparte = nave; this.f.push(f); J.M.fuego.lista.push(f); J.M.fuego.refresca(); J.son.toca('encender', { x: q.x, y: q.y, z: q.z, vol: 0.9, ref: 8, max: 60 }); if (!nave && this.luz.length < 3) { const l = { x: q.x, y: q.y + 0.8, z: q.z, f: 1.7, on: true, dia: true }; this.luz.push(l); J.lucesDin.push(l); } }
  apaga() { const { J } = this; if (!this.f.length && !this.luz.length) return; for (const f of this.f) arranca(J.M.fuego.lista, f); for (const l of this.luz) arranca(J.lucesDin, l); this.f = []; this.luz = []; J.M.fuego.refresca(); }
  arde(dt) {
    const { J, c } = this; if (this.tF === null) { if (!this.dentro) return; this.tF = -1.4; this.i = this.j = 0; } this.tF += dt * (this.quedan || this.hundida ? 1 : 1.6); const t = this.tF, T = PLAZO / Math.sqrt(J.dif.ritmo || 1); this.queda = limita(1 - t / T);
    while (this.i < c.fuegos.length && t > c.fuegos[this.i].s * T / 44) { this.prende(c.fuegos[this.i++]); if (this.i === 1) { J.hud.aviso('¡Fuego! Coge lo que puedas', 2.8); J.hud.subtitulo('Polites', '¡Ha volcado el aceite! ¡Fuego!', 2); } } while (this.j < c.tejado.length && t > c.tejado[this.j].s * T / 44) this.prende(c.tejado[this.j++], true);
    if (this.dentro && Math.random() < dt * 5) { const x = mezcla(c.x0, c.x1, Math.random()), z = mezcla(c.z0, c.z1, Math.random()); J.fx.chispas(x, c.y + c.h - 0.5, z, 0, -1, 0, 2); } if (t > T * 0.7 && !this.cruje) { this.cruje = true; J.son.toca('crujido', { x: c.cx, y: c.y + 3, z: c.cz, vol: 1, tono: 0.5 }); J.jug.tiembla(0.05); if (this.dentro) J.hud.aviso('¡El techo se viene abajo!', 2); } if (t > T && !this.hundida) this.hunde(); if (this.hundida && t > T + 40 && this.f.length) this.apaga();
  }
  hunde() {
    const { J, c, S } = this, ju = J.jug; this.hundida = true; this.tV = 0; this.vV = 0; if (c.caida) { c.caida.visible = true; } J.son.toca('derrumbe', { x: c.cx, y: c.y + 2, z: c.cz, vol: 1, ref: 12, max: 120 }); J.jug.tiembla(this.lejos(ju.p) < 6 ? 0.28 : 0.08); for (let i = 0; i < 7; i++) J.fx.polvo(mezcla(c.x0, c.x1, Math.random()), c.y + 1.5, mezcla(c.z0, c.z1, Math.random()), 14, 2); J.fx.chispas(c.cx, c.y + 1, c.cz, 0, 1, 0, 40);
    if (this.dentro) ju.hiere(42, { x: c.cx, y: 0, z: c.cz }, 'romper', null); let n = 0; for (const l of c.botin) if (l.on) { l.on = false; l.perdido = true; n++; if (!l.cofre) { l.g.visible = false; if (l.col.cx !== undefined) l.col.activa = false; } else l.oro.visible = false; } if (n) { J.hud.aviso(n > 1 ? 'Lo que quedaba se lo ha llevado el fuego' : 'Se lo ha llevado el fuego', 2.8); this.repasa(); S.hito10('la casa del mercader', {}); S.interactua(); } S.texto();
  }
  medidor() { return this.c.n === 'mercader' && this.tF > 0 && !this.hundida && this.lejos(this.J.jug.p) < 3 ? { tipo: 'barra', fig: 'tea', v: this.queda, color: this.queda < 0.3 ? '#ff5a3a' : '#ffb04a', dia: 'El techo arde', dy: this.J.ent.modo === 'tactil' ? -92 : 0 } : null; }

  paso(dt) {
    const { J, P, c } = this, ju = J.jug; this.dentro = enCasa(c, ju.p) > 0.35;
    if (this.n && this.a > CAIDA) { if (this.n < 3) { const o = -0.045 * this.n; this.va += ((o - this.a) * 190 - this.va * 9) * dt; this.a += this.va * dt; } else { this.va -= 13 * Math.sin(Math.min(1.5, 0.12 - this.a)) * dt; this.a += this.va * dt; if (this.a <= CAIDA) { if (this.va < -1.2 && !this.bota) { this.bota = true; this.a = CAIDA + 0.001; this.va = 0.9; J.son.toca('cuerpo', { x: P.x, y: 0, z: P.z, vol: 1, tono: 0.7 }); J.jug.tiembla(0.06); for (const d of [0.4, 1.2, 2.0]) J.fx.polvo(P.x - P.nx * d, P.y + 0.1, P.z - P.nz * d, 9, 1.4); } else { this.a = CAIDA; this.bota = false; } } } P.g.rotation.x = this.a; }
    for (const q of this.suelto) { if (q.q) continue; const o = q.t.position; q.vy -= 9.8 * dt; o.x += q.vx * dt; o.y += q.vy * dt; o.z += q.vz * dt; q.t.rotation.x += q.w * dt; const s = P.y + 0.02; if (q.t.rotation.x < CAIDA) { q.t.rotation.x = CAIDA; } if (o.y < s) { o.y = s; if (q.t.rotation.x <= CAIDA + 0.02) { q.q = 1; J.son.toca('cuerpo', { x: o.x, y: 0, z: o.z, vol: 0.4, tono: 1.5 }); } else { q.vx *= 0.8; q.vz *= 0.8; q.w -= 8 * dt; } } }
    if (this.ab && c.n === 'mercader') this.arde(dt); if (this.hundida && c.caida && this.tV < 1) { this.vV += 9.8 * dt; this.yV += this.vV * dt; const h = c.h - 0.75; if (this.yV >= h) { this.yV = h; this.tV = 1; J.son.toca('cuerpo', { x: c.cx, y: 0, z: c.cz, vol: 1, tono: 0.5 }); } c.caida.position.y = c.caida.userData.y0 - this.yV; }
  }
  marcas(l) { const { c, P, J } = this, gra = '#ffd27a'; if (!this.ab) l.push({ x: P.x + P.nx * 0.3, y: P.y + 2.7, z: P.z + P.nz * 0.3 }); else if (this.quedan) { if (this.lejos(J.jug.p) > 2.5) l.push({ x: P.x, y: P.y + 2.7, z: P.z }); else for (const q of c.botin) if (q.on) l.push({ x: q.x, y: q.y + (q.coraza ? 2.0 : q.y > c.y + 0.5 ? 0.62 : 1.05), z: q.z, color: gra }); } }
}
// La casa más cercana es la que tiene penumbra: el sombreado solo admite una sala a la vez
export function penumbra(J, regs) { const { M } = J, p = J.cam.position; let m = null, d = 17; for (const r of regs || []) { const q = r.lejos(p) - (M.casa === r.c ? 1.2 : 0); if (q < d) { d = q; m = r.c; } } if (m === M.casa) return; if (M.casa) M.casa.ajuar.visible = false; M.casa = m; if (m) m.ajuar.visible = true; if (m) { uMundo.uCueva.value.set(...m.cueva); uMundo.uTecho.value = m.techo; } else { uMundo.uCueva.value.set(0, 0, 0, 0); uMundo.uTecho.value = 28; } }
