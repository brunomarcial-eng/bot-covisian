// Hace las imágenes para compartir (1200×630) de las páginas «¿Puedo comer X embarazada?»:
// la pregunta, la respuesta con su color y el plato ilustrado, con la letra y los colores de la app.
//
//   node scripts/seo-og.cjs           → escribe embarazo/og/*.jpg (solo las que falten o hayan cambiado)
//   node scripts/seo-og.cjs --todas   → las rehace todas
//
// Necesita Playwright con Chromium (como las pruebas e2e). Va aparte de scripts/seo.mjs para que generar
// las páginas no dependa de un navegador.

const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'embarazo', 'og');
const HUELLAS = path.join(OUT, 'huellas.json');
const font = (f) => pathToFileURL(path.join(ROOT, 'fonts', f)).href;

const COLOR = { si: '#245443', cuidado: '#b04f10', no: '#7a332c' };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function tarjeta({ pregunta, nivel, etiqueta, svg }) {
  const c = nivel ? COLOR[nivel] : '#245443';
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@font-face{font-family:F;font-weight:400 700;src:url('${font('fraunces-latin-var.woff2')}') format('woff2')}
@font-face{font-family:S;font-weight:400 700;src:url('${font('sourcesans3-latin-var.woff2')}') format('woff2')}
html,body{margin:0;width:1200px;height:630px}
body{background:#f3eee6;color:#241f1a;font-family:S,sans-serif;display:flex;align-items:center;gap:56px;padding:0 72px;box-sizing:border-box;position:relative}
.txt{flex:1}
.marca{font-family:F;font-weight:600;font-size:34px;color:#245443;margin:0 0 28px}
h1{font-family:F;font-weight:600;font-size:${pregunta.length > 48 ? 58 : 68}px;line-height:1.08;margin:0 0 34px;letter-spacing:-.01em}
.pill{display:inline-block;background:${c};color:#fffdf8;font-weight:700;font-size:40px;padding:12px 34px;border-radius:999px}
.plato{width:380px;height:380px;flex:none;background:#fffdf8;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px #e3dacd}
.plato svg{width:340px;height:340px}
.aviso{position:absolute;left:72px;right:72px;bottom:30px;font-size:22px;color:#5c564e}
.franja{position:absolute;left:0;top:0;bottom:0;width:18px;background:${c}}
</style></head><body><div class="franja"></div><div class="txt"><p class="marca">¿Puedo comerlo?</p><h1>${esc(pregunta)}</h1>${etiqueta ? `<span class="pill">${esc(etiqueta)}</span>` : ''}</div><div class="plato">${svg}</div><p class="aviso">Orientativa. No sustituye el consejo de tu matrona, ginecólogo o médico.</p></body></html>`;
}

(async () => {
  const { buildPages, LEVELS } = await import(pathToFileURL(path.join(ROOT, 'scripts', 'seo.mjs')).href);
  const { categoriaSvg } = await import(pathToFileURL(path.join(ROOT, 'src', 'ui', 'art', 'categorias.js')).href);
  fs.mkdirSync(OUT, { recursive: true });
  const todas = process.argv.includes('--todas');
  const huellas = fs.existsSync(HUELLAS) ? JSON.parse(fs.readFileSync(HUELLAS, 'utf8')) : {};

  const trabajos = buildPages().map((p) => ({
    nombre: p.slug,
    datos: { pregunta: p.pregunta, nivel: p.food.level, etiqueta: LEVELS[p.food.level].label, svg: categoriaSvg(p.cat, { animada: false }) },
  }));
  trabajos.push({ nombre: 'indice', datos: { pregunta: '¿Qué puedo comer embarazada?', nivel: null, etiqueta: 'Sí · Con cuidado · Mejor no', svg: categoriaSvg('ensalada', { animada: false }) } });

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  let hechas = 0;
  for (const t of trabajos) {
    const html = tarjeta(t.datos);
    const huella = crypto.createHash('sha256').update(html).digest('hex').slice(0, 16);
    const file = path.join(OUT, `${t.nombre}.jpg`);
    if (!todas && huellas[t.nombre] === huella && fs.existsSync(file)) continue;
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
    huellas[t.nombre] = huella;
    hechas++;
  }
  await browser.close();
  // Fuera las imágenes de páginas que ya no existen.
  const vivas = new Set(trabajos.map((t) => t.nombre));
  for (const f of fs.readdirSync(OUT)) {
    if ((f.endsWith('.png') || f.endsWith('.jpg')) && !vivas.has(f.slice(0, -4))) {
      fs.rmSync(path.join(OUT, f));
      delete huellas[f.slice(0, -4)];
    }
  }
  fs.writeFileSync(HUELLAS, JSON.stringify(huellas, null, 1) + '\n');
  console.log(`Imágenes para compartir: ${hechas} nuevas o cambiadas, ${trabajos.length} en total.`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
