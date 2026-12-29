// Canto tercero: Ísmaro. Se entra a golpe de ariete, se saquea, y al alba los cícones vuelven con carros.
// Mismo trato con el guion que la guerra de Troya (guerra.js): fases 9 a 13.
import * as THREE from '../../vendor/three.min.js';
import { Figurante } from './figurante.js';
import { CarroGuerra, CAMPO } from './carros.js';
import { Cuadriga } from './cuadriga.js';
import { Batalla } from './batalla.js';
import { Retirada } from './retirada.js';
import { desembarco, maron, banquete, llegaEufemo, laLoma, zarpan } from './cine3.js';
import { limita, mezcla, suave, acerca } from '../nucleo/mates.js';
import { TERRAZA } from '../mundo/ismaro.js';
import { L2 } from '../mundo/nave.js';
import { geoArma } from '../personajes/armas.js';
import { VAIVEN, CUBO, hebras, cubazo } from './faenas.js';
import { Registro, penumbra } from './registro.js';

const PI = Math.PI, PUERTA = -16.05, FIN_ARIETE = -13.0, AGUA = 59.6;
const MURO12 = [0.5, 12.5]; // donde mejor se planta el muro contra la cuadriga: llano abierto por delante
const HACES = [[-12.5, 21.6], [-2.4, 22.4], [8.4, 21.8], [17.5, 21.0]];
const TITULO = { 9: ['El desembarco', 'Ísmaro, tierra de los cícones'], 10: ['Ísmaro', 'La ciudad es vuestra'], 11: ['Las naves', 'El alba, entre la niebla'], 12: ['El jefe de los cícones', 'Eufemo, hijo de Treceno'], 13: ['Al mar', 'La tarde se acaba'] };
const CIELO = { 9: 'egeo', 10: 'egeo', 11: 'bruma', 12: 'tarde', 13: 'ocaso' }, BOTIN = ['el vino', 'el grano', 'el bronce'], NAVE = ['la nave del oeste', 'la nave de Odiseo', 'la nave del este'];

export class Saqueo extends Batalla {
  constructor(J, guion) {
    super(); this.J = J; this.agua = AGUA; this.g = guion; this.fase = 0; this.etJefe = 0; const { M } = J, A = M.ariete; A.v = 0; A.col = J.mundos[3].col.caja(0, A.z, 1.15, 2.7, -1, 2.3, 0, {}); this.naves = M.barcas.map((b, i) => ({ b, i, x: b.x, y: b.y, z: b.z, vida: 1, arde: false, lumbre: 0, perdida: false, fuegos: [], n: NAVE[i], cx: b.col.map((c) => [c.cx, c.cz]) }));
  }
  get activa() { return this.fase >= 9; }

  // ------------------------------------------------------------ el decorado
  entra(mom = 'egeo') { const { J } = this, { M } = J; J.batalla = true; document.body.classList.add('batalla'); J.dentro = false; J.adentro = null; this.cielo(mom); M.ceniza.meta = 0; M.fuego.espeso(false); J.fx.dia = true; J.jug.escudo = true; M.flota.visible = true; }
  sale() { const { J } = this; J.hud.pasos(null); this.haces(false); this.ret?.quita(); J.batalla = false; this.fase = 0; this.etJefe = 0; document.body.classList.remove('batalla'); J.tropa?.vacia(); J.ordenes?.limpia(); this.quitaCarros(); this.apagaNaves(); J.fx.dia = false; J.jug.escudo = false; }
  quitaCarros() { for (const c of this.J.carros) c.quita(); this.J.carros.length = 0; }
  luces(l) { const { J } = this; J.horno.varias(J.M.T.antorchas.map((a) => [a.luz, l.includes(a)])); }
  puerta(a) { this.aP = a; for (const h of this.J.M.hojas) { h.g.rotation.y = -h.s * a; h.col.activa = a < 0.35; } }
  corral(a) { const c = this.J.M.corral; c.g.rotation.y = a * 1.75; c.col.activa = a < 0.2; }
  ariete(z, repasa = true, x = 0) { const { J } = this, A = J.M.ariete, d = z - A.z; A.z = z; A.g.position.set(x, this.y(x, z), z); A.g.rotation.y = x ? 0.10 : 0; A.g.rotation.x = Math.atan2(this.y(0, z - 1.5) - this.y(0, z + 1.5), 3) * 1; for (const r of A.ruedas) r.rotation.x += d / 0.44; J.col.mueve(A.col, x, z); if (repasa && Math.abs(z - (this.zNav ?? 99)) > 0.5) { const a = Math.min(z, this.zNav ?? z) - 4, b = Math.max(z, this.zNav ?? z) + 4; this.zNav = z; J.nav.repasa(-3, 3, a, b, this.isla || 0); } }
  apagaNaves() { const { J } = this, F = J.M.fuego.lista; for (const n of this.naves) { for (const f of n.fuegos) { const i = F.indexOf(f); if (i >= 0) F.splice(i, 1); } n.fuegos = []; n.arde = n.perdida = false; n.vida = 1; n.lumbre = 0; n.grito = false; this.nave(n, 0); } J.M.fuego.refresca(); }
  incendia(n) { const { J } = this; if (n.arde) return; n.arde = true; const F = J.M.fuego.lista; [[-0.35, -2.6, 0.95], [0.4, 0.6, 1.15], [-0.2, 3.2, 0.8]].forEach(([a, b, t]) => { const f = { x: n.x + a, y: n.b.g.position.y + 1.05, z: n.z + b, tam: t, tipo: 'nave', luz: { on: true }, enc: 0 }; n.fuegos.push(f); F.push(f); }); J.M.fuego.refresca(); J.son.toca('encender', { x: n.x, y: 1, z: n.z, vol: 1, ref: 14, max: 120 }); J.son.toca('alerta', { vol: 0.5 }); J.hud.subtitulo('Polites', n.i === 1 ? '¡Fuego en nuestra nave!' : `¡Arde ${n.n}!`, 2.4); this.interactua(); }
  apaga(n) { const { J } = this; n.arde = false; n.lumbre = 0; n.grito = false; for (const f of n.fuegos) f.luz.on = false; const l = n.fuegos; n.fuegos = []; J.luego(1.2, () => { const F = J.M.fuego.lista; for (const f of l) { const i = F.indexOf(f); if (i >= 0) F.splice(i, 1); } J.M.fuego.refresca(); }); J.son.toca('apagar', { x: n.x, y: 0, z: n.z, vol: 1, ref: 10, max: 90 }); J.hud.aviso('Fuego apagado', 1.6); J.tropa.anima(0.06); this.interactua(); }

  // ------------------------------------------------------------ contra los carros
  get cua() { const c = this.J.carros[0]; return this.fase === 12 && this.paso_ === 0 && c?.cuadriga && c.activo ? c : null; }
  get hueco() { return !!this.cua; } // el muro deja sitio en el centro para Odiseo
  // El sitio que se señala, llevado al llano abierto: contra las rocas o las naves la cuadriga no podría cargar
  centra(x, z) { return [limita(x, -8, 11), limita(z, 3, 14)]; }
  get muro() { return (this.fase === 11 && this.ola > 0) || (this.fase === 12 && this.paso_ === 0); }
  // Haces de lanzas clavados en la arena, al borde del llano: se cogen, y al rato hay más
  haces(si) {
    const { J } = this; if (!this.lz && si) { const geo = geoArma('lanza'), a = new THREE.Vector3(0, 0, 1), b = new THREE.Vector3(); this.lz = HACES.map(([x, z], k) => { const y = this.y(x, z), g = new THREE.Group(); g.position.set(x, y, z); const m = Array.from({ length: 5 }, (_, i) => { const q = i / 5 * PI * 2 + k, r = 0.42, o = new THREE.Mesh(geo, J.flechas.mat); b.set(-Math.sin(q) * r * 0.95, 1.55, -Math.cos(q) * r * 0.95).normalize(); o.quaternion.setFromUnitVectors(a, b); o.position.set(Math.sin(q) * r, 0, Math.cos(q) * r).addScaledVector(b, 0.92); o.castShadow = o.receiveShadow = true; g.add(o); return o; }); J.M.raiz.add(g); return { x, y, z, g, m, n: 5, t: 0 }; }); }
    if (this.lz) for (const h of this.lz) { h.g.visible = si; h.n = 5; h.t = 0; for (const o of h.m) o.visible = true; }
  }
  coge(h) { const { J } = this; h.n--; h.t = 0; h.m[h.n].visible = false; J.jug.coge(); this.cogio = true; this.texto(); }
  // Lo primero que se ve de un carro es cómo pararlo
  ensena(dt) { const { J } = this; for (const h of this.lz || []) if (h.n < 5 && (h.t += dt) > 9) { h.t = 0; h.m[h.n++].visible = true; } if (!(this.tEn > 0) || (this.tEn -= dt) > 0) return; const vivos = J.carros.some((c) => c.activo && !c.cuadriga); if (!vivos) return; if (!this.cogio) { J.hud.pista('lanza', true); this.tEn = 16; if (this.nEn++ > 0) J.hud.pista('muro'); } else if (!J.hud.vistas.has('muro')) J.hud.pista('muro'); }
  alVolcar(c) { const { J } = this; J.tropa.dice('bien'); if (this.fase === 11 && [c?.auriga, c?.lan].some((g) => g?.vivo)) J.luego(1.6, () => J.hud.aviso('¡A por ellos, antes de que se levanten!', 2)); this.texto(); }

  // ------------------------------------------------------------ fases
  // seguido=true: se llega andando desde la anterior; si no, se reparte todo en su sitio
  prepara(f, seguido = false) {
    const { J } = this, { M } = J, ju = J.jug, T = J.tropa, h = seguido ? null : J.hitoDe(f), p = h?.p || 0; this.fase = f; this.g.fase = f; this.t = 0; this.paso_ = 0; this.g.usables = []; this.emp = 0; this.mas = 0; this.arrima = 0; this.tFle = 0; this.tTx = 0; this.etJefe = f === 12 ? h?.et || 0 : 0;
    if (!seguido) {
      this.decora(f, h); T.vacia(); T.bronce = f > 10 ? 1.2 : 1; J.ordenes.limpia(); const v = J.arma0; ju.nuevo(); if (v) ju.arma = v; ju.escudo = true; ju.vino = f > 10 ? 4 : 3; ju.flechas = f > 9 ? 18 : 14; J.repone(h); T.tope = J.cal.rango < 1 ? 5 : 6;
      const [x, z] = h?.en || { 9: [0.8, 30.5], 10: [0.4, -23.4], 11: [0.6, 29.5], 12: [0.4, 19.5], 13: [0.6, 14.5] }[f], y = this.suelo(x, z); ju.coloca(x, y, z, h?.g ?? PI); T.refuerza(x, z + 2.4); if (f > 10 || h?.libres) this.sumaLibres(x, z + 3); T.coloca(x, z, PI); this.isla = J.nav.isla(x, z); this.zNav = M.ariete.z;
    }
    if (!h) J.punto(f); J.ambiente(); this['ini' + f](h, p); this.interactua(); this.texto(); J.son.estado('combate');
  }
  // Puerta, ariete, naves, almacenes y luces como tocan al empezar la fase, o en el hito al que se vuelve
  decora(f, h = null) {
    const { J } = this, { M } = J, p = h?.p || 0, roto = f > 9 || p > 2, L = f > 10 ? [0, 0, 0] : h?.l || [1, 1, 1]; this.fase = f; this.entra(CIELO[f]); this.quitaCarros(); this.isla = 0; this.apagaNaves(); this.puerta(roto ? 1.5 : 0); this.zNav = undefined; this.ariete(f > 10 ? -15.3 : roto ? FIN_ARIETE : p > 1 ? PUERTA : h?.z ?? 12, false, f > 10 ? -9 : 0); /* al alba está arrimado a la muralla: por la puerta salen los carros */ M.ariete.tronco.position.z = 0; M.ariete.v = 0; this.corral(f > 10 || h?.libres ? 1 : 0); M.lotes.forEach((l, i) => { l.g.position.set(l.x, l.y, l.z); l.g.visible = l.col.activa = l.on = !!L[i]; }); this.haces(f > 10); this.ret?.quita(); this.casas ||= M.casas.map((c) => new Registro(this, c)); this.casas.forEach((r, i) => { r.repone(f > 10 ? [1, 1, 1, 1] : h?.k?.[i] || null); J.horno.varias(r.c.dia.map((q) => [q, f < 11])); }); this.tEn = 0; this.nEn = 0; this.luces(f === 11 || f === 13 ? [M.T.zonas.fogata] : f === 10 ? [M.T.zonas.altar, ...M.casas.flatMap((c) => c.llamas)] : []);
    J.nav.repasa(-13, 4, -23, 17); J.nav.repasa(17, 20, -31, -26); for (const l of M.lotes) J.nav.repasa(l.x - 2, l.x + 2, l.z - 2, l.z + 2);
  }
  sumaLibres(x, z) { const n = this.baja(1, 2); for (let i = 0; i < n; i++) this.J.tropa.recluta('liberado', x + i * 1.2 - 0.6, z); }
  sigue(f) { const { J } = this, T = J.tropa, ju = J.jug; ju.vino = Math.min(4, ju.vino + 2); ju.vida = Math.min(100, ju.vida + 45); ju.flechas = Math.max(ju.flechas, Math.min(20, Math.max(ju.flechas, 10) + 4)); if (T.orden.tipo !== 'sigue') J.ordenes.vuelve(false); this.barre(); T.refuerza(ju.p.x, ju.p.z + 5); this.prepara(f, true); J.hud.rotulo(...TITULO[f], 3.8); }
  carro(o) { const c = new CarroGuerra(this.J, o); this.J.carros.push(c); return c; }

  // --- 1. el desembarco: el ariete hasta la puerta
  ini9(h, p) {
    const { J } = this, m = this.baja(0, 1); this.paso_ = p; this.mas = h?.mas || 0; this.fG = 0; if (p === 3) { this.emp = 1; this.dentro9(); } if (p === 2) this.torres9(); if (p < 1) this.nace([{ tipo: 'ciconL', x: -3, z: 4, clave: 'a' }, { tipo: 'ciconE', x: 3.4, z: 3, clave: 'a' }, { tipo: 'ciconV', x: -9.5, z: -5, clave: 'a' }, ...(m ? [{ tipo: 'ciconL', x: 8, z: -2, clave: 'a' }] : [])]); if (p < 3) this.nace(this.quedan([-19, -11.5, 11.5, 19].slice(0, m ? 4 : 3).map((x) => ({ tipo: 'ciconA', x, y: 3.9, z: -19.9, clave: 'm', radio: 36 })), h)); if (p) return;
    J.luego(1.5, () => J.hud.dialogo([['Euríloco', 'Ya nos han visto. Están cerrando la puerta.', 2.6], ['Odiseo', 'Para eso trajimos el carnero. Despejad el llano.', 2.8]])); J.luego(8, () => J.hud.pista('escudo'));
  }
  torres9() { this.nace([-1, 1].map((s) => ({ tipo: 'ciconV', x: s * 4.95, y: 6.16, z: -18.6, clave: 't', radio: 20 }))); }
  dentro9() { this.nace([{ tipo: 'ciconO', x: 0, z: -27, clave: 'b' }, { tipo: 'ciconL', x: -2, z: -26, clave: 'b' }, { tipo: 'ciconE', x: 2, z: -26, clave: 'b' }, ...(this.baja(0, 1) ? [{ tipo: 'ciconL', x: 0, z: -29.5, clave: 'b' }] : [])]); }
  paso9(dt) {
    const { J } = this, A = J.M.ariete, T = J.tropa, O = T.orden; if (this.paso_ === 0 && this.vivos('a') <= 1) { this.paso_ = 1; this.t = 0; this.logra('el llano es vuestro', { p: 1, en: [1.2, 21] }); J.hud.subtitulo('Odiseo', '¡Al ariete! ¡Los hombros a la viga!', 2.4); J.hud.pista('ariete'); this.interactua(); this.texto(); }
    if (O.movil === A) { O.z = A.z + 3.36; O.y = this.y(0, O.z); const q = J.ordenes.marca; if (q?.L) { q.z = O.z; q.y = O.y; } J.ordenes.aro.position.set(0, O.y + 0.07, O.z); } let n = 0; if (O.movil === A) for (const g of T.l) if (!g.k.lejos && g.enSitio) n++; this.arrima -= dt; const yo = this.arrima > 0;
    if (this.paso_ === 1) {
      let en = 0; for (const g of J.guardias) if (g.vivo && !g.k.lejos && Math.hypot(g.p.x, g.p.z - A.z) < 5.2) en++; this.freno = en; const v = en ? 0 : Math.min(1.35, n * 0.36 + (yo ? 0.5 : 0)); A.v += limita(-v - A.v, -dt * 1.2, dt * 2.5); if (Math.abs(A.v) > 0.01) { this.ariete(Math.max(PUERTA, A.z + A.v * dt)); if (Math.random() < dt * 0.7) J.son.toca('crujido', { x: 0, y: 1, z: A.z, vol: 0.7, tono: 0.7 }); if (Math.random() < dt * 3) J.fx.polvo((Math.random() < 0.5 ? 1 : -1) * 1.1, this.y(0, A.z), A.z + (Math.random() < 0.5 ? 1.55 : -1.55), 2, 0.5); if (n && Math.random() < dt * 0.35) T.dice('empuja'); }
      if (this.mas > (J.hito?.mas || 0) && !this.vivos('b')) this.logra(this.mas === 1 ? 'emboscada rechazada' : 'a un paso de la puerta', { p: 1, mas: this.mas, z: A.z, en: [1.2, A.z + 8] });
      if (this.mas === 0 && A.z < 6.5) { this.mas = 1; this.nace([{ tipo: 'ciconE', x: -25, z: -4, clave: 'b' }, { tipo: 'ciconL', x: -25, z: 1, clave: 'b' }, { tipo: 'ciconV', x: -23, z: -9, clave: 'b' }]); this.cuerno(-26, -2); J.hud.aviso('Salen de los olivos', 2); }
      if (this.mas === 1 && A.z < -3.5) { this.mas = 2; this.nace([{ tipo: 'ciconL', x: 26, z: -3, clave: 'b' }, { tipo: 'ciconE', x: 26, z: 2, clave: 'b' }, { tipo: 'ciconL', x: -25, z: -8, clave: 'b' }, ...(this.baja(0, 1) ? [{ tipo: 'ciconE', x: 25, z: -8, clave: 'b' }] : [])]); this.cuerno(26, 0); J.hud.aviso('Vienen por los dos lados', 2); }
      if (A.z <= PUERTA + 0.01) { this.paso_ = 2; A.v = 0; this.fG = 0; this.torres9(); this.logra('el ariete, ante la puerta', { p: 2, mas: 2, en: [1.2, PUERTA + 7.5] }); J.hud.subtitulo('Polites', '¡Arriba, en las torres! ¡Tapaos!', 2.2); this.texto(); } }
    if (this.paso_ === 2) { // se balancea el tronco y golpea
      const w = n * 0.10 + (yo ? 0.20 : 0); if (w) this.fG += dt * (0.18 + w); else this.fG = Math.max(0, this.fG - dt * 0.5); const u = this.fG; A.tronco.position.z = u < 0.8 ? 0.85 * suave(0, 0.8, u) : mezcla(0.85, -0.34, ((u - 0.8) / 0.2) ** 2); if (u >= 1) this.golpe(n, yo); }
    else if (this.paso_ === 3 && A.z < FIN_ARIETE) { A.tronco.position.z = acerca(A.tronco.position.z, 0, 4, dt); this.ariete(Math.min(FIN_ARIETE, A.z + dt * 1.7)); }
    if (this.sacude > 0) { this.sacude -= dt; for (const h of J.M.hojas) if (h.col.activa) h.g.rotation.y = -h.s * (0.03 * this.emp + 0.05 * Math.max(0, this.sacude) * Math.sin(this.sacude * 60)); } if (this.aP > 0 && this.aP < 1.5) this.puerta(Math.min(1.5, this.aP + dt * 3.4));
    if (this.paso_ === 3 && this.vivos('b') === 0) { this.paso_ = 4; this.logra('la ciudad, abierta', { p: 4, en: [1.2, FIN_ARIETE + 7] }); J.hud.subtitulo('Odiseo', '¡Adentro! Grano, vino y bronce. Y a las naves.', 2.8); this.texto(); } if (this.paso_ === 4 && J.jug.p.z < -22.6) this.sigue(10); if ((this.tTx -= dt) <= 0) { this.tTx = 0.3; this.texto(); }
  }
  golpe(n, yo) {
    const { J } = this, z = -19.2; this.fG = 0; this.emp += 0.075 + n * 0.018 + (yo ? 0.035 : 0); this.sacude = 0.5; J.son.toca('cuerpo', { x: 0, y: 1.4, z, vol: 1, tono: 0.7, ref: 14, max: 120 }); J.son.toca('escudo', { x: 0, y: 1.4, z, vol: 1, tono: 0.5, ref: 12, max: 120 }); J.son.toca('crujido', { x: 0, y: 2, z, vol: 0.8, tono: 0.7 }); J.fx.polvo(-0.6, 1.0, z + 0.4, 10, 1.6); J.fx.polvo(0.6, 2.0, z + 0.4, 8, 1.2); J.fx.chispas(0, 1.2, z + 0.2, 0, 0.4, 1, 10); if (Math.hypot(J.jug.p.x, J.jug.p.z - z) < 11) J.jug.tiembla(0.05); if (Math.random() < 0.5) J.tropa.dice('empuja'); if (this.emp < 1) return;
    this.paso_ = 3; this.puerta(0.36); J.nav.repasa(-3, 3, -23, -17.5); J.son.toca('crujido', { vol: 1, tono: 0.5 }); J.son.toca('cuerpo', { vol: 1, tono: 0.8 }); J.jug.tiembla(0.12); for (const x of [-1.6, 0, 1.6]) J.fx.polvo(x, 0.5, -19.5, 18, 2.2); if (J.jug.modo === 'guion') J.jug.modo = 'pie'; this.g.usables = []; if (J.tropa.orden.tipo !== 'sigue') J.ordenes.vuelve(false); J.tropa.anima(0.18); J.son.toca('cuerno', { vol: 0.8, tono: 1.12 });
    this.dentro9(); this.logra('la puerta ha cedido', { p: 3, en: [1.2, FIN_ARIETE + 7] }); J.hud.aviso('¡La puerta ha cedido!', 2.4); this.texto();
  }
  // --- 2. la ciudad: tres almacenes, un corral y un sacerdote
  ini10(h, p) {
    const { J } = this, m = this.baja(0, 1); J.horno.enciende(J.M.T.zonas.altar.luz, true); this.bot = J.M.lotes.filter((l) => !l.on).length; this.libres = !!h?.libres; this.mas = h?.mas || 0; if (!J.M.lotes[2].on) J.tropa.bronce = 1.2; if (!this.libres) this.cautivos(); if (p) { this.paso_ = 1; this.sacerdote(); if (h.cine) this.perdona(); return; }
    this.nace(this.quedan([{ tipo: 'ciconL', x: 15.6, z: -28.5, clave: 'c', radio: 12 }, { tipo: 'ciconE', x: 16.4, z: -24.2, clave: 'c', radio: 12 }, { tipo: 'ciconE', x: -30.6, z: -26.6, clave: 'v', radio: 12, g: 1.5 }, { tipo: 'ciconL', x: -28.4, z: -31, clave: 'v', radio: 12, g: 1.5 }, ...(m ? [{ tipo: 'ciconV', x: -30, z: -36, clave: 'v', radio: 14 }] : []), { tipo: 'ciconL', x: -1.4, z: -40, clave: 'e', radio: 13 }, { tipo: 'ciconV', x: 2.2, z: -51, h: 2.6, clave: 'e', radio: 24 }, { tipo: 'ciconV', x: -2.2, z: -51, h: 2.6, clave: 'e', radio: 24 }, { tipo: 'ciconO', x: 3, z: -57, h: 2.6, clave: 't', radio: 13 }, { tipo: 'ciconE', x: -15.6, z: -56.6, h: 2.6, clave: 't', radio: 11 }, { tipo: 'ciconL', x: 15.4, z: -56.6, h: 2.6, clave: 't', radio: 11 }, ...(m ? [{ tipo: 'ciconL', x: 18, z: -53, h: 2.6, clave: 't', radio: 11 }] : [])], h)); if (h) return;
    J.luego(3.6, () => J.hud.dialogo([['Euríloco', 'El vino, a la izquierda. El grano y el bronce, arriba, junto al templo.', 3.4], ['Polites', '¡Hay griegos en ese corral, Odiseo!', 2.6]]));
  }
  cautivos() { const { J } = this, n = this.baja(2, 3); this.presos = []; for (let i = 0; i < n; i++) { const f = new Figurante(J, i % 2 ? 'cautivoB' : 'cautivo', { x: 20.6 + i * 1.5, y: 0, z: -28.8 + (i % 2) * 1.6, g: -PI / 2 + (i - 1) * 0.3, pose: i === 1 ? 'sentado' : 'libre' }); this.presos.push(f); } }
  libera() {
    const { J } = this, T = J.tropa; this.libres = true; this.tCo = 0.001; J.nav.repasa(17, 20, -31, -26); J.son.toca('crujido', { x: 18.4, y: 1, z: -28.6, vol: 1 }); const P = this.presos; this.presos = []; J.hud.dialogo([['Cautivo', 'Odiseo… Creíamos que nadie vendría.', 2.6], ['Odiseo', 'Coged un arma. Volvéis a casa.', 2.4]]); J.cuenta.libres = P.length;
    P.forEach((f, i) => { const { x, z } = f.p, g = f.g; J.luego(1.6 + i * 0.7, () => { f.quita(); const h = T.recluta('liberado', x, z, g); h.p.y = h.sueloEn(x, z, 0.2); h.coloca(); T.fila.clear(); T.reparte(); if (i === 0) { J.son.toca('cuerno', { vol: 0.5, tono: 1.2 }); J.hud.aviso(P.length > 2 ? 'Tres hombres más pelean contigo' : 'Dos hombres más pelean contigo', 2.4); T.anima(0.12); this.hito10('los cautivos, libres'); } }); }); this.interactua(); this.texto();
  }
  saquea(i) {
    const { J } = this, l = J.M.lotes[i], ju = J.jug, T = J.tropa; l.on = false; l.col.activa = false; this.bot++; J.son.toca('cuerda', { vol: 0.8 }); J.son.toca('choque', { vol: i === 2 ? 0.6 : 0.2, tono: 0.8 }); J.fx.polvo(l.x, l.y + 0.4, l.z, 10, 0.8); T.anima(0.08); if (i === 0) { ju.vino = 4; ju.vida = Math.min(100, ju.vida + 40); J.hud.aviso('El vino, a la nave. Y en la despensa había elixir: frascos llenos', 2.8); } if (i === 1) { for (const g of T.l) g.vida = g.k.vida; J.hud.aviso('Grano para todos: tus hombres se reponen', 2.6); } if (i === 2) { ju.flechas += 14; T.bronce = 1.2; J.hud.masFlechas(14); J.hud.aviso('Bronce nuevo: tus hombres pegan más fuerte', 2.6); } this.hito10(['el vino, a salvo', 'el grano, a salvo', 'el bronce, a salvo'][i]); this.interactua(); this.texto();
  }
  // Se vuelve a donde se estaba, salvo que quede algún cícon cerca
  hito10(n, q = {}) { const { J } = this, { x, z } = J.jug.p, lejos = !J.guardias.some((g) => g.vivo && Math.hypot(g.op.x - x, g.op.z - z) < 11); this.logra(n, { l: J.M.lotes.map((l) => (l.on ? 1 : 0)), libres: this.libres, mas: this.mas, k: this.casas.map((r) => r.estado()), ...(lejos ? { en: [x, z] } : {}), ...q }); }
  paso10(dt) {
    const { J } = this; if (this.tCo > 0 && this.tCo < 1) { this.tCo = Math.min(1, this.tCo + dt * 1.3); this.corral(suave(0, 1, this.tCo)); } if (this.mas === 0 && this.bot >= 2 && this.t > 20) { this.mas = 1; this.nace([{ tipo: 'ciconE', x: -9, z: -53, h: 2.6, clave: 'r' }, { tipo: 'ciconL', x: 9, z: -53, h: 2.6, clave: 'r' }, { tipo: 'ciconL', x: 34, z: -52, h: 2.6, clave: 'r' }]); this.cuerno(0, -60); J.hud.aviso('Los últimos defensores', 2); }
    if (this.paso_ === 0 && this.bot === 3 && this.libres && this.casas.every((r) => r.hecha) && this.vivos() === 0) { this.paso_ = 1; this.sacerdote(); this.hito10('el sacerdote de Apolo', { p: 1 }); J.hud.subtitulo('Euríloco', 'Queda uno. Está a la puerta del templo, y no corre.', 3); this.interactua(); this.texto(); } if ((this.tTx -= dt) <= 0) { this.tTx = 0.5; this.texto(); }
  }
  sacerdote() { const { J } = this, z = -65.2; this.mar = new Figurante(J, 'maron', { x: 0, y: J.col.suelo(0, z, 3.4, 0.1, 0.6), z, g: 0, pose: 'libre' }); }
  perdona() { const { J } = this; this.paso_ = 2; this.g.usables = []; if (J.hito?.cine !== 'maron') this.hito10('el sacerdote de Apolo', { p: 1, cine: 'maron' }); J.cine.empieza(maron(J, this), () => { this.mar?.quita(); this.mar = null; J.punto(11); J.cine.empieza(banquete(J, this), () => { J.guion.borra(); this.prepara(11); J.hud.rotulo(...TITULO[11], 3.8); J.entraJuego(); }); }); J.ent.enJuego = false; }

  // --- 3. el campamento: tres naves que no pueden arder
  ini11(h) { const { J } = this; this.ola = h?.ola || 0; this.tOla = 4.5; if (h?.cine) { this.aEufemo(); return; } if (this.ola) { J.cuenta.naves = 0; return; } J.hud.dialogo([['Polites', '¡Traen teas! ¡Van a por las naves!', 2.4], ['Odiseo', 'Sin naves no hay casa. ¡Que no se acerquen!', 2.8]]); J.hud.pista('naves'); this.cuerno(0, -12, 0.75); }
  oleada(i) {
    const m = this.baja(0, 1), N = this.naves.filter((n) => !n.perdida), S = [-15, 0, 15], T = (k, x) => { const n = N[k % N.length]; return { tipo: 'ciconT', x, z: -11 + k, clave: 'q', meta: [n.x + (x < n.x ? -2.2 : 2.2), n.z - 3.5], radio: 2.4 }; }, C = (tipo, x) => ({ tipo, x, z: -10, clave: 'q', meta: [x * 0.5, 31], radio: 14 });
    const L = [[C('ciconL', -6), C('ciconE', 5), ...(m ? [C('ciconL', 12)] : []), T(1, 2)], [T(0, -14), T(2, 14), C('ciconE', 0), C('ciconV', 7)], [C('ciconO', 0), C('ciconL', -8), T(1, 3), T(0, -16), ...(m ? [C('ciconV', 10)] : [])], [T(0, -15), T(1, 1), T(2, 15), C('ciconE', -5), C('ciconL', 6), ...(m ? [C('ciconE', 11)] : [])]][i]; this.nace(L); void S; if (i === 1) this.carro({ x: -17, z: -11, g: 0.6, brio: 0.84, espera: 3 }); if (i === 3) { this.carro({ x: 18, z: -11, g: -0.6 }); if (m) this.carro({ x: -18, z: -11, g: 0.6, espera: 4 }); } if (i === 2 && !m) this.carro({ x: 17, z: -11, g: -0.6, espera: 2 });
    this.J.hud.aviso(['Vienen a quemar las naves', '¡Carros de guerra!', 'Tercera oleada', 'Su última carga'][i], 2.4); if (i === 1) { this.J.hud.dialogo([['Euríloco', '¡Carros! ¡Nos van a pasar por encima!', 2.4], ['Odiseo', '¡Coged las lanzas! A un caballo sí se le para.', 2.8]]); this.tEn = 2.2; this.cuerno(-16, -12, 0.95); } this.J.son.toca('tambor', { vol: 0.8, tono: 0.7 });
  }
  paso11(dt) {
    const { J } = this, ju = J.jug, T = J.tropa; this.tOla -= dt; if (this.ola < 4 && (this.tOla <= 0 || (this.ola > 0 && this.vivos() <= 1 && this.tOla > 3))) { if (this.tOla > 3) this.tOla = 2.5; if (this.tOla <= 0) { if (this.ola && J.hito?.ola !== this.ola) this.logra(['', 'los carros de guerra', 'tercera oleada', 'la última carga'][this.ola], { ola: this.ola }); this.oleada(this.ola++); this.tOla = 38; } }
    for (const n of this.naves) {
      if (n.perdida) continue; const D = (p) => Math.hypot(Math.max(0, Math.abs(p.x - n.x) - 1.2), Math.max(0, Math.abs(p.z - n.z) - 5.4)); let te = null; for (const g of J.guardias) if (g.vivo && g.tea && D(g.p) < 2.3) te = g; if (te && !n.arde) { const libre = Math.hypot(te.p.x - ju.p.x, te.p.z - ju.p.z) > 2.4; n.lumbre += dt * (libre ? 0.42 : 0.12); if (!n.grito) { n.grito = true; J.hud.aviso(`¡Una tea en ${n.n}!`, 2); } if (n.lumbre >= 1) { te.op.radio = 14; this.incendia(n); } } else if (!n.arde) { n.lumbre = Math.max(0, n.lumbre - dt * 0.3); if (!n.lumbre) n.grito = false; }
      if (n.arde) { let k = 0; const o = T.orden; for (const g of T.l) if (g.vivo && g.tMal <= 0 && D(g.p) < 4 && !T.acosado(g) && (o.L?.nave === n || !g.bl)) k++; n.agua = (n.agua || 0) + dt * Math.min(3, k) * 0.055; n.vida -= dt / 42; if (n.agua >= 1) { n.agua = 0; this.apaga(n); } else if (n.vida <= 0) { n.perdida = true; n.vida = 0; J.cuenta.naves = (J.cuenta.naves || 0) + 1; for (const f of n.fuegos) f.tam *= 1.5; J.M.fuego.refresca(); J.hud.aviso(`Se ha perdido ${n.n}`, 3); J.son.toca('cuerpo', { x: n.x, y: 0, z: n.z, vol: 1, tono: 0.6, ref: 14, max: 120 }); T.anima(-0.2); this.interactua(); if (this.naves.every((q) => q.perdida)) this.pierde(); } } else n.agua = 0; }
    if ((this.tTx -= dt) <= 0) { this.tTx = 0.4; this.texto(); }
    if (this.paso_ === 0 && this.ola >= 4 && this.tOla < 37 && this.vivos() === 0 && !this.naves.some((n) => n.arde && !n.perdida)) { this.paso_ = 1; this.logra('las naves aguantan', { ola: 4, cine: 'eufemo' }); T.tFiesta = 3; T.anima(0.2); J.son.toca('cuerno', { vol: 0.8, tono: 1.12 }); J.hud.dialogo([['Euríloco', 'Se retiran. ¡Las naves aguantan!', 2.2], ['Odiseo', 'No se retiran. Esperan a alguien.', 2.6]]); J.luego(5, () => { if (J.jug.vivo && this.fase === 11) this.aEufemo(); }); this.texto(); }
  }
  pierde() { const { J } = this; J.hud.aviso('Sin naves no hay vuelta a casa', 3); J.luego(1.4, () => { if (J.jug.vivo) { J.jug.tInv = 0; J.jug.bloquea = false; J.jug.hiere(999, null, 'caida'); } }); }

  // --- 4. Eufemo: primero en el carro, después a pie
  aEufemo() { const { J } = this; J.ent.enJuego = false; J.cine.empieza(llegaEufemo(J, this), () => { J.guion.borra(); this.prepara(12); J.hud.rotulo(...TITULO[12], 3.8); J.entraJuego(); }); }
  ini12(h) {
    const { J } = this, e = this.etJefe; if (h?.cine) { this.alMar(); return; } if (e < 1) { const as = Math.min(2, h?.as || 0), c = new Cuadriga(J, { x: 0.6, z: -8, g: 0, clave: 'jefe', espera: as ? 0.5 : 3, heridas: as }); J.carros.push(c); this.tEn = 0; this.tAs = 0; this.tDa = 0; this.tTi = 9; this.nF = 0; c.lan.titulo = 'Eufemo, jefe de los cícones'; c.lan.alPasar = (n) => this.faseJefe(n);
      J.jefe = { quien: c.lan, titulo: 'La cuadriga de bronce', k: { vida: 3 }, get vida() { return 3 - c.heridas; }, estado: 'carro', vivo: true, p: c.p, ojos: () => c.lan.ojos() }; if (as) this.asalto(as, true); else J.hud.subtitulo('Euríloco', '¡Va cubierto de bronce! ¡Las lanzas resbalan! ¡Al muro!', 3.2);
      c.espera = () => (!c.heridas && !J.tropa.orden.muro && this.tAs < 14) || (this.vivos('k') > 1 && this.tAs < 18); c.alHerir = (n) => this.asalto(n);
      c.alCaer = () => { J.jefe = c.lan; J.hud.pasos(null); this.etJefe = Math.max(1, this.etJefe); this.paso_ = 1; J.logra({ et: this.etJefe, n: 'Eufemo, a pie' }); J.hud.olvida(); J.luego(2.2, () => { J.hud.subtitulo('Eufemo', '¡A pie, entonces! ¡Ven tú solo!', 2.6); J.hud.pista('embiste'); }); this.texto(); }; }
    else { const [b] = this.nace([{ tipo: 'eufemo', x: 0, z: 2, clave: 'jefe' }]); J.jefe = b; for (let i = 1; i < e; i++) b.cambia(); b.alPasar = (n) => this.faseJefe(n); this.paso_ = 1; if (e > 1) J.luego(0.3, () => this.faseJefe(Math.min(3, e), true)); }
  }
  // Cada lanzada que entra: descanso, refuerzos y los de a pie, que vienen a romper el muro antes de la siguiente carga
  asalto(n, otra = false) {
    const { J } = this, T = J.tropa; this.tAs = 0; this.tTi = 5; if (!otra) { J.logra({ et: 0, as: n, n: n === 1 ? 'el primer caballo ha caído' : 'solo quedan los del yugo' }); J.jug.vino = Math.min(4, J.jug.vino + 1); } if (T.nm < 3) { T.refuerza(0.6, 30); T.reparte(); J.hud.aviso('Vienen más de los tuyos desde las naves', 2); }
    J.luego(otra ? 1 : 2.4, () => { if (!this.cua) return; this.cuerno(0, -14, 0.75); J.hud.subtitulo('Eufemo', n === 1 ? '¡Cícones! ¡Abridme ese muro!' : '¡Todos a una! ¡Que no quede un escudo en pie!', 2.6); this.nace(n === 1 ? [{ tipo: 'ciconE', x: -20, z: 0, clave: 'k' }, { tipo: 'ciconL', x: 21, z: 2, clave: 'k' }, { tipo: 'ciconE', x: 13, z: -5.6, clave: 'k' }] : [{ tipo: 'ciconL', x: -20, z: 0, clave: 'k' }, { tipo: 'ciconE', x: 21, z: 2, clave: 'k' }, { tipo: 'ciconV', x: -13, z: -5.6, clave: 'k' }, ...(this.baja(0, 1) ? [{ tipo: 'ciconL', x: 13, z: -5.6, clave: 'k' }] : [])]); });
  }
  // Los tres pasos, a la vista: formar, aguantar y lancear
  pasos12(c) {
    const { J } = this, ju = J.jug, o = J.tropa.orden, q = c.puesto(), tac = J.ent.modo === 'tactil'; let n = 0, t, u = 0; if (c.nFalla !== this.nF) { this.nF = c.nFalla; this.tTi = 5; }
    if (c.estado === 'tropieza') return null; if (c.abierta || c.estado === 'recula' || c.estado === 'pasa') { n = 2; t = 'Suelta el escudo y dale con {atacar} al caballo de este lado'; } else if (c.estado === 'traba') { n = 1; t = '¡No sueltes {apuntar}!'; u = c.pres; } else if (!o.muro) t = tac ? 'Toca {silbar} y luego la arena, delante de ti' : 'Pulsa {silbar}, apunta a la arena y {atacar}'; else if (q === 1) { n = 1; t = 'Te han dejado el centro: ponte en el hueco'; } else if (q === 2) { n = 1; t = 'Mantén {apuntar}, de cara a la cuadriga'; } else { n = 1; t = c.muro().length > 1 ? 'Quieto. Que venga ella' : 'Se están colocando a tu lado'; }
    return { n, t, u, fijo: c.abierta || c.estado === 'traba', tit: this.tTi > 0 ? 'Solo cae con el muro de escudos' : '' };
  }
  enMuro12(dt) {
    const c = this.cua, { J } = this, ju = J.jug, o = J.tropa.orden; this.tAs += dt; this.tDa -= dt; this.tTi -= dt; if (!c) return; J.hud.pasos(J.bloqueo ? null : this.pasos12(c)); if (!o.muro || !ju.vivo) return; const q = c.puesto(); if (q < 2) return;
    if (ju.bloquea) { const k = 1 - Math.exp(-3 * dt); ju.p.x += (o.x - ju.p.x) * k; ju.p.z += (o.z - ju.p.z) * k; } // hombro con hombro
    const cerca = J.guardias.some((g) => g.vivo && !g.montado && Math.hypot(g.p.x - ju.p.x, g.p.z - ju.p.z) < 4.5); if (ju.arma !== 'lanza' && !ju.at && this.tDa <= 0 && (c.trabada || !cerca)) { this.tDa = c.trabada ? 0.5 : 5; ju.coge(); if (!this.cogio) J.hud.subtitulo('Euríloco', 'Toma una lanza. Espera a que enseñe el costado.', 2.8); this.cogio = true; }
  }
  faseJefe(n, otra = false) {
    const { J } = this; if (n < 4) this.etJefe = n; if (n < 4 && !otra) { if (this.paso_ === 1) J.logra({ et: n, n: n === 2 ? 'el círculo se cierra' : 'el último asalto' }); J.jug.vino = Math.min(4, J.jug.vino + 1); J.tropa.anima(0.15); } J.hud.olvida(); if (n === 2) { this.cuerno(0, -14, 0.75); J.hud.subtitulo('Eufemo', '¡Cícones! ¡Cerrad el círculo!', 2.4); this.nace([{ tipo: 'ciconE', x: -20, z: 0, clave: 'k' }, { tipo: 'ciconL', x: 21, z: 2, clave: 'k' }, { tipo: 'ciconV', x: -18, z: -9, clave: 'k' }]); } if (n === 3) { J.hud.subtitulo('Eufemo', '¡No saldrás de esta playa!', 2.4); J.jug.tiembla(0.08); this.cuerno(0, -14, 0.65); this.nace([{ tipo: 'ciconO', x: 4, z: -13, clave: 'k' }, ...(this.baja(0, 1) ? [{ tipo: 'ciconV', x: 18, z: -9, clave: 'k' }] : [])]); } if (n === 4) J.hud.pista('remata'); this.texto();
  }
  paso12(dt) { const { J } = this; if (this.paso_ === 0) this.enMuro12(dt); if (this.paso_ === 1 && J.jefe && !J.jefe.vivo) { this.paso_ = 2; J.hud.objetivo('', ''); J.logra({ et: 3, cine: 'loma', n: 'Eufemo ha caído' }); J.luego(0.5, () => this.barre()); J.luego(3, () => this.alMar()); } }
  alMar() { const { J } = this; J.ent.enJuego = false; J.cine.empieza(laLoma(J, this), () => { J.guion.borra(); this.prepara(13); J.hud.rotulo(...TITULO[13], 3.8); J.entraJuego(); }); }

  // --- 5. al mar: ya no se gana, se escapa
  ini13(h, p) { (this.ret ||= new Retirada(this)).ini(h, p); }
  paso13(dt) { this.ret.paso(dt); }
  get turnos() { return this.fase === 13 ? this.ret?.turnos : 0; } // cuántos hieren a la vez a Odiseo
  get finDe() { return this.fase === 13 ? this.ret?.finDe : null; }
  embarca() { const { J } = this; this.ret.embarca(); this.paso_ = 4; this.g.usables = []; J.hud.objetivo('', ''); J.cuenta.ismaro = true; J.punto(14, { cine: 1 }); J.ent.enJuego = false; J.cine.empieza(zarpan(J, this), () => J.victoria()); }

  // ------------------------------------------------------------ lo que se toca
  interactua() {
    const { J } = this, { M } = J, U = this.g.usables = [], ju = J.jug, A = M.ariete;
    if (this.fase === 11 || this.fase === 12) for (const h of this.lz || []) U.push({ x: h.x, y: h.y + 1, z: h.z, r: 2.3, texto: 'Coger una lanza', ok: () => h.n > 0 && ju.arma !== 'lanza', haz: () => this.coge(h) });
    if (this.fase === 9 && (this.paso_ === 1 || this.paso_ === 2)) { const q = { x: 0, y: 1, z: A.z, r: 4.6, texto: 'Empujar el ariete', mant: 60, guarda: true, faena: this.alAriete(), ok: () => { q.z = A.z + 3.2; q.y = ju.p.y + 1; return this.paso_ < 3 && Math.abs(ju.p.x) < 2.6 && ju.p.z > A.z + 1.9; }, empieza: () => { this.dz = ju.p.z - A.z; }, mientras: (p, dt) => { this.arrima = 0.15; if (Math.abs(A.v) > 0.02) { ju.p.z += A.v * dt; ju.p.y = this.y(ju.p.x, ju.p.z); ju.bob = 0.4; } J.usoP = this.paso_ === 2 ? this.emp : limita((12 - A.z) / (12 - PUERTA)); }, haz() { } }; U.push(q); }
    if (this.fase === 10) { M.lotes.forEach((l, i) => U.push({ x: l.x, y: l.y + 1, z: l.z, r: 2.3, texto: 'Cargar ' + BOTIN[i], mant: 1.7, cola: 0.5, faena: this.carga(l), mientras: (p) => this.alza(l, p, 0), suelta: () => { if (l.on) { l.g.position.set(l.x, l.y, l.z); J.son.toca('cuerpo', { vol: 0.3, tono: 1.3 }); } }, ok: () => l.on, traba: () => (J.guardias.some((g) => g.vivo && Math.hypot(g.p.x - l.x, g.p.z - l.z) < 6 && Math.abs(g.p.y - l.y) < 1.5) ? 'Antes, despeja el almacén' : null), haz: () => this.saquea(i) })); const c = M.corral.puerta; U.push({ x: c.x, y: 1, z: c.z - 0.6, r: 2.1, texto: 'Abrir el corral', mant: 1.9, cola: 0.4, guarda: true, faena: this.lazo(), empieza: () => { this.vL = -1; }, mientras: (p, dt, u) => this.sierra(u), ok: () => !this.libres, haz: () => { hebras(J, u0(this), 20, 2.4); J.son.toca('arco_suelta', { vol: 0.8, tono: 0.6 }); this.libera(); } }); if (this.paso_ === 0) for (const r of this.casas) r.usables(U); if (this.paso_ === 1 && this.mar) U.push({ x: 0, y: this.mar.p.y + 1, z: this.mar.p.z, r: 2.6, texto: 'Hablar con el sacerdote', ok: () => true, haz: () => this.perdona() }); }
    if (this.fase === 11) for (const n of this.naves) for (const z of [-3.6, 0.4]) U.push({ x: n.x, y: this.y(n.x, n.z + z) + 1, z: n.z + z, r: 3.4, texto: 'Apagar el fuego', mant: CUBO * 2, guarda: true, faena: this.cubos(n, z), empieza: () => { this.vC = -1; }, mientras: (p, dt, u) => { const v = Math.floor(u.t / CUBO - 0.47); if (v !== this.vC) { this.vC = v; if (v >= 0) cubazo(J); } }, ok: () => n.arde && !n.perdida, haz: () => this.apaga(n) });
    if (this.fase === 13) this.ret.usables(U);
  }
  // El hacha también abre las casas
  astilla(d) { return this.fase === 10 && this.paso_ === 0 && this.casas.some((r) => r.hachazo(d)); }
  // ------------------------------------------------------------ las manos en cada faena
  alAriete() { const { J } = this, A = J.M.ariete, ju = J.jug, lado = () => { const x = limita(ju.p.x, -0.62, 0.62); return Math.abs(x) < 0.45 ? (x < 0 ? -0.45 : 0.45) : x; }, en = (x) => { const v = A.g.localToWorld(_v.set(x, 1.41, 2.75)); return [v.x, v.y, v.z]; }; return { tipo: 'agarra', pie: true, gesto: 'cerrada', sitio: () => ({ x: lado(), z: A.g.localToWorld(_v.set(0, 1.4, 2.75)).z + 0.56 }), mira: () => ({ x: ju.p.x, y: ju.p.y + 1.30, z: A.z + 0.6 }), manos: () => [en(ju.p.x - 0.21), en(ju.p.x + 0.21)], eje: () => [[1, 0, 0], [-1, 0, 0]], avance: () => 0.04 + 0.09 * this.empellon(1) }; }
  // El botín: se agacha, lo abraza, lo levanta y se lo echa al hombro
  carga(l) { const { J } = this, ju = J.jug; let n = null; const der = () => [-Math.cos(ju.g), Math.sin(ju.g)]; return { tipo: 'agarra', gesto: 'abarca', max: 0.50, baja: (p, fin) => 0.72 * (1 - suave(0.35, 0.95, p)) * (1 - fin), sitio: () => { if (!n) { const dx = ju.p.x - l.x, dz = ju.p.z - l.z, d = Math.hypot(dx, dz) || 1; n = [dx / d, dz / d]; } return { x: l.x + n[0] * 0.86, z: l.z + n[1] * 0.86 }; }, mira: () => { const p = l.g.position; return { x: mezcla(p.x, ju.p.x + Math.sin(ju.g), 0.3), y: Math.min(p.y + l.asa[1] + 0.25, ju.p.y + 1.32), z: mezcla(p.z, ju.p.z + Math.cos(ju.g), 0.3) }; }, manos: () => { const p = l.g.position, [x, z] = der(), [w, h] = l.asa, s = Math.sin(ju.g) * 0.06, k = Math.cos(ju.g) * 0.06; return [[p.x - x * w - s, p.y + h + 0.02, p.z - z * w - k], [p.x + x * w - s, p.y + h, p.z + z * w - k]]; }, eje: () => { const s = Math.sin(ju.g), k = Math.cos(ju.g); return [[s * 0.5, 0.85, k * 0.5], [s * 0.5, 0.85, k * 0.5]]; }, cola: (f) => this.alza(l, 1, f), acaba: () => { l.g.visible = false; n = null; } }; }
  alza(l, p, fin) { const { J } = this, ju = J.jug, s = Math.sin(ju.g), k = Math.cos(ju.g), a = suave(0.35, 1, p), b = suave(0, 1, fin), y1 = ju.p.y + 1.10 - l.asa[1] + 0.03 * Math.sin(J.t * 9) * a, d = 0.74; if (a > 0 && !l.oye) { l.oye = true; J.son.toca('grunido', { vol: 0.22, tono: 0.85 }); J.son.toca('crujido', { vol: 0.3, tono: 1.2 }); J.fx.polvo(l.x, l.y + 0.1, l.z, 6, 0.5); } if (!a) l.oye = false; l.g.position.set(mezcla(l.x, ju.p.x + s * d, a) + (-k * 1.5 - s * 0.7) * b, mezcla(l.y, y1, a) + 0.75 * b, mezcla(l.z, ju.p.z + k * d, a) + (s * 1.5 - k * 0.7) * b); }
  // El lazo que cierra el corral: una mano en la estaca, el puñal en la soga
  lazo() { const P = u0(this), ju = this.J.jug; void ju; return { tipo: 'corta', pie: true, hoja: [-0.42, 0.62, 0.62], punto: () => P, izq: () => ({ p: { x: P.x - 0.02, y: P.y + 0.20, z: P.z - 0.24 }, e: [0, 1, 0] }), baja: () => 0.16, sitio: () => ({ x: P.x - 0.62, z: P.z - 0.02 }), mira: () => ({ x: P.x, y: P.y + 0.05, z: P.z - 0.04 }) }; }
  sierra(u) { const { J } = this, v = Math.floor(u.t * VAIVEN / PI); if (v !== this.vL) { this.vL = v; J.son.toca('cuerda', { vol: 0.5, tono: 1.5 + 0.25 * (v % 2) }); hebras(J, u0(this), 3, 0.9); } }
  // Cubos de agua contra la nave que arde
  cubos(n, z) { const ju = this.J.jug; return { tipo: 'agua', pie: true, sitio: () => { const s = ju.p.x < n.x ? -1 : 1; return { x: n.x + s * 2.35, z: limita(ju.p.z, n.z + z - 2.6, n.z + z + 2.6) }; }, mira: () => ({ x: n.x, y: this.y(n.x, n.z) + 1.30, z: ju.p.z }) }; }
  lugares() {
    const { J } = this, l = [], f = this.fase, A = J.M.ariete; if (f === 9 && (this.paso_ === 1 || this.paso_ === 2)) { const z = A.z + 3.36; l.push({ x: 0, y: this.y(0, A.z) + 1.5, z: A.z, sx: 0, sz: z, sy: this.y(0, z), r: 3.2, g: PI, nombre: 'Empujar el ariete', corto: 'Empujad', empuja: true, movil: A, voz: 'ariete' }); }
    if (f === 11) for (const n of this.naves) if (!n.perdida) l.push({ x: n.x, y: this.y(n.x, n.z) + 2.4, z: n.z - 2, sx: n.x + (n.x < 0 ? 2.6 : -2.6), sz: n.z - 7, sy: this.y(n.x, n.z - 7), r: 3, g: PI, nombre: n.arde ? 'Apagar ' + n.n : 'Defender ' + n.n, corto: n.arde ? 'Apagad' : 'Defended', nave: n });
    if (this.cua) l.push({ x: MURO12[0], y: this.y(...MURO12) + 0.5, z: MURO12[1], sx: MURO12[0], sz: MURO12[1], sy: this.y(...MURO12), r: 3.4, g: PI, nombre: 'Muro de escudos', corto: 'Tu sitio', muro: true });
    return f === 13 ? this.ret.lugares(l) : l;
  }
  texto() {
    const { J } = this, h = J.hud, f = this.fase, p = this.paso_, A = J.M.ariete;
    if (f === 9) p === 0 ? h.objetivo('Despeja el llano', `Quedan ${this.vivos('a')}`) : p === 1 ? h.objetivo('Lleva el ariete a la puerta', this.freno ? 'Quítales de encima a los que empujan' : A.v < -0.05 ? `Faltan ${Math.max(1, Math.round(A.z - PUERTA))} pasos` : 'Manda a tus hombres a empujar, o empuja con ellos') : p === 2 ? h.objetivo('Derriba la puerta', this.emp > 0.01 ? `Cede: ${Math.min(99, Math.round(this.emp * 100))} %` : 'Empuja para balancear el tronco') : p === 3 ? h.objetivo('Gana la puerta', `Quedan ${this.vivos('b')}`) : h.objetivo('Entra en Ísmaro', '');
    if (f === 10) { if (p === 0) { const q = this.vivos(), nc = this.casas.filter((r) => r.hecha).length, den = this.casas.find((r) => r.dentro && r.quedan && r.ab); if (den) return h.objetivo(den.k.titulo, `Botín por cargar: ${den.quedan}`); const fal = [this.bot < 3 ? `Almacenes: ${this.bot} de 3` : '', nc < 2 ? `Casas: ${nc} de 2` : '', this.libres ? '' : 'Libera a los cautivos'].filter(Boolean).join(' · '); h.objetivo(fal ? 'Saquea Ísmaro' : 'Acaba con los últimos', fal || `Quedan ${q}`); } else h.objetivo('Habla con el sacerdote', 'A la puerta del templo'); }
    if (f === 11) h.objetivo(p ? 'Las naves aguantan' : 'Defiende las naves', p ? '' : this.naves.map((n, i) => ['Oeste', 'Centro', 'Este'][i] + ': ' + (n.perdida ? 'perdida' : n.arde ? '¡arde!' : Math.round(n.vida * 100) + ' %')).join(' · '));
    if (f === 12 && p < 2) h.objetivo('Derrota a Eufemo', p === 0 ? `Detén su cuadriga: ${['faltan tres lanzadas', 'faltan dos lanzadas', 'falta una lanzada'][Math.min(2, J.carros[0]?.heridas || 0)]}` : J.jefe?.etapa === 4 ? 'Está vencido. Acércate y remátalo.' : this.vivos() > 1 ? 'Que tus hombres contengan a los suyos' : 'Es entre él y tú');
    if (f === 13) this.ret.texto();
  }
  marcas() {
    const { J } = this, l = [], f = this.fase, p = this.paso_, A = J.M.ariete, gs = (c, color = '#c4553c') => { for (const g of J.guardias) if (g.vivo && (!c || g.clave === c)) l.push({ x: g.p.x, y: g.ojos() + 0.75, z: g.p.z, color, sec: true }); };
    if (f === 9) { if (p === 0) gs('a'); else if (p < 3) { l.push({ x: 0, y: this.y(0, A.z) + 3, z: A.z }); gs(p === 2 ? 't' : 'm'); } else if (p === 3) gs('b'); else l.push({ x: 0, y: 2, z: -24 }); }
    if (f === 10) { if (p === 0) { for (const q of J.M.lotes) if (q.on) l.push({ x: q.x, y: q.y + 1.9, z: q.z }); if (!this.libres) l.push({ x: 18.4, y: 2.6, z: -28.6 }); for (const r of this.casas) if (!r.hecha) { if (r.dentro) l.length = 0; r.marcas(l); if (r.dentro) break; } /* las tres más próximas bastan */ if (l.length > 3 && !this.casas.some((q) => q.dentro)) { const q = J.jug.p; l.sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z)); l.length = 3; } if (this.vivos() < 4 || (this.bot === 3 && this.libres)) gs(); } else if (this.mar) l.push({ x: 0, y: this.mar.p.y + 2.3, z: this.mar.p.z }); }
    if (f === 11) { for (const n of this.naves) if (!n.perdida) l.push({ x: n.x, y: this.y(n.x, n.z) + 3.6, z: n.z - 2, color: n.arde ? '#ff5a30' : n.lumbre > 0 ? '#e08a3c' : '#ece3d0' }); for (const c of J.carros) if (c.activo && !fueraDe(c)) l.push({ ...sobre(c), color: '#c4553c', sec: true, tiro: c.queda }); this.marcaHaces(l); for (const g of J.guardias) if (g.vivo && g.tea) l.push({ x: g.p.x, y: g.ojos() + 0.75, z: g.p.z, color: '#ff8a3c', sec: true }); }
    if (f === 12) { const c = J.carros[0], o = J.tropa.orden; if (c?.activo) { const q = c.flanco; if (q) l.push({ x: q.x, y: q.y + 0.9, z: q.z, color: '#ffd27a', txt: '¡Aquí!' }); else { l.push({ ...sobre(c), color: '#c4553c', sec: true, tiro: c.queda }); if (!o.muro) l.push({ x: MURO12[0], y: this.y(...MURO12) + 1.3, z: MURO12[1], txt: 'Muro aquí' }); else if (c.puesto() === 1) l.push({ x: o.x, y: o.y + 1.5, z: o.z, txt: 'Tu sitio' }); } gs('k'); } else if (J.jefe?.vivo) l.push({ x: J.jefe.p.x, y: J.jefe.ojos() + 0.8, z: J.jefe.p.z, color: '#c4553c' }); }
    return f === 13 ? this.ret.marcas(l) : l;
  }
  marcaHaces(l) { const { J } = this, ju = J.jug; if (ju.arma === 'lanza' || !this.lz || !J.carros.some((c) => c.activo)) return; const h = this.lz.filter((q) => q.n > 0).sort((a, b) => Math.hypot(a.x - ju.p.x, a.z - ju.p.z) - Math.hypot(b.x - ju.p.x, b.z - ju.p.z))[0]; if (h) l.push({ x: h.x, y: h.y + 2.5, z: h.z, color: '#ffd27a', txt: 'Lanzas' }); }
  medidor() { return this.fase !== 10 || this.J.cine.activa ? null : this.casas.map((r) => r.medidor()).find(Boolean) || null; }
  casaAbierta() { this.interactua(); this.texto(); }
  alCaer(g) { this.texto(); if (g.k.duro) this.J.frena(0.16); }
  paso(dt) {
    const { J } = this; this.t += dt; this['paso' + this.fase](dt); let v = 0; for (let i = J.carros.length - 1; i >= 0; i--) { const c = J.carros[i]; c.paso(dt); if (c.quitado) J.carros.splice(i, 1); else v += c.vol; } const A = J.M.ariete, cam = J.cam.position; if (this.fase === 9) v += Math.min(1, Math.abs(A.v)) * 0.9 / (1 + (Math.hypot(cam.x, cam.z - A.z) / 7) ** 2); if (Math.abs(v - (this.vRu ?? 0)) > 0.03) { this.vRu = v; J.son.bucle('ruedas', limita(v)); }
    for (const r of this.casas) r.paso(dt); penumbra(J, this.casas);
    this.reserva(dt); if (this.fase === 11 || this.fase === 12) this.ensena(dt);
  }
}
const fueraDe = (c) => c.p.x < CAMPO.x0 - 3 || c.p.x > CAMPO.x1 + 3; void TERRAZA;
const sobre = (c) => { const g = c.va(c.auriga) ? c.auriga : c.lan; return { x: g.p.x, y: g.ojos() + 0.8, z: g.p.z }; }; // dónde va la marca de un carro
const _v = new THREE.Vector3(), u0 = () => ({ x: 18.29, y: 1.13, z: -27.66, tx: 0, ty: 0, tz: 1 });
