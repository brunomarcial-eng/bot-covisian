// Pelo, barba, cejas y penachos: una base lisa pegada a la piel y mechones curvos encima.
import { clamp, mix, smooth, ruido, gradiente } from './sdf.mjs';
import { V } from './humano.mjs';

export const azar = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// Base: copia de la piel separada hacia fuera donde hay pelo; el borde se hunde bajo la piel.
export function base(M, mascara, grosor, ruidoK = 1) {
  const id = new Map(), s = { pos: [], nor: [], col: [], pes: [], idx: [] }, m = [];
  for (let i = 0; i < M.p.length / 3; i++) m[i] = mascara(M.p[i * 3], M.p[i * 3 + 1], M.p[i * 3 + 2]);
  for (let t = 0; t < M.tri.length; t += 3) { const q = [M.tri[t], M.tri[t + 1], M.tri[t + 2]]; if (!q.some((i) => m[i] > 0)) continue; for (const i of q) { if (!id.has(i)) { id.set(i, s.pes.length); const x = M.p[i * 3], y = M.p[i * 3 + 1], z = M.p[i * 3 + 2], k = clamp(m[i], 0, 1), g = -0.0012 + (grosor(x, y, z) + 0.0012) * smooth(0, 0.8, k) + ruidoK * k * (0.0011 * ruido(x * 260, y * 60, z * 260) + 0.0014 * ruido(x * 90, y * 45, z * 90)); s.pos.push(x + M.n[i * 3] * g, y + M.n[i * 3 + 1] * g, z + M.n[i * 3 + 2] * g); s.nor.push(M.n[i * 3], M.n[i * 3 + 1], M.n[i * 3 + 2]); const c = 0.62 + 0.25 * ruido(x * 300, y * 50, z * 300); s.col.push(c, c, c, 0.62); s.pes.push([...M.w[i]]); } s.idx.push(id.get(i)); } }
  return s;
}

// Bucles: mechones anchos y peinados, uno encima de otro como tejas. La hebra fina la dibuja el material con la u y la v de cada mechón.
//   rumbo(p, g): peinado · giro: coma griega (se enrosca sobre la piel) · onda: ese · punta: cuánto se despega el final
export function bucles(M, op) {
  const { n, mascara, largo, ancho, rumbo, alto, campo, seg = 6, giro = 0, onda = 0, vueltas = 1, punta = 0, semilla = 1, tono = 0.35, grano = 28, peso = null, afina = 2.2, raiz = 0.45 } = op, R = azar(semilla), s = { pos: [], nor: [], col: [], pes: [], uv: [], idx: [], corte: [0] };
  const ac = [], cand = []; let tot = 0; const P = (i) => [M.p[i * 3], M.p[i * 3 + 1], M.p[i * 3 + 2]];
  for (let t = 0; t < M.tri.length; t += 3) { const A = P(M.tri[t]), B = P(M.tri[t + 1]), C = P(M.tri[t + 2]), m = mascara((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3); if (m <= 0.05) continue; tot += Math.hypot(...V.cruz(V.sub(B, A), V.sub(C, A))); ac.push(tot); cand.push(t); }
  if (!cand.length) throw new Error('sin zona de pelo');
  const sep = Math.sqrt(tot / 2 / n) * 0.72, celda = new Map(), cl = (q) => q.map((v) => Math.floor(v / sep)); // raíces repartidas: ninguna pegada a otra
  const libre = (q) => { const [a, b, c] = cl(q); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) for (const r of celda.get(`${a + i},${b + j},${c + k}`) || []) if (Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2]) < sep) return false; return true; };
  let hechos = 0; for (let k = 0; k < n * 14 && hechos < n; k++) {
    const u0 = R() * tot; let lo = 0, hi = ac.length - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (ac[md] < u0) lo = md + 1; else hi = md; }
    let r1 = R(), r2 = R(); if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; } const I = [M.tri[cand[lo]], M.tri[cand[lo] + 1], M.tri[cand[lo] + 2]], W = [1 - r1 - r2, r1, r2], p = [0, 0, 0], nn = [0, 0, 0]; I.forEach((i, j) => { for (let c = 0; c < 3; c++) { p[c] += M.p[i * 3 + c] * W[j]; nn[c] += M.n[i * 3 + c] * W[j]; } });
    if (k < n * 11 && !libre(p)) continue; { const q = cl(p).join(','); celda.has(q) ? celda.get(q).push(p) : celda.set(q, [p]); } const id = hechos++ % 32;
    const L = largo(p, R), w0 = ancho * (0.75 + 0.5 * R()), capa = R() < 0.42 ? 0.22 + 0.25 * R() : 0.55 + 0.50 * R(), h = alto(p) * capa, ton = 1 - tono / 2 + tono * R(), pes = peso ? peso(p) : [...M.w[I[0]]], o = s.pes.length, lado = p[0] < 0 ? -1 : 1;
    const no = (f, z) => ruido(p[0] * f + z, p[1] * f, p[2] * f - z), kap = lado * giro * (0.55 + 0.9 * no(grano, 3)) * (R() < 0.12 ? -0.8 : 1), fase = 2.2 * no(grano * 0.8, 9) + R() * 0.7, am = onda * (0.7 + 0.6 * R());
    let q = V.add(p, nn, 0.0002), g = V.uni(nn), ant = null; const v1 = [];
    for (let j = 0; j <= seg; j++) {
      const v = j / seg; let D = rumbo(q, g, p); D = V.uni(V.add(D, g, -V.dot(D, g))); const l0 = V.cruz(g, D), an = kap * Math.pow(v, 1.25) + am * Math.sin(fase + v * vueltas * 6.283); let d = V.uni(V.add(V.por(D, Math.cos(an)), l0, Math.sin(an))); if (ant) d = V.uni(V.add(V.por(ant, 0.35), d, 0.65)); ant = d;
      const la = V.uni(V.cruz(d, g)), w = w0 * mix(0.34, 1, smooth(0, 0.34, v)) * Math.pow(Math.max(0, 1 - Math.pow(v, afina)), 0.75) + 0.0002, c = ton * mix(0.62, 1.12, Math.pow(v, 0.8)) * mix(0.86, 1.06, capa - 0.3), ao = mix(raiz, 1, smooth(0, 0.65, v)) * mix(0.55, 1, smooth(0.25, 0.95, capa));
      for (const e of [-1, 0, 1]) { v1.push(V.add(V.add(q, la, e * w), g, e ? -w * 0.42 : w * 0.10)); s.nor.push(...V.uni(V.add(g, la, e * 0.85))); s.col.push(c, c, c, ao); s.pes.push(pes); s.uv.push((id + 0.5 + e * 0.46) / 32, Math.max(0.004, v)); }
      if (j < seg) { q = V.add(q, d, L / seg); const di = campo(...q), G = gradiente(campo, ...q, 0.002), v2 = (j + 1) / seg, ob = 0.0008 + h * smooth(0, 0.42, v2) * (1 - 0.45 * smooth(0.6, 1, v2)) + punta * v2 * v2 * capa; q = V.add(q, G, clamp(ob - di, -0.012, 0.02)); g = V.uni(V.add(V.por(g, 0.3), G, 0.7)); }
    }
    for (const q2 of v1) s.pos.push(...q2); for (let j = 0; j < seg; j++) for (let e = 0; e < 2; e++) { const a = o + j * 3 + e, b = a + 1, c = a + 3, d = a + 4; s.idx.push(a, b, c, b, d, c); } s.corte.push(s.idx.length);
  }
  // el sentido de los triángulos sigue a la normal
  for (let t = 0; t < s.idx.length; t += 3) { const Q = (i) => s.pos.slice(i * 3, i * 3 + 3), [a, b, c] = s.idx.slice(t, t + 3), f = V.cruz(V.sub(Q(b), Q(a)), V.sub(Q(c), Q(a))); if (V.dot(f, s.nor.slice(a * 3, a * 3 + 3)) < 0) { s.idx[t + 1] = c; s.idx[t + 2] = b; } }
  return s;
}
// Aligera la base (viene de la malla subdividida) y prepara sus versiones media y lejana.
export function aligera(b, simplifica, t0, t2, t3) { const P = Float32Array.from(b.pos), N = Float32Array.from(b.nor), i0 = simplifica(Uint32Array.from(b.idx), P, N, t0, 0.0012), i2 = simplifica(i0, P, N, t2, 0.006), i3 = simplifica(i2, P, N, t3, 0.02), id = new Map(), s = { pos: [], nor: [], col: [], pes: [], idx: [], idxM: [], idxL: [] }; for (const [l, d] of [[i0, s.idx], [i2, s.idxM], [i3, s.idxL]]) for (const i of l) { if (!id.has(i)) { id.set(i, s.pes.length); for (let c = 0; c < 3; c++) { s.pos.push(b.pos[i * 3 + c]); s.nor.push(b.nor[i * 3 + c]); } for (let c = 0; c < 4; c++) s.col.push(b.col[i * 4 + c]); s.pes.push(b.pes[i]); } d.push(id.get(i)); } return s; }
// Une base y mechones; cada nivel lleva menos mechones y el lejano solo la base.
export function junta(piezas, fr = [1, 0.5, 0.16, 0]) {
  const s = { pos: [], nor: [], col: [], pes: [], uv: [], idx: [], idx1: [], idx2: [], idx3: [] }, S = [s.idx, s.idx1, s.idx2, s.idx3];
  for (const q of piezas) { const o = s.pes.length, m = q.corte; for (const k of ['pos', 'nor', 'col', 'pes']) for (const v of q[k]) s[k].push(v); for (let i = 0; i < q.pes.length * 2; i++) s.uv.push(q.uv ? q.uv[i] : 0); S.forEach((d, n) => { const l = m ? q.idx.slice(0, m.length > 2 ? m[Math.floor((m.length - 1) * fr[n])] : n < 3 ? q.idx.length : 0) : n > 2 && q.idxL ? q.idxL : n > 1 && q.idxM ? q.idxM : q.idx; for (const i of l) d.push(i + o); }); }
  return s;
}
