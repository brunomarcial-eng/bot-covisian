// El canto sexto: la isla de Eolo, nueve días de vela, los vientos sueltos, el puerto cerrado y la huida.
// Cada misión es una pieza aparte (terraza, travesía, tempestad, puerto, huida); aquí va lo que comparten: el sitio, el cielo, el guardado y las escenas.
import * as THREE from '../../vendor/three.min.js';
import { Batalla } from './batalla.js';
import { Figurante } from './figurante.js';
import { cuelga } from '../personajes/armas.js';
import { Terraza } from './terraza.js';
import { Travesia } from './travesia.js';
import { Galerna } from './galerna.js';
import { Cerrado } from './cerrado.js';
import { Peces } from './peces.js';
import { zarpa, desatado, echados, sala, solos } from './cine6.js';
import { limita, suave } from '../nucleo/mates.js';
import { libre } from '../mundo/telepilo.js';

const TITULO = { 24: ['La isla de bronce', 'Canto sexto'], 25: ['Nueve días', 'Con la escota en la mano'], 26: ['Los vientos sueltos', 'Lo que había en el odre'], 27: ['El puerto cerrado', 'Telépilo de los lestrigones'], 28: ['Como peces', 'Corre'] };
const ETAPAS = { 24: Terraza, 25: Travesia, 26: Galerna, 27: Cerrado, 28: Peces }, SITIO = { 24: 'eolia', 25: 'mar', 26: 'mar', 27: 'puerto', 28: 'puerto' }, CIELO = { 24: 'eolia', 25: 'egeo', 26: 'galerna', 27: 'lamo', 28: 'lamo' };
// La escena que cierra cada misión y abre la siguiente
const ESCENA = { 25: zarpa, 26: desatado, 27: echados, 28: sala, 29: solos };

// Las capas del párpado: de lo más suave a lo opaco
const PARP = Array.from({ length: 11 }, (_, i) => [0.11 * Math.pow(1 - i / 10, 1.3), i < 10 ? 0.12 + 0.02 * i : 1]);

export class Vientos extends Batalla {
  constructor(J, guion) { super(); this.J = J; this.g = guion; this.mundo = J.M; this.agua = 0; this.fase = 0; this.paso_ = 0; this.t = 0; this.isla = 0; this.naves = []; this.res = []; this.gente = []; this.cosas = []; this.et = null; this.porte = this.accion = null; this.pol = null; this.tFle = 0; this.dichos = new Set(); this.guino = 0; }
  get activa() { return this.fase >= 24; }
  // Lo que cambia de un canto a otro
  get titulos() { return TITULO; }
  get etapas() { return ETAPAS; }
  get ultima() { return 28; }
  escena(f) { return ESCENA[f]; }
  get solo() { return this.et ? this.et.solo !== false : true; }
  suelo(x, z) { const { nav } = this.J, k = nav.cerca(x, z, null, 3); return k >= 0 ? nav.h[k] : this.y(x, z); }
  // De noche, en el mar, solo alumbran la luna y el candil
  cielo(mom) { super.cielo(mom); const n = mom === 'nocturna'; this.J.noche = n; this.mundo.uHorno.value = n ? 1 : 0; this.J.fx.dia = !n; }
  sitio(n) { const { J } = this, M = this.mundo; M.aSitio(n); J.nav = M.nav = M.navs[n]; libre.pasillo = 0; libre.borde = n === 'eolia'; }
  entra(mom) { const { J } = this, { M } = J; J.batalla = true; document.body.classList.add('batalla', 'agachable'); J.dentro = false; J.adentro = null; this.cielo(mom); M.ceniza.meta = 0; M.fuego.espeso(false); J.fx.dia = mom !== 'nocturna'; J.jug.escudo = true; }
  sale() { const { J } = this; J.batalla = false; this.fase = 0; document.body.classList.remove('batalla', 'agachable'); this.limpia(); J.tropa?.vacia(); J.ordenes?.limpia(); J.fx.dia = false; J.jug.escudo = false; J.jefe = null; }
  limpia() { const e = this.et; this.et = null; e?.fin(); this.porte = this.accion = null; this.pol = null; this.guino = 0; for (const f of [...this.gente, ...this.cosas]) if (this.J.figurantes.includes(f)) f.quita(); this.gente = []; this.cosas = []; document.body.classList.remove('bogando'); }
  // El mundo como tiene que estar al empezar la misión f, también para las escenas
  decora(f, h = null) { const { J } = this, M = this.mundo; this.fase = f; this.entra(CIELO[f] || 'lamo'); this.sitio(SITIO[f] || 'puerto'); this.isla = 0; J.cuerno = false; for (const n of M.flota.children) { const u = n.userData; n.visible = true; n.position.set(u.x, u.y, u.z); n.rotation.set(0, u.g, 0); } M.propia.g.visible = true; M.deEolo.g.visible = true; for (const b of M.barcas) { b.g.position.set(b.x, b.y, b.z); b.g.rotation.set(0, b.giro, 0, 'YXZ'); b.g.velas.visible = false; b.g.remos.visible = false; } this.alta(f === 26); void h; }
  // La nave en alta mar, entera o con la vela perdida
  alta(rota) { const A = this.mundo.alta, O = A.oceano; if (!A.vela || A.vela.rota > 0) A.montaVela(); A.vela.g.visible = true; A.itaca.visible = A.pirata.visible = false; A.cabos.visible = true; O.meta = rota ? 2.0 : 0.5; O.amp = O.meta; O.metaF = O.furia = rota ? 1 : 0; O.vel = rota ? 3 : 6; for (const b of [A.escota, ...A.braza]) b.m.visible = !rota; }

  prepara(f) {
    const { J } = this, { M } = J, T = J.tropa, ju = J.jug, h = J.hitoDe(f), p = h?.p || 0; this.g.fase = f; this.t = 0; this.paso_ = p; this.g.usables = []; J.jefe = null; this.tFle = 0; this.tTx = 0; this.dichos = new Set(); void M;
    this.limpia(); this.decora(f, h); if (h?.cine) { this.cinema(this.escena(h.cine), h.cine); return; } T.vacia(); T.bronce = 1.2; J.ordenes.limpia(); const v = J.arma0; ju.nuevo(); if (v) ju.arma = v; ju.escudo = true; ju.vino = 4; ju.flechas = 18; J.repone(h); T.tope = J.cal.rango < 1 ? 3 : 4;
    const e = this.et = new this.etapas[f](this, h, p), [x, z, g] = e.donde(h, p); const en = h?.en; ju.coloca(en ? en[0] : x, this.suelo(en ? en[0] : x, en ? en[1] : z), en ? en[1] : z, h?.g ?? g); this.isla = J.nav.isla(ju.p.x, ju.p.z);
    if (!h) J.punto(f); this.ambiente(); e.ini(h, p); if (J.cine.activa) return; this.interactua(); this.texto(); J.son.estado('sigilo');
  }
  ambiente() { const { J } = this; J.ambiente(); J.son.bucle('grillos', 0); J.son.bucle('selva', 0); J.son.bucle('multitud', 0); }
  oleaje(p) { return this.et?.oleaje?.(p) ?? (p.x < -750 ? 0.72 : p.x > 750 ? limita(0.55 - p.y * 0.024, 0.16, 0.6) : limita(0.05 + (p.z - 26) * 0.013, 0.04, 0.6)); }
  // Una misión acaba en su escena, y la escena deja al jugador en la siguiente
  acaba(f = this.fase + 1) { if (this.acabada === this.et || !this.J.jug.vivo) return; this.acabada = this.et; this.cinema(this.escena(f), f); }
  cinema(c, f) {
    const { J } = this; J.ent.enJuego = false; this.g.usables = []; this.porte = this.accion = null; J.usando = false; J.hud.objetivo('', ''); if (J.jug.modo === 'guion') J.jug.modo = 'pie'; J.punto(Math.min(f, this.ultima), { p: 0, cine: f }); const e = this.et; this.et = null; e?.fin(); this.guino = 0; document.body.classList.remove('bogando');
    J.cine.empieza(c(J, this), () => { J.guion.borra(); if (f > this.ultima) { J.punto(-1); J.victoria(); return; } J.punto(f); this.prepara(f); J.hud.rotulo(...this.titulos[f], 3.8); J.entraJuego(); });
  }
  fig(m, o) { const f = new Figurante(this.J, m, { y: o.padre ? o.y : this.suelo(o.x, o.z), ...o }); this.gente.push(f); return f; }
  deja(arma, x, y, z, e, k = 1) { const f = new Figurante(this.J, 'griego', { x, y, z }), m = cuelga(f.per, arma, 1); f.per.malla.visible = false; f.per.malla.castShadow = false; m.userData.suelta = true; m.matrix.compose(new THREE.Vector3(), new THREE.Quaternion().setFromEuler(new THREE.Euler(...e, 'YXZ')), new THREE.Vector3(k, k, k)); m.matrixWorldNeedsUpdate = true; f.cosa = m; this.cosas.push(f); return f; }
  di(k, ...l) { if (this.dichos.has(k)) return false; this.dichos.add(k); this.J.hud.dialogo(l); return true; }
  // Cambia de paso dentro de la misión
  pasa(p) { this.paso_ = p; this.interactua(); this.texto(); }
  interactua() { this.g.usables = this.et?.usables?.() || []; }
  lugares() { return this.et?.lugares?.() || []; }
  texto() { this.et?.texto((a, b = '') => this.J.hud.objetivo(a, b)); }
  marcas() { const l = []; this.et?.marcas(l, (x, z, h = 2, o) => l.push({ x, y: this.suelo(x, z) + h, z, ...o })); return l; }
  // Un rombo rojo sobre cada enemigo de un grupo
  enemigos(l, c) { for (const g of this.J.guardias) if (g.vivo && (c === undefined || g.clave === c)) l.push({ x: g.p.x, y: g.ojos() + (g.k.gigante ? 1.4 : 0.7), z: g.p.z, color: '#c4553c', sec: true }); }
  medidor() { return this.J.cine.activa ? null : this.et?.medidor?.() || null; }
  alCaer(g) { this.et?.alCaer?.(g); this.texto(); if (g.k.duro || g.k.jefe || g.k.gigante) this.J.frena(0.16); }
  // Los párpados: dos sombras que se cierran por arriba y por abajo
  velo(c, w, h) {
    const k = this.guino; if (!(k > 0.004) || this.J.cine.activa) return; const m = h * 0.5 * Math.min(1.08, k * 1.10); /* lo que baja cada párpado en el centro */
    for (const [e, a] of PARP) { c.fillStyle = `rgba(4,2,4,${a})`; for (const s of [0, 1]) { const y0 = s ? h : 0, d = s ? -1 : 1, y = m + h * e * Math.min(1, k * 4), b = Math.min(h * 0.62, y + h * 0.20 * Math.min(1, k * 2.2)); c.beginPath(); c.moveTo(-2, y0 - d * 2); c.lineTo(-2, y0 + d * b); c.quadraticCurveTo(w / 2, y0 + d * (2 * y - b), w + 2, y0 + d * b); c.lineTo(w + 2, y0 - d * 2); c.closePath(); c.fill(); } }
  }
  paso(dt) {
    const { J } = this, e = this.et; if (!e) return; this.dt = dt; this.t += dt; e.t += dt; e.tP = e.p === this.paso_ ? e.tP + dt : 0; e.p = this.paso_; e.paso(dt); if (this.et !== e || J.cine.activa) return; if ((this.tTx -= dt) <= 0) { this.tTx = 0.3; this.texto(); } this.reserva(dt);
  }
}
