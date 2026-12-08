// Códigos escaneados sin cobertura: se apuntan (store.js) y se miran solos cuando vuelve la conexión.
// El resultado va al historial y a Inicio («Lo que apuntaste sin cobertura»).

import { classifyProduct } from './engine/index.js';
import { addHistory, getPending, getProfile, updatePending } from './store.js';

export const EVENTO = 'pc:pendientes';
let enCurso = null;

// Devuelve cuántos se han resuelto. Para en cuanto falla la red (sigue sin cobertura).
export function resolverPendientes({ lookup, profile = getProfile() } = {}) {
  if (enCurso) return enCurso;
  enCurso = (async () => {
    const todo = getPending().filter((e) => e.estado === 'pendiente');
    if (!todo.length) return 0;
    const lookupProduct = lookup || (await import('./capture/producto.js')).lookupProduct;
    let hechos = 0;
    for (const p of todo.reverse()) {
      let res;
      try {
        res = await lookupProduct(p.code);
      } catch {
        break;
      }
      if (!res?.found || !res.product) {
        updatePending(p.code, { estado: 'no-esta' });
      } else {
        const product = { ...res.product };
        if (res.ingredientsSource) product.ingredientsSource = res.ingredientsSource;
        const web =
          res.source === 'web' || res.productSource === 'web' ? { name: res.sourceName || '', url: res.sourceUrl || '' } : null;
        const verdict = classifyProduct(product, profile);
        const title = (product.name && String(product.name).trim()) || 'Producto sin nombre';
        const payload = { kind: 'producto', product, web };
        const entry = addHistory({ via: 'codigo', title, level: verdict.level, phrase: verdict.phrase, foodId: verdict.foodId || null, payload });
        updatePending(p.code, { estado: 'hecho', title, level: verdict.level, entryId: entry.id });
      }
      hechos++;
    }
    if (hechos && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(EVENTO));
    return hechos;
  })().finally(() => {
    enCurso = null;
  });
  return enCurso;
}

export function vigilarPendientes() {
  if (typeof window === 'undefined') return;
  const intentar = () => {
    if (navigator.onLine === false) return;
    resolverPendientes().catch((err) => console.warn('Pendientes:', err));
  };
  setTimeout(intentar, 1500);
  window.addEventListener('online', () => setTimeout(intentar, 1500));
}
