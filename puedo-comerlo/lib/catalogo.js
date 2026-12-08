// El servidor y el catálogo compartido de productos (Supabase).
//
// - leer(code): ¿alguien ya encontró este producto en internet? Así no se paga dos veces la misma búsqueda.
// - guardar(product, fuente…): apunta un producto encontrado en internet con confianza «alta» (la página muestra
//   el código de barras). Escribir exige APORTE_TOKEN (variable de entorno del servidor; no se imprime).
//
// Solo datos de productos: nunca nada de quien consulta. Si Supabase falla o tarda, se sigue sin él.

import { SUPABASE_URL, SUPABASE_KEY } from '../src/config.js';
import { claveCodigo, productoAFila } from '../src/capture/catalogo-fila.js';

export const TIMEOUT_MS = 2500;

async function withTimeout(fetchImpl, url, opts, ms = TIMEOUT_MS) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetchImpl(url, { ...opts, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function catalogoServidor({
  fetchImpl = (...a) => globalThis.fetch(...a),
  url = SUPABASE_URL,
  key = SUPABASE_KEY,
  token = () => process.env.APORTE_TOKEN || '',
  log = (...a) => console.error(...a),
} = {}) {
  return {
    async leer(code) {
      const clave = claveCodigo(code);
      if (!clave) return null;
      try {
        const q = new URLSearchParams({
          select: 'codigo,nombre,marca,ingredientes,fuente,fuente_nombre,fuente_url,confianza',
          codigo: `eq.${clave}`,
          borrado: 'is.false',
        });
        const res = await withTimeout(fetchImpl, `${url}/rest/v1/productos?${q}`, { headers: { apikey: key } });
        if (!res.ok) return null;
        const rows = await res.json();
        return Array.isArray(rows) && rows[0] ? rows[0] : null;
      } catch {
        return null;
      }
    },
    async guardar(product, { fuente, fuenteNombre, fuenteUrl, confianza }) {
      const t = token();
      if (!t) return false;
      const fila = productoAFila(product, { fuente, fuenteNombre, fuenteUrl, confianza });
      if (!fila.codigo || !fila.nombre || !fila.ingredientes) return false;
      try {
        const res = await withTimeout(fetchImpl, `${url}/rest/v1/rpc/guardar_productos`, {
          method: 'POST',
          headers: { apikey: key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_token: t, p_productos: [fila] }),
        });
        if (!res.ok) log('[catalogo] no se ha guardado', res.status);
        return res.ok;
      } catch (err) {
        log('[catalogo] no se ha guardado', err?.name ?? 'error');
        return false;
      }
    },
  };
}
