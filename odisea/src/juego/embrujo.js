// Mientras ella canta. Cruzar el bosque al anochecer entre lobos y leones que fueron hombres: con la canción se frotan en las piernas; en el silencio, no.
// El hilo de arriba se tensa y se corta: cantando se avanza; callada, quieto o tras un árbol. El silencio dura cada vez más y avisa cada vez menos.
//  pasos: 0 el bosque hasta el claro de los arroyos · 1 el claro
import { Etapa, hyp, az } from './etapa.js';
import { ARROYOS } from '../mundo/eea.js';
import { limita, acerca } from '../nucleo/mates.js';

// El camino, y dónde se guarda
const RUTA = [[-12, -3], [3, -9], [16, -18], [14, -33], [0, -41], [-14, -50], [-24, -56], [ARROYOS.x, ARROYOS.z]], HITOS = [[2.9, 'el regato'], [4.1, 'el claro'], [5.3, 'la linde']];
// Quién hay en cada tramo: tipo, sitio, cuánto se mueve, y si está echado. Los marcados con 2 solo en equipos con fuerza
const FIERAS7 = [
  [['lobo', -4.4, -8.4, 3, 0], ['lobo', 4.6, -10.6, 4, 0], ['lobo', 14.4, -15.6, 4, 1], ['lobo', 18.6, -19.4, 3, 0, 2]],
  [['lobo', 14.6, -31, 4, 0], ['leon', 8.4, -37.4, 3, 1], ['lobo', -1.6, -43.4, 5, 0], ['leon', -3.4, -40.2, 5, 0, 2]],
  [['leon', -11.6, -47.2, 4, 0], ['lobo', -15.4, -53.6, 4, 1], ['leon', -21.6, -54.4, 3, 0]],
];
const TRAMO = [0, 2.0, 3.7];

export class Embrujo extends Etapa {
  constructor(S) { super(S); this.canta = true; this.n = 0; this.tC = 8.5; this.voz = 1; this.i = 0; this.tr = 0; this.av = 0; this.ff = []; this.mim = 0; }
  donde(h, p) { return p > 0 ? [ARROYOS.x + 4, ARROYOS.z, -1.4] : [-13.6, 0.6, 2.25]; }
  ini(h) {
    const { J, S } = this; this.i = h?.i || 0; this.n = [0, 2, 4, 5][this.i]; this.av = this.i ? HITOS[this.i - 1][0] : 0; this.tC = this.i ? 7 : 8.5; S.cancion(true); while (this.tr < TRAMO.length && this.av >= TRAMO[this.tr] - 0.6) this.puebla(this.tr++);
    if (!this.i) { S.di('ini', ['Odiseo', 'Entraron veintitrés por aquí. Salió uno.', 2.4], ['Odiseo', 'Esa voz… viene de la casa.', 2.4]); J.hud.pista('hilo', true); }
  }
  puebla(k) {
    const { J, S } = this, baja = J.cal.rango < 1; this.ff.push(...S.nace(FIERAS7[k].filter((q) => !(baja && q[5])).map(([tipo, x, z, radio, ech], j) => ({ tipo, x, z, radio, echado: !!ech, g: az(6), clave: 'f', manso: true, capa: k * 4 + j, canto: () => this.canta, nota: (g, d) => this.nota(g, d), oculto: () => this.tras, aviso: (g) => this.despierta(g) }))));
  }
  // ------------------------------------------------------------ la canción
  hilo(dt) {
    const { J, S } = this; this.tC -= dt; if (this.tC > 0) return; this.canta = !this.canta; const n = this.n;
    if (this.canta) { this.n++; this.tC = Math.max(9, 13.5 - n * 0.55) + az(1.6); this.avisa = Math.max(0.55, 2.4 - n * 0.36) * (0.75 + Math.random() * 0.5); S.cancion(true); if (!this.peleando()) J.son.estado('sigilo'); }
    else { this.dura = this.tC = Math.min(7, 3.0 + n * 0.55) + az(0.7); S.cancion(false); J.son.toca('cuerda', { vol: 0.5, tono: 1.9 }); if (!this.peleando()) J.son.estado('tension'); if (n === 0) S.di('calla', ['Odiseo', 'Ha callado.', 1.4]); }
  }
  // Cuánto se hace notar Odiseo en el silencio para una fiera a d metros
  nota(g, d) {
    const ju = this.ju, v = hyp(ju.v.x, ju.v.z); if (d > 17 || !ju.vivo) return 0; let q = v > 0.5 ? (ju.agachado ? 0.5 : 0.95) * (v > 4 ? 1.8 : 1) * limita((18 - d) / 12) * (g.visto > 0 || d < 4 ? 1 : 0.3) : 0; if (this.J.t - (this.tGolpe ?? -9) < 0.6) q += 0.8;
    if (this.tras) return q * 0.22; if (v <= 0.5 && d < 3.6) q = Math.max(q, 0.20 * limita((4 - d) / 1.6)); /* de muy cerca, el olor basta */ return q * (this.J.dif.vista ?? 1);
  }
  // Al abrigo de uno de los troncos gordos
  abrigo() { const p = this.ju.p; let m = null, md = 1e9; for (const r of this.M.T.refugios) { const d = hyp(r.x - p.x, r.z - p.z) - r.r; if (d < md) { md = d; m = r; } } this.cercaR = md < 9 ? m : null; this.tras = md < 0.35; }
  peleando() { return this.ff.some((g) => g.vivo && g.estado === 'combate' && !g.enPaz); }
  despierta(g) { const { J, S } = this; J.son.estado('combate'); J.cuenta.despierta = (J.cuenta.despierta || 0) + 1; S.di('des' + g.tipo, ['Odiseo', g.leon ? 'Un león. El escudo, bien plantado.' : 'Me ha visto moverme.', 2]); S.texto(); }
  // ------------------------------------------------------------ chispas de la canción, que van hacia donde hay que ir
  motas(dt) {
    const { J } = this, p = this.ju.p, q = RUTA[Math.min(RUTA.length - 1, Math.floor(this.av + 0.35) + 1)], d = hyp(q[0] - p.x, q[1] - p.z) || 1, sx = (q[0] - p.x) / d, sz = (q[1] - p.z) / d; this.voz = acerca(this.voz, this.canta ? 1 : 0, this.canta ? 2.5 : 9, dt); if (this.voz < 0.1) return; for (let r = this.voz * dt * (J.cal.rango < 1 ? 11 : 22); r > 0; r--) { if (r < 1 && Math.random() > r) break; const f = 2 + Math.random() * 9, l = az(7), x = p.x + sx * f - sz * l, z = p.z + sz * f + sx * l, y = J.col.altura(x, z) + 0.3 + Math.random() * 2.2; J.fx.una(x, y, z, sx * 1.1 + az(0.5), 0.12 + az(0.3), sz * 1.1 + az(0.5), 2.2 + Math.random() * 1.6, 0.013 + Math.random() * 0.012, 1.9, 1.25, 0.42, 0.85, -0.01); }
  }
  // ------------------------------------------------------------ acariciarlos
  usables() {
    if (this.S.paso_ > 0) return []; const { J, S } = this; return this.ff.map((g) => ({ get x() { return g.p.x; }, get y() { return g.p.y + 0.9; }, get z() { return g.p.z; }, r: g.leon ? 2.5 : 2.1, texto: g.leon ? 'Acariciar al león' : 'Acariciar al lobo', mant: 1.3, cola: 0.3, ok: () => this.canta && g.vivo && g.modo === 'manso' && !g.mimado && g.manso > 0.6 && !this.peleando(), faena: { tipo: 'palpa', pie: true, baja: () => (g.leon ? 0.1 : 0.42), punto: () => g.punto(4, 0, g.leon ? 0.90 : 0.87, g.leon ? 0.50 : 0.47), mira: () => g.punto(4, 0, 0.85, 0.6) }, mientras: (k, dt) => { g.meta = null; g.espera = 1; g.cu.oreQ = 0; if (Math.random() < dt * 1.5) g.suena('gruno', 0.3, 1.3); void k; }, haz: () => { g.mimado = true; g.mimo = 6; if (++this.mim === 1) { S.di('mimo', ['Odiseo', 'Ojos de hombre. Este tuvo un nombre.', 2.6]); } J.gloria(10, 'Compasión'); } }));
  }
  // ------------------------------------------------------------ el camino
  avanza() {
    const p = this.ju.p; let m = 1e9, a = 0; for (let i = 1; i < RUTA.length; i++) { const [ax, az_] = RUTA[i - 1], [bx, bz] = RUTA[i], dx = bx - ax, dz = bz - az_, t = limita(((p.x - ax) * dx + (p.z - az_) * dz) / (dx * dx + dz * dz)), d = hyp(p.x - ax - dx * t, p.z - az_ - dz * t); if (d < m - 0.5) { m = d; a = i - 1 + t; } } if (a > this.av && a < this.av + 1.6) this.av = a;
    while (this.tr < TRAMO.length && this.av >= TRAMO[this.tr] - 0.6) this.puebla(this.tr++), this.S.interactua(); const h = HITOS[this.i]; if (h && this.av >= h[0] && !this.peleando()) { this.i++; this.logra(h[1], { p: 0, i: this.i, en: [+p.x.toFixed(1), +p.z.toFixed(1)], g: +this.ju.g.toFixed(2) }); }
  }
  // Las que quedan muy atrás dejan de contar
  olvida() { const { J } = this, p = this.ju.p; for (const g of this.ff) if (g.vivo && g.modo === 'manso' && hyp(g.p.x - p.x, g.p.z - p.z) > 46) { g.quita(); const i = J.guardias.indexOf(g); if (i >= 0) J.guardias.splice(i, 1); g.fuera = true; } if (this.ff.some((g) => g.fuera)) { this.ff = this.ff.filter((g) => !g.fuera); this.S.interactua(); } }
  paso(dt) {
    const { J, S } = this, ju = this.ju; this.abrigo(); this.motas(dt); if (ju.at || ju.modo === 'remate') this.tGolpe = J.t; const pe = this.peleando();
    if (S.paso_ === 0) {
      this.hilo(dt); this.avanza(); if ((this.tO = (this.tO || 0) - dt) < 0) { this.tO = 1; this.olvida(); } const vi = this.ff.filter((g) => g.vivo && !g.enPaz && hyp(g.p.x - ju.p.x, g.p.z - ju.p.z) < 9); if (vi.length > 1 && (this.tRo = (this.tRo || 0) + dt) > 1.2) J.cuenta.rodeo = 1; else if (vi.length < 2) this.tRo = 0; if (this.pe && !pe) { J.son.estado(this.canta ? 'sigilo' : 'tension'); S.texto(); } this.pe = pe;
      if (!this.v1) { const g = this.ff.find((o) => o.modo === 'manso' && hyp(o.p.x - ju.p.x, o.p.z - ju.p.z) < 5); if (g) { this.v1 = true; S.di('mans', ['Odiseo', 'No atacan. Mueven la cola como perros de casa.', 2.8]); } } else if (!this.v2) { const g = this.ff.find((o) => o.leon && hyp(o.p.x - ju.p.x, o.p.z - ju.p.z) < 14); if (g) { this.v2 = true; S.di('leo', ['Odiseo', 'Leones. Leones, en una isla.', 2.4]); } }
      if (hyp(ju.p.x - ARROYOS.x, ju.p.z - ARROYOS.z) < 5.4) { this.canta = true; S.cancion(true); for (const g of this.ff) if (g.vivo) { g.rabia = 0; g.pon('manso'); g.cu.accion = null; g.can = true; g.vendido = 0; } J.cuenta.manso = J.cuenta.rodeo ? 0 : 1; J.gloria(70, 'El bosque, cruzado'); S.di('agua', ['Odiseo', 'Agua. Y aquí la voz se oye como dentro del pecho.', 2.8]); J.son.estado('sigilo'); this.pasa(1); }
    } else if (S.paso_ === 1 && this.tP > 3.2 && !this.fin_) { this.fin_ = true; S.acaba(); }
  }
  texto(E) {
    if (this.S.paso_ > 0) return E('', ''); const pe = this.peleando(); if (pe) E('Defiéndete', 'El escudo los tumba. Cuando ella cante, se calmarán'); else if (this.canta) E('Avanza mientras canta', 'Sigue las chispas, hacia la voz'); else E(this.tras ? 'Tras el árbol no te ven' : 'Quieto', this.tras ? 'Espera a que vuelva a cantar' : 'No te muevas, o ponte tras un tronco');
  }
  marcas(l, m) {
    if (this.S.paso_ > 0) return; const q = RUTA[Math.min(RUTA.length - 1, Math.floor(this.av + 0.25) + 1)]; m(...q, 2.2); if (!this.canta && !this.tras && this.cercaR) l.push({ x: this.cercaR.x, y: this.S.suelo(this.cercaR.x, this.cercaR.z) + 2.4, z: this.cercaR.z, color: '#9fd67a', sec: true }); for (const g of this.ff) if (g.vivo && g.estado === 'combate' && !g.enPaz) l.push({ x: g.p.x, y: g.ojos() + 0.7, z: g.p.z, color: '#c4553c', sec: true });
  }
  medidor() {
    if (this.S.paso_ > 0) return null; const ju = this.ju, l = [{ tipo: 'hilo', canta: this.canta, v: this.canta ? limita(this.tC / (this.avisa ?? 2.4), 0.06, 1) : 0, voz: 0.6, dia: this.canta || this.J.ent.modo === 'tactil' && innerWidth < 700 && !this.tras ? '' : this.tras ? 'Tras el árbol no te ven' : 'Ha callado: quieto' }]; if (!this.canta) { let m = null; for (const g of this.ff) if (g.vivo && g.modo === 'escucha' && hyp(g.p.x - ju.p.x, g.p.z - ju.p.z) < 17 && (!m || g.nota > m.nota)) m = g; if (m) l.push({ tipo: 'ojo', x: m.p.x, y: m.ojos() + 0.75, z: m.p.z, v: m.nota, alerta: m.nota > 0.45, abre: 0.5 + 0.5 * m.nota }); } return l;
  }
}
