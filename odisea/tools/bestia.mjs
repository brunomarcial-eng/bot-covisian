// Taller común de los animales: de volúmenes (funciones de distancia) a malla con huesos y tres niveles de detalle.
// Lo usan los animales a partir del jabalí; el caballo (corcel.mjs) tiene el suyo propio.
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'meshoptimizer';
import { clamp, gradiente, mallar } from './sdf.mjs';
await MeshoptSimplifier.ready;
const hyp = Math.hypot;
// Curva suave que pasa por los puntos [[t, v], …]
export const curva = (l) => (t) => { if (t <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (t < l[i][0]) { const [a, p] = l[i - 1], [b, q] = l[i], h = b - a, k = (t - a) / h, m0 = i > 1 ? (q - l[i - 2][1]) / (b - l[i - 2][0]) * h : q - p, m1 = i < l.length - 1 ? (l[i + 1][1] - p) / (l[i + 1][0] - a) * h : q - p, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * p + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * q + (k3 - k2) * m1; } return l[l.length - 1][1]; };
export const seg = (p, a, b) => { const d = [0, 1, 2].map((i) => b[i] - a[i]), L = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-9, t = clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / L, 0, 1); return hyp(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t, p[2] - a[2] - d[2] * t); };
// partes: { k, f, paso, tris: [a, b, c], mn, mx, g?, ea? } · color(k, p, n) → [r, g, b] · pesos(x, y, z, k) → [[hueso, peso], …]
// pelo(mallas) → [{ base, lados: [[p, n, tono]…], tri, nivel }]: hojas sueltas que se añaden a la malla, con el peso de su raíz
// horma (cuadrupedo.mjs): retoque final de proporciones, con la malla ya hecha: agranda la cabeza y da bulto a los músculos
export function esculpe({ partes, todo, color, pesos, H, pelo, nombre, salida, horma, trio }) {
  const triples = []; // trozos de la malla que se repiten en las otras dos cabezas
  const L = []; for (const { k, f, paso, tris, mn, mx, g = f, ea = 0.004, trio: tr } of partes) {
    const m = mallar(f, mn, mx, paso), n = m.pos.length / 3, nor = new Float32Array(n * 3); for (let i = 0; i < n; i++) nor.set(gradiente(g, m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2], paso * 0.6), i * 3);
    const sim = (ind, t, e) => (t ? MeshoptSimplifier.simplifyWithAttributes(ind, m.pos, 3, nor, 3, [0.25, 0.25, 0.25], null, t * 3, e, ['ErrorAbsolute'])[0] : new Uint32Array(0)), a = sim(m.tri, tris[0], ea), b = sim(a, tris[1], 0.02), c = sim(b, tris[2], 0.05); L.push({ k, pos: m.pos, nor, t: [a, b, c], tr }); console.log(k, 'v', n, 'niveles', a.length / 3, b.length / 3, c.length / 3);
  }
  const pos = [], nor = [], col = [], wi = [], ww = [], T = [[], [], []], q8 = (v) => clamp(v * 255, 0, 255);
  const pesa = (w) => { const s = w.reduce((x, y) => x + y[1], 0); for (let e = 0; e < 4; e++) { wi.push(w[e]?.[0] ?? 0); ww.push(w[e] ? Math.round(w[e][1] / s * 255) : 0); } let z = ww.length - 4; const f = 255 - (ww[z] + ww[z + 1] + ww[z + 2] + ww[z + 3]); for (let e = 1, z0 = z; e < 4; e++) if (ww[z0 + e] > ww[z]) z = z0 + e; ww[z] += f; /* lo que falta, al que más pesa: nunca queda negativo */ };
  for (const q of L) { const mapa = new Map(), v0 = pos.length / 3; q.t.forEach((l, n) => { for (const i of l) { let j = mapa.get(i); if (j === undefined) { j = pos.length / 3; mapa.set(i, j); const p = [q.pos[i * 3], q.pos[i * 3 + 1], q.pos[i * 3 + 2]], g = [q.nor[i * 3], q.nor[i * 3 + 1], q.nor[i * 3 + 2]]; pos.push(...p); nor.push(...g);
    let o = 0, pt = 0; for (const [d, k] of [[0.015, 0.7], [0.04, 1], [0.09, 0.9], [0.18, 0.6]]) { o += k * clamp(1 - todo(p[0] + g[0] * d, p[1] + g[1] * d, p[2] + g[2] * d) / d, 0, 1.2); pt += k; } const c = color(q.k, p, g); col.push(clamp(c[0] * 128, 0, 255), q8(c[1]), q8(c[2]), q8(clamp(1 - 0.9 * o / pt, 0.12, 1))); pesa(pesos(...p, q.k)); } T[n].push(j); } }); if (q.tr) triples.push([v0, pos.length / 3]); }
  const piel = pos.length / 3; for (const h of pelo?.(L) || []) { const o = pos.length / 3; if (h.trio) { const u = triples[triples.length - 1]; if (u && u[1] === o) u[1] = o + h.lados.length; else triples.push([o, o + h.lados.length]); } const w = h.w ? null : pesos(...h.base, h.k ?? 0); let q = 0; for (const [p, n, c, ao] of h.lados) { pos.push(...p); nor.push(...n); col.push(clamp(c[0] * 128, 0, 255), q8(c[1]), q8(h.m ?? 0), q8(ao)); pesa(w || h.w[q++]); } for (let e = 0; e <= h.nivel; e++) for (const i of h.tri) T[e].push(o + i); }
  if (horma) { for (let i = 0; i < pos.length; i += 3) { const r = i < piel * 3 ? horma.punto(pos.slice(i, i + 3), nor.slice(i, i + 3)) : horma.hoja(pos.slice(i, i + 3), nor.slice(i, i + 3)); for (let e = 0; e < 3; e++) { pos[i + e] = r.p[e]; nor[i + e] = r.n[e]; } } H = H.map(([p, a, q]) => [horma.cab(p), a, q]); }
  if (trio) for (const s of [1, -1]) { const b = trio.base + (s > 0 ? 0 : 6); trio.nu.forEach((i, j) => { const a = trio.nu.indexOf(H[i][1]); H.push([trio.ida(...H[i][0], s), a < 0 ? H[i][1] : b + a, null]); }); }
  const n = pos.length / 3; console.log('total v', n, 't', T.map((t) => t.length / 3).join(' ')); if (n > 65535) throw new Error('demasiados vértices');
  const bl = []; let desp = 0; const escribe = (b) => { const o = desp; bl.push(Buffer.from(b)); desp += b.length; return o; };
  const delta = (a, c, dos) => { const m = a.length / c, out = new Uint8Array(a.length * (dos ? 2 : 1)); for (let k = 0; k < c; k++) for (let i = 0, ant = 0; i < m; i++) { const v = a[i * c + k], d = v - ant, q = k * m + i; ant = v; if (dos) { const s = d << 16 >> 16, z = ((s << 1) ^ (s >> 31)) & 0xffff; out[q] = z & 255; out[a.length + q] = z >> 8; } else out[q] = d & 255; } return out; };
  const mn = [0, 1, 2].map((c) => pos.reduce((a, v, i) => (i % 3 === c ? Math.min(a, v) : a), 9)), mx = [0, 1, 2].map((c) => pos.reduce((a, v, i) => (i % 3 === c ? Math.max(a, v) : a), -9));
  const e = { v: n, min: mn, max: mx, p: escribe(delta(pos.map((v, i) => Math.round((v - mn[i % 3]) / (mx[i % 3] - mn[i % 3]) * 65535)), 3, true)), no: escribe(delta(nor.map((v) => Math.round(clamp(v, -1, 1) * 1023) + 1023), 3, true)), c: escribe(delta(col.map(Math.round), 4)), i: escribe(delta(wi, 4)), w: escribe(delta(ww, 4)), t: T.map((t) => t.length), k: T.map((t) => escribe(delta(t, 1, true))) };
  const r5 = (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(5) : v), z = gzipSync(Buffer.concat(bl), { level: 9 });
  writeFileSync(new URL(salida, import.meta.url), `// Generado por tools/${nombre}.mjs. No editar a mano.\nexport const MALLA = ${JSON.stringify(e, r5)};\nexport const HUESOS = ${JSON.stringify(H.map(([p, a]) => [...p, a]), r5)};\nexport const BIN = '${z.toString('base64')}';\n${trio ? `export const TRIO = ${JSON.stringify({ ...trio.datos, r: triples, h: trio.nu, base: trio.base })};\n` : ''}`); console.log('KB', Math.round(z.length / 1024 * 1.33));
}
