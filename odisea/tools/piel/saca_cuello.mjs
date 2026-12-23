// Cabeza y cuello del cuerpo base del juego, para que las caras nuevas encajen con cascos y ropa
import { writeFileSync } from 'node:fs';
const T=new URL('../', import.meta.url).href; const { forma, postura, CARAS: MALLA, PESOS, H, V, subdivide, recorta, triangula, normales, hueso } = await import(T+'humano.mjs'); const { CARAS } = await import(T+'caras.mjs');
const p = postura(forma(CARAS.a)); let m = recorta({ p, w: PESOS, c: MALLA.body }, (x, y, z) => y > 1.33 && Math.abs(x) < 0.21); m = subdivide(subdivide(m)); const tri = triangula(m.c), n = normales(m.p, tri), nv = m.p.length / 3;
const w = new Float32Array(nv * 27); m.w.forEach((q, i) => { for (const [h, v] of q) if (h < 27) w[i * 27 + h] = v; });
const h = Buffer.from(JSON.stringify({ n: nv, t: tri.length / 3, H, ojo: hueso(p, 'eye.L'), jaw: hueso(p, 'jaw') })); const l = Buffer.alloc(4); l.writeUInt32LE(h.length);
writeFileSync('cuello.bin', Buffer.concat([l, h, Buffer.from(Float32Array.from(m.p).buffer), Buffer.from(Float32Array.from(n).buffer), Buffer.from(w.buffer), Buffer.from(Uint32Array.from(tri).buffer)])); console.log(nv, tri.length / 3, H, hueso(p, 'eye.L'), hueso(p, 'jaw'));
