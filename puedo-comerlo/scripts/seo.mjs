// Genera las páginas públicas para buscadores («¿Puedo comer X embarazada?»), una por alimento de la guía,
// a partir de src/engine/foods.js. Así nunca contradicen a la app: el nivel, la frase, el porqué, la
// alternativa y la fuente son los mismos textos. Las páginas no llevan JavaScript.
//
//   node scripts/seo.mjs          → escribe embarazo/, sitemap.xml y robots.txt
//   node scripts/seo.mjs --check  → sale con código 1 si lo generado no está al día (lo usa la prueba)
//
// Las imágenes para compartir (embarazo/og/*.jpg) las hace aparte scripts/seo-og.cjs, porque necesita un
// navegador. Este script solo comprueba que existan.

import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FOODS, GROUPS } from '../src/engine/foods.js';
import { categoryFor } from '../src/ui/art-ui.js';
import { categoriaSvg, CATEGORIAS } from '../src/ui/art/categorias.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SITE = 'https://puedo-comerlo.vercel.app';
const OUT = 'embarazo';
const AVISO = 'Orientativa. No sustituye el consejo de tu matrona, ginecólogo o médico.';

export const LEVELS = {
  si: { label: 'Sí', clase: 'si' },
  cuidado: { label: 'Con cuidado', clase: 'cuidado' },
  no: { label: 'Mejor no', clase: 'no' },
};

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

export function pageFor(food) {
  const t = TERMS[food.id] || {};
  const term = t.term || food.name.charAt(0).toLowerCase() + food.name.slice(1);
  const verbo = t.verbo || VERBO_GRUPO[food.groups[0]] || 'comer';
  const slug = `puedo-${verbo}-${t.slug || slugify(term)}`;
  return {
    food,
    term,
    also: t.also || '',
    verbo,
    slug,
    url: `${SITE}/${OUT}/${slug}`,
    pregunta: `¿Puedo ${verbo} ${term} embarazada?`,
    cat: categoryFor({ foodId: food.id, title: term }),
  };
}

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');

// Alimentos parecidos: mismo primer grupo y etiquetas en común; mezcla de niveles para no dar solo noes.
function relacionados(p, pages) {
  const f = p.food;
  return pages
    .filter((o) => o !== p)
    .map((o) => {
      const shared = o.food.tags.filter((tg) => f.tags.includes(tg)).length;
      const sameGroup = o.food.groups[0] === f.groups[0] ? 3 : o.food.groups.some((g) => f.groups.includes(g)) ? 1 : 0;
      const sameCat = o.cat === p.cat ? 2 : 0;
      return { o, score: shared * 2 + sameGroup + sameCat };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.o.term.localeCompare(b.o.term, 'es'))
    .slice(0, 6)
    .map((x) => x.o);
}

const FONTS_PRELOAD =
  `<link rel="preload" href="/fonts/fraunces-latin-var.woff2" as="font" type="font/woff2" crossorigin>` +
  `<link rel="preload" href="/fonts/sourcesans3-latin-var.woff2" as="font" type="font/woff2" crossorigin>`;

function head({ title, description, canonical, ogImage, ogAlt, ld }) {
  return `<!doctype html>
<html lang="es-ES">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#f3eee6">
<meta name="color-scheme" content="light">
<meta property="og:type" content="article">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="¿Puedo comerlo?">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
${FONTS_PRELOAD}
<link rel="stylesheet" href="/${OUT}/seo.css">
${ld.map((o) => `<script type="application/ld+json">${jsonLd(o)}</script>`).join('\n')}
</head>`;
}

const topbar = `<header class="top"><div class="wrap"><a class="brand" href="/${OUT}/">¿Puedo comerlo?</a><a class="top-app" href="/">Abrir la app</a></div></header>`;
const footer = `<footer class="pie"><div class="wrap"><p class="aviso">${AVISO}</p><p class="pie-links"><a href="/${OUT}/">Todos los alimentos</a> · <a href="/">La app</a></p><p class="pie-autor">Hecho por Bruno Marcial. Fuentes: AESAN y Ministerio de Sanidad.</p><p class="pie-autor">Estas páginas cuentan las visitas de forma anónima, sin cookies ni datos personales. La app no mide nada.</p></div></footer>
<script defer src="/_vercel/insights/script.js"></script>`;

function renderFood(p, pages) {
  const f = p.food;
  const L = LEVELS[f.level];
  const fuentes = fuentesDe(f);
  const rel = relacionados(p, pages);
  const nombreCompleto = p.also ? `${p.term} ${p.also}` : p.term;
  const description = `${L.label}. ${f.phrase} Por qué, qué pedir en su lugar y la fuente (${f.source}).`;
  const respuestaTexto = [
    `${L.label}. ${f.phrase}`,
    f.detail,
    f.alternative ? `En su lugar: ${f.alternative}` : '',
    `Fuente: ${f.source}. ${AVISO}`,
  ]
    .filter(Boolean)
    .join(' ');
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'es-ES',
      mainEntity: [{ '@type': 'Question', name: p.pregunta, acceptedAnswer: { '@type': 'Answer', text: respuestaTexto } }],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Qué comer en el embarazo', item: `${SITE}/${OUT}/` },
        { '@type': 'ListItem', position: 2, name: p.pregunta, item: p.url },
      ],
    },
  ];
  const ojo = Array.isArray(f.ojo) && f.ojo.length ? f.ojo : null;
  return `${head({
    title: `${p.pregunta} | ¿Puedo comerlo?`,
    description,
    canonical: p.url,
    ogImage: `${SITE}/${OUT}/og/${p.slug}.jpg`,
    ogAlt: `${p.pregunta} ${L.label}.`,
    ld,
  })}
<body>
${topbar}
<main class="wrap">
<nav class="miga" aria-label="Estás en"><a href="/${OUT}/">Qué comer en el embarazo</a> › <span>${esc(f.name)}</span></nav>
<article>
<h1>${esc(p.pregunta)}</h1>
<section class="respuesta respuesta--${L.clase}" aria-label="Respuesta">
<p class="pastilla">${L.label}</p>
<p class="frase">${esc(f.phrase)}</p>
</section>
<figure class="plato"><img src="/${OUT}/platos/${p.cat}.svg" width="160" height="160" alt="" loading="lazy" decoding="async"></figure>
<h2>Por qué</h2>
<p>${esc(f.detail)}</p>
${f.alternative ? `<h2>Qué pedir en su lugar</h2>\n<p>${esc(f.alternative)}</p>` : ''}
${ojo ? `<h2>Ten en cuenta</h2>\n<ul>${ojo.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
${f.question ? `<h2>Qué preguntar en el bar o mirar en la etiqueta</h2>\n<p>${esc(f.question)}</p>` : ''}
${p.also || slugify(p.term) !== slugify(f.name) ? `<p class="incluye">Esta respuesta vale para: ${esc(nombreCompleto)}.${slugify(p.term) !== slugify(f.name) ? ` En la app la encontrarás como «${esc(f.name)}».` : ''}</p>` : ''}
<h2>Fuente</h2>
<ul class="fuentes">${fuentes.map((s) => `<li><a href="${s.url}" rel="noopener">${esc(s.nombre)}</a></li>`).join('')}</ul>
<p class="cta"><a class="boton" href="/#/ficha/${f.id}">Pregúntalo en la app</a></p>
<p class="cta-nota">En la app también puedes hacer una foto a la carta o escanear un producto del súper. Gratis, sin cuentas y sin datos de salud.</p>
<p class="aviso aviso--caja">${AVISO} Ante cualquier duda, consulta a tu matrona.</p>
</article>
${rel.length ? `<aside class="relacionados" aria-labelledby="rel-t"><h2 id="rel-t">También te puede interesar</h2><ul class="lista">${rel.map(itemLink).join('')}</ul></aside>` : ''}
</main>
${footer}
</body>
</html>
`;
}

function itemLink(o) {
  const L = LEVELS[o.food.level];
  return `<li><a href="/${OUT}/${o.slug}"><span class="punto punto--${L.clase}" aria-hidden="true"></span><span class="item-t">${esc(o.pregunta)}</span><span class="item-l item-l--${L.clase}">${L.label}</span></a></li>`;
}

function renderIndex(pages) {
  const grupos = GROUPS.filter((g) => g.id !== 'todo');
  const porGrupo = grupos
    .map((g) => ({ g, items: pages.filter((p) => p.food.groups[0] === g.id).sort((a, b) => a.term.localeCompare(b.term, 'es')) }))
    .filter((x) => x.items.length);
  const title = '¿Qué puedo comer embarazada? Guía por alimentos | ¿Puedo comerlo?';
  const description = `${pages.length} alimentos y platos: si puedes comerlos en el embarazo, por qué y qué pedir en su lugar. Según AESAN y Sanidad. Orientativa.`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: '¿Qué puedo comer embarazada?',
      inLanguage: 'es-ES',
      url: `${SITE}/${OUT}/`,
      hasPart: pages.map((p) => ({ '@type': 'WebPage', name: p.pregunta, url: p.url })),
    },
  ];
  return `${head({ title, description, canonical: `${SITE}/${OUT}/`, ogImage: `${SITE}/${OUT}/og/indice.jpg`, ogAlt: '¿Qué puedo comer embarazada?', ld })}
<body>
${topbar}
<main class="wrap">
<h1>¿Qué puedo comer embarazada?</h1>
<p class="entradilla">Busca el alimento o el plato. Cada página te dice si puedes comerlo, por qué y qué pedir en su lugar, según AESAN y el Ministerio de Sanidad.</p>
<p class="leyenda"><span><span class="punto punto--si"></span>Sí</span><span><span class="punto punto--cuidado"></span>Con cuidado</span><span><span class="punto punto--no"></span>Mejor no</span></p>
<nav class="saltos" aria-label="Grupos">${porGrupo.map(({ g }) => `<a href="#${g.id}">${esc(g.label)}</a>`).join('')}</nav>
${porGrupo
  .map(({ g, items }) => `<section id="${g.id}"><h2>${esc(g.label)}</h2><ul class="lista">${items.map(itemLink).join('')}</ul></section>`)
  .join('\n')}
<p class="cta"><a class="boton" href="/">Abrir la app</a></p>
<p class="cta-nota">¿Estás en un restaurante? En la app puedes hacer una foto a la carta y te contesta plato por plato.</p>
<p class="aviso aviso--caja">${AVISO}</p>
</main>
${footer}
</body>
</html>
`;
}

function renderSitemap(pages, lastmod) {
  const urls = [`${SITE}/`, `${SITE}/${OUT}/`, ...pages.map((p) => p.url)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
}

const ROBOTS = `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${SITE}/sitemap.xml
`;

export function buildPages() {
  const pages = FOODS.map(pageFor);
  const seen = new Map();
  for (const p of pages) {
    if (seen.has(p.slug)) throw new Error(`URL repetida: ${p.slug} (${seen.get(p.slug)} y ${p.food.id})`);
    seen.set(p.slug, p.food.id);
    if (!LEVELS[p.food.level]) throw new Error(`Nivel desconocido en ${p.food.id}: ${p.food.level}`);
  }
  return pages;
}

// La fecha del sitemap sale de foods.js (cambia solo cuando cambia la guía), no del día en que se genera.
async function lastmodFoods() {
  const meta = path.join(ROOT, OUT, 'fecha.txt');
  return existsSync(meta) ? (await readFile(meta, 'utf8')).trim() : new Date().toISOString().slice(0, 10);
}

export async function render() {
  const pages = buildPages();
  const files = new Map();
  for (const p of pages) files.set(`${OUT}/${p.slug}.html`, renderFood(p, pages));
  files.set(`${OUT}/index.html`, renderIndex(pages));
  for (const c of CATEGORIAS) files.set(`${OUT}/platos/${c}.svg`, categoriaSvg(c, { decorativa: true, animada: false }) + '\n');
  files.set('sitemap.xml', renderSitemap(pages, await lastmodFoods()));
  files.set('robots.txt', ROBOTS);
  return { pages, files };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { pages, files } = await render();
  const check = process.argv.includes('--check');
  const problemas = [];
  for (const [rel, content] of files) {
    const abs = path.join(ROOT, rel);
    if (check) {
      const actual = existsSync(abs) ? await readFile(abs, 'utf8') : null;
      if (actual !== content) problemas.push(`${rel} no está al día`);
    } else {
      await mkdir(path.dirname(abs), { recursive: true });
      await writeFile(abs, content);
    }
  }
  // Páginas que sobran (un alimento que ya no está o que cambió de URL).
  const generadas = new Set([...files.keys()].filter((k) => k.startsWith(`${OUT}/`) && k.endsWith('.html')));
  for (const name of await readdir(path.join(ROOT, OUT)).catch(() => [])) {
    const rel = `${OUT}/${name}`;
    if (name.endsWith('.html') && !generadas.has(rel)) {
      if (check) problemas.push(`${rel} sobra`);
      else await rm(path.join(ROOT, rel));
    }
  }
  for (const p of pages) if (!existsSync(path.join(ROOT, OUT, 'og', `${p.slug}.jpg`))) problemas.push(`falta ${OUT}/og/${p.slug}.jpg (node scripts/seo-og.cjs)`);
  if (!existsSync(path.join(ROOT, OUT, 'og', 'indice.jpg'))) problemas.push(`falta ${OUT}/og/indice.jpg (node scripts/seo-og.cjs)`);
  if (problemas.length) {
    console.error(problemas.join('\n'));
    if (check) console.error('Ejecuta «node scripts/seo.mjs» (y «node scripts/seo-og.cjs» si faltan imágenes).');
    process.exit(1);
  }
  console.log(`${check ? 'Al día' : 'Generadas'}: ${pages.length} páginas de alimentos, índice, sitemap.xml y robots.txt.`);
}
