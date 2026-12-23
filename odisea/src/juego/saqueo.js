// Canto tercero: Ísmaro. Se entra a golpe de ariete, se saquea, y al alba los cícones vuelven con carros.
// Mismo trato con el guion que la guerra de Troya (guerra.js): fases 9 a 13.
import { Guardia } from './guardia.js';
import { Comandante } from './comandante.js';
import { Figurante } from './figurante.js';
import { CarroGuerra, CAMPO } from './carros.js';
import { retiraCuerpos } from './guerra.js';
import { desembarco, maron, banquete, llegaEufemo, laLoma, zarpan } from './cine3.js';
import { limita, mezcla, suave, acerca } from '../nucleo/mates.js';
import { NIVEL, TERRAZA } from '../mundo/ismaro.js';
import { L2 } from '../mundo/nave.js';

const PI = Math.PI, PUERTA = -16.05, FIN_ARIETE = -13.0, AGUA = 59.6;
const TITULO = { 9: ['El desembarco', 'Ísmaro, tierra de los cícones'], 10: ['Ísmaro', 'La ciudad es vuestra'], 11: ['Las naves', 'El alba, entre la niebla'], 12: ['El jefe de los cícones', 'Eufemo, hijo de Treceno'], 13: ['Al mar', 'La tarde se acaba'] };
const CIELO = { 9: 'egeo', 10: 'egeo', 11: 'bruma', 12: 'tarde', 13: 'ocaso' }, BOTIN = ['el vino', 'el grano', 'el bronce'], NAVE = ['la nave del oeste', 'la nave de Odiseo', 'la nave del este'];

export class Saqueo {
  constructor(J, guion) {
    this.J = J; this.g = guion; this.fase = 0; this.etJefe = 0; const { M } = J, A = M.ariete; A.v = 0; A.col = J.mundos[3].col.caja(0, A.z, 1.15, 2.7, -1, 2.3, 0, {}); this.naves = M.barcas.map((b, i) => ({ b, i, x: b.x, y: b.y, z: b.z, vida: 1, arde: false, lumbre: 0, perdida: false, fuegos: [], n: NAVE[i], cx: b.col.map((c) => [c.cx, c.cz]) }));
  }
  get activa() { return this.fase >= 9; }
  y(x, z) { return this.J.M.altura(x, z); }

  // ------------------------------------------------------------ el decorado
  entra(mom = 'egeo') { const { J } = this, { M } = J; J.batalla = true; document.body.classList.add('batalla'); J.dentro = false; J.adentro = null; this.cielo(mom); M.ceniza.meta = 0; M.fuego.espeso(false); J.fx.dia = true; J.jug.escudo = true; M.flota.visible = true; }
  cielo(mom) { const { J } = this, { M } = J, n = mom === 'noche'; J.noche = n; M.uHorno.value = n ? 1 : 0; M.cielo.pon(mom); if (mom === 'tarde') M.cielo.exposicion *= 1.28; M.cielo.radioSombra(J.cal.radioSombra); }
  sale() { const { J } = this; J.batalla = false; this.fase = 0; this.etJefe = 0; document.body.classList.remove('batalla'); J.tropa?.vacia(); J.ordenes?.limpia(); this.quitaCarros(); this.apagaNaves(); J.fx.dia = false; J.jug.escudo = false; }
  quitaCarros() { for (const c of this.J.carros) c.quita(); this.J.carros.length = 0; }
  luces(l) { const { J } = this; J.horno.varias(J.M.T.antorchas.map((a) => [a.luz, l.includes(a)])); }
  puerta(a) { this.aP = a; for (const h of this.J.M.hojas) { h.g.rotation.y = -h.s * a; h.col.activa = a < 0.35; } }
  corral(a) { const c = this.J.M.corral; c.g.rotation.y = a * 1.75; c.col.activa = a < 0.2; }
  ariete(z, repasa = true) { const { J } = this, A = J.M.ariete, d = z - A.z; A.z = z; A.g.position.set(0, this.y(0, z), z); A.g.rotation.x = Math.atan2(this.y(0, z - 1.5) - this.y(0, z + 1.5), 3) * 1; for (const r of A.ruedas) r.rotation.x += d / 0.44; J.col.mueve(A.col, 0, z); if (repasa && Math.abs(z - (this.zNav ?? 99)) > 0.5) { const a = Math.min(z, this.zNav ?? z) - 4, b = Math.max(z, this.zNav ?? z) + 4; this.zNav = z; J.nav.repasa(-3, 3, a, b, this.isla || 0); } }
  // Una nave en la arena (u = 0) o ya a flote (u = 1)
  nave(n, u) {
    const { J } = this, z = mezcla(n.z, AGUA, u), dz = z - n.z; n.u = u; n.b.g.position.set(n.x, mezcla(n.y, NIVEL - 0.42, suave(0.25, 1, u)) + (u >= 1 ? Math.sin(J.t * 1.1) * 0.05 : 0), z); n.b.g.rotation.x = mezcla(0.052, 0, suave(0.2, 0.9, u)); if (Math.abs(dz - (n.dc ?? 0)) > 0.3 || (u === 0 && n.dc)) { const a = n.z + (n.dc ?? 0), b = z; n.dc = dz; n.b.col.forEach((c, i) => J.col.mueve(c, n.cx[i][0], n.cx[i][1] + dz)); J.nav.repasa(n.x - 3, n.x + 3, Math.min(a, b) - L2 - 1.5, Math.max(a, b) + L2 + 1.5, this.isla || 0); }
  }
  apagaNaves() { const { J } = this, F = J.M.fuego.lista; for (const n of this.naves) { for (const f of n.fuegos) { const i = F.indexOf(f); if (i >= 0) F.splice(i, 1); } n.fuegos = []; n.arde = n.perdida = false; n.vida = 1; n.lumbre = 0; n.grito = false; this.nave(n, 0); } J.M.fuego.refresca(); }
  incendia(n) { const { J } = this; if (n.arde) return; n.arde = true; const F = J.M.fuego.lista; [[-0.35, -2.6, 0.95], [0.4, 0.6, 1.15], [-0.2, 3.2, 0.8]].forEach(([a, b, t]) => { const f = { x: n.x + a, y: n.b.g.position.y + 1.05, z: n.z + b, tam: t, tipo: 'nave', luz: { on: true }, enc: 0 }; n.fuegos.push(f); F.push(f); }); J.M.fuego.refresca(); J.son.toca('encender', { x: n.x, y: 1, z: n.z, vol: 1, ref: 14, max: 120 }); J.son.toca('alerta', { vol: 0.5 }); J.hud.subtitulo('Polites', n.i === 1 ? '¡Fuego en nuestra nave!' : `¡Arde ${n.n}!`, 2.4); this.interactua(); }
  apaga(n) { const { J } = this; n.arde = false; n.lumbre = 0; n.grito = false; for (const f of n.fuegos) f.luz.on = false; const l = n.fuegos; n.fuegos = []; J.luego(1.2, () => { const F = J.M.fuego.lista; for (const f of l) { const i = F.indexOf(f); if (i >= 0) F.splice(i, 1); } J.M.fuego.refresca(); }); J.son.toca('apagar', { x: n.x, y: 0, z: n.z, vol: 1, ref: 10, max: 90 }); J.hud.aviso('Fuego apagado', 1.6); J.tropa.anima(0.06); this.interactua(); }

  // ------------------------------------------------------------ fases
  // seguido=true: se llega andando desde la anterior; si no, se reparte todo en su sitio
  prepara(f, seguido = false) {
    const { J } = this, { M } = J, ju = J.jug, T = J.tropa; this.fase = f; this.g.fase = f; this.t = 0; this.paso_ = 0; this.g.usables = []; this.emp = 0; this.mas = 0; this.arrima = 0; this.tFle = 0; this.tTx = 0; if (f !== 12) this.etJefe = 0;
    if (!seguido) {
      this.decora(f); T.vacia(); T.bronce = f > 10 ? 1.2 : 1; J.ordenes.limpia(); const v = J.arma0; ju.nuevo(); if (v) ju.arma = v; ju.escudo = true; ju.vino = f > 10 ? 4 : 3; ju.flechas = f > 9 ? 18 : 14; T.tope = J.cal.rango < 1 ? 5 : 6;
      const [x, z] = { 9: [0.8, 30.5], 10: [0.4, -23.4], 11: [0.6, 29.5], 12: [0.4, 19.5], 13: [0.6, 14.5] }[f], y = this.y(x, z); ju.coloca(x, y, z, PI); T.refuerza(x, z + 2.4); if (f > 10) this.sumaLibres(x, z + 3); T.coloca(x, z, PI); this.isla = J.nav.isla(x, z); this.zNav = M.ariete.z;
    }
    J.punto(f); J.ambiente(); this['ini' + f](); this.interactua(); this.texto(); J.son.estado('combate');
  }
  // Puerta, ariete, naves, almacenes y luces como tocan al empezar la fase
  decora(f) {
    const { J } = this, { M } = J; this.fase = f; this.entra(CIELO[f]); this.quitaCarros(); this.isla = 0; this.apagaNaves(); this.puerta(f > 9 ? 1.5 : 0); this.zNav = undefined; this.ariete(f > 9 ? FIN_ARIETE : 12, false); M.ariete.tronco.position.z = 0; M.ariete.v = 0; this.corral(f > 10 ? 1 : 0); M.lotes.forEach((l) => { l.g.visible = f <= 10; l.col.activa = f <= 10; l.on = f <= 10; }); this.luces(f === 11 ? [M.T.zonas.fogata] : f === 10 ? [M.T.zonas.altar] : []);
    J.nav.repasa(-4, 4, -23, 17); J.nav.repasa(17, 20, -31, -26); for (const l of M.lotes) J.nav.repasa(l.x - 2, l.x + 2, l.z - 2, l.z + 2);
  }
  sumaLibres(x, z) { const n = this.baja(1, 2); for (let i = 0; i < n; i++) this.J.tropa.recluta('liberado', x + i * 1.2 - 0.6, z); }
  sigue(f) { const { J } = this, T = J.tropa, ju = J.jug; ju.vino = Math.min(4, ju.vino + 2); ju.vida = Math.min(100, ju.vida + 45); ju.flechas = Math.max(ju.flechas, Math.min(20, Math.max(ju.flechas, 10) + 4)); if (T.orden.tipo !== 'sigue') J.ordenes.vuelve(false); this.barre(); T.refuerza(ju.p.x, ju.p.z + 5); this.prepara(f, true); J.hud.rotulo(...TITULO[f], 3.8); }
  barre() { const { J } = this; for (const g of [...J.guardias]) if (g.vivo && g.estado !== 'guion') g.recibe(999, J.jug.p.x, J.jug.p.z, { de: J.tropa.l[0] || g, cab: true }); }
  nace(l) {
    const { J } = this, r = []; for (const o of l) { const C = o.tipo === 'eufemo' ? Comandante : Guardia; let h = o.y; if (h === undefined) { const k = J.nav.cerca(o.x, o.z, o.h ?? null, 7); if (k >= 0) { [o.x, o.z] = J.nav.xz(k); h = J.nav.h[k]; } } const g = new C(J, { g: 0, ...o }); g.clave = o.clave; g.p.y = g.sueloEn(o.x, o.z, (h ?? 0) + 0.2); g.coloca(); J.guardias.push(g); r.push(g); if (o.meta) { [g.op.x, g.op.z] = o.meta; g.op.radio = o.radio ?? 10; } } return r;
  }
  carro(o) { const c = new CarroGuerra(this.J, o); this.J.carros.push(c); return c; }
  vivos(c) { let n = 0; for (const g of this.J.guardias) if (g.vivo && (c === undefined || g.clave === c)) n++; return n; }
  baja(a, b) { return this.J.cal.rango < 1 ? a : b; }
  cuerno(x, z, tono = 0.8) { this.J.son.toca('cuerno', { x, y: 6, z, vol: 1, ref: 24, max: 220, tono }); }

  // --- 1. el desembarco: el ariete hasta la puerta
  ini9() {
    const { J } = this, m = this.baja(0, 1); this.nace([{ tipo: 'ciconL', x: -3, z: 4, clave: 'a' }, { tipo: 'ciconE', x: 3.4, z: 3, clave: 'a' }, { tipo: 'ciconV', x: -9.5, z: -5, clave: 'a' }, ...(m ? [{ tipo: 'ciconL', x: 8, z: -2, clave: 'a' }] : [])]); this.nace([-19, -11.5, 11.5, 19].slice(0, m ? 4 : 3).map((x) => ({ tipo: 'ciconA', x, y: 3.9, z: -19.9, clave: 'm', radio: 36 })));
    J.luego(1.5, () => J.hud.dialogo([['Euríloco', 'Ya nos han visto. Están cerrando la puerta.', 2.6], ['Odiseo', 'Para eso trajimos el carnero. Despejad el llano.', 2.8]])); J.luego(8, () => J.hud.pista('escudo'));
  }
  paso9(dt) {
    const { J } = this, A = J.M.ariete, T = J.tropa, O = T.orden; if (this.paso_ === 0 && this.vivos('a') <= 1) { this.paso_ = 1; this.t = 0; J.hud.subtitulo('Odiseo', '¡Al ariete! ¡Los hombros a la viga!', 2.4); J.hud.pista('ariete'); this.interactua(); this.texto(); }
    if (O.movil === A) { O.z = A.z + 3.55; O.y = this.y(0, O.z); const q = J.ordenes.marca; if (q?.L) { q.z = O.z; q.y = O.y; } J.ordenes.aro.position.set(0, O.y + 0.07, O.z); } let n = 0; if (O.movil === A) for (const g of T.l) if (!g.k.lejos && g.enSitio) n++; this.arrima -= dt; const yo = this.arrima > 0;
    if (this.paso_ === 1) {
      let en = 0; for (const g of J.guardias) if (g.vivo && !g.k.lejos && Math.hypot(g.p.x, g.p.z - A.z) < 5.2) en++; this.freno = en; const v = en ? 0 : Math.min(1.35, n * 0.36 + (yo ? 0.5 : 0)); A.v += limita(-v - A.v, -dt * 1.2, dt * 2.5); if (Math.abs(A.v) > 0.01) { this.ariete(Math.max(PUERTA, A.z + A.v * dt)); if (Math.random() < dt * 0.7) J.son.toca('crujido', { x: 0, y: 1, z: A.z, vol: 0.7, tono: 0.7 }); if (Math.random() < dt * 3) J.fx.polvo((Math.random() < 0.5 ? 1 : -1) * 1.1, this.y(0, A.z), A.z + (Math.random() < 0.5 ? 1.55 : -1.55), 2, 0.5); if (n && Math.random() < dt * 0.35) T.dice('empuja'); }
      if (this.mas === 0 && A.z < 6.5) { this.mas = 1; this.nace([{ tipo: 'ciconE', x: -25, z: -4, clave: 'b' }, { tipo: 'ciconL', x: -25, z: 1, clave: 'b' }, { tipo: 'ciconV', x: -23, z: -9, clave: 'b' }]); this.cuerno(-26, -2); J.hud.aviso('Salen de los olivos', 2); }
      if (this.mas === 1 && A.z < -3.5) { this.mas = 2; this.nace([{ tipo: 'ciconL', x: 26, z: -3, clave: 'b' }, { tipo: 'ciconE', x: 26, z: 2, clave: 'b' }, { tipo: 'ciconL', x: -25, z: -8, clave: 'b' }, ...(this.baja(0, 1) ? [{ tipo: 'ciconE', x: 25, z: -8, clave: 'b' }] : [])]); this.cuerno(26, 0); J.hud.aviso('Vienen por los dos lados', 2); }
      if (A.z <= PUERTA + 0.01) { this.paso_ = 2; A.v = 0; this.fG = 0; this.nace([-1, 1].map((s) => ({ tipo: 'ciconV', x: s * 4.95, y: 6.16, z: -18.6, clave: 't', radio: 20 }))); J.hud.subtitulo('Polites', '¡Arriba, en las torres! ¡Tapaos!', 2.2); this.texto(); } }
    if (this.paso_ === 2) { // se balancea el tronco y golpea
      const w = n * 0.10 + (yo ? 0.20 : 0); if (w) this.fG += dt * (0.18 + w); else this.fG = Math.max(0, this.fG - dt * 0.5); const u = this.fG; A.tronco.position.z = u < 0.8 ? 0.85 * suave(0, 0.8, u) : mezcla(0.85, -0.34, ((u - 0.8) / 0.2) ** 2); if (u >= 1) this.golpe(n, yo); }
    else if (this.paso_ === 3 && A.z < FIN_ARIETE) { A.tronco.position.z = acerca(A.tronco.position.z, 0, 4, dt); this.ariete(Math.min(FIN_ARIETE, A.z + dt * 1.7)); }
    if (this.sacude > 0) { this.sacude -= dt; for (const h of J.M.hojas) if (h.col.activa) h.g.rotation.y = -h.s * (0.03 * this.emp + 0.05 * Math.max(0, this.sacude) * Math.sin(this.sacude * 60)); } if (this.aP > 0 && this.aP < 1.5) this.puerta(Math.min(1.5, this.aP + dt * 3.4));
    if (this.paso_ === 3 && this.vivos('b') === 0) { this.paso_ = 4; J.hud.subtitulo('Odiseo', '¡Adentro! Grano, vino y bronce. Y a las naves.', 2.8); this.texto(); } if (this.paso_ === 4 && J.jug.p.z < -22.6) this.sigue(10); if ((this.tTx -= dt) <= 0) { this.tTx = 0.3; this.texto(); }
  }
  golpe(n, yo) {
    const { J } = this, z = -19.2; this.fG = 0; this.emp += 0.075 + n * 0.018 + (yo ? 0.035 : 0); this.sacude = 0.5; J.son.toca('cuerpo', { x: 0, y: 1.4, z, vol: 1, tono: 0.7, ref: 14, max: 120 }); J.son.toca('escudo', { x: 0, y: 1.4, z, vol: 1, tono: 0.5, ref: 12, max: 120 }); J.son.toca('crujido', { x: 0, y: 2, z, vol: 0.8, tono: 0.7 }); J.fx.polvo(-0.6, 1.0, z + 0.4, 10, 1.6); J.fx.polvo(0.6, 2.0, z + 0.4, 8, 1.2); J.fx.chispas(0, 1.2, z + 0.2, 0, 0.4, 1, 10); if (Math.hypot(J.jug.p.x, J.jug.p.z - z) < 11) J.jug.tiembla(0.05); if (Math.random() < 0.5) J.tropa.dice('empuja'); if (this.emp < 1) return;
    this.paso_ = 3; this.puerta(0.36); J.nav.repasa(-3, 3, -23, -17.5); J.son.toca('crujido', { vol: 1, tono: 0.5 }); J.son.toca('cuerpo', { vol: 1, tono: 0.8 }); J.jug.tiembla(0.12); for (const x of [-1.6, 0, 1.6]) J.fx.polvo(x, 0.5, -19.5, 18, 2.2); if (J.jug.modo === 'guion') J.jug.modo = 'pie'; this.g.usables = []; if (J.tropa.orden.tipo !== 'sigue') J.ordenes.vuelve(false); J.tropa.anima(0.18); J.son.toca('cuerno', { vol: 0.8, tono: 1.12 });
    this.nace([{ tipo: 'ciconO', x: 0, z: -27, clave: 'b' }, { tipo: 'ciconL', x: -2, z: -26, clave: 'b' }, { tipo: 'ciconE', x: 2, z: -26, clave: 'b' }, ...(this.baja(0, 1) ? [{ tipo: 'ciconL', x: 0, z: -29.5, clave: 'b' }] : [])]); J.hud.aviso('¡La puerta ha cedido!', 2.4); this.texto();
  }
  // --- 2. la ciudad: tres almacenes, un corral y un sacerdote
  ini10() {
    const { J } = this, m = this.baja(0, 1); J.horno.enciende(J.M.T.zonas.altar.luz, true); this.bot = 0; this.libres = false; this.cautivos();
    this.nace([{ tipo: 'ciconL', x: 15.6, z: -28.5, clave: 'c', radio: 12 }, { tipo: 'ciconE', x: 16.4, z: -24.2, clave: 'c', radio: 12 }, { tipo: 'ciconE', x: -30.6, z: -26.6, clave: 'v', radio: 12, g: 1.5 }, { tipo: 'ciconL', x: -28.4, z: -31, clave: 'v', radio: 12, g: 1.5 }, ...(m ? [{ tipo: 'ciconV', x: -30, z: -36, clave: 'v', radio: 14 }] : []), { tipo: 'ciconL', x: -1.4, z: -40, clave: 'e', radio: 13 }, { tipo: 'ciconV', x: 2.2, z: -51, h: 2.6, clave: 'e', radio: 24 }, { tipo: 'ciconV', x: -2.2, z: -51, h: 2.6, clave: 'e', radio: 24 }, { tipo: 'ciconO', x: 3, z: -57, h: 2.6, clave: 't', radio: 13 }, { tipo: 'ciconE', x: -15.6, z: -56.6, h: 2.6, clave: 't', radio: 11 }, { tipo: 'ciconL', x: 15.4, z: -56.6, h: 2.6, clave: 't', radio: 11 }, ...(m ? [{ tipo: 'ciconL', x: 18, z: -53, h: 2.6, clave: 't', radio: 11 }] : [])]);
    J.luego(3.6, () => J.hud.dialogo([['Euríloco', 'El vino, a la izquierda. El grano y el bronce, arriba, junto al templo.', 3.4], ['Polites', '¡Hay griegos en ese corral, Odiseo!', 2.6]]));
  }
  cautivos() { const { J } = this, n = this.baja(2, 3); this.presos = []; for (let i = 0; i < n; i++) { const f = new Figurante(J, i % 2 ? 'cautivoB' : 'cautivo', { x: 20.6 + i * 1.5, y: 0, z: -28.8 + (i % 2) * 1.6, g: -PI / 2 + (i - 1) * 0.3, pose: i === 1 ? 'sentado' : 'libre' }); this.presos.push(f); } }
  libera() {
    const { J } = this, T = J.tropa; this.libres = true; this.tCo = 0.001; J.nav.repasa(17, 20, -31, -26); J.son.toca('crujido', { x: 18.4, y: 1, z: -28.6, vol: 1 }); const P = this.presos; this.presos = []; J.hud.dialogo([['Cautivo', 'Odiseo… Creíamos que nadie vendría.', 2.6], ['Odiseo', 'Coged un arma. Volvéis a casa.', 2.4]]); J.cuenta.libres = P.length;
    P.forEach((f, i) => { const { x, z } = f.p, g = f.g; J.luego(1.6 + i * 0.7, () => { f.quita(); const h = T.recluta('liberado', x, z, g); h.p.y = h.sueloEn(x, z, 0.2); h.coloca(); T.fila.clear(); T.reparte(); if (i === 0) { J.son.toca('cuerno', { vol: 0.5, tono: 1.2 }); J.hud.aviso(P.length > 2 ? 'Tres hombres más pelean contigo' : 'Dos hombres más pelean contigo', 2.4); T.anima(0.12); } }); }); this.interactua(); this.texto();
  }
  saquea(i) {
    const { J } = this, l = J.M.lotes[i], ju = J.jug, T = J.tropa; l.on = false; l.g.visible = false; l.col.activa = false; this.bot++; J.son.toca('cuerda', { vol: 0.8 }); J.son.toca('choque', { vol: i === 2 ? 0.6 : 0.2, tono: 0.8 }); J.fx.polvo(l.x, l.y + 0.4, l.z, 10, 0.8); T.anima(0.08); if (i === 0) { ju.vino = 4; ju.vida = Math.min(100, ju.vida + 40); J.hud.aviso('Vino para el viaje: llenas el odre', 2.6); } if (i === 1) { for (const g of T.l) g.vida = g.k.vida; J.hud.aviso('Grano para todos: tus hombres se reponen', 2.6); } if (i === 2) { ju.flechas += 14; T.bronce = 1.2; J.hud.masFlechas(14); J.hud.aviso('Bronce nuevo: tus hombres pegan más fuerte', 2.6); } this.interactua(); this.texto();
  }
  paso10(dt) {
    const { J } = this; if (this.tCo > 0 && this.tCo < 1) { this.tCo = Math.min(1, this.tCo + dt * 1.3); this.corral(suave(0, 1, this.tCo)); } if (this.mas === 0 && this.bot >= 2 && this.t > 20) { this.mas = 1; this.nace([{ tipo: 'ciconE', x: -9, z: -53, h: 2.6, clave: 'r' }, { tipo: 'ciconL', x: 9, z: -53, h: 2.6, clave: 'r' }, { tipo: 'ciconL', x: 34, z: -52, h: 2.6, clave: 'r' }]); this.cuerno(0, -60); J.hud.aviso('Los últimos defensores', 2); }
    if (this.paso_ === 0 && this.bot === 3 && this.libres && this.vivos() === 0) { this.paso_ = 1; this.sacerdote(); J.hud.subtitulo('Euríloco', 'Queda uno. Está a la puerta del templo, y no corre.', 3); this.interactua(); this.texto(); } if ((this.tTx -= dt) <= 0) { this.tTx = 0.5; this.texto(); }
  }
  sacerdote() { const { J } = this, z = -65.2; this.mar = new Figurante(J, 'maron', { x: 0, y: J.col.suelo(0, z, 3.4, 0.1, 0.6), z, g: 0, pose: 'libre' }); }
  perdona() { const { J } = this; this.paso_ = 2; this.g.usables = []; J.punto(10); J.cine.empieza(maron(J, this), () => { this.mar?.quita(); this.mar = null; J.cine.empieza(banquete(J, this), () => { J.guion.borra(); this.prepara(11); J.hud.rotulo(...TITULO[11], 3.8); J.entraJuego(); }); }); J.ent.enJuego = false; }

  // --- 3. el campamento: tres naves que no pueden arder
  ini11() { const { J } = this; this.ola = 0; this.tOla = 4.5; J.hud.dialogo([['Polites', '¡Traen teas! ¡Van a por las naves!', 2.4], ['Odiseo', 'Sin naves no hay casa. ¡Que no se acerquen!', 2.8]]); J.hud.pista('naves'); this.cuerno(0, -12, 0.75); }
  oleada(i) {
    const m = this.baja(0, 1), N = this.naves.filter((n) => !n.perdida), S = [-15, 0, 15], T = (k, x) => { const n = N[k % N.length]; return { tipo: 'ciconT', x, z: -11 + k, clave: 'q', meta: [n.x + (x < n.x ? -2.2 : 2.2), n.z - 3.5], radio: 2.4 }; }, C = (tipo, x) => ({ tipo, x, z: -10, clave: 'q', meta: [x * 0.5, 31], radio: 14 });
    const L = [[C('ciconL', -6), C('ciconE', 5), ...(m ? [C('ciconL', 12)] : []), T(1, 2)], [T(0, -14), T(2, 14), C('ciconE', 0), C('ciconV', 7)], [C('ciconO', 0), C('ciconL', -8), T(1, 3), T(0, -16), ...(m ? [C('ciconV', 10)] : [])], [T(0, -15), T(1, 1), T(2, 15), C('ciconE', -5), C('ciconL', 6), ...(m ? [C('ciconE', 11)] : [])]][i]; this.nace(L); void S; if (i === 1) this.carro({ x: -17, z: -11, g: 0.6 }); if (i === 3) { this.carro({ x: 18, z: -11, g: -0.6 }); if (m) this.carro({ x: -18, z: -11, g: 0.6, espera: 4 }); } if (i === 2 && !m) this.carro({ x: 17, z: -11, g: -0.6, espera: 2 });
    this.J.hud.aviso(['Vienen a quemar las naves', '¡Carros de guerra!', 'Tercera oleada', 'Su última carga'][i], 2.4); if (i === 1) { this.J.hud.pista('auriga'); this.cuerno(-16, -12, 0.95); } this.J.son.toca('tambor', { vol: 0.8, tono: 0.7 });
  }
  paso11(dt) {
    const { J } = this, ju = J.jug, T = J.tropa; this.tOla -= dt; if (this.ola < 4 && (this.tOla <= 0 || (this.ola > 0 && this.vivos() <= 1 && this.tOla > 3))) { if (this.tOla > 3) this.tOla = 2.5; if (this.tOla <= 0) { this.oleada(this.ola++); this.tOla = 38; } }
    for (const n of this.naves) {
      if (n.perdida) continue; const D = (p) => Math.hypot(Math.max(0, Math.abs(p.x - n.x) - 1.2), Math.max(0, Math.abs(p.z - n.z) - 5.4)); let te = null; for (const g of J.guardias) if (g.vivo && g.tea && D(g.p) < 2.3) te = g; if (te && !n.arde) { const libre = Math.hypot(te.p.x - ju.p.x, te.p.z - ju.p.z) > 2.4; n.lumbre += dt * (libre ? 0.42 : 0.12); if (!n.grito) { n.grito = true; J.hud.aviso(`¡Una tea en ${n.n}!`, 2); } if (n.lumbre >= 1) { te.op.radio = 14; this.incendia(n); } } else if (!n.arde) { n.lumbre = Math.max(0, n.lumbre - dt * 0.3); if (!n.lumbre) n.grito = false; }
      if (n.arde) { let k = 0; const o = T.orden; for (const g of T.l) if (g.vivo && g.tMal <= 0 && D(g.p) < 4 && !T.acosado(g) && (o.L?.nave === n || !g.bl)) k++; n.agua = (n.agua || 0) + dt * Math.min(3, k) * 0.055; n.vida -= dt / 42; if (n.agua >= 1) { n.agua = 0; this.apaga(n); } else if (n.vida <= 0) { n.perdida = true; n.vida = 0; J.cuenta.naves = (J.cuenta.naves || 0) + 1; for (const f of n.fuegos) f.tam *= 1.5; J.M.fuego.refresca(); J.hud.aviso(`Se ha perdido ${n.n}`, 3); J.son.toca('cuerpo', { x: n.x, y: 0, z: n.z, vol: 1, tono: 0.6, ref: 14, max: 120 }); T.anima(-0.2); this.interactua(); if (this.naves.every((q) => q.perdida)) this.pierde(); } } else n.agua = 0; }
    if ((this.tTx -= dt) <= 0) { this.tTx = 0.4; this.texto(); }
    if (this.paso_ === 0 && this.ola >= 4 && this.tOla < 37 && this.vivos() === 0 && !this.naves.some((n) => n.arde && !n.perdida)) { this.paso_ = 1; T.tFiesta = 3; T.anima(0.2); J.son.toca('cuerno', { vol: 0.8, tono: 1.12 }); J.hud.dialogo([['Euríloco', 'Se retiran. ¡Las naves aguantan!', 2.2], ['Odiseo', 'No se retiran. Esperan a alguien.', 2.6]]); J.luego(5, () => { if (J.jug.vivo && this.fase === 11) this.aEufemo(); }); this.texto(); }
  }
  pierde() { const { J } = this; J.hud.aviso('Sin naves no hay vuelta a casa', 3); J.luego(1.4, () => { if (J.jug.vivo) { J.jug.tInv = 0; J.jug.bloquea = false; J.jug.hiere(999, null, 'caida'); } }); }

  // --- 4. Eufemo: primero en el carro, después a pie
  aEufemo() { const { J } = this; J.ent.enJuego = false; J.cine.empieza(llegaEufemo(J, this), () => { J.guion.borra(); this.etJefe = 0; this.prepara(12); J.hud.rotulo(...TITULO[12], 3.8); J.entraJuego(); }); }
  ini12() {
    const { J } = this, e = this.etJefe; if (e < 1) { const c = this.carro({ x: 0, z: -11, g: 0, jefe: true, clave: 'jefe', capas: ['negro', 'negro'], tela: '#6b2a1c', espera: 1.5 }); J.jefe = c.lan; J.jefe.titulo = 'Eufemo, jefe de los cícones'; c.lan.alPasar = (n) => this.faseJefe(n); this.nace([{ tipo: 'ciconL', x: -13, z: -8, clave: 'k' }, { tipo: 'ciconE', x: 13, z: -8, clave: 'k' }, ...(this.baja(0, 1) ? [{ tipo: 'ciconL', x: 0, z: -13, clave: 'k' }] : [])]); J.hud.subtitulo('Odiseo', '¡Al auriga! ¡Bajadlo de ese carro!', 2.6); J.hud.pista('auriga', true); c.alCaer = () => { this.etJefe = Math.max(1, this.etJefe); this.paso_ = 1; J.hud.olvida(); J.luego(2.2, () => { J.hud.subtitulo('Eufemo', '¡A pie, entonces! ¡Ven tú solo!', 2.6); J.hud.pista('embiste'); }); this.texto(); }; }
    else { const [b] = this.nace([{ tipo: 'eufemo', x: 0, z: 2, clave: 'jefe' }]); J.jefe = b; for (let i = 1; i < e; i++) b.cambia(); b.alPasar = (n) => this.faseJefe(n); this.paso_ = 1; if (e > 1) J.luego(0.3, () => this.faseJefe(Math.min(3, e), true)); }
  }
  faseJefe(n, otra = false) {
    const { J } = this; if (n < 4) this.etJefe = n; if (n < 4 && !otra) { J.jug.vino = Math.min(4, J.jug.vino + 1); J.tropa.anima(0.15); } J.hud.olvida(); if (n === 2) { this.cuerno(0, -14, 0.75); J.hud.subtitulo('Eufemo', '¡Cícones! ¡Cerrad el círculo!', 2.4); this.nace([{ tipo: 'ciconE', x: -20, z: 0, clave: 'k' }, { tipo: 'ciconL', x: 21, z: 2, clave: 'k' }, { tipo: 'ciconV', x: -18, z: -9, clave: 'k' }]); } if (n === 3) { J.hud.subtitulo('Eufemo', '¡No saldrás de esta playa!', 2.4); J.jug.tiembla(0.08); this.cuerno(0, -14, 0.65); this.nace([{ tipo: 'ciconO', x: 4, z: -13, clave: 'k' }, ...(this.baja(0, 1) ? [{ tipo: 'ciconV', x: 18, z: -9, clave: 'k' }] : [])]); } if (n === 4) J.hud.pista('remata'); this.texto();
  }
  paso12() { const { J } = this; if (this.paso_ === 1 && J.jefe && !J.jefe.vivo) { this.paso_ = 2; J.hud.objetivo('', ''); J.luego(0.5, () => this.barre()); J.luego(3, () => { J.ent.enJuego = false; J.cine.empieza(laLoma(J, this), () => { J.guion.borra(); this.prepara(13); J.hud.rotulo(...TITULO[13], 3.8); J.entraJuego(); }); }); } }

  // --- 5. al mar: ya no se gana, se escapa
  ini13() { const { J } = this; this.tN = 1; this.mia = [1, 0, 2].map((i) => this.naves[i]).find((n) => !n.perdida) || this.naves[1]; this.ejercito(); J.hud.dialogo([['Odiseo', '¡A la playa! ¡No os paréis a pelear!', 2.6]]); this.cuerno(-10, -14, 0.7); this.cuerno(12, -14, 0.8); J.cuenta.huye = true; }
  // El grueso baja en orden por el llano; no se combate con él, empuja
  ejercito() { const { J } = this, n = this.baja(8, J.cal.rango > 1 ? 18 : 13); for (let i = 0; i < n; i++) { const x = -19 + 38 * i / (n - 1), z = -15.5 - (i % 2) * 2.2; const f = new Figurante(J, i % 3 === 1 ? 'ciconE' : i % 4 === 2 ? 'ciconB' : 'cicon', { x, y: this.y(x, z), z, g: 0, pose: 'lanza', armas: i % 3 === 1 ? 'em' : 'lm', lejos: true, detalle: false, sombra: false, control: (q) => { q.vz = q.p.z < 13 + (i % 2) * -2 ? 0.62 : 0; q.p.y = this.y(q.p.x, q.p.z); } }); f.fondo = true; } }
  paso13(dt) {
    const { J } = this, ju = J.jug, T = J.tropa, n = this.mia, O = T.orden; const tope = this.paso_ === 0 ? this.baja(3, 4) : this.baja(4, 6); if (this.paso_ < 3 && (this.tN -= dt) <= 0 && this.vivos() < tope) { this.tN = this.paso_ === 1 ? 3.6 : 4.4; const x = (Math.random() - 0.5) * 38, t = ['ciconL', 'ciconE', 'ciconL', 'ciconV', 'ciconE'][Math.floor(Math.random() * 5)], z = Math.max(-8, Math.min(ju.p.z - 24, 14)); this.nace([{ tipo: t, x, z, clave: 'h' }]); }
    if (this.paso_ === 0 && ju.p.z > 37) { this.paso_ = 1; this.t = 0; J.hud.subtitulo('Odiseo', '¡Empujad! ¡Todos a la popa!', 2.4); J.hud.pista('bota'); this.interactua(); this.texto(); }
    if (O.movil === n) { O.z = n.b.g.position.z - L2 - 0.85; O.x = n.x; O.y = this.y(n.x, O.z); const q = J.ordenes.marca; if (q?.L) { q.z = O.z; q.y = O.y; } J.ordenes.aro.position.set(n.x, O.y + 0.07, O.z); }
    if (this.paso_ === 1) { let k = 0; if (O.movil === n) for (const g of T.l) if (!g.k.lejos && g.enSitio) k++; this.arrima -= dt; const v = k * 0.060 + (this.arrima > 0 ? 0.17 : 0); n.v = v; if (v) { this.emp = Math.min(1, this.emp + v * dt / (AGUA - n.z)); this.nave(n, this.emp); if (Math.random() < dt * 1.1) J.son.toca('crujido', { x: n.x, y: 0, z: n.z, vol: 0.8, tono: 0.7 }); if (k && Math.random() < dt * 0.4) T.dice('empuja'); } if (this.emp >= 1) { this.paso_ = 2; n.v = 0; if (ju.modo === 'guion') ju.modo = 'pie'; if (O.tipo !== 'sigue') J.ordenes.vuelve(false); J.son.toca('cuerno', { vol: 0.9, tono: 1.15 }); J.hud.subtitulo('Euríloco', '¡Flota! ¡Subid, subid!', 2.4); this.interactua(); } if ((this.tTx -= dt) <= 0) { this.tTx = 0.25; this.texto(); } } else if (this.emp >= 1) this.nave(n, 1);
  }
  embarca() { const { J } = this; this.paso_ = 3; this.g.usables = []; J.hud.objetivo('', ''); J.cuenta.ismaro = true; J.punto(-1); J.ent.enJuego = false; J.cine.empieza(zarpan(J, this), () => J.victoria()); }

  // ------------------------------------------------------------ lo que se toca
  interactua() {
    const { J } = this, { M } = J, U = this.g.usables = [], ju = J.jug, A = M.ariete;
    if (this.fase === 9 && (this.paso_ === 1 || this.paso_ === 2)) { const q = { x: 0, y: 1, z: A.z, r: 4.6, texto: 'Empujar el ariete', mant: 60, guarda: true, ok: () => { q.z = A.z + 1.6; q.y = ju.p.y + 1; return this.paso_ < 3 && Math.abs(ju.p.x) < 2.6 && ju.p.z > A.z - 2.6; }, empieza: () => { this.dz = ju.p.z - A.z; }, mientras: (p, dt) => { this.arrima = 0.15; if (Math.abs(A.v) > 0.02) { ju.p.z += A.v * dt; ju.p.y = this.y(ju.p.x, ju.p.z); ju.bob = 0.4; } J.usoP = this.paso_ === 2 ? this.emp : limita((12 - A.z) / (12 - PUERTA)); }, haz() { } }; U.push(q); }
    if (this.fase === 10) { M.lotes.forEach((l, i) => U.push({ x: l.x, y: l.y + 1, z: l.z, r: 2.3, texto: 'Cargar ' + BOTIN[i], mant: 1.5, ok: () => l.on, traba: () => (J.guardias.some((g) => g.vivo && Math.hypot(g.p.x - l.x, g.p.z - l.z) < 6 && Math.abs(g.p.y - l.y) < 1.5) ? 'Antes, despeja el almacén' : null), haz: () => this.saquea(i) })); const c = M.corral.puerta; U.push({ x: c.x, y: 1, z: c.z - 0.6, r: 2.1, texto: 'Abrir el corral', mant: 1.2, ok: () => !this.libres, haz: () => this.libera() }); if (this.paso_ === 1 && this.mar) U.push({ x: 0, y: this.mar.p.y + 1, z: this.mar.p.z, r: 2.6, texto: 'Hablar con el sacerdote', ok: () => true, haz: () => this.perdona() }); }
    if (this.fase === 11) for (const n of this.naves) for (const z of [-3.6, 0.4]) U.push({ x: n.x, y: this.y(n.x, n.z + z) + 1, z: n.z + z, r: 3.4, texto: 'Apagar el fuego', mant: 1.7, ok: () => n.arde && !n.perdida, haz: () => this.apaga(n) });
    if (this.fase === 13) { const n = this.mia; if (this.paso_ === 1) { const q = { x: n.x, y: 0, z: n.z - L2, r: 3.6, texto: 'Empujar la nave', mant: 90, guarda: true, ok: () => { q.z = n.b.g.position.z - L2 * 0.8; q.y = ju.p.y + 1; return this.paso_ === 1; }, mientras: (p, dt) => { this.arrima = 0.15; ju.p.z += (n.v || 0) * dt; J.usoP = this.emp; }, haz() { } }; U.push(q); } if (this.paso_ === 2) { const q = { x: n.x, y: 0, z: AGUA - L2, r: 4.4, texto: 'Subir a bordo', ok: () => { q.y = ju.p.y + 1; return true; }, haz: () => this.embarca() }; U.push(q); } }
  }
  lugares() {
    const { J } = this, l = [], f = this.fase, A = J.M.ariete; if (f === 9 && (this.paso_ === 1 || this.paso_ === 2)) { const z = A.z + 3.55; l.push({ x: 0, y: this.y(0, A.z) + 1.5, z: A.z, sx: 0, sz: z, sy: this.y(0, z), r: 3.2, g: PI, nombre: 'Empujar el ariete', corto: 'Empujad', empuja: true, movil: A, voz: 'ariete' }); }
    if (f === 11) for (const n of this.naves) if (!n.perdida) l.push({ x: n.x, y: this.y(n.x, n.z) + 2.4, z: n.z - 2, sx: n.x + (n.x < 0 ? 2.6 : -2.6), sz: n.z - 7, sy: this.y(n.x, n.z - 7), r: 3, g: PI, nombre: n.arde ? 'Apagar ' + n.n : 'Defender ' + n.n, corto: n.arde ? 'Apagad' : 'Defended', nave: n });
    if (f === 13 && this.paso_ === 1) { const n = this.mia, z = n.b.g.position.z - L2 - 0.85; l.push({ x: n.x, y: this.y(n.x, z) + 1.6, z: z + 1.4, sx: n.x, sz: z, sy: this.y(n.x, z), r: 3, g: 0, nombre: 'Empujar la nave', corto: 'Empujad', empuja: true, movil: n, voz: 'nave' }); } return l;
  }
  texto() {
    const { J } = this, h = J.hud, f = this.fase, p = this.paso_, A = J.M.ariete;
    if (f === 9) p === 0 ? h.objetivo('Despeja el llano', `Quedan ${this.vivos('a')}`) : p === 1 ? h.objetivo('Lleva el ariete a la puerta', this.freno ? 'Quítales de encima a los que empujan' : A.v < -0.05 ? `Faltan ${Math.max(1, Math.round(A.z - PUERTA))} pasos` : 'Manda a tus hombres a empujar, o empuja con ellos') : p === 2 ? h.objetivo('Derriba la puerta', this.emp > 0.01 ? `Cede: ${Math.min(99, Math.round(this.emp * 100))} %` : 'Empuja para balancear el tronco') : p === 3 ? h.objetivo('Gana la puerta', `Quedan ${this.vivos('b')}`) : h.objetivo('Entra en Ísmaro', '');
    if (f === 10) { if (p === 0) { const q = this.vivos(), fal = [this.bot < 3 ? `Almacenes: ${this.bot} de 3` : '', this.libres ? '' : 'Libera a los cautivos'].filter(Boolean).join(' · '); h.objetivo(fal ? 'Saquea Ísmaro' : 'Acaba con los últimos', fal || `Quedan ${q}`); } else h.objetivo('Habla con el sacerdote', 'A la puerta del templo'); }
    if (f === 11) h.objetivo(p ? 'Las naves aguantan' : 'Defiende las naves', p ? '' : this.naves.map((n, i) => ['Oeste', 'Centro', 'Este'][i] + ': ' + (n.perdida ? 'perdida' : n.arde ? '¡arde!' : Math.round(n.vida * 100) + ' %')).join(' · '));
    if (f === 12 && p < 2) h.objetivo('Derrota a Eufemo', p === 0 ? 'Tira al auriga, y esquiva el carro hacia un lado' : J.jefe?.etapa === 4 ? 'Está vencido. Acércate y remátalo.' : this.vivos() > 1 ? 'Que tus hombres contengan a los suyos' : 'Es entre él y tú');
    if (f === 13 && p < 3) p === 0 ? h.objetivo('Vuelve a la playa', 'Son demasiados: no te pares') : p === 1 ? h.objetivo('Echa la nave al agua', this.emp > 0.01 ? `${Math.round(this.emp * 100)} %` : 'Manda a tus hombres a empujar, o empuja con ellos') : h.objetivo('Sube a bordo', '');
  }
  marcas() {
    const { J } = this, l = [], f = this.fase, p = this.paso_, A = J.M.ariete, gs = (c, color = '#c4553c') => { for (const g of J.guardias) if (g.vivo && (!c || g.clave === c)) l.push({ x: g.p.x, y: g.ojos() + 0.75, z: g.p.z, color, sec: true }); };
    if (f === 9) { if (p === 0) gs('a'); else if (p < 3) { l.push({ x: 0, y: this.y(0, A.z) + 3, z: A.z }); gs(p === 2 ? 't' : 'm'); } else if (p === 3) gs('b'); else l.push({ x: 0, y: 2, z: -24 }); }
    if (f === 10) { if (p === 0) { for (const q of J.M.lotes) if (q.on) l.push({ x: q.x, y: q.y + 1.9, z: q.z }); if (!this.libres) l.push({ x: 18.4, y: 2.6, z: -28.6 }); if (this.vivos() < 4 || (this.bot === 3 && this.libres)) gs(); } else if (this.mar) l.push({ x: 0, y: this.mar.p.y + 2.3, z: this.mar.p.z }); }
    if (f === 11) { for (const n of this.naves) if (!n.perdida) l.push({ x: n.x, y: this.y(n.x, n.z) + 3.6, z: n.z - 2, color: n.arde ? '#ff5a30' : n.lumbre > 0 ? '#e08a3c' : '#ece3d0' }); for (const c of J.carros) if (c.activo && !fueraDe(c)) l.push({ x: c.auriga.p.x, y: c.auriga.ojos() + 0.8, z: c.auriga.p.z, color: '#c4553c', sec: true }); for (const g of J.guardias) if (g.vivo && g.tea) l.push({ x: g.p.x, y: g.ojos() + 0.75, z: g.p.z, color: '#ff8a3c', sec: true }); }
    if (f === 12) { const c = J.carros[0]; if (c?.activo) l.push({ x: c.auriga.p.x, y: c.auriga.ojos() + 0.8, z: c.auriga.p.z, color: '#c4553c' }); else if (J.jefe?.vivo) l.push({ x: J.jefe.p.x, y: J.jefe.ojos() + 0.8, z: J.jefe.p.z, color: '#c4553c' }); }
    if (f === 13 && p < 3) { const n = this.mia, z = n.b.g.position.z - (p ? L2 * 0.8 : 4); l.push({ x: n.x, y: this.y(n.x, z) + 2.4, z }); } return l;
  }
  alCaer(g) { this.texto(); if (g.k.duro) this.J.frena(0.16); }
  paso(dt) {
    const { J } = this; this.t += dt; this['paso' + this.fase](dt); let v = 0; for (let i = J.carros.length - 1; i >= 0; i--) { const c = J.carros[i]; c.paso(dt); if (c.quitado) J.carros.splice(i, 1); else v += c.vol; } const A = J.M.ariete, cam = J.cam.position; if (this.fase === 9) v += Math.min(1, Math.abs(A.v)) * 0.9 / (1 + (Math.hypot(cam.x, cam.z - A.z) / 7) ** 2); if (Math.abs(v - (this.vRu ?? 0)) > 0.03) { this.vRu = v; J.son.bucle('ruedas', limita(v)); }
    if (J.jug.flechas <= 0) { this.tFle += dt; if (this.tFle > 6) { this.tFle = 0; J.jug.flechas = 6; J.son.toca('cuerda', { vol: 0.5 }); const a = J.tropa.arqueros[0]; J.hud.aviso(a ? a.nombre + ' te pasa seis flechas' : 'Te quedaban seis flechas en la aljaba de reserva', 2); } } else this.tFle = 0; retiraCuerpos(J, this.baja(7, 11));
  }
}
const fueraDe = (c) => c.p.x < CAMPO.x0 - 3 || c.p.x > CAMPO.x1 + 3; void TERRAZA;
