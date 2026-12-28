// Piezas comunes para esculpir animales de cuatro patas con tools/bestia.mjs: sistema de la cabeza, patas, pesos y pelo suelto.
import { clamp, mix, smooth, smin, capsula, gradiente, fbm } from './sdf.mjs';
import { seg } from './bestia.mjs';
export const hyp = Math.hypot;
export const uni = (a) => { const l = hyp(...a) || 1; return a.map((v) => v / l); }, pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dados = (s) => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
// La cabeza se esculpe en su propio sistema: u baja de la nuca al morro, v sale por la frente y x es el lado
// chato [desde, cuánto]: acorta el hocico a partir de esa u sin tocar nada de lo esculpido (dientes, boca, huesos y pelo van detrás)
export const achata = ([a, k], w = 0.05) => { const h = (u) => { const t = u - a; return u + (k - 1) * (t <= 0 ? 0 : t < w ? t * t / (2 * w) : t - w / 2); }; return { h, inv: (m) => { let lo = Math.min(m, a), hi = Math.max(m, a); for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; if (h(c) < m) lo = c; else hi = c; } return m <= a ? m : (lo + hi) / 2; } }; };
export const sistema = (OY, OZ, baja, chato = null) => { const { h, inv } = chato ? achata(chato) : { h: (u) => u, inv: (u) => u }; const S0 = Math.sin(baja), C0 = Math.cos(baja); return { S0, C0, U: (y, z) => h((z - OZ) * C0 - (y - OY) * S0), W: (y, z) => (y - OY) * C0 + (z - OZ) * S0, YZ: (m, v) => { const u = inv(m); return [OY - S0 * u + C0 * v, OZ + C0 * u + S0 * v]; } }; };
export const elip = (cx, cu, cv, rx, ru, rv, g = 0) => { const c = Math.cos(g), s = Math.sin(g); return (x, u, v) => { const du = u - cu, dv = v - cv, a = (x - cx) / rx, b = (du * c + dv * s) / ru, e = (-du * s + dv * c) / rv, k = Math.sqrt(a * a + b * b + e * e), k1 = Math.sqrt((a / rx) ** 2 + (b / ru) ** 2 + (e / rv) ** 2); return k1 < 1e-9 ? -Math.min(rx, ru, rv) : k * (k - 1) / k1; }; };
export const perfil = (F, Q, A, u0, u1, n = 2.25) => (x, u, v) => { const uu = clamp(u, u0, u1), a = F(uu), b = Q(uu), h = (a - b) / 2, c = (a + b) / 2, an = A(uu), k = Math.pow(Math.pow(Math.abs(x / an), n) + Math.pow(Math.abs((v - c) / h), n), 1 / n), r = hyp(x, v - c); return k > 1e-3 ? r * (1 - 1 / k) : -an; };
export const pata = (l) => (x, y, z) => { let d = 1e9; for (const [a, b, ra, rb, k] of l) { const e = capsula(a, b, ra, rb)(x, y, z); d = d > 1e8 ? e : smin(d, e, k ?? 0.03); } return d; };
// Huesos comunes a todos: cadera, pecho, cuello (2), cabeza, cola (2) y cuatro patas de cuatro tramos
export function huesos({ cadera, pecho, cuello, cabeza, cola, del, tras, mas }) {
  const H = [[cadera[0], -1, cadera[1]], [pecho[0], 0, pecho[1]], [cuello[0], 1, cuello[1]], [cuello[1], 2, cabeza[0]], [cabeza[0], 3, cabeza[1]], [cola[0], 0, cola[1]], [cola[1], 5, cola[2]]];
  for (const [P, pa] of [[del, 1], [tras, 0]]) for (const s of [1, -1]) for (let k = 0; k < 4; k++) H.push([[s * P[k][0], P[k][1], P[k][2]], k ? H.length - 1 : pa, [s * P[k + 1][0], P[k + 1][1], P[k + 1][2]]]);
  return [...H, ...mas];
}
export function repartePesos({ H, RAD, U, W, del, tras, ancho = 0.10, cuello = [0.35, 0.36] }) {
  const alto = Math.max(del[1][1], tras[1][1]) - 0.03, mid = Math.max(del[2][1], tras[2][1]) + 0.075;
  return (x, y, z) => {
    const p = [x, y, z]; let w = H.slice(0, 23).map(([a, , b], i) => { if (i === 4 || i === 5 || i === 6) return 0; if (i >= 7) { const izq = (i - 7) % 8 < 4; if ((izq ? x : -x) < (y > alto ? 0 : -0.02)) return 0; } const d = Math.max(0, seg(p, a, b) - RAD[i] * 0.85), raiz = i >= 7 && (i - 7) % 4 === 0, s = raiz ? 0.055 : i >= 7 ? 0.022 : i < 2 ? ancho : 0.060; return Math.exp(-((d / s) ** 2)) * (i >= 7 && y > mid ? smooth(RAD[i] * 1.8, RAD[i] * 1.05, seg(p, a, b)) : 1) * (raiz ? 0.9 * smooth(H[i][0][1] + 0.14, H[i][0][1] - 0.04, y) : 1); });
    if (y < mid) for (let i = 0; i < 7; i++) w[i] = 0;
    for (const [i, h] of [[9, del[2][1]], [13, del[2][1]], [17, tras[2][1]], [21, tras[2][1]], [10, del[3][1]], [14, del[3][1]], [18, tras[3][1]], [22, tras[3][1]]]) { if (w[i] + w[i - 1] < 1e-6) continue; const s = w[i] + w[i - 1], t = smooth(h + 0.022, h - 0.022, y); if (y < h + 0.070) { w[i] = s * t; w[i - 1] = s * (1 - t); } }
    if (z > cuello[1] && y > cuello[0]) { const u = U(y, z), v = W(y, z), t = smooth(-0.075, 0.020, u - 0.10 * smooth(-0.02, -0.16, v)), s = w.reduce((a, b) => a + b, 0); w = w.map((q, i) => (i === 4 ? t : s > 1e-9 ? q / s * (1 - t) : i === 3 ? 1 - t : 0)); }
    const s = Math.max(...w); if (s > 1e-12) w = w.map((v) => v / s); let q = w.map((v, i) => [i, v]).filter((v) => v[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4); if (!q.length) { let b = 0, bd = 1e9; H.slice(0, 23).forEach(([a, , c], i) => { const d = seg(p, a, c); if (d < bd) { bd = d; b = i; } }); q = [[b, 1]]; } return q;
  };
}
// Mechones y pelos sueltos: hojas finas que nacen en la piel. elige(p, n, azar) → { largo, ancho, alza, flujo, tono } o null
export function siembra({ capa, f, cuantos, azar, elige, k = 0 }) {
  const T = capa.t[0], ar = [], out = []; let s = 0; const P = (j) => [capa.pos[j * 3], capa.pos[j * 3 + 1], capa.pos[j * 3 + 2]]; for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [P(T[i]), P(T[i + 1]), P(T[i + 2])]; s += hyp(...cruz(b.map((v, q) => v - a[q]), c.map((v, q) => v - a[q]))) / 2; ar.push(s); }
  for (let v = 0; v < cuantos * 8 && out.length < cuantos; v++) {
    const r = azar() * s; let i = 0, j = ar.length - 1; while (i < j) { const m = (i + j) >> 1; if (ar[m] < r) i = m + 1; else j = m; } let a = azar(), b = azar(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const q = [0, 1, 2].map((e) => P(T[i * 3 + e])), p = [0, 1, 2].map((e) => q[0][e] * (1 - a - b) + q[1][e] * a + q[2][e] * b), n = gradiente(f, ...p, 0.006), o = elige(p, n, azar); if (!o) continue;
    const e = pto(o.flujo, n); let h = uni(o.flujo.map((v, i) => v - n[i] * e)); const l0 = uni(cruz(n, h)), g = (azar() - 0.5) * (o.lio ?? 0.7); h = uni(h.map((v, i) => v + l0[i] * g)); const lado = uni(cruz(n, h)), L = o.largo * 0.5, w = o.ancho / 2, m = p.map((v, i) => v + (h[i] + n[i] * o.alza) * L), fi = m.map((v, i) => v + (h[i] * 1.05 + n[i] * o.alza * (o.riza ?? 0.35) + (i === 1 ? -(o.cae ?? 0.12) : 0)) * L), no = uni(n.map((v, i) => v + h[i] * 0.25)), ba = p.map((v, i) => v - n[i] * 0.004), [t, d] = o.tono, x = (c, k) => c.map((v, i) => v + lado[i] * w * k);
    out.push({ base: p, k, nivel: out.length % 5 === 0 ? 1 : 0, tri: [0, 1, 2, 1, 3, 2, 2, 3, 4], lados: [[x(ba, -0.4), no, [t * 0.84, d], 0.62], [x(ba, 0.4), no, [t * 0.84, d], 0.62], [x(m, -0.72), no, [t, d], 0.76], [x(m, 0.72), no, [t, d], 0.76], [fi, no, [t * 1.25, Math.min(1, d + 0.15)], 0.88]] });
  }
  return out;
}
// La horma: proporciones y musculatura que se dan al final, sobre la malla ya esculpida.
// cabeza: { u: [desde, hasta], v: [desde, hasta], z, largo, alto, ancho } · masas: [[centro, radios, cuánto], …], a los dos lados · surco: hondura de las vetas del músculo
export function horma({ U, W, YZ, u: [u0, u1] = [-0.06, 0.05], v: [v0, v1] = [-0.36, -0.20], z: z0 = 0.4, largo = 1, alto = 1, ancho = 1, masas = [], surco = 0 }) {
  const cab = ([x, y, z]) => { if (z < z0) return [x, y, z]; const u = U(y, z), v = W(y, z), t = smooth(u0, u1, u) * smooth(v0, v1, v); if (t <= 0) return [x, y, z]; const [Y, Z] = YZ(u, v), [Y1, Z1] = YZ(u + (u - u0) * (largo - 1) * t, v * (1 + (alto - 1) * t)); return [x * (1 + (ancho - 1) * t), y + Y1 - Y, z + Z1 - Z]; };
  const hincha = ([x, y, z]) => { const a = Math.abs(x); let d = 0; for (const [c, r, k] of masas) d += k * Math.exp(-(((a - c[0]) / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2 + ((z - c[2]) / r[2]) ** 2)); if (surco) d += surco * smooth(0.02, 0.05, a) * fbm(a * 9, y * 7.5, z * 11, 2); return d; };
  const F = (p, n) => { const d = hincha(p); return cab(p.map((v, i) => v + n[i] * d)); };
  const punto = (p, n) => { const a = uni(cruz(Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], n)), b = cruz(n, a), e = 0.004, q = F(p, n), s = (t) => { const A = F(p.map((v, i) => v + t[i] * e), n), B = F(p.map((v, i) => v - t[i] * e), n); return A.map((v, i) => v - B[i]); }, m = uni(cruz(s(a), s(b))); return { p: q, n: pto(m, n) < 0 ? m.map((v) => -v) : m }; };
  return { cab, punto, hoja: (p, n) => ({ p: F(p, n), n }), ojo: ([x, y, z, r]) => [...cab([x, y, z]), r * Math.cbrt(largo * alto * ancho)] };
}
void mix;
