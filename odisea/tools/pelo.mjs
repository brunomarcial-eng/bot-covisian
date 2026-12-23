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

// Mechones: cintas de tres vértices de ancho que nacen de la piel, siguen el peinado y se afinan.
export function mechones(M, op) {
  const { n, mascara, largo, ancho, dir, alto = () => 0.004, campo, seg = 4, onda = 0, semilla = 1, tono = 0.24, cae = 0, suelto = false, plano = false, peso = null } = op, R = azar(semilla), s = { pos: [], nor: [], col: [], pes: [], idx: [], corte: [0] };
  const ac = [], cand = []; let tot = 0; for (let t = 0; t < M.tri.length; t += 3) { const [a, b, c] = [M.tri[t], M.tri[t + 1], M.tri[t + 2]], P = (i) => [M.p[i * 3], M.p[i * 3 + 1], M.p[i * 3 + 2]], A = P(a), B = P(b), C = P(c), q = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3], m = mascara(...q); if (m <= 0.05) continue; tot += Math.hypot(...V.cruz(V.sub(B, A), V.sub(C, A))) * Math.min(1, m * 1.5); ac.push(tot); cand.push(t); }
  if (!cand.length) throw new Error('sin zona de pelo');
  for (let k = 0; k < n; k++) {
    const u = R() * tot; let lo = 0, hi = ac.length - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (ac[md] < u) lo = md + 1; else hi = md; }
    const t = cand[lo]; let r1 = R(), r2 = R(); if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; } const I = [M.tri[t], M.tri[t + 1], M.tri[t + 2]], W = [1 - r1 - r2, r1, r2], p = [0, 0, 0], nn = [0, 0, 0]; I.forEach((i, j) => { for (let c = 0; c < 3; c++) { p[c] += M.p[i * 3 + c] * W[j]; nn[c] += M.n[i * 3 + c] * W[j]; } });
    const L = largo(p, R), w0 = ancho * (0.7 + 0.6 * R()), f1 = R() * 6.28, f2 = R() * 6.28, am = onda * (0.5 + R()), ton = 1 - tono / 2 + tono * R(), h = alto(p) * (0.55 + 0.9 * R()), pes = peso ? peso(p) : [...M.w[I[0]]], o = s.pes.length; let q = V.add(p, nn, -0.0012), g = V.uni(nn), ant = null, giro = (R() - 0.5) * 0.9;
    for (let j = 0; j <= seg; j++) {
      const v = j / seg, D = dir(q, g, R), lev = Math.pow(1 - v, 1.5) * 0.55; let d = V.uni([D[0] + g[0] * lev, D[1] + g[1] * lev - cae * v, D[2] + g[2] * lev]); const lado0 = V.uni(V.cruz(d, g)); if (am) d = V.uni(V.add(V.add(d, lado0, am * Math.sin(f1 + v * 5.5)), g, am * 0.45 * Math.sin(f2 + v * 6.5))); if (ant) d = V.uni(V.add(V.por(ant, 0.45), d, 0.55)); ant = d;
      let la = V.uni(V.cruz(d, g)); la = V.uni(V.add(la, g, giro * v)); const w = w0 * (plano ? 1 - v * v : (0.85 + 0.25 * Math.sin(v * 2.6)) * Math.pow(Math.max(0, 1 - v * v * v), 0.8)) + 0.00012, nl = V.uni(V.add(V.por(g, 1), V.cruz(la, d), 0.16)), c = ton * mix(0.72, 1.10, v), ao = mix(0.62, 1, smooth(0, 0.6, v));
      for (const e of [-1, 0, 1]) { const P = V.add(V.add(q, la, e * w), g, e ? -w * 0.34 : w * 0.22), N = V.uni(V.add(nl, la, e * 0.38)); s.pos.push(...P); s.nor.push(...N); s.col.push(c, c, c, ao); s.pes.push(pes); }
      if (j < seg) { q = V.add(q, d, L / seg); if (campo) { const di = campo(...q), G = gradiente(campo, ...q, 0.002), ob = h * Math.pow(Math.min(1, (j + 1) / seg * 1.6), 0.7); if (di < ob) q = V.add(q, G, ob - di); else if (!suelto && di > ob * 1.5) q = V.add(q, G, (ob * 1.5 - di) * 0.7); g = G; } }
    }
    for (let j = 0; j < seg; j++) for (let e = 0; e < 2; e++) { const a = o + j * 3 + e, b = a + 1, c = a + 3, d = a + 4; s.idx.push(a, b, c, b, d, c); }
    s.corte.push(s.idx.length);
  }
  return s;
}
// Aligera la base (viene de la malla subdividida) y prepara sus versiones media y lejana.
export function aligera(b, simplifica, t0, t2, t3) { const P = Float32Array.from(b.pos), N = Float32Array.from(b.nor), i0 = simplifica(Uint32Array.from(b.idx), P, N, t0, 0.0012), i2 = simplifica(i0, P, N, t2, 0.006), i3 = simplifica(i2, P, N, t3, 0.02), id = new Map(), s = { pos: [], nor: [], col: [], pes: [], idx: [], idxM: [], idxL: [] }; for (const [l, d] of [[i0, s.idx], [i2, s.idxM], [i3, s.idxL]]) for (const i of l) { if (!id.has(i)) { id.set(i, s.pes.length); for (let c = 0; c < 3; c++) { s.pos.push(b.pos[i * 3 + c]); s.nor.push(b.nor[i * 3 + c]); } for (let c = 0; c < 4; c++) s.col.push(b.col[i * 4 + c]); s.pes.push(b.pes[i]); } d.push(id.get(i)); } return s; }
// Une base y mechones; cada nivel lleva menos mechones y el lejano solo la base.
export function junta(piezas, fr = [1, 0.5, 0.16, 0]) {
  const s = { pos: [], nor: [], col: [], pes: [], idx: [], idx1: [], idx2: [], idx3: [] }, S = [s.idx, s.idx1, s.idx2, s.idx3];
  for (const q of piezas) { const o = s.pes.length, m = q.corte; for (const k of ['pos', 'nor', 'col', 'pes']) for (const v of q[k]) s[k].push(v); S.forEach((d, n) => { const l = m ? q.idx.slice(0, m.length > 2 ? m[Math.floor((m.length - 1) * fr[n])] : n < 3 ? q.idx.length : 0) : n > 2 && q.idxL ? q.idxL : n > 1 && q.idxM ? q.idxM : q.idx; for (const i of l) d.push(i + o); }); }
  return s;
}
