// El final del canto tercero. Ya no se gana: se escapa. El ejército que baja de las colinas pelea de verdad, y siempre vienen más.
// 1) recoger a los rezagados, 2) cerrar la estacada con carros de leña ardiendo, 3) botar la nave, 4) aguantar mientras suben los tuyos.
// Quien se quede a combatir contra todos cae: cuanto más rato rodeado, más atacan a la vez. Quien llega tarde los tiene encima en la popa.
import * as THREE from '../../vendor/three.min.js';
import { Guardia } from './guardia.js';
import { Figurante } from './figurante.js';
import { navega } from './cine3.js';
import { limita, mezcla, suave, acerca, acercaAng } from '../nucleo/mates.js';
import { L2 } from '../mundo/nave.js';
import { RASCA } from './faenas.js';

const PI = Math.PI, hyp = Math.hypot, az = (n = 1) => (Math.random() - 0.5) * 2 * n;
const MURALLA = -10, VALLA = 21.4, AGUA = 59.6, ARDE = 46, OSCURA = [0.42, 0.38, 0.36], MAD = [0.78, 0.70, 0.62], LENA = [0.60, 0.46, 0.34];
// Los huecos de la estacada: dónde está el carro (de) y dónde hay que dejarlo (a). Los dos del centro cierran la entrada grande
const HUECOS = [{ de: -17.7, a: -12.75, z: 28.1 }, { de: -7.2, a: -1.75, z: 27.1 }, { de: 7.2, a: 1.75, z: 27.1 }, { de: 17.7, a: 12.75, z: 28.1 }];
const BANCOS = [[-0.55, -3.4], [0.5, -2.1], [-0.5, 0.6], [0.55, 1.9], [-0.5, 3.1], [0.5, -4.6], [-0.5, -1.0], [0.5, 3.9]];
const POPA = [[-1.0, 0.25], [1.0, 0.25], [-1.55, 1.9], [1.55, 1.9], [-1.8, 3.9], [1.8, 3.9], [-1.9, 6.0], [1.9, 6.0], [0, -1.0], [-0.9, -1.5], [0.9, -1.5]];

// Un hombre del ejército: baja en su fila y, si tiene a un griego cerca o le dan, pelea como cualquiera
class Cicon extends Guardia {
  constructor(J, H, op) { super(J, op); this.H = H; this.clave = 'h'; this.atacable = true; this.libre = false; this.dG = 99; this.tSin = 0; this.vuelve(); }
  vuelve() { this.estado = 'guion'; this.bl = null; this.tSin = 0; this.op.y = undefined; this.ani.postura(this.k.calma); }
  entra(libre = false) { if (libre) { this.libre = true; this.op.radio = this.op.y = undefined; } if (this.estado !== 'guion') return; this.estado = 'combate'; this.t = this.tComb = this.tSin = this.tBl = 0; this.det = 1; this.cd = 0.3 + Math.random() * 0.8; this.ruta = null; this.ani.postura(this.k.alerta); if (!this.libre) { this.op.radio = 9; if (this.k.lejos) this.op.y = this.p.y; } }
  recibe(d, x, z, op) { this.entra(); super.recibe(d, x, z, op); }
  control(yo, dt) { this.H.marcha(this, dt); }
  // Mientras aguante la valla nadie se aleja de los suyos persiguiendo a uno solo
  paso(dt) { if (this.estado === 'combate' && !this.libre) { const s = this.sitio; if (s) { this.op.x = s.x; this.op.z = s.z; } this.tSin = this.bl && this.bl.vivo && !(this.k.lejos && this.dG > 17) ? 0 : this.tSin + dt; if (this.tSin > 1 && !this.ani.enCurso) this.vuelve(); } super.paso(dt); }
}

export class Retirada {
  constructor(S) { this.S = S; this.J = S.J; this.tr = null; this.l = []; }
  y(x, z) { return this.S.y(x, z); }
  baja(a, b) { return this.S.baja(a, b); }
  get p() { return this.S.paso_; }
  get finDe() { return this.fin ? 'Os han cortado el paso al mar' : this.p < 2 ? 'Eran demasiados' : 'Os han alcanzado en la orilla'; }

  // ------------------------------------------------------------ montar y desmontar
  ini(h, p) {
    const { J, S } = this, T = J.tropa, ju = J.jug; this.t = 0; S.paso_ = p; S.emp = h?.emp || 0; S.mia = [1, 0, 2].map((i) => S.naves[i]).find((n) => !n.perdida) || S.naves[1]; J.cuenta.huye = true;
    this.rz = [...(h?.rz || [0, 0, 0, 0])]; this.nR = this.rz.filter((q) => q === 1).length; this.F = p === 0 ? MURALLA : p === 1 ? 2 : VALLA - 1.8; this.dentro = false; this.tF = p === 2 ? h?.tf || ARDE : 0; this.tN = 1; this.tM = 0; this.tT = 0; this.tP = 0; this.tFl = 5; this.tTx = 0; this.tCorte = 0; this.nA = 0; this.l = []; this.bordo = []; this.tA = 1.2; this.fin = false; this.turnos = 2; this.sube = 0; this.sent = -1; this.dicho = new Set();
    this.N = this.baja(10, J.cal.rango > 1 ? 21 : 16); this.tope = this.baja(5, 8); this.filas = []; const c = this.baja(5, 8); for (let i = 0; i < this.N; i++) { const r = Math.floor(i / c), k = i % c; this.filas.push({ dx: (k - (c - 1) / 2 + (r % 2 ? 0.25 : -0.25)) * (31 / (c - 1)), r, g: null, get x() { return this.dx; }, z: 0 }); }
    this.carretas(p > 1 ? 2 : 0); for (let i = 0; i < this.nR; i++) T.recluta('liberado', ju.p.x + 1.4 * (i % 3) - 1.4, ju.p.z + 2 + Math.floor(i / 3)); if (this.nR) T.coloca(ju.p.x, ju.p.z, ju.g);
    if (S.emp) S.nave(S.mia, S.emp); this.otras(p); this.rezagados(p); for (let i = 0; i < this.N; i++) this.alta(true); if (p === 3) this.rompe();
    if (p === 0) { J.hud.dialogo([['Odiseo', '¡A la playa! ¡Recoged a los nuestros y atrás!', 3]]); S.cuerno(-10, -14, 0.7); S.cuerno(12, -14, 0.8); J.luego(4.5, () => J.hud.pista('retirada')); } else if (p === 1) J.hud.pista('estacada');
  }
  quita() {
    const { J, S } = this, F = J.M.fuego.lista; if (this.tr) for (const t of this.tr) { for (const f of t.fuegos) { const i = F.indexOf(f); if (i >= 0) F.splice(i, 1); } t.fuegos = []; const k = J.lucesDin.indexOf(t.luz); if (k >= 0) J.lucesDin.splice(k, 1); t.g.visible = t.col.activa = t.tope.activa = false; } if (this.tr) { J.nav.repasa(-21, 21, 25, 30.5, S.isla || 0); J.M.fuego.refresca(); } if (this.tronco) this.tronco.visible = false; this.l = []; this.bordo = []; this.her = this.cer = null; this.beb = [];
  }

  // ------------------------------------------------------------ el ejército
  sitio(q) { q.z = this.F - q.r * 2.0 + 0.4 * Math.sin(q.dx * 2.1); return q; }
  // Llega uno más: por la puerta de Ísmaro, o por donde no se le vea aparecer
  alta(ya = false) {
    const { J } = this, ju = J.jug, q = this.filas.find((f) => !f.g?.vivo); if (!q) return; this.sitio(q); const n = this.nA++, tipo = n % 11 === 10 ? 'ciconO' : n % 6 === 4 ? 'ciconV' : n % 5 === 1 ? 'ciconT' : n % 2 ? 'ciconE' : 'ciconL'; let x = q.x, z = q.z;
    if (ya && Math.abs(x + 9) < 2.6 && z < -11) x += x < -9 ? -2.4 : 2.4; if (!ya) { const l = [[az(1.6), -18.6], [-22.5, -11], [23, -11], ...(this.dentro ? [[-24, 6], [24.5, 6], [0, 2]] : [])].filter(([a, b]) => hyp(a - ju.p.x, b - ju.p.z) > 17 && (b < -10 || !this.seVe(a, b))).sort((a, b) => hyp(a[0] - ju.p.x, a[1] - ju.p.z) - hyp(b[0] - ju.p.x, b[1] - ju.p.z)); [x, z] = l[0] || [0, -18.6]; }
    const k = J.nav.cerca(x, z, null, 7); let h = this.y(x, z); if (k >= 0) { [x, z] = J.nav.xz(k); h = J.nav.h[k]; } const g = new Cicon(J, this, { tipo, x, z, g: 0, sombra: J.cal.rango >= 1 }); g.p.y = g.sueloEn(x, z, h + 0.2); g.coloca(); g.sitio = q; q.g = g; J.guardias.push(g); this.l.push(g); if (this.dentro) g.entra(true); return g;
  }
  seVe(x, z) { const v = this.J.hud.proyecta(x, 1, z); return v.d && v.x > -80 && v.x < innerWidth + 80 && hyp(x - this.J.cam.position.x, z - this.J.cam.position.z) < 50; }
  marcha(g, dt) {
    const { J } = this, p = g.p, q = this.sitio(g.sitio); let x = q.x, z = q.z, cara = 0, t = null; if (g.tala) { t = this.tr[g.tala.i]; x = t.a + g.tala.dx; z = t.z - 1.95; }
    let dx = x - p.x, dz = z - p.z; const d = hyp(dx, dz), pega = g.dG < 4.6 && !t; let v = pega ? 0 : limita(d * 1.5, 0, d > 3.5 ? g.k.corre : 1.5); if (d < 0.12) v = 0; if (g.dG < 13 && g.oG) cara = Math.atan2(g.oG.p.x - p.x, g.oG.p.z - p.z); else if (d > 3.5) cara = Math.atan2(dx, dz); if (g.ani.enCurso) v = 0;
    const f = 1 - Math.exp(-6 * dt), D = d || 1; g.vx += (dx / D * v - g.vx) * f; g.vz += (dz / D * v - g.vz) * f; for (const o of this.l) if (o !== g && o.estado === 'guion') { dx = p.x - o.p.x; dz = p.z - o.p.z; const e = hyp(dx, dz); if (e < 0.9 && e > 0.01) { g.vx += dx / e * (0.9 - e) * 30 * dt; g.vz += dz / e * (0.9 - e) * 30 * dt; } }
    g.g = acercaAng(g.g, cara, 5, dt); if (t && d < 0.5) this.hachazo(g, t, dt); else if (!g.ani.enCurso) g.ani.postura(g.dG < 9 || t ? g.k.alerta : g.vit > 0 && !g.tea ? 'vitorea' : g.k.calma); if (g.vit > 0) g.vit -= dt;
  }
  // Contra el carro atravesado: a golpes hasta que cede
  hachazo(g, t, dt) {
    const { J } = this; g.g = acercaAng(g.g, 0, 8, dt); if (g.ani.enCurso || (g.tHa = (g.tHa ?? Math.random()) - dt) > 0) return; g.tHa = 0.9 + Math.random() * 0.7; g.ani.haz(g.k.ataques[0] === 'arroja' ? 'lanzada' : g.k.ataques[0]);
    J.luego(0.42, () => { if (!g.vivo || t.estado !== 1 || g.estado !== 'guion') return; t.vida -= 0.036; J.son.toca('hachazo', { x: g.p.x, y: 1.5, z: g.p.z + 0.8, vol: 0.9, tono: 0.85 + Math.random() * 0.2, ref: 7, max: 60 }); J.fx.polvo(g.p.x, this.y(g.p.x, t.z) + 0.9, t.z - 1, 3, 0.8); if (t.vida <= 0) this.cae(t); else if (t.vida < 0.55 && !this.dicho.has('ced' + t.i)) { this.dicho.add('ced' + t.i); J.hud.aviso('¡Un carro va a ceder! Préndelo', 2); } });
  }
  abierta() { return this.tr.some((t) => t.estado === 0 || t.estado === 3); }
  arden() { return this.tr.every((t) => t.estado === 2); }
  hueste(dt) {
    const { J } = this, ju = J.jug, T = J.tropa; this.l = this.l.filter((g) => g.vivo); if ((this.tN -= dt) <= 0) { this.tN = this.dentro ? 1.2 : this.p === 0 ? 1.9 : 2.6; if (this.l.length < this.N) this.alta(); }
    const act = this.l.filter((g) => g.estado === 'combate'); let n = act.filter((g) => !g.libre).length;
    if ((this.tM -= dt) <= 0) {
      this.tM = 0.25; const G = [ju, ...T.l].filter((g) => g.vivo && g.estado !== 'guion' && !(g.tMal > 0)); for (const g of this.l) { g.dG = 99; g.oG = null; for (const o of G) { const d = hyp(o.p.x - g.p.x, o.p.z - g.p.z); if (d < g.dG) { g.dG = d; g.oG = o; } } }
      if (!this.dentro) { for (const g of this.l.filter((q) => q.estado === 'guion' && !q.tala).sort((a, b) => a.dG - b.dG)) if (n < this.tope && g.dG < (g.k.lejos ? 14 : 8)) { g.entra(); n++; } this.taladores(); }
    }
    if (this.dentro) return;
    // El frente avanza a paso de marcha; si huyes, aprietan; si sus primeros están peleando, van más despacio. Contra la valla, se paran
    const lejos = ju.p.z - this.F, meta = this.abierta() ? VALLA : this.tr.every((t) => t.estado) && this.tr.some((t) => t.estado === 1) ? VALLA : VALLA - 1.8; const carga = this.p >= 2 && this.abierta(), v = carga ? 4.6 : 0.72 * (1 - 0.5 * Math.min(1, n / 4)) * (lejos > 27 ? 1.3 : 1) * (J.dif.vista < 1 ? 0.68 : 1); this.F = this.F > meta ? Math.max(meta, this.F - dt * 1.2) : Math.min(meta, this.F + v * dt);
    if (this.F > VALLA - 0.3 && this.abierta()) { this.rompe(); return; }
    if ((this.tT -= dt) <= 0) { this.tT = 1.15; J.son.toca('tambor', { x: 0, y: 1, z: this.F - 6, vol: 0.9, tono: 0.55, ref: 16, max: 130 }); if (this.arden() && Math.random() < 0.5) { const g = this.l[Math.floor(Math.random() * this.l.length)]; if (g?.estado === 'guion') g.vit = 1.6; } }
    // Con la valla cerrada, unos pocos la rodean por los lados
    if (this.p > 0 && this.F > 9 && (this.tFl -= dt) <= 0) { const k = this.l.filter((g) => g.flanco).length; this.tFl = J.dif.vista < 1 ? 8 : 5; if (k < (J.dif.vista < 1 ? 2 : this.baja(3, 4))) { const g = this.l.filter((q) => q.estado === 'guion' && !q.k.lejos && !q.k.duro).sort((a, b) => Math.abs(b.p.x) - Math.abs(a.p.x))[0]; if (g) { g.flanco = true; g.tala = null; g.entra(true); if (!this.dicho.has('fl')) { this.dicho.add('fl'); J.hud.subtitulo('Euríloco', '¡Nos rodean por los lados!', 2.2); } } } }
  }
  // Quién se pone a romper cada carro atravesado que no arde
  taladores() { for (const g of this.l) if (g.tala && (g.estado !== 'guion' || this.tr[g.tala.i].estado !== 1)) g.tala = null; if (this.F < VALLA - 2.6) return; for (const t of this.tr) if (t.estado === 1) for (const dx of [-1, 0.1, 1.15]) { if (this.l.some((g) => g.tala?.i === t.i && g.tala.dx === dx)) continue; const g = this.l.filter((q) => q.estado === 'guion' && !q.tala && !q.k.lejos).sort((a, b) => hyp(a.p.x - t.a - dx, a.p.z - t.z) - hyp(b.p.x - t.a - dx, b.p.z - t.z))[0]; if (g) g.tala = { i: t.i, dx }; } }
  rompe() {
    if (this.dentro) return; const { J, S } = this; this.dentro = true; for (const t of this.tr) if (t.estado === 2) this.cae(t); for (const g of this.l) { g.tala = null; g.entra(true); } J.hud.aviso('¡Han pasado la estacada!', 2.6); S.cuerno(-6, 18, 0.72); S.cuerno(9, 16, 0.8); J.son.toca('alerta', { vol: 0.6 }); J.jug.tiembla?.(0.05); if (this.p === 1) this.aLaNave(false); S.interactua(); S.texto();
  }

  // ------------------------------------------------------------ los carros de leña
  carretas(estado) {
    const { J, S } = this, { M } = J; if (!this.tr) this.tr = HUECOS.map((h, i) => {
      const dir = Math.sign(h.a - h.de), y = this.y(h.de, h.z), g = M.pieza(h.de, y, h.z, (q) => this.carreta(q, i), dir > 0 ? 0 : PI), ru = [-1, 1].map((s) => { const r = M.pieza(0, 0, 0, (q) => q.torno('madera', 0, 0, 0, [[0, -0.10], [0.11, -0.10], [0.11, -0.05], [0.56, -0.05], [0.56, 0.05], [0.11, 0.05], [0.11, 0.10], [0, 0.10]], { lados: 20, tinte: OSCURA, matriz: new THREE.Matrix4().makeRotationX(PI / 2) })); r.position.set(0.12, 0.56, s * 0.86); r.removeFromParent(); g.add(r); return r; });
      const col = J.col.caja(h.de, h.z, 1.45, 0.85, y - 0.4, y + 1.6, 0, { son: 'madera' }), tope = J.col.caja(h.a, h.z, 2.2, 1.12, this.y(h.a, h.z) - 0.4, this.y(h.a, h.z) + 1.7, 0, { son: 'madera' }); return { i, ...h, dir, g, ru, col, tope, fuegos: [], luz: { x: h.a, y: this.y(h.a, h.z) + 1.9, z: h.z, f: 0, on: true, dia: true, c: [1, 0.5, 0.18] }, v: 0, vx: 0 };
    });
    if (!this.tronco) { this.tronco = M.pieza(-2.8, this.y(-2.8, 38.7), 38.7, (q) => { q.viga('madera', [-1.6, 0.24, 0], [1.6, 0.26, 0.05], 0.24, { r2: 0.21, tinte: MAD, lados: 14 }); }); } this.tronco.visible = true;
    for (const t of this.tr) { t.estado = 0; t.u = 0; t.vida = 1; t.x = t.de; t.v = t.vx = 0; t.arrima = 0; t.cab = 0; t.tQ = 0; t.g.visible = true; t.g.scale.set(1, 1, 1); t.g.rotation.x = t.g.rotation.z = 0; t.col.activa = true; t.tope.activa = false; J.lucesDin.push(t.luz); t.luz.f = 0; this.pon(t, estado ? 1 : 0); if (estado) { this.cierra(t, true); this.prende(t, true); } } J.nav.repasa(-21, 21, 25, 30.5, S.isla || 0);
  }
  carreta(q, sem) {
    let s = sem * 37 + 5; const r = (a, b) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); }; for (let i = 0; i < 5; i++) r(0, 1);
    q.caja('madera', 0, 0.66, 0, 2.9, 0.10, 1.5, { r: 0.015, veta: 0, base: true, tinte: MAD }); for (const z of [-0.72, 0.72]) q.caja('madera', 0, 0.74, z, 2.9, 0.44, 0.06, { r: 0.012, veta: 0, tinte: MAD }); q.caja('madera', 1.42, 0.74, 0, 0.06, 0.44, 1.44, { r: 0.012, tinte: MAD }); q.viga('madera', [0.12, 0.56, -0.92], [0.12, 0.56, 0.92], 0.055, { tinte: OSCURA }); for (const z of [-0.42, 0.42]) q.viga('madera', [-1.1, 0.70, z], [-2.5, 0.98, z * 0.95], 0.048, { r2: 0.036, tinte: OSCURA });
    q.caja('paja', 0.05, 0.78, 0, 2.62, 0.56, 1.36, { r: 0.26, sub: 0.35, amp: 0.10, base: false }); for (let i = 0; i < 84; i++) { const a = r(-0.5, 0.5) + (i % 2 ? PI : 0), x = r(-1.1, 1.1), z = r(-0.45, 0.45), y = r(1.12, 1.72) - 0.45 * z * z, l = r(0.55, 1.10); q.viga('madera', [x - Math.cos(a) * l, y + r(-0.15, 0.10), z - Math.sin(a) * l], [x + Math.cos(a) * l, y + r(-0.12, 0.22), z + Math.sin(a) * l], r(0.010, 0.024), { r2: 0.006, tinte: LENA.map((v) => v * r(0.8, 1.35)), lados: 7 }); }
    for (const e of [-1, 1]) for (let i = 0; i < 15; i++) { const z = r(-0.6, 0.6); q.viga('madera', [e * r(0.9, 1.2), r(0.9, 1.4), z * 0.7], [e * r(1.75, 2.15), r(0.15, 1.15), z], r(0.011, 0.024), { r2: 0.006, tinte: LENA.map((v) => v * r(0.8, 1.3)), lados: 7 }); }
  }
  pon(t, u) { const { J } = this, x = mezcla(t.de, t.a, u), d = x - t.x; t.u = u; t.x = x; t.y = this.y(x, t.z); t.g.position.set(x, t.y, t.z); for (const r of t.ru) r.rotation.z -= Math.abs(d) / 0.56; J.col.mueve(t.col, x, t.z); }
  cierra(t, mudo) {
    const { J, S } = this; t.estado = 1; t.v = t.vx = 0; t.col.activa = false; t.tope.activa = true; J.nav.repasa(Math.min(t.de, t.a) - 3, Math.max(t.de, t.a) + 3, t.z - 2, t.z + 2, S.isla || 0); if (mudo) { t.cab = 1; return; } J.son.toca('bulto', { x: t.x, y: 1, z: t.z, vol: 1, tono: 0.7, ref: 8 }); J.son.toca('crujido', { x: t.x, y: 1, z: t.z, vol: 1 }); J.fx.polvo(t.x, t.y, t.z, 16, 1.6); J.jug.tiembla?.(0.03);
    if (hyp(J.jug.p.x - t.x, J.jug.p.z - t.z) < 4 && J.usando) { J.uso = null; J.usoP = 0; J.usoHecho = true; if (J.jug.modo === 'guion') J.jug.modo = 'pie'; } const n = this.tr.filter((q) => !q.estado).length; J.hud.aviso(n ? `Hueco cerrado. ${n === 1 ? 'Queda uno' : 'Quedan ' + n}` : 'La estacada, cerrada. ¡Fuego a los carros!', 2.2);
    if (J.tropa.orden.L?.traba === t) { const s = this.tr.filter((q) => !q.estado).sort((a, b) => Math.abs(a.x - t.x) - Math.abs(b.x - t.x))[0]; if (s) { const L = this.lugar(s); J.tropa.ordena({ tipo: 'lugar', x: L.sx, y: L.sy, z: L.sz, g: L.g, empuja: true, movil: s, L }, 0); J.ordenes.marca = { x: L.sx, y: L.sy, z: L.sz, t: L.corto, L }; } else J.ordenes.vuelve(false); } S.interactua(); S.texto();
  }
  prende(t, mudo) {
    const { J, S } = this, F = J.M.fuego.lista; if (t.estado !== 1) return; t.estado = 2; for (const [a, b, h, e] of [[-1.25, 0.05, 0.95, 1.12], [0.05, -0.1, 1.25, 1.38], [1.3, 0.1, 0.95, 1.12]]) { const f = { x: t.a + a, y: t.y + h, z: t.z + b, tam: e, tipo: 'nave', luz: { on: true }, enc: mudo ? 1 : 0 }; t.fuegos.push(f); F.push(f); } J.M.fuego.refresca(); if (mudo) { t.luz.f = 14; return; } J.son.toca('encender', { x: t.a, y: 1, z: t.z, vol: 1, ref: 12, max: 90 }); for (let i = 0; i < 40; i++) J.fx.una(t.a + az(1.3), t.y + 1.3, t.z + az(0.5), az(1.2), 1.6 + Math.random() * 2.4, az(1.2), 0.8 + Math.random() * 0.8, 0.014 + Math.random() * 0.02, 2.8, 1.1, 0.25, 0.9, -0.3);
    const v = this.tr[t.i === 1 ? 2 : t.i === 2 ? 1 : t.i]; if (v !== t) J.luego(1.5, () => this.prende(v)); /* los dos del centro se tocan: el fuego salta de uno a otro */ if (this.p === 1 && this.arden()) this.aLaNave(true); S.interactua(); S.texto();
  }
  // El carro se viene abajo: ya no cierra nada
  cae(t) { const { J, S } = this, ard = t.estado === 2; t.estado = 3; t.tope.activa = t.col.activa = false; t.tQ = 1; J.nav.repasa(t.a - 3, t.a + 3, t.z - 2, t.z + 2, S.isla || 0); J.son.toca('derrumbe', { x: t.a, y: 1, z: t.z, vol: 0.7, tono: 1.4, ref: 10, max: 90 }); J.son.toca('crujido', { x: t.a, y: 1, z: t.z, vol: 1, tono: 0.8, ref: 10, max: 90 }); J.fx.polvo(t.a, t.y, t.z, 20, 2); for (const f of t.fuegos) { f.tam *= 0.48; f.y -= 0.6; } if (ard) J.M.fuego.refresca(); S.interactua(); }
  ruedan(dt) {
    const { J } = this, T = J.tropa, O = T.orden; for (const t of this.tr) {
      if (t.estado === 0) { t.arrima -= dt; let k = 0; if (O.L?.traba === t) for (const g of T.l) if (!g.k.lejos && g.enSitio) k++; const v = (t.arrima > 0 ? 1.5 : 0) + (k > 1 ? 0.45 + 0.22 * Math.min(4, k) : 0); t.vel = acerca(t.vel || 0, Math.min(2.3, v), v ? 3 : 8, dt); if (t.vel > 0.02) { const u = Math.min(1, t.u + t.vel * dt / Math.abs(t.a - t.de)), x0 = t.x; this.pon(t, u); t.vx = (t.x - x0) / dt; t.g.rotation.z = 0.012 * Math.sin(J.t * 9) * t.vel; if (Math.random() < dt * 2) J.son.toca('crujido', { x: t.x, y: 1, z: t.z, vol: 0.6, tono: 1.15 }); if (u >= 1) this.cierra(t); } else t.vx = 0; if (O.L?.traba === t) { O.x = t.x - t.dir * 2.2; O.z = t.z; J.ordenes.aro.position.set(O.x, t.y + 0.07, O.z); } }
      if (t.estado > 0) { t.cab = acerca(t.cab, 1, 5, dt); t.g.rotation.z = t.cab * 0.32 * (1 + 0.25 * Math.sin(Math.min(1, t.cab) * PI)); } t.luz.f = acerca(t.luz.f, t.estado === 2 ? 14 : t.estado === 3 && t.fuegos.length ? 4 : 0, 3, dt);
      if (t.estado === 3) { t.tQ = Math.max(0, t.tQ - dt * 1.6); const q = 1 - t.tQ * t.tQ; t.g.scale.set(1 + 0.06 * q, 1 - 0.62 * q, 1 + 0.18 * q); t.g.rotation.x = 0.16 * q * (t.i % 2 ? 1 : -1); if (t.fuegos.length && (t.tR = (t.tR || 0) + dt) > 14) { for (const f of t.fuegos) f.luz.on = false; const F = J.M.fuego.lista, l = t.fuegos; t.fuegos = []; t.tR = 0; J.luego(1.2, () => { for (const f of l) { const i = F.indexOf(f); if (i >= 0) F.splice(i, 1); } J.M.fuego.refresca(); }); } } else t.tR = 0;
    }
    if (this.arden() || (this.p >= 2 && this.tF > 0)) { if (!this.dentro && this.tr.some((t) => t.estado === 2) && (this.tF -= dt) <= 0) this.rompe(); }
  }

  // ------------------------------------------------------------ los que se quedaron atrás
  rezagados(p) {
    const { J, S } = this, fig = (m, x, z, g, pose, armas) => new Figurante(J, m, { x, y: this.y(x, z), z, g, pose, armas }); this.her = this.cer = null; this.beb = [];
    if (p < 2 && !this.rz[0]) { const x = -13.5, z = 10.5, f = fig('griegoB', x, z, PI - 0.3, 'vencido', 's'); this.her = { f, vida: 1, tG: 1, ag: S.nace([{ tipo: 'ciconE', x: x - 1.2, z: z - 1.5, g: 0.7, clave: 'r', radio: 7 }, { tipo: 'ciconL', x: x + 1.5, z: z - 1.4, g: -0.8, clave: 'r', radio: 7 }]) }; }
    if (p < 2 && !this.rz[1]) { const n = this.baja(1, 2), l = []; for (let i = 0; i < n; i++) { const x = 15.6 + i * 1.5, z = 9.4 + i * 0.5, g = J.tropa.recluta(i ? 'hoplita' : 'peltasta', x, z, PI); g.cercado = { x, y: this.y(x, z), z, g: PI - 0.2 + 0.5 * i }; g.p.y = g.sueloEn(x, z, g.cercado.y + 0.2); g.vida = 250; g.coloca(); l.push(g); } J.tropa.fila.clear(); J.tropa.reparte(); this.cer = { l, ag: S.nace([{ tipo: 'ciconL', x: 14.0, z: 6.6, clave: 'b', radio: 8 }, { tipo: 'ciconE', x: 18.6, z: 7.4, clave: 'b', radio: 8 }, ...(n > 1 ? [{ tipo: 'ciconE', x: 12.6, z: 10.6, clave: 'b', radio: 8 }] : [])]) }; for (const g of this.cer.ag) g.op.meta = true; }
    if (p < 3) this.beb = [[-0.72, 2], [0.72, 3]].filter(([, i]) => !this.rz[i]).map(([x, i]) => ({ i, f: fig(i % 2 ? 'griegoB' : 'griego', x - 2.8, 38.6, PI, 'sentado', 'c'), est: 0 }));
  }
  salva(i, x, z, g, quien) { const { J, S } = this; this.rz[i] = 1; this.nR++; const h = J.tropa.recluta(i === 0 ? 'hoplita' : 'liberado', x, z, g); h.p.y = h.sueloEn(x, z, this.y(x, z) + 0.2); h.coloca(); J.tropa.fila.clear(); J.tropa.reparte(); J.gloria(20, 'Un hombre más'); J.hud.grito(quien, ['¡Gracias, Odiseo!', '', '¡Ya voy, ya voy!', '¡Los dioses te lo paguen!'][i], 1.8); J.tropa.anima(0.06); S.interactua(); S.texto(); }
  pierde(i, txt) { const { J, S } = this; this.rz[i] = 2; J.cuenta.dejados = (J.cuenta.dejados || 0) + 1; J.hud.aviso(txt, 2.4); J.tropa.anima(-0.08); S.interactua(); S.texto(); }
  cuida(dt) {
    const { J, S } = this, ju = J.jug, H = this.her, C = this.cer;
    if (H && !this.rz[0]) { // el herido aguanta con el escudo mientras le caen los golpes
      const l = H.ag.filter((g) => g.vivo), lib = l.filter((g) => !g.bl); H.vida -= dt * (lib.length / 58 + (this.F > H.f.p.z + 2 ? 0.14 : 0)); H.tG -= dt; if (H.tG <= 0 && lib.length) { const g = lib[Math.floor(Math.random() * lib.length)]; H.tG = 1.5 + Math.random() * 1.2; if (hyp(g.p.x - H.f.p.x, g.p.z - H.f.p.z) < 2.6 && !g.ani.enCurso) { g.g = Math.atan2(H.f.p.x - g.p.x, H.f.p.z - g.p.z); g.ani.haz(g.k.ataques[0]); J.luego(0.45, () => { if (!g.vivo || this.rz[0]) return; J.son.toca('escudo', { x: H.f.p.x, y: 1, z: H.f.p.z, vol: 0.9, ref: 6, max: 60 }); J.fx.chispas(H.f.p.x, H.f.p.y + 1, H.f.p.z - 0.4, 0, 0.4, -1, 8); H.f.ani.haz('herido'); }); } }
      for (const g of lib) g.g = acercaAng(g.g, Math.atan2(H.f.p.x - g.p.x, H.f.p.z - g.p.z), 4, dt);
      if (H.vida <= 0) { H.f.ani.postura('duerme'); J.son.toca('estertor', { x: H.f.p.x, y: 1, z: H.f.p.z, vol: 0.9, ref: 8, max: 70 }); J.cuenta.perdidos = (J.cuenta.perdidos || 0) + 1; this.pierde(0, 'El herido ha caído'); }
    }
    if (C && !this.rz[1]) { const l = C.l.filter((g) => g.vivo); if (!l.length) this.pierde(1, 'Han caído los que estaban cercados'); else if (l.some((g) => hyp(g.p.x - ju.p.x, g.p.z - ju.p.z) < 4.2) || (!C.ag.some((g) => g.vivo) && this.F < 16)) { this.rz[1] = 1; this.nR++; for (const g of l) { g.cercado = null; g._bx = undefined; g.lejos = 0; } J.tropa.fila.clear(); J.tropa.reparte(); J.gloria(20 * l.length, 'Rezagados a salvo'); J.hud.grito(l[0].nombre, '¡Contigo, Odiseo!', 2); J.tropa.anima(0.10); S.interactua(); S.texto(); } }
    for (const b of this.beb) if (!this.rz[b.i] && this.dentro && (b.t = (b.t || 0) + dt) > 9 && this.l.some((g) => hyp(g.p.x - b.f.p.x, g.p.z - b.f.p.z) < 4)) { b.f.ani.postura('duerme'); J.cuenta.perdidos = (J.cuenta.perdidos || 0) + 1; this.pierde(b.i, 'Lo han alcanzado con la copa en la mano'); }
  }

  // ------------------------------------------------------------ las naves
  // Las otras dos se hacen a la mar mientras tú cubres la retirada
  otras(p) {
    const { J, S } = this; this.otr = S.naves.filter((n) => n !== S.mia && !n.perdida).map((n, k) => { const o = { n, u: 0, z: AGUA, t: -1 - k * 2.5, f: [] }; if (p) { o.u = 1; o.z = 78 + k * 5; } else for (const x of this.baja(1, 0) ? [-0.8, 0.8] : [-1.1, 0, 1.1]) o.f.push(new Figurante(J, x ? 'griego' : 'griegoB', { x: n.x + x, y: this.y(n.x + x, n.z - L2 - 0.7), z: n.z - L2 - 0.7, g: 0, pose: 'cabrestante', lejos: true, detalle: false, sombra: false })); if (p) { S.nave(n, 1); navega(n, n.x, o.z, 0, 0); } return o; });
  }
  zarpando(dt) {
    const { J, S } = this; for (const o of this.otr) { const n = o.n; o.t += dt; if (o.t < 0) continue; if (o.u < 1) { o.u = Math.min(1, o.u + dt / 21); S.nave(n, o.u); for (const f of o.f) { const z0 = f.p.z; f.p.z = n.b.g.position.z - L2 - 0.7; f.p.y = Math.max(-2.6, this.y(f.p.x, f.p.z)); void z0; } if (Math.random() < dt * 0.6) J.son.toca('crujido', { x: n.x, y: 0, z: n.z, vol: 0.8, tono: 0.7, ref: 6, max: 70 }); if (o.u >= 1) for (const [i, f] of o.f.entries()) { const [x, z] = BANCOS[i]; f.quita(); if (i < 2) new Figurante(J, 'griego', { x, y: 0.30, z, g: PI, pose: 'sentado', padre: n.b.g, lejos: true, detalle: false, sombra: false }); } } else { o.v = Math.min(1.5, (o.v || 0) + dt * 0.25); o.z = Math.min(92, o.z + o.v * dt); navega(n, n.x, o.z, 0, J.t); } }
  }
  aLaNave(bien) { const { J, S } = this; if (this.p !== 1) return; S.paso_ = 2; this.tF = ARDE; if (!bien) this.N += this.baja(3, 6); if (!bien && !this.dentro) { S.cuerno(0, this.F, 0.9); J.luego(1.6, () => J.hud.aviso('¡Cargan por los huecos abiertos!', 2.4)); } if (bien) this.logra({ p: 2, n: 'la estacada en llamas', en: [0.6, 33.5], g: 0 }); J.hud.subtitulo('Odiseo', bien ? '¡No aguantará mucho! ¡A la nave!' : '¡A la nave! ¡Corred!', 2.4); J.hud.pista('bota'); S.interactua(); S.texto(); }
  logra(h) { this.J.logra({ rz: this.rz.map((q) => (q === 1 ? 1 : 0)), ...h }); }
  empuja(dt) {
    const { J, S } = this, T = J.tropa, O = T.orden, n = S.mia, ju = J.jug; if (O.movil === n) { O.z = n.b.g.position.z - L2 - 0.85; O.x = n.x; O.y = this.y(n.x, O.z); const q = J.ordenes.marca; if (q?.L) { q.z = O.z; q.y = O.y; } J.ordenes.aro.position.set(n.x, O.y + 0.07, O.z); }
    if (this.p !== 2) { if (S.emp >= 1) S.nave(n, 1); return; } let k = 0; if (O.movil === n) for (const g of T.l) if (!g.k.lejos && g.enSitio && !(this.dentro && this.l.some((e) => hyp(e.p.x - g.p.x, e.p.z - g.p.z) < 2.6))) k++; /* con una lanza en la espalda nadie empuja */ S.arrima -= dt; const v = k * this.baja(0.030, 0.023) + (S.arrima > 0 ? 0.10 : 0); n.v = v; this.k = k;
    if (v) { S.emp = Math.min(1, S.emp + v * dt / (AGUA - n.z)); S.nave(n, S.emp); if (Math.random() < dt * 1.1) J.son.toca('crujido', { x: n.x, y: 0, z: n.z, vol: 0.8, tono: 0.7 }); if (k && Math.random() < dt * 0.4) T.dice('empuja'); } if (S.emp > 0.5 && S.emp < 1 && !J.hito?.emp && !J.usando && !this.dentro && this.tF > 9) this.logra({ p: 2, emp: S.emp, tf: Math.max(26, this.tF), n: 'la nave cede', en: [0.6, 38], g: 0 });
    if (S.emp >= 1) { S.paso_ = 3; n.v = 0; if (J.uso) { J.uso = null; J.usoP = 0; J.usoHecho = true; } if (ju.modo === 'guion') ju.modo = 'pie'; if (O.tipo !== 'sigue') J.ordenes.vuelve(false); this.logra({ p: 3, emp: 1, n: 'la nave flota', en: [n.x - 0.8, 47.4], g: PI }); J.son.toca('cuerno', { vol: 0.9, tono: 1.15 }); J.hud.subtitulo('Euríloco', '¡Flota! ¡Subid, subid!', 2.4); J.hud.pista('embarque'); this.rompe(); S.interactua(); return; }
    // Demasiados en la popa durante demasiado tiempo: ya no hay nave que valga
    const z = n.b.g.position.z - L2; let c = 0; if (this.dentro) for (const g of this.l) if (hyp(g.p.x - n.x, g.p.z - z) < 6.5) c++; this.tCorte = c >= this.baja(3, 4) ? this.tCorte + dt : Math.max(0, this.tCorte - dt * 0.5); if (this.tCorte > 5 && !this.dicho.has('corte')) { this.dicho.add('corte'); J.hud.aviso('¡Se nos echan encima! ¡Apártalos de la popa!', 2.4); } if (this.tCorte > 16 && ju.vivo && !this.fin) { this.fin = true; ju.tInv = 0; ju.bloquea = false; ju.hiere(999, null, 'caida'); }
  }
  // Suben de uno en uno; el último, tú
  abordo(dt) {
    const { J, S } = this, T = J.tropa, n = S.mia; for (const h of [...this.bordo]) if (h.quitado) this.bordo.splice(this.bordo.indexOf(h), 1); if ((this.tA -= dt) > 0) return; const g = T.l.filter((q) => q.vivo && q.estado !== 'guion' && !(q.tMal > 0)).sort((a, b) => a.fijo - b.fijo || hyp(a.p.x - n.x, a.p.z - 51) - hyp(b.p.x - n.x, b.p.z - 51))[0]; if (!g) return; this.tA = 1.05; const lado = g.p.x < n.x ? -1 : 1; let f = 0, u = 0, t = 0, a = null; g.estado = 'guion'; g.bl = null; g.ruta = null; g.ani.postura(g.k.calma); this.bordo.push(g); S.texto();
    g.control = (q, d) => { t += d; const o = n.b.g.position, z = o.z - L2 - 0.35; if (!f) { if (q.anda(n.x + lado * 0.35, z, q.k.corre * 1.15, d, 1.1) || t > 7) { f = 1; a = { x: q.p.x, y: q.p.y, z: q.p.z }; } return; } u += d / 0.62; const e = suave(0, 1, u); q.vx = q.vz = 0; q.p.x = mezcla(a.x, n.x + lado * 0.3, e); q.p.z = mezcla(a.z, o.z - L2 + 1.9, e); q.p.y = mezcla(a.y, o.y + 0.9, e) + 0.75 * Math.sin(Math.min(1, u) * PI); q.vy = 0; q.g = acercaAng(q.g, 0, 9, d); if (u >= 1) { J.son.toca('paso_madera', { x: q.p.x, y: q.p.y, z: q.p.z, vol: 1 }); q.quita(); T.l = T.l.filter((w) => w !== q); T.fila.clear(); T.reparte(); const i = this.sent = (this.sent ?? -1) + 1; if (i < this.baja(4, 8)) { const [x, y] = BANCOS[i]; new Figurante(J, i % 3 ? 'griego' : 'griegoB', { x, y: 0.30, z: y, g: PI, pose: 'sentado', padre: n.b.g }); } S.texto(); } };
  }
  faltan() { return this.J.tropa.l.filter((g) => g.vivo).length; }
  embarca() { const { J } = this, q = this.J.tropa.l.filter((g) => g.vivo && !g.fijo && g.estado !== 'guion').length; if (q) { J.cuenta.perdidos = (J.cuenta.perdidos || 0) + q; J.cuenta.dejados = (J.cuenta.dejados || 0) + q; } if (this.rz.every((r) => r === 1) && !q) J.cuenta.rezagos = true; }

  // ------------------------------------------------------------ paso a paso
  paso(dt) {
    const { J, S } = this, ju = J.jug; if (this.p > 3) return; this.t += dt; this.hueste(dt); this.ruedan(dt); this.cuida(dt); this.zarpando(dt); this.empuja(dt); if (this.p === 3) this.abordo(dt);
    // Rodeado, el cerco se cierra: cuanto más se aguanta, más hieren a la vez
    let c = 0; for (const g of J.guardias) if (g.estado === 'combate' && g.vivo && hyp(g.p.x - ju.p.x, g.p.z - ju.p.z) < 7.5) c++; this.tP = c > 3 ? this.tP + dt / 7 : Math.max(0, this.tP - dt / 5); this.turnos = 2 + Math.min(4, Math.floor(this.tP)); if (this.tP > 1 && !this.dicho.has('muchos')) { this.dicho.add('muchos'); J.hud.subtitulo('Euríloco', this.p < 2 ? '¡Son demasiados! ¡Atrás!' : '¡No paran de llegar!', 2.2); }
    if (this.p === 0 && ju.p.z > 24.2) { S.paso_ = 1; this.logra({ p: 1, n: 'tras la estacada', en: [0.6, 30.5], g: PI }); J.hud.subtitulo('Odiseo', '¡Cerrad los huecos con los carros!', 2.6); J.hud.pista('estacada', true); S.interactua(); S.texto(); } if (this.p === 1 && ju.p.z > 41) this.aLaNave(false);
    if ((this.tTx -= dt) <= 0) { this.tTx = 0.3; S.texto(); }
  }
  // ------------------------------------------------------------ lo que se toca
  usables(U) {
    const { J, S } = this, ju = J.jug, p = this.p, n = S.mia; for (const h of S.lz || []) U.push({ x: h.x, y: h.y + 1, z: h.z, r: 2.3, texto: 'Coger una lanza', ok: () => h.n > 0 && ju.arma !== 'lanza', haz: () => S.coge(h) });
    const brazo = (f, alto) => (s) => { const a = Math.atan2(f.p.x - ju.p.x, f.p.z - ju.p.z), l = s * 0.21; return { x: f.p.x - Math.cos(a) * l - Math.sin(a) * 0.10, y: f.p.y + alto + 0.34 * (this.sube || 0), z: f.p.z + Math.sin(a) * l - Math.cos(a) * 0.10 }; }, alza = (f, i, alto, quien, traba) => { const m = brazo(f, alto); let e = false; U.push({ x: f.p.x, y: f.p.y + 1, z: f.p.z, r: 2.4, texto: 'Levantarlo', mant: 1.35, cola: 0.3, faena: { tipo: 'levanta', baja: () => 0.26 * (1 - (this.sube || 0)), punto: m, mira: () => { const w = m(0); w.y += 0.10; return w; }, sitio: () => alCorro(ju, f.p.x, f.p.z, 0.86) }, mientras: (u) => { this.sube = suave(0.5, 1, u); if (u > 0.5 && !e) { e = true; f.ani.postura('libre'); J.son.toca('aliento', { vol: 0.5, tono: 0.9 }); } }, suelta: () => { this.sube = 0; if (e && !this.rz[i]) { e = false; f.ani.postura(i ? 'sentado' : 'vencido'); } }, ok: () => !this.rz[i], traba, haz: () => { this.sube = 0; const { x, z } = f.p, g = f.g; f.quita(); this.salva(i, x, z, g, quien); } }); };
    if (this.her && !this.rz[0] && p < 3) alza(this.her.f, 0, 1.02, 'Hipsenor', () => (this.her.ag.some((g) => g.vivo && hyp(g.p.x - this.her.f.p.x, g.p.z - this.her.f.p.z) < 5) ? 'Antes, quítaselos de encima' : null)); for (const b of this.beb) if (!this.rz[b.i] && p < 3) alza(b.f, b.i, 1.00, b.i === 2 ? 'Elpénor' : 'Macareo');
    if (p === 1 || p === 0 || p === 2) for (const t of this.tr) {
      if (t.estado === 0 && p < 2) { const q = { x: t.x, y: 1, z: t.z, r: 2.7, texto: 'Empujar el carro', mant: 90, guarda: true, faena: this.alCarro(t), ok: () => { q.x = t.x - t.dir * 1.7; q.y = ju.p.y + 1; return t.estado === 0; }, mientras: (_, dt) => { t.arrima = 0.15; ju.p.x += (t.vx || 0) * dt; ju.bob = 0.4; J.usoP = t.u; }, haz() { } }; U.push(q); }
      if (t.estado === 1) { const X = () => limita(ju.p.x, t.a - 1.1, t.a + 1.1); let v0 = -1; U.push({ x: t.a, y: t.y + 1, z: t.z + 1.1, r: 2.7, texto: 'Prender el carro', mant: 1.7, cola: 0.3, faena: { tipo: 'enciende', baja: () => 0.22, punto: () => ({ x: X(), y: t.y + 0.86, z: t.z + 0.98 }), sitio: () => ({ x: X(), z: t.z + 1.72 }), mira: () => ({ x: X(), y: t.y + 0.80, z: t.z + 0.80 }) }, empieza: () => { v0 = -1; }, mientras: (_, dt, u) => { const v = Math.floor(u.t * RASCA - 0.62); if (v !== v0) { v0 = v; J.son.toca('choque', { vol: 0.3, tono: 2 }); J.fx.chispas(X(), t.y + 0.92, t.z + 0.95, 0, 0.3, 0, 7); } }, ok: () => t.estado === 1 && ju.p.z > t.z, haz: () => this.prende(t) }); }
    }
    if (p === 2) { const q = { x: n.x, y: 0, z: n.z - L2, r: 3.6, texto: 'Empujar la nave', mant: 90, guarda: true, faena: S.aPopa(n), ok: () => { q.z = n.b.g.position.z - L2 * 0.8; q.y = ju.p.y + 1; return this.p === 2; }, empieza: () => { this.tSuma = 0; }, mientras: (_, dt) => { if ((this.tSuma += dt) > 1.6 && J.tropa.orden.tipo === 'sigue') { const L = this.popa(); J.ordenes.aLugar(L.sx, L.sz, L); } /* si te ven arrimar el hombro, se suman sin que se lo mandes */ S.arrima = 0.15; ju.p.z += (n.v || 0) * dt; J.usoP = S.emp; }, haz() { } }; U.push(q); }
    if (p === 3) { const q = { x: n.x, y: 0, z: AGUA - L2, r: 4.4, texto: 'Subir a bordo', ok: () => { q.y = ju.p.y + 1; return true; }, haz: () => S.embarca() }; U.push(q); }
  }
  // Las dos manos en las varas del carro
  alCarro(t) { const { J, S } = this, d = t.dir; return { tipo: 'empuja', pie: true, fuerza: () => S.empellon(1), sitio: () => ({ x: t.x - d * 2.80, z: t.z }), mira: () => ({ x: t.x - d * 1.25, y: t.y + 0.92, z: t.z }), manos: () => [[t.x - d * 2.10, t.y + 0.96, t.z - d * 0.40], [t.x - d * 2.10, t.y + 0.96, t.z + d * 0.40]], avance: () => 0.08 + 0.10 * (S.fE || 0) }; void J; }
  lugar(t) { const x = t.x - t.dir * 2.2; return { x: t.x, y: t.y + 1.2, z: t.z, sx: x, sz: t.z, sy: this.y(x, t.z), r: 2.4, g: t.dir * PI / 2, nombre: 'Cerrar el hueco con el carro', corto: 'Empujad', empuja: true, movil: t, traba: t, voz: 'carreta', puesto: (i) => { const [a, b] = [[0, -0.75], [0, 0.75], [0.9, -1.25], [0.9, 1.25], [-0.9, 0], [-1.1, -1], [-1.1, 1], [-2, 0]][i % 8]; return [t.x - t.dir * (2.35 - a), t.z + b, t.dir * PI / 2]; } }; }
  lugares(l) {
    const { S } = this, p = this.p; if (p < 2) for (const t of this.tr) if (t.estado === 0) l.push(this.lugar(t)); if (p < 2 && this.cer && !this.rz[1]) { const g = this.cer.l.find((q) => q.vivo); if (g) l.push({ x: g.p.x, y: g.p.y + 1.6, z: g.p.z, sx: g.p.x, sz: g.p.z + 1.5, sy: g.p.y, r: 2.6, nombre: 'Socorrer a los cercados', corto: 'Ayudadlos' }); } if (p < 2 && this.her && !this.rz[0]) { const f = this.her.f; l.push({ x: f.p.x, y: f.p.y + 1.2, z: f.p.z, sx: f.p.x, sz: f.p.z + 1.2, sy: f.p.y, r: 2.6, nombre: 'Socorrer al herido', corto: 'Ayudadlo' }); }
    if (p === 2) l.push(this.popa()); return l;
  }
  popa() {
    const { S } = this, n = S.mia, z = n.b.g.position.z - L2 - 0.85; return { x: n.x, y: this.y(n.x, z) + 1.6, z: z + 1.4, sx: n.x, sz: z, sy: this.y(n.x, z), r: 3, g: 0, nombre: 'Empujar la nave', corto: 'Empujad', empuja: true, movil: n, voz: 'nave', puesto: (i) => { const [a, b] = POPA[i % POPA.length]; return [n.x + a, n.b.g.position.z - L2 - 0.55 + b, a ? -Math.sign(a) * (b > 1 ? 0.5 : 0.12) : 0]; } };
  }
  texto() {
    const { J, S } = this, h = J.hud, p = this.p, r = [this.her && !this.rz[0] ? 'un herido, al oeste' : '', this.cer && !this.rz[1] ? 'cercados, al este' : ''].filter(Boolean).join(' · '), paso = Math.max(0, Math.round(J.jug.p.z - this.F)), viene = this.F < J.jug.p.z - 1 ? `Los cícones, a ${paso} pasos` : 'Los tienes encima';
    if (p === 0) h.objetivo(r ? 'Recoge a los tuyos y retrocede' : 'Retrocede hasta la estacada', r ? r[0].toUpperCase() + r.slice(1) : viene);
    if (p === 1) { const a = this.tr.filter((t) => !t.estado).length, b = this.tr.filter((t) => t.estado === 1).length; h.objetivo('Cierra la estacada', [a ? `Faltan ${a} ${a === 1 ? 'carro' : 'carros'} por atravesar` : '', b ? `${b} por prender` : '', !a || b ? '' : viene].filter(Boolean).join(' · ')); }
    if (p === 2) h.objetivo('Echa la nave al agua', this.dentro ? `${Math.round(S.emp * 100)} % · ¡los tenéis encima!` : `${S.emp > 0.01 ? Math.round(S.emp * 100) + ' % · ' : 'Manda a tus hombres a empujar · '}el fuego aguanta ${Math.ceil(this.tF)} s`);
    if (p === 3) { const k = this.faltan(); h.objetivo(k ? 'Cúbrelos mientras suben' : 'Sube a bordo', k ? `Faltan ${k} por subir` : 'No queda nadie en la playa'); }
  }
  marcas(l) {
    const { S } = this, p = this.p, c = '#ffd27a'; if (p < 2) { if (this.her && !this.rz[0]) l.push({ x: this.her.f.p.x, y: this.her.f.p.y + 2, z: this.her.f.p.z, color: c, txt: 'Herido' }); const g = this.cer && !this.rz[1] && this.cer.l.find((q) => q.vivo); if (g) l.push({ x: g.p.x, y: g.ojos() + 0.8, z: g.p.z, color: c, txt: 'Cercados' }); }
    if (p === 0) l.push({ x: 0, y: 2.6, z: 27 }); if (p === 1) for (const t of this.tr) { if (!t.estado) l.push({ x: t.x, y: t.y + 2.5, z: t.z }); else if (t.estado === 1) l.push({ x: t.a, y: t.y + 2.5, z: t.z, color: '#ff8a3c', txt: 'Prender' }); }
    if (p === 2) for (const b of this.beb) if (!this.rz[b.i]) { l.push({ x: b.f.p.x, y: b.f.p.y + 1.9, z: b.f.p.z, color: c, txt: 'Rezagados' }); break; } if (p === 2 || p === 3) { const n = S.mia, z = n.b.g.position.z - L2 * 0.8; l.push({ x: n.x, y: this.y(n.x, z) + 2.4, z }); } return l;
  }
}
// El punto a d metros de (x, z), del lado en que está Odiseo
const alCorro = (ju, x, z, d) => { const a = ju.p.x - x, b = ju.p.z - z, l = hyp(a, b) || 1; return { x: x + a / l * d, z: z + b / l * d }; };
