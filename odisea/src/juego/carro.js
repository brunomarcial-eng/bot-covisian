// Carro de guerra ligero: caja de mimbre y cuero, dos ruedas de cuatro radios, lanza y yugo para dos caballos.
import * as THREE from '../../vendor/three.min.js';
import { Taller } from '../personajes/armas.js';
import { materialPersonaje } from '../personajes/modelo.js';
import { Corcel } from '../personajes/corcel.js';
import { limita, mezcla, suave, difAng, TAU } from '../nucleo/mates.js';
const MAD = 1, TELA2 = 3, CUE = 4, BRO = 5, HUE = 7, R = 0.50, ANCHO = 0.76; void HUE;
let geoCaja = null, geoRueda = null, geoJefe = null, geoCresta = null;
// Lo que lleva de más la cuadriga de Eufemo: frente de bronce con un sol, cuchillas en los cubos y dos enseñas de crin
function haceJefe() {
  const t = new Taller(), ZF = 0.505;
  t.lamina(BRO, (u, v) => { const a = mezcla(-1.18, 1.18, u), r = 0.555 + 0.035 * Math.sin(v * Math.PI); return [Math.sin(a) * r * 1.02, 0.12 + v * (0.86 - 0.16 * Math.abs(a / 1.18) ** 2), Math.cos(a) * (r - 0.03) - 0.02]; }, 44, 20, 0.016, { s: 0.95, ao: (u, v, s) => (s < 0 ? 0.5 : 0.8) + 0.2 * v });
  t.tubo(BRO, Array.from({ length: 23 }, (_, i) => { const a = mezcla(-1.18, 1.18, i / 22), r = 0.565; return [Math.sin(a) * r * 1.02, 0.985 - 0.16 * Math.abs(a / 1.18) ** 2, Math.cos(a) * (r - 0.03) - 0.02]; }), 0.026, { tramos: 60, lados: 10, s: 1.35 });
  t.torno(BRO, [[0, 0.085], [0.035, 0.080], [0.062, 0.060], [0.078, 0.030], [0.085, 0.024], [0.150, 0.018], [0.158, 0.026], [0.170, 0.024], [0.176, 0]].map(([a, b]) => [a, b + ZF]), { lados: 26, y: 0.56, s: 1.4 }); // el sol
  for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, c = Math.cos(a), q = Math.sin(a), l = k % 2 ? 0.27 : 0.33; t.tubo(BRO, [[c * 0.17, 0.56 + q * 0.17, ZF + 0.012], [c * (0.17 + l) / 2, 0.56 + q * (0.17 + l) / 2, ZF + 0.018 - 0.05 * (c * 0.25) ** 2], [c * l, 0.56 + q * l, ZF + 0.006 - 0.36 * (c * l) ** 2]], (u) => mezcla(0.018, 0.002, u), { tramos: 8, lados: 7, s: 1.45 }); }
  for (const s of [1, -1]) { t.tubo(BRO, [[s * (ANCHO + 0.10), 0, 0], [s * (ANCHO + 0.28), 0, 0], [s * (ANCHO + 0.52), 0, 0]], (u) => 0.050 * (1 - u) ** 0.8 + 0.003, { tramos: 14, lados: 12, s: 1.2 }); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; t.tubo(BRO, [[s * (ANCHO + 0.12), Math.sin(a) * 0.05, Math.cos(a) * 0.05], [s * (ANCHO + 0.16), Math.sin(a) * 0.12, Math.cos(a) * 0.12], [s * (ANCHO + 0.27), Math.sin(a) * 0.17, Math.cos(a) * 0.17]], (u) => mezcla(0.016, 0.002, u), { tramos: 10, lados: 7, s: 1.2 }); }
    // enseñas a los lados de la caja: asta, remate y cola de crin
    const X = s * 0.50, Z = -0.40; t.tubo(MAD, [[X, 0.10, Z], [X * 1.04, 1.2, Z - 0.06], [X * 1.10, 2.35, Z - 0.16]], 0.017, { tramos: 20, lados: 9, s: 1.1 }); t.tubo(BRO, [[X * 1.10, 2.33, Z - 0.16], [X * 1.108, 2.42, Z - 0.17], [X * 1.12, 2.62, Z - 0.19]], (u) => 0.030 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.12)) + 0.001, { tramos: 10, lados: 9, s: 1.3 });
    for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 0.012 + 0.030 * (i % 5) / 4, l = 0.46 + 0.20 * ((i * 7) % 10) / 10, d = 0.05 + 0.16 * ((i * 3) % 7) / 7; t.tubo(TELA2, [[X * 1.10 + Math.cos(a) * r, 2.34, Z - 0.16 + Math.sin(a) * r], [X * 1.10 + Math.cos(a) * (r + 0.03), 2.34 - l * 0.45, Z - 0.20 - d * 0.5], [X * 1.10 + Math.cos(a) * (r + 0.05), 2.34 - l, Z - 0.22 - d * 1.5]], (u) => 0.0095 * (1 - u * 0.8), { tramos: 7, lados: 5, s: 0.55 + 0.6 * ((i * 5) % 9) / 9 }); } }
  return t.geo();
}
// Cresta de crin para la testera: en las medidas del caballo en reposo
function haceCresta() {
  const t = new Taller(); t.tubo(BRO, [[0, 1.80, 0.975], [0, 1.865, 0.955], [0, 1.915, 0.905], [0, 1.925, 0.84]], 0.020, { tramos: 14, lados: 9, s: 1.3 });
  for (let i = 0; i < 46; i++) { const u = i / 45, a = mezcla(0.42, 2.45, u), y = 1.86 + 0.06 * Math.sin(u * Math.PI), z = mezcla(0.965, 0.83, u), l = 0.25 + 0.05 * Math.sin(u * Math.PI), x = ((i * 5) % 7 - 3) * 0.005; t.tubo(TELA2, [[x, y, z], [x * 1.5, y + Math.sin(a) * l * 0.55, z + Math.cos(a) * l * 0.55], [x * 3, y + Math.sin(a) * l * 0.92, z + Math.cos(a) * l - 0.06]], (q) => 0.0105 * (1 - q * 0.55), { tramos: 7, lados: 5, s: 0.6 + 0.55 * ((i * 7) % 10) / 10 }); }
  return t.geo();
}
function haceCaja() { // origen en el eje; el morro mira a +z
  const t = new Taller(), pl = (u) => { const a = mezcla(-1, 1, u), k = Math.abs(a); return [0.50 * Math.sign(a) * Math.min(1, k * 2.1) * (1 - 0.10 * suave(0.5, 0, k)), k < 0.476 ? mezcla(0.46, 0.34, (k / 0.476) ** 3) : mezcla(0.34, -0.50, (k - 0.476) / 0.524)]; }; // planta en forma de D, abierta por detrás
  t.lamina(CUE, (u, v) => { const [x, z] = pl(u); return [x * v, 0.13 + 0.012 * Math.sin(u * 60) * Math.sin(v * 24) * v, mezcla(-0.10, z, v)]; }, 60, 14, 0.03, { s: 0.9 });
  t.tubo(MAD, Array.from({ length: 21 }, (_, i) => { const [x, z] = pl(i / 20); return [x, 0.12, z]; }).concat([[0, 0.12, -0.52], [-0.5, 0.12, -0.50]]), 0.030, { tramos: 90, lados: 10, s: 1.1 });
  const alto = (u) => mezcla(0.46, 0.80, suave(0.0, 0.34, u) * suave(1.0, 0.66, u)), baranda = Array.from({ length: 33 }, (_, i) => { const u = i / 32, [x, z] = pl(u); return [x * 1.05, 0.13 + alto(u), z * 1.05 + (z > 0 ? 0.03 : 0)]; }); t.tubo(MAD, baranda, 0.022, { tramos: 90, lados: 10, s: 1.25 });
  t.lamina(TELA2, (u, v) => { const [x, z] = pl(mezcla(0.03, 0.97, u)), h = alto(mezcla(0.03, 0.97, u)); return [x * (1 + 0.05 * v), 0.15 + (h - 0.03) * v, z * (1 + 0.05 * v) + (z > 0 ? 0.03 * v : 0)]; }, 72, 12, 0.012, { s: 0.95, ao: (u, v, s) => (s < 0 ? 0.55 : 0.75) + 0.25 * v });
  for (let i = 0; i <= 14; i++) { const u = i / 14, [x, z] = pl(u); t.tubo(MAD, [[x, 0.13, z], [x * 1.03, 0.13 + alto(u) * 0.5, z * 1.03], [x * 1.05, 0.13 + alto(u), z * 1.05 + (z > 0 ? 0.03 : 0)]], 0.013, { tramos: 6, lados: 7, s: 1.2 }); }
  for (let k = 0; k < 9; k++) { const u = 0.17 + k * 0.0825, [x, z] = pl(u); t.torno(BRO, [[0, 0.022], [0.016, 0.017], [0.026, 0.004]].reverse(), { lados: 12, x: 0, y: 0 }); const n = t.p.length / 3, m = 13 * 3; void m; const an = Math.atan2(x, z * 1.2), c = Math.cos(an), s = Math.sin(an), N = Math.max(18, Math.round(12 * 1.6)) + 1; for (let i = n - N * 3; i < n; i++) { const p = [t.p[i * 3], t.p[i * 3 + 1], t.p[i * 3 + 2]], q = [t.n[i * 3], t.n[i * 3 + 1], t.n[i * 3 + 2]]; t.p[i * 3] = x * 1.03 + p[0] * c + p[2] * s; t.p[i * 3 + 1] = 0.13 + alto(u) * 0.62 + p[1]; t.p[i * 3 + 2] = z * 1.03 + 0.012 - p[0] * s + p[2] * c; t.n[i * 3] = q[0] * c + q[2] * s; t.n[i * 3 + 2] = -q[0] * s + q[2] * c; } }
  t.tubo(MAD, [[-ANCHO - 0.13, 0, 0], [-0.4, 0, 0], [0.4, 0, 0], [ANCHO + 0.13, 0, 0]], 0.036, { tramos: 16, lados: 12, s: 0.9 }); for (const s of [1, -1]) t.tubo(MAD, [[s * 0.36, 0.0, 0], [s * 0.36, 0.06, 0], [s * 0.36, 0.13, 0]], 0.045, { tramos: 4, lados: 8 });
  t.tubo(MAD, [[0, 0.07, -0.48], [0, 0.07, 0.3], [0, 0.12, 0.75], [0, 0.42, 1.35], [0, 0.66, 1.95], [0, 0.74, 2.62], [0, 0.76, 2.86]], (u) => mezcla(0.042, 0.027, u), { tramos: 60, lados: 12, s: 1.05 }); t.tubo(CUE, [[0, 0.78, 0.52], [0, 0.74, 1.2], [0, 0.72, 1.9]], 0.009, { tramos: 20, lados: 6 });
  t.tubo(MAD, [[-0.80, 0.86, 2.66], [-0.56, 0.93, 2.68], [-0.30, 0.86, 2.68], [0, 0.80, 2.68], [0.30, 0.86, 2.68], [0.56, 0.93, 2.68], [0.80, 0.86, 2.66]], (u) => 0.030 - 0.010 * Math.abs(u * 2 - 1), { tramos: 60, lados: 12, s: 1.15 }); t.tubo(CUE, [[-0.04, 0.80, 2.60], [0.05, 0.74, 2.64], [-0.05, 0.75, 2.72], [0.04, 0.82, 2.76]], 0.016, { tramos: 24, lados: 8, s: 1.3 }); for (const s of [1, -1]) t.torno(BRO, [[0, -0.02], [0.022, -0.015], [0.026, 0.01], [0.012, 0.03], [0, 0.032]].map(([a, b]) => [a, b + 2.655]), { lados: 12, x: s * 0.80, y: 0.86 });
  { const n = t.p.length / 3; void n; } t.tubo(CUE, [[0.44, 0.80, 0.30], [0.53, 0.50, 0.22], [0.52, 0.30, 0.10]], 0.055, { tramos: 14, lados: 12, s: 1.3 }); for (let i = 0; i < 4; i++) t.tubo(MAD, [[0.42 + i * 0.012, 0.72, 0.30 - i * 0.02], [0.47 + i * 0.01, 1.28, 0.42 - i * 0.03]], 0.0075, { tramos: 3, lados: 6, s: 1.6 }); // aljaba con venablos
  return t.geo();
}
function haceRueda() { // gira sobre x
  const t = new Taller(), T = 96; const aro = (mat, r, g, w, s) => { const P = Array.from({ length: 49 }, (_, i) => { const a = i / 48 * TAU; return [0, Math.sin(a) * r, Math.cos(a) * r]; }), c = t.p.length / 3; t.tubo(mat, P, g, { tramos: T, lados: 10, s }); for (let i = c; i < t.p.length / 3; i++) t.p[i * 3] *= w; }; aro(MAD, R - 0.042, 0.034, 0.95, 1.15); aro(BRO, R - 0.012, 0.014, 2.3, 0.55);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; t.tubo(MAD, [[0, Math.sin(a) * 0.05, Math.cos(a) * 0.05], [0, Math.sin(a) * 0.25, Math.cos(a) * 0.25], [0, Math.sin(a) * (R - 0.05), Math.cos(a) * (R - 0.05)]], (u) => 0.024 + 0.010 * (u * 2 - 1) ** 2, { tramos: 12, lados: 10, s: 1.1 }); t.tubo(CUE, [[0, Math.sin(a) * (R - 0.10), Math.cos(a) * (R - 0.10)], [0, Math.sin(a) * (R - 0.075), Math.cos(a) * (R - 0.075)]], 0.032, { tramos: 3, lados: 10 }); }
  const c = t.p.length / 3; t.torno(MAD, [[0.030, -0.12], [0.050, -0.115], [0.056, -0.04], [0.068, 0], [0.056, 0.04], [0.050, 0.115], [0.030, 0.12]], { lados: 14, s: 0.95 }); t.torno(BRO, [[0.052, 0.085], [0.058, 0.09], [0.058, 0.108], [0.050, 0.115]], { lados: 14 }); for (let i = c; i < t.p.length / 3; i++) { const [x, z, nx, nz] = [t.p[i * 3], t.p[i * 3 + 2], t.n[i * 3], t.n[i * 3 + 2]]; t.p[i * 3] = z; t.p[i * 3 + 2] = -x; t.n[i * 3] = nz; t.n[i * 3 + 2] = -nx; } return t.geo();
}
export const EJE = R, TIRO = 2.34; // del eje al centro de los caballos
const CUERPO = [[0.55, 1.20], [-0.55, 1.20], [0.55, 0.25], [-0.55, 0.25], [0.55, -0.70], [-0.55, -0.70]], RUEDAS = [[ANCHO, 0, 0.36], [-ANCHO, 0, 0.36], [0, 0.35, 0.55]], _q = { x: 0, y: 0, z: 0 }; // a los lados y hacia delante
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Matrix4(), _x = new THREE.Vector3(1, 0, 0);
export class Carro {
  constructor(escena, col, { capas = ['castano', 'bayo'], tela = '#7a5a2c', jefe = false } = {}) {
    const K = this.k = jefe ? 1.15 : 1; this.L = TIRO * K; this.jefe = jefe; /* la de Eufemo: mayor, blindada y con cuatro caballos */
    this.col = col; geoCaja ||= haceCaja(); geoRueda ||= haceRueda(); this.mat = materialPersonaje({ paleta: { 1: '#4e3420', 3: tela, 4: '#4a3020', 5: jefe ? '#b07f35' : '#8f6d3a' }, detalle: 1 }); this.mat.side = THREE.DoubleSide; this.g3 = new THREE.Group(); this.caja = new THREE.Group(); this.g3.add(this.caja); const pon = (g, p) => { const m = new THREE.Mesh(g, this.mat); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
    pon(geoCaja, this.caja); if (jefe) { pon(geoJefe ||= haceJefe(), this.caja); this.g3.scale.setScalar(K); } this.ruedas = [1, -1].map((s) => { const m = pon(geoRueda, this.caja); m.position.x = s * ANCHO; return m; }); this.corceles = (jefe ? [1, -1, 1, -1] : [1, -1]).map((s, i) => { const c = new Corcel(capas[i % capas.length], jefe); c.raiz.userData.s = s; c.raiz.userData.e = s * (i > 1 ? 1.47 : 0.55) * K; c.f = i * 0.07; if (jefe) { c.raiz.scale.setScalar(K); c.ata(4, geoCresta ||= haceCresta(), this.mat); } escena.add(c.raiz); return c; }); escena.add(this.g3); this.escena = escena;
    const NR = jefe ? 12 : 4, gr = new THREE.BufferGeometry(); gr.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NR * 9 * 2 * 3), 3)); const ix = []; for (let r = 0; r < NR; r++) for (let i = 0; i < 8; i++) { const o = r * 18 + i * 2; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } gr.setIndex(ix); this.riendas = new THREE.Mesh(gr, new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: 0.7, side: THREE.DoubleSide })); this.riendas.frustumCulled = false; gr.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NR * 18 * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); escena.add(this.riendas);
    this.ancla = { raiz: this.g3, M: [null, new THREE.Matrix4()], quitado: false, tumbado: 0 }; /* donde se queda clavado lo que da en la caja */ this.p = { x: 0, y: 0, z: 0 }; this.g = 0; this.v = 0; this.w = 0; this.gc = 0; this.incl = 0; this.vuelca = 0; this.manos = null; this.bache = 0; this.t = 0;
  }
  pon(x, z, g) { this.p.x = x; this.p.z = z; this.g = this.gc = g; this.v = this.w = 0; this.vuelca = 0; this.coloca(0); return this; }
  // p es el centro del tiro de caballos; la caja va detrás, enganchada, y se arrastra en las curvas
  paso(dt, vObj, gObj, { giro = 1.5, acel = 5, freno = acel * 1.6 } = {}) {
    this.t += dt; const dg = difAng(this.g, gObj), w = limita(dg * 3, -giro, giro) * Math.max(vObj > 0.1 ? 0.35 : 0, suave(0.2, 2.5, Math.abs(this.v))); this.w += (w - this.w) * Math.min(1, dt * 5); this.v += limita(vObj - this.v, -freno * dt, acel * dt); this.g += this.w * dt; const s = Math.sin(this.g), c = Math.cos(this.g); this.p.x += s * this.v * dt; this.p.z += c * this.v * dt;
    const TIRO = this.L, ex = this.p.x - Math.sin(this.gc) * TIRO, ez = this.p.z - Math.cos(this.gc) * TIRO; this.gc = Math.atan2(this.p.x - ex, this.p.z - ez); const d = difAng(this.gc, this.g); this.gc += d * Math.min(1, Math.abs(this.v) / TIRO * dt * 1.15 + (Math.abs(d) > 0.75 ? dt * 6 : 0)); this.solido(dt); this.coloca(dt);
  }
  // Los caballos y la caja tienen cuerpo: no entran en tapias, rocas ni troncos. Al rozarlos se apartan y pierden carrera
  solido(dt) {
    const TIRO = this.L, { col, p } = this, v = this.v, x0 = p.x, z0 = p.z; let toca = 0; const mete = (x, z, r) => { _q.x = x; _q.z = z; _q.y = col.altura(x, z); col.empuja(_q, r, 1.6, 0.38); _q.x -= x; _q.z -= z; const d = Math.hypot(_q.x, _q.z); if (d > 1e-4) toca = Math.max(toca, d); return d > 1e-4; };
    for (let it = 0; it < 3; it++) {
      let hay = false;
      if (!this.roto) for (const [a, b, r] of RUEDAS) { const s = Math.sin(this.gc), c = Math.cos(this.gc); if (!mete(p.x - s * (TIRO - b) + c * a, p.z - c * (TIRO - b) - s * a, r)) continue; hay = true; const l = _q.x * c - _q.z * s, f = _q.x * s + _q.z * c; this.gc -= limita(l / TIRO, -0.12, 0.12); p.x += s * f + c * l * 0.25; p.z += c * f - s * l * 0.25; }
      for (const [a, b] of CUERPO) { if (this.corceles[a > 0 ? 0 : 1].fijo) continue; const s = Math.sin(this.g), c = Math.cos(this.g); if (!mete(p.x + c * a + s * b, p.z - s * a + c * b, 0.40)) continue; hay = true; p.x += _q.x; p.z += _q.z; if (v > 0.3) this.g += limita((_q.x * c - _q.z * s) * b * 0.5, -0.06, 0.06); }
      if (!hay) break;
    }
    // solo frena lo que se opone a la marcha: rozar de lado no clava el carro
    if (toca) { const f = ((p.x - x0) * Math.sin(this.g) + (p.z - z0) * Math.cos(this.g)) * Math.sign(v); if (f < 0) this.v -= Math.sign(v) * Math.min(Math.abs(v), -f / Math.max(dt, 1e-3) * 0.7); }
  }
  get eje() { return { x: this.p.x - Math.sin(this.gc) * this.L, z: this.p.z - Math.cos(this.gc) * this.L }; }
  // Se pisa el terreno y, como mucho, un peldaño: jamás lo alto de una tapia
  suelo(x, z) { return this.col.suelo(x, z, this.col.altura(x, z), 0.05, 0.35); }
  coloca(dt) {
    const s = Math.sin(this.g), c = Math.cos(this.g), y0 = this.suelo(this.p.x, this.p.z); this.p.y = dt ? mezcla(this.p.y, y0, Math.min(1, dt * 12)) : y0;
    for (const k of this.corceles) { if (k.fijo) { if (k.vd > 0.05) { k.vd *= Math.exp(-3.2 * dt); const q = k.raiz.position; q.x += Math.sin(k.gd) * k.vd * dt; q.z += Math.cos(k.gd) * k.vd * dt; q.y = this.suelo(q.x, q.z); } k.paso(dt, 0, 0); continue; } const e = k.raiz.userData.e, x = this.p.x + c * e, z = this.p.z - s * e, a = this.suelo(x + s * 0.6, z + c * 0.6), b = this.suelo(x - s * 0.6, z - c * 0.6); k.raiz.position.set(x, dt ? mezcla(k.raiz.position.y, (a + b) / 2, Math.min(1, dt * 14)) : (a + b) / 2, z); k.raiz.rotation.set(-Math.atan2(a - b, 1.2), this.g, 0, 'YXZ'); k.paso(dt, this.v / this.k, this.w); } if (this.roto) return; const TIRO = this.L;
    const ex = this.p.x - Math.sin(this.gc) * TIRO, ez = this.p.z - Math.cos(this.gc) * TIRO, sc = Math.sin(this.gc), cc = Math.cos(this.gc), h = [1, -1].map((q) => this.suelo(ex + cc * ANCHO * q, ez - sc * ANCHO * q)), ey = (h[0] + h[1]) / 2 + EJE * this.k, sal = Math.min(1, Math.abs(this.v) / 9); this.bache = sal * (0.018 * Math.sin(this.t * 31) + 0.014 * Math.sin(this.t * 47.3 + 1));
    const alza = Math.max(...this.corceles.map((k) => k.alza)), pit = -Math.atan2(this.p.y - (ey - EJE * this.k), TIRO) * 1 - alza * 0.10 + this.bache * 0.4; this.incl = mezcla(this.incl, limita(-this.w * this.v * 0.012, -0.12, 0.12), Math.min(1, dt * 6)); const vu = this.vuelca; this.g3.position.set(ex, ey + Math.abs(this.bache) + Math.sin(Math.min(1, Math.abs(vu)) * Math.PI) * 0.35, ez); this.g3.rotation.set(pit * (1 - Math.min(1, Math.abs(vu))), this.gc, Math.atan2(h[0] - h[1], ANCHO * 2) + this.incl + this.bache * 0.5 + vu * 1.45, 'YXZ');
    for (const m of this.ruedas) m.rotation.x += this.v * dt / (R * this.k); this.g3.updateMatrixWorld(); this.tensa();
  }
  // punto de la caja (coordenadas del carro) → mundo
  punto(x, y, z, sal) { return sal.set(x, y, z).applyMatrix4(this.g3.matrixWorld); }
  tensa() { // riendas: del bocado de cada caballo a las manos del auriga, o sueltas al borde de la caja
    const P = this.riendas.geometry.attributes.position; let o = 0; this.corceles.forEach((k, i) => { if (k.suelto) { if (this.manos) _b.copy(this.manos[i % 2]); else this.punto(0, 0.96, 0.46, _b); for (let q = 0; q < (i > 1 ? 72 : 36); q++) P.setXYZ(o++, _b.x, _b.y, _b.z); return; } k.raiz.updateMatrixWorld(); for (const l of [1, -1]) { k.sobre(4, l * 0.053, 1.522, 1.155, _a).applyMatrix4(k.raiz.matrixWorld); if (this.manos) _b.copy(this.manos[i % 2]); else this.punto((i % 2 ? -1 : 1) * 0.10 + l * 0.03, 0.96, 0.46, _b); const cae = this.manos ? 0.05 : 0.22; for (let q = 0; q <= 8; q++) { const t = q / 8, x = mezcla(_a.x, _b.x, t), y = mezcla(_a.y, _b.y, t) - Math.sin(t * Math.PI) * cae + 0.10 * Math.sin(t * Math.PI) * (this.manos ? 1 : 0), z = mezcla(_a.z, _b.z, t); P.setXYZ(o++, x, y + 0.008, z); P.setXYZ(o++, x, y - 0.008, z); } }
      if (i > 1) for (const l of [1, -1]) { k.sobre(1, l * 0.29, 1.10, 0.10, _a).applyMatrix4(k.raiz.matrixWorld); this.punto(k.raiz.userData.s * 0.52, 0.20, 0.10, _b); for (let q = 0; q <= 8; q++) { const t = q / 8, x = mezcla(_a.x, _b.x, t), y = mezcla(_a.y, _b.y, t) - Math.sin(t * Math.PI) * 0.06, z = mezcla(_a.z, _b.z, t); P.setXYZ(o++, x, y + 0.016, z); P.setXYZ(o++, x, y - 0.016, z); } } /* los de fuera tiran con correas */ }); P.needsUpdate = true;
  }
  detalle(cam) { for (const k of this.corceles) k.detalle(k.raiz.position.distanceTo(cam)); }
  ver(v) { this.g3.visible = this.riendas.visible = v; for (const k of this.corceles) k.raiz.visible = v; }
  // Un caballo muerto se suelta del yugo y se queda donde cae; el otro sigue tirando
  suelta(i) { const k = this.corceles[i]; k.tumbado = k.raiz.userData.s; k.cae = 0; k.suelto = k.fijo = true; k.vd = Math.max(0, this.v) * 0.8; k.gd = this.g + k.tumbado * 0.25; }
  // Se parte la lanza: la caja queda donde cayó y los caballos siguen sueltos
  rompe() { this.roto = true; this.ancla.tumbado = 1; this.riendas.visible = false; for (const k of this.corceles) { k.susto = 1; if (k.tumbado) k.fijo = true; } }
  quita() { this.ancla.quitado = true; this.g3.removeFromParent(); this.riendas.removeFromParent(); this.riendas.geometry.dispose(); this.riendas.material.dispose(); this.mat.dispose(); for (const k of this.corceles) { k.quitado = true; k.raiz.removeFromParent(); k.mat.dispose(); k.matB?.dispose(); k.malla.skeleton.dispose(); } }
}
void _m; void _x;
