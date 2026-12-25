// La isla de bronce. Se vence a un hijo de Eolo a tres toques, se suelta su viento y se mete en el odre antes de que te tire; y así tres veces. Luego, el cordón de plata y el odre a bordo.
//  pasos: 0 el asalto · 1 su viento anda suelto: correr al odre · 2 meterlo dentro (y vuelta al 0) · 3 cerrar y atar · 4 bajarlo a la nave
import { Etapa, EnBrazos, PI, hyp, az } from './etapa.js';
import { Remolino, Racha, Odre } from '../graficos/viento.js';
import { XE, TERRAZA, RT, AMARRE_E } from '../mundo/telepilo.js';
import { limita, suave, acerca, difAng } from '../nucleo/mates.js';
import { hebras } from './faenas.js';

const ASALTOS = [['eolidaE'], ['eolidaL'], ['eolidaL', 'eolidaE']], COLOR = [[0.72, 0.84, 1.0], [1.0, 0.86, 0.68], [0.78, 0.95, 0.84]], CUANTO = [3.6, 4.4, 5.2], ESPERA = [15, 14, 16];
// Dónde aguarda cada hijo antes y después de su asalto: al borde, lejos de las bocas
const SITIO = [[-8.6, -4.6], [8.8, -4.4], [-10.4, -1.6], [10.6, -1.0]];
export class Terraza extends Etapa {
  constructor(S, h, p) { super(S); this.v = typeof h?.v === 'number' ? h.v : 0; this.a = 0; this.rem = []; this.br = null; void p; }
  donde(h, p) { return p > 3 ? [XE, -3.6, PI] : p > 0 ? [XE, -3.8, PI] : [XE, 7.2, PI]; }
  ini(h, p) {
    const { S, J, M } = this, A = M.eolia.ara; this.eolo = S.fig('eolo', { x: XE, z: -7.9, g: 0, pose: 'libre' }); this.eolo.p.y = TERRAZA; this.eolo.ani.mirada = 0; for (const [x, z, g, m] of [[-4.2, -8.3, 0.4, 'doncella'], [4.3, -8.4, -0.4, 'doncellaB']]) if (J.cal.rango > 0) S.fig(m, { x: XE + x, z, g });
    this.pub = SITIO.slice(0, J.cal.rango < 1 ? 3 : 4).map(([x, z], i) => S.fig(i % 2 ? 'eolidaB' : 'eolida', { x: XE + x, z, g: Math.atan2(-x, 2 - z), pose: 'espada', armas: 'es' }));
    this.odre = this.mia(new Odre(M.escena, M.tex.tela)); this.odre.lleno = this.v / 3; this.enAra(); void A; this.racha = this.mia(new Racha(M.escena, { n: J.cal.rango < 1 ? 220 : 420, caja: [26, 9, 26], largo: 0.16 }));
    if (p === 0) this.duelo(); else if (p === 1) this.suelto(); else if (p === 4) { this.odre.ata(true); this.odre.lleno = 1; } if (p) this.odre.g.visible = true;
  }
  enAra(ata) { const A = this.M.eolia.ara, f = this.odre.lleno; this.odre.g.visible = true; this.odre.pon(A.x, A.y + 0.10 + 0.27 * f, A.z + 0.52, 0, 0.08 + 0.10 * f, 1); if (ata) this.odre.ata(true); this.odre.forma(0.016); }

  // ------------------------------------------------------------ el duelo
  duelo() { if (!this.v) this.J.hud.dialogo([['Eolo', 'A tres toques, y de plano. Que nadie se haga daño en mi casa.', 3.4]]); this.asalto(Math.min(2, this.v)); }
  asalto(n) {
    const { S, J } = this, L = ASALTOS[n]; this.a = n; const f = L.map((_, i) => this.pub[n + i]); for (const q of f) if (J.figurantes.includes(q)) q.quita(); S.gente = S.gente.filter((g) => !f.includes(g)); const H = S.nace(L.map((tipo, i) => ({ tipo, x: XE + SITIO[n + i][0], z: SITIO[n + i][1], y: TERRAZA, g: 0, estado: 'combate', clave: 'h', fuera: [XE + SITIO[n + i][0], SITIO[n + i][1]], alToque: (g) => this.toque(g), alCeder: () => this.cedio() })));
    for (const g of H) { g.bl = J.jug; g.tBl = 9; } J.hud.pista('toques', true); S.interactua(); for (let i = 0; i < n; i++) { if (!this.rem[i]) this.remolino([-6, 6.5][i], [6, 5][i], [0, 2.4][i]); this.rem[i].meta = 1; } if (n) J.hud.aviso(n > 1 ? '¡Los remolinos empujan al borde!' : '¡Cuidado con el remolino!', 2.4);
  }
  remolino(x, z, f) { const r = this.mia(new Remolino(this.M.escena, { x: XE + x, y: TERRAZA, z, r: 1.5, h: 5.2, a: 1 })); r.f = f; this.rem.push(r); return r; }
  toque(g) { const { J } = this; J.gloria(6); J.hud.aviso(g.toques < 3 ? `Toque ${g.toques} de 3` : '¡Tres toques!', 1.1); }
  cedio() { const { S, J } = this; J.gloria(25, 'Asalto ganado'); if (S.vivos('h')) return; J.jug.vida = Math.min(100, J.jug.vida + 40); for (const r of this.rem) r.meta = 0; J.luego(0.9, () => { if (!this.va || S.paso_) return; this.logra(['el primer asalto', 'el segundo asalto', 'los hijos de Eolo, vencidos'][this.v], { p: 1, v: this.v }); this.suelto(); this.pasa(1); }); }
  // El que pierde suelta su viento: sopla desde su boca, empuja hacia el borde y no espera
  suelto() { const { J, S, M } = this, B = this.B = M.eolia.bocas[this.v]; this.dA = 0; this.f = 'suelto'; this.tS = 0; J.hud.visto('toques'); S.di('suelto' + this.v, ['Eolo', ['Bien. Pero ahora su viento anda suelto. El odre está en el ara: mételo dentro.', 'Otro viento suelto. Al odre, antes de que te lleve.', 'Y ese es el Euro, que no hace caso ni a su padre. ¡El odre!'][this.v], 3.4]); J.son.toca('cuerno', { x: B.x, y: B.y, z: B.z, vol: 0.8, tono: [0.62, 0.86, 1.08][this.v], ref: 22, max: 160 }); J.luego(1.4, () => this.va && S.paso_ === 1 && J.hud.aviso(`¡${['El Bóreas', 'El Noto', 'El Euro'][this.v]} anda suelto! Corre al odre`, 2.6)); }
  corre(dt) { const { J } = this, ju = J.jug, a = this.rumbo(), s = Math.sin(a), c = Math.cos(a), i = this.v, e = suave(0.6, 5, this.tS += dt); this.fz = acerca(this.fz || 0, 0.35 + 0.45 * e, 2.2, dt); J.son.bucle('viento', 0.25 + 0.7 * this.fz); this.racha.pon(0.85 * this.fz, -s * 15, -0.6, -c * 15); this.racha.color(...COLOR[i]); if (!J.uso) { const k = (4 + 1.5 * i) * e * (0.8 + 0.2 * Math.sin(this.t * 2.3)); ju.v.x -= s * k * dt; ju.v.z -= c * k * dt; } }
  // Con el viento dentro, el odre vuelve al ara por el aire, y a por el siguiente
  vuelve() { const { J, S } = this, q = this.odre.g.position; this.br?.suelta(); this.br = null; this.vue = { x: q.x, y: q.y, z: q.z, t: 0 }; J.son.toca('silbido', { vol: 0.5, tono: 0.7 }); S.di('otra' + this.v, ['Eolo', this.v > 1 ? 'Dos dentro. Los que quedan pelean juntos.' : 'Uno dentro. El siguiente prefiere la lanza.', 2.6]); this.pasa(0); this.f = null; J.luego(2.4, () => this.va && S.paso_ === 0 && this.asalto(this.v)); }

  // ------------------------------------------------------------ los vientos
  toma() { const { J } = this; this.br = new EnBrazos(this.S, this.odre); this.odre.cerrado = 0; this.odre.cordon.visible = false; J.son.toca('cuerda', { vol: 0.5, tono: 0.7 }); this.sopla(0.9); J.hud.fija('viento'); }
  // Avisa de cuál viene y, a los pocos segundos, sopla
  sopla(t = 2.4) { const { J, M } = this, B = M.eolia.bocas[this.v]; this.f = 'avisa'; this.tV = t; this.B = B; this.pr = 0; this.dA = 0; this.cambio = false; J.son.toca('caracola' in (J.son.b || {}) ? 'caracola' : 'cuerno', { x: B.x, y: B.y, z: B.z, vol: 0.8, tono: [0.62, 0.86, 1.08][this.v], ref: 22, max: 160 }); J.hud.aviso(`Viene ${['el Bóreas, del norte', 'el Noto, del sur', 'el Euro, del este'][this.v]}`, 2.2); this.S.interactua(); }
  rumbo() { const p = this.ju.p; return Math.atan2(this.B.x - p.x, this.B.z - p.z) + this.dA; }
  viento(dt) {
    const { J, S, B } = this, ju = J.jug, i = Math.min(2, this.v), a = this.rumbo(), d = difAng(ju.g, a), s = Math.sin(a), c = Math.cos(a), usa = J.ent.mantiene('usar') && !J.bloqueo; this.tV -= dt; const sopla = this.f === 'sopla'; this.fz = acerca(this.fz || 0, sopla ? 1 : this.f === 'avisa' ? 0.35 : 0, 2.2, dt); J.son.bucle('viento', 0.25 + 0.7 * this.fz);
    this.racha.pon(0.85 * this.fz, -s * 15, -0.6, -c * 15); this.racha.color(...COLOR[i]);
    if (this.f === 'avisa') { this.br.paso(dt, 0, 0.2 + 0.25 * i); if (this.tV <= 0) { this.f = 'sopla'; this.tV = this.tT = ESPERA[i]; } return; }
    if (this.f === 'dentro') { this.br.paso(dt, 0.15, 1); if (this.tV <= 0) { if (this.v > 2) { this.br.paso(dt, 0, 0.8); this.logra('los tres vientos, en el odre', { p: 3, v: 3 }); this.pasa(3); S.di('ata', ['Eolo', 'Al ara con él, y átalo antes de que se lo piensen.', 2.6]); } else this.vuelve(); } return; }
    // soplando: si la boca del odre lo encara y se aguanta el tirón, va entrando
    const cara = Math.abs(d) < 0.38, mete = cara && usa; this.meta = mete ? 1 : cara ? 0.45 : 0.1; this.br.paso(dt, this.meta, 0.3 + 0.25 * i + (mete ? 0.4 : 0)); this.tG = (this.tG || 0) - dt;
    ju.v.x -= s * (mete ? 1.6 : 4.2) * dt * 5; ju.v.z -= c * (mete ? 1.6 : 4.2) * dt * 5; // empuja hacia atrás
    if (mete) { this.pr = Math.min(1, this.pr + dt / CUANTO[i]); this.tV += dt * 0.65; const q = (0.36 + 0.13 * i) * Math.sin(this.t * (1.15 + 0.35 * i) + i * 2) + 0.16 * Math.sin(this.t * 3.7); ju.g += q * dt; ju.cab += 0.10 * Math.sin(this.t * 2.9) * dt; ju.tiembla(0.010); if (this.tG < 0) { this.tG = 1.3; J.son.toca('grunido', { vol: 0.35, tono: 0.85 }); } const n = this.br.n; for (let k = 0; k < 3; k++) { const r = 1.6 + Math.random() * 2.2, x = az(1.6), y = az(1.4); J.fx.una(n.x + s * r + c * x, n.y + 0.5 * r * 0.4 + y, n.z + c * r - s * x, -s * r * 3.2 - c * x * 3.2, -(0.2 * r + y) * 3.2, -c * r * 3.2 + s * x * 3.2, 0.30, 0.012 + Math.random() * 0.022, ...COLOR[i], 0.5, 0); } this.odre.lleno = (i + suave(0, 1, this.pr)) / 3; }
    else this.pr = Math.max(0, this.pr - dt * 0.05);
    if (i === 2 && !this.cambio && this.pr > 0.42) { this.cambio = true; this.dM = 1.25; J.hud.aviso('¡Cambia de lado!', 1.6); J.son.toca('silbido', { vol: 0.9, tono: 0.5 }); } if (this.cambio) this.dA = acerca(this.dA, this.dM, 2.0, dt);
    if (this.pr >= 1) { this.f = 'dentro'; this.v++; this.tV = 1.5; J.gloria(30, ['El Bóreas, dentro', 'El Noto, dentro', 'El Euro, dentro'][i]); J.son.toca('silbido', { vol: 0.8, tono: 0.35 }); J.son.toca('pisoton', { vol: 0.5, tono: 1.3 }); ju.tiembla(0.08); J.hud.hecho('viento'); if (this.v < 3) this.logra(`${this.v} de 3 vientos`, { p: 0, v: this.v }); S.texto(); }
    else if (this.tV <= 0) { J.cuenta.escapes = (J.cuenta.escapes || 0) + 1; this.odre.lleno = i / 3; J.hud.aviso('Se ha escapado', 1.8); S.di('esc' + J.cuenta.escapes, ['Eolo', ['Ese volverá. Siempre vuelven. Ponle la boca del odre de cara.', 'No lo persigas: espéralo, y aguanta.', 'Otra vez. Los vientos no se cansan.'][(J.cuenta.escapes - 1) % 3], 3]); this.sopla(3.2); }
  }

  // ------------------------------------------------------------ por el aire
  empujan(dt) {
    const { J } = this, ju = J.jug; for (const r of this.rem) { r.paso(dt); if (r.fijo) { r.p.x = r.x0 + Math.sin(this.t * 0.8 + r.f) * 0.8; } else { const a = this.t * 0.34 + r.f * 1.6, R = 7.4 + 2.2 * Math.sin(this.t * 0.51 + r.f); r.p.x = XE + Math.cos(a) * R; r.p.z = 1.5 + Math.sin(a) * R * 0.8; r.dobla(-Math.sin(a) * 0.8, Math.cos(a) * 0.8); } const dx = ju.p.x - r.p.x, dz = ju.p.z - r.p.z, d = hyp(dx, dz) || 1; if (r.meta > 0 && d < 2.3 && Math.abs(ju.p.y - r.p.y) < 2) { const k = suave(2.3, 0.7, d), l = hyp(ju.p.x - XE, ju.p.z) || 1; let ex = (ju.p.x - XE) / l, ez = ju.p.z / l; if (r.fijo) { ex = r.ex; ez = r.ez; } ju.v.x += (ex * 40 + dx / d * 16) * k * dt; ju.v.z += (ez * 40 + dz / d * 16) * k * dt; ju.tiembla(0.02 * k); if (!(this.tSil > J.t)) { this.tSil = J.t + 0.9; J.son.toca('silbido', { x: r.p.x, y: r.p.y + 1, z: r.p.z, vol: 0.8, tono: 0.45 }); } if (Math.random() < dt * 20) J.fx.polvo(ju.p.x + az(1), ju.p.y, ju.p.z + az(1), 2, 1.4); } }
  }
  // Quien cae por el borde vuelve por el aire: en esta isla no se ahoga nadie
  cae() { const { J } = this, ju = J.jug, x = ju.p.x - XE; if (ju.p.y > TERRAZA - 3.2 || (hyp(x, ju.p.z) < RT - 0.4) || this.M.altura(ju.p.x, ju.p.z) > -1) return; ju.coloca(XE + x * 0.45, TERRAZA + 0.02, Math.max(-3, ju.p.z * 0.45), Math.atan2(-x, -ju.p.z)); J.fundido = 1; ju.vida = Math.max(14, ju.vida - 14); J.son.toca('silbido', { vol: 1, tono: 0.4 }); J.hud.aviso('Un viento te devuelve a la terraza', 2.2); this.caidas = (this.caidas || 0) + 1; this.S.di('cae', ['Eolo', 'Con cuidado. El suelo se acaba antes que mi hospitalidad.', 2.8]); }

  // ------------------------------------------------------------ el cordón y la bajada
  ata() { const { J } = this; this.odre.ata(true); J.gloria(20, 'Atado con plata'); J.son.toca('trinquete', { vol: 0.5, tono: 1.4 }); this.logra('el odre, atado', { p: 4, v: 3 }); this.br = new EnBrazos(this.S, this.odre); this.S.di('baja', ['Eolo', 'Al cuarto, el Céfiro, lo dejo suelto. Él te empujará hasta tu casa.', 3.4], ['Eolo', 'Y no lo abras. Ni tú, ni nadie.', 2.4]); const r = this.remolino(0, 0, 0); r.fijo = true; r.x0 = XE + 15.2; r.p.z = 24.4; r.p.y = 3.4; r.ex = 0.5; r.ez = 0.86; this.pasa(4); }
  sube() { const { J, S } = this, n = this.M.deEolo; this.br.suelta(); this.br = null; const p = n.g.localToWorld(n.g.position.clone().set(0.1, 1.05, -3.4)); this.odre.pon(p.x, p.y + 0.5, p.z, 0.4, 0.9, 0); J.son.toca('paso_madera', { vol: 0.7, tono: 0.6 }); J.gloria(30, 'El odre, a bordo'); S.di('fin', ['Euríloco', '¿Qué llevas ahí, que se mueve?', 2], ['Odiseo', 'Nada que os importe. Todavía.', 2.2]); S.interactua(); this.listo = true; J.luego(4.4, () => this.va && S.acaba()); }
  usables() {
    const { J, S } = this, p = S.paso_, A = this.M.eolia.ara, U = [], ju = J.jug, yo = this;
    if (p === 1) U.push({ x: A.x, y: A.y + 0.2, z: A.z, r: 2.1, texto: 'Tomar el odre', mant: 0.7, cola: 0.1, ok: () => !this.br, faena: { tipo: 'agarra', baja: () => 0.10, sitio: () => ({ x: A.x, z: A.z + 1.15 }), mira: () => ({ x: A.x, y: A.y + 0.15, z: A.z + 0.45 }), manos: () => { const q = this.odre.g.position; return [[q.x - 0.10, q.y, q.z], [q.x + 0.10, q.y, q.z]]; }, eje: () => [0, 1, 0] }, haz: () => { this.pasa(2); this.toma(); } });
    if (p === 2 && this.br) U.push({ get x() { return ju.p.x; }, get y() { return ju.p.y + 1; }, get z() { return ju.p.z; }, r: 9, texto: 'Aguantar el tirón', ok: () => yo.f === 'sopla' });
    if (p === 2 && !this.br) U.push({ x: A.x, y: A.y + 0.2, z: A.z, r: 2.1, texto: 'Tomar el odre', mant: 0.6, ok: () => !this.br, haz: () => this.toma() });
    if (p === 3) U.push({ x: A.x, y: A.y + 0.2, z: A.z, r: 2.2, texto: 'Atar con el cordón de plata', mant: 2.6, cola: 0.4, ok: () => !this.odre.cordon.visible, faena: { tipo: 'ata', fina: 0.62, baja: () => 0.06, sitio: () => ({ x: A.x, z: A.z + 1.25 }), punto: () => { const q = this.odre.g.position; return { x: q.x, y: q.y - 0.02, z: q.z - 0.02 }; }, mira: () => { const q = this.odre.g.position; return { x: q.x, y: q.y - 0.05, z: q.z - 0.1 }; } }, empieza: () => { this.br?.suelta(); this.br = null; this.enAra(); this.atando = true; }, mientras: (q, dt) => { this.odre.cerrado = suave(0, 0.9, q); this.odre.bulle = 1 - 0.4 * q; if (Math.random() < dt * 5) hebras(J, this.odre.g.position, 1, 0.5); if (!(this.tNu > J.t)) { this.tNu = J.t + 0.7; J.son.toca('cuerda', { vol: 0.4, tono: 1.2 }); J.jug.tiembla(0.02); } }, haz: () => { this.atando = false; this.ata(); } });
    if (p === 4 && !this.listo) U.push({ x: XE + AMARRE_E.x, y: 2.1, z: 30.4, r: 2.4, texto: 'Dejar el odre a bordo', mant: 0.7, ok: () => !this.listo, haz: () => this.sube() });
    return U;
  }
  paso(dt) {
    const { S, J } = this, p = S.paso_, ju = J.jug; this.empujan(dt); this.cae(); this.racha.paso(dt, J.cam.position); this.eolo.ani.foco = { x: ju.p.x, y: ju.ojos() - 0.2, z: ju.p.z };
    if (p === 2 && this.br) this.viento(dt); else if (p === 1) { this.corre(dt); this.odre.bulle = 0.2 + this.v * 0.3; this.odre.forma(dt); } else if (this.vue) { const V = this.vue, A = this.M.eolia.ara, f = this.odre.lleno, u = suave(0, 1, V.t = Math.min(1, V.t + dt / 0.9)); this.odre.pon(V.x + (A.x - V.x) * u, V.y + (A.y + 0.10 + 0.27 * f - V.y) * u + 1.5 * u * (1 - u) * 4 * 0.6, V.z + (A.z + 0.52 - V.z) * u, 0, 0.08 + 0.10 * f, 1); this.odre.forma(dt); this.fz = acerca(this.fz || 0, 0, 2, dt); this.racha.pon(0.6 * this.fz, 6, 0, 3); if (V.t >= 1) { this.vue = null; this.enAra(); } } else { this.fz = acerca(this.fz || 0, 0, 2, dt); this.racha.pon(0.6 * this.fz, 6, 0, 3); if (this.br) this.br.paso(dt, 0, p > 2 ? 0.9 : 0.3); else if (p !== 4 || this.listo) { this.odre.bulle = this.v * 0.3; this.odre.forma(dt); } if (p === 3 && !this.br && !J.uso && !J.colaF && !this.odre.cordon.visible) this.enAra(); }
    if (p === 2 && !this.br && this.tP > 0.3 && !this.v) this.toma(); if (p === 4 && !this.br && !this.listo) { this.br = new EnBrazos(S, this.odre); }
  }
  alCaer() { }
  texto(E) {
    const p = this.S.paso_, n = this.S.vivos('h'), B = ['el Bóreas', 'el Noto', 'el Euro'][this.v]; if (p === 0) n ? E(n > 1 ? 'Toca tres veces a cada uno' : 'Tócalo tres veces', `Vientos: ${this.v} de 3 · Toques: ` + this.J.guardias.filter((g) => g.vivo && g.clave === 'h').map((g) => `${g.toques} de 3`).join(' · ')) : E('Toma aire', `Vientos: ${this.v} de 3`); else if (p === 1) E('Corre al odre', `${B[0].toUpperCase() + B.slice(1)} anda suelto. Está sobre el ara`); else if (p === 2) this.v > 2 ? E('') : this.f === 'sopla' ? E(`Mete ${B} en el odre`, this.pr > 0.01 ? `${Math.round(this.pr * 100)} %` : 'Encáralo y aguanta') : E(`Busca de dónde viene ${B}`, `Vientos: ${this.v} de 3`); else if (p === 3) E('Cierra el odre', 'En el ara, con el cordón de plata'); else if (p === 4) E(this.listo ? '' : 'Lleva el odre a la nave', this.listo ? '' : 'Por la rampa, hasta el muelle');
  }
  marcas(l, m) { const p = this.S.paso_, A = this.M.eolia.ara; if (p === 0) this.S.enemigos(l, 'h'); if (p === 1 || p === 3) l.push({ x: A.x, y: A.y + 1.2, z: A.z }); if (p === 2 && this.B && this.v < 3 && this.f === 'avisa') { const a = this.rumbo(), q = this.ju.p; l.push({ x: q.x + Math.sin(a) * 13, y: TERRAZA + 3.2, z: q.z + Math.cos(a) * 13, color: '#9fd0f0' }); } if (p === 4 && !this.listo) { const q = this.ju.p; q.y > 11 && q.x < XE + 15 ? m(XE + 15, 7.2, 2) : l.push({ x: XE + AMARRE_E.x, y: 3.6, z: 30.8 }); } }
  medidor() { if (this.S.paso_ !== 2 || this.f !== 'sopla') return null; const d = difAng(this.ju.g, this.rumbo()); return { tipo: 'viento', a: -d, v: this.pr, ok: Math.abs(d) < 0.38, t: limita(this.tV / this.tT) }; }
}
