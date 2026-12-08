// Carga en el catálogo compartido (Supabase) los productos de Open Food Facts que saca extrae.py.
//
// Uso:  APORTE_TOKEN=… node scripts/catalogo/carga.mjs productos.jsonl [--sin-subir]
//
// 1. Reduce cada producto a lo que mira el motor (src/capture/catalogo-fila.js).
// 2. Comprueba que el veredicto con los datos reducidos es IDÉNTICO al de los datos completos, con varios
//    perfiles. Si alguno cambia, se para sin subir nada.
// 3. Sube por lotes con guardar_productos (solo escribe lo que ha cambiado) y retira los productos de
//    Open Food Facts que ya no aparecen. Los aportes (foto de la etiqueta, internet) no se tocan.
//
// La clave APORTE_TOKEN es la misma que usa el servidor (variable de entorno en Vercel). No se imprime.

import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { classifyProduct } from '../../src/engine/index.js';
import { productoAFila, filaAResultado } from '../../src/capture/catalogo-fila.js';
import { SUPABASE_URL, SUPABASE_KEY } from '../../src/config.js';

const [file, ...flags] = process.argv.slice(2);
const upload = !flags.includes('--sin-subir');
const token = process.env.APORTE_TOKEN || '';
if (!file) {
  console.error('Uso: node scripts/catalogo/carga.mjs productos.jsonl [--sin-subir]');
  process.exit(2);
}
if (upload && !token) {
  console.error('Falta APORTE_TOKEN.');
  process.exit(2);
}

const PROFILES = [
  { embutido: null, embutidos: [], alergias: [], otra: '', dieta: [] },
  {
    embutido: null,
    embutidos: [],
    alergias: ['leche', 'huevo', 'gluten', 'frutos_secos', 'pescado', 'marisco', 'soja', 'sesamo'],
    otra: '',
    dieta: [],
  },
  { embutido: null, embutidos: [], alergias: [], otra: '', dieta: ['vegana', 'sin_cerdo', 'sin_lactosa'] },
  { embutido: null, embutidos: [], alergias: [], otra: '', dieta: ['vegetariana'] },
];

const rows = new Map();
let read = 0;
let mismatches = 0;
const rl = createInterface({ input: createReadStream(file, 'utf8'), crlfDelay: Infinity });
for await (const line of rl) {
  if (!line.trim()) continue;
  const src = JSON.parse(line);
  read++;
  // Los caracteres de control son basura de la transcripción (y la base de datos no los admite): se quitan
  // también aquí para comparar lo mismo con lo mismo.
  const sinControl = (v) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f\s]+/g, ' ') : v);
  const product = {
    code: src.code,
    name: sinControl(src.name),
    brand: sinControl(src.brand),
    image: null,
    ingredientsText: sinControl(src.ingredientsText),
    allergens: src.allergens,
    traces: src.traces,
    categories: src.categories,
    labels: src.labels,
  };
  if (src.quantity) product.quantity = src.quantity;
  if (src.ingredientsLang) product.ingredientsLang = src.ingredientsLang;
  const fila = productoAFila(product, { fuente: 'off' });
  if (!fila.codigo || !fila.ingredientes) continue;
  const reduced = filaAResultado(fila, src.code).product;
  // El título sale del nombre, que se guarda hasta 300 letras: en los nombres más largos solo cambia el título.
  const sinTitulo = String(product.name || '').length > 300;
  const verdict = (p, profile) => {
    const v = classifyProduct({ ...p, ingredientsSource: 'off' }, profile);
    if (sinTitulo) delete v.title;
    return JSON.stringify(v);
  };
  for (const profile of PROFILES) {
    const a = verdict(product, profile);
    const b = verdict(reduced, profile);
    if (a !== b) {
      mismatches++;
      if (mismatches <= 5) console.error(`Veredicto distinto en ${src.code}:\n  ${a}\n  ${b}`);
      break;
    }
  }
  // Si un código sale dos veces (con y sin ceros), se queda el editado más tarde.
  const prev = rows.get(fila.codigo);
  if (!prev || (src.modified || 0) >= prev.modified) rows.set(fila.codigo, { fila, modified: src.modified || 0 });
}
console.log(`Leídos ${read}; únicos con ingredientes ${rows.size}; veredictos distintos ${mismatches}.`);
if (mismatches) {
  console.error('Se para: los datos reducidos cambian algún veredicto.');
  process.exit(1);
}
const bytes = [...rows.values()].reduce((n, r) => n + JSON.stringify(r.fila).length, 0);
console.log(`Tamaño en bruto: ${(bytes / 1e6).toFixed(1)} MB.`);
if (!upload) process.exit(0);

async function rpc(name, body) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch((err) => ({ ok: false, status: 0, text: async () => String(err) }));
    if (res.ok) return res.json();
    if (attempt >= 4 || (res.status >= 400 && res.status < 500)) {
      throw new Error(`${name}: ${res.status} ${(await res.text()).slice(0, 300)}`);
    }
    await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
}

const start = new Date().toISOString();
const all = [...rows.values()].map((r) => r.fila);
const BATCH = 1000;
let written = 0;
for (let i = 0; i < all.length; i += BATCH) {
  written += await rpc('guardar_productos', { p_token: token, p_productos: all.slice(i, i + BATCH) });
  process.stdout.write(`\rSubidos ${Math.min(i + BATCH, all.length)} de ${all.length} (${written} con cambios)`);
}
console.log();
const retired = await rpc('retirar_productos_off', { p_token: token, p_antes: start });
console.log(`Retirados de Open Food Facts: ${retired}.`);
