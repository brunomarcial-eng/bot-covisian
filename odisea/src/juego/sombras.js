// Quien pelea en el canto octavo.
//  · Las sombras: el bronce las deshace un momento y vuelven; las flechas las atraviesan. La que prueba la sangre recobra la carne,
//    y entonces pega como un hombre y cae como un hombre.
//  · Los cimerios: nunca han visto la luz. Una tea alzada los ciega, y a un ciego se le remata.
//  · Áyax: no se le vence. Embiste, y calla.
//  · Orión y sus fieras: en el prado sigue cazando a los mismos animales que mató.
import { Guardia, TIPOS } from './guardia.js';
import { Lestrigon } from './lestrigon.js';
import { Bravo } from './manada.js';
import { ensombrece, ensombreceBestia } from '../personajes/sombra.js';
import { POSTURAS } from '../personajes/animacion.js';
import { pose } from '../personajes/esqueleto.js';
import { cuelga, sigueManos } from '../personajes/armas.js';
import { limita, acerca, acercaAng } from '../nucleo/mates.js';

const hyp = Math.hypot, az = (k) => (Math.random() - 0.5) * k;
Object.assign(TIPOS, {
  sombraL: { modelo: 'sombraL', pueblo: 's', vida: 70, armas: 'ls', calma: 'lanza', alerta: 'lanzaGuardia', ataques: ['lanzada', 'barrido', 'lanzada'], alcance: 2.45, corre: 3.7, escudo: 0.32, paso: 1 },
  sombraE: { modelo: 'sombraE', pueblo: 's', vida: 78, armas: 'es', calma: 'espada', alerta: 'espadaGuardia', ataques: ['tajo', 'reves', 'tajo'], alcance: 2.05, corre: 4.0, escudo: 0.28, paso: 1.01 },
  elpenorS: { modelo: 'elpenor', pueblo: 's', vida: 999, armas: '', calma: 'libre', alerta: 'libre', ataques: [], alcance: 0, corre: 2, escudo: 0, paso: 0.98 },
  anticleaS: { modelo: 'anticlea', pueblo: 's', vida: 999, armas: '', calma: 'dama', alerta: 'dama', ataques: [], alcance: 0, corre: 1.4, escudo: 0, paso: 0.95 },
  cimerioK: { modelo: 'cimerio', pueblo: 'q', vida: 84, armas: 'k', calma: 'espada', alerta: 'espadaGuardia', ataques: ['tajo', 'mazazo', 'reves'], alcance: 2.1, corre: 4.1, escudo: 0.06, paso: 1.02 },
  cimerioL: { modelo: 'cimerioB', pueblo: 'q', vida: 70, armas: 'l', calma: 'lanza', alerta: 'lanzaGuardia', ataques: ['lanzada', 'barrido', 'lanzada'], alcance: 2.45, corre: 4.2, escudo: 0.10, paso: 1 },
  ayax: { modelo: 'ayax', pueblo: 's', vida: 1000, armas: 'ls', calma: 'lanza', alerta: 'lanzaGuardia', ataques: ['lanzada', 'barrido'], alcance: 2.6, corre: 4.2, escudo: 0, jefe: true, paso: 1.17, aguante: 1e9 },
});
// De rodillas y con la mano en el hoyo; y el brazo por delante de los ojos cuando la luz hace daño
POSTURAS.bebe = pose({ cad: [0, -0.42, 0.04], cr: [0.42, 0, 0], er: [0.34, 0, 0], pr: [0.30, 0, 0], kr: [0.10, 0, 0], hr: [0.30, 0, 0], ti: [0.15, 0.085, 0.36], td: [-0.13, 0.10, -0.36], rd: [0.95, -0.12], md: [-0.10, -0.40, 0.46], wd: [0.05, -0.5, 0.85], pd: [-0.8, -0.5, 0], mi: [0.16, -0.36, 0.40], wi: [-0.05, -0.5, 0.85], pi: [0.8, -0.5, 0] });
POSTURAS.deslumbra = pose({ cad: [0, -0.10, -0.08], cr: [-0.06, 0.30, 0], er: [-0.02, 0.20, 0.05], pr: [0.02, 0.20, 0.05], kr: [0.10, 0.10, 0], hr: [0.34, 0.45, 0.10], mi: [0.03, 0.26, 0.24], wi: [-0.95, 0.25, 0.1], pi: [0.8, -0.7, 0.1], md: [-0.34, -0.10, 0.10], wd: [-0.3, 0.2, 0.9], pd: [-0.8, -0.4, -0.4] });
POSTURAS.arrastra = pose({ cad: [0, -0.10, 0.06], cr: [0.34, 0, 0], er: [0.10, 0.12, 0], pr: [0.08, 0.10, 0], hr: [-0.24, 0, 0], md: [-0.26, -0.20, 0.14], wd: [0.05, 0.1, 1], pd: [-0.7, -0.6, 0], mi: [0.14, -0.10, -0.12], wi: [-0.2, 0.2, -1], pi: [0.8, -0.4, 0.3] });

// ------------------------------------------------------------------ una sombra armada
// op: { sangre: {x,z}, alBeber(s), alIrse(s), arrojo: cuántas veces vuelve, ritmo, nacen: [[x,z]…], tarda }
export class Sombra extends Guardia {
  constructor(J, op) {
    super(J, { nombre: 'Sombra', ...op }); this.k = { ...this.k }; this.som = ensombrece(this.per, { vida: 0, presencia: 0, tono: op.tono }); this.pre = 0; this.tPre = op.tarda ?? Math.random() * 0.5; this.vi = 0; this.he = 0; this.arrojo = op.arrojo ?? 2; this.carne = !!op.carne; this.tBe = 0; this.mella = 0; if (this.carne) this.vi = 1; this.pinta(0);
  }
  get etereo() { return !this.carne; }
  get metal() { return !!this.carne; }
  get muda() { return !this.carne; }
  get vivo() { return !this.ido && super.vivo; }
  di(q, v) { if (this.carne) super.di(q, v); }
  fuerza(b) { return super.fuerza(b) * (this.carne ? 1 : 0.60); }
  pinta(dt) { this.tPre -= dt; if (this.tPre <= 0 && !this.rota) this.pre = Math.min(1, this.pre + dt * 1.3); if (this.carne && this.vi < 1) this.vi = Math.min(1, this.vi + dt * 1.1); this.som.pon({ vida: this.vi, presencia: this.pre, herida: this.he, pie: this.p.y }); }
  paso(dt) { super.paso(dt); if (this.quitado) return; if (!this.rota) this.he = Math.max(0, this.he - dt * 1.6); if (this.estado !== 'muerto') this.pinta(dt); }
  // Van a la sangre y a nada más; a quien se les pone delante lo apartan
  e_combate(dt) {
    const q = this.op.sangre, { J, p } = this, A = this.ani, ju = J.jug; if (this.carne || !q || this.op.reta?.()) { super.e_combate(dt); return; } if (this.pre < 0.4) { this.frena(dt); return; }
    const ds = hyp(q.x - p.x, q.z - p.z), b = this.bl, db = b?.vivo ? hyp(b.p.x - p.x, b.p.z - p.z) : 99, ac = A.enCurso;
    if (ac || (this.tBe <= 0 && db < (b === ju ? 2.9 : 1.9) && (b !== ju || J.fichas(this)))) { this.tBe = 0; super.e_combate(dt); return; }
    if (ds > 1.55) { this.tBe = 0; A.postura(this.k.calma); this.miraA = false; this.anda(q.x, q.z, (this.op.vel ?? 1.75) * (J.dif.ritmo || 1), dt, 1.4, p.y); return; }
    this.frena(dt, 12); this.g = acercaAng(this.g, Math.atan2(q.x - p.x, q.z - p.z), 6, dt); A.postura('bebe'); if (!this.tBe) J.son.toca('aliento', { x: p.x, y: p.y + 0.6, z: p.z, vol: 1, tono: 0.7, ref: 5 }); this.tBe += dt; if (this.tBe > (this.op.bebe ?? 1.7)) this.encarna();
  }
  mira() { super.mira(); if (this.etereo && this.op.sangre && !this.ani.enCurso && this.tBe <= 0) { const F = this.fo, q = this.op.sangre; F.x = q.x; F.y = this.p.y + 0.2; F.z = q.z; this.ani.foco = F; } }
  encarna() { const { J, p } = this; if (this.carne) return; this.carne = true; this.tBe = 0; this.vida = this.k.vida; this.ani.postura(this.k.alerta); this.cd = 1.1; J.son.toca('trago', { x: p.x, y: p.y + 0.5, z: p.z, vol: 1, tono: 0.8 }); J.son.toca('grunido', { x: p.x, y: p.y + 1.5, z: p.z, vol: 1, tono: 0.72, ref: 6 }); J.fx.sangre(p.x, p.y + 0.4, p.z, 0, 0.8, 0, 12); this.op.alBeber?.(this); }
  humo(n = 18, f = 1) { const { J, p } = this; for (let i = 0; i < n; i++) J.fx.una(p.x + az(0.5), p.y + 0.3 + Math.random() * 1.4, p.z + az(0.5), az(1.6) * f, 0.3 + Math.random() * 0.9, az(1.6) * f, 0.9 + Math.random() * 0.7, 0.10 + Math.random() * 0.13, 0.16, 0.22, 0.22, 0.30, -0.15); }
  recibe(d, x, z, op = {}) {
    if (this.ido || this.estado === 'muerto' || this.estado === 'guion' || this.estado === 'preso') return; if (this.carne) return super.recibe(d, x, z, op); if (op.flecha) return; const { J, p } = this, mio = !op.de, ang = Math.atan2(x - p.x, z - p.z), sx = Math.sin(ang), sz = Math.cos(ang); if (mio) { this.bl = J.jug; this.tBl = 2; J.cuenta.golpes++; }
    if (op.escudazo || op.arcazo) { this.tBe = 0; this.vx -= sx * 7; this.vz -= sz * 7; this.ani.haz('aturdido', 1.4); this.he = 0.45; this.humo(7, 0.6); J.son.toca('aliento', { x: p.x, y: p.y + 1.2, z: p.z, vol: 0.9, tono: 1.3 }); this.op.alEmpujar?.(this); return; }
    if (!mio) { this.mella += 0.4; this.he = Math.max(this.he, 0.4); this.tBe = 0; if (this.mella < 1) return; this.mella = 0; } else { J.hud.marca(false); J.hud.visto?.('difunto'); }
    this.vx -= sx * 2.4; this.vz -= sz * 2.4; this.corta(op.brutal ? 2 : 1, mio);
  }
  // El tajo la abre en jirones. Si aún le queda arrojo, vuelve a salir de la niebla
  corta(n = 1, mio = true) {
    const { J, p } = this; if (this.rota || this.ido) return; this.arrojo -= n; this.rota = true; this.tR = 0; this.tBe = 0; this.vendido = 0; this.roto = 0; this.estado = 'guion'; this.ani.foco = null; if (this.ani.enCurso) this.ani.para(); if (J.turnos) J.turnos = J.turnos.filter((g) => g !== this); this.humo(); J.son.toca('aliento', { x: p.x, y: p.y + 1.2, z: p.z, vol: 1, tono: 0.85, ref: 5 }); J.son.toca('silbido', { x: p.x, y: p.y + 1.2, z: p.z, vol: 0.5, tono: 0.5 });
    if (mio) { J.cuenta.deshechas = (J.cuenta.deshechas || 0) + 1; J.gloria(this.arrojo > 0 ? 4 : 12); } this.op.alRomper?.(this); const fuera = 2.2 + Math.random() * 2;
    this.control = (g, dt) => { g.tR += dt; g.frena(dt, 5); if (g.tR < 0.45) { g.he = limita(g.tR / 0.40); return; } g.pre = 0; g.he = 0; if (g.arrojo <= 0) { g.seVa(); return; } if (g.tR < fuera) return; g.sale(); };
  }
  sale() { // otra vez, por donde haya sitio y no se la vea aparecer encima
    const { J } = this, q = this.op.sangre || J.jug.p, L = this.op.nacen; let m = null, mc = -1; for (let i = 0; i < 6; i++) { const a = Math.random() * 6.283, r = 10 + Math.random() * 3, o = L ? L[Math.floor(Math.random() * L.length)] : [q.x + Math.sin(a) * r, q.z + Math.cos(a) * r], k = J.nav.cerca(o[0], o[1], null, 4); if (k < 0) continue; const [x, z] = J.nav.xz(k), d = hyp(x - J.jug.p.x, z - J.jug.p.z) + Math.random() * 5; if (d > mc) { mc = d; m = [x, z, J.nav.h[k]]; } } if (m) { this.p.x = m[0]; this.p.z = m[1]; this.p.y = this.sueloEn(m[0], m[1], m[2] + 0.2); } this.g = Math.atan2(q.x - this.p.x, q.z - this.p.z); this.vx = this.vz = 0; this.ruta = null; this.rota = false; this.control = null; this.pre = 0; this.tPre = 0; this.he = 0; this.vida = this.k.vida; this.cd = 0.8; this.estado = 'combate'; this.coloca();
  }
  seVa() { const { J } = this; if (this.ido) return; this.ido = true; this.pre = 0; this.control = null; J.luego(0.05, () => { const i = J.guardias.indexOf(this); if (i >= 0) J.guardias.splice(i, 1); if (!this.quitado) this.quita(); }); this.op.alIrse?.(this); }
  rematado(t) { if (this.carne) { super.rematado(t); return; } this.estado = 'combate'; this.corta(9); }
  // Al caer, la carne prestada se le vuelve humo otra vez
  muere(n, op) { super.muere(n, op); this.op.alIrse?.(this); }
  muerto(dt) { super.muerto(dt); const t = this.t - 2.2; if (t > 0 && !this.quitado) { this.som.pon({ vida: Math.max(0, 1 - t / 1.1), presencia: limita(1 - (t - 0.9) / 1.6), herida: 0, pie: this.p.y }); if (t > 2.6 && !this.barrido) { this.barrido = true; for (const s of this.sueltas || []) s.m.visible = false; } } else this.som.pon({ pie: this.p.y }); }
  quita() { super.quita(); this.som.quita(); }
}

// ------------------------------------------------------------------ los que no pelean: el muchacho del tejado y la madre
export class Doliente extends Sombra {
  constructor(J, op) { super(J, { nombre: op.tipo === 'elpenorS' ? 'Elpénor' : 'Una mujer', arrojo: 1e9, ...op }); this.manso = true; }
  get atacable() { return true; }
  e_combate(dt) {
    const { J, p } = this, q = this.op.sangre, ju = J.jug, A = this.ani; if (this.pre < 0.4 || !q) { this.frena(dt); return; } A.postura(this.k.calma); const dx = q.x - p.x, dz = q.z - p.z, ds = hyp(dx, dz) || 1, jx = ju.p.x - p.x, jz = ju.p.z - p.z, dj = hyp(jx, jz) || 1;
    const corta = dj < 1.9 && (jx * dx + jz * dz) / (dj * ds) > 0.35; this.para = corta ? (this.para || 0) + dt : Math.max(0, (this.para || 0) - dt * 0.5); if (corta) { this.frena(dt, 9); this.g = acercaAng(this.g, Math.atan2(jx, jz), 5, dt); this.op.alParar?.(this, this.para); return; } // basta con ponerse delante
    if (ds > (this.op.hasta ?? 1.7)) { this.miraA = false; this.anda(q.x, q.z, this.op.vel ?? 1.05, dt, (this.op.hasta ?? 1.7) - 0.1, p.y); return; } this.frena(dt); this.g = acercaAng(this.g, Math.atan2(dx, dz), 5, dt); this.op.alLlegar?.(this, dt);
  }
  recibe(d, x, z, op = {}) { if (op.de || op.flecha || this.estado !== 'combate') return; this.tocada = (this.tocada || 0) + 1; this.he = 0.8; this.humo(12, 0.7); const { J, p } = this, l = hyp(p.x - x, p.z - z) || 1; this.vx += (p.x - x) / l * 3; this.vz += (p.z - z) / l * 3; J.son.toca('aliento', { x: p.x, y: p.y + 1.3, z: p.z, vol: 1, tono: 1.2 }); this.op.alHerir?.(this); }
  rematado() { this.estado = 'combate'; }
}

// ------------------------------------------------------------------ los cimerios
// op: { presa: {x,z,y,ladron}, roba, borde: [x,z], alCoger(g), alSoltar(g) }
export class Cimerio extends Guardia {
  constructor(J, op) { super(J, { nombre: op.guia ? 'El que los guía' : 'Cimerio', ...op }); if (op.guia) { this.vida *= 2.3; this.per.raiz.scale.multiplyScalar(1.14); } this.tCiego = this.tHarto = this.tHuye = 0; this.luzDe = { x: 0, z: 0 }; }
  get metal() { return false; }
  // La luz de cerca. La primera vez lo ciega y queda vendido; luego, durante un rato, solo lo hace recular
  ciega(seg, q) {
    if (this.estado !== 'combate' || this.quitado) return false; this.luzDe.x = q.x; this.luzDe.z = q.z; if (this.tCiego > 0) return false; if (this.tHarto > 0) { this.tHuye = 0.3; return false; } const { J, p } = this; if (this.op.guia) seg *= 0.55; this.tCiego = seg; this.tHarto = seg + 4.5; this.suelta(); if (this.ani.enCurso) this.ani.para(); this.combo = this.trasGolpe = null; J.son.toca('grunido', { x: p.x, y: p.y + 1.6, z: p.z, vol: 1, tono: 1.45, ref: 6 }); this.ani.grita(0.7); J.cuenta.cegados = (J.cuenta.cegados || 0) + 1; return true;
  }
  suelta() { if (!this.lleva) return; this.lleva = false; const r = this.op.presa; if (r?.ladron === this) r.ladron = null; this.op.alSoltar?.(this); }
  e_combate(dt) {
    const { J, p } = this, A = this.ani; if (this.tHarto > 0) this.tHarto -= dt; const L = this.luzDe, a = Math.atan2(L.x - p.x, L.z - p.z);
    if (this.tCiego > 0) { this.tCiego -= dt; this.vendido = Math.max(this.vendido || 0, 0.2); this.roto = Math.max(this.roto || 0, 0.2); A.postura('deslumbra'); this.g = acercaAng(this.g, a, 5, dt); const v = this.tCiego > 1 ? 0.75 : 0.2; this.vx = acerca(this.vx, -Math.sin(a) * v, 5, dt); this.vz = acerca(this.vz, -Math.cos(a) * v, 5, dt); this.miraA = true; if (this.tCiego <= 0) { this.cd = 0.5; A.postura(this.k.alerta); } return; }
    if (this.tHuye > 0 && !A.enCurso) { this.tHuye -= dt; A.postura('deslumbra'); this.g = acercaAng(this.g, a, 6, dt); this.miraA = true; this.vx = acerca(this.vx, -Math.sin(a) * 2.1, 6, dt); this.vz = acerca(this.vz, -Math.cos(a) * 2.1, 6, dt); this.cd = Math.max(this.cd, 0.45); return; }
    const r = this.op.presa; if (this.op.roba && r && r.on !== false) {
      if (this.lleva) { const b = this.op.borde || [this.op.x, this.op.z]; A.postura('arrastra'); this.miraA = false; if (hyp(b[0] - p.x, b[1] - p.z) < 1) { this.frena(dt); this.g += Math.sin(this.t * 5) * 0.02; } else this.anda(b[0], b[1], this.op.tira ?? 1.15, dt, 0.8, p.y); return; }
      const dj = hyp(J.jug.p.x - p.x, J.jug.p.z - p.z), d = hyp(r.x - p.x, r.z - p.z); if (!A.enCurso && !r.ladron && !(dj < 2.4 && this.bl === J.jug && J.fichas(this))) { A.postura(this.k.alerta); this.miraA = false; if (d < 1.35) { this.lleva = true; r.ladron = this; J.son.toca('cuerda', { x: p.x, y: p.y + 1, z: p.z, vol: 1 }); this.op.alCoger?.(this); return; } this.anda(r.x, r.z, d > 5 ? this.k.corre * 0.85 : 2.6, dt, 1.2, r.y ?? p.y); return; }
    } super.e_combate(dt);
  }
  mira() { super.mira(); if (this.tCiego > 0 || this.lleva) this.ani.foco = null; }
  recibe(d, x, z, op = {}) { this.suelta(); return super.recibe(d, x, z, op); }
  preso(t, g) { this.suelta(); this.tCiego = 0; super.preso(t, g); }
  muere(n, op) { this.suelta(); super.muere(n, op); }
  quita() { this.suelta(); super.quita(); }
}

// ------------------------------------------------------------------ Áyax. No se le vence, ni él te mata: embiste hasta que entiendas
// op: { alEmbestir(yo, aguantada), alHerir(yo) }
export class Ayax extends Sombra {
  constructor(J, op) { super(J, { nombre: 'Áyax', arrojo: 1e9, tono: [0.16, 0.14, 0.10], ...op }); this.cdE = 1.6; this.nE = this.nA = this.nH = 0; this.furia = 0; }
  di() {}
  fuerza(b) { return b === this.J.jug ? (b.vida < 24 ? 0 : this.J.dif.dano * 0.62 * (1 + 0.25 * this.furia)) : 0.2; }
  e_combate(dt) {
    const b = this.J.jug, { p } = this, A = this.ani; this.bl = b; this.furia = Math.max(0, this.furia - dt * 0.12); if (this.op.calma) { this.frena(dt); this.g = acercaAng(this.g, Math.atan2(b.p.x - p.x, b.p.z - p.z), 3, dt); A.postura(this.k.calma); return; }
    this.cdE -= dt * (1 + this.furia); if (b.vivo && !A.enCurso && this.cdE <= 0) { const dx = b.p.x - p.x, dz = b.p.z - p.z, d = hyp(dx, dz) || 1; this.uls.x = b.p.x; this.uls.y = b.p.y; this.uls.z = b.p.z; this.g = acercaAng(this.g, Math.atan2(dx, dz), 8, dt); this.miraA = true; A.postura(this.k.alerta);
      if (d > 3.6 && d < 6.4 && this.visto > 0) { this.cdE = 2.6 + Math.random() * 1.4; this.lanza('embiste'); this.J.hud.pista('embiste'); this.J.son.toca('bufon', { x: p.x, y: p.y + 1.6, z: p.z, vol: 0.5, tono: 1.5 }); return; }
      if (d <= 3.6) { const k = this.J.nav.cerca(p.x - dx / d * 2.4, p.z - dz / d * 2.4, p.y, 2); if (k >= 0) { const [x, z] = this.J.nav.xz(k); const e = hyp(x - p.x, z - p.z) || 1; this.vx = acerca(this.vx, (x - p.x) / e * 2.7, 6, dt); this.vz = acerca(this.vz, (z - p.z) / e * 2.7, 6, dt); } this.tRet = (this.tRet || 0) + dt; if (this.tRet > 1.8) { this.tRet = 0; this.cdE = 2.6 + Math.random() * 1.4; this.lanza('embiste'); this.J.hud.pista('embiste'); this.J.son.toca('bufon', { x: p.x, y: p.y + 1.6, z: p.z, vol: 0.5, tono: 1.5 }); } return; } this.tRet = 0; } // acorralado o con Odiseo encima, no espera a tener sitio
    super.e_combate(dt);
  }
  pega(n, D) { const b = this.J.jug, v = b.vida; super.pega(n, D); this.vendido = 0; if (n === 'embiste') { const ok = b.vida >= v - 0.01; this.nE++; if (ok) this.nA++; this.op.alEmbestir?.(this, ok); } }
  recibe(d, x, z, op = {}) { if (op.de || op.flecha || this.estado !== 'combate') return; const { J, p } = this, l = hyp(p.x - x, p.z - z) || 1; if (op.escudazo || op.arcazo) { this.vx += (p.x - x) / l * 2.4; this.vz += (p.z - z) / l * 2.4; J.son.toca('escudo', { x: p.x, y: p.y + 1.3, z: p.z, vol: 1, tono: 0.8 }); return; } this.nH++; this.he = 0.7; this.furia = Math.min(1, this.furia + 0.5); this.cdE = Math.min(this.cdE, 0.8); this.humo(10, 0.7); J.hud.marca(false); J.son.toca('bufon', { x: p.x, y: p.y + 1.6, z: p.z, vol: 0.8, tono: 1.3 }); J.son.toca('aliento', { x: p.x, y: p.y + 1.2, z: p.z, vol: 0.9, tono: 0.6 }); this.op.alHerir?.(this); }
  rematado() { this.estado = 'combate'; }
  corta() {}
}

// ------------------------------------------------------------------ Orión, el cazador. Gigante, y sombra: de rodillas se deshace, y vuelve
// op: { sitio: [x,z], vuelve: segundos, alRomper(yo, n) }
export class Orion extends Lestrigon {
  ficha() { return { tam: 2.0, tipo: 'orion', nombre: 'Orión', k: { vida: 130, cabeza: 58, corre: 3.9, fuerza: 0.62, testa: 0.42, jefe: true } }; }
  constructor(J, op = {}) { super(J, { modelo: 'orion', pena: 0, ...op }); this.puede.muere = false; this.puede.arroja = false; this.maza = cuelga(this.per, 'maza', 1); sigueManos(this.per); this.som = ensombrece(this.per, { vida: 0, presencia: 0, tono: [0.12, 0.17, 0.26] }); this.pre = 0; this.nR = 0; this.he = 0; this.som.pon({ presencia: 0, pie: this.p.y }); }
  get etereo() { return true; }
  get muda() { return true; }
  hinca(s) { this.he = 0.4; super.hinca(s ?? 4.6); }
  gasta(d, mio) { this.he = 0.5; super.gasta(d, mio); }
  enCabeza(d, mio) { this.he = 0.7; super.enCabeza(d, mio); if (this.gCab >= this.k.cabeza && !this.rota) this.deshace(); }
  humo(n = 40) { const { J, p } = this; for (let i = 0; i < n; i++) J.fx.una(p.x + az(1.4), p.y + 0.4 + Math.random() * 3.2, p.z + az(1.4), az(2.4), 0.3 + Math.random() * 1.2, az(2.4), 1.2 + Math.random(), 0.2 + Math.random() * 0.25, 0.14, 0.18, 0.24, 0.30, -0.12); }
  deshace() { const { J } = this; this.rota = true; this.nR++; this.tR = 0; this.gCab = 0; this.vida = this.k.vida; this.para(); this.estado = 'guion'; this.modo = 'quieto'; this.mo = {}; this.humo(); this.suena('rugido', 0.8, 0.7); this.suena('aliento', 1, 0.5); J.gloria(60, 'Orión, deshecho'); this.op.alRomper?.(this, this.nR); }
  paso(dt) {
    super.paso(dt); if (this.quitado) return; this.he = Math.max(0, this.he - dt * 1.4); if (this.rota) { this.tR += dt; this.pre = Math.max(0, 1 - this.tR / 0.9); if (this.op.vuelve && this.tR > this.op.vuelve && !this.op.fin?.()) { this.rota = false; const q = this.op.sitio; if (q) { this.p.x = q[0]; this.p.z = q[1]; this.p.y = this.sueloEn(q[0], q[1], this.p.y + 0.4); } this.ani.postura('cicCaza'); this.pelea(); } } else this.pre = Math.min(1, this.pre + dt * 0.7); this.som.pon({ presencia: this.pre, herida: this.rota ? limita(this.tR / 0.8) : this.he * 0.8, pie: this.p.y });
  }
  quita() { super.quita(); this.som.quita(); }
}
// Sus fieras: las que ya cazó en vida. Un tajo las deshace; las flechas, como a todos aquí, las atraviesan
export class FieraSombra extends Bravo {
  constructor(J, op) { super(J, { ...op, tipo: op.tipo === 'leonS' ? 'leon' : 'lobo' }); this.som = ensombreceBestia(this.cu, { tono: [0.12, 0.17, 0.26] }); this.pre = 0; this.som.pon({ presencia: 0, pie: this.p.y }); }
  get etereo() { return true; }
  get vivo() { return !this.ido && super.vivo; }
  recibe(d, x, z, op = {}) {
    if (this.ido || op.flecha || this.estado === 'muerto') return; const { J, p } = this, mio = !op.de; this.ido = true; this.estado = 'guion'; this.tR = 0; this.control = null; for (let i = 0; i < 16; i++) J.fx.una(p.x + az(0.8), p.y + 0.3 + Math.random() * 0.7, p.z + az(0.8), az(1.8), 0.2 + Math.random() * 0.8, az(1.8), 1, 0.10 + Math.random() * 0.12, 0.14, 0.18, 0.24, 0.3, -0.15); if (mio) { J.hud.marca(true); J.cuenta.deshechas = (J.cuenta.deshechas || 0) + 1; J.gloria(10); } this.suena('chillido', 0.7, 0.8); J.son.toca('aliento', { x: p.x, y: p.y + 0.6, z: p.z, vol: 1, tono: 1.1 }); this.op.alIrse?.(this);
  }
  paso(dt) { super.paso(dt); if (this.quitado) return; if (this.ido) { this.tR += dt; this.som.pon({ presencia: limita(1 - this.tR / 0.5), herida: limita(this.tR / 0.4), pie: this.p.y }); if (this.tR > 0.6 && !this.fuera_) { this.fuera_ = true; const { J } = this; J.luego(0.02, () => { const i = J.guardias.indexOf(this); if (i >= 0) J.guardias.splice(i, 1); if (!this.quitado) this.quita(); }); } return; } this.pre = Math.min(1, this.pre + dt * 1.2); this.som.pon({ presencia: this.pre, pie: this.p.y }); }
  quita() { super.quita(); this.som.quita(); }
}
