// Catálogo de productos guardado en el móvil, para consultar códigos de barras SIN COBERTURA.
//
// - Primera vez: se descarga la «instantánea» (los productos de España con ingredientes de Open Food Facts y
//   los aportes, en partes de unos pocos miles) desde nuestra propia web. Se puede cortar y seguir otro día.
// - Después: una vez al día como mucho, se piden a Supabase solo los cambios desde la última vez (normalmente
//   ninguno o unos pocos). Nunca se envía nada del móvil: solo se lee.
// - Cuando sale una versión de la app con una instantánea nueva (cada ~6 meses), se cambia entera.
//
// Solo datos de productos. Nada de la persona sale del móvil.

import { SUPABASE_URL, SUPABASE_KEY, CATALOGO_INSTANTANEA } from '../config.js';
import { claveCodigo, filaAResultado } from './catalogo-fila.js';

export const COLUMNAS = Object.freeze([
  'codigo',
  'nombre',
  'marca',
  'cantidad',
  'ingredientes',
  'idioma',
  'alergenos',
  'trazas',
  'categorias',
  'etiquetas',
  'fuente',
  'fuente_nombre',
  'fuente_url',
  'confianza',
]);
export const PAGINA = 1000;
export const CADA_MS = 24 * 60 * 60 * 1000;

// ---------- Dónde se guarda ----------

// Interfaz del almacén: get(codigo) · putMany(filas) · deleteMany(codigos) · count() · clear() · getMeta() · setMeta(meta)

export function almacenMemoria() {
  const filas = new Map();
  let meta = {};
  return {
    async get(codigo) {
      return filas.get(codigo) || null;
    },
    async putMany(list) {
      for (const f of list) filas.set(f.codigo, f);
    },
    async deleteMany(codigos) {
      for (const c of codigos) filas.delete(c);
    },
    async count() {
      return filas.size;
    },
    async clear() {
      filas.clear();
    },
    async getMeta() {
      return { ...meta };
    },
    async setMeta(m) {
      meta = { ...m };
    },
  };
}

const DB_NAME = 'pc-catalogo';

function req(r) {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

function done(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('abort'));
  });
}

export function almacenIDB(idb = globalThis.indexedDB) {
  if (!idb) return null;
  let dbp = null;
  const open = () => {
    if (!dbp) {
      dbp = new Promise((resolve, reject) => {
        const r = idb.open(DB_NAME, 1);
        r.onupgradeneeded = () => {
          const db = r.result;
          if (!db.objectStoreNames.contains('productos')) db.createObjectStore('productos', { keyPath: 'codigo' });
          if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
        };
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
        r.onblocked = () => reject(new Error('blocked'));
      }).catch((err) => {
        dbp = null;
        throw err;
      });
    }
    return dbp;
  };
  const write = async (store, fn) => {
    const db = await open();
    const tx = db.transaction(store, 'readwrite');
    fn(tx.objectStore(store));
    await done(tx);
  };
  return {
    async get(codigo) {
      const db = await open();
      return (await req(db.transaction('productos').objectStore('productos').get(codigo))) || null;
    },
    putMany: (list) => write('productos', (s) => list.forEach((f) => s.put(f))),
    deleteMany: (codigos) => write('productos', (s) => codigos.forEach((c) => s.delete(c))),
    async count() {
      const db = await open();
      return req(db.transaction('productos').objectStore('productos').count());
    },
    clear: () => write('productos', (s) => s.clear()),
    async getMeta() {
      const db = await open();
      return (await req(db.transaction('meta').objectStore('meta').get('estado'))) || {};
    },
    setMeta: (m) => write('meta', (s) => s.put(m, 'estado')),
  };
}

// ---------- Lectura de la red ----------

// Las partes de la instantánea van comprimidas (.json.gz). Si el servidor ya las entrega descomprimidas, se
// leen tal cual.
export async function leerJson(res) {
  const buf = new Uint8Array(await res.arrayBuffer());
  let text;
  if (buf[0] === 0x1f && buf[1] === 0x8b) {
    if (typeof DecompressionStream === 'undefined') throw new Error('Este navegador no sabe descomprimir.');
    const stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));
    text = await new Response(stream).text();
  } else {
    text = new TextDecoder().decode(buf);
  }
  return JSON.parse(text);
}

function deArray(cols, arr) {
  const f = {};
  cols.forEach((c, i) => {
    f[c] = arr[i];
  });
  return f;
}

// Fila de la red → fila guardada (solo lo que hace falta; la clave limpia).
function limpia(f) {
  const codigo = claveCodigo(f.codigo);
  if (!codigo) return null;
  const out = { codigo };
  for (const c of COLUMNAS) if (c !== 'codigo' && f[c] != null && f[c] !== '' && !(Array.isArray(f[c]) && !f[c].length)) out[c] = f[c];
  return out;
}

// ---------- El catálogo ----------

export function crearCatalogo({
  almacen = almacenIDB(),
  fetchImpl = (...a) => globalThis.fetch(...a),
  instantanea = CATALOGO_INSTANTANEA,
  supabaseUrl = SUPABASE_URL,
  supabaseKey = SUPABASE_KEY,
  base = typeof location !== 'undefined' ? location.href : 'http://localhost/',
  ahora = () => Date.now(),
} = {}) {
  let enCurso = null;

  async function buscar(code) {
    if (!almacen) return null;
    const clave = claveCodigo(code);
    if (!clave) return null;
    try {
      const fila = await almacen.get(clave);
      return fila ? filaAResultado(fila, code) : null;
    } catch {
      return null;
    }
  }

  async function estado() {
    if (!almacen) return { disponible: false, productos: 0, ultima: 0, completo: false };
    try {
      const meta = await almacen.getMeta();
      return {
        disponible: true,
        productos: await almacen.count(),
        ultima: meta.ultima || 0,
        completo: !!meta.cursor && (!instantanea || meta.instantanea === instantanea),
      };
    } catch {
      return { disponible: false, productos: 0, ultima: 0, completo: false };
    }
  }

  async function cargarInstantanea(meta, { signal, onProgress }) {
    const url = (p) => new URL(`${instantanea}/${p}`, base).href;
    const res = await fetchImpl(url('indice.json'), { signal, cache: 'no-cache' });
    if (!res.ok) throw new Error(`Índice del catálogo: ${res.status}`);
    const indice = await res.json();
    const cols = Array.isArray(indice.columnas) ? indice.columnas : COLUMNAS;
    for (let i = meta.parte || 0; i < indice.partes; i++) {
      if (signal?.aborted) throw new DOMException('Cancelado', 'AbortError');
      const r = await fetchImpl(url(`${String(i).padStart(3, '0')}.json.gz`), { signal });
      if (!r.ok) throw new Error(`Parte ${i} del catálogo: ${r.status}`);
      const filas = (await leerJson(r)).map((a) => limpia(deArray(cols, a))).filter(Boolean);
      await almacen.putMany(filas);
      meta.parte = i + 1;
      await almacen.setMeta(meta);
      onProgress?.({ fase: 'instantanea', parte: i + 1, partes: indice.partes });
    }
    meta.cursor = indice.cursor || { a: '1970-01-01T00:00:00Z', c: '' };
    await almacen.setMeta(meta);
  }

  // Supabase solo entrega cambios posteriores a la instantánea (función cambios_desde): el catálogo entero
  // nunca se descarga de allí. Sin cursor (sin instantánea) no se pide nada.
  async function cargarCambios(meta, { signal, onProgress }) {
    if (!meta.cursor) return;
    for (;;) {
      if (signal?.aborted) throw new DOMException('Cancelado', 'AbortError');
      const res = await fetchImpl(`${supabaseUrl}/rest/v1/rpc/cambios_desde`, {
        method: 'POST',
        signal,
        headers: { apikey: supabaseKey, Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_a: meta.cursor.a, p_c: meta.cursor.c || '' }),
        referrerPolicy: 'no-referrer',
      });
      if (!res.ok) throw new Error(`Cambios del catálogo: ${res.status}`);
      const page = await res.json();
      if (!Array.isArray(page)) throw new Error('Respuesta rara del catálogo');
      const vivas = [];
      const borradas = [];
      for (const f of page) {
        if (f.borrado) {
          const c = claveCodigo(f.codigo);
          if (c) borradas.push(c);
        } else {
          const l = limpia(f);
          if (l) vivas.push(l);
        }
      }
      if (vivas.length) await almacen.putMany(vivas);
      if (borradas.length) await almacen.deleteMany(borradas);
      if (page.length) {
        const last = page[page.length - 1];
        meta.cursor = { a: last.actualizado, c: last.codigo };
        await almacen.setMeta(meta);
        onProgress?.({ fase: 'cambios', filas: page.length });
      }
      if (page.length < PAGINA) break;
    }
  }

  // Descarga lo que falte. Devuelve el estado. Si ya hay una en marcha, devuelve esa.
  function sincronizar({ signal, onProgress } = {}) {
    if (!almacen) return Promise.resolve({ disponible: false });
    if (enCurso) return enCurso;
    enCurso = (async () => {
      let meta = await almacen.getMeta();
      if (instantanea && meta.instantanea !== instantanea) {
        if (meta.instantanea || meta.cursor) await almacen.clear();
        meta = { instantanea, parte: 0, cursor: null };
        await almacen.setMeta(meta);
      }
      if (instantanea && !meta.cursor) await cargarInstantanea(meta, { signal, onProgress });
      await cargarCambios(meta, { signal, onProgress });
      meta.ultima = ahora();
      await almacen.setMeta(meta);
      return estado();
    })().finally(() => {
      enCurso = null;
    });
    return enCurso;
  }

  // ¿Toca? Sí si no está completo o si hace más de un día.
  async function toca() {
    const e = await estado();
    return e.disponible && (!e.completo || ahora() - e.ultima > CADA_MS);
  }

  return { buscar, sincronizar, estado, toca };
}

let compartido = null;
export function catalogo() {
  if (!compartido) compartido = crearCatalogo();
  return compartido;
}
