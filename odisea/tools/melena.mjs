// Peinador de melenas: tiras de pelo anchas y curvas que nacen en un volumen, se despegan un poco y caen por él en capas, como tejas.
// La hebra fina no es malla: la dibuja el material (src/personajes/melena.js) con lo ancho y lo largo de cada tira.
import { clamp, mix, smooth, gradiente, fbm } from './sdf.mjs';
import { uni, pto, cruz } from './cuadrupedo.mjs';
const hyp = Math.hypot, mas = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
export const azar = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// capa: malla donde nacen · campo: volumen por el que resbalan · rumbo(p, g): peinado
// elige(p, g, R) → null o { largo, ancho, alto (cuánto se separa), raiz (0..1 tono), punta (0..1 tono), claro, riza, suelta, nivel }
export function peina({ clase = 128, capa, campo, rumbo, n, seg = 6, elige, k, pesa, semilla = 1, junto = 0.75, minimo = -0.004 }) {
  const R = azar(semilla), T = capa.t[0], P = (j) => [capa.pos[j * 3], capa.pos[j * 3 + 1], capa.pos[j * 3 + 2]], ar = []; let S = 0; for (let i = 0; i < T.length; i += 3) { const a = P(T[i]), b = P(T[i + 1]), c = P(T[i + 2]); S += hyp(...cruz(mas(b, a, -1), mas(c, a, -1))) / 2; ar.push(S); }
  const cand = []; for (let i = 0; i < n * 26; i++) { const r = R() * S; let lo = 0, hi = ar.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (ar[m] < r) lo = m + 1; else hi = m; } let a = R(), b = R(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const q = [0, 1, 2].map((e) => P(T[lo * 3 + e])), p = [0, 1, 2].map((e) => q[0][e] * (1 - a - b) + q[1][e] * a + q[2][e] * b), g = gradiente(campo, ...p, 0.006), o = elige(p, g, R); if (o) cand.push([p, g, o]); }
  if (!cand.length) throw new Error('sin raíces'); // raíces repartidas: ninguna pegada a otra
  const area = S * cand.length / (n * 26), sep = Math.sqrt(area / n) * junto, C = new Map(), cl = (p) => p.map((v) => Math.floor(v / sep)), out = [];
  const libre = (p) => { const [a, b, c] = cl(p); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) for (const q of C.get(`${a + i},${b + j},${c + l}`) || []) if (hyp(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < sep) return false; return true; };
  for (const [p, g0, o] of cand) {
    if (out.length >= n) break; if (!libre(p)) continue; { const q = cl(p).join(','); C.has(q) ? C.get(q).push(p) : C.set(q, [p]); }
    const no = (f, z) => fbm(p[0] * f + z, p[1] * f, p[2] * f - z, 2), fase = no(14, 5) * 5 + R() * 0.9, tuer = no(9, 2) * 1.1 + (R() - 0.5) * (o.suelta ?? 0.5), rolar = (R() - 0.5) * (o.rola ?? 0.9), se = Math.floor(R() * 255), hr = R();
    let q = mas(p, g0, -0.010), g = g0, d = null; const lados = [], pasos = [];
    for (let j = 0; j <= seg; j++) {
      const v = j / seg; let D = rumbo(q, g, v); D = uni(mas(D, g, -pto(D, g) * (1 - 0.8 * smooth(-0.35, -0.85, g[1])))); const l0 = uni(cruz(g, D)), an = tuer * (0.35 + 0.65 * v) + (o.riza ?? 0.35) * Math.sin(fase + v * 4.6) * smooth(0, 0.35, v); D = uni(mas(D.map((e) => e * Math.cos(an)), l0, Math.sin(an))); d = d ? uni(mas(d.map((e) => e * 0.40), D, 0.60)) : uni(mas(D, g, 0.55)); pasos.push([q, d, g, v]);
      if (j < seg) { q = mas(q, d, o.largo / seg); const di = campo(...q), G = gradiente(campo, ...q, 0.006), v2 = (j + 1) / seg, ob = mix(-0.006, o.alto * (0.45 + 0.85 * hr), smooth(0, 0.40, v2)) + (o.vuela ?? 0.012) * v2 * v2 * hr; q = mas(q, G, clamp(ob - di, minimo, o.largo * 0.16)); g = uni(mas(g.map((e) => e * 0.35), G, 0.65)); }
    }
    for (const [q1, d1, g1, v] of pasos) { const la0 = uni(cruz(d1, g1)), la = uni(mas(la0.map((e) => e * Math.cos(rolar)), g1, Math.sin(rolar))), w = o.ancho * 0.5 * mix(0.62, 1, smooth(0, 0.30, v)) * mix(1, 0.50, smooth(0.55, 1, v)), t = mix(o.raiz, o.punta, smooth(0.05, 0.85, v)), ao = mix(clase > 140 ? 0.85 : 0.42, 1, smooth(0.0, 0.55, v)) * mix(0.72, 1, hr); for (const e of [-1, 1]) { const pt = mas(q1, la, e * w); lados.push([pt, uni(mas(g1, la, e * 0.38)), [o.claro ?? 1, clamp(t, 0, 1)], ao, e * 0.5 + 0.5, v]); } }
    const tri = []; for (let j = 0; j < seg; j++) { const a = j * 2; tri.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    out.push({ base: p, k, m: k / 4, nivel: o.nivel ?? (R() < 0.42 ? 1 : 0), tri, lados, se, ti: clase, w: lados.map((l) => pesa(...l[0], p)) });
  }
  return out;
}
// Bigotes: cintas finísimas que salen del belfo, se abren y caen en arco
export function bigotes(L, { largo, ancho, k, hueso }) { return L.map(([p, d, f]) => { const N = 6, lados = [], tri = []; let q = p, e = uni(d); for (let j = 0; j <= N; j++) { const v = j / N, la = uni(cruz(e, [0, 0.3, 1])), w = ancho * (1 - 0.85 * v); for (const s of [-1, 1]) lados.push([mas(q, la, s * w), [0, 0.6, 0.8], [1, 0.9], 1, s * 0.5 + 0.5, v]); q = mas(q, e, largo * f / N); e = uni([e[0] * 1.0, e[1] - 0.10, e[2] - 0.13]); if (j < N) { const a = j * 2; tri.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } return { base: p, k, m: k / 4, nivel: 0, tri, lados, se: 0, ti: 255, w: lados.map(() => [[hueso, 1]]) }; }); }
