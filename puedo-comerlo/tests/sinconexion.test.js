// Tests de lo que hace que la app funcione sin cobertura: códigos (QR GS1), filas del catálogo, catálogo del
// móvil (instantánea + cambios), consulta local primero, códigos apuntados y la lista del service worker.
//   node --test tests/sinconexion.test.js

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';

import { codeFromScan } from '../src/capture/barcode.js';
import { claveCodigo, productoAFila, filaAResultado } from '../src/capture/catalogo-fila.js';
import { crearCatalogo, almacenMemoria, COLUMNAS, PAGINA, CADA_MS } from '../src/capture/catalogo.js';
import { lookupProduct } from '../src/capture/producto.js';
import { classifyProduct } from '../src/engine/index.js';
import { addPending, getPending, clearPendingDone, removePending, getHistory, clearAll, DEFAULT_PROFILE } from '../src/store.js';
import { resolverPendientes } from '../src/pendientes.js';
import { render as renderSw } from '../scripts/sw.mjs';

describe('codeFromScan', () => {
  test('EAN normal', () => {
    assert.equal(codeFromScan('8410000000000'), '8410000000000');
    assert.equal(codeFromScan(' 8410000000000 '), '8410000000000');
  });
  test('QR GS1 Digital Link → EAN-13', () => {
    assert.equal(codeFromScan('https://id.gs1.org/01/08410000000000'), '8410000000000');
    assert.equal(codeFromScan('https://example.com/01/08410000000000/10/ABC?x=1'), '8410000000000');
    assert.equal(codeFromScan('(01)08410000000000(17)270101'), '8410000000000');
    assert.equal(codeFromScan('\x1d0108410000000000'), '8410000000000');
  });
  test('GTIN-14 sin cero delante se queda igual', () => {
    assert.equal(codeFromScan('https://id.gs1.org/01/18410000000007'), '18410000000007');
  });
  test('QR cualquiera → nada', () => {
    assert.equal(codeFromScan('https://www.mercadona.es/'), '');
    assert.equal(codeFromScan('hola'), '');
    assert.equal(codeFromScan(''), '');
    assert.equal(codeFromScan(null), '');
  });
});

describe('Filas del catálogo', () => {
  test('claveCodigo quita ceros y rechaza lo raro', () => {
    assert.equal(claveCodigo('0009800300037'), '9800300037');
    assert.equal(claveCodigo('8410000000000'), '8410000000000');
    assert.equal(claveCodigo('000'), '');
    assert.equal(claveCodigo('123456789012345'), '');
    assert.equal(claveCodigo(undefined), '');
  });

  test('ida y vuelta: el veredicto es el mismo', () => {
    const product = {
      code: '08410000000001',
      name: 'Queso fresco de cabra',
      brand: 'Marca',
      image: 'https://images.openfoodfacts.org/y.jpg',
      ingredientsText: 'Leche cruda de cabra, sal, cuajo.',
      ingredientsLang: 'es',
      allergens: ['en:milk', 'en:inventado'],
      traces: [],
      categories: ['en:cheeses', 'es:quesos-frescos', 'en:otra-cosa-rara'],
      labels: ['en:organic'],
      quantity: '250 g',
    };
    const fila = productoAFila(product, { fuente: 'off' });
    assert.equal(fila.codigo, '8410000000001');
    assert.ok(!fila.alergenos.includes('en:inventado'));
    const back = filaAResultado(fila, product.code);
    assert.equal(back.found, true);
    assert.equal(back.fromCatalog, true);
    assert.equal(back.ingredientsSource, 'off');
    assert.equal(back.product.code, product.code);
    const p = { embutido: null, embutidos: [], alergias: ['leche'], otra: '', dieta: [] };
    assert.deepEqual(
      classifyProduct({ ...back.product, ingredientsSource: 'off' }, p),
      classifyProduct({ ...product, ingredientsSource: 'off' }, p),
    );
  });

  test('fuente web conserva la procedencia; sin ingredientes → incompleto', () => {
    const web = filaAResultado(
      { codigo: '123', nombre: 'X', ingredientes: 'agua', fuente: 'web', fuente_nombre: 'Tienda', fuente_url: 'https://t.es/x', confianza: 'alta' },
      '00123',
    );
    assert.equal(web.source, 'web');
    assert.equal(web.ingredientsSource, 'web');
    assert.equal(web.sourceName, 'Tienda');
    const vacio = filaAResultado({ codigo: '123', nombre: 'X', fuente: 'off' }, '123');
    assert.equal(vacio.incomplete, true);
    assert.equal(vacio.ingredientsSource, null);
  });
});

// ---------- Catálogo con red simulada ----------

function filaRed(codigo, extra = {}) {
  return { codigo, nombre: `Producto ${codigo}`, ingredientes: 'agua, sal', fuente: 'off', alergenos: [], ...extra };
}

function redFalsa({ partes = [], cambios = [], indiceStatus = 200 } = {}) {
  const llamadas = [];
  const fetchImpl = async (url, opts = {}) => {
    llamadas.push(String(url));
    const u = new URL(url);
    if (u.pathname.endsWith('/indice.json')) {
      return new Response(
        JSON.stringify({ partes: partes.length, columnas: COLUMNAS, cursor: { a: '2026-12-01T00:00:00+00:00', c: '999' } }),
        { status: indiceStatus },
      );
    }
    const m = u.pathname.match(/\/(\d{3})\.json\.gz$/);
    if (m) {
      const filas = partes[Number(m[1])].map((f) => COLUMNAS.map((c) => f[c] ?? null));
      return new Response(gzipSync(JSON.stringify(filas)), { status: 200 });
    }
    if (u.pathname === '/rest/v1/rpc/cambios_desde') {
      assert.equal(opts.headers.apikey, 'clave');
      assert.equal(opts.method, 'POST');
      const desde = JSON.parse(opts.body).p_a;
      assert.ok(desde, 'nunca se piden cambios sin cursor');
      const page = cambios.filter((f) => f.actualizado > desde).slice(0, PAGINA);
      return new Response(JSON.stringify(page), { status: 200 });
    }
    return new Response('no', { status: 404 });
  };
  return { fetchImpl, llamadas };
}

function nuevo(red, extra = {}) {
  return crearCatalogo({
    almacen: almacenMemoria(),
    fetchImpl: red.fetchImpl,
    instantanea: 'catalogo/es-20261201',
    supabaseUrl: 'https://sb.test',
    supabaseKey: 'clave',
    base: 'https://app.test/',
    ...extra,
  });
}

describe('Catálogo del móvil', () => {
  test('descarga la instantánea por partes y luego los cambios (con borrados)', async () => {
    const red = redFalsa({
      partes: [[filaRed('8410000000001'), filaRed('8410000000002')], [filaRed('8410000000003')]],
      cambios: [
        { ...filaRed('8410000000002', { nombre: 'Cambiado' }), borrado: false, actualizado: '2026-12-02T00:00:00+00:00' },
        { ...filaRed('8410000000003'), borrado: true, actualizado: '2026-12-03T00:00:00+00:00' },
      ],
    });
    const cat = nuevo(red);
    assert.equal(await cat.toca(), true);
    const progreso = [];
    const e = await cat.sincronizar({ onProgress: (p) => progreso.push(p.fase) });
    assert.equal(e.productos, 2);
    assert.equal(e.completo, true);
    assert.ok(progreso.includes('instantanea') && progreso.includes('cambios'));
    assert.equal((await cat.buscar('08410000000001')).product.name, 'Producto 8410000000001');
    assert.equal((await cat.buscar('8410000000002')).product.name, 'Cambiado');
    assert.equal(await cat.buscar('8410000000003'), null);
    assert.equal(await cat.toca(), false);
    // Las partes vienen de nuestra web; los cambios, de Supabase, con el cursor entre comillas.
    assert.ok(red.llamadas.some((u) => u === 'https://app.test/catalogo/es-20261201/001.json.gz'));
    assert.ok(red.llamadas.some((u) => u === 'https://sb.test/rest/v1/rpc/cambios_desde'));
  });

  test('al día siguiente solo pide los cambios', async () => {
    let t = 1_000_000;
    const red = redFalsa({ partes: [[filaRed('8410000000001')]] });
    const cat = nuevo(red, { ahora: () => t });
    await cat.sincronizar();
    const antes = red.llamadas.length;
    t += CADA_MS + 1;
    assert.equal(await cat.toca(), true);
    await cat.sincronizar();
    const nuevas = red.llamadas.slice(antes);
    assert.equal(nuevas.length, 1);
    assert.ok(nuevas[0].startsWith('https://sb.test/'));
  });

  test('si se corta a medias, sigue por donde iba', async () => {
    const red = redFalsa({ partes: [[filaRed('8410000000001')], [filaRed('8410000000002')]] });
    let falla = true;
    const almacen = almacenMemoria();
    const fetchImpl = async (url, o) => {
      if (falla && String(url).endsWith('001.json.gz')) throw new TypeError('Failed to fetch');
      return red.fetchImpl(url, o);
    };
    const cat = nuevo(red, { almacen, fetchImpl });
    await assert.rejects(cat.sincronizar());
    assert.equal((await cat.estado()).completo, false);
    assert.ok(await cat.buscar('8410000000001'));
    falla = false;
    const n = red.llamadas.length;
    await cat.sincronizar();
    assert.ok(!red.llamadas.slice(n).some((u) => u.endsWith('000.json.gz')));
    assert.ok(await cat.buscar('8410000000002'));
  });

  test('instantánea nueva: se cambia entera', async () => {
    const almacen = almacenMemoria();
    const red1 = redFalsa({ partes: [[filaRed('8410000000001')]] });
    await nuevo(red1, { almacen }).sincronizar();
    const red2 = redFalsa({ partes: [[filaRed('8410000000009')]] });
    await nuevo(red2, { almacen, instantanea: 'catalogo/es-20270601' }).sincronizar();
    const cat = nuevo(red2, { almacen, instantanea: 'catalogo/es-20270601' });
    assert.equal(await cat.buscar('8410000000001'), null);
    assert.ok(await cat.buscar('8410000000009'));
  });

  test('sin almacén (navegador sin IndexedDB) no rompe', async () => {
    const cat = crearCatalogo({ almacen: null });
    assert.equal(await cat.buscar('8410000000001'), null);
    assert.equal((await cat.estado()).disponible, false);
    assert.equal(await cat.toca(), false);
  });
});

describe('lookupProduct mira primero el móvil', () => {
  test('si el catálogo lo tiene con ingredientes, no usa la red', async () => {
    const orig = globalThis.fetch;
    let llamadas = 0;
    globalThis.fetch = async () => {
      llamadas++;
      throw new TypeError('sin red');
    };
    try {
      const hit = filaAResultado(filaRed('8410000000001'), '8410000000001');
      const res = await lookupProduct('8410000000001', { local: async () => hit });
      assert.equal(res.fromCatalog, true);
      assert.equal(llamadas, 0);
    } finally {
      globalThis.fetch = orig;
    }
  });

  test('si no lo tiene y no hay red → error de red (para apuntarlo)', async () => {
    const orig = globalThis.fetch;
    globalThis.fetch = async () => {
      throw new TypeError('sin red');
    };
    try {
      await assert.rejects(
        lookupProduct('8410000000001', { local: async () => null, offOptions: { retryDelayMs: 0, timeoutMs: 50 } }),
        (err) => err.code === 'network',
      );
    } finally {
      globalThis.fetch = orig;
    }
  });
});

describe('Códigos apuntados sin cobertura', () => {
  test('se apuntan sin repetirse y se resuelven al volver la red', async () => {
    clearAll();
    addPending('8410000000001');
    addPending('8410000000002');
    addPending('8410000000001');
    assert.equal(getPending().length, 2);

    const hit = filaAResultado(filaRed('8410000000001'), '8410000000001');
    let red = false;
    const lookup = async (code) => {
      if (!red) throw Object.assign(new Error('red'), { code: 'network' });
      return code === '8410000000001' ? hit : { found: false };
    };
    assert.equal(await resolverPendientes({ lookup, profile: DEFAULT_PROFILE }), 0);
    assert.ok(getPending().every((e) => e.estado === 'pendiente'));

    red = true;
    assert.equal(await resolverPendientes({ lookup, profile: DEFAULT_PROFILE }), 2);
    const p = Object.fromEntries(getPending().map((e) => [e.code, e]));
    assert.equal(p['8410000000001'].estado, 'hecho');
    assert.equal(p['8410000000002'].estado, 'no-esta');
    assert.ok(getHistory().some((e) => e.id === p['8410000000001'].entryId));

    clearPendingDone();
    assert.equal(getPending().length, 0);
    addPending('8410000000003');
    removePending('8410000000003');
    assert.equal(getPending().length, 0);
  });
});

test('sw.js está al día (si falla: node scripts/sw.mjs)', async () => {
  const { sw, next, files } = await renderSw();
  assert.equal(sw, next);
  assert.ok(files.includes('index.html'));
  assert.ok(files.includes('src/app.js'));
  assert.ok(files.includes('vendor/zxing-0.21.3/zxing.min.js'));
  assert.ok(!files.some((f) => f.startsWith('api/')));
});

test('imágenes de producto: solo de Open Food Facts', async () => {
  const { normalizeProduct } = await import('../src/capture/off.js');
  const base = { status: 1, code: '8410000000016', product: { product_name: 'X', ingredients_text_es: 'agua' } };
  const img = (url) => { const r = normalizeProduct({ ...base, product: { ...base.product, image_front_small_url: url } }); return (r.product || r).image ?? null; };
  assert.equal(img('https://images.openfoodfacts.org/images/products/1.jpg'), 'https://images.openfoodfacts.org/images/products/1.jpg');
  assert.equal(img('https://rastreador.example/pixel.jpg'), null);
});

test('sin instantánea no se descarga nada de Supabase (el catálogo entero solo sale de nuestra web)', async () => {
  const llamadas = [];
  const cat = crearCatalogo({
    almacen: almacenMemoria(),
    instantanea: null,
    supabaseUrl: 'https://sb.test',
    supabaseKey: 'clave',
    fetchImpl: async (url) => {
      llamadas.push(String(url));
      return new Response('[]', { status: 200 });
    },
  });
  await cat.sincronizar();
  assert.deepEqual(llamadas, []);
});
