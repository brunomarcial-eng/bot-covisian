// Pruebas de las páginas públicas para buscadores (scripts/seo.mjs → embarazo/, sitemap.xml, robots.txt).
//   node --test tests/seo.test.js
//
// Comprueban que lo generado está al día con foods.js, que cada página dice lo mismo que la app (nivel,
// frase, porqué, alternativa y fuente), que lleva el aviso, y que las rutas de vercel.json sirven las páginas
// sin abrir nada más de lo que ya se servía.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { FOODS } from '../src/engine/foods.js';
import { buildPages, LEVELS, SITE, fuentesDe } from '../scripts/seo.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AVISO = 'Orientativa. No sustituye el consejo de tu matrona, ginecólogo o médico.';
const pages = buildPages();
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

describe('páginas generadas', () => {
  test('están al día con foods.js (node scripts/seo.mjs --check)', () => {
    execFileSync(process.execPath, ['scripts/seo.mjs', '--check'], { cwd: ROOT, stdio: 'pipe' });
  });

  test('una página por alimento, con URL única', () => {
    assert.equal(pages.length, FOODS.length);
    assert.equal(new Set(pages.map((p) => p.slug)).size, FOODS.length);
    for (const p of pages) assert.match(p.slug, /^puedo-(comer|tomar|beber)-[a-z0-9-]+$/);
  });

  test('cada página dice lo mismo que la app y lleva el aviso', () => {
    for (const p of pages) {
      const f = p.food;
      const html = read(`embarazo/${p.slug}.html`);
      const L = LEVELS[f.level];
      assert.ok(html.includes(`<p class="pastilla">${L.label}</p>`), `${f.id}: nivel`);
      assert.ok(html.includes(`respuesta--${L.clase}`), `${f.id}: color`);
      assert.ok(html.includes(esc(f.phrase)), `${f.id}: frase`);
      assert.ok(html.includes(esc(f.detail)), `${f.id}: porqué`);
      if (f.alternative) assert.ok(html.includes(esc(f.alternative)), `${f.id}: alternativa`);
      for (const s of fuentesDe(f)) assert.ok(html.includes(s.url), `${f.id}: fuente`);
      assert.ok(fuentesDe(f).length > 0, `${f.id}: sin fuente`);
      assert.ok(html.includes(AVISO), `${f.id}: aviso`);
      assert.ok(html.includes(`<link rel="canonical" href="${SITE}/embarazo/${p.slug}">`), `${f.id}: canonical`);
      assert.ok(html.includes(`href="/#/ficha/${f.id}"`), `${f.id}: botón a la app`);
      assert.ok(html.includes(`<h1>${esc(p.pregunta)}</h1>`), `${f.id}: H1`);
      assert.ok(existsSync(path.join(ROOT, 'embarazo', 'og', `${p.slug}.jpg`)), `${f.id}: imagen para compartir`);
      assert.ok(existsSync(path.join(ROOT, 'embarazo', 'platos', `${p.cat}.svg`)), `${f.id}: plato`);
    }
  });

  test('sin JavaScript y con datos estructurados FAQPage válidos', () => {
    for (const p of pages) {
      const html = read(`embarazo/${p.slug}.html`);
      assert.doesNotMatch(html.replace('<script defer src="/_vercel/insights/script.js"></script>', ''), /<script(?![^>]*application\/ld\+json)/, `${p.food.id}: script`);
      assert.ok(html.includes('/_vercel/insights/script.js'), `${p.food.id}: contador de visitas`);
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
      const faq = blocks.find((b) => b['@type'] === 'FAQPage');
      assert.ok(faq, `${p.food.id}: FAQPage`);
      assert.equal(faq.mainEntity[0].name, p.pregunta);
      assert.ok(faq.mainEntity[0].acceptedAnswer.text.startsWith(`${LEVELS[p.food.level].label}. ${p.food.phrase}`));
    }
  });

  test('no prometen nada que la app no pueda prometer', () => {
    const plantilla = read('scripts/seo.mjs');
    assert.doesNotMatch(plantilla, /garantiz|100 ?%|previene|\bcura\b|seguro al/i);
  });

  test('sitemap con todas las páginas y robots.txt que lo enlaza', () => {
    const sm = read('sitemap.xml');
    for (const p of pages) assert.ok(sm.includes(`<loc>${p.url}</loc>`), p.slug);
    assert.ok(sm.includes(`<loc>${SITE}/embarazo/</loc>`));
    assert.match(read('robots.txt'), new RegExp(`Sitemap: ${SITE}/sitemap.xml`));
  });

  test('el índice enlaza todas las páginas', () => {
    const idx = read('embarazo/index.html');
    for (const p of pages) assert.ok(idx.includes(`href="/embarazo/${p.slug}"`), p.slug);
  });
});

// Simula el orden de rutas de vercel.json (rutas «legacy»: la primera que casa sin «continue» decide).
function vercelRoute(pathname) {
  const { routes } = JSON.parse(read('vercel.json'));
  for (const r of routes) {
    const m = new RegExp(r.src).exec(pathname);
    if (!m) continue;
    if (r.continue) continue;
    if (r.status) return { status: r.status };
    if (r.dest) return { file: r.dest.replace(/\$(\d)/g, (_, i) => m[Number(i)]) };
  }
  return { file: pathname };
}

describe('vercel.json', () => {
  test('sirve las páginas con URL limpia, el sitemap, robots.txt y sus imágenes', () => {
    const casos = [
      ['/embarazo', '/embarazo/index.html'],
      ['/embarazo/', '/embarazo/index.html'],
      ['/embarazo/puedo-comer-jamon-serrano', '/embarazo/puedo-comer-jamon-serrano.html'],
      ['/embarazo/puedo-tomar-cafe', '/embarazo/puedo-tomar-cafe.html'],
      ['/embarazo/seo.css', '/embarazo/seo.css'],
      ['/embarazo/platos/embutido.svg', '/embarazo/platos/embutido.svg'],
      ['/embarazo/og/puedo-comer-sushi.jpg', '/embarazo/og/puedo-comer-sushi.jpg'],
      ['/sitemap.xml', '/sitemap.xml'],
      ['/robots.txt', '/robots.txt'],
      ['/google337d7ed5568bd7b7.html', '/google337d7ed5568bd7b7.html'],
    ];
    for (const [url, file] of casos) {
      const r = vercelRoute(url);
      assert.equal(r.file, file, url);
      assert.ok(existsSync(path.join(ROOT, r.file)), `${url} → ${r.file} no existe`);
    }
  });

  test('la app se sigue sirviendo igual', () => {
    for (const url of ['/', '/index.html', '/styles.css', '/sw.js', '/src/app.js', '/fonts/fraunces-latin-var.woff2', '/manifest.webmanifest', '/icon-192.png', '/api/leer']) {
      assert.equal(vercelRoute(url).status, undefined, url);
    }
  });

  test('no abre nada más', () => {
    for (const url of ['/embarazo/fecha.txt', '/embarazo/og/huellas.json', '/embarazo/puedo-comer-sushi.html', '/embarazo/otra-cosa', '/scripts/seo.mjs', '/difusion/comunidades.md', '/docs/DECISIONES.md', '/package.json']) {
      assert.equal(vercelRoute(url).status, 404, `${url} se serviría`);
    }
  });

  test('la política de seguridad no cambia y no hace falta cambiarla', () => {
    const { routes } = JSON.parse(read('vercel.json'));
    const csp = routes[0].headers['Content-Security-Policy'];
    assert.match(csp, /default-src 'self'; script-src 'self' 'wasm-unsafe-eval';/);
    assert.match(csp, /style-src 'self' 'unsafe-inline'/);
    assert.match(csp, /font-src 'self'/);
    // Las páginas solo cargan cosas propias (estilos, letras, imágenes) y no ejecutan scripts.
    const html = read('embarazo/puedo-comer-sushi.html');
    for (const m of html.matchAll(/(?:src|href)="([^"#][^"]*)"/g)) {
      const u = m[1];
      if (u.startsWith('https://')) assert.ok(/^https:\/\/(puedo-comerlo\.vercel\.app|www\.aesan\.gob\.es|estilosdevidasaludable\.sanidad\.gob\.es)\//.test(u), u);
    }
  });
});

describe('service worker', () => {
  test('no se queda con las páginas públicas (las deja ir a la red)', () => {
    const sw = read('sw.js');
    assert.match(sw, /url\.pathname\.startsWith\('\/embarazo'\)/);
    const i = sw.indexOf("startsWith('/embarazo')");
    const j = sw.indexOf("req.mode === 'navigate'");
    assert.ok(i > 0 && i < j, 'la excepción va antes de servir la app guardada');
  });
});
