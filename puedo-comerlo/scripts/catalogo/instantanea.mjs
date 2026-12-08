// Saca del catálogo compartido (Supabase) la «instantánea» que los móviles se descargan una vez para consultar
// códigos de barras sin cobertura, y apunta su carpeta en src/config.js.
//
// Uso:  node scripts/catalogo/instantanea.mjs            → catalogo/es-AAAAMMDD/{indice.json, 000.json.gz, …}
//
// Se ejecuta después de carga.mjs (cada ~6 meses). Solo lee, con la clave publicable. Borra las instantáneas
// anteriores de catalogo/.

import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUPABASE_URL, SUPABASE_KEY } from '../../src/config.js';
import { COLUMNAS } from '../../src/capture/catalogo.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const POR_PARTE = 4000;
const PAGINA = 1000;

const hoy = new Date().toISOString().slice(0, 10).replace(/-/g, '');
const nombre = `catalogo/es-${hoy}`;
const dir = path.join(ROOT, nombre);

async function pagina(cursor) {
  const q = new URLSearchParams({
    select: [...COLUMNAS, 'actualizado'].join(','),
    borrado: 'is.false',
    order: 'actualizado.asc,codigo.asc',
    limit: String(PAGINA),
  });
  if (cursor) q.set('or', `(actualizado.gt."${cursor.a}",and(actualizado.eq."${cursor.a}",codigo.gt."${cursor.c}"))`);
  for (let intento = 1; ; intento++) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/productos?${q}`, { headers: { apikey: SUPABASE_KEY } });
    if (res.ok) return res.json();
    if (intento >= 5 || res.status < 500) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
    await new Promise((r) => setTimeout(r, 1000 * intento));
  }
}

const filas = [];
let cursor = null;
for (;;) {
  const page = await pagina(cursor);
  for (const f of page) filas.push(COLUMNAS.map((c) => (Array.isArray(f[c]) && !f[c].length) || f[c] === '' ? null : f[c]));
  if (page.length) cursor = { a: page.at(-1).actualizado, c: page.at(-1).codigo };
  process.stdout.write(`\r${filas.length} productos…`);
  if (page.length < PAGINA) break;
}
process.stdout.write('\n');
if (!filas.length) throw new Error('El catálogo está vacío.');
// Lo que acabe en null al final de una fila sobra.
for (const f of filas) while (f.length && f.at(-1) == null) f.pop();

for (const e of await readdir(path.join(ROOT, 'catalogo')).catch(() => [])) {
  if (e.startsWith('es-')) await rm(path.join(ROOT, 'catalogo', e), { recursive: true });
}
await mkdir(dir, { recursive: true });
const partes = Math.ceil(filas.length / POR_PARTE);
let bytes = 0;
for (let i = 0; i < partes; i++) {
  const gz = gzipSync(JSON.stringify(filas.slice(i * POR_PARTE, (i + 1) * POR_PARTE)), { level: 9 });
  bytes += gz.length;
  await writeFile(path.join(dir, `${String(i).padStart(3, '0')}.json.gz`), gz);
}
await writeFile(
  path.join(dir, 'indice.json'),
  JSON.stringify({ nombre, total: filas.length, partes, columnas: COLUMNAS, cursor }, null, 1) + '\n',
);

const cfgPath = path.join(ROOT, 'src/config.js');
const cfg = await readFile(cfgPath, 'utf8');
await writeFile(cfgPath, cfg.replace(/export const CATALOGO_INSTANTANEA = [^;]*;/, `export const CATALOGO_INSTANTANEA = '${nombre}';`));
console.log(`${nombre}: ${filas.length} productos en ${partes} partes, ${(bytes / 1e6).toFixed(1)} MB comprimidos.`);
console.log('Recuerda: node scripts/sw.mjs (la versión de la app cambia con config.js).');
