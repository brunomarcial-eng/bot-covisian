// Lee tools/base/piel.bin.gz: brazos, manos y caras esculpidos sobre el modelo anatómico MHR (ver tools/piel/)
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
export function leePiel() {
  const b = gunzipSync(readFileSync(new URL('./base/piel.bin.gz', import.meta.url))), l = b.readUInt32LE(0), cab = JSON.parse(b.subarray(4, 4 + l)), o = 4 + l, sal = {};
  for (const c of cab) {
    const lee = (p, k, T) => { const a = new T(b.buffer.slice(b.byteOffset + o + p, b.byteOffset + o + p + c.n * k * T.BYTES_PER_ELEMENT)), r = new T(a.length); for (let j = 0; j < k; j++) for (let i = 0; i < c.n; i++) r[i * k + j] = a[j * c.n + i]; return r; };
    const suma = (p, k, T) => { const a = lee(p, k, T); for (let i = k; i < a.length; i++) a[i] += a[i - k]; return a; };
    const idx = new Uint32Array(b.buffer.slice(b.byteOffset + o + c.idx, b.byteOffset + o + c.idx + c.t * 12)); for (let i = 1; i < idx.length; i++) idx[i] += idx[i - 1];
    sal[c.nombre] = { extra: c.extra, pos: Float32Array.from(suma(c.pos, 3, Uint16Array), (v, i) => c.mn[i % 3] + v / 65535 * (c.mx[i % 3] - c.mn[i % 3])), nor: Float32Array.from(suma(c.nor, 3, Uint16Array), (v) => (v - 8192) / 8191), uv: Float32Array.from(suma(c.uv, 2, Uint16Array), (v) => v / 65535), pes: Float32Array.from(suma(c.pes, 4, Uint8Array), (v) => v / 255), col: Float32Array.from(suma(c.col, 4, Uint8Array), (v) => v / 127), hue: lee(c.hue, 4, Uint8Array), idx };
  }
  return sal;
}
