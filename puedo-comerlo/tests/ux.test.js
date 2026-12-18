// Pruebas de los cambios del informe de experiencia de uso (diciembre de 2026).
//   node --test tests/ux.test.js

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { splitCondition } from '../src/ui/phrase.js';
import { createHandler, limpiarTexto } from '../api/pedir.js';
import { FOODS } from '../src/engine/foods.js';
import { fuentesDe, paginaDe } from '../src/engine/paginas.js';

describe('«Sí» con condición junto a la palabra grande', () => {
  test('café: «con moderación» y el tope debajo', () => {
    assert.deepEqual(splitCondition('Sí, con moderación: tope orientativo de 200 mg de cafeína al día.', 'si'), {
      cond: 'con moderación',
      rest: 'Tope orientativo de 200 mg de cafeína al día.',
    });
  });
  test('corta en la coma si la condición es larga', () => {
    assert.deepEqual(splitCondition('Sí, hecha del todo, sin partes rosadas.', 'si'), { cond: 'hecha del todo', rest: 'Sin partes rosadas.' });
  });
  test('«Sí: …» explica, no condiciona; otros niveles no cambian', () => {
    assert.equal(splitCondition('Sí: va horneada o frita.', 'si'), null);
    assert.equal(splitCondition('Con cuidado: casera lleva huevo crudo; de bote, no.', 'cuidado'), null);
  });
  test('ninguna condición pasa de 40 caracteres', () => {
    for (const f of FOODS) {
      const r = splitCondition(f.phrase, f.level);
      if (r) assert.ok(r.cond.length <= 40, f.id);
    }
  });
});

describe('Fuentes con enlace y página para compartir', () => {
  test('cada alimento tiene al menos una fuente oficial con enlace y una página', () => {
    for (const f of FOODS) {
      const fs = fuentesDe(f);
      assert.ok(fs.length > 0, f.id);
      for (const s of fs) assert.match(s.url, /^https:\/\/[a-z.]*(aesan|sanidad)\.gob\.es\//);
      assert.match(paginaDe(f).url, /^https:\/\/puedo-comerlo\.vercel\.app\/embarazo\/puedo-(comer|tomar|beber)-[a-z0-9-]+$/);
    }
  });
});

function fakeRes() {
  return {
    statusCode: 0,
    headers: {},
    body: '',
    writableEnded: false,
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    end(b) { this.body = b; this.writableEnded = true; },
  };
}
const req = (body, headers = {}) => ({ method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body });

describe('/api/pedir', () => {
  test('limpia el texto: 2–80 caracteres, sin saltos', () => {
    assert.equal(limpiarTexto('  Tarta\nde  zanahoria '), 'Tarta de zanahoria');
    assert.equal(limpiarTexto('x'), '');
    assert.equal(limpiarTexto('x'.repeat(81)), '');
    assert.equal(limpiarTexto(42), '');
  });
  test('manda solo el texto a Supabase', async () => {
    const calls = [];
    const handler = createHandler({ token: () => 't', rateLimit: null, log: () => {}, fetchImpl: async (url, opts) => { calls.push({ url, body: JSON.parse(opts.body) }); return { ok: true }; } });
    const res = fakeRes();
    await handler(req({ texto: 'Tarta de zanahoria', otra: 'cosa' }), res);
    assert.equal(res.statusCode, 200);
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, /\/rest\/v1\/rpc\/pedir_ficha$/);
    assert.deepEqual(calls[0].body, { p_token: 't', p_texto: 'Tarta de zanahoria' });
  });
  test('rechaza otro origen, texto vacío y falta de clave', async () => {
    const ok = async () => ({ ok: true });
    let res = fakeRes();
    await createHandler({ token: () => 't', rateLimit: null, fetchImpl: ok })(req({ texto: 'Ramen' }, { 'sec-fetch-site': 'cross-site' }), res);
    assert.equal(res.statusCode, 403);
    res = fakeRes();
    await createHandler({ token: () => 't', rateLimit: null, fetchImpl: ok })(req({ texto: ' ' }), res);
    assert.equal(res.statusCode, 400);
    res = fakeRes();
    await createHandler({ token: () => '', rateLimit: null, fetchImpl: ok })(req({ texto: 'Ramen' }), res);
    assert.equal(res.statusCode, 503);
  });
});

test('visitas: la red de entrada sale solo de una lista cerrada', async () => {
  const { origenDe } = await import('../src/visitas.js');
  assert.equal(origenDe('?utm_source=tiktok'), 'tiktok');
  assert.equal(origenDe('?utm_source=Instagram&utm_medium=bio'), 'instagram');
  assert.equal(origenDe('?utm_source=youtube'), 'youtube');
  assert.equal(origenDe('?utm_source=maria-lopez'), 'otra');
  assert.equal(origenDe('?q=sushi'), null);
  assert.equal(origenDe(''), null);
  assert.equal(origenDe('?utm_source='), null);
});
