// La tierra de los feacios (V, 278-281 y 400-463): primero, montes en sombra que asoman «como un escudo en el mar nublado»;
// después, una costa sin puertos, de rocas tajadas donde rompe la ola, y la boca de un río «limpio de piedras y al abrigo del viento».
// La costa mira a la balsa: el mar queda en z < 0 y la tierra en z > 0. Es la costa la que se acerca, no quien nada.
import * as THREE from '../../vendor/three.min.js';
import { azar, mezcla, suave, limita, TAU } from '../nucleo/mates.js';
import { Constructor } from './constructor.js';
import { roca } from './ciudadela.js';
import { farallon } from './hades.js';
import { Selva } from './selva.js';
import { Arboleda } from './arboles.js';
import { ESCALA } from '../graficos/texturas.js';
import { vn, monte } from './antro.js';

export const RIO = { x: 62, ancho: 5.2 }, PENA = { x: 0, z: -3.2, y: 1.55 }; // la boca del río, y la roca a la que Odiseo se agarra
const pie = (x) => 4.2 + 2.4 * Math.sin(x * 0.13 + 1) + 1.4 * Math.sin(x * 0.33) + 1.2 * vn(x * 0.5, 7), cauce = (z) => RIO.x + 3.4 * Math.sin(Math.max(0, z) * 0.07);
export function alturaF(x, z) {
  const d = Math.abs(x - cauce(z)), valle = suave(24, 9, d), p = pie(x), acan = -5 + suave(p - 2.4, p + 0.6, z) * 5.4 + suave(p - 0.4, p + 2.8, z) * (9.5 + 6 * vn(x * 0.07, 3) + 3 * vn(x * 0.24, z * 0.2)) + suave(p + 3, p + 60, z) * 24 * monte(x * 0.7 + 50, z * 0.7);
  const vega = -4 + 4.5 * suave(-6, 5, z) + suave(3, 26, z) * 1.3 + suave(6, 15, d) * 1.5 + suave(20, 80, z) * 5, h = mezcla(acan, vega, valle); return mezcla(h, -1.1, suave(RIO.ancho + 0.8, RIO.ancho - 1.6, d) * suave(-14, -4, z));
}
export function levantaFeacia({ padre, cal, mats, mudo, cuelga, mallas }) {
  const g = new THREE.Group(), C = new Constructor(mudo), R = azar(1066), SV = new Selva(C, cal, alturaF), A = new Arboleda(C, cal); C.sub = 1.05; g.name = 'costa';
  { const e = cal.rango < 1 ? 1.9 : 1.35, X0 = -64, X1 = 104, fz = [], fx = []; for (let x = X0; x <= X1; x += e) fx.push(x); for (let z = -12; z < 96;) { fz.push(z); z += z < 16 ? e : z < 40 ? e * 2 : 7; } const G = C.cubo('terreno'), W = fx.length;
    for (const z of fz) for (const x of fx) { const y = alturaF(x, z), q = 0.4, nx = alturaF(x - q, z) - alturaF(x + q, z), nz = alturaF(x, z - q) - alturaF(x, z + q), l = Math.hypot(nx, 2 * q, nz), pe = Math.hypot(nx, nz) / (2 * q), v = suave(24, 9, Math.abs(x - cauce(z))), sac = pe > 1 ? 0.9 * (vn(x * 0.5, y * 0.8) - 0.5) : 0; G.p.push(x + sac, y, z + sac * 1.4); G.n.push(nx / l, 2 * q / l, nz / l); G.u.push(x / ESCALA.hojarasca, -z / ESCALA.hojarasca); const w = [limita((0.35 + 0.9 * vn(x * 0.15, z * 0.15)) * suave(1.1, 0.55, pe) * suave(0.7, 1.9, y), 0, 1), v * suave(1.7, 0.8, y) * suave(0.9, 0.4, pe), suave(1.2, 0.2, y)]; G.t.push(...w.map((k) => k * 2)); }
    for (let j = 0; j < fz.length - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; G.i.push(a, c, b, b, c, d); } }
  const AR = [0.66, 0.62, 0.55], MO = [0.44, 0.42, 0.38];
  for (let i = 0; i < 30; i++) { const x = R.entre(-62, 100); if (Math.abs(x - RIO.x) < 15 || Math.abs(x) < 4.6) continue; const p = pie(x); farallon(C, x, p - R.entre(1.5, 5.5), R.entre(1.3, 2.8), R.entre(3.5, 9), { y: -1.4, tinte: AR, col: false, nu: 18, nv: 12 }); }
  for (let i = 0; i < 70; i++) { const x = R.entre(-62, 100); if (Math.abs(x - RIO.x) < 12 || Math.abs(x) < 3.4) continue; roca(C, 'roca', x, R.entre(-1.2, -0.3), pie(x) - R.entre(0.5, 7), R.entre(0.8, 2.2), { ey: R.entre(0.7, 1.1), hunde: 0.3, tinte: MO }); }
  // la roca: ancha, con una cornisa donde meter las dos manos
  roca(C, 'roca', PENA.x, -0.4, PENA.z + 1.5, 2.6, { ex: 1.15, ey: 1.05, ez: 0.85, hunde: 0.25, plano: 0.50, sem: 3.3, tinte: MO }); roca(C, 'roca', PENA.x + 0.2, 0.55, PENA.z + 0.35, 1.05, { ex: 1.6, ey: 0.75, ez: 0.8, hunde: 0.1, plano: 0.40, sem: 8.1, grano: 0.5, tinte: AR }); roca(C, 'roca', PENA.x - 2.4, -0.7, PENA.z + 2.4, 1.6, { tinte: MO }); roca(C, 'roca', PENA.x + 2.9, -0.8, PENA.z + 2.0, 1.7, { tinte: MO });
  // la vega del río: juncos en la orilla, álamos, y las dos matas nacidas de un mismo tronco, de olivo y de acebuche (V, 476)
  for (let i = 0; i < 90 * SV.k; i++) { const z = R.entre(1, 26), s = i % 2 ? 1 : -1, x = cauce(z) + s * R.entre(RIO.ancho + 0.2, RIO.ancho + 2.4); if (z < 8 && s > 0) continue; SV.junco(x, z, R.entre(0.7, 1.1)); }
  const OL = { x: RIO.x + 11.5, z: 15 }; OL.y = alturaF(OL.x, OL.z); A.olivo(OL.x - 0.5, OL.y, OL.z, 1.5, false); A.olivo(OL.x + 0.7, OL.y, OL.z + 0.4, 1.35, false);
  for (let i = 0; i < 46; i++) { const x = R.entre(-60, 100), z = R.entre(12, 70), d = Math.abs(x - cauce(z)); if (d < 10 || Math.hypot(x - OL.x, z - OL.z) < 5 || z < pie(x) + 6 && d > 16) continue; const e = R.entre(1.2, 1.8); R() < 0.4 ? A.olivo(x, alturaF(x, z) - 0.1, z, e, false) : SV.higuera(x, z, e, { alto: 1.3, brazos: 4, nh: 30, s: 1.7 * e, tinte: [0.80, 0.95, 0.60], col: false }); }
  const n = mallas.length; cuelga(C.termina(), g); mallas.length = n; g.traverse((o) => { const a = o.geometry?.attributes.aLuz?.array; if (a) for (let i = 0; i < a.length; i += 4) a[i] = a[i + 1] = a[i + 2] = 0; }); const s = cal.rango > 0; g.add(SV.termina(s), A.termina(s)); padre.add(g); g.visible = false;
  // Esqueria a lo lejos: un monte tendido, abombado en el centro como un escudo
  const lejos = new THREE.Group(); { const alto = (u, v) => { const x = (u - 0.5) * 2, m = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), 2.1)), 0.9); return m * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, v * 0.72 + 0.02))), 0.8) * (0.55 + 0.75 * monte(u * 240 + 70, v * 130 + 15)) - 0.03; }, N = 110, V = 22, P = [], K = [], I = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= N; i++) { const u = i / N, v = j / V, h = alto(u, v) * 62; P.push((u - 0.5) * 420, h - 1.5, v * 140); const b = vn(u * 80, v * 26); K.push(...(h < 3 ? [0.52, 0.48, 0.40] : b > 0.42 ? [0.14, 0.19, 0.11] : [0.36, 0.33, 0.27])); } for (let j = 0; j < V; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); q.setIndex(I); q.computeVertexNormals(); lejos.add(new THREE.Mesh(q, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }))); lejos.name = 'esqueria'; lejos.visible = false; padre.add(lejos); }
  void TAU; return { g, lejos, OL, alturaF, pie, cauce };
}
