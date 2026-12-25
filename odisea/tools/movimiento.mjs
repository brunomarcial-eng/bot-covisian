// Genera src/datos/movimiento.js: ciclos de andar y correr, reposos y gestos de combate sacados de
// movimiento humano real (Mesh2Motion, CC0; base de captura de la CMU, uso libre) y pasados a nuestro esqueleto.
// Uso: node tools/movimiento.mjs <carpeta de Mesh2Motion> <carpeta de la CMU> [--mira]
import fs from 'node:fs';
import * as THREE from '../vendor/three.min.js';
import { glb, bvh, aPoses, OFS as O, TAM } from './capturas.mjs';
import { REPOSO } from '../src/personajes/esqueleto.js';
const [A, C] = process.argv.slice(2), MIRA = process.argv.includes('--mira'), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ALTO = REPOSO[13].y, PUNTA = 0.150, TALON = 0.045, N = 32;
const fuente = (n, fps, t0, t1) => /^\d/.test(n) ? bvh(`${C}/${n.split('_')[0].padStart(3, '0')}/${n}.bvh`, fps, t0, t1) : glb(`${A}/${n}.glb`, fps);
const medio = (S, cs, i) => cs[i].p[S.mapa.muslo[0]].clone().add(cs[i].p[S.mapa.muslo[1]]).multiplyScalar(0.5);
const frente = (S, f) => { const M = S.mapa, a = f.p[M.muslo[0]].clone().sub(f.p[M.muslo[1]]); return V().crossVectors(a, V(0, 1, 0)).setY(0).normalize(); };
const suaviza = (P, s) => { if (!s) return P; const r = Math.ceil(s * 2.5), w = []; for (let i = -r; i <= r; i++) w.push(Math.exp(-i * i / (2 * s * s))); return P.map((_, i) => { const a = new Float32Array(TAM); let t = 0; for (let j = -r; j <= r; j++) { const q = P[Math.max(0, Math.min(P.length - 1, i + j))]; t += w[j + r]; for (let k = 0; k < TAM; k++) a[k] += q[k] * w[j + r]; } return a.map((x) => x / t); }); };
const en = (P, x) => { x = Math.max(0, Math.min(P.length - 1.001, x)); const i = Math.floor(x), u = x - i, a = P[i], b = P[i + 1]; return a.map((v, k) => v + (b[k] - v) * u); };
const pivote = (L) => ({ av: L > 0 ? PUNTA * (1 - Math.cos(L)) + ALTO * Math.sin(L) : -TALON * (1 - Math.cos(L)) - ALTO * Math.sin(-L), y: ALTO * Math.cos(L) + (L > 0 ? PUNTA * 0.92 : TALON) * Math.sin(Math.abs(L)) });

// ---------------------------------------------------------------- ciclos: fase 0 = apoya el pie izquierdo
// dir: hacia dónde anda en el espacio del personaje (z = de frente, -z = de espaldas, x = de lado)
function ciclo(n, { t0 = 0, t1 = 1e9, dir = 'z', fps = 60, s = 1, talon = false }) {
  const S = fuente(n, fps, t0, t1), cs = Array.from({ length: S.n }, (_, i) => S.cuadro(i)), m = cs.map((_, i) => medio(S, cs, i)); let sx = 0, sz = 0, st = 0, tt = 0; const mt = (S.n - 1) / 2, mx = m.reduce((a, v) => a + v.x, 0) / S.n, mz = m.reduce((a, v) => a + v.z, 0) / S.n;
  m.forEach((v, i) => { sx += (v.x - mx) * (i - mt); sz += (v.z - mz) * (i - mt); st += (i - mt) ** 2; }); const vx = sx / st, vz = sz / st, F = V(); cs.forEach((f) => F.add(frente(S, f))); F.normalize();
  const rumbo = dir === 'z' ? -Math.atan2(vx, vz) : dir === '-z' ? -Math.atan2(-vx, -vz) : -Math.atan2(F.x, F.z); void tt;
  const { p, esc } = aPoses(S, { rumbo: () => rumbo, raiz: (k) => V(mx + vx * (k - mt), 0, mz + vz * (k - mt)) }), P = suaviza(p, s * fps / 60), vel = Math.hypot(vx, vz) * esc * fps, d = V(vx, 0, vz).applyAxisAngle(V(0, 1, 0), rumbo).normalize();
  const rel = (i, o) => (P[i][o] - P[i][O.cad]) * d.x + (P[i][o + 2] - P[i][O.cad + 2]) * d.z, alt = [O.ti, O.td].map((o) => Math.min(...P.map((q) => q[o + 1])));
  // apoyo: tras el máximo adelantamiento, cuando la planta llega al suelo; despegue: cuando lo deja, cerca del punto más retrasado
  const hs = [[O.ti, O.ri], [O.td, O.rd]].map(([o, r]) => { const h = P.map((q) => q[o + 1] - pivote(q[r]).y), z = [...h].sort((x, y) => x - y)[Math.floor(h.length * 0.06)]; return h.map((x) => x - z); });
  const pasos = (o, l) => { const a = [], b = [], w = Math.round(fps * 0.16), h = hs[l], um = 0.028; for (let i = w; i < P.length - w; i++) { let mxx = true, mn = true; for (let j = -w; j <= w; j++) { if (rel(i + j, o) > rel(i, o)) mxx = false; if (rel(i + j, o) < rel(i, o)) mn = false; } if (mxx) { let j = i; if (talon) while (j < P.length - 1 && j < i + fps * 0.12 && P[j][o + 1] > alt[l] + 0.022) j++; else { while (j < P.length - 1 && j < i + fps * 0.18 && h[j] > um) j++; while (j > i - fps * 0.1 && j > 0 && h[j - 1] < um) j--; } a.push(j); } if (mn) { let j = i; while (j > 0 && j > i - fps * 0.2 && h[j] > um * (talon ? 1.05 : 1.3)) j--; b.push(j); } } return { a, b }; };
  const I = pasos(O.ti, 0), D = pasos(O.td, 1); let mejor = null;
  for (let q = 0; q + 1 < I.a.length; q++) { const a = I.a[q], b = I.a[q + 1]; let e = 0; for (let k = 0; k < O.rot; k++) e += Math.abs(P[a][k] - P[b][k]) * (k >= O.mi && k < O.ti ? 0.3 : 1); const dd = D.a.find((x) => x > a && x < b), ld = D.b.find((x) => x > a && x < b), li = I.b.find((x) => x > a && x < b); if (dd === undefined || li === undefined) continue; if (!mejor || e < mejor.e) mejor = { a, b, e, dd, ld, li }; }
  if (!mejor) throw new Error(n + ': sin ciclo ' + JSON.stringify([I, D]));
  const { a, b } = mejor, T = b - a, c = Array.from({ length: N }, (_, i) => { const u = i / N, x = en(P, a + u * T), y = x.map((v, k) => v - (P[b][k] - P[a][k]) * (u - 0.5)); return y; });
  // pies: media de los dos (medio ciclo desfasados), por separado en apoyo y en vuelo
  const pie = (o, r, ini, li, fin, l) => { const hl = hs[l > 0 ? 0 : 1], hh = (x) => { const i = Math.min(hl.length - 2, Math.floor(x)); return Math.max(0, hl[i] + (hl[i + 1] - hl[i]) * (x - i)); }; const F2 = (x) => en(P, x), ref = (x) => { const q = F2(x), L = q[r], v = pivote(L); const g = [q[o] + d.x * vel * (x - a) / fps - Math.sin(q[r + 1]) * v.av, q[o + 2] + d.z * vel * (x - a) / fps - Math.cos(q[r + 1]) * v.av]; return { s: g[0] * d.x + g[1] * d.z, L, h: hh(x), g: q[r + 1] * l }; }; const A0 = [], B0 = []; const r0 = ref(li), r1 = ref(fin); for (let i = 0; i <= 12; i++) { const e = ref(ini + (li - ini) * i / 12), f = ref(li + (fin - li) * i / 12); A0.push([e.L, e.g]); B0.push([(f.s - r0.s) / (r1.s - r0.s), f.h, f.L, f.g]); } return { A0, B0, ap: (li - ini) / (fin - ini) }; };
  const pi = pie(O.ti, O.ri, a, mejor.li, b, 1), f2 = D.a.find((x) => x > mejor.dd + T * 0.6) ?? mejor.dd + T, ld = D.b.find((x) => x > mejor.dd), pd = ld && ld < f2 && f2 < P.length - 2 ? pie(O.td, O.rd, mejor.dd, ld, f2, -1) : pi, med = (x, y) => x.map((q, i) => q.map((v, j) => +((v + y[i][j]) / 2).toFixed(4)));
  const sal = { c, vel, zanc: vel * T / fps, ap: (pi.ap + pd.ap) / 2, apoyo: med(pi.A0, pd.A0), vuelo: med(pi.B0, pd.B0) }; sal.apoyo.forEach((q) => { q[0] -= 0; });
  console.log(n, `vel ${vel.toFixed(2)} zancada ${sal.zanc.toFixed(2)} apoyo ${sal.ap.toFixed(2)} T ${(T / fps).toFixed(2)} error ${mejor.e.toFixed(2)} desfase ${((mejor.dd - a) / T).toFixed(2)} dir ${d.x.toFixed(2)},${d.z.toFixed(2)}`); if (MIRA) { console.log('  apoyo ', sal.apoyo.map((q) => q[0].toFixed(2)).join(' ')); console.log('  avance', sal.vuelo.map((q) => q[0].toFixed(2)).join(' ')); console.log('  alto  ', sal.vuelo.map((q) => q[1].toFixed(3)).join(' ')); console.log('  punta ', sal.vuelo.map((q) => q[2].toFixed(2)).join(' ')); }
  return sal;
}

// ---------------------------------------------------------------- reposos: variaciones lentas en bucle
function reposo(n, { t0 = 0, t1 = 1e9, fps = 8, s = 0.7, cruce = 1.5 }) {
  const S = fuente(n, 30, t0, t1), cs = Array.from({ length: S.n }, (_, i) => S.cuadro(i)), c = V(), F = V(); cs.forEach((f, i) => { c.add(medio(S, cs, i)); F.add(frente(S, f)); }); c.multiplyScalar(1 / S.n).setY(0); const r = -Math.atan2(F.x, F.z);
  const P = suaviza(aPoses(S, { rumbo: () => r, raiz: () => c }).p, s * 3), cr = Math.min(P.length / 3 | 0, Math.round(cruce * 30)), L = P.length - cr, B = []; for (let i = 0; i < L; i++) { const a = P[i].slice(); if (i < cr) { const u = i / cr, w = u * u * (3 - 2 * u), q = P[L + i]; for (let k = 0; k < TAM; k++) a[k] = q[k] + (a[k] - q[k]) * w; } B.push(a); }
  const M = Math.round(L / 30 * fps), sal = Array.from({ length: M }, (_, i) => en([...B, B[0]], i * L / M)), me = new Float32Array(TAM); for (const q of sal) for (let k = 0; k < TAM; k++) me[k] += q[k] / M; for (const q of sal) for (let k = 0; k < TAM; k++) q[k] -= me[k];
  console.log(n, 'reposo', (L / 30).toFixed(1) + ' s', M, 'cuadros'); if (MIRA) { const am = (k, c2) => { const v = sal.map((q) => q[O[k] + c2]); return (Math.max(...v) - Math.min(...v)).toFixed(2); }; console.log('  ', ['cad', 'cr', 'er', 'pr', 'kr', 'hr', 'mi', 'md'].map((k) => k + ' ' + [0, 1, 2].map((x) => am(k, x)).join('/')).join('  ')); }
  return { c: sal, fps: M / (L / 30) };
}

// ---------------------------------------------------------------- tomas: gente que está, espera o habla, de cuerpo entero y en bucle.
// Los pasos sueltos se absorben: la cadera va respecto a donde pisa, y el rumbo se sigue despacio. pies: cómo se planta
function toma(n, { t0 = 0, t1 = 1e9, fps = 10, s = 0.6, cruce = 1.6, baila = 0.7 }) {
  const S = fuente(n, 30, t0, t1), cs = Array.from({ length: S.n }, (_, i) => S.cuadro(i)), M = S.mapa, lento = (L, sg) => L.map((_, i) => { const a = V(); let t = 0; for (let j = Math.max(0, i - 3 * sg); j <= Math.min(L.length - 1, i + 3 * sg); j += 3) { const w = Math.exp(-((j - i) ** 2) / (2 * sg * sg)); a.addScaledVector(L[j], w); t += w; } return a.multiplyScalar(1 / t); });
  const pm = lento(cs.map((f) => f.p[M.pie[0]].clone().add(f.p[M.pie[1]]).multiplyScalar(0.5).setY(0)), 24), fr = lento(cs.map((f) => frente(S, f)), 30), P = suaviza(aPoses(S, { rumbo: (k) => -Math.atan2(fr[k].x, fr[k].z), raiz: (k) => pm[k] }).p, s * 3);
  const cr = Math.min(P.length / 3 | 0, Math.round(cruce * 30)), L = P.length - cr, B = []; for (let i = 0; i < L; i++) { const a = P[i].slice(); if (i < cr) { const u = i / cr, w = u * u * (3 - 2 * u), q = P[L + i]; for (let k = 0; k < TAM; k++) a[k] = q[k] + (a[k] - q[k]) * w; } B.push(a); }
  const N2 = Math.round(L / 30 * fps), sal = Array.from({ length: N2 }, (_, i) => en([...B, B[0]], i * L / N2)), me = new Float32Array(TAM); for (const q of sal) for (let k = 0; k < TAM; k++) me[k] += q[k] / N2;
  for (const q of sal) for (const k of [O.cad, O.cad + 1, O.cad + 2]) q[k] = me[k] + (q[k] - me[k]) * baila; const pies = [[me[O.ti], me[O.ti + 2], me[O.ri + 1]], [me[O.td], me[O.td + 2], me[O.rd + 1]]].map((q) => q.map((x) => +x.toFixed(3)));
  console.log(n, 'toma', (L / 30).toFixed(1) + ' s', N2, 'cuadros', 'pies', JSON.stringify(pies), 'cad', [...me.slice(O.cad, O.cad + 3)].map((x) => x.toFixed(3)).join(','), 'cr', [...me.slice(O.cr, O.cr + 3)].map((x) => x.toFixed(2)).join(',')); return { c: sal, fps: N2 / (L / 30), pies };
}

// ---------------------------------------------------------------- gestos: t = tiempos en la fuente [empieza, impacto, acaba]
function gesto(n, { t0 = 0, t1 = 1e9, s = 0, mira = null, espejo = false }) {
  const S = fuente(n, 30, t0, t1), cs = Array.from({ length: S.n }, (_, i) => S.cuadro(i)), F = V(), M = S.mapa, pm = (f) => f.p[M.pie[0]].clone().add(f.p[M.pie[1]]).multiplyScalar(0.5).setY(0), q0 = Math.min(6, S.n >> 2); for (let i = 0; i < q0; i++) F.add(frente(S, cs[i])); const a = pm(cs[0]), b = pm(cs[S.n - 1]), r = /^\d/.test(n) ? (mira ?? -Math.atan2(F.x, F.z)) : 0;
  let P = suaviza(aPoses(S, { rumbo: () => r, raiz: (k) => /^\d/.test(n) ? a.clone().lerp(b, k / (S.n - 1)) : V() }).p, s); if (espejo) P = P.map(refleja);
  const pasos = []; for (let l = 0; l < 2; l++) { const o = l ? O.td : O.ti, v = P.map((q, i) => i ? Math.hypot(q[o] - P[i - 1][o], q[o + 2] - P[i - 1][o + 2]) * 30 : 0); let i = 0; while (i < P.length) { if (v[i] < 0.45) { i++; continue; } let j = i; while (j < P.length - 1 && (v[j + 1] > 0.3 || v[Math.min(P.length - 1, j + 2)] > 0.3)) j++; const x0 = P[Math.max(0, i - 1)], x1 = P[Math.min(P.length - 1, j + 1)], d = Math.hypot(x1[o] - x0[o], x1[o + 2] - x0[o + 2]); if (d > 0.06) pasos.push([+((i - 1) / 30).toFixed(3), l, +x1[o].toFixed(3), +x1[o + 2].toFixed(3), +((j + 2 - i) / 30).toFixed(3)]); i = j + 1; } } pasos.sort((x, y) => x[0] - y[0]);
  const f = P[0], pu = (o) => `${f[o].toFixed(2)},${f[o + 2].toFixed(2)}`; console.log(n, 'gesto', ((P.length - 1) / 30).toFixed(2) + ' s', 'pies', pu(O.ti), pu(O.td), 'pasos', JSON.stringify(pasos)); return { c: P, fps: 30, pasos, pies: [[f[O.ti], f[O.ti + 2]], [f[O.td], f[O.td + 2]]].map((q) => q.map((x) => +x.toFixed(3))) };
}
export function refleja(q) { const s = q.slice(), par = (a, b, g) => { for (let k = 0; k < g.length; k++) { s[O[a] + k] = q[O[b] + k] * g[k]; s[O[b] + k] = q[O[a] + k] * g[k]; } }; s[O.cad] *= -1; for (const k of ['cr', 'er', 'pr', 'kr', 'hr']) { s[O[k] + 1] *= -1; s[O[k] + 2] *= -1; } par('mi', 'md', [-1, 1, 1]); par('wi', 'wd', [-1, 1, 1]); par('pi', 'pd', [-1, 1, 1]); par('ti', 'td', [-1, 1, 1]); par('ri', 'rd', [1, -1]); par('qi', 'qd', [-1]); s[O.ho] = q[O.ho + 1]; s[O.ho + 1] = q[O.ho]; return s; }

const LISTA = JSON.parse(fs.readFileSync(new URL('./movimiento.json', import.meta.url))), sal = {};
for (const [k, d] of Object.entries(LISTA)) try { sal[k] = { ciclo, reposo, gesto, toma }[d.tipo](d.de, d); } catch (e) { console.log('!!', k, e.message); if (!MIRA) throw e; }
if (!MIRA) {
  const b64 = (c) => { const a = new Int16Array(c.length * TAM); c.forEach((q, i) => { for (let k = 0; k < TAM; k++) a[i * TAM + k] = Math.max(-32767, Math.min(32767, Math.round(q[k] * 8192))); }); return Buffer.from(a.buffer).toString('base64'); };
  let t = '// Generado por tools/movimiento.mjs: movimiento humano real pasado a nuestro esqueleto.\n// Fuentes: Mesh2Motion (CC0) y mocap.cs.cmu.edu (creada con fondos de la NSF, EIA-0196217).\nexport const MOV = {\n';
  for (const [k, m] of Object.entries(sal)) { const { c, ...r } = m; for (const q in r) if (typeof r[q] === 'number') r[q] = +r[q].toFixed(4); t += `  ${k}: { n: ${c.length}, ${JSON.stringify(r).slice(1, -1).replace(/"(\w+)":/g, '$1: ')}, d: '${b64(c)}' },\n`; } t += '};\n'; fs.writeFileSync(new URL('../src/datos/movimiento.js', import.meta.url), t); console.log('movimiento.js', (t.length / 1024).toFixed(0) + ' KB');
}
