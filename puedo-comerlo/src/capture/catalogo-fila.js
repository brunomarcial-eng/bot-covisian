// Formato de una fila del catálogo compartido (tabla `productos` de Supabase) y su paso al Product del
// contrato. Lo usan el móvil (catálogo sin cobertura) y el script que carga Open Food Facts. Puro.
//
// Fila: { codigo, nombre, marca, cantidad, ingredientes, idioma, alergenos[], trazas[], categorias[],
//         etiquetas[], fuente: 'off'|'etiqueta'|'web', fuente_nombre, fuente_url, confianza, borrado, actualizado }
// `codigo` va sin ceros a la izquierda: «0009800300037» y «9800300037» son el mismo producto.

import { OFF_ALLERGEN_MAP, OFF_CATEGORY_MAP, OFF_LABEL_NEGATIONS } from '../engine/lexicon.js';

export const FUENTES = Object.freeze(['off', 'etiqueta', 'web']);

export function claveCodigo(code) {
  const s = String(code ?? '').replace(/\D/g, '').replace(/^0+/, '');
  return s.length >= 1 && s.length <= 14 ? s : '';
}

// Sin caracteres de control (un \u0000 no cabe en la base de datos).
const str = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f\s]+/g, ' ').trim().slice(0, max) : '');
const list = (v) => (Array.isArray(v) ? v.filter((t) => typeof t === 'string' && t) : []);
const stripLang = (tag) => tag.replace(/^[a-z]{2,3}:/, '');

// Solo las etiquetas de Open Food Facts que el motor mira (el resto no cambia el veredicto y ocupa sitio).
export function etiquetasUtiles(product) {
  return {
    alergenos: list(product.allergens).filter((t) => t in OFF_ALLERGEN_MAP),
    trazas: list(product.traces).filter((t) => t in OFF_ALLERGEN_MAP),
    categorias: list(product.categories).filter((t) => t.startsWith('es:') || stripLang(t) in OFF_CATEGORY_MAP),
    etiquetas: list(product.labels).filter((t) => t in OFF_LABEL_NEGATIONS),
  };
}

// Product → fila (para guardarla en el catálogo).
export function productoAFila(product, { fuente, fuenteNombre = '', fuenteUrl = '', confianza = '' } = {}) {
  const p = product && typeof product === 'object' ? product : {};
  return {
    codigo: claveCodigo(p.code),
    nombre: str(p.name, 300),
    marca: str(p.brand, 80),
    cantidad: str(p.quantity, 40),
    ingredientes: str(p.ingredientsText, 3000),
    idioma: /^[a-z]{2,3}$/.test(p.ingredientsLang || '') ? p.ingredientsLang : '',
    ...etiquetasUtiles(p),
    fuente: FUENTES.includes(fuente) ? fuente : 'off',
    fuente_nombre: str(fuenteNombre, 80),
    fuente_url: str(fuenteUrl, 300),
    confianza: ['alta', 'media', 'baja'].includes(confianza) ? confianza : '',
  };
}

// Fila → el mismo resultado que devuelve lookupProduct, para que la interfaz no note la diferencia.
// `code` es el código tal y como se escaneó.
export function filaAResultado(fila, code) {
  const product = {
    code: String(code || fila.codigo),
    name: str(fila.nombre, 300),
    brand: str(fila.marca, 80),
    image: null,
    ingredientsText: str(fila.ingredientes, 3000),
    allergens: list(fila.alergenos),
    traces: list(fila.trazas),
    categories: list(fila.categorias),
    labels: list(fila.etiquetas),
  };
  if (fila.cantidad) product.quantity = str(fila.cantidad, 40);
  if (fila.idioma) product.ingredientsLang = fila.idioma;
  const fuente = FUENTES.includes(fila.fuente) ? fila.fuente : 'off';
  const hasIngredients = !!product.ingredientsText;
  const res = {
    found: true,
    product,
    source: fuente === 'web' ? 'web' : 'off',
    productSource: fuente === 'web' ? 'web' : 'off',
    ingredientsSource: hasIngredients ? fuente : null,
    incomplete: !hasIngredients,
    webTried: false,
    fromCatalog: true,
    catalogSource: fuente,
  };
  if (fuente === 'web') {
    res.sourceName = str(fila.fuente_nombre, 80);
    res.sourceUrl = str(fila.fuente_url, 300);
    res.confidence = ['alta', 'media', 'baja'].includes(fila.confianza) ? fila.confianza : 'media';
  }
  return res;
}
