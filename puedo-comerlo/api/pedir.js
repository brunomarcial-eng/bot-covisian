// POST /api/pedir  { texto }  →  200 { ok: true }
// «Pedir esta ficha»: cuando la app no sabe responder, la usuaria puede pedir que se añada ese plato. Solo
// viaja el texto del plato (2–80 caracteres), sin nada que la identifique; se guarda en Supabase (tabla
// `peticiones`, sin lectura pública) agrupado y con un contador. Escribir exige APORTE_TOKEN (no se imprime).

import { SUPABASE_URL, SUPABASE_KEY } from '../src/config.js';
import { send, HttpError, headerValue, checkSameOrigin, clientIp, createRateLimiter, readBody } from './leer.js';

export const RATE_LIMIT = Object.freeze({ perIp: 10, windowMs: 10 * 60 * 1000, perDay: 2000, dayMs: 24 * 60 * 60 * 1000 });
export const MAX_TEXTO = 80;

export function limpiarTexto(value) {
  if (typeof value !== 'string') return '';
  // Sin caracteres de control ni saltos; espacios seguidos, uno.
  const t = value.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length >= 2 && t.length <= MAX_TEXTO ? t : '';
}

export function createHandler({
  fetchImpl = (...a) => globalThis.fetch(...a),
  token = () => process.env.APORTE_TOKEN || '',
  log = (...a) => console.error(...a),
  rateLimit = RATE_LIMIT,
  now = Date.now,
} = {}) {
  const limiter = rateLimit ? createRateLimiter({ ...RATE_LIMIT, ...rateLimit }, now) : null;
  return async function handler(req, res) {
    try {
      if (req.method !== 'POST') throw new HttpError(405, 'metodo', { Allow: 'POST' });
      checkSameOrigin(req);
      const contentType = String(headerValue(req, 'content-type') || '').toLowerCase();
      if (!contentType.startsWith('application/json')) throw new HttpError(415, 'tipo_contenido');
      const t = token();
      if (!t) throw new HttpError(503, 'sin_guardado');
      const ip = clientIp(req);
      const early = limiter?.check(ip) ?? null;
      if (early !== null) throw new HttpError(429, 'limite', { 'Retry-After': String(early) });
      const body = await readBody(req);
      const texto = limpiarTexto(body && typeof body === 'object' ? body.texto : '');
      if (!texto) throw new HttpError(400, 'texto');
      const wait = limiter?.take(ip) ?? null;
      if (wait !== null) throw new HttpError(429, 'limite', { 'Retry-After': String(wait) });

      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4000);
      let ok = false;
      try {
        const r = await fetchImpl(`${SUPABASE_URL}/rest/v1/rpc/pedir_ficha`, {
          method: 'POST',
          headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_token: t, p_texto: texto }),
          signal: ctrl.signal,
        });
        ok = r.ok;
        if (!ok) log('[api/pedir] no se ha guardado', r.status);
      } catch (err) {
        log('[api/pedir] no se ha guardado', err?.name ?? 'error');
      } finally {
        clearTimeout(timer);
      }
      if (!ok) throw new HttpError(502, 'guardado');
      send(res, 200, { ok: true });
    } catch (err) {
      if (err instanceof HttpError) send(res, err.status, { error: err.code }, err.headers);
      else {
        log('[api/pedir] error interno', err?.name ?? 'desconocido');
        send(res, 500, { error: 'interno' });
      }
    }
  };
}

const defaultHandler = createHandler();

export default async function handler(req, res) {
  return defaultHandler(req, res);
}
