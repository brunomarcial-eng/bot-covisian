// GET /api/panel?dias=1|7|30   (cabecera X-Clave-Panel)  →  200 { … cifras … }
// Panel privado de Bruno: lee de Vercel Web Analytics el recuento anónimo de visitas (capa 1) y de Supabase
// los platos que se han pedido con «Pedir esta ficha». No hay datos de nadie: solo totales.
//
// Necesita en Vercel (variables de entorno, nunca en el repositorio):
//   PANEL_CLAVE             la clave que Bruno escribe en el panel (12 caracteres o más)
//   VERCEL_ANALITICA_TOKEN  un token de Vercel para leer las cifras
// Y APORTE_TOKEN (ya está) para leer los platos pedidos.

import { createHash, timingSafeEqual } from 'node:crypto';
import { SUPABASE_URL, SUPABASE_KEY } from '../src/config.js';
import { send, HttpError, headerValue, checkSameOrigin, clientIp, createRateLimiter } from './leer.js';

export const VERCEL_EQUIPO = 'team_95LSYmNx6ByAXW9DGXIIbELf';
export const VERCEL_PROYECTO = 'prj_SDT7PHw81B0HznAvpp7NvldG9BXo';
export const DIAS = Object.freeze([1, 7, 30]);
// Claves equivocadas: pocas, para que no se pueda probar a adivinar.
export const RATE_LIMIT = Object.freeze({ perIp: 8, windowMs: 15 * 60 * 1000, perDay: 100, dayMs: 24 * 60 * 60 * 1000 });
const MIN_CLAVE = 12;

const huella = (s) => createHash('sha256').update(String(s)).digest();
export function claveCorrecta(dada, buena) {
  if (typeof dada !== 'string' || !dada || typeof buena !== 'string' || buena.length < MIN_CLAVE) return false;
  return timingSafeEqual(huella(dada), huella(buena));
}

export function diasDe(value) {
  const n = Number(value);
  return DIAS.includes(n) ? n : 7;
}

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

// Ordena las filas de Vercel en lo que enseña el panel. Las rutas «/desde/<red>» son las entradas con
// enlace de una red; el resto son pantallas de la app.
export function resumir({ total, porDia, rutas, origenes, paginas, dispositivos, paises }) {
  const redes = [];
  const pantallas = [];
  for (const r of rutas ?? []) {
    const ruta = String(r.route ?? '');
    const fila = { visitantes: num(r.visitors), vistas: num(r.pageviews) };
    if (ruta.startsWith('/desde/')) redes.push({ red: ruta.slice(7), ...fila });
    else if (ruta.startsWith('/') && ruta.length > 1) pantallas.push({ pantalla: ruta.slice(1), ...fila });
  }
  return {
    // Las pantallas vistas, sumadas por día: el recuento total de Vercel a veces se queda corto en esto.
    total: { visitantes: num(total?.visitors), vistas: Math.max(num(total?.pageviews), (porDia ?? []).reduce((s, d) => s + num(d.pageviews), 0)) },
    porDia: (porDia ?? []).map((d) => ({ fecha: String(d.timestamp ?? '').slice(0, 10), visitantes: num(d.visitors) })),
    redes,
    pantallas,
    origenes: (origenes ?? []).map((o) => ({ web: String(o.referrerHostname ?? ''), visitantes: num(o.visitors) })),
    paginas: (paginas ?? [])
      .filter((p) => String(p.requestPath ?? '').startsWith('/embarazo/'))
      .map((p) => ({ pagina: String(p.requestPath), visitantes: num(p.visitors) })),
    dispositivos: (dispositivos ?? []).map((d) => ({ tipo: String(d.deviceType ?? ''), visitantes: num(d.visitors) })),
    paises: (paises ?? []).map((p) => ({ pais: String(p.country ?? ''), visitantes: num(p.visitors) })),
  };
}

export function createHandler({
  fetchImpl = (...a) => globalThis.fetch(...a),
  clave = () => process.env.PANEL_CLAVE || '',
  token = () => process.env.VERCEL_ANALITICA_TOKEN || '',
  aporte = () => process.env.APORTE_TOKEN || '',
  log = (...a) => console.error(...a),
  rateLimit = RATE_LIMIT,
  now = Date.now,
} = {}) {
  const limiter = rateLimit ? createRateLimiter({ ...RATE_LIMIT, ...rateLimit }, now) : null;

  async function vercel(path, params, t, signal) {
    const q = new URLSearchParams({ projectId: VERCEL_PROYECTO, teamId: VERCEL_EQUIPO, ...params });
    const r = await fetchImpl(`https://api.vercel.com/v1/query/web-analytics/visits/${path}?${q}`, {
      headers: { Authorization: `Bearer ${t}` },
      signal,
    });
    if (r.status === 401 || r.status === 403) throw new HttpError(502, 'token');
    if (!r.ok) throw new HttpError(502, 'analitica');
    const body = await r.json();
    return body?.data;
  }

  async function peticiones(t, signal) {
    if (!t) return null;
    try {
      const r = await fetchImpl(`${SUPABASE_URL}/rest/v1/rpc/ver_peticiones`, {
        method: 'POST',
        headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_token: t }),
        signal,
      });
      if (!r.ok) return null;
      const rows = await r.json();
      return Array.isArray(rows)
        ? rows.map((p) => ({ texto: String(p.texto ?? ''), veces: num(p.veces), ultima: String(p.ultima ?? '') }))
        : null;
    } catch {
      return null;
    }
  }

  return async function handler(req, res) {
    try {
      if (req.method !== 'GET') throw new HttpError(405, 'metodo', { Allow: 'GET' });
      checkSameOrigin(req);
      const buena = clave();
      const t = token();
      const falta = [];
      if (buena.length < MIN_CLAVE) falta.push('PANEL_CLAVE');
      if (!t) falta.push('VERCEL_ANALITICA_TOKEN');
      if (falta.length) {
        send(res, 503, { error: 'sin_configurar', falta });
        return;
      }
      const ip = clientIp(req);
      const espera = limiter?.check(ip) ?? null;
      if (espera !== null) throw new HttpError(429, 'limite', { 'Retry-After': String(espera) });
      if (!claveCorrecta(headerValue(req, 'x-clave-panel'), buena)) {
        limiter?.take(ip);
        throw new HttpError(401, 'clave');
      }

      const { searchParams } = new URL(req.url || '/', 'http://localhost');
      const dias = diasDe(searchParams.get('dias'));
      // Días enteros (UTC), con hoy incluido. Vercel redondea al día y toma «until» como tope sin incluir:
      // mañana a las 00:00. El desglose por días trae además el día de mañana, vacío, que se quita.
      const DIA = 24 * 60 * 60 * 1000;
      const hoy = Math.floor(now() / DIA) * DIA;
      const desde = new Date(hoy - (dias - 1) * DIA).toISOString();
      const hoyIso = new Date(hoy).toISOString();
      const rango = { since: desde, until: new Date(hoy + DIA).toISOString() };

      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 9000);
      try {
        const agg = (by, limit) => vercel('aggregate', { ...rango, by, limit: String(limit) }, t, ctrl.signal);
        const [total, porDia, rutas, origenes, paginas, dispositivos, paises, pedidos] = await Promise.all([
          vercel('count', rango, t, ctrl.signal),
          agg('day', 31),
          agg('route', 40),
          agg('referrerHostname', 10),
          agg('requestPath', 30),
          agg('deviceType', 5),
          agg('country', 8),
          peticiones(aporte(), ctrl.signal),
        ]);
        const dentro = (porDia ?? []).filter((d) => String(d.timestamp ?? '').slice(0, 10) <= hoyIso.slice(0, 10));
        send(res, 200, { dias, ...resumir({ total, porDia: dentro, rutas, origenes, paginas, dispositivos, paises }), peticiones: pedidos });
      } catch (err) {
        if (err instanceof HttpError) throw err;
        log('[api/panel] cifras no disponibles', err?.name ?? 'error');
        throw new HttpError(502, 'analitica');
      } finally {
        clearTimeout(timer);
      }
    } catch (err) {
      if (err instanceof HttpError) send(res, err.status, { error: err.code }, err.headers);
      else {
        log('[api/panel] error interno', err?.name ?? 'desconocido');
        send(res, 500, { error: 'interno' });
      }
    }
  };
}

const defaultHandler = createHandler();

export default async function handler(req, res) {
  return defaultHandler(req, res);
}
