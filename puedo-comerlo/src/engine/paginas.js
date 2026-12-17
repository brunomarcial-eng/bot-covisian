// Las páginas públicas «¿Puedo comer X embarazada?»: su dirección y sus fuentes oficiales.
// Lo usan scripts/seo.mjs (que escribe las páginas) y la app (compartir una respuesta y citar la fuente con
// enlace). Puro y sin dependencias: se importa desde el navegador y desde Node.

export const SITE = 'https://puedo-comerlo.vercel.app';
export const CARPETA = 'embarazo';
// Cuándo se revisó la guía entera contra AESAN y Sanidad. Se enseña junto a la fuente.
export const GUIA_REVISADA = 'diciembre de 2026';

// Cómo lo busca la gente. Si un alimento no está aquí, se usa su nombre en minúscula.
// term: lo que va en la pregunta · slug: la URL · verbo: comer (por defecto), tomar o beber.
export const TERMS = {
  'jamon-curado': { term: 'jamón serrano', also: 'o ibérico' },
  'salchichon': { term: 'salchichón o fuet', slug: 'salchichon-fuet' },
  'tabla-embutidos': { term: 'una tabla de embutidos', slug: 'tabla-de-embutidos' },
  'embutido-cocinado': { term: 'embutido cocinado' },
  'fiambre-loncheado': { term: 'jamón york o pavo de bandeja', slug: 'jamon-york' },
  'fiambre-cocinado': { term: 'fiambre cocinado' },
  'leche-pasteurizada': { term: 'leche', verbo: 'tomar' },
  'queso-blando-corteza': { term: 'queso brie o camembert', slug: 'queso-brie' },
  'queso-azul': { term: 'queso azul', also: '(roquefort, gorgonzola, cabrales)' },
  'queso-loncheado-rallado': { term: 'queso rallado o en lonchas', slug: 'queso-rallado' },
  'leche-cruda': { term: 'leche cruda', verbo: 'tomar' },
  'queso-cocinado': { term: 'queso fundido o gratinado', slug: 'queso-fundido' },
  'huevo-bien-hecho': { term: 'huevo bien hecho' },
  'mayonesa-bote': { term: 'mayonesa de bote' },
  'huevo-poco-hecho': { term: 'huevo poco hecho', also: '(con la yema líquida)' },
  'mayonesa-casera': { term: 'mayonesa casera o alioli', slug: 'mayonesa-casera' },
  'mayonesa-dudosa': { term: 'mayonesa en un restaurante', slug: 'mayonesa-restaurante' },
  'carne-poco-hecha': { term: 'carne poco hecha', also: 'o al punto' },
  'tartar': { term: 'steak tartar' },
  'pate': { term: 'paté' },
  'pescado-crudo': { term: 'sushi', also: 'o pescado crudo' },
  'pescado-ahumado': { term: 'salmón ahumado', also: 'u otro pescado ahumado' },
  'ahumado-cocinado': { term: 'salmón ahumado cocinado', slug: 'salmon-ahumado-cocinado' },
  'marisco-crudo': { term: 'ostras', also: 'o marisco crudo' },
  'pescado-mercurio': { term: 'pez espada', also: 'o atún rojo' },
  'salmon-hecho': { term: 'salmón', also: 'o trucha, bien hechos' },
  'pescado-blanco-plancha': { term: 'pescado a la plancha' },
  'pescado-azul-pequeno': { term: 'sardinas', also: 'o pescado azul pequeño' },
  'marisco-cocido': { term: 'marisco cocido', also: '(gambas, mejillones)' },
  'cafe': { term: 'café', verbo: 'tomar' },
  'te': { term: 'té', verbo: 'tomar' },
  'cola': { term: 'refresco de cola', verbo: 'tomar' },
  'cerveza-00': { term: 'cerveza 0,0', slug: 'cerveza-00', verbo: 'beber' },
  'cerveza-sin': { term: 'cerveza sin alcohol', verbo: 'beber' },
  'alcohol': { term: 'alcohol', also: '(vino, cerveza, cava)', verbo: 'beber' },
  'salsa-vino': { term: 'una salsa con vino', slug: 'salsa-con-vino' },
  'guiso-vino': { term: 'un guiso con vino', slug: 'guiso-con-vino' },
  'infusiones-evitar': { term: 'cualquier infusión', slug: 'infusiones', verbo: 'tomar' },
  'bebida-energetica': { term: 'bebidas energéticas', verbo: 'tomar' },
  'horchata-artesana': { term: 'horchata artesana', verbo: 'tomar' },
  'horchata-pasteurizada': { term: 'horchata pasteurizada', verbo: 'tomar' },
  'anchoas-salazon': { term: 'anchoas' },
  'pringa': { term: 'montadito de pringá', slug: 'pringa' },
  'morcilla-salchichas': { term: 'morcilla o salchichas', slug: 'morcilla' },
  'pasteles': { term: 'pasteles', also: '(profiteroles, milhojas, torrijas)' },
  'aceite-vinagre-sal': { term: 'aceite, vinagre y sal', slug: 'aceite-vinagre' },
  'frutos-secos': { term: 'frutos secos', also: 'o crema de cacahuete' },
  'salsas-bote': { term: 'tomate frito, kétchup o mostaza', slug: 'ketchup' },
  'hortalizas-especias': { term: 'especias', also: 'y hierbas aromáticas' },
  'germinados': { term: 'brotes y germinados', slug: 'germinados' },
  'kombucha': { term: 'kombucha', verbo: 'tomar' },
  'poleo-menta': { term: 'poleo menta', verbo: 'tomar' },
  'chocolate': { term: 'chocolate' },
};

const VERBO_GRUPO = { bebidas: 'tomar' };

// Fuente oficial con enlace, según el tema del alimento. Solo AESAN y Ministerio de Sanidad.
const FUENTES = {
  aesan: { nombre: 'AESAN: Alimentación segura durante el embarazo', url: 'https://www.aesan.gob.es/AECOSAN/web/para_el_consumidor/ampliacion/Consejos_Embarazo.htm' },
  mercurio: { nombre: 'AESAN: Recomendaciones de consumo de pescado por la presencia de mercurio', url: 'https://www.aesan.gob.es/AECOSAN/docs/documentos/para_consumidor/Recomendaciones_mercurio.pdf' },
  alcohol: { nombre: 'Ministerio de Sanidad: Alcohol y maternidad', url: 'https://estilosdevidasaludable.sanidad.gob.es/consumo/queSaber/maternidad/home.htm' },
};

export function fuentesDe(food) {
  const out = [];
  if (food.tags.includes('mercurio')) out.push(FUENTES.mercurio);
  if (/Sanidad/.test(food.source)) out.push(FUENTES.alcohol);
  if (/AESAN/.test(food.source) && !food.tags.includes('mercurio')) out.push(FUENTES.aesan);
  return out;
}

export const slugify = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Dirección y pregunta de la página de un alimento.
export function paginaDe(food) {
  const t = TERMS[food.id] || {};
  const term = t.term || food.name.charAt(0).toLowerCase() + food.name.slice(1);
  const verbo = t.verbo || VERBO_GRUPO[food.groups[0]] || 'comer';
  const slug = `puedo-${verbo}-${t.slug || slugify(term)}`;
  return { term, also: t.also || '', verbo, slug, url: `${SITE}/${CARPETA}/${slug}`, pregunta: `¿Puedo ${verbo} ${term} embarazada?` };
}
