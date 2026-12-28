// El hoyo. Un codo por cada lado, cavado con la espada; miel, vino, agua y harina; las dos víctimas, y la sangre. Entonces vienen los muertos, y hay que tenerlos lejos
// hasta que beba Tiresias. A una sombra no se la mata: el tajo la deshace y vuelve. La que bebe recobra la carne, y te quita una copa.
//  pasos: 0 cavar · 1 verter · 2 las víctimas · 3 la primera oleada · 4 Elpénor · 5 la segunda · 6 la tercera, con la madre · 7 Tiresias
import { Etapa, hyp, az } from './etapa.js';
import { Res } from './rebano.js';
import { FOSO } from '../mundo/erebo.js';
import { CAVA } from './faenas.js';
import { Chorro } from './vino.js';
import { limita, suave, acercaAng } from '../nucleo/mates.js';

export const SANGRE = { x: FOSO.x, z: FOSO.z };
// Cuántas en cada oleada, cuántas a la vez, cada cuánto sale una y cuántas veces vuelve
const OLAS = { 3: { n: 6, a: 4, cada: 2.4, arrojo: 1 }, 5: { n: 8, a: 6, cada: 2.0, arrojo: 2 }, 6: { n: 10, a: 7, cada: 1.8, arrojo: 2 } }, COPAS = 4;
const LIBRA = [['Verter la miel', [0.40, 0.20, 0.03], 'miel'], ['Verter el vino', [0.13, 0.012, 0.022], 'vino'], ['Verter el agua y la harina', [0.30, 0.32, 0.32], 'agua']];

export class Hoyo extends Etapa {
  constructor(S) { super(S); this.cav = 0; this.lib = 0; this.copas = COPAS; this.sal = 0; this.tS = 0; }
  donde() { return [2.2, -26.4, Math.atan2(FOSO.x - 2.2, FOSO.z + 26.4)]; }
  ini(h, p) {
    const { J, S } = this, ju = this.ju; this.copas = h?.c ?? COPAS; this.cav = p >= 1 ? 1 : 0; this.lib = p >= 2 ? 3 : 0; S.hoyo(this.cav, p >= 3 ? 1 : 0); S.hombres(ju.p.x, ju.p.z + 1, ju.g); this.coloca(); if (p < 3) this.victimas(); else S.hoguera(5.4, -35.2, true); this.turba(p);
    if (p >= 3) this.empieza(p); else if (!h) S.di('ini', ['Odiseo', 'Aquí. Un codo por cada lado.', 2.2], ['Perimedes', 'Nosotros sujetamos a las víctimas.', 2]);
  }
  coloca() { this.J.tropa.ordena({ tipo: 'lugar', x: -2.6, z: -31.6, y: this.S.suelo(-2.6, -31.6), g: Math.PI }); }
  victimas() { const { J } = this; this.res = [[-3.6, -27.4, 4], [-4.6, -28.6, 2]].map(([x, z, c], i) => { const r = this.mia(new Res(J, { x, z, g: 1.6 - i * 0.5, tam: i ? 0.98 : 1.12, capa: c })); r.estado = 'atado'; return r; }); }
  // Cuanta más sangre, más gente al otro lado de los ríos
  turba(p) { const u = this.M.turba.rio.material.uniforms; this.uG = p >= 3 ? 1 : 0.7; u.uGana.value = this.uG; }
  // ------------------------------------------------------------ el rito
  usables() {
    const { J, S } = this, l = [], y = this.M.altura(FOSO.x, FOSO.z), P = () => ({ x: FOSO.x, y: y - 0.02, z: FOSO.z }), cerca = (r) => () => { const p = this.ju.p, dx = p.x - FOSO.x, dz = p.z - FOSO.z, d = hyp(dx, dz) || 1; return { x: FOSO.x + dx / d * r, z: FOSO.z + dz / d * r }; }, ANTES = (k) => () => { const q = cerca(k)(); return { x: q.x, y: y + 0.05, z: q.z }; }, base = { x: FOSO.x, y: y + 0.9, z: FOSO.z, r: 2.9 };
    if (S.paso_ === 0) l.push({ ...base, texto: 'Cavar el hoyo con la espada', mant: CAVA * 6, cola: 0.35, guarda: true, ok: () => this.cav < 1, faena: { tipo: 'cava', pie: true, baja: () => 0.44, punto: P, mira: ANTES(0.52), sitio: cerca(1.12) }, mientras: (p, dt, u) => this.palada(p, u), haz: () => { this.cav = 1; S.hoyo(1); J.gloria(20, 'Un codo de tierra'); this.logra('el hoyo', { p: 1 }); this.pasa(1); } });
    if (S.paso_ === 1) l.push({ ...base, get texto() { return LIBRA[Math.min(2, l.n || 0)][0]; }, mant: 1.5, cola: 0.35, ok: () => this.lib < 3, faena: { tipo: 'liba', pie: true, baja: () => 0.30, punto: P, mira: ANTES(0.42), sitio: cerca(1.05) }, mientras: (p, dt, u) => this.chorro(p, dt, u), haz: () => { J.son.toca('chapoteo', { vol: 0.35, tono: 0.8 }); this.lib++; l.n = this.lib; if (this.lib >= 3) { S.di('lib', ['Euríloco', 'Miel, vino, agua y harina blanca. Como ella mandó.', 2.6]); this.pasa(2); } else S.interactua(); } }), l.n = this.lib;
    if (S.paso_ === 2) l.push({ ...base, texto: 'Ofrecer las víctimas', mant: 1.1, ok: () => !this.tO, faena: { tipo: 'cuello', pie: true, baja: () => 0.30, punto: P, mira: P, sitio: cerca(1.4) }, haz: () => { this.tO = 0.001; for (const r of this.res) r.bala(1); J.son.estado('tension'); } });
    return l;
  }
  palada(p, u) { const { J, S } = this, y = this.M.altura(FOSO.x, FOSO.z), n = Math.floor(u.t / CAVA - 0.44); S.hoyo(Math.max(0.05, p)); if (n !== u.n && n >= 0) { u.n = n; J.son.toca('paso_tierra', { vol: 1, tono: 0.55 }); J.son.toca('blando', { vol: 0.4, tono: 1.3 }); for (let i = 0; i < 22; i++) J.fx.una(FOSO.x + az(0.5), y + 0.05, FOSO.z + az(0.5), az(2.2), 0.8 + Math.random() * 1.7, az(2.2), 0.5 + Math.random() * 0.4, 0.012 + Math.random() * 0.022, 0.10, 0.085, 0.07, 0.9, 7); this.ju.tiembla(0.02); } }
  chorro(p, dt, u) { const { J } = this, B = u.faena.boca, C = LIBRA[Math.min(2, this.lib)][1]; if (!B) return; const p0 = this.ju.p, dx = FOSO.x - p0.x, dz = FOSO.z - p0.z, d = hyp(dx, dz) || 1; const H = this.hilo ||= this.mia(new Chorro(J)), M = H.m.material, y = this.M.altura(FOSO.x, FOSO.z) - 0.10, T = Math.sqrt(Math.max(0.05, B.y - y) / 4.9), vx = dx / d * 1.9, vz = dz / d * 1.9; M.color.setRGB(...C); M.emissive.setRGB(...C); M.emissiveIntensity = 0.35; H.pon(B, vx, vz, T, u.t || 0, 0.62); this.tH = 0.08; for (let i = 0; i < 3; i++) J.fx.una(B.x + vx * T + az(0.05), y + 0.03, B.z + vz * T + az(0.05), az(0.7), 0.5 + Math.random() * 0.5, az(0.7), 0.22, 0.003 + Math.random() * 0.004, ...C, 0.9, 7); if ((this.tG = (this.tG || 0) - dt) < 0) { this.tG = 0.28; J.son.toca('trago', { vol: 0.35, tono: 0.8 + Math.random() * 0.3 }); } }
  // Se cierran los ojos; cuando se abren, ya está hecho
  ofrenda(dt) {
    const { J, S } = this, a = this.tO, t = this.tO += dt, va = (x) => a < x && t >= x; S.guino = t < 0.5 ? suave(0, 0.5, t) : t < 2.0 ? 1 : 1 - suave(2.0, 2.7, t); if (va(0.55)) J.son.toca('silbido', { vol: 0.7, tono: 1.2 }); if (va(0.75)) { J.son.toca('carne', { vol: 0.8, tono: 0.8 }); J.son.toca('balido', { vol: 0.4, tono: 0.5 }); } if (va(1.2)) J.son.toca('chapoteo', { vol: 0.5, tono: 0.55 });
    if (va(1.4)) { for (const r of this.res) { r.quita(); this.cosas.splice(this.cosas.indexOf(r), 1); } this.res = null; S.hoyo(1, 1); S.hoguera(5.4, -35.2, true); this.M.turba.rio.material.uniforms.uGrito.value = 1; } if (va(1.9)) { J.son.toca('aliento', { vol: 1, tono: 0.5 }); J.son.toca('aliento', { vol: 0.8, tono: 0.38, en: 0.5 }); } if (t > 2.75) { this.tO = 0; S.guino = 0; this.turba(3); this.logra('la sangre', { p: 3, c: this.copas }); this.empieza(3); this.pasa(3); }
  }
  // ------------------------------------------------------------ las oleadas
  empieza(p) {
    const { J, S } = this, o = OLAS[p]; this.sal = 0; this.tS = 1.2; this.madre = null; if (o) { this.ola = { ...o, n: J.cal.rango < 1 ? Math.round(o.n * 0.8) : o.n, a: Math.max(3, S.baja(o.a - 2, o.a)) }; J.son.estado('combate'); J.son.toca('llamada', { vol: 0.6, tono: 0.5 }); }
    if (p === 3) { S.di('o3', ['Odiseo', 'Ya vienen. Que ninguna llegue a la sangre.', 2.4]); J.hud.pista('difunto', true); } else if (p === 5) S.di('o5', ['Euríloco', 'Más. Y estos llevan armas.', 1.8]); else if (p === 6) S.di('o6', ['Odiseo', 'El adivino está cerca. Una vez más.', 2.2]); else if (p === 4) this.elpenor();
  }
  bebe(g) { const { J, S } = this; J.cuenta.beb8 = (J.cuenta.beb8 || 0) + 1; const habia = this.copas; this.copas = Math.max(2, this.copas - 1); J.hud.aviso(habia > this.copas ? 'Ha bebido. Una copa menos' : 'Ha bebido', 1.6); S.di('beb', ['Perimedes', '¡Ese ya es de carne! ¡Y pega como si viviera!', 2.2]); void g; }
  oleada(dt) {
    const { J, S } = this, o = this.ola, vi = S.vivos('s'); if (this.sal < o.n && (this.tS -= dt) <= 0 && vi < o.a) { this.sal++; this.tS = o.cada * (vi < 2 ? 0.4 : 1); S.sombras(1, FOSO.x, FOSO.z, { sangre: SANGRE, arrojo: o.arrojo, alBeber: (g) => this.bebe(g), vel: 1.7 + 0.15 * Math.random() + (S.paso_ === 6 ? 0.2 : 0) }); }
    if (S.paso_ === 6 && !this.madre && this.sal >= Math.ceil(o.n / 2)) this.llegaMadre(); if (this.sal >= o.n && !vi && !(this.madre && !this.madre.quieta)) { if ((this.tF = (this.tF || 0) + dt) > 1.3) { this.tF = 0; this.gana(); } }
  }
  gana() {
    const { J, S } = this, p = S.paso_; J.son.estado('sigilo'); J.gloria(30 + 10 * p, 'La sangre, a salvo'); const T = J.tropa; for (const g of T.l) g.vida = g.k.vida; if (p === 3) { this.logra('la primera oleada', { p: 4, c: this.copas }); this.empieza(4); this.pasa(4); } else if (p === 5) { this.logra('la segunda oleada', { p: 6, c: this.copas }); this.empieza(6); this.pasa(6); } else { J.cuenta.limpia8 = J.cuenta.beb8 ? 0 : 1; J.cuenta.copas8 = this.copas - 1; this.logra('la tercera oleada', { p: 7, c: this.copas }); this.pasa(7); }
  }
  // ------------------------------------------------------------ Elpénor, el que se cayó del tejado
  elpenor() {
    const { J, S } = this, [g] = S.nace([{ tipo: 'elpenorS', x: -6.6, z: -38.4, g: 0.6, clave: 'e', estado: 'combate', tarda: 0.6, sangre: SANGRE, hasta: 2.2, alParar: (q, t) => { if (t > 0.3) this.habla(q); }, alLlegar: (q) => this.habla(q), alHerir: () => this.herida('Elpénor', 'Odiseo… soy yo.') }]); g.estado = 'combate'; this.elp = g; J.son.estado('sigilo'); S.di('el0', ['Euríloco', 'Ese no trae armas.', 1.8]); void J;
  }
  herida(q, t) { this.J.cuenta.tocados8 = (this.J.cuenta.tocados8 || 0) + 1; this.S.di('her' + q, [q, t, 1.8]); }
  habla(g) {
    if (this.tE !== undefined) return; const { S } = this; this.tE = 0; g.estado = 'guion'; g.control = (q, dt) => { q.frena(dt); q.pinta(dt); const p = this.ju.p; q.g = acercaAng(q.g, Math.atan2(p.x - q.p.x, p.z - q.p.z), 4, dt); q.ani.postura('libre'); q.ani.foco = { x: p.x, y: p.y + 1.6, z: p.z }; };
    S.di('elp', ['Odiseo', 'Elpénor. Has llegado antes a pie que yo en la nave.', 3], ['Elpénor', 'Me dormí en el tejado de Circe. Bajé por donde no había escalera.', 3.6], ['Elpénor', 'No me dejes allí sin llorarme. Quémame con mis armas, y clava mi remo sobre la tumba.', 4.4], ['Odiseo', 'Lo haré.', 1.4]); S.texto();
  }
  // ------------------------------------------------------------ la madre, entre los demás
  llegaMadre() {
    const { S } = this, [g] = S.nace([{ tipo: 'anticleaS', x: 7.6, z: -37.4, g: -0.7, clave: 'm', estado: 'combate', tarda: 0, sangre: SANGRE, hasta: 1.8, alParar: (q, t) => { S.di('m0', ['Odiseo', 'Madre… La dejé viva en Ítaca.', 2.6]); if (t > 1.5) this.aparta(q); }, alLlegar: (q, dt) => { if ((q.tL = (q.tL || 0) + dt) > 1.2) { this.bebe(q); this.aparta(q); } }, alHerir: () => this.herida('Odiseo', '¡No! Es mi madre.') }]); g.estado = 'combate'; this.madre = g; S.di('m1', ['Perimedes', 'Viene una mujer. Sola.', 1.8]); S.texto();
  }
  // Se retira unos pasos y espera, de pie, a que le toque
  aparta(g) { const { S } = this; if (g.quieta) return; g.quieta = true; g.estado = 'guion'; const X = 7.2, Z = -36.2; S.di('m2', ['Odiseo', 'Todavía no, madre. Primero, el adivino.', 2.4]); g.control = (q, dt) => { q.pinta(dt); const d = hyp(X - q.p.x, Z - q.p.z); if (d > 0.6 && !q.lle) q.anda(X, Z, 1.2, dt, 0.4, q.p.y); else { q.lle = true; q.frena(dt); q.g = acercaAng(q.g, Math.atan2(FOSO.x - q.p.x, FOSO.z - q.p.z), 3, dt); } q.ani.postura('dama'); }; S.texto(); }
  // ------------------------------------------------------------ el paso del tiempo
  paso(dt) {
    if (this.hilo && (this.tH -= dt) <= 0) this.hilo.m.visible = false;
    const { J, S } = this; this.res?.forEach((r) => { r.paso(dt); r.aparta(this.ju.p); }); const u = this.M.turba.rio.material.uniforms; if (u.uGrito.value > 0) u.uGrito.value = Math.max(0, u.uGrito.value - dt * 0.25); if (this.tO) this.ofrenda(dt); if (!this.va || S.guino > 0.5) return; const p = S.paso_;
    if (OLAS[p]) this.oleada(dt);
    else if (p === 4 && this.tE !== undefined) { this.tE += dt; if (this.tE > 13.2 && !this.ido) { this.ido = true; this.elp.humo(24); this.elp.seVa(); J.gloria(30, 'Una promesa'); } if (this.tE > 14.6) { this.tE = undefined; this.logra('la promesa', { p: 5, c: this.copas }); this.empieza(5); this.pasa(5); } }
    else if (p === 7) { if (this.tP > 0.8) S.di('tir', ['Euríloco', 'Mirad. Trae un bastón de oro. Los demás se apartan.', 2.8]); if (this.tP > 4.2 && !this.fin_) { this.fin_ = true; S.acaba(); } }
  }
  texto(E) {
    const p = this.S.paso_, q = OLAS[p] ? this.S.vivos('s') + this.ola.n - this.sal : 0; if (p === 0) E('Cava el hoyo', 'Junto a la peña, con la espada'); else if (p === 1) E('Vierte las libaciones', `${this.lib} de 3`); else if (p === 2) E('Ofrece las víctimas', 'El carnero negro y la oveja'); else if (p === 4) E(this.tE === undefined ? 'Alguien viene sin armas' : 'Escucha a Elpénor', this.tE === undefined ? 'Ponte delante, sin golpearlo' : ''); else if (p === 7) E('Envaina', 'Llega Tiresias'); else if (this.madre && !this.madre.quieta && this.madre.vivo) E('Tu madre se acerca a la sangre', 'Ponte delante. No la golpees'); else E('Que no lleguen a la sangre', q === 1 ? 'Queda una' : `Quedan ${q}`);
  }
  marcas(l, m) {
    const p = this.S.paso_; if (p < 3) m(FOSO.x, FOSO.z, 1.2); if (OLAS[p]) { for (const g of this.J.guardias) if (g.vivo && g.clave === 's' && g.estado === 'combate') l.push({ x: g.p.x, y: g.ojos() + 0.6, z: g.p.z, color: g.tBe > 0 || g.carne ? '#ff5a3a' : '#9fc4c0', sec: !(g.tBe > 0) }); } const q = p === 4 ? this.elp : this.madre && !this.madre.quieta ? this.madre : null; if (q?.vivo && this.tE === undefined) l.push({ x: q.p.x, y: q.p.y + 2.2, z: q.p.z, color: '#ffb04a' });
  }
  medidor() { return this.S.paso_ >= 3 ? { tipo: 'copas', n: this.copas, de: COPAS, pide: this.J.guardias.some((g) => g.tBe > 0) } : null; }
}
void limita;
