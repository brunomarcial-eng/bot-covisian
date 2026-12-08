// Dejar el móvil listo para el súper sin cobertura: catálogo de productos y lector de fotos guardados.
// Se hace solo en segundo plano (si no hay «ahorro de datos») y a mano desde Ajustes.

import { catalogo } from './capture/catalogo.js';

const VENDOR_CACHE = 'pc-vendor-v1'; // el mismo nombre que en sw.js

async function archivosOcr() {
  const { ocrFiles } = await import('./capture/ocr.js');
  return ocrFiles();
}

// ¿Están guardados los archivos del lector de fotos (para leer etiquetas sin internet)?
export async function ocrListo() {
  if (typeof caches === 'undefined') return false;
  try {
    const files = await archivosOcr();
    const cache = await caches.open(VENDOR_CACHE);
    for (const f of files) if (!(await cache.match(f))) return false;
    return true;
  } catch {
    return false;
  }
}

// Los pide una vez: el service worker los guarda al pasar.
export async function prepararOcr() {
  if (typeof caches === 'undefined' || !navigator.serviceWorker?.controller) return false;
  if (await ocrListo()) return true;
  const files = await archivosOcr();
  for (const f of files) {
    const res = await fetch(f);
    if (!res.ok) throw new Error(`No se ha podido guardar ${f}`);
    await res.arrayBuffer();
  }
  return ocrListo();
}

// Todo lo necesario para ir sin cobertura. `onProgress` recibe textos cortos.
export async function prepararTodo({ onProgress } = {}) {
  navigator.storage?.persist?.().catch(() => {});
  await catalogo().sincronizar({
    onProgress: (p) =>
      onProgress?.(p.fase === 'instantanea' ? `Descargando productos… ${p.parte} de ${p.partes}` : 'Buscando novedades…'),
  });
  onProgress?.('Guardando el lector de fotos…');
  await prepararOcr();
}

// Al abrir la app y al volver la cobertura.
export function mantenerAlDia({ retraso = 4000 } = {}) {
  if (typeof window === 'undefined') return;
  const intentar = async () => {
    if (navigator.onLine === false || navigator.connection?.saveData) return;
    try {
      if (await catalogo().toca()) {
        navigator.storage?.persist?.().catch(() => {});
        await catalogo().sincronizar();
      }
      await prepararOcr();
    } catch (err) {
      console.warn('Preparar sin cobertura:', err);
    }
  };
  setTimeout(intentar, retraso);
  window.addEventListener('online', () => setTimeout(intentar, retraso));
}
