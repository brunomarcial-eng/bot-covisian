// Aligera y empaqueta las mallas de piel (salida de los .py de esta carpeta) en tools/base/piel.bin.gz
//   node tools/piel/compacta.mjs carpeta brazo:34000 cara_a:26000 …
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import { leePiel } from '../piel.mjs';
await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
const [, , dir, ...l] = process.argv, sal = new URL('../base/piel.bin.gz', import.meta.url), M = existsSync(sal) ? leePiel() : {};
for (const q of l) {
  const [nombre, tris] = q.split(':'), b = readFileSync(`${dir}/crudo_${nombre}.bin`), c = b.readUInt32LE(0), { n, t, ...extra } = JSON.parse(b.subarray(4, 4 + c)); let o = 4 + c;
  const f = (k) => { const a = new Float32Array(b.buffer.slice(b.byteOffset + o, b.byteOffset + o + n * k * 4)); o += n * k * 4; return a; }, pos = f(3), nor = f(3), uv = f(2), pes = f(4), col = f(4), idx = new Uint32Array(b.buffer.slice(b.byteOffset + o, b.byteOffset + o + t * 12)); o += t * 12; const hue = new Uint8Array(b.buffer.slice(b.byteOffset + o, b.byteOffset + o + n * 4));
  const at = new Float32Array(n * 5); for (let i = 0; i < n; i++) { at.set(nor.subarray(i * 3, i * 3 + 3), i * 5); at.set(uv.subarray(i * 2, i * 2 + 2), i * 5 + 3); }
  const [s, err] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, at, 5, [0.25, 0.25, 0.25, 0.4, 0.4], null, +tris * 3, 0.002, ['ErrorAbsolute']), u = Uint32Array.from(s), [mapa, m] = MeshoptEncoder.reorderMesh(u, true, true);
  const elige = (a, k) => { const r = new Float32Array(m * k); for (let i = 0; i < n; i++) if (mapa[i] !== 0xffffffff) for (let j = 0; j < k; j++) r[mapa[i] * k + j] = a[i * k + j]; return r; };
  M[nombre] = { extra, pos: elige(pos, 3), nor: elige(nor, 3), uv: elige(uv, 2), pes: elige(pes, 4), col: elige(col, 4), hue: Uint8Array.from(elige(hue, 4)), idx: u }; console.log(nombre, 'v', m, 't', u.length / 3, 'error mm', (err * 1000).toFixed(2));
}
const cab = [], B = []; let o = 0; const pon = (a) => { const p = o, b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), r = (4 - b.length % 4) % 4; B.push(b, Buffer.alloc(r)); o += b.length + r; return p; };
const planos = (a, k) => { const n = a.length / k, r = new a.constructor(a.length); for (let c = 0; c < k; c++) for (let i = 0; i < n; i++) r[c * n + i] = a[i * k + c]; return r; };
const difer = (a, k) => { const n = a.length / k; for (let c = 0; c < k; c++) for (let i = n - 1; i > 0; i--) a[c * n + i] -= a[c * n + i - 1]; return a; };
for (const [nombre, m] of Object.entries(M)) {
  const n = m.pos.length / 3, mn = [9, 9, 9], mx = [-9, -9, -9]; for (let i = 0; i < n * 3; i++) { mn[i % 3] = Math.min(mn[i % 3], m.pos[i]); mx[i % 3] = Math.max(mx[i % 3], m.pos[i]); }
  const q = (a, k, T, f) => pon(difer(planos(T.from(a, f), k), k));
  cab.push({ nombre, n, t: m.idx.length / 3, mn, mx, extra: m.extra, pos: q(m.pos, 3, Uint16Array, (v, i) => Math.round((v - mn[i % 3]) / (mx[i % 3] - mn[i % 3]) * 65535)), nor: q(m.nor, 3, Uint16Array, (v) => Math.round(v * 8191) + 8192), uv: q(m.uv, 2, Uint16Array, (v) => Math.round(Math.max(0, Math.min(1, v)) * 65535)), pes: q(m.pes, 4, Uint8Array, (v) => Math.round(v * 255)), col: q(m.col, 4, Uint8Array, (v) => Math.max(0, Math.min(255, Math.round(v * 127)))), hue: pon(planos(m.hue, 4)), idx: pon(difer(Uint32Array.from(m.idx), 1)) });
}
const J = Buffer.from(JSON.stringify(cab)), h = Buffer.alloc(4); h.writeUInt32LE(J.length); const z = gzipSync(Buffer.concat([h, J, ...B]), { level: 9 }); writeFileSync(sal, z); console.log('piel.bin.gz', (z.length / 1024).toFixed(0), 'KB');
