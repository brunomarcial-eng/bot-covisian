// Canto segundo: la toma de Troya. Cinco zonas que se conquistan una a una, con los hombres de Odiseo.
import * as THREE from '../../vendor/three.min.js';
import { Guardia } from './guardia.js';
import { Comandante } from './comandante.js';
import { mueveCuerpos } from '../mundo/cuerpos.js';
import { Cabo } from '../mundo/cabo.js';
import { Antenor } from './antenor.js';
import { penumbra } from './registro.js';
import { VAIVEN, hebras, tirones } from './faenas.js';
import { hojas, casaDeDeifobo, victoriaFinal } from './cine.js';
import { limita, mezcla, suave, acerca, difAng } from '../nucleo/mates.js';
import { materialEstandarte } from '../graficos/estandarte.js';

const PI = Math.PI, SITIO = { calle: [0.2, -40.6], plaza: [3.4, -68.2], gradas: [3.6, -90.6] };
const TITULO = { 4: ['La calle de las flechas', 'Canto segundo'], 5: ['La plaza del caballo', 'Tomada la calle'], 6: ['El contraataque', 'Troya no se rinde'], 7: ['Las gradas', 'La ciudadela'], 8: ['La casa de Deífobo', 'El último combate'] };

// Los cuerpos más viejos se retiran cuando nadie mira
export function retiraCuerpos(J, tope) { if (J.cuerpos.length > tope) { const cam = J.cam; for (const c of J.cuerpos) { if (c.t < 6 || c.quitado) continue; const s = J.hud.proyecta(c.p.x, c.p.y + 0.3, c.p.z); if (s.d && s.x > -60 && s.x < innerWidth + 60 && Math.hypot(c.p.x - cam.position.x, c.p.z - cam.position.z) < 34) continue; c.quita(); J.cuerpos.splice(J.cuerpos.indexOf(c), 1); const i = J.guardias.indexOf(c); if (i >= 0) J.guardias.splice(i, 1); break; } } }
export class Guerra {
  constructor(J, guion) {
    this.J = J; this.g = guion; this.fase = 0; const { M } = J; this.est = {}; const mat = materialEstandarte();
    for (const k in SITIO) { const [x, z] = SITIO[k], g = new THREE.Group(), y = k === 'gradas' ? 4.8 : 0, palo = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 3.4, 10).translate(0, 1.7, 0), mat.palo), tr = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 8).rotateZ(PI / 2).translate(0, 3.05, 0), mat.palo), pu = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26, 10).translate(0, 3.52, 0), mat.bronce), tela = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.7, 12, 18).translate(0, -0.85, 0), mat.tela); tela.position.y = 3.04; for (const m of [palo, tr, pu, tela]) { m.castShadow = true; g.add(m); } g.position.set(x, y, z); g.visible = false; g.rotation.y = 0.2; M.escena.add(g); this.est[k] = { g, tela, x, y, z, on: false, alza: 0, vida: 1, k }; }
    this.mat = mat;
  }
  get activa() { return this.fase >= 4; }
  get an() { return (this.an_ ||= new Antenor(this, this.J.M.antenor)); } // la casa de Anténor, dentro de la zona tercera
  medidor() { return this.fase === 6 && this.paso_ ? this.an.medidor() : null; }
  // ------------------------------------------------------------ el decorado
  entra() { // de la noche en silencio a la ciudad en llamas
    const { J } = this, { M } = J; J.batalla = true; document.body.classList.add('batalla'); J.noche = true; M.uHorno.value = 1; M.cielo.pon('incendio'); M.cielo.radioSombra(J.cal.radioSombra); M.caballo.position.set(0, 0, -61); M.caballo.rotation.set(0, 0, 0); hojas(J, 1.52); J.dentro = false; J.adentro = null; for (const c of M.vientre.cajas) c.activa = false; M.vientre.tapa.activa = false; M.tapa.rotation.x = 1.57; M.cuerda.visible = true; M.tranca.position.set(0.98, 4.44, 0); M.ceniza.meta = 1; M.fuego.espeso(true);
    const G = M.guerra; for (const c of G.cajas) c.activa = true; for (const c of G.solidos) c.activa = false; G.grupo.visible = true; if (!this.dentro) { this.dentro = true; J.nav.construye(); } J.jug.escudo = true; J.M.flota.visible = false;
  }
  sale() { // y de vuelta, para el canto primero
    const { J } = this, { M } = J, G = M.guerra; J.batalla = false; this.fase = 0; this.porte = null; this.an.pon(-1); penumbra(J, []); this.etJefe = 0; document.body.classList.remove('batalla'); J.tropa?.vacia(); J.ordenes?.limpia(); G.grupo.visible = G.barricada.g.visible = G.empalizada.g.visible = false; for (const q of G.empalizada.sogas) q.g.visible = false; for (const c of G.cajas) c.activa = false; for (const c of G.solidos) c.activa = true; for (const k in this.est) this.est[k].g.visible = false; this.puerta(0); M.ceniza.meta = 0; M.fuego.espeso(false); M.flota.visible = true; if (this.dentro) { this.dentro = false; hojas(J, 0); J.nav.construye(); } J.jug.escudo = false;
  }
  luces(f) { const { J } = this, l = []; for (const a of J.M.T.antorchas) { const on = a.tipo === 'senal' ? false : a.tipo === 'palacio' ? f >= 7 : true; l.push([a.luz, on]); } for (const q of J.M.antenor.luces) l.push([q, true]); J.horno.varias(l); J.M.faroles.forEach((q) => { q.luz.on = false; }); }
  puerta(a) { this.aPuerta = a; for (const h of this.J.M.palacio) { h.g.rotation.y = -h.s * a; h.col.activa = a < 0.5; } }
  // La barricada: ya = caída de antes; si no, en pie
  barricada(ya) {
    const B = this.J.M.guerra.barricada, W = B.muro; B.g.visible = true; W.ang = W.vel = 0; this.botes = 0; for (const c of B.sueltos) c.vuelve(); for (const c of B.astillas) { c.vuelve(); c.g.visible = false; } B.caja.activa = !ya; B.piso.activa = !!ya; this.cae = false;
    if (ya) { W.ang = 0.16; W.vel = 0.6; this.cae = true; for (let i = 0; i < 260 && (this.cae || i < 200); i++) this.vuelca(1 / 60, true); for (const c of B.sueltos) c.duerme = true; for (const c of B.astillas) c.duerme = true; } this.coloca(B);
  }
  coloca(B) { const W = B.muro, a = W.ang, S = Math.sin(a), K = Math.cos(a); B.pared.rotation.x = -a; B.pared.position.y = 0.062 * S; for (const q of B.puntales) { const y = q.y * K + 0.062 * S - 0.03, z = W.z - q.y * S; q.g.position.set(q.x, y, z - 0.05 * K); q.g.rotation.x = Math.acos(limita((y - 0.05) / q.l, -1, 1)); } }
  // Un paso de la caída: péndulo invertido que se vence, golpea, rebota y levanta polvo
  vuelca(dt, mudo = false) {
    const { J } = this, B = J.M.guerra.barricada, W = B.muro; if (this.cae) {
      W.vel += 7.28 * Math.sin(W.ang) * (W.ang < 0.45 ? 0.72 : 1) * dt - W.vel * 0.12 * dt; W.ang += W.vel * dt; if (W.ang > 0.12) for (const c of B.sueltos) if (c.duerme && c.m < 30 && !c.suelta) { c.duerme = false; c.quieto = 0; c.suelta = true; } if (!mudo && W.ang > 0.85 && B.caja.activa) B.caja.activa = false;
      if (W.ang >= PI / 2) { W.ang = PI / 2; const v = W.vel; W.vel = v > 0.55 ? -v * 0.17 : 0; if (this.botes++ === 0) this.estampa(v, mudo); else if (!mudo && v > 0.5) { J.son.toca('cuerpo', { x: 0, y: 0.3, z: W.z - 1, vol: 0.5, tono: 1.15, ref: 8 }); J.jug.tiembla(0.03); J.fx.polvo(0, 0.1, W.z - 1.8, 8, 1); } if (!W.vel) this.cae = false; }
    }
    this.coloca(B); const g = B.sueltos, piso = (x, z) => (Math.abs(x - 3.62) < 0.36 && Math.abs(z + 35.78) < 0.36 ? 0.72 : 0); mueveCuerpos(g, dt, piso, W, mudo ? null : (c, q) => { if (q > 1.3) J.son.toca('paso_madera', { x: c.p.x, y: 0, z: c.p.z, vol: Math.min(1, q * 0.2), tono: c.m < 20 ? 1.2 : 0.75, ref: 5 }); }); mueveCuerpos(B.astillas, dt, piso, W);
  }
  estampa(v, mudo) { // el muro da de plano contra el suelo
    const { J } = this, B = J.M.guerra.barricada, W = B.muro; B.caja.activa = false; B.piso.activa = true; for (const c of B.sueltos) if (c.m > 30) { if (c.p.y > 0.9) c.lanza(-0.9, 1.3, -0.5, -2.2, 0.4, 1.4); } else if (!c.duerme) c.v.y += 0.9; let i = 0; for (const c of B.astillas) { const s = Math.sin(++i * 91.7) * 4375.8, a = s - Math.floor(s), x = -3.8 + i * 0.85; c.g.visible = true; c.p.set(x, 0.34, W.z - 0.3 - 1.6 * a); c.lanza((a - 0.5) * 2.4, 1.6 + 1.9 * a, -0.4 - 1.5 * a, 6 * a, 5, 9 * (a - 0.5)); }
    if (mudo) return; J.nav.repasa(-5.5, 5.5, -39, -34.6); J.son.toca('cuerpo', { x: 0, y: 0.4, z: W.z - 1, vol: 1, tono: 0.62, ref: 16, max: 140 }); J.son.toca('cuerpo', { x: 0, y: 0.4, z: W.z - 1, vol: 1, tono: 0.9, ref: 12, en: 0.05 }); J.son.toca('crujido', { x: 0, y: 0.6, z: W.z - 1, vol: 1, tono: 0.55, ref: 12 }); J.jug.tiembla(0.13 * limita(9 / (4 + Math.hypot(J.jug.p.x, J.jug.p.z - W.z)), 0.2, 1)); J.jug.empujon = Math.min(J.jug.empujon, -0.07); for (let x = -4; x <= 4; x += 1.6) { J.fx.polvo(x, 0.12, W.z - 2.15, 9, 2.1); J.fx.polvo(x + 0.8, 0.12, W.z - 0.9, 4, 1.2); } J.ruido(0, 0, W.z, 30);
    for (const g of [...J.guardias]) if (g.vivo && Math.abs(g.p.x) < 4.3 && g.p.y < 1 && g.p.z < W.z && g.p.z > W.z - 2.3) g.recibe(999, g.p.x, W.z + 1, { de: J.tropa.l[0] || g });
  }
  empalizada(a) { const E = this.J.M.guerra.empalizada; E.a = a; E.g.visible = true; E.g.rotation.x = a; E.g.position.y = a > 1.2 ? 4.86 : 4.7; E.caja.activa = a < 0.15; }
  iza(k, ya = false) { const e = this.est[k]; e.on = true; e.vida = 1; e.g.visible = true; e.alza = ya ? 1 : Math.max(e.alza, 0.02); }

  // ------------------------------------------------------------ zonas
  // seguido=true: se llega andando desde la zona anterior; si no, se reparte todo en su sitio
  prepara(f, seguido = false) {
    const { J } = this, ju = J.jug, T = J.tropa, h = seguido ? null : J.hitoDe(f), p = h?.p || 0; this.fase = f; this.g.fase = f; this.t = 0; this.paso_ = 0; this.g.usables = []; this.emp = 0; this.mas = 0; this.ritmo = 0; this.tFle = 0;
    this.etJefe = f === 8 ? h?.et || 0 : 0; if (!seguido) {
      this.entra(); this.porte = null; this.an.pon(f > 6 ? 5 : -1); this.luces(f); T.vacia(); J.ordenes.limpia(); const v = J.arma0; ju.nuevo(); if (v) ju.arma = v; ju.escudo = true; ju.vino = f > 5 ? 3 : 2; J.repone(h); T.tope = J.cal.rango < 1 ? 5 : 6;
      const abajo = f > 7 || (f === 7 && p > 2); this.barricada(f > 4 || p > 2); J.nav.repasa(-5.5, 5.5, -39, -34.6); this.empalizada(abajo ? 2.18 : 0); for (const [i, q] of J.M.guerra.empalizada.sogas.entries()) { q.on = !abajo && !(f === 7 && h?.s && !h.s[i]); q.g.visible = q.on; if (q.on) this.cabo(q).nuevo(); } J.nav.repasa(-6, 6, -88.4, -86.4); this.puerta(0); if (f !== 8) this.entreabre = 0; for (const k in this.est) { const e = this.est[k]; e.on = false; e.alza = 0; e.g.visible = false; } if (f > 4) this.iza('calle', true); if (f > 5) this.iza('plaza', true); if (f > 7 || h?.gr) this.iza('gradas', true);
      const [x0, z0] = { 4: [0.4, -8.5], 5: [0.3, -42.5], 6: [1.6, -64.5], 7: [0, -71.5], 8: [0, -90.2] }[f], [x, z] = h?.en || [x0, z0]; ju.coloca(x, J.col.suelo(x, z, f > 6 ? 5 : 1, 0.1, 0.5), z, PI); T.refuerza(x0, z0 + 2.5); T.coloca(x, z, PI); if (h?.alto) ju.coloca(...h.alto);
    }
    if (seguido && f > 7) this.an.quita(); if (!h) J.punto(f); this['ini' + f](h, p); this.interactua(); this.texto(); J.son.estado('combate');
  }
  sigue(f) { const { J } = this, T = J.tropa, d = { 5: [0, -31], 6: [0, -44], 7: [0, -58], 8: [0, -79] }[f]; J.jug.vino = Math.min(4, J.jug.vino + 2); J.jug.vida = Math.min(100, J.jug.vida + 45); J.jug.flechas = Math.max(J.jug.flechas, Math.min(20, Math.max(J.jug.flechas, 10) + 4)); if (T.orden.tipo !== 'sigue') J.ordenes.vuelve(false); for (const g of [...J.guardias]) if (g.vivo && g.estado !== 'guion') g.recibe(999, J.jug.p.x, J.jug.p.z, { de: T.l[0] || g, cab: true }); /* los rezagados de la zona tomada los acaban tus hombres */ const n = T.refuerza(d[0], d[1]); if (n) J.luego(2.2, () => J.hud.aviso(n === 1 ? 'Llega un hombre de refuerzo' : `Llegan ${n} hombres de refuerzo`, 2.2)); this.prepara(f, true); J.hud.rotulo(...TITULO[f], 3.8); }
  // Una zona tomada: se clava el estandarte, suena el cuerno y se gana terreno
  tomada(k, txt) { const { J } = this; this.iza(k); J.tropa.anima(0.18); J.tropa.tFiesta = 2.6; J.tropa.dice('gana', null, 0.5); J.son.toca('cuerno', { vol: 0.8, tono: 1.12 }); J.hud.aviso(txt, 2.4); J.frena(0.2); }

  nace(l) { const { J } = this; const r = []; for (const o of l) { const C = o.tipo === 'comandante' ? Comandante : Guardia; if (o.y === undefined) { const k = J.nav.cerca(o.x, o.z, o.z < -86 ? 4.8 : null, 6); if (k >= 0) [o.x, o.z] = J.nav.xz(k); } const g = new C(J, { g: 0, ...o }); g.clave = o.clave; if (o.y === undefined) { g.p.y = g.sueloEn(o.x, o.z, o.z < -86 ? 5 : 0.4); g.coloca(); } J.guardias.push(g); r.push(g); } return r; }
  vivos(c) { let n = 0; for (const g of this.J.guardias) if (g.vivo && (c === undefined || g.clave === c)) n++; return n; }
  baja(a, b) { return this.J.cal.rango < 1 ? a : b; } // en equipos modestos, un enemigo menos por oleada
  // Un hito dentro de la zona: v = cuántos quedan de cada grupo que sigue en pie
  logra(n, h, ...v) { const o = {}; for (const c of v) o[c] = this.vivos(c); this.J.logra({ n, v: o, ...h }); }

  // --- 1. la calle
  ini4(h, p) {
    const { J } = this; this.paso_ = p; if (p < 1) this.nace([{ tipo: 'guardia', x: -3.2, z: -20.5, clave: 'a' }, { tipo: 'espada', x: 2.8, z: -21.5, clave: 'a' }, { tipo: 'guardia', x: 0.3, z: -24, clave: 'a' }]); if (p < 2) this.nace([{ tipo: 'arquero', x: -6.2, y: 3.4, z: -28.3, clave: 'o', fijado: false, espera: 1 }, { tipo: 'arquero', x: -9.6, y: 3.4, z: -28.6, clave: 'o' }].map((o) => ({ ...o, radio: 24 })).slice(0, h?.v.o ?? 2)); if (p === 1 || p === 2) this.tejado4(h.v.e); if (p === 3) { this.mas = 1; this.defensa4(); } if (p) return; J.luego(1.2, () => J.hud.pista('escudo')); J.luego(9, () => J.hud.pista('empujon'));
  }
  tejado4(n = 2) { this.nace([{ tipo: 'arquero', x: 6.2, y: 3.6, z: -35.4, clave: 'e', radio: 26 }, { tipo: 'arquero', x: 9.4, y: 3.6, z: -35.2, clave: 'e', radio: 26 }].slice(0, n)); }
  defensa4() { this.nace([{ tipo: 'oficial', x: 0.2, z: -42.4, clave: 'b' }, { tipo: 'guardia', x: -2.6, z: -41.6, clave: 'b' }, { tipo: 'espada', x: 2.8, z: -41.8, clave: 'b' }, ...(this.baja(0, 1) ? [{ tipo: 'guardia', x: -0.8, z: -45, clave: 'b' }] : [])]); }
  paso4(dt) {
    const { J } = this, B = J.M.guerra.barricada; if (this.paso_ === 0 && !this.mas && this.vivos('a') <= 1) { this.mas = 1; this.nace([{ tipo: 'guardia', x: -14.4, z: -21.5, clave: 'a' }, { tipo: 'espada', x: 14.4, z: -20.5, clave: 'a' }, ...(this.baja(0, 1) ? [{ tipo: 'guardia', x: 14.4, z: -23.5, clave: 'a' }] : [])]); J.hud.aviso('Salen de los callejones', 2); this.texto(); }
    if (this.paso_ === 0 && this.vivos('a') === 0) { this.paso_ = 1; this.t = 0; this.tejado4(); this.logra('el patio es vuestro', { p: 1, en: [0.4, -12.5] }, 'o', 'e'); J.hud.dialogo([['Euríloco', '¡Nos asan desde los tejados!', 2.2], ['Odiseo', 'Para eso traemos arcos.', 2]]); J.hud.pista('manda'); this.texto(); }
    if (this.paso_ === 1 && this.vivos('o') === 0) { this.paso_ = 2; this.t = 0; this.logra('la barricada', { p: 2, en: [0.4, -21] }, 'e'); J.hud.subtitulo('Polites', '¡La barricada, Odiseo! ¡Hay que echarla abajo!', 2.6); this.interactua(); this.texto(); const o = J.tropa.orden; if (o.tipo === 'lugar' && Math.abs(o.z + 35) < 4 && Math.abs(o.x) < 5) { const L = this.lugares()[0]; J.ordenes.aLugar(L.sx, L.sz, L); } }
    if (this.paso_ === 2) { // empujan los hombres que haya en su sitio, y tú si arrimas el hombro
      let n = 0; if (J.tropa.orden.empuja) for (const g of J.tropa.l) if (!g.k.lejos && g.enSitio) n++; if (n && Math.random() < dt * 0.8) J.tropa.dice('empuja'); const yo = this.arrima > 0, v = n * 0.034 + (yo ? 0.12 : 0), W = B.muro; this.arrima -= dt;
      // empellones acompasados: el muro cabecea cada vez más hasta que pierde el equilibrio
      if (v) { const f0 = this.ritmo || 0; this.ritmo = f0 + dt * 1.12; const u = this.ritmo % 1; this.emp += v * dt; if (u < f0 % 1) { J.son.toca('crujido', { x: 0, y: 1, z: B.z, vol: 0.5 + 0.5 * this.emp, tono: 0.95 - 0.3 * this.emp }); if (yo) { J.son.toca('grunido', { vol: 0.16, tono: 0.9 }); J.son.toca('paso_madera', { vol: 0.4, tono: 0.55, en: 0.12 }); } J.fx.polvo(Math.random() * 6 - 3, 0.1, B.z - 0.2, 5, 0.7); } this.fEmp = Math.sin(Math.min(1, u / 0.62) * PI) ** 1.4 * Math.min(1, v / 0.12); } else { this.fEmp = 0; this.ritmo = 0; }
      const meta = 0.016 * this.emp + this.fEmp * (0.016 + 0.075 * this.emp); W.vel += ((meta - W.ang) * 150 - W.vel * 13) * dt; W.ang = Math.max(0, W.ang + W.vel * dt); this.coloca(B); this.tTx = (this.tTx || 0) - dt; if (this.tTx <= 0) { this.tTx = 0.25; this.texto(); }
      if (this.emp >= 1) { this.paso_ = 3; this.cae = true; B.muro.ang = Math.max(0.13, B.muro.ang); B.muro.vel = Math.max(0.55, B.muro.vel); J.cola(0.75); this.g.usables = []; J.son.toca('crujido', { x: 0, y: 1, z: B.z, vol: 1, tono: 0.5, ref: 10 }); J.son.toca('crujido', { x: 1, y: 1, z: B.z, vol: 0.8, tono: 0.7, en: 0.45, ref: 10 }); if (J.tropa.orden.empuja) J.ordenes.vuelve(false); this.defensa4(); this.logra('la barricada ha caído', { p: 3, en: [0.3, -30] }); J.hud.subtitulo('Troyano', '¡Han roto la barricada! ¡A ellos!', 2.2); this.texto(); }
    }
    if (this.paso_ >= 3) this.vuelca(dt);
    if (this.paso_ === 3 && this.mas < 2 && this.vivos('b') <= 1) { this.mas = 2; this.nace([{ tipo: 'espada', x: 0.6, z: -49, clave: 'b' }, { tipo: 'guardia', x: 14.4, z: -31, clave: 'b' }, { tipo: 'guardia', x: -1.2, z: -50, clave: 'b' }]); J.hud.aviso('Bajan más de la plaza', 2); this.texto(); }
    if (this.paso_ === 3 && this.vivos('b') === 0) { this.paso_ = 4; this.logra('el estandarte de la calle', { p: 4, en: [0.3, -34] }); this.interactua(); this.texto(); J.hud.subtitulo('Odiseo', 'La calle es nuestra. ¡Que lo vean desde las murallas!', 2.8); }
  }
  // --- 2. la plaza: arriba o de frente
  ini5(h, p) {
    this.paso_ = p; if (p < 2) this.nace([{ tipo: 'arquero', x: -21.0, y: 5.8, z: -70.6, clave: 't', radio: 40, g: 1.2 }, { tipo: 'arquero', x: 17.5, y: 4.7, z: -57.5, clave: 't', radio: 40, g: -1.2 }, { tipo: 'arquero', x: -21.0, y: 5.8, z: -76.2, clave: 't', radio: 40, g: 1.2 }, { tipo: 'arquero', x: 17.5, y: 4.7, z: -66.5, clave: 't', radio: 40, g: -1.2 }].slice(0, h?.v.t ?? 4)); if (p === 1) { this.mas = h.mas || 0; if (this.mas) this.guardia5(); else this.casas5(); } if (p) return;
    this.nace([{ tipo: 'guardia', x: -4.5, z: -54.5, clave: 'p' }, { tipo: 'espada', x: 4.8, z: -55, clave: 'p' }, { tipo: 'guardia', x: 0.4, z: -70, clave: 'p' }, { tipo: 'espada', x: -8, z: -63, clave: 'p' }, ...(this.baja(0, 1) ? [{ tipo: 'guardia', x: 9, z: -62, clave: 'p' }] : [])]); const { J } = this; J.luego(4.5, () => J.hud.dialogo([['Polites', 'Hay arqueros en los tejados, a los dos lados.', 2.6], ['Odiseo', 'Uno por arriba o todos de frente. Yo decido.', 2.6]])); J.luego(12, () => J.hud.pista('trepa', true));
  }
  casas5() { this.nace([{ tipo: 'oficial', x: -17.4, z: -77, clave: 'p' }, { tipo: 'guardia', x: -16.4, z: -78.2, clave: 'p' }, { tipo: 'espada', x: 18.6, z: -73.2, clave: 'p' }, ...(this.baja(0, 1) ? [{ tipo: 'espada', x: 19, z: -52.8, clave: 'p' }] : [])]); }
  guardia5() { this.nace([{ tipo: 'oficial', x: 1.8, z: -78, clave: 'p' }, { tipo: 'guardia', x: -1.6, z: -78.6, clave: 'p' }, { tipo: 'espada', x: 0, z: -79.4, clave: 'p' }]); }
  paso5() {
    const { J } = this; if (this.paso_ === 0 && this.vivos('p') <= 1 && this.t > 6) { this.paso_ = 1; this.t = 0; this.casas5(); this.logra('salen de las casas', { p: 1 }, 't'); J.son.toca('cuerno', { x: 0, y: 5, z: -84, vol: 1, ref: 20, max: 200, tono: 0.85 }); J.hud.aviso('Salen de las casas'); this.texto(); }
    if (this.paso_ === 1 && !this.mas && this.t > 5 && this.vivos('p') <= 1) { this.mas = 1; this.guardia5(); this.logra('la guardia de la ciudadela', { p: 1, mas: 1 }, 't'); J.son.toca('tambor', { x: 0, y: 5, z: -84, vol: 1, ref: 20, max: 200, tono: 0.7 }); J.hud.aviso('Baja la guardia de la ciudadela'); this.texto(); }
    if (this.paso_ === 1 && this.vivos() === 0) { this.paso_ = 2; this.logra('el estandarte de la plaza', { p: 2, en: [0.3, -50] }); this.interactua(); this.texto(); J.hud.subtitulo('Euríloco', 'Diez años mirando esta plaza desde fuera…', 2.8); }
  }
  // --- 3. el contraataque: dos estandartes que defender
  ini6(h) { const { J } = this; this.ola = h?.ola || 0; this.tOla = 3.4; if (this.ola > 3) { this.paso_ = 1; this.an.pon(h.an, h); } if (this.ola) return; J.hud.dialogo([['Diomedes', '¡Odiseo! ¡Vienen por los callejones, a tu espalda!', 2.8], ['Odiseo', 'Dos estandartes y un puñado de hombres. Bastará.', 2.8]]); J.hud.pista('manda2'); J.luego(3, () => { J.son.toca('cuerno', { x: 14, y: 3, z: -24, vol: 1, ref: 24, max: 200, tono: 0.8 }); }); }
  oleada(n) {
    const c = this.est.calle, p = this.est.plaza, C = (tipo, x, z) => ({ tipo, x, z, clave: 'c', meta: [c.x, c.z] }), P = (tipo, x, z) => ({ tipo, x, z, clave: 'd', meta: [p.x, p.z] }), m = this.baja(0, 1);
    const L = [[C('guardia', -14.4, -22), C('espada', 14.4, -21), ...(m ? [C('guardia', 14.4, -24)] : []), P('espada', -17, -77.5), P('guardia', -16, -78.4)], [P('guardia', 18.8, -73), P('espada', 18.8, -76), P('oficial', -17, -77.5), C('espada', -14.4, -21), C('guardia', -14.4, -23.5)], [C('espada', 14.4, -21), C('guardia', 14.4, -23.5), C('guardia', -14.4, -22), P('espada', 0.5, -78.5), P('guardia', -1.2, -79)], [C('oficial', 14.4, -21), C('guardia', -14.4, -22), P('oficial', -17, -77.5), P('espada', 18.8, -74), ...(m ? [P('guardia', -16, -78.4)] : [])]][n];
    for (const g of this.nace(L)) { [g.op.x, g.op.z] = g.op.meta; g.op.radio = 11; g.op.tira = true; } this.J.hud.aviso(['Atacan la calle y la plaza', 'Segunda oleada', 'Bajan de la ciudadela', 'Su última carga'][n], 2.4); this.J.son.toca('tambor', { vol: 0.8, tono: 0.7 });
  }
  paso6(dt) {
    const { J } = this; if (this.paso_) return; this.tOla -= dt; if (this.ola < 4) { if (this.tOla <= 0 || (this.ola > 0 && this.vivos() <= 1 && this.tOla > 3)) { if (this.tOla > 3) this.tOla = 2.5; if (this.tOla <= 0) { if (this.ola && J.hito?.ola !== this.ola) this.logra(['', 'segunda oleada', 'tercera oleada', 'la última carga'][this.ola], { ola: this.ola }); this.oleada(this.ola++); this.tOla = 34; } } }
    for (const k of ['calle', 'plaza']) { const e = this.est[k]; let en = 0, am = 0; for (const g of J.guardias) if (g.vivo && Math.hypot(g.p.x - e.x, g.p.z - e.z) < 4.2) en++; for (const g of J.tropa.l) if (g.tMal <= 0 && Math.hypot(g.p.x - e.x, g.p.z - e.z) < 6.5) am++; if (Math.hypot(J.jug.p.x - e.x, J.jug.p.z - e.z) < 6) am += 2; if (!e.on) continue; if (en > am) e.vida -= dt * 0.055 * Math.min(2, en - am); else if (!en) e.vida = Math.min(1, e.vida + dt * 0.05); if (e.vida < 0.55 && !e.grito) { e.grito = true; J.hud.subtitulo('Polites', k === 'calle' ? '¡El estandarte de la calle! ¡Lo están tumbando!' : '¡Se nos llevan el de la plaza!', 2.6); J.son.toca('alerta', { vol: 0.5 }); } if (e.vida <= 0) { e.on = false; e.grito = false; J.cuenta.estandartes = (J.cuenta.estandartes || 0) + 1; J.hud.aviso(k === 'calle' ? 'Ha caído el estandarte de la calle' : 'Ha caído el estandarte de la plaza', 2.8); J.tropa.anima(-0.15); J.son.toca('cuerpo', { x: e.x, y: 1, z: e.z, vol: 1 }); this.interactua(); } }
    this.tTx = (this.tTx || 0) - dt; if (this.tTx <= 0) { this.tTx = 0.4; this.texto(); }
    if (this.ola >= 4 && this.tOla < 33.5 && this.vivos() === 0 && this.est.calle.on && this.est.plaza.on && this.paso_ === 0) { this.paso_ = 1; J.tropa.tFiesta = 3; J.tropa.anima(0.2); J.son.toca('cuerno', { vol: 0.8, tono: 1.12 }); this.an.empieza(); this.interactua(); this.texto(); }
  }
  // --- 4. las gradas: ellos aguantan abajo, tú trepas y cortas las sogas
  ini7(h, p) {
    const { J } = this; this.paso_ = p; J.horno.varias(J.M.T.antorchas.filter((a) => a.tipo === 'palacio').map((a) => [a.luz, true])); if (p > 2) { this.empalizada(2.18); J.M.guerra.empalizada.v = 0; this.mas = h.mas || 0; if (p === 3) { if (this.mas) this.casa7(); else this.arriba(); } return; } this.nace([{ tipo: 'guardia', x: -2.4, z: -78.6, clave: 'g' }, { tipo: 'espada', x: 2.6, z: -78.4, clave: 'g' }, ...(this.baja(0, 1) ? [{ tipo: 'guardia', x: 0, z: -79.4, clave: 'g' }] : [])]);
    this.nace([{ tipo: 'arquero', x: -8.0, y: 5.0, z: -81.2, clave: 'm', radio: 34 }, { tipo: 'arquero', x: 8.2, y: 5.0, z: -81.2, clave: 'm', radio: 34 }, ...(this.baja(0, 1) ? [{ tipo: 'arquero', x: 13.0, y: 5.0, z: -81.2, clave: 'm', radio: 34 }] : [])].slice(0, h?.v.m ?? 3)); if (p) return; this.nace([{ tipo: 'espada', x: -25.5, y: 5.8, z: -74.5, clave: 's', radio: 9 }, { tipo: 'guardia', x: -12.5, y: 4.8, z: -85.6, clave: 's', radio: 8, g: -PI / 2 }]);
    J.hud.dialogo([['Polites', 'Han cerrado las gradas con una empalizada.', 2.6], ['Odiseo', 'Aguantad aquí, con los escudos en alto. Yo subo por los tejados del oeste.', 3.6]]);
  }
  paso7(dt) {
    const { J } = this, E = J.M.guerra.empalizada, ju = J.jug; for (const q of E.sogas) q.cabo?.paso(dt, (o) => { const a = E.a, S = Math.sin(a), K = Math.cos(a), y = 7.05 - 4.7, z = -87.75 + 87.45; o.set(q.s * 5.0, E.g.position.y + y * K - z * S, E.g.position.z + y * S + z * K); }); if (this.paso_ === 0 && ju.p.y > 4 && ju.p.z < -80.2) { this.paso_ = 1; this.nace([{ tipo: 'espada', x: -9.5, y: 4.8, z: -91, clave: 's', radio: 12 }]); this.texto(); J.hud.subtitulo('Odiseo', 'Las sogas. Si caen, cae todo.', 2.4); }
    if (this.paso_ === 1 && !J.hito?.s && ju.modo === 'pie' && ju.p.y > 4 && !J.usando && E.sogas.some((q) => !q.on) && !this.vivos('s')) this.logra('una soga menos', { p: 1, s: E.sogas.map((q) => (q.on ? 1 : 0)), alto: [ju.p.x, ju.p.y, ju.p.z, ju.g] }, 'm');
    if (E.a > 0 && E.a < 2.17) { E.v = (E.v || 0) + dt * (0.8 + 5.5 * Math.sin(Math.min(E.a, 1.6))); let a = E.a + E.v * dt; if (a >= 2.18) { a = 2.18; J.son.toca('cuerpo', { x: 0, y: 3, z: -84, vol: 1, ref: 12 }); J.son.toca('crujido', { x: 0, y: 3, z: -84, vol: 1, tono: 0.55, ref: 12 }); for (let i = 0; i < 5; i++) J.fx.polvo(i * 2 - 4, 2.5, -83.5, 14, 2); J.jug.tiembla(0.1); for (const g of [...J.guardias]) if (g.vivo && Math.abs(g.p.x) < 5.6 && g.p.z < -80 && g.p.z > -87.3) g.recibe(999, g.p.x, g.p.z - 1, { de: J.tropa.l[0] || g }); J.nav.repasa(-6, 6, -88.4, -86.4); this.arriba(); } this.empalizada(a); }
    if (this.paso_ === 3 && !this.mas && this.t > 5 && this.vivos('f') <= 1) { this.mas = 1; this.casa7(); this.logra('la guardia de la casa', { p: 3, mas: 1, en: [0, -89] }); J.son.toca('cuerno', { x: 0, y: 7, z: -98, vol: 1, tono: 0.8, ref: 18 }); J.hud.aviso('La guardia de la casa', 2); this.texto(); }
    if (this.paso_ === 3 && this.vivos('f') === 0 && this.t > 4) { this.paso_ = 4; this.logra('las gradas son vuestras', { p: 4, en: [0, -89] }); this.interactua(); this.texto(); J.hud.subtitulo('Odiseo', 'Detrás de ese bronce está Deífobo.', 2.6); }
  }
  casa7() { this.nace([{ tipo: 'espada', x: 17.5, z: -90.5, clave: 'f' }, { tipo: 'guardia', x: -17.5, z: -90.5, clave: 'f' }, { tipo: 'oficial', x: -16, z: -89, clave: 'f' }, ...(this.baja(0, 1) ? [{ tipo: 'guardia', x: 16, z: -89, clave: 'f' }] : [])]); }
  arriba() { const { J } = this; this.paso_ = 3; this.t = 0; if (!(J.hito?.p > 2)) this.logra('la empalizada ha caído', { p: 3, en: [0, -79] }); J.tropa.anima(0.2); J.son.toca('cuerno', { vol: 0.8, tono: 1.1 }); J.ordenes.vuelve(false); J.tropa.ordena({ tipo: 'lugar', x: 0, y: 4.8, z: -90, g: PI }); J.hud.subtitulo('Euríloco', '¡Está abajo! ¡Arriba todos!', 2.4); this.nace([{ tipo: 'oficial', x: 7.5, z: -90.6, clave: 'f' }, { tipo: 'guardia', x: 9.5, z: -88.8, clave: 'f' }, { tipo: 'guardia', x: -14, z: -90, clave: 'f' }, ...(this.baja(0, 1) ? [{ tipo: 'espada', x: 11.5, z: -90, clave: 'f' }] : [])]); this.texto(); J.luego(9, () => { if (this.fase === 7 && J.tropa.orden.x === 0) J.ordenes.vuelve(false); }); }
  // La soga: el puñal la va serrando, saltan los cabos uno a uno y al final da el latigazo
  cabo(q) { return q.cabo ||= new Cabo(q.g.children.find((m) => m.name === 'soga'), q.pts, q.r, 0.72, 4.8); }
  sierra(q, u) {
    const { J } = this, c = q.cabo, t = u.t, D = u.faena.punto(), s = Math.cos(t * VAIVEN), g = J.jug.g, lx = -Math.cos(g), lz = Math.sin(g), n = c.corta(u.t / u.mant, lx * s * 0.0012 + Math.sin(g) * 0.0004, -0.0003, lz * s * 0.0012 + Math.cos(g) * 0.0004);
    const v = Math.floor(t * VAIVEN / PI); if (v !== q.v) { q.v = v; J.son.toca('cuerda', { vol: 0.5, tono: 1.5 + 0.25 * (v % 2) }); hebras(J, D, 3, 0.9); }
    if (n && u.t < u.mant) { J.son.toca('arco_suelta', { vol: 0.75, tono: 0.62 }); J.son.toca('crujido', { x: q.x, y: 6, z: q.z, vol: 0.7, tono: 1.1 }); J.jug.tiembla(0.022); hebras(J, D, 14, 1.8); }
  }
  corta(q) { const { J } = this, E = J.M.guerra.empalizada, D = q.uso.faena.punto(); q.on = false; q.cabo.corta(1, 0, 0, 0); q.cabo.rompe(); hebras(J, D, 26, 3); J.son.toca('arco_suelta', { vol: 1, tono: 0.42 }); J.son.toca('silbido', { vol: 0.6, tono: 0.7 }); J.son.toca('crujido', { vol: 0.8, tono: 0.7 }); J.jug.tiembla(0.045); J.jug.empujon = -0.03; if (E.sogas.every((s) => !s.on)) { E.v = 0; this.empalizada(0.02); E.caja.activa = false; this.paso_ = 2; J.hud.olvida(); } else J.hud.subtitulo('Odiseo', 'Una. Falta la otra.', 1.8); this.interactua(); this.texto(); }
  // --- 5. la casa de Deífobo
  ini8() { const { J } = this; if (J.jug.p.z > -89) { J.jug.coloca(0, 4.8, -90.2, PI); J.tropa.coloca(0, -89.4, PI); } const entra = () => { this.puerta(1.75); J.nav.repasa(-3, 3, -93.4, -91); J.jug.coloca(0, 4.8, -96.4, PI); J.tropa.coloca(0, -96.0, PI); this.combate8(); J.entraJuego(); }; if (this.etJefe) { entra(); return; } this.puerta(this.entreabre || 0); J.cine.empieza(casaDeDeifobo(J, this), () => { this.etJefe = 1; entra(); J.logra({ et: 1, n: 'frente a frente' }); }); }
  combate8() { const { J } = this; const [b] = this.nace([{ tipo: 'comandante', x: 0, z: -108.4, clave: 'jefe' }]); J.jefe = b; const e = this.etJefe; for (let i = 1; i < e; i++) b.cambia(); b.alPasar = (n) => this.faseJefe(n); if (e > 1) J.luego(0.3, () => this.faseJefe(Math.min(e, 3), true)); else this.nace([{ tipo: 'guardia', x: -5.5, z: -106.5, clave: 'k' }, { tipo: 'espada', x: 5.5, z: -106.5, clave: 'k' }]); this.paso_ = 1; J.hud.pista('embiste'); this.texto(); }
  // Si caes, vuelves al momento del combate al que habías llegado
  faseJefe(n, otra = false) {
    const { J } = this; if (n < 4) this.etJefe = n; if (n < 4 && !otra) { J.logra({ et: n, n: n === 2 ? 'su guardia' : 'la casa en llamas' }); J.jug.vino = Math.min(4, J.jug.vino + 1); J.tropa.anima(0.15); } J.son.toca('cuerno', { x: 0, y: 6, z: -112, vol: 1, tono: 0.75, ref: 20 }); J.hud.olvida(); if (n === 2) { J.hud.subtitulo('Deífobo', '¡A mí la guardia! ¡Que no salga ninguno!', 2.6); this.nace([{ tipo: 'espada', x: -3, z: -113, clave: 'k' }, { tipo: 'guardia', x: 3, z: -113, clave: 'k' }, { tipo: 'arquero', x: -11.6, y: 9.76, z: -104, clave: 'k', radio: 40 }, { tipo: 'arquero', x: 11.6, y: 9.76, z: -108, clave: 'k', radio: 40 }]); }
    if (n === 3) { J.hud.subtitulo('Deífobo', '¡Si arde Troya, arderás con ella!', 2.6); J.jug.tiembla(0.08); for (const a of this.f8 || []) a.luz.on = true; this.nace([{ tipo: 'oficial', x: 0, z: -113, clave: 'k' }]); } if (n === 4) J.hud.pista('remata'); this.texto();
  }
  paso8() { const { J } = this; if (this.paso_ === 1 && J.jefe && !J.jefe.vivo) { this.paso_ = 2; J.hud.objetivo('', ''); J.luego(0.4, () => { for (const g of J.guardias) if (g.vivo) g.recibe(999, J.jug.p.x, J.jug.p.z, { de: J.tropa.l[0] || g }); }); J.luego(2.8, () => { J.cuenta.troya = true; J.punto(9, { cine: 1 }); J.cine.empieza(victoriaFinal(J, this), () => J.victoria()); }); } }

  // ------------------------------------------------------------ lo que se toca
  // El hacha contra la madera: la barricada de la calle y la puerta de Anténor
  astilla(d) {
    const { J } = this, ju = J.jug, p = ju.p; if (this.fase === 6 && this.paso_ && this.an.p === 0) return this.an.hachazo(d); const B = J.M.guerra.barricada;
    if (this.fase !== 4 || this.paso_ !== 2 || p.y > 1 || Math.abs(p.x) > 5 || Math.abs(p.z - B.z) > 2.6 || Math.abs(difAng(ju.g, p.z > B.z ? PI : 0)) > 0.95) return false;
    const Q = { x: p.x + Math.sin(ju.g) * 1.5, y: 1.25, z: p.z + Math.cos(ju.g) * 1.5 }; this.emp += d.pesado ? 0.17 : 0.09; B.muro.vel += 0.22; J.son.toca('hachazo', { ...Q, vol: 1.1, tono: 0.70 }); J.son.toca('crujido', { ...Q, vol: 0.7, tono: 0.8, en: 0.04 }); hebras(J, Q, 16, 2.6); J.fx.polvo(Q.x, 0.2, Q.z, 6, 0.8); return true;
  }
  interactua() {
    const { J } = this, U = this.g.usables = [], E = J.M.guerra.empalizada, clava = (k, txt, haz) => { const e = this.est[k]; U.push({ x: e.x, y: e.y + 1, z: e.z, r: 2.2, texto: 'Clavar el estandarte', mant: 2.1, cola: 0.45, faena: this.asta(e), ok: () => !e.on, empieza: () => { e.g.visible = e.mano = true; e.golpe = false; this.alza(e, 0); }, mientras: (p) => this.alza(e, p), suelta: () => { e.mano = false; if (!e.on) { e.g.visible = false; e.alza = 0; } }, haz: () => { this.alza(e, 1); e.mano = false; e.alza = 1; this.tomada(k, txt); haz?.(); } }); };
    if (this.fase === 4) { if (this.paso_ === 2) U.push({ x: 0, y: 1, z: -34.9, r: 5.2, texto: 'Empujar la barricada', mant: 60, guarda: true, faena: this.contraMuro(), ok: () => J.jug.p.y < 1 && Math.abs(J.jug.p.x) < 4.8 && J.jug.p.z < -33.2, mientras: () => { this.arrima = 0.15; J.usoP = this.emp; }, haz() { } }); if (this.paso_ === 4) clava('calle', 'La calle es vuestra', () => J.luego(2.6, () => { if (J.jug.vivo) this.sigue(5); })); }
    if (this.fase === 5 && this.paso_ === 2) clava('plaza', 'La plaza es vuestra', () => J.luego(3, () => { if (J.jug.vivo) this.sigue(6); }));
    if (this.fase === 6) for (const k of ['calle', 'plaza']) clava(k, 'Estandarte en pie', () => { this.est[k].grito = false; }); if (this.fase === 6 && this.paso_) this.an.usables(U);
    if (this.fase === 7) { for (const q of E.sogas) U.push({ x: q.x, y: q.y, z: q.z, r: 1.9, texto: 'Cortar la soga', ...this.corte(q) }); if (this.paso_ === 4) { clava('gradas', 'Las gradas son vuestras', () => this.logra('las puertas de bronce', { p: 4, gr: 1, en: [0, -89] })); U.push({ x: 0, y: 5.8, z: -91.4, r: 2.4, texto: 'Abrir las puertas de bronce', mant: 2.6, guarda: true, faena: this.hojas(), ok: () => this.est.gradas.on, mientras: (p, dt, u) => this.abreHojas(p, u), suelta: () => { for (const h of J.M.palacio) h.col.activa = true; }, haz: () => { this.entreabre = this.aPuerta; this.sigue(8); } }); } }
  }
  corte(q) { // dónde ponerse, a dónde mirar y por dónde se corta
    const { J } = this, c = this.cabo(q), P = c.punto, T = c.eje, punto = () => { const v = c.x[1][0]; return { x: v.x, y: v.y, z: v.z, tx: T.x, ty: T.y, tz: T.z }; }, o = { mant: 2.7, guarda: true, cola: 0.45, ok: () => q.on && J.jug.p.y > 4, empieza: () => { q.v = -1; }, mientras: (p, dt, u) => this.sierra(q, u), haz: () => this.corta(q), faena: { tipo: 'corta', pie: true, punto, sitio: () => ({ x: P.x - q.s * 0.60, z: P.z - 0.10 }), mira: () => ({ x: P.x, y: P.y - 0.02, z: P.z }) } }; q.uso = o; return o;
  }
  // El estandarte: entra desde el hombro, se levanta a pulso y se clava de un golpe seco
  asta(e) { const en = (h) => { _v.set(0, h, 0).applyQuaternion(e.g.quaternion).add(e.g.position); return [_v.x, _v.y, _v.z]; }, ju = this.J.jug; return { tipo: 'agarra', pie: true, max: 0.50, baja: (p, fin) => 0.24 * suave(0.80, 0.88, p) * (1 - suave(0.2, 1, fin)), sitio: () => { const [x, z] = e.n || [0, 1]; return { x: e.x + x * 0.60, z: e.z + z * 0.60 }; }, mira: () => ({ x: e.x, y: ju.p.y + 1.42 + 0.55 * (e.sube || 0), z: e.z }), manos: () => [en(1.10), en(1.44)], eje: () => { _v.set(0, 1, 0).applyQuaternion(e.g.quaternion); return [_v.x, _v.y, _v.z]; } }; }
  alza(e, p) {
    const { J } = this, ju = J.jug; if (p === 0) { const dx = ju.p.x - e.x, dz = ju.p.z - e.z, d = Math.hypot(dx, dz); e.n = d > 0.25 ? [dx / d, dz / d] : [-Math.sin(ju.g), -Math.cos(ju.g)]; }
    const [nx, nz] = e.n, a = 1.2 * (1 - suave(0, 0.34, p)) + 0.05 * Math.sin(p * 26) * suave(0.86, 0.87, p) * (1 - suave(0.88, 1, p)), sube = p < 0.78 ? 0.08 + 0.40 * suave(0.26, 0.70, p) : 0.48 * (1 - Math.min(1, ((p - 0.78) / 0.07) ** 2)), H = 1.27; e.sube = sube;
    _qa.setFromAxisAngle(_v.set(-nx, 0, -nz), a); e.g.quaternion.copy(_qa).multiply(_qb.setFromAxisAngle(_v.set(0, 1, 0), 0.2)); _v.set(0, H, 0).applyQuaternion(_qa); e.g.position.set(e.x - _v.x, e.y + H + sube - _v.y, e.z - _v.z);
    if (p >= 0.85 && !e.golpe) { e.golpe = true; J.son.toca('cuerpo', { vol: 0.9, tono: 0.8 }); J.son.toca('choque', { vol: 0.35, tono: 0.6 }); J.son.toca('grunido', { vol: 0.25, tono: 0.85 }); J.jug.tiembla(0.07); J.fx.polvo(e.x, e.y + 0.05, e.z, 14, 1.1); J.fx.chispas(e.x, e.y + 0.05, e.z, 0, 0.6, 0, 8); } if (p < 0.02 && !e.oye) { e.oye = true; J.son.toca('cuerda', { vol: 0.5, tono: 0.7 }); } if (p > 0.5) e.oye = false;
  }
  // Las hojas de bronce: pesan, ceden a empellones y se abren hacia dentro
  hojas() { const ju = this.J.jug, z0 = -92.15, en = (s, h) => { const a = this.aPuerta || 0, l = 1.8 - 0.27; return [s * (1.8 - l * Math.cos(a)) + s * 0.10 * Math.sin(a), h, z0 - l * Math.sin(a) + 0.10 * Math.cos(a)]; }; return { tipo: 'empuja', pie: true, fuerza: () => this.fHoja || 0, sitio: () => ({ x: 0, z: z0 + 0.62 - 1.53 * Math.sin(this.aPuerta || 0) }), mira: () => ({ x: 0, y: ju.p.y + 1.45, z: z0 - 1.2 }), manos: () => [en(-1, ju.p.y + 1.36), en(1, ju.p.y + 1.34)], avance: () => 0.10 * (this.fHoja || 0) }; }
  abreHojas(p, u) { const { J } = this, a = 0.42 * tirones(p, 3); for (const h of J.M.palacio) h.col.activa = false; this.fHoja = limita((a - (this.aPuerta || 0)) * 60); this.puerta(Math.max(this.aPuerta || 0, a)); for (const h of J.M.palacio) h.col.activa = false; const v = Math.floor(p * 3); if (v !== u.v) { u.v = v; J.son.toca('crujido', { x: 0, y: 6, z: -92, vol: 1, tono: 0.42 }); J.son.toca('grunido', { vol: 0.2, tono: 0.8 }); J.jug.tiembla(0.02); } }
  // Las manos contra el muro: un hueco entre los hombres, palmas a la altura del pecho
  contraMuro() {
    const { J } = this, W = J.M.guerra.barricada.muro, ju = J.jug, enMuro = (x, y) => { const S = Math.sin(W.ang), K = Math.cos(W.ang); return [x, y * K + W.cara * S, W.z - y * S + W.cara * K]; }; let hx = null;
    return { tipo: 'empuja', pie: true, fuerza: () => this.fEmp || 0, sitio: () => { if (hx === null || Math.abs(hx - ju.p.x) > 1.6) { let mc = 1e9; for (let x = -2.9; x <= 3.0; x += 0.1) { let d = 9; for (const g of J.tropa.l) if (J.tropa.orden.empuja && !g.k.lejos && g.enSitio) d = Math.min(d, Math.abs(g.p.x - x)); const c = Math.abs(x - ju.p.x) + 4 * Math.max(0, 0.57 - d); if (c < mc) { mc = c; hx = x; } } } return { x: hx, z: W.z + W.cara + 0.52 }; }, mira: () => ({ x: ju.p.x, y: 1.36, z: W.z }), manos: () => [enMuro(ju.p.x - 0.20, 1.335), enMuro(ju.p.x + 0.20, 1.315)], avance: () => 0.03 + 0.13 * (this.fEmp || 0) + (this.paso_ > 2 ? 0.10 : 0) };
  }
  // Sitios que se pueden señalar con el silbido encendido
  lugares() {
    const l = [], f = this.fase; if (f === 4 && this.paso_ === 2) l.push({ x: 0, y: 1.3, z: -36.4, sx: 0, sz: -35.62, r: 4.4, g: PI, nombre: 'Echar abajo la barricada', corto: 'Empujad', empuja: true }); if (f === 6) for (const k of ['calle', 'plaza']) { const e = this.est[k]; l.push({ x: e.x, y: e.y + 1.7, z: e.z, r: 1.6, g: k === 'calle' ? 0 : PI, nombre: k === 'calle' ? 'Defender la calle' : 'Defender la plaza', corto: 'Defended' }); } if (f === 6 && this.paso_) this.an.lugares(l); return l;
  }
  texto() {
    const { J } = this, h = J.hud, f = this.fase, p = this.paso_, n = this.vivos();
    if (f === 4) p === 0 ? h.objetivo('Abre paso en el patio', `Quedan ${this.vivos('a')}`) : p === 1 ? h.objetivo('Acaba con los arqueros del tejado', 'Señálaselos a tus hombres o usa tu arco') : p === 2 ? h.objetivo('Derriba la barricada', this.emp > 0.01 ? `Cede: ${Math.round(this.emp * 100)} %` : 'Manda a tus hombres a empujar, o empuja con ellos') : p === 3 ? h.objetivo('Toma la calle', `Quedan ${this.vivos('b')}`) : h.objetivo('Clava el estandarte', 'Que toda Troya lo vea');
    if (f === 5) p < 2 ? h.objetivo('Toma la plaza', `Tejados: ${this.vivos('t')} · Abajo: ${this.vivos('p')}`) : h.objetivo('Clava el estandarte', 'Junto al caballo');
    if (f === 6 && p) this.an.texto((a, b) => h.objetivo(a, b)); else if (f === 6) { const e = this.est, s = (q) => (q.on ? Math.round(q.vida * 100) + ' %' : 'caído'); h.objetivo('Defiende los dos estandartes', `Calle: ${s(e.calle)} · Plaza: ${s(e.plaza)}`); }
    if (f === 7) p === 0 ? h.objetivo('Busca otra subida', 'Por los tejados del oeste, hasta la muralla') : p === 1 ? h.objetivo('Corta las sogas de la empalizada', `Quedan ${J.M.guerra.empalizada.sogas.filter((q) => q.on).length}`) : p < 4 ? h.objetivo('Toma las gradas', p === 3 ? `Quedan ${this.vivos('f')}` : '') : h.objetivo(this.est.gradas.on ? 'Abre las puertas de bronce' : 'Clava el estandarte', this.est.gradas.on ? 'La casa de Deífobo' : 'En lo alto de las gradas');
    if (f === 8 && p === 1) h.objetivo('Derrota a Deífobo', J.jefe?.etapa === 4 ? 'Está vencido. Acércate y remátalo.' : n > 1 ? 'Que tus hombres contengan a su guardia' : 'Es entre él y tú');
  }
  marcas() {
    const { J } = this, l = [], f = this.fase, p = this.paso_, ju = J.jug, e = this.est, gs = (c, color = '#c4553c') => { for (const g of J.guardias) if (g.vivo && g.clave === c) l.push({ x: g.p.x, y: g.ojos() + 0.75, z: g.p.z, color, sec: true }); };
    if (f === 4) { if (p === 1) gs('o'); else if (p === 2) l.push({ x: 0, y: 2.3, z: -36.4 }); else if (p === 4) l.push({ x: e.calle.x, y: 1.6, z: e.calle.z }); if (p === 2 || p === 3) gs('e'); }
    if (f === 5) { if (p === 2) l.push({ x: e.plaza.x, y: 1.6, z: e.plaza.z }); else { gs('t'); if (this.vivos('p') < 3) gs('p'); } }
    if (f === 6 && p) this.an.marcas(l); else if (f === 6) for (const k of ['calle', 'plaza']) l.push({ x: e[k].x, y: 3.9, z: e[k].z, color: !e[k].on ? '#c4553c' : e[k].vida < 0.7 ? '#e08a3c' : '#ece3d0' });
    if (f === 7) { if (p === 0) { const q = ju.p.y < 3 ? [-20.0, 1.6, -65.6] : ju.p.z > -68.6 && ju.p.y < 5 ? [-24, 5.2, -68.2] : [-24, 6.4, -81.4]; l.push({ x: q[0], y: q[1], z: q[2] }); } else if (p === 1) for (const q of J.M.guerra.empalizada.sogas) { if (q.on) l.push({ x: q.x, y: q.y + 0.6, z: q.z }); } else if (p === 4) l.push(e.gradas.on ? { x: 0, y: 6.8, z: -91.9 } : { x: e.gradas.x, y: 6.4, z: e.gradas.z }); else gs('f'); }
    if (f === 8 && J.jefe?.vivo) l.push({ x: J.jefe.p.x, y: J.jefe.ojos() + 0.8, z: J.jefe.p.z, color: '#c4553c' }); return l;
  }
  alCaer(g) { this.texto(); if (g.k.duro) this.J.frena(0.16); }
  paso(dt) {
    const { J } = this; this.t += dt; this['paso' + this.fase](dt); if (this.fase === 6 && this.paso_ || this.fase === 7) this.an.paso(dt); penumbra(J, this.an.p > -1 && this.fase < 8 ? [this.an] : []);
    for (const k in this.est) { const e = this.est[k]; if (!e.g.visible || e.mano) continue; const o = e.on ? 1 : 0; e.alza = e.on ? Math.min(1, e.alza + dt * 1.6) : J.usando ? e.alza : Math.max(0, e.alza - dt * 0.8); const a = suave(0, 1, e.alza), incl = e.on ? (1 - e.vida) * 0.35 * Math.sin(J.t * 5) : 0; e.g.rotation.set((1 - a) * 1.45 + incl, 0.2, 0); e.g.position.x = e.x; e.g.position.z = e.z; e.g.position.y = e.y - (1 - a) * 0.05; void o; }
    this.mat.u.uTiempo.value = J.t; if (J.jug.flechas <= 0 && J.tropa.arqueros.length) { this.tFle += dt; if (this.tFle > 7) { this.tFle = 0; J.jug.flechas = 6; J.son.toca('cuerda', { vol: 0.5 }); J.hud.aviso(J.tropa.arqueros[0].nombre + ' te pasa seis flechas', 2); } } else this.tFle = 0;
    retiraCuerpos(J, this.baja(7, 11));
  }
}
const _v = new THREE.Vector3(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(); void mezcla; void acerca;
