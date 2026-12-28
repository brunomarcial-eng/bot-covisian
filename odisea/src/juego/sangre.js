// Los que dejaste en Troya. Quedan entre una y tres copas, y son tres los que esperan: la madre, Aquiles y Agamenón. Se llena la copa en el hoyo y se lleva
// sin derramarla entre sombras que la quieren para ellas. Luego queda Áyax, que no pide sangre: contra él se gana bajando la espada.
//  pasos: 0 dar de beber · 1 tres abrazos · 2 Áyax · 3 se aleja
import { Etapa, hyp, az } from './etapa.js';
import { FOSO } from '../mundo/erebo.js';
import { ensombrece } from '../personajes/sombra.js';
import { bebeMadre, bebeAquiles, bebeAgamenon } from './cine8.js';
import { limita, suave, acerca, acercaAng } from '../nucleo/mates.js';

const QUIEN = {
  madre: { m: 'anticlea', n: 'tu madre', x: -7.4, z: -26.2, pose: 'dama', armas: '', escena: bebeMadre, dice: ['Odiseo', 'Mi madre no me mira. Sin sangre no sabe quién soy.', 2.8] },
  aquiles: { m: 'aquiles', n: 'Aquiles', x: 7.8, z: -32.6, pose: 'libre', armas: 'es', escena: bebeAquiles, dice: ['Euríloco', 'Aquiles. Hasta aquí le hacen sitio.', 2.4] },
  agamenon: { m: 'agamenon', n: 'Agamenón', x: -2.4, z: -38.4, pose: 'libre', armas: '', escena: bebeAgamenon, dice: ['Perimedes', 'Ese es el rey. ¿Quién ha podido con él?', 2.4] },
};
const ABRAZOS = [['Odiseo', 'Madre.', 1.4], ['Odiseo', '¿Por qué te me escapas?', 1.8], ['Anticlea', 'Porque ya no hay carne que abrazar. Vuelve con los vivos.', 3.2]];

export class Sangre extends Etapa {
  constructor(S) { super(S); this.dados = []; this.copa = 0; this.nab = 0; this.pulso = 0; this.tDer = 0; }
  donde() { return [2.6, -26.6, Math.atan2(FOSO.x - 2.6, FOSO.z + 26.6)]; }
  ini(h, p) {
    const { J, S } = this, ju = this.ju; this.dados = h?.d ? [...h.d] : []; this.n = h?.c ?? limita(J.cuenta.copas8 ?? 2, 1, 3); this.de = this.n + this.dados.length; J.cuenta.dados8 = Math.max(J.cuenta.dados8 || 0, this.dados.length); S.hoguera(5.4, -35.2, true); S.hombres(ju.p.x, ju.p.z + 1, ju.g); J.tropa.ordena({ tipo: 'lugar', x: 0.4, z: -32.4, y: S.suelo(0.4, -32.4), g: Math.PI });
    this.q = {}; for (const [k, o] of Object.entries(QUIEN)) { if (this.dados.includes(k)) continue; const f = S.fig(o.m, { x: o.x, z: o.z, g: Math.atan2(FOSO.x - o.x, FOSO.z - o.z), armas: o.armas, pose: o.pose, papel: k === 'madre' ? 'dama' : 'sereno' }); f.som = ensombrece(f.per, { vida: 0, presencia: 1 }); f.pre = 1; f.vi = 0; f.k = k; f.control = (g, dt) => this.espera(g, dt); this.q[k] = f; }
    if (p >= 2) this.ajax(); else if (!h) S.di('ini', ['Odiseo', this.n > 1 ? `Queda sangre para ${this.n === 3 ? 'tres copas' : 'dos copas'}. ¿A quién se la doy?` : 'Queda una sola copa. ¿A quién se la doy?', 3.2]);
  }
  fin() { for (const f of Object.values(this.q || {})) f.som?.quita?.(); this.S.porte = null; super.fin(); }
  // Miran la sangre; al acercarse la copa, a quien la trae
  espera(f, dt) { const p = this.ju.p, d = hyp(p.x - f.p.x, p.z - f.p.z), q = this.copa > 0 && d < 9 ? p : { x: FOSO.x, y: f.p.y - 1.6, z: FOSO.z }; f.g = acercaAng(f.g, Math.atan2(q.x - f.p.x, q.z - f.p.z), 1.6, dt); f.ani.foco = { x: q.x, y: q.y + 1.6, z: q.z }; f.vx = f.vz = 0; f.som.pon({ vida: f.vi, presencia: f.pre, herida: f.he || 0, pie: f.p.y }); if (d < 6.5 && !f.vista) { f.vista = true; this.S.di('v' + f.k, QUIEN[f.k].dice); } }
  // ------------------------------------------------------------ la copa
  usables() {
    const { J, S } = this, l = [], y = this.M.altura(FOSO.x, FOSO.z), P = () => ({ x: FOSO.x, y: y + 0.02, z: FOSO.z }), cerca = (o, r) => () => { const p = this.ju.p, dx = p.x - o.x, dz = p.z - o.z, d = hyp(dx, dz) || 1; return { x: o.x + dx / d * r, z: o.z + dz / d * r }; };
    if (S.paso_ === 0) {
      l.push({ x: FOSO.x, y: y + 0.9, z: FOSO.z, r: 2.9, texto: 'Llenar la copa', mant: 1.3, cola: 0.05, ok: () => !this.copa && this.n > 0, faena: { tipo: 'llenaC', pie: true, baja: () => 0.62, punto: P, mira: P, sitio: cerca(FOSO, 0.95) }, haz: () => this.llena() });
      for (const [k, f] of Object.entries(this.q)) l.push({ x: f.p.x, y: f.p.y + 1, z: f.p.z, r: 2.3, texto: `Dar de beber a ${QUIEN[k].n}`, mant: 1.0, cola: 0.1, ok: () => this.copa > 0 && !this.dados.includes(k), faena: { tipo: 'ofrece', pie: true, punto: () => ({ x: f.p.x + Math.sin(f.g) * 0.22, y: f.p.y + 1.42, z: f.p.z + Math.cos(f.g) * 0.22 }), mira: () => ({ x: f.p.x, y: f.p.y + 1.5, z: f.p.z }), sitio: cerca(f.p, 0.95) }, haz: () => this.da(k) });
    }
    if (S.paso_ === 1) { const f = this.q.madre; l.push({ get x() { return f.p.x; }, y: f.p.y + 1, get z() { return f.p.z; }, r: 2.4, texto: 'Abrazarla', mant: 1.3, cola: 0.4, ok: () => !(this.tA > 0) && this.nab < 3, faena: { tipo: 'abraza', pie: true, punto: () => ({ x: f.p.x, y: f.p.y + 1.25, z: f.p.z }), mira: () => ({ x: f.p.x, y: f.p.y + 1.45, z: f.p.z }), sitio: cerca(f.p, 0.72) }, mientras: (p) => { f.he = suave(0.45, 0.85, p); f.pre = 1 - 0.75 * suave(0.5, 0.95, p); if (p > 0.5 && Math.random() < 0.6) this.humo(f, 2); }, suelta: () => { f.he = 0; f.pre = 1; }, haz: () => this.escapa(f) }); }
    if (S.paso_ === 2) { const ju = this.ju; l.push({ get x() { return ju.p.x; }, get y() { return ju.p.y + 1; }, get z() { return ju.p.z; }, r: 9, texto: 'Baja la espada', mant: 1.5, ok: () => !!this.ay && (this.ay.nA >= 3 || this.ay.nE >= 6) && ju.arma === 'espada', empieza: () => { this.ay.op.calma = true; }, suelta: () => { this.ay.op.calma = false; }, faena: { tipo: 'rinde', pie: true, mira: () => ({ x: this.ay.p.x, y: this.ay.p.y + 1.7, z: this.ay.p.z }) }, haz: () => this.paz() }); }
    return l;
  }
  llena() {
    const { J, S } = this; this.copa = 1; this.tDer = 0; J.son.toca('trago', { vol: 0.6, tono: 0.7 }); const n = 2 + this.dados.length, faltan = Math.max(1, S.baja(Math.min(n, 3), n + 1) - (this.fallos || 0)) - S.vivos('s'); /* si la copa se derrama no se amontonan, y cada intento sale una menos */ if (faltan > 0) S.sombras(faltan, this.ju.p.x, this.ju.p.z, { arrojo: 1, reta: () => true }, 9, 12.5); J.son.estado('combate'); S.di('c' + this.dados.length, this.dados.length ? ['Euríloco', '¡Vienen a por la copa!', 1.6] : ['Odiseo', 'Despacio. Si me golpean, se derrama.', 2.2]); this.P = S.porte = { f: { tipo: 'llevaC', ocupa: true, pulso: () => this.pulso }, p: 0, t: 0, fin: 0 }; S.texto();
  }
  derrama(k) { const { J, S } = this, ju = this.ju, s = Math.sin(ju.g), c = Math.cos(ju.g); for (let i = 0; i < 14 * k + 4; i++) J.fx.una(ju.p.x + s * 0.5 + az(0.15), ju.ojos() - 0.28, ju.p.z + c * 0.5 + az(0.15), s + az(1.4), 0.6 + Math.random(), c + az(1.4), 0.6, 0.012 + Math.random() * 0.014, 0.34, 0.03, 0.03, 0.95, 8); this.pulso = 1; this.copa = Math.max(0, this.copa - k); if (this.copa > 0) { J.son.toca('chapoteo', { vol: 0.25, tono: 1.5 }); return; } J.son.toca('chapoteo', { vol: 0.5, tono: 1.1 }); S.porte = null; this.fallos = (this.fallos || 0) + 1; this.lamen(ju.p.x + s * 0.9, ju.p.z + c * 0.9); J.hud.aviso('La copa se ha derramado', 1.6); S.di('der', ['Odiseo', 'Otra vez. La sangre sigue ahí.', 1.8]); S.interactua(); S.texto(); }
  // Lo que buscaban está en el suelo: se echan encima, lo beben y se van
  lamen(x, z) {
    const { J, S } = this, l = J.guardias.filter((g) => g.vivo && g.corta && g !== this.ay && !g.manso); l.forEach((g, i) => { let t = 0; const T = 2.4 + i * 0.5, a = i * 2.3, X = x + Math.sin(a) * 0.55, Z = z + Math.cos(a) * 0.55; g.estado = 'guion'; g.bl = null; g.control = (q, dt) => { t += dt; if (hyp(X - q.p.x, Z - q.p.z) > 0.5 && t < T - 0.8) { q.ani.postura('libre'); q.anda(X, Z, 3.4, dt, 0.4, q.p.y); } else { q.frena(dt); q.ani.postura('bebe'); q.g = acercaAng(q.g, Math.atan2(x - q.p.x, z - q.p.z), 6, dt); } if (t > T) { q.humo(12, 0.6); q.seVa(); } }; }); if (l.length) { J.son.toca('aliento', { x, y: this.ju.p.y + 0.4, z, vol: 0.9, tono: 0.7 }); S.di('lam', ['Euríloco', 'La lamen del suelo. Como perros.', 2]); }
  }
  lleva(dt) {
    const ju = this.ju, { S } = this; if (!this.copa) return; this.P.t += dt; S.porte = this.J.uso ? null : this.P; this.pulso = Math.max(0, this.pulso - dt * 1.6); this.tDer -= dt; if (ju.at && !ju.at.d.escudazo) { this.derrama(9); return; } if (ju.tHerido > 0.2 && this.tDer <= 0) { this.tDer = 0.9; this.derrama(0.5); } else if (ju.sprint || ju.esq) { this.pulso = Math.max(this.pulso, 0.7); this.copa -= dt * 0.16; if (this.copa <= 0) this.derrama(9); else if (Math.random() < dt * 5) this.derrama(0); }
  }
  da(k) {
    const { J, S } = this, f = this.q[k]; this.copa = 0; this.fallos = 0; S.porte = null; this.n--; this.dados.push(k); J.cuenta.dados8 = this.dados.length; J.gloria(40, 'Le has dado la palabra'); f.vi = 1; f.control = null; const o = QUIEN[k]; f.per.raiz.visible = false; J.cuenta['d8' + k] = 1;
    S.breve(o.escena, () => { J.son.estado('sigilo'); if (k === 'madre') { f.per.raiz.visible = true; f.vi = 1; f.control = (g, dt) => this.junto(g, dt); this.nab = 0; this.pasa(1); return; } f.som.quita(); f.quita(); delete this.q[k]; this.apunta(); });
  }
  apunta() { const h = { d: this.dados, c: this.n }; if (this.n > 0 && this.dados.length < 3) { this.logra('uno que ha hablado', { p: 0, ...h }); this.pasa(0); } else { this.logra('los que han hablado', { p: 2, ...h }); this.ajax(); this.pasa(2); } }
  // ------------------------------------------------------------ tres abrazos
  humo(f, n) { for (let i = 0; i < n; i++) this.J.fx.una(f.p.x + az(0.4), f.p.y + 0.4 + Math.random() * 1.2, f.p.z + az(0.4), az(0.8), 0.3 + Math.random() * 0.5, az(0.8), 1, 0.09 + Math.random() * 0.1, 0.18, 0.23, 0.23, 0.28, -0.12); }
  junto(f, dt) { const p = this.ju.p; f.g = acercaAng(f.g, Math.atan2(p.x - f.p.x, p.z - f.p.z), 3, dt); f.ani.foco = { x: p.x, y: p.y + 1.6, z: p.z }; f.vx = f.vz = 0; if (this.tA > 0) { this.tA -= dt; f.pre = acerca(f.pre, this.nab >= 3 ? 0 : 1, 2, dt); f.he = Math.max(0, (f.he || 0) - dt); f.vi = acerca(f.vi, 1 - this.nab * 0.28, 2, dt); if (this.tA <= 0 && this.nab >= 3) { const { S } = this; f.som.quita(); f.quita(); delete this.q.madre; this.J.gloria(20, 'Tres veces'); this.apunta(); void S; return; } } f.som.pon({ vida: f.vi, presencia: f.pre, herida: f.he || 0, pie: f.p.y }); }
  escapa(f) { const { J, S } = this, ju = this.ju; this.humo(f, 16); J.son.toca('aliento', { vol: 0.8, tono: 1.1 }); S.di('ab' + this.nab, ABRAZOS[this.nab]); this.nab++; this.tA = this.nab >= 3 ? 3.6 : 1.5; if (this.nab < 3) { const a = Math.atan2(f.p.x - ju.p.x, f.p.z - ju.p.z) + (this.nab === 1 ? 0.7 : -0.8), k = J.nav.cerca(ju.p.x + Math.sin(a) * 2.6, ju.p.z + Math.cos(a) * 2.6, ju.p.y, 2); if (k >= 0) { [f.p.x, f.p.z] = J.nav.xz(k); f.p.y = S.suelo(f.p.x, f.p.z); } f.pre = 0; } S.texto(); }
  // ------------------------------------------------------------ Áyax
  ajax() {
    const { J, S } = this; for (const [k, f] of Object.entries(this.q)) { f.som.quita(); f.quita(); delete this.q[k]; } this.copa = 0; S.porte = null; J.tropa.ordena({ tipo: 'lugar', x: 1.5, z: -20.5, y: S.suelo(1.5, -20.5), g: Math.PI }); const [g] = S.nace([{ tipo: 'ayax', x: 0.6, z: -40.0, g: 0, clave: 'a', estado: 'combate', tarda: 0.4, alEmbestir: (q, ok) => { S.interactua(); S.texto(); if (q.nA === 1 && ok) S.di('ay1', ['Odiseo', 'No quiere matarme. Quiere que me duela.', 2.4]); if (q.nA >= 3 || q.nE >= 6) S.di('ay3', ['Euríloco', '¡Señor! ¡Baja la espada!', 1.8]); }, alHerir: () => { S.di('ayh', ['Odiseo', 'El bronce lo atraviesa y ni parpadea.', 2.2]); S.texto(); } }]); g.estado = 'combate'; g.bl = J.jug; this.ay = g; J.jefe = null; J.son.estado('combate'); S.di('ay0', ['Odiseo', 'Queda uno. No ha pedido sangre.', 2.2], ['Odiseo', 'Áyax. Se mató por las armas que me dieron a mí.', 3]);
  }
  paz() {
    const { J, S } = this, g = this.ay; J.cuenta.ayax8 = g.nH ? 0 : 1; g.op.calma = true; g.estado = 'guion'; J.son.estado('sigilo'); J.gloria(80, 'La espada, en el suelo'); S.di('paz', ['Odiseo', 'Ojalá hubieras ganado tú esas armas.', 2.6], ['Odiseo', 'Háblame. Aunque sea para maldecirme.', 2.8]); this.tY = 0; g.control = (q, dt) => { this.tY += dt; q.pinta(dt); const t = this.tY; if (t < 4.6) { q.frena(dt); q.g = acercaAng(q.g, Math.atan2(this.ju.p.x - q.p.x, this.ju.p.z - q.p.z), 3, dt); q.ani.postura('lanza'); q.ani.foco = { x: this.ju.p.x, y: this.ju.p.y + 1.6, z: this.ju.p.z }; } else { q.ani.foco = null; q.ani.postura('lanza'); q.anda(-9.5, -39.5, 1.15, dt, 0.4, q.p.y); if (t > 8.6) q.pre = Math.max(0, 1 - (t - 8.6) / 1.4); q.som.pon({ vida: 0, presencia: q.pre, pie: q.p.y }); } }; this.pasa(3);
  }
  paso(dt) { const { S } = this; if (!this.va) return; this.lleva(dt); if (S.paso_ === 3 && this.tP > 9.4 && !this.fin_) { this.fin_ = true; S.acaba(); } }
  texto(E) {
    const p = this.S.paso_; if (p === 0) this.copa ? E('Lleva la copa sin derramarla', 'A tu madre, a Aquiles o a Agamenón') : E('Llena la copa en el hoyo', this.n === 1 ? 'Queda una: elige bien' : `Quedan ${this.n}`); else if (p === 1) E('Abraza a tu madre', ''); else if (p === 2) this.ay && (this.ay.nA >= 3 || this.ay.nE >= 6) ? E('Baja la espada', 'Contra Áyax no se gana peleando') : E('Aguanta a Áyax', `Cúbrete o esquiva cada embestida: ${Math.min(3, this.ay?.nA || 0)} de 3`); else E('', '');
  }
  marcas(l, m) { const p = this.S.paso_; if (p === 0) { if (!this.copa) m(FOSO.x, FOSO.z, 1.2); else for (const f of Object.values(this.q)) l.push({ x: f.p.x, y: f.p.y + 2.2, z: f.p.z, color: '#ffb04a' }); } else if (p === 1 && this.q.madre) l.push({ x: this.q.madre.p.x, y: this.q.madre.p.y + 2.1, z: this.q.madre.p.z, color: '#ffb04a' }); else if (p === 2 && this.ay) l.push({ x: this.ay.p.x, y: this.ay.p.y + 2.7, z: this.ay.p.z, color: '#c4553c', sec: true }); }
  medidor() { const p = this.S.paso_; if (p !== 0) return null; const l = [{ tipo: 'copas', n: this.n, de: Math.max(this.de, 1) }]; if (this.copa) l.push({ tipo: 'barra', fig: 'copa', v: this.copa, color: this.copa > 0.5 ? '#c8321f' : undefined, dia: '' }); return l; }
}
