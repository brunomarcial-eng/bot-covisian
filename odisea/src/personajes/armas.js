// Armas de bronce. Todas se modelan con la empuñadura en el origen y apuntando a +z.
// Eje x: hacia los nudillos (el filo). Se cuelgan del hueso de la mano.
import * as THREE from '../../vendor/three.min.js';
import { AGARRE, REPOSO } from './esqueleto.js';
import { mezcla, suave, TAU } from '../nucleo/mates.js';

const CUERO = 4, BRONCE = 5, HUESO = 7, ORO = 9, PELO = 1, TELA2 = 3;
class Taller {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; }
  v(x, y, z, a, b, c, mat, s = 1, ao = 1) { const e = this.cara || 0; this.p.push(x, y, z); this.n.push(a, b, c); this.c.push(Math.min(255, s * 128), Math.min(255, s * 128), Math.min(255, s * 128), ao * 255); this.m.push(mat, e, 0, 0); return this.p.length / 3 - 1; }
  // hoja de sección romboidal: perfil [[z, semiancho, semigrueso], ...]
  hoja(mat, per, op = {}) {
    for (const s of [1, -1]) for (const l of [1, -1]) { const o = this.p.length / 3; per.forEach(([z, w, g], j) => { const a = per[Math.max(0, j - 1)], b = per[Math.min(per.length - 1, j + 1)], pz = -(b[1] - a[1]) / (b[0] - a[0] || 1) * g / Math.max(w, 0.004); let nx = l * g, ny = s * w, nz = pz * 0.4 * w; const q = Math.hypot(nx, ny, nz) || 1; nx /= q; ny /= q; nz /= q; this.v(0, s * g, z, nx * 0.35, ny, nz, mat, op.s ?? 1); this.v(l * w, 0, z, nx, ny, nz, mat, (op.s ?? 1) * 1.25); }); for (let j = 0; j < per.length - 1; j++) { const a = o + j * 2; s * l > 0 ? this.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : this.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  }
  torno(mat, per, op = {}) { // gira alrededor de z: [[r, z], ...]
    const N = Math.max(18, Math.round((op.lados || 12) * 1.6)), o = this.p.length / 3, ex = op.ex || 1, ey = op.ey || 1; per.forEach(([r, z], j) => { const a = per[Math.max(0, j - 1)], b = per[Math.min(per.length - 1, j + 1)]; let nr = b[1] - a[1], nz = a[0] - b[0]; const l = Math.hypot(nr, nz) || 1; nr /= l; nz /= l; for (let i = 0; i <= N; i++) { const t = i / N * TAU, c = Math.cos(t), s = Math.sin(t); this.v((op.x || 0) + c * r * ex, (op.y || 0) + s * r * ey, z, c * nr, s * nr, nz, mat, op.s ?? 1, op.ao ?? 1); } });
    for (let j = 0; j < per.length - 1; j++) for (let i = 0; i < N; i++) { const a = o + j * (N + 1) + i, b = a + N + 1; this.i.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  tubo(mat, pts, r, op = {}) { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, op.tramos || 24, 1, op.lados || 14), P = g.attributes.position, N = g.attributes.normal, o = this.p.length / 3, T = op.tramos || 24, L = op.lados || 14, q = new THREE.Vector3(); for (let j = 0; j <= T; j++) { c.getPointAt(j / T, q); const rr = typeof r === 'function' ? r(j / T) : r; for (let i = 0; i <= L; i++) { const k = j * (L + 1) + i; this.v(q.x + N.getX(k) * rr, q.y + N.getY(k) * rr * (op.ey || 1), q.z + N.getZ(k) * rr, N.getX(k), N.getY(k), N.getZ(k), mat, op.s ?? 1); } } for (let i = 0; i < g.index.count; i++) this.i.push(g.index.getX(i) + o); void P; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('aColor', new THREE.BufferAttribute(new Uint8Array(this.c), 4, true)); const m = new THREE.BufferAttribute(new Uint8Array(this.m), 4); m.gpuType = THREE.FloatType; g.setAttribute('aMat', m); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}

const HACE = {
  espada() { // hoja de lengüeta, de vientre ancho
    const t = new Taller(), p = [], L = 0.60; for (let i = 0; i <= 18; i++) { const u = i / 18, w = u < 0.94 ? 0.0205 + 0.0075 * Math.sin(Math.max(0, u - 0.25) * 4.1) * (u > 0.25 ? 1 : 0) - 0.004 * Math.sin(u * 6) : 0; p.push([0.075 + L * u, u > 0.8 ? mezcla(p[p.length - 1]?.[1] ?? w, 0, suave(0.8, 1.02, u) * 0.75) : w, mezcla(0.0052, 0.0024, u)]); } p[18][1] = 0.0006; p[18][2] = 0.0005; t.hoja(ORO, p);
    t.hoja(ORO, p.map(([z, w, g]) => [z, w * 0.22, g * 1.55]).slice(0, 16), { s: 0.8 });
    t.torno(ORO, [[0, 0.052], [0.018, 0.053], [0.020, 0.062], [0.017, 0.074], [0, 0.078]], { ex: 2.1, ey: 0.75 }); t.torno(CUERO, [[0.0118, -0.058], [0.0138, -0.03], [0.0128, 0.0], [0.0140, 0.03], [0.0120, 0.055]], { ex: 1.15, s: 0.9 }); for (let i = 0; i < 7; i++) t.torno(ORO, [[0.0128, -0.048 + i * 0.0155], [0.0150, -0.0465 + i * 0.0155], [0.0128, -0.045 + i * 0.0155]], { ex: 1.12, lados: 10, s: 0.7 });
    t.torno(HUESO, [[0, -0.094], [0.010, -0.092], [0.0165, -0.084], [0.018, -0.075], [0.0145, -0.065], [0.011, -0.057]], { ex: 1.2 }); return t.geo();
  },
  punal() { const t = new Taller(), p = []; for (let i = 0; i <= 10; i++) { const u = i / 10; p.push([0.062 + 0.225 * u, 0.0215 * Math.pow(1 - u, 0.62) + 0.0006, mezcla(0.0044, 0.0006, u)]); } t.hoja(BRONCE, p, { s: 0.75 }); t.hoja(ORO, p.map(([z, w, g]) => [z, w * 0.26, g * 1.35]).slice(0, 9)); t.torno(ORO, [[0, 0.046], [0.015, 0.047], [0.017, 0.056], [0.012, 0.064], [0, 0.065]], { ex: 1.7, ey: 0.8 }); t.torno(HUESO, [[0.0115, -0.052], [0.0135, -0.02], [0.0120, 0.01], [0.0132, 0.03], [0.0115, 0.048]], { ex: 1.12, s: 0.85 }); t.torno(ORO, [[0, -0.076], [0.014, -0.074], [0.019, -0.064], [0.014, -0.053], [0, -0.05]], { ex: 1.2 }); return t.geo(); },
  lanza() { const t = new Taller(); t.torno(CUERO, [[0.0, -1.0], [0.013, -1.0], [0.0145, -0.4], [0.0145, 0.5], [0.0125, 1.12]], { lados: 8, s: 1.5 }); t.torno(BRONCE, [[0.0165, 1.02], [0.018, 1.06], [0.014, 1.20]], { lados: 10 }); const p = []; for (let i = 0; i <= 10; i++) { const u = i / 10; p.push([1.16 + 0.30 * u, 0.034 * Math.pow(Math.sin(Math.min(1, u * 0.93 + 0.07) * Math.PI), 0.7) * (1 - u * 0.35), mezcla(0.0085, 0.0012, u)]); } t.hoja(ORO, p); t.torno(BRONCE, [[0.0145, -0.98], [0.016, -1.02], [0, -1.14]], { lados: 8 }); t.torno(CUERO, [[0.0145, -0.09], [0.018, -0.08], [0.018, 0.08], [0.0145, 0.09]], { lados: 8, s: 0.6 }); return t.geo(); },
  arco() { // arco compuesto con palas de cuerno; la cuerda va aparte
    const t = new Taller(); for (const s of [1, -1]) t.tubo(CUERO, [[0.0, 0, 0], [0.012, 0, s * 0.07], [0.045, 0, s * 0.20], [0.035, 0, s * 0.36], [-0.045, 0, s * 0.50], [-0.085, 0, s * 0.575], [-0.070, 0, s * 0.625]], (u) => mezcla(0.0165, 0.0065, u), { ey: 0.8, tramos: 30, s: 1.25 }); for (const s of [1, -1]) { t.tubo(HUESO, [[-0.062, 0, s * 0.535], [-0.085, 0, s * 0.580], [-0.068, 0, s * 0.632]], (u) => mezcla(0.0088, 0.0055, u), { tramos: 10 }); t.torno(ORO, [[0.0165, s * 0.066], [0.0195, s * 0.072], [0.0165, s * 0.078]], { lados: 10, x: 0.011 }); } t.torno(TELA2, [[0.0165, -0.06], [0.0195, -0.045], [0.0195, 0.045], [0.0165, 0.06]], { lados: 10, x: 0.004, s: 0.8 }); return t.geo();
  },
  flecha() { const t = new Taller(); t.torno(CUERO, [[0, -0.36], [0.0042, -0.36], [0.0042, 0.34]], { lados: 6, s: 2 }); t.hoja(ORO, [[0.32, 0.0045, 0.0045], [0.345, 0.0115, 0.004], [0.40, 0.0006, 0.0006]]); for (let k = 0; k < 3; k++) { const a = k * TAU / 3, c = Math.cos(a), s = Math.sin(a), o = t.p.length / 3; for (const [r, z] of [[0.004, -0.345], [0.019, -0.35], [0.017, -0.27], [0.004, -0.235]]) t.v(c * r, s * r, z, -s, c, 0, HUESO, 0.75); t.i.push(o, o + 1, o + 2, o, o + 2, o + 3, o, o + 2, o + 1, o, o + 3, o + 2); } return t.geo(); },
  escudo() { // redondo: cuero pintado sobre tablas, con borde y umbo de bronce; mira hacia +y
    const t = new Taller(), R = 0.40, g = (r) => 0.075 * (1 - (r / R) ** 2); const c = []; for (let i = 0; i <= 12; i++) c.push([R * i / 12, g(R * i / 12)]); t.cara = 255; t.torno(TELA2, c.slice().reverse(), { lados: 34 }); t.torno(CUERO, c.map(([r, z]) => [r, z - 0.012]), { lados: 34 }); t.cara = 0;
    // por dentro: asa de cuero para el puño, sus herrajes y los remaches
    t.tubo(CUERO, [[0, -0.125, 0.052], [0, -0.098, 0.002], [0, -0.066, -0.040], [0, 0, -0.047], [0, 0.066, -0.040], [0, 0.098, 0.002], [0, 0.125, 0.052]], (u) => 0.0125 + 0.0035 * Math.sin(u * Math.PI), { tramos: 26, lados: 10, s: 1.5 }); for (const s of [1, -1]) { t.torno(BRONCE, [[0.030, 0.060], [0.028, 0.046], [0.012, 0.042], [0, 0.041]].reverse(), { lados: 12, y: s * 0.128 }); }
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU; t.torno(BRONCE, [[0.011, g(R * 0.86) - 0.012], [0.009, g(R * 0.86) - 0.020], [0, g(R * 0.86) - 0.022]].reverse(), { lados: 7, x: Math.cos(a) * R * 0.86, y: Math.sin(a) * R * 0.86 }); } t.torno(BRONCE, [[R * 0.93, g(R * 0.93) + 0.002], [R * 0.95, g(R * 0.95) + 0.011], [R * 1.02, 0.004], [R * 1.02, -0.010], [R * 0.96, -0.012]].reverse(), { lados: 30 }); t.torno(BRONCE, [[0, 0.135], [0.022, 0.13], [0.05, 0.112], [0.085, 0.092], [0.105, 0.074]].reverse(), { lados: 20 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; t.torno(ORO, [[0, g(R * 0.68) + 0.016], [0.013, g(R * 0.68) + 0.009], [0.017, g(R * 0.68) - 0.004]].reverse(), { lados: 8, x: Math.cos(a) * R * 0.68, y: Math.sin(a) * R * 0.68 }); }
    const G = t.geo(); G.rotateX(-Math.PI / 2); return G;
  },
  tea() { const t = new Taller(); t.torno(CUERO, [[0, -0.26], [0.015, -0.26], [0.019, 0.28]], { lados: 8, s: 1.3 }); t.torno(PELO, [[0.02, 0.24], [0.040, 0.29], [0.044, 0.38], [0.024, 0.44], [0, 0.45]], { lados: 10 }); return t.geo(); },
  odre() { const t = new Taller(); t.torno(CUERO, [[0, -0.122], [0.022, -0.120], [0.042, -0.112], [0.058, -0.094], [0.068, -0.068], [0.071, -0.040], [0.068, -0.010], [0.060, 0.022], [0.046, 0.052], [0.030, 0.076], [0.018, 0.094], [0.014, 0.108], [0.016, 0.126], [0.0, 0.130]], { ey: 0.7, lados: 16, s: 1.1 }); t.torno(HUESO, [[0.012, 0.125], [0.014, 0.15], [0.0, 0.152]], { lados: 8 }); return t.geo(); },
};
const geos = {};
export const geoArma = (n) => geos[n] || (geos[n] = HACE[n]());
// Bases de cada mano: x = dirección del antebrazo, z = eje de lo que se empuña
const d = AGARRE.map((_, i) => { const s = i ? -1 : 1, x = new THREE.Vector3(0.6397 * s, -0.7687, 0).normalize(), z = new THREE.Vector3(0, 0, 1), y = new THREE.Vector3().crossVectors(z, x); return new THREE.Matrix4().makeBasis(x, y, z).setPosition(AGARRE[i].clone().sub(REPOSO[i ? 10 : 7])); });
export function cuelga(per, nombre, mano, giro = null) { // mano: 0 izquierda, 1 derecha
  const m = new THREE.Mesh(geoArma(nombre), per.mat); m.matrixAutoUpdate = false; m.castShadow = true; m.receiveShadow = true; m.userData.hueso = mano ? 10 : 7; m.userData.base = giro ? d[mano].clone().multiply(giro) : d[mano]; m.userData.mano = mano; m.userData.nombre = nombre; per.raiz.add(m); (per.armas ||= []).push(m); return m;
}
export const GIRO_ESCUDO = new THREE.Matrix4().makeTranslation(0, 0.045, 0);
export function sigueManos(per) { if (per.armas) for (const m of per.armas) { if (!m.visible || m.userData.suelta) continue; m.matrix.multiplyMatrices(per.esq.huesos[m.userData.hueso].matrix, m.userData.base); m.matrixWorldNeedsUpdate = true; } }
