// El mundo del canto noveno. Dos sitios en uno: la nave en el mar de las Sirenas, Escila y Caribdis, y Trinacia, la isla donde pacen las vacas del Sol.
// Están tan lejos el uno del otro que nunca se ven a la vez; solo se dibuja aquel en el que está el jugador.
import * as THREE from '../../vendor/three.min.js';
import { azar, mezcla, suave, limita, TAU } from '../nucleo/mates.js';
import { Colisiones } from './colisiones.js';
import { Constructor } from './constructor.js';
import { Horno } from './horno.js';
import { piezas, OSCURA, PEZ } from './piezas.js';
import { roca } from './ciudadela.js';
import { mar } from './playa.js';
import { trocea } from './mundo.js';
import { hierba, Arboleda } from './arboles.js';
import { Selva } from './selva.js';
import { farallon } from './hades.js';
import { nave, jarcia, remos, cascoCol, seco } from './nave.js';
import { ESCALA, pintaTexturas } from '../graficos/texturas.js';
import { uMundo, materialMundo, materialTerreno } from '../graficos/materiales.js';
import { vn } from './antro.js';
import { levantaAltaMar } from './altamar.js';
import { levantaEstrecho } from './estrecho.js';
import { NIVEL, LLANO, CIMA, FUEGO9, GRUTA, PRADO, CERCA, ALTAR, AMARRE9, MUELA, COSTA_GLSL, XM, enMar, altura, alturaT, fuera, aSenda, costa, limite, bases9, cerco } from './trinacia.js';

const mudo = { caja() {} }, MAD = [0.78, 0.70, 0.62], CALIZA = [1.10, 1.02, 0.86], ORO = [1.5, 1.12, 0.48], UNO = [1, 1, 1];
export async function creaSol(M0, renderer, cal, avisa) {
  const pausa = () => new Promise((r) => setTimeout(r)), { tex, cielo, fuego, escena, ceniza } = M0; avisa(0.05, 'Rumbo al prado de las Sirenas'); await pausa();
  const campo = pintaTexturas(renderer, cal.tex, true), isla = pintaTexturas(renderer, cal.tex, 'isla'), mats = { ...M0.mats, roca: materialMundo(campo.roca), cana: materialMundo(campo.cana), hierba: materialMundo(campo.hierba), corteza: materialMundo(isla.corteza), musgo: materialMundo(isla.musgo), terreno: materialTerreno(tex.tierra, campo.hierba, tex.arena, campo.roca) }; if (!cielo.entornos.trinacia) cielo.prepara(['trinacia', 'sirenas', 'estrecho', 'nocturna', 'ocaso', 'galerna', 'aurora']);
  const col = new Colisiones(4), horno = new Horno(col), raiz = new THREE.Group(), T = { antorchas: [], escalas: [], ventanas: [], telas: [], paja: [], refugios: [], zonas: {} }, mallas = []; raiz.name = 'sol'; col.altura = altura; col.limite = limite; cerco.f = null; cerco.pasillo = 0;
  horno.bajo = (x, y, z) => (enMar(x) ? true : y < alturaT(x, z) + 4);
  const cuelga = (geos, padre) => { for (const [k, g] of Object.entries(geos)) { const m = new THREE.Mesh(g, mats[k]); m.castShadow = m.receiveShadow = true; m.name = k; padre.add(m); mallas.push(m); } return padre; };
  const sitio = (sem) => { const g = new THREE.Group(), C = new Constructor(col), R = azar(sem), Z = piezas(C, horno, T, R); C.sub = 1.05; raiz.add(g); return { g, C, R, Z }; };
  const pieza = (padre, x, y, z, f, giro = 0) => { const g = new THREE.Group(), q = new Constructor(mudo); q.sub = 1; f(q); cuelga(q.termina(), g); g.position.set(x, y, z); g.rotation.y = giro; padre.add(g); return g; };
  const fuegos = {}, conFuegos = (n, f) => { const a = T.antorchas.length, r = f(); fuegos[n] = T.antorchas.slice(a); return r; };
  const I = sitio(909), O = sitio(919), { C, R, Z } = I, SV = new Selva(C, cal, altura), A = new Arboleda(C, cal); T.util = Z;
  const alta = conFuegos('mar', () => levantaAltaMar({ ...O, raiz: O.g, mats, mallas, col, tex, palo: true })); alta.itaca.visible = alta.pirata.visible = false; const paso = levantaEstrecho({ alta, pieza, cuelga, cal, mats }); avisa(0.14, 'Varando en la isla del Sol'); await pausa();
  const piedra = (x, z, s, op = {}) => roca(C, 'roca', x, altura(x, z), z, s, { hunde: 0.42, grano: s < 1 ? 0.42 : 0.8, tinte: CALIZA, ...op }), FA = (x, z, r, h, op = {}) => farallon(C, x, z, r, h, { y: altura(x, z), tinte: [0.86, 0.80, 0.68], ...op });

  // ------------------------------------------------------------ terreno
  { const fz = [], fx = []; for (let z = -170; z < 130;) { fz.push(z); z += z < -112 ? 8 : z < -88 ? 2.6 : z < 62 ? 1.2 : 8; } for (let x = -112; x < 114;) { fx.push(x); const d = x < -44 ? -44 - x : x > 40 ? x - 40 : 0; x += d > 30 ? 7 : d > 8 ? 3.4 : d > 0 ? 2.2 : 1.25; }
    const pesos = (x, z, pe) => { const s = aSenda(x, z), pl = suave(-15, -5, costa(x, z) + 3 * Math.sin(x * 0.17) + 2 * Math.sin(x * 0.41 + 1)) * suave(0.9, 0.4, pe), P = suave(6, -4, (Math.hypot((x - PRADO.x) / PRADO.rx, (z - PRADO.z) / PRADO.rz) - 1) * 17), hum = Math.max(suave(-2.5, 0.5, costa(x, z)), 0.30 * vn(x * 0.3, z * 0.3)); return [limita((0.42 + 0.95 * P) * (0.60 + 0.9 * mezcla(vn(x * 0.15 + 3, z * 0.15), 0.6, P * 0.6)) * mezcla(suave(0.5, 2.4, s), 1, P * 0.35) * suave(1.1, 0.6, pe) * suave(-7, -14, costa(x, z)), 0, 1), limita(pl, 0, 1), limita(hum, 0, 1)]; };
    const g = C.cubo('terreno'), id = new Map(), v = (i, j) => { const k = i * 4096 + j; let q = id.get(k); if (q !== undefined) return q; q = g.p.length / 3; id.set(k, q); const x = fx[i], z = fz[j], y = altura(x, z), e = 0.35, nx = altura(x - e, z) - altura(x + e, z), nz = altura(x, z - e) - altura(x, z + e), l = Math.hypot(nx, 2 * e, nz); g.p.push(x, y, z); g.n.push(nx / l, 2 * e / l, nz / l); const E = ESCALA.tierra || 3; g.u.push(x / E, -z / E); g.t.push(...pesos(x, z, Math.hypot(nx, nz) / (2 * e)).map((w) => w * 2)); return q; };
    for (let j = 0; j < fz.length - 1; j++) for (let i = 0; i < fx.length - 1; i++) { const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), d = v(i + 1, j + 1); g.i.push(a, c, b, b, c, d); } }
  await pausa();

  // ------------------------------------------------------------ la gruta de las ninfas, donde se guarda lo que no debe mojarse
  { const { x, z, r } = GRUTA, y = altura(x, z); for (let i = 0; i < 11; i++) { const a = 1.15 + i * 0.40, q = r + 1.0 + (i % 2) * 0.5; if (a > 5.4) break; FA(x + Math.sin(a) * q, z + Math.cos(a) * q, 2.5 + (i % 3) * 0.4, 7.2 + 1.8 * Math.sin(i * 2.3), { ix: -Math.sin(a) * 0.26, iz: -Math.cos(a) * 0.26 }); }
    for (const [dx, dz, s, h] of [[-3.2, -1.6, 4.2, 5.0], [-0.6, -4.0, 3.9, 4.9], [-3.8, 2.2, 3.4, 5.1], [0.8, -1.4, 3.0, 5.6]]) roca(C, 'roca', x + dx, y + h, z + dz, s, { ey: 0.55, hunde: 0, tinte: [0.78, 0.73, 0.64] });
    for (const [dx, dz, e] of [[-3.8, -0.8, 1], [-3.3, -1.8, 0.9], [-2.5, -2.7, 1.05]]) Z.anfora(x + dx, z + dz, e, y - 0.02); Z.cajon(x - 1.3, z - 3.5, 0.9, 0.7, 0.8, 0.4, y); }
  await pausa();

  // ------------------------------------------------------------ peñas: la cuesta, los bordes del prado, la subida al monte y las puntas de la playa
  for (let i = 0; i < 260; i++) { const x = R.entre(-50, 46), z = R.entre(-92, 44), f = fuera(x, z); if (f < 0.5 || f > 14 || costa(x, z) > -2) continue; piedra(x, z, R.entre(0.45, 1.9), { ey: R.entre(0.7, 1.1), col: f < 1.5 }); }
  for (let i = 0, n = 0; i < 700 && n < 40; i++) { const x = R.entre(-62, 60), z = R.entre(-104, 30), f = fuera(x, z), h = R.entre(4, 13); if (f < 3.4 || f > 26 || z > -50 && Math.abs(x) < 30 && f < 5) continue; n++; FA(x, z, h * R.entre(0.24, 0.36), h, { col: f < 5 }); }
  for (let i = 0; i < 54; i++) { const t = (i + R()) / 54 * (MUELA.length - 1), k = Math.min(MUELA.length - 2, Math.floor(t)), a = MUELA[k], b = MUELA[k + 1], u = t - k, s = i % 2 ? 1 : -1, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, d = R.entre(2.5, 3.5), x = mezcla(a[0], b[0], u) + nx * s * d, z = mezcla(a[1], b[1], u) + nz * s * d, h = mezcla(a[2], b[2], u); if (k === 0 && u < 0.4) continue; roca(C, 'roca', x, h - 1.1, z, R.entre(0.9, 1.7), { ey: R.entre(0.75, 1.0), hunde: 0.2, tinte: [0.74, 0.70, 0.60] }); }
  for (let i = 0; i < 9; i++) { const a = -0.6 + i * 0.42; roca(C, 'roca', 35 + Math.sin(a) * 3.9, 0.2, 51 + Math.cos(a) * 3.9, R.entre(1.0, 1.6), { ey: 0.8, hunde: 0.2, tinte: [0.70, 0.66, 0.58] }); }
  for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, x = s < 0 ? -R.entre(32, 60) : R.entre(41, 62), z = R.entre(24, 58); piedra(x, z, R.entre(1.2, 4.2), { ey: R.entre(0.8, 1.6), tinte: [0.80, 0.75, 0.64] }); }
  await pausa();

  // ------------------------------------------------------------ el prado: dos piedras hincadas con el disco del Sol a la entrada, y la fuente
  const estela = (x, z, g) => { const y = altura(x, z), K = Math.cos(g), S = Math.sin(g); roca(C, 'roca', x, y + 1.0, z, 0.95, { ex: 0.72, ey: 2.5, ez: 0.42, giro: g, hunde: 0, plano: 0.62, sem: 4.2, tinte: [1.02, 0.95, 0.80] }); C.torno('bronce', x + S * 0.36, y + 2.35, z + K * 0.36, [[0, -0.02], [0.30, 0], [0.42, 0.02], [0.46, 0.05], [0.42, 0.075], [0.30, 0.07], [0, 0.09]], { lados: 28, tinte: ORO, matriz: new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(S, 0, K))) }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, u = Math.cos(a), v = Math.sin(a), P = (q, d) => [x + S * (0.37 + d) + K * u * q, y + 2.35 + v * q, z + K * (0.37 + d) - S * u * q]; C.viga('bronce', P(0.50, 0.02), P(0.74, 0), 0.034, { r2: 0.008, lados: 6, tinte: ORO }); } col.caja(x, z, 0.68, 0.42, y - 1, y + 3.2, g); };
  estela(-4.6, -13.6, 0.18); estela(4.9, -13.8, -0.22);
  const FU = { x: 19.5, z: -41.5, r: 2.3 }; { const y = altura(FU.x, FU.z); for (let i = 0; i < 17; i++) { const a = i / 17 * TAU; roca(C, 'roca', FU.x + Math.sin(a) * FU.r, y - 0.05, FU.z + Math.cos(a) * FU.r, R.entre(0.32, 0.52), { grano: 0.4, hunde: 0.3, ey: 0.75, tinte: CALIZA }); } roca(C, 'roca', FU.x + 2.6, y, FU.z - 1.6, 1.7, { ey: 1.0, tinte: CALIZA }); col.caja(FU.x, FU.z, 2.2, 2.2, y - 1, y + 0.55, 0, { vista: false }); }

  // ------------------------------------------------------------ el cercado de piedra seca, con su puerta de dos hojas
  { const { x, z, r } = CERCA, y = altura(x, z), N = 34, vano = 0.255; for (let i = 0; i < N; i++) { const a = vano + (i + 0.5) / N * (TAU - 2 * vano), X = x + Math.sin(a) * r, Q = z + Math.cos(a) * r, l = (TAU - 2 * vano) / N * r / 2 + 0.08; col.caja(X, Q, l, 0.42, y - 1, y + 1.55, a); for (let h = 0; h < 4; h++) for (let k = 0; k < 2; k++) { const b = a + (k - 0.5) * 0.088 + (h % 2) * 0.03; roca(C, 'roca', x + Math.sin(b) * r + R.entre(-0.05, 0.05), y + 0.05 + h * 0.39, z + Math.cos(b) * r, R.entre(0.42, 0.52), { ex: 1.02, ey: 0.55, ez: 0.88, giro: b, hunde: 0.25, grano: 0.45, plano: 0.62, det: 1, tinte: [R.entre(0.88, 1.05), R.entre(0.84, 0.98), R.entre(0.70, 0.84)] }); } }
    for (const s of [-1, 1]) { const X = x + s * 2.75, Q = z + r * 0.965; roca(C, 'roca', X, y + 1.0, Q, 0.62, { ex: 0.85, ey: 2.2, ez: 0.8, giro: 0.1 * s, hunde: 0, plano: 0.62, tinte: CALIZA }); col.caja(X, Q, 0.52, 0.48, y - 1, y + 2.3, 0); } }
  const hoja = (s) => { const x = CERCA.x + s * 2.35, z = CERCA.z + CERCA.r * 0.965, g = pieza(I.g, x, altura(x, z), z, (q) => { for (const h of [0.42, 0.86, 1.30]) q.viga('madera', [0, h, 0], [-s * 2.28, h + 0.02, 0], 0.062, { tinte: MAD }); for (const u of [0.08, 1.14, 2.2]) q.viga('madera', [-s * u, 0.14, 0.05], [-s * u, 1.52, 0.05], 0.058, { tinte: MAD }); q.viga('madera', [-s * 0.1, 0.3, -0.05], [-s * 2.15, 1.40, -0.05], 0.045, { tinte: [0.66, 0.58, 0.50] }); q.cuerda('soga', [[0, 0.35, 0.02], [s * 0.12, 0.42, 0.1], [0, 0.50, 0.02]], 0.02, { tramos: 6, lados: 5 }); }); const c = col.caja(x - s * 1.14, z, 1.14, 0.12, altura(x, z) - 0.5, altura(x, z) + 1.6, 0, { son: 'madera' }); return { g, c, s, x, z }; };
  const puerta = { hojas: [hoja(-1), hoja(1)], x: CERCA.x, z: CERCA.z + CERCA.r * 0.965, k: 1, pon(k) { this.k = k; for (const h of this.hojas) { h.g.rotation.y = -h.s * k * 1.75; h.c.activa = k < 0.25; } } }; // 1: abierta hacia dentro

  // ------------------------------------------------------------ lo alto del monte: el sitio al abrigo del viento y el agua para las manos
  { const { x, z } = ALTAR, y = CIMA; for (let i = 0; i < 8; i++) { const a = 2.2 + i * 0.44; roca(C, 'roca', x + Math.sin(a) * 4.9, y + 0.6, z + Math.cos(a) * 4.9, 1.25, { ex: 0.9, ey: 1.5 + 0.4 * Math.sin(i * 2), ez: 0.8, hunde: 0.05, tinte: CALIZA }); col.caja(x + Math.sin(a) * 4.9, z + Math.cos(a) * 4.9, 0.9, 0.9, y - 1, y + 2.4, 0); } roca(C, 'roca', x, y + 0.12, z - 0.6, 0.95, { ex: 1.3, ey: 0.55, ez: 0.85, hunde: 0.1, plano: 0.42, tinte: CALIZA }); col.caja(x, z - 0.6, 0.9, 0.6, y - 1, y + 0.62, 0, { vista: false }); }
  await pausa();

  // ------------------------------------------------------------ árboles: pinos retorcidos no hay; encinas en el borde del prado, olivos en la cuesta, cipreses junto al cercado
  const tr = [], libre = (x, z, r) => { for (const q of tr) if (Math.hypot(q[0] - x, q[1] - z) < r + q[2]) return false; return true; }, encina = (x, z, e, op = {}) => { tr.push([x, z, 1.35 * e]); const k = R.entre(0.75, 1.05); SV.higuera(x, z, e, { alto: 1.3, brazos: 5, nh: 60, s: 1.12 * e, tinte: [k * 0.92, k, k * 0.62], madera: [0.80, 0.74, 0.64], ...op }); };
  for (const [x, z, e] of [[-22.4, -26.6, 1.3], [22.8, -27.8, 1.35], [-20.8, -43.6, 1.25], [14.4, -46.4, 1.2], [26.6, -36.2, 1.2], [-9.6, -48.6, 1.15]]) encina(x, z, e, { col: true }); // dan sombra a las reses en el borde del prado
  for (const [x, z, e] of [[2.0, 20.4, 1.2], [12.8, 20.8, 1.25], [13.0, 10.4, 1.3], [0.6, 8.8, 1.2], [9.6, -1.4, 1.2], [-5.8, -2.8, 1.25], [-19.4, 25.4, 1.2], [9.8, 31.0, 1.1]]) { A.olivo(x, altura(x, z), z, e * 1.15); tr.push([x, z, 1.6]); T.refugios.push({ x, z, r: 1.6, tipo: 'olivo' }); }
  for (const [x, z, h] of [[-9.6, -58.8, 8.8], [17.8, -60.0, 9.4], [18.6, -70.2, 8.6], [-10.4, -70.8, 9.0], [7.2, -81.6, 9.6], [-24.6, -73.6, 7.2], [-35.4, -74.2, 7.8]]) { A.cipres(x, altura(x, z), z, h, fuera(x, z) < 1.5); tr.push([x, z, 1]); }
  for (let i = 0, n = 0; i < 1800 && n < (cal.rango < 1 ? 46 : 84); i++) { const x = R.entre(-56, 54), z = R.entre(-100, 34), f = fuera(x, z); if (f < 1.6 || f > 26 || costa(x, z) > -10) continue; const e = R.entre(1.0, 1.45) * (f > 9 ? 1.3 : 1); if (!libre(x, z, 1.2 * e)) continue; n++; if (R() < 0.45) { A.olivo(x, altura(x, z), z, e * 1.1, f < 3); tr.push([x, z, 1.5]); } else encina(x, z, e, { col: f < 3, ...(f > 7 ? { nh: 30, s: 1.7 * e, brazos: 4 } : {}) }); }
  for (let i = 0; i < 1500 * SV.k; i++) { const x = R.entre(-46, 44), z = R.entre(-88, 38), f = fuera(x, z); if (f < 0.4 || f > 5 || costa(x, z) > -6) continue; const v = R(); v < 0.35 ? SV.adelfa(x, z, R.entre(0.8, 1.3)) : v < 0.6 ? SV.mata(x, z, R.entre(0.8, 1.2), 'higuera', R.entre(0.8, 1.1)) : SV.helecho(x, z, R.entre(0.6, 1.1), [R.entre(0.95, 1.15), R.entre(0.95, 1.05), R.entre(0.55, 0.75)]); }
  for (let i = 0; i < 16; i++) { const a = R() * TAU; SV.junco(FU.x + Math.sin(a) * 2.7, FU.z + Math.cos(a) * 2.7, R.entre(0.6, 1)); }
  await pausa();

  // ------------------------------------------------------------ la playa: la nave y el campamento
  const barcas = []; { const q = new Constructor(mudo), v = new Constructor(mudo), r = new Constructor(mudo); q.sub = 1; nave(q); jarcia(v); remos(r); const { x, z } = AMARRE9, g = 0.05, n = new THREE.Group(), y = altura(x, z - 4) - 0.32; for (const [c, nom] of [[q, 'casco'], [v, 'velas'], [r, 'remos']]) { const s = new THREE.Group(); for (const [k, ge] of Object.entries(c.termina())) { const m = new THREE.Mesh(ge, mats[k]); m.castShadow = m.receiveShadow = true; m.name = k; s.add(m); if (nom === 'casco') mallas.push(m); } n[nom] = s; n.add(s); } n.position.set(x, y, z); n.rotation.set(0.055, g, 0, 'YXZ'); n.add(seco(NIVEL)); I.g.add(n); barcas.push({ g: n, x, y, z, giro: g, col: cascoCol(col, x, y, z) }); }
  col.caja(0, 60.2, 60, 0.5, -12, 30, 0, { vista: false });
  conFuegos('isla', () => { const { x, z } = FUEGO9, y = altura(x, z); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; roca(C, 'roca', x + Math.cos(a) * 0.74, y, z + Math.sin(a) * 0.74, 0.19, { grano: 0.3, hunde: 0.4, sem: i + x }); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; C.viga('madera', [x + Math.cos(a) * 0.52, y + 0.02, z + Math.sin(a) * 0.52], [x - Math.cos(a) * 0.08, y + 0.38, z - Math.sin(a) * 0.08], 0.05, { tinte: PEZ }); } col.caja(x, z, 0.5, 0.5, y - 0.5, y + 0.3, 0, { vista: false, son: 'madera' }); T.zonas.fogata = Z.antorcha(x, y + 0.34, z, { tam: 1.0, fuerza: 6.0, radio: 18, tipo: 'hoguera', on: true }); });
  const lona = (x, z, giro, w, d, h, tn) => { const K = Math.cos(giro), S = Math.sin(giro), y = altura(x, z), P = (a, k, b) => [x + a * K + b * S, y + k, z - a * S + b * K]; for (const s of [-1, 1]) { C.viga('madera', P(s * w / 2, -0.2, d / 2), P(s * w / 2, h, d / 2), 0.05, { tinte: OSCURA }); col.caja(P(s * w / 2, 0, d / 2)[0], P(s * w / 2, 0, d / 2)[2], 0.06, 0.06, y, y + h, 0, { vista: false, son: 'madera' }); } for (const c of [1, -1]) C.manto('tela', 14, 9, (u, v) => P((u - 0.5) * w * 1.08, mezcla(h, 0.02, Math.pow(v, 1.15)) - 0.16 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI) - c * 0.006, mezcla(d / 2, -d / 2 - 0.4, v)), { cara: c, uv: (u, v) => [u * w / 2.4, v * d / 2.4], tinte: tn }); };
  lona(-13.4, 32.0, 1.1, 3.8, 3.0, 2.1, [1.15, 1.02, 0.84]); lona(2.8, 38.2, -1.0, 3.4, 2.8, 2.0, [0.95, 0.42, 0.28]); for (const [x, z, g] of [[-8.6, 30.4, 0.5], [4.6, 34.6, -0.3]]) Z.cajon(x, z, 0.95, 0.75, 0.8, g, altura(x, z)); for (const [x, z, e] of [[-9.6, 30.0, 1], [-10.2, 36.0, 0.95], [-10.8, 35.4, 0.85]]) Z.anfora(x, z, e, altura(x, z) - 0.03);
  for (const [x, z, g] of [[-7.6, 34.4, 0.5], [-3.0, 35.6, -0.9], [-4.4, 30.9, 1.5]]) { const S = Math.sin(g), K = Math.cos(g), r = 0.23, P = (t) => [x + S * t, altura(x + S * t, z + K * t) + r * 0.8, z + K * t]; SV.tronco([P(-1.1), P(-0.3), P(0.4), P(1.1)], () => r, { tinte: [0.92, 0.84, 0.70], lados: 11, tramos: 8 }); col.caja(x, z, r, 1.1, altura(x, z) - 0.5, altura(x, z) + r * 1.8, g, { vista: false, son: 'madera' }); } // troncos para sentarse al fuego

  cuelga(C.termina(), I.g); cuelga(O.C.termina(), O.g); const quietas = new Map([I, O].map((s) => [s, s.g.children.filter((m) => m.isMesh)]));
  avisa(0.26, 'Contando las vacas del Sol'); await pausa();
  await horno.hornea(mallas, { rayos: Math.max(6, Math.round(cal.rayos * 0.55)), avisa: (p) => avisa(0.26 + 0.60 * p, 'Contando las vacas del Sol') });
  avisa(0.88, 'Derritiendo la cera'); await pausa();
  const sombra = cal.rango > 0 || cal.sombra > 1024, follaje = SV.termina(sombra), arboles = A.termina(sombra); I.g.add(follaje, arboles);
  const enPrado = (x, z) => suave(2, -3, (Math.hypot((x - PRADO.x) / PRADO.rx, (z - PRADO.z) / PRADO.rz) - 1) * 17);
  const matas = hierba(Math.round(cal.matojos * 2.2), altura, (x, z) => { const f = fuera(x, z), s = aSenda(x, z), P = enPrado(x, z); if (costa(x, z) > -9 || f > 6 || Math.hypot(x - FU.x, z - FU.z) < 2.6 || Math.hypot(x - FUEGO9.x, z - FUEGO9.z) < 4) return 0; return mezcla(suave(0.9, 2.8, s) * suave(-9, -15, costa(x, z)) * limita(0.10 + 0.95 * vn(x * 0.16 + 3, z * 0.16), 0, 1), suave(0.2, 1.2, s) * (0.55 + 0.45 * vn(x * 0.12, z * 0.12 + 4)), P); }, [-46, 44, -88, 40], [[0.26, 0.33, 0.085], [0.42, 0.41, 0.13], [0.62, 0.52, 0.20]]); I.g.add(matas);
  const agua = mar({ nivel: NIVEL, costa: COSTA_GLSL }); I.g.add(agua);
  { const u = agua.material.uniforms, m = new THREE.Mesh(new THREE.CircleGeometry(FU.r - 0.1, 32).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1c3a3c, roughness: 0.06, metalness: 0, envMapIntensity: 1.6 })); void u; m.position.set(FU.x, altura(FU.x, FU.z) + 0.24, FU.z); I.g.add(m); }
  escena.add(raiz); for (const [s, l] of quietas) trocea(s.g, l, 24); puerta.pon(1);
  const M = { ...M0, n: 9, llamas: fuegos.isla, fuegos, raiz, col, horno, T, mallas, hojas: [], barcas, propia: barcas[0], alta, paso, puerta, fuente: FU, faroles: [], flota: new THREE.Group(), bases: bases9, pisa: (p, c) => (enMar(p.x) ? 'madera' : c ? (c.mat === 'madera' ? 'madera' : 'piedra') : p.y > 9 || costa(p.x, p.z) > -9 && p.x > 9 && p.y > 1.15 ? 'piedra' : 'tierra'), mojado: (p) => p.y < NIVEL + 0.02 && !enMar(p.x), agua: () => NIVEL, mar: agua, matojos: matas, arboles: follaje, altura, nivelMar: NIVEL, cielo, fuego, ceniza, tex, campo, isla, uHorno: uMundo.uHorno, cueva: [0, 0, 0, 0], adentro: null, rompibles: [], rompe: () => false, pieza: (x, y, z, f, g, padre = I.g) => { const q = pieza(padre, x, y, z, f, g); q.traverse((o) => { const a = o.geometry?.attributes.aLuz?.array; if (a) for (let i = 0; i < a.length; i += 4) a[i] = a[i + 1] = a[i + 2] = 0; }); return q; }, /* lo que se hace sobre la marcha no tiene luz horneada */ mudo, mats, interior: () => 0 };
  M.sitios = { isla: { g: I.g, mar: agua }, mar: { g: O.g, mar: alta.oceano.m } }; M.sitio = null; M.en = (x) => (enMar(x) ? 'mar' : 'isla');
  M.aSitio = (n) => { if (M.sitio === n) return false; M.sitio = n; for (const [k, s] of Object.entries(M.sitios)) s.g.visible = k === n; M.mar = M.sitios[n].mar; cielo.mar = M.mar; M.llamas = fuegos[n]; fuego.pon(M.llamas); if (cielo.actual) cielo.aplica(cielo.actual); return true; };
  return M;
}
void [LLANO, UNO, XM];
