// «La balsa». Al caer la tarde, en la cala: clavar, trenzar y alzar el palo. Y de noche, la última, que nadie la deshaga.
//  pasos: 0 las clavijas · 1 el mimbre · 2 el mástil · 3 la primera embestida · 4 la segunda · 5 el Ciprés
import * as THREE from '../../vendor/three.min.js';
import { Etapa, hyp, az } from './etapa.js';
import { Arbol10 } from './arboles10.js';
import { Mochuelo } from './vigia10.js';
import { Cabo } from '../graficos/vela.js';
import { ASTILLERO as A } from '../mundo/ogigia.js';
import { PISO_A } from '../mundo/almadia.js';
import { limita, mezcla, suave, acerca, difAng } from '../nucleo/mates.js';

const CLAVOS = [[-1.72, -2.15], [-1.72, 0.75], [1.72, 2.15], [1.72, -0.75]], MIMBRES = [[-1.75, 0.0, 1.5708], [0, 2.45, Math.PI], [1.75, 0.0, -1.5708]], PALO = { z: 0.75, tumbado: 1.36 }, PIE = [0.35, -5.6];
// Dónde se pone cada uno a deshacer la balsa, y de dónde sale cada oleada
const PUESTOS = [[-2.45, -1.6], [2.45, -1.4], [-0.9, -3.4], [-2.45, 0.9], [2.45, 1.2], [0.9, -3.4]], OLA1 = [['cedro', -1.5, 24.5], ['cedroL', 1.8, 24.0], ['cedro', 0.2, 22.6]], OLA2 = [['cedro', -14.0, 34.0], ['cedroL', -14.6, 31.6], ['cedro', 13.4, 32.0], ['cedroL', 13.8, 29.4]], TOCON = { x: -6.4, z: 26.0, h: 9.5, r: 0.30, pie: 0.62 };
export class Astillero extends Etapa {
  donde(h, p) { return p > 2 ? [2.6, 30.4, Math.PI] : p > 1 ? [1.6, 29.6, 0] : p > 0 ? [-3.6, 33.0, 0.8] : [-3.8, 30.2, 0.75]; }
  ini(h, p) {
    const { J, M, S } = this, ju = J.jug; ju.arma = 'espada'; ju.escudo = false; ju.hacha = true; this.B = M.enArena; this.casco = h?.bal ?? 100; this.monta(p); this.inclinado(p); this.mo = this.mia(new Mochuelo(J, 0.9, this.B.y0 + (p > 2 ? 4.80 : PISO_A), A.z + (p > 2 ? PALO.z : -1.6)));
    if (p === 0) { this.clavos = CLAVOS.map(([x, z], i) => { const m = this.mia(this.malla(new THREE.CylinderGeometry(0.052, 0.040, 0.52, 12), [0.62, 0.42, 0.22])); return { i, x: A.x + x, z: A.z + z, n: 0, m, k: 0 }; }); this.pone(); J.hud.pista('clavos10'); J.hud.dialogo([['Odiseo', 'Troncos, clavijas, y que aguante.', 2.2]]); } if (p === 2) this.cuerda(); if (p > 2) this.noche(p);
  }
  malla(g, c) { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: new THREE.Color(...c), roughness: 0.85 })); m.castShadow = true; this.M.escena.add(m); m.quita = () => { m.removeFromParent(); g.dispose(); m.material.dispose(); }; return m; }
  // Lo que hay hecho al empezar cada paso
  monta(p) { const { B } = this; B.g.visible = true; B.col.activa = true; B.ver({ troncos: true, suelo: p > 0, mimbre: p > 0, palo: p > 1, vela: p > 2, timon: p > 2, ajuar: p > 2 }); this.trenza(p > 1 ? 1 : 0.02); this.alza(p > 2 ? 1 : 0); if (this.J.nav.repasa) this.J.nav.repasa(A.x - 3, A.x + 3, A.z - 4, A.z + 4, this.S.isla); }
  fin() { super.fin(); const { B } = this; if (B) { this.trenza(1); this.alza(1); B.col.activa = false; } this.S.porte = null; const T = this.M.inclinado; if (T) { T.g.visible = false; T.pieT.visible = false; T.c.activa = false; } }
  trenza(k) { const q = this.B.P.mimbre; q.scale.y = Math.max(0.02, k); q.position.y = PISO_A * (1 - q.scale.y); this.kM = k; }
  alza(k) { const q = this.B.P.palo, a = PALO.tumbado * (1 - k), c = Math.cos(a), s = Math.sin(a), y = PISO_A, z = PALO.z; q.rotation.x = a; q.position.set(0, y - (y * c - z * s), z - (y * s + z * c)); this.kP = k; }
  punta() { const q = this.B.P.palo, a = q.rotation.x, L = 4.5; return { x: A.x, y: this.B.y0 + PISO_A + L * Math.cos(a), z: A.z + PALO.z + L * Math.sin(a) }; }
  // El chopo a medio cortar junto a la senda: queda para tirárselo a alguien
  inclinado(p) {
    const { M, J } = this; let T = M.inclinado; if (!T) { const y = M.altura(TOCON.x, TOCON.z), pieT = M.pieza(TOCON.x, y, TOCON.z, (C) => { C.viga('corteza', [0, -0.4, 0], [0, TOCON.pie, 0], TOCON.r * 1.32, { r2: TOCON.r * 1.04, tinte: [1.35, 1.30, 1.2], lados: 14 }); C.torno('madera', 0, TOCON.pie, 0, [[TOCON.r * 1.03, -0.02], [TOCON.r * 0.99, 0.012], [0, 0.016]], { lados: 16, tinte: [1.18, 0.92, 0.66] }); }, 0), c = J.col.caja(TOCON.x, TOCON.z, TOCON.r, TOCON.r, y - 0.5, y + 4.5, 0.4, { son: 'madera' }); T = M.inclinado = { i: 9, ...TOCON, y, tipo: 'chopo', g: M.talables[0].g, pieT, c }; }
    T.g.visible = true; T.pieT.visible = true; T.c.activa = true; T.g.rotation.set(0, 0, 0); T.g.position.set(T.x, T.y + T.pie, T.z); this.ar = this.mia(new Arbol10(this, T, { golpes: 3, an: 1.6, tono: 1.5, prisa: 2.6 })); this.ar.espera = p < 3;
  }
  // ------------------------------------------------------------ clavijas
  pone() { for (const c of this.clavos) { const y = this.B.y0 + 0.40, h = mezcla(0.24, -0.16, c.k); c.m.position.set(c.x * 0.955 + A.x * 0.045, y + h, c.z); } }
  espadazo(n, d) {
    const { ju, S, J } = this, p = S.paso_; if (p === 0) { let m = null, md = 2.4; for (const c of this.clavos) { if (c.n > 1) continue; const q = hyp(c.x - ju.p.x, c.z - ju.p.z); if (q < md && Math.abs(difAng(ju.g, Math.atan2(c.x - ju.p.x, c.z - ju.p.z))) < 1.1) { md = q; m = c; } } if (!m) return false; m.n += d.brutal || d.pesado ? 2 : 1; J.son.toca('hachazo', { x: m.x, y: ju.p.y + 0.8, z: m.z, vol: 1, tono: 1.15 + 0.12 * m.n }); J.son.toca('crujido', { vol: 0.35, tono: 1.4 }); ju.tiembla(0.03); for (let i = 0; i < 10; i++) J.fx.una(m.x, this.B.y0 + 0.62, m.z, az(2), 0.8 + Math.random(), az(2), 0.6, 0.010 + Math.random() * 0.014, 0.72, 0.52, 0.30, 1, 9); if (m.n > 1) { J.gloria(8, 'Clavija dentro'); if (this.clavos.every((c) => c.n > 1)) this.clavada(); else S.texto(); } return true; }
    return p > 2 && this.ar.golpe(ju, d);
  }
  clavada() { const { J, S, B } = this; J.son.toca('derrumbe', { vol: 0.35, tono: 1.7 }); J.hud.hecho?.('clavos10'); J.luego(0.6, () => { if (!this.va) return; B.ver({ suelo: true, mimbre: true }); this.trenza(0.04); J.son.toca('bulto', { x: A.x, y: 2, z: A.z, vol: 1, tono: 0.8 }); J.fx.polvo(A.x, this.B.y0 + 0.4, A.z, 16, 1.6); this.logra('la cubierta', { p: 1 }); S.pasa(1); S.di('cub', ['Odiseo', 'Ahora una borda de mimbre, que el mar barre.', 2.4]); }); }
  // ------------------------------------------------------------ el mimbre
  usables() {
    const { S, J, M } = this, p = S.paso_; if (p === 1) return MIMBRES.map(([x, z, g], i) => { const X = A.x + x, Z = A.z + z, y = this.B.y0 + PISO_A + 0.10; void g; return { x: X, y, z: Z, r: 2.2, texto: 'Trenzar el mimbre', mant: 1.7, cola: 0.2, guarda: true, ok: () => !(this.tr ||= [])[i], faena: { tipo: 'ata', fina: 0.7, pie: true, punto: () => ({ x: X, y: y + 0.30, z: Z }), mira: () => ({ x: X, y: y + 0.30, z: Z }) }, mientras: (u) => { this.trenza(Math.max(this.kM, ((this.tr.filter(Boolean).length) + u) / 3)); if (Math.random() < 0.05) J.son.toca('hojas', { vol: 0.25, tono: 1.5 }); }, haz: () => { this.tr[i] = true; this.trenza(this.tr.filter(Boolean).length / 3); J.gloria(8, 'Mimbre trenzado'); S.interactua(); if (this.tr.filter(Boolean).length > 2) { this.logra('la borda', { p: 2 }); S.pasa(2); this.B.ver({ palo: true }); this.alza(0); this.cuerda(); } else S.texto(); } }; });
    if (p === 2 && !this.tira) return [{ x: A.x + PIE[0], y: M.altura(A.x + PIE[0], A.z + PIE[1]) + 1, z: A.z + PIE[1], r: 2.4, texto: 'Coger la cuerda del mástil', ok: () => !this.tira, haz: () => this.coge() }]; return [];
  }
  // ------------------------------------------------------------ el mástil: tirar cuando la cuerda está en su punto
  cuerda() { const { J, M } = this; if (this.cab) return; this.cab = this.mia(new Cabo(M.escena, M.tex, 0.020, 20)); this.cab.quita ||= () => this.cab.m.removeFromParent(); this.av = 0; this.ten = 0; this.ideal = 0.55; J.hud.pista('mastil10'); }
  coge() { this.tira = true; this.tT = 0; this.S.interactua(); this.J.son.toca('cuerda', { vol: 0.7, tono: 0.8 }); this.S.texto(); }
  iza(dt) {
    const { J, S } = this, ju = this.ju, E = J.ent; const X = A.x + PIE[0], Z = A.z + PIE[1], T = this.punta(); if (!this.tira) { this.cab.pon(T, { x: X, y: this.M.altura(X, Z) + 0.06, z: Z }, 0.5, 0); return; } this.tT += dt; const k = Math.min(1, dt * 5); ju.p.x += (X - ju.p.x) * k; ju.p.z += (Z - ju.p.z) * k; ju.g += difAng(ju.g, Math.atan2(A.x - X, A.z - Z) + limita(difAng(Math.atan2(A.x - X, A.z - Z), ju.g), -0.4, 0.4)) * k; ju.cab = acerca(ju.cab, limita(ju.cab, -0.1, 0.45), 4, dt);
    const si = E.mantiene('usar') && !J.bloqueo && this.tT > 0.3; J.usando = si; S.accion = { texto: 'Tirar' }; this.ten = limita(this.ten + (si ? 0.62 : -0.62) * dt); this.ideal = 0.56 + 0.15 * Math.sin(this.tT * 1.05) + 0.05 * Math.sin(this.tT * 2.3); this.an = 0.19 / (J.dif.ritmo || 1); const d = this.ten - this.ideal;
    if (Math.abs(d) < this.an) { const a = this.av; this.av = Math.min(1, this.av + dt / 6.2); this.mal = 0; if (Math.floor(a * 12) !== Math.floor(this.av * 12)) J.son.toca('cuerda', { vol: 0.35, tono: 0.7 + 0.4 * this.av }); if (Math.floor(a * 4) !== Math.floor(this.av * 4)) J.son.toca('grunido', { vol: 0.3, tono: 0.85 }); } else if (d > 0) { this.mal = (this.mal || 0) + dt; if (this.mal > 0.8) { this.mal = -0.3; this.ten *= 0.5; this.av = Math.max(0, this.av - 0.14); J.son.toca('crujido', { vol: 0.9, tono: 0.8 }); J.hud.aviso('La cuerda se te va: afloja', 1.6); ju.tiembla(0.05); } } else this.av = Math.max(0, this.av - dt * 0.03);
    this.vis = acerca(this.vis ?? 0, this.av, 6, dt); this.alza(suave(0, 1, this.vis)); const M4 = J.brazos.faena; if (M4) { J.cam.updateMatrixWorld(true); const o = M4.mundo([0.04, -0.20, 0.42 + 0.03 * this.ten], this._o ||= {}), dx = T.x - o.x, dy = T.y - o.y, dz = T.z - o.z, l = Math.hypot(dx, dy, dz), D = [dx / l, dy / l, dz / l], u = (this.uT = (this.uT || 0) + (si ? dt * 0.9 : 0)) % 1, f = (q) => [o.x + D[0] * q, o.y + D[1] * q, o.z + D[2] * q], a = 0.02 + 0.22 * u, b = 0.02 + 0.22 * ((u + 0.5) % 1); this.P = S.porte = { f: { tipo: 'agarra', ocupa: true, max: 0.80, manos: () => [f(a), f(b)], eje: () => [D, D] }, p: 0, t: this.tT, fin: 0 }; this.cab.pon(T, { x: o.x - D[0] * 0.3, y: o.y - D[1] * 0.3 - 0.1, z: o.z - D[2] * 0.3 }, 0.35 * (1 - this.ten), 0.02 * Math.max(0, d)); }
    if (this.av >= 1) { this.tira = false; S.porte = S.accion = null; J.usando = false; this.alza(1); J.son.toca('bulto', { x: A.x, y: 3, z: A.z, vol: 1.1, tono: 0.6 }); J.gloria(25, 'El palo, en pie'); this.cab.m.visible = false; this.logra('el mástil', { p: 3, bal: 100 }); this.anochece(); }
  }
  // ------------------------------------------------------------ la última noche
  anochece() { const { J, S } = this; J.fundido = 1; S.cielo('plenilunio'); this.B.ver({ vela: true, timon: true, ajuar: true }); this.ju.coloca(A.x + 2.6, S.suelo(A.x + 2.6, 30.4), 30.4, Math.PI, 0); this.noche(3); S.pasa(3); }
  noche(p) {
    const { J, S } = this; this.ar.espera = false; J.hud.pista('defiende10', true); this.mo.va(A.x + 0.9, this.B.y0 + 4.80, A.z + PALO.z + 0.12, 5, 0.6); if (p < 4) { S.di('una', ['Odiseo', 'Una noche más. Solo una.', 2]); J.luego(3.2, () => this.va && this.ola(OLA1, [0, 24], 'por la senda')); } else if (p === 4) J.luego(1.5, () => this.va && this.ola(OLA2, [-13, 33], 'por las dos orillas')); else J.luego(1.2, () => this.va && this.cipres());
  }
  ola(L, [x, z], por) {
    const { J, S } = this; this.salen = true; const l = S.nace(L.map(([tipo, a, b], i) => ({ tipo, x: a, z: b, g: Math.atan2(A.x - a, A.z - b), clave: 'n', presa: (q) => this.presa(q, i) }))); for (const g of l) g.roe(); this.mo.va(x * 0.55, this.M.altura(x * 0.55, mezcla(z, A.z, 0.35)) + 0.05, mezcla(z, A.z, 0.35)); this.mo.mira = { x, y: this.M.altura(x, z), z }; J.luego(1.0, () => { if (S.et !== this) return; this.mo.ulula(1.3, 1.12); J.hud.aviso('¡Vienen ' + por + '!', 1.8); }); J.luego(4.5, () => { if (S.et === this) { this.mo.mira = null; this.mo.va(A.x + 0.9, this.B.y0 + 4.80, A.z + PALO.z + 0.12, 6, 0.8); } }); J.son.estado('combate'); S.texto();
  }
  presa(q, i) { const [x, z] = PUESTOS[i % PUESTOS.length]; return { x: A.x + x, z: A.z + z, mx: A.x + x * 0.4, mz: A.z + z * 0.8, golpe: () => this.golpea(q) }; }
  golpea(q) {
    const { J, S } = this, k = (q.k.jefe ? 7 : 2.6) * (J.dif.dano || 1); if (!this.va) return; this.casco = Math.max(0, this.casco - k); const x = mezcla(q.p.x, A.x, 0.45), z = mezcla(q.p.z, A.z, 0.45); J.son.toca('hachazo', { x, y: this.B.y0 + 0.5, z, vol: 1, tono: 0.8 }); q.astillas(x, this.B.y0 + 0.6, z, 0, 0, 14); this.tGo = 0.35; if (!(this.tAv > J.t)) { this.tAv = J.t + 7; J.hud.aviso('¡Están deshaciendo la balsa!', 1.8); }
    if (this.casco <= 0) { J.finDe = 'Han deshecho la balsa'; const ju = this.ju; ju.tInv = 0; ju.bloquea = false; ju.hiere(999, null, 'caida'); } void S;
  }
  cipres() { const { J, S } = this; const [g] = S.nace([{ tipo: 'cipres', x: 0.2, z: 22.4, g: 0, clave: 'n', presa: (q) => this.presa(q, 2) }]); this.jefe = J.jefe = g; g.titulo = 'El Ciprés'; g.estado = 'combate'; g.cd = 1.4; this.salen = true; J.son.toca('arbol', { x: 0, y: 3, z: 22, vol: 0.8, tono: 0.8 }); J.son.estado('combate'); S.di('cip', ['Odiseo', 'Ese no duerme en ningún hueco.', 2.2]); J.hud.pista('cipres10', true); this.mo.va(-3.4, this.M.altura(-3.4, 27.4) + 0.05, 27.4); J.luego(1, () => S.et === this && this.mo.ulula(1.3, 0.9)); S.texto(); }
  alSuelo(a, n) { if (n) this.S.di('zas', ['Odiseo', 'Leña.', 1.2]); }
  alCaer() { this.mira(); }
  mira() {
    const { J, S } = this; if (!this.salen || J.guardias.some((g) => g.vivo && g.clave === 'n')) return; this.salen = false; const p = S.paso_; J.son.estado('tension'); const h = { bal: Math.round(this.casco) }; if (p === 3) { this.logra('la primera embestida', { p: 4, ...h }); S.pasa(4); J.luego(3, () => this.va && this.ola(OLA2, [-13, 33], 'por las dos orillas')); } else if (p === 4) { this.logra('la segunda embestida', { p: 5, ...h }); S.pasa(5); J.luego(2.4, () => this.va && this.cipres()); }
    else { J.jefe = null; J.cuenta.casco10 = this.casco / 100; if (this.casco >= 80) J.cuenta.balsa10 = 1; J.gloria(60, 'La balsa sigue entera'); J.son.estado('gloria'); J.luego(2.6, () => { if (this.va) S.acaba(); }); }
  }
  paso(dt) {
    const p = this.S.paso_; this.mo.paso(dt); if (p > 2) this.ar.paso(dt); if (p === 0) { for (const c of this.clavos) c.k = acerca(c.k, c.n / 2, 16, dt); this.pone(); } else if (this.clavos) { for (const c of this.clavos) c.m.visible = false; } if (p === 2 && this.cab) this.iza(dt); if (this.tGo > 0) { this.tGo -= dt; this.B.g.position.x = A.x + 0.02 * Math.sin(this.tGo * 70); } else this.B.g.position.x = A.x; if (p > 2 && this.salen) this.mira();
  }
  texto(E) { const p = this.S.paso_, n = this.J.guardias.filter((g) => g.vivo && g.clave === 'n').length; if (p === 0) E('Clava las clavijas', `Con el hacha: ${this.clavos ? this.clavos.filter((c) => c.n > 1).length : 0} de 4`); else if (p === 1) E('Trenza la borda de mimbre', `${(this.tr || []).filter(Boolean).length} de 3`); else if (p === 2) this.tira ? E('Alza el mástil', 'Tira en lo verde; si la cuerda cruje, afloja') : E('Alza el mástil', 'Coge la cuerda'); else if (p === 5 && this.jefe) E('Derriba al Ciprés', this.ar.enPie ? 'El chopo de la senda está a medio cortar' : 'Rómpele el escudo'); else n ? E('Que no deshagan la balsa', `Quedan ${n}`) : E('Aguanta hasta el alba', 'El mochuelo avisa de por dónde vienen'); }
  marcas(l, pon) { const p = this.S.paso_, y = this.B.y0; if (p === 0) { for (const c of this.clavos) if (c.n < 2) l.push({ x: c.x, y: y + 1.0, z: c.z }); } else if (p === 1) MIMBRES.forEach(([x, z], i) => { if (!this.tr?.[i]) l.push({ x: A.x + x, y: y + 1.6, z: A.z + z }); }); else if (p === 2) { if (!this.tira) pon(A.x + PIE[0], A.z + PIE[1], 1.6); } else { this.S.enemigos(l, 'n'); if (p === 5 && this.ar.enPie && this.jefe) pon(this.ar.a.x, this.ar.a.z, 2.6); } }
  medidor() { const p = this.S.paso_; if (p === 2 && this.tira) { const tac = this.J.ent.modo === 'tactil'; return [{ tipo: 'escota', v: this.ten, ideal: this.ideal, an: this.an || 0.19, nom: ['Floja', 'Se va'] }, { tipo: 'barra', v: this.av, color: '#e8c06a', dy: tac ? -36 : 10 }]; } if (p > 2 && (this.casco < 100 || this.salen)) return { tipo: 'barra', fig: 'balsa', v: this.casco / 100, color: this.casco < 35 ? '#ff6a3a' : '#d8b98a', dy: this.J.ent.modo === 'tactil' ? -36 : 10 }; return p > 2 && this.ar.enPie && this.ar.n ? null : null; }
}
