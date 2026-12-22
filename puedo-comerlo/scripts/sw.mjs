// Escribe en sw.js la lista de archivos que el móvil guarda para funcionar sin cobertura y una versión que
// cambia con su contenido (así cada publicación renueva lo guardado).
//
//   node scripts/sw.mjs          → actualiza sw.js
//   node scripts/sw.mjs --check  → sale con código 1 si sw.js no está al día (lo usa la prueba)

import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT_FILES = [
  'index.html',
  'styles.css',
  'manifest.webmanifest',
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
];
// Los lectores de códigos van siempre (sin cobertura hay que poder escanear); el de texto (tesseract) se guarda
// aparte, cuando hace falta.
const VENDOR_FILES = [
  'vendor/zxing-0.21.3/zxing.min.js',
  'vendor/zxing-wasm-3.1.8/reader.js',
  'vendor/zxing-wasm-3.1.8/share.js',
  'vendor/zxing-wasm-3.1.8/zxing_reader.wasm',
];

async function walk(dir, filter) {
  const out = [];
  for (const entry of await readdir(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) out.push(...(await walk(rel, filter)));
    else if (filter(entry.name)) out.push(rel);
  }
  return out;
}

export async function precacheList() {
  const src = await walk('src', (n) => n.endsWith('.js'));
  const fonts = await walk('fonts', (n) => n.endsWith('.woff2'));
  return [...ROOT_FILES, ...src.sort(), ...fonts.sort(), ...VENDOR_FILES];
}

export async function render() {
  const files = await precacheList();
  const hash = createHash('sha256');
  for (const f of files) {
    hash.update(f);
    hash.update(await readFile(path.join(ROOT, f)));
  }
  const version = hash.digest('hex').slice(0, 12);
  const list = files.map((f) => `  './${f}',`).join('\n');
  const vendorDirs = (await readdir(path.join(ROOT, 'vendor'), { withFileTypes: true }))
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
  const dirs = vendorDirs.map((d) => `'${d}'`).join(', ');
  const block = `// <precache> — generado por scripts/sw.mjs, no editar a mano\nconst VERSION = '${version}';\nconst PRECACHE = [\n${list}\n];\nconst VENDOR_DIRS = [${dirs}];\n// </precache>`;
  const sw = await readFile(path.join(ROOT, 'sw.js'), 'utf8');
  const next = sw.replace(/\/\/ <precache>[\s\S]*?\/\/ <\/precache>/, block);
  return { sw, next, version, files };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { sw, next, version, files } = await render();
  if (process.argv.includes('--check')) {
    if (sw !== next) {
      console.error('sw.js no está al día: ejecuta «node scripts/sw.mjs».');
      process.exit(1);
    }
    console.log(`sw.js al día (versión ${version}, ${files.length} archivos).`);
  } else {
    await writeFile(path.join(ROOT, 'sw.js'), next);
    console.log(`sw.js actualizado: versión ${version}, ${files.length} archivos.`);
  }
}
