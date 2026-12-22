// Utilidades matemáticas compartidas.
export const TAU = Math.PI * 2;
export const limita = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mezcla = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, x) => { const t = limita((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Aproximación exponencial independiente de los fotogramas.
export const acerca = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
export const difAng = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const acercaAng = (a, b, k, dt) => a + difAng(a, b) * (1 - Math.exp(-k * dt));
// Azar con semilla: el mundo sale siempre igual.
export function azar(semilla) {
  let s = semilla >>> 0;
  const f = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.entre = (a, b) => a + (b - a) * f();
  f.elige = (l) => l[Math.floor(f() * l.length)];
  return f;
}
// Ruido de valor 1D suave, para parpadeos y temblores.
const h1 = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export const ruido1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h1(i) * (1 - u) + h1(i + 1) * u; };
