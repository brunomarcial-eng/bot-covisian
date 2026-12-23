// Movimiento humano real (ciclos, reposos y gestos): se descomprime al cargar y se lee a cualquier tiempo.
import { MOV } from '../datos/movimiento.js';
import { TAM, OFS } from './esqueleto.js';
import { limita } from '../nucleo/mates.js';

export const CLIP = {};
for (const k in MOV) {
  const m = MOV[k], b = atob(m.d), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  const q = new Int16Array(u.buffer), c = new Float32Array(q.length), me = new Float32Array(TAM); for (let i = 0; i < q.length; i++) { c[i] = q[i] / 8192; me[i % TAM] += c[i] / m.n; }
  CLIP[k] = { ...m, d: null, c, me, dur: m.fps ? (m.n - 1) / m.fps : 1 };
}
// Curva suave entre cuadros (Catmull-Rom). x en cuadros; bucle: el final empalma con el principio.
export function lee(sal, m, x, bucle = false) {
  const n = m.n, c = m.c; if (bucle) { x %= n; if (x < 0) x += n; } else x = limita(x, 0, n - 1);
  const i = Math.floor(x), u = x - i, f = bucle ? (j) => ((j % n) + n) % n : (j) => (j < 0 ? 0 : j > n - 1 ? n - 1 : j), a = f(i - 1) * TAM, b = f(i) * TAM, d = f(i + 1) * TAM, e = f(i + 2) * TAM;
  const u2 = u * u, u3 = u2 * u, A = -0.5 * u3 + u2 - 0.5 * u, B = 1.5 * u3 - 2.5 * u2 + 1, D = -1.5 * u3 + 2 * u2 + 0.5 * u, E = 0.5 * u3 - 0.5 * u2;
  for (let k = 0; k < TAM; k++) sal[k] = c[a + k] * A + c[b + k] * B + c[d + k] * D + c[e + k] * E; return sal;
}
// Izquierda por derecha
export function refleja(s, q) {
  const O = OFS, par = (a, b, g) => { a = O[a]; b = O[b]; for (let k = 0; k < g.length; k++) { const x = q[a + k], y = q[b + k]; s[a + k] = y * g[k]; s[b + k] = x * g[k]; } }, W = [-1, 1, 1], U = [1, -1], N = [-1]; if (s !== q) s.set(q);
  s[O.cad] = -q[O.cad]; for (const k of ['cr', 'er', 'pr', 'kr', 'hr']) { s[O[k] + 1] = -q[O[k] + 1]; s[O[k] + 2] = -q[O[k] + 2]; } par('mi', 'md', W); par('wi', 'wd', W); par('pi', 'pd', W); par('ti', 'td', W); par('ri', 'rd', U); par('qi', 'qd', N); const h = q[O.ho]; s[O.ho] = q[O.ho + 1]; s[O.ho + 1] = h; return s;
}
// Tabla de un pie (13 tramos de apoyo o de vuelo)
export const tabla = (T, u, k) => { const x = limita(u) * 12, i = Math.min(11, Math.floor(x)); return T[i][k] + (T[i + 1][k] - T[i][k]) * (x - i); };
// Tiempo del juego -> tiempo del clip, sin escalones: pasa por cada marca y nunca retrocede.
export function tiempo(M, t) {
  if (!M.g) { const n = M.length, h = [], d = []; for (let i = 0; i < n - 1; i++) { h.push(M[i + 1][0] - M[i][0]); d.push((M[i + 1][1] - M[i][1]) / h[i]); } M.g = M.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]))); }
  const n = M.length; if (t <= M[0][0]) return M[0][1]; if (t >= M[n - 1][0]) return M[n - 1][1]; let i = 0; while (t > M[i + 1][0]) i++; const h = M[i + 1][0] - M[i][0], u = (t - M[i][0]) / h, u2 = u * u, u3 = u2 * u; return M[i][1] * (2 * u3 - 3 * u2 + 1) + M.g[i] * h * (u3 - 2 * u2 + u) + M[i + 1][1] * (3 * u2 - 2 * u3) + M.g[i + 1] * h * (u3 - u2);
}
export const alReves = (M, y) => { let a = M[0][0], b = M[M.length - 1][0]; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (tiempo(M, c) < y) a = c; else b = c; } return (a + b) / 2; };
