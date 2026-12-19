// Panel privado: /api/panel solo responde con la clave buena y no deja adivinarla.
//   node --test tests/panel.test.js

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHandler, claveCorrecta, diasDe, resumir } from '../api/panel.js';

const CLAVE = 'una-clave-larga-de-prueba';
function fakeRes() {
  return {
    statusCode: 0, headers: {}, body: '', writableEnded: false,
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    end(b) { this.body = b; this.writableEnded = true; },
  };
}
const req = (headers = {}, url = '/api/panel?dias=7') => ({ method: 'GET', url, headers });
const json = (res) => JSON.parse(res.body);

function vercelFalso(calls) {
  return async (url, opts = {}) => {
    calls.push({ url, opts });
    if (url.includes('/rpc/ver_peticiones')) return { ok: true, status: 200, json: async () => [{ texto: 'Ramen', veces: 3, ultima: '2026-12-18T10:00:00Z' }] };
    const by = new URL(url).searchParams.get('by');
    const data = {
      null: { visitors: 5, pageviews: 9 },
      day: [{ timestamp: '2026-12-18T00:00:00.000Z', visitors: 5, pageviews: 9 }],
      route: [{ route: '/desde/tiktok', visitors: 2, pageviews: 2 }, { route: '/buscar', visitors: 3, pageviews: 4 }, { route: '', visitors: 1, pageviews: 1 }],
      referrerHostname: [{ referrerHostname: '', visitors: 4 }],
      requestPath: [{ requestPath: '/embarazo/puedo-comer-sushi', visitors: 1 }, { requestPath: '/buscar', visitors: 3 }],
      deviceType: [{ deviceType: 'mobile', visitors: 4 }],
      country: [{ country: 'ES', visitors: 5 }],
    }[by];
    return { ok: true, status: 200, json: async () => ({ data }) };
  };
}

test('la clave se compara entera y exige 12 caracteres en el servidor', () => {
  assert.equal(claveCorrecta(CLAVE, CLAVE), true);
  assert.equal(claveCorrecta('otra', CLAVE), false);
  assert.equal(claveCorrecta('', CLAVE), false);
  assert.equal(claveCorrecta('corta', 'corta'), false);
  assert.equal(diasDe('30'), 30);
  assert.equal(diasDe('999'), 7);
});

test('sin configurar en Vercel: dice qué falta, sin llamar a nadie', async () => {
  const calls = [];
  const res = fakeRes();
  await createHandler({ clave: () => '', token: () => '', rateLimit: null, fetchImpl: vercelFalso(calls) })(req(), res);
  assert.equal(res.statusCode, 503);
  assert.deepEqual(json(res).falta, ['PANEL_CLAVE', 'VERCEL_ANALITICA_TOKEN']);
  assert.equal(calls.length, 0);
});

test('clave mala: 401, y tras varios intentos, bloqueo', async () => {
  const calls = [];
  const handler = createHandler({ clave: () => CLAVE, token: () => 'tok', fetchImpl: vercelFalso(calls), log: () => {} });
  for (let i = 0; i < 8; i++) {
    const res = fakeRes();
    await handler(req({ 'x-clave-panel': 'no-es' }), res);
    assert.equal(res.statusCode, 401);
  }
  const res = fakeRes();
  await handler(req({ 'x-clave-panel': CLAVE }), res);
  assert.equal(res.statusCode, 429);
  assert.equal(calls.length, 0);
});

test('otra web no puede pedirlo', async () => {
  const res = fakeRes();
  await createHandler({ clave: () => CLAVE, token: () => 'tok', rateLimit: null, fetchImpl: vercelFalso([]) })(req({ 'x-clave-panel': CLAVE, 'sec-fetch-site': 'cross-site' }), res);
  assert.equal(res.statusCode, 403);
});

test('clave buena: lee Vercel con el token y separa redes, pantallas y páginas', async () => {
  const calls = [];
  const res = fakeRes();
  await createHandler({ clave: () => CLAVE, token: () => 'tok', aporte: () => 'ap', rateLimit: null, fetchImpl: vercelFalso(calls) })(req({ 'x-clave-panel': CLAVE }), res);
  assert.equal(res.statusCode, 200);
  const d = json(res);
  assert.deepEqual(d.total, { visitantes: 5, vistas: 9 });
  assert.deepEqual(d.redes, [{ red: 'tiktok', visitantes: 2, vistas: 2 }]);
  assert.deepEqual(d.pantallas, [{ pantalla: 'buscar', visitantes: 3, vistas: 4 }]);
  assert.deepEqual(d.paginas, [{ pagina: '/embarazo/puedo-comer-sushi', visitantes: 1 }]);
  assert.deepEqual(d.peticiones, [{ texto: 'Ramen', veces: 3, ultima: '2026-12-18T10:00:00Z' }]);
  const aVercel = calls.filter((c) => c.url.startsWith('https://api.vercel.com/'));
  assert.ok(aVercel.length >= 6);
  assert.ok(aVercel.every((c) => c.opts.headers.Authorization === 'Bearer tok'));
  assert.ok(aVercel.every((c) => new URL(c.url).searchParams.get('projectId') === 'prj_SDT7PHw81B0HznAvpp7NvldG9BXo'));
});

test('token rechazado por Vercel: lo dice', async () => {
  const res = fakeRes();
  await createHandler({ clave: () => CLAVE, token: () => 'tok', rateLimit: null, log: () => {}, fetchImpl: async () => ({ ok: false, status: 403 }) })(req({ 'x-clave-panel': CLAVE }), res);
  assert.equal(res.statusCode, 502);
  assert.equal(json(res).error, 'token');
});

test('resumir aguanta datos vacíos', () => {
  const d = resumir({});
  assert.deepEqual(d.total, { visitantes: 0, vistas: 0 });
  assert.deepEqual(d.redes, []);
});
