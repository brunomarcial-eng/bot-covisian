// Vídeos del formato JUEGO («¿Crees que una embarazada puede comer…?») para Reels y Shorts.
// Cada vídeo: pregunta → cuenta atrás de 5 s con tic-tac → resultado con su color → porqué → qué tomar
// en su lugar → «¿No estás de acuerdo? Déjalo en comentarios».
//
//   node scripts/videos-juego.cjs            → hace todos los vídeos de la lista
//   node scripts/videos-juego.cjs tataki     → solo los que contienen «tataki» en el nombre
//
// Salida: difusion/videos/<nn>-<nombre>.mp4 y su portada .jpg (1080×1920).
// Todo lo que se dice del alimento sale de src/engine/foods.js (nivel, frase, alternativa, pregunta, fuente).
// El sonido (tic-tac y campanilla) se genera aquí mismo: no hay música ni efectos con derechos.
// Necesita Playwright con Chromium y ffmpeg.

const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'difusion', 'videos');
// La letra va dentro de la página (data:): desde about:blank el navegador no deja leer file://.
const font = (f) => `data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, 'fonts', f)).toString('base64')}`;

const W = 1080;
const H = 1920;
const FPS = 30;

// ---- La lista de vídeos JUEGO ----------------------------------------------------------------------------
// «alimento»: cómo se dice en la pregunta (tiene que ser un alias del alimento en foods.js).
const VIDEOS = [
  { n: 1, nombre: 'tataki-de-atun', alimento: 'tataki de atún', foodId: 'pescado-crudo' },
];

const LABEL = { si: 'Sí', cuidado: 'Con cuidado', no: 'Mejor no' };
const COLOR = { si: '#245443', cuidado: '#b04f10', no: '#7a332c' };
const AVISO = 'Orientativa. No sustituye el consejo de tu matrona, ginecólogo o médico.';

// Tiempos (segundos)
const T = { cuenta: 3.2, resultado: 8.2, porque: 9.4, lugar: 12.8, cierre: 16.6, fin: 20.6 };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---- Escena (HTML + una función render(t) que coloca cada cosa en el instante t) -------------------------
function pagina(v) {
  const c = COLOR[v.level];
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@font-face{font-family:F;font-weight:300 900;src:url('${font('fraunces-latin-var.woff2')}') format('woff2')}
@font-face{font-family:S;font-weight:300 900;src:url('${font('sourcesans3-latin-var.woff2')}') format('woff2')}
*{box-sizing:border-box}
html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden}
body{background:#f3eee6;color:#241f1a;font-family:S,sans-serif;position:relative}
.capa{position:absolute;inset:0}
.f{font-family:F}
/* zona útil: 250 px libres arriba y 350 abajo */
.marca{position:absolute;top:262px;left:0;right:0;text-align:center;font-family:F;font-weight:600;font-size:34px;letter-spacing:.01em}
.aviso{position:absolute;left:110px;right:110px;bottom:362px;text-align:center;font-size:32px;line-height:1.25;text-wrap:balance}
/* pregunta */
#pregunta{display:flex;flex-direction:column;align-items:center;padding:360px 90px 0}
#pregunta .q1{font-family:F;font-weight:500;font-size:68px;line-height:1.08;text-align:center;margin:0}
#pregunta .q2{font-family:F;font-weight:700;font-size:104px;line-height:1.02;text-align:center;margin:14px 0 0;color:#8d4324}
.plato{width:500px;height:500px;border-radius:50%;background:#fffdf8;box-shadow:inset 0 0 0 2px #e3dacd;display:flex;align-items:center;justify-content:center}
.plato svg{width:450px;height:450px}
#pregunta .plato{margin-top:64px}
/* cuenta atrás */
#cuenta{display:flex;flex-direction:column;align-items:center}
#cuenta .mini{position:absolute;top:340px;left:90px;right:90px;text-align:center;font-family:F;font-weight:600;font-size:56px;line-height:1.1}
#cuenta .mini b{color:#8d4324}
#reloj{position:absolute;top:600px;left:50%;width:560px;height:560px;margin-left:-280px}
#num{position:absolute;top:600px;left:50%;width:560px;height:560px;margin-left:-280px;display:flex;align-items:center;justify-content:center;font-family:F;font-weight:700;font-size:250px;color:#241f1a}
#cuenta .pide{position:absolute;top:1230px;left:0;right:0;display:flex;justify-content:center}
#cuenta .pide span{display:inline-flex;align-items:center;gap:22px;background:#245443;color:#fffdf8;font-weight:700;font-size:50px;padding:22px 44px;border-radius:999px}
/* resultado */
#resultado{background:${c};color:#fffdf8}
#resultado .que{position:absolute;top:360px;left:90px;right:90px;text-align:center;font-family:F;font-weight:500;font-size:58px;line-height:1.1;opacity:.92}
#resultado .pill{position:absolute;top:520px;left:0;right:0;display:flex;justify-content:center}
#resultado .pill span{background:#fffdf8;color:${c};font-family:F;font-weight:700;font-size:${v.level === 'cuidado' ? 118 : 136}px;padding:20px 70px 30px;border-radius:999px;box-shadow:0 14px 0 rgba(36,31,26,.18)}
#resultado .frase{position:absolute;top:820px;left:96px;right:96px;text-align:center;font-family:F;font-weight:600;font-size:66px;line-height:1.16}
#resultado .detalle{position:absolute;top:1200px;left:120px;right:120px;text-align:center;font-size:40px;line-height:1.3;opacity:.92}
/* en su lugar */
#lugar .tarjeta{position:absolute;top:380px;left:80px;right:80px;background:#fffdf8;border:3px solid #e3dacd;border-radius:44px;padding:64px 64px 70px}
#lugar h2{font-family:F;font-weight:700;font-size:84px;margin:0 0 30px;color:#245443}
#lugar .alt{font-size:56px;line-height:1.26;margin:0}
#lugar .preg{position:absolute;top:1090px;left:80px;right:80px;background:#e6d8bd;border-radius:40px;padding:44px 56px}
#lugar .preg small{display:block;font-size:34px;font-weight:700;color:#8d4324;margin-bottom:12px;text-transform:uppercase;letter-spacing:.06em}
#lugar .preg p{margin:0;font-family:F;font-weight:500;font-size:52px;line-height:1.16}
/* cierre */
#cierre{background:#e4ece6;display:flex;flex-direction:column;align-items:center}
#cierre h2{position:absolute;top:400px;left:80px;right:80px;text-align:center;font-family:F;font-weight:700;font-size:100px;line-height:1.05;margin:0;color:#241f1a}
#cierre .com{position:absolute;top:690px;left:0;right:0;display:flex;justify-content:center}
#cierre .com span{display:inline-flex;align-items:center;gap:22px;background:#245443;color:#fffdf8;font-weight:700;font-size:54px;padding:24px 48px;border-radius:999px}
#cierre .fuente{position:absolute;top:900px;left:90px;right:90px;text-align:center;font-size:40px;color:#3d3832}
#cierre .app{position:absolute;top:1080px;left:90px;right:90px;text-align:center;font-size:40px;line-height:1.3;color:#3d3832}
#cierre .app b{font-family:F;font-weight:600;color:#245443}
</style></head><body>
<div class="capa" id="pregunta">
  <p class="q1">¿Crees que una embarazada puede comer</p>
  <p class="q2">${esc(v.alimento)}?</p>
  <div class="plato">${v.svg}</div>
</div>
<div class="capa" id="cuenta">
  <p class="mini">¿Una embarazada puede comer <b>${esc(v.alimento)}</b>?</p>
  <svg id="reloj" viewBox="0 0 560 560">
    <circle cx="280" cy="280" r="262" fill="#fffdf8" stroke="#e3dacd" stroke-width="4"/>
    <circle cx="280" cy="280" r="262" fill="none" stroke="#e6d8bd" stroke-width="26"/>
    <circle id="aro" cx="280" cy="280" r="262" fill="none" stroke="#8d4324" stroke-width="26" stroke-linecap="round" transform="rotate(-90 280 280)" stroke-dasharray="1646.2" stroke-dashoffset="0"/>
  </svg>
  <div id="num">5</div>
  <div class="pide"><span>${bocadillo('#fffdf8')}Responde en los comentarios</span></div>
</div>
<div class="capa" id="resultado">
  <p class="que">¿${esc(cap(v.alimento))}?</p>
  <div class="pill"><span>${esc(v.label)}</span></div>
  <p class="frase">${esc(v.phrase)}</p>
  ${v.detalle ? `<p class="detalle">${esc(v.detalle)}</p>` : ''}
</div>
<div class="capa" id="lugar">
  <div class="tarjeta"><h2>${esc(v.lugarTitulo)}</h2><p class="alt">${esc(v.lugarTexto)}</p></div>
  ${v.question ? `<div class="preg"><small>Pregunta al pedir</small><p>«${esc(v.question)}»</p></div>` : ''}
</div>
<div class="capa" id="cierre">
  <h2>¿No estás de acuerdo?</h2>
  <div class="com"><span>${bocadillo('#fffdf8')}Déjalo en comentarios</span></div>
  <p class="fuente">Fuente: ${esc(v.source)}</p>
  <p class="app">Respuesta de <b>¿Puedo comerlo?</b>,<br>app gratis · enlace en la bio</p>
</div>
<p class="marca" id="marca">¿Sí, con cuidado o mejor no?</p>
<p class="aviso" id="aviso">${AVISO}</p>
<script>
const T = ${JSON.stringify(T)};
const C = ${JSON.stringify({ c })};
const $ = (s) => document.querySelector(s);
const cl = (x) => Math.max(0, Math.min(1, x));
const eo = (x) => 1 - Math.pow(1 - cl(x), 3);              // ease-out
const back = (x) => { x = cl(x); const s = 1.7; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const ent = (t, a, d = .45) => cl((t - a) / d);              // 0→1 desde a
function show(el, on) { el.style.display = on ? '' : 'none'; }
function fade(el, t, a, dy = 40, d = .45) { const k = eo(ent(t, a, d)); el.style.opacity = k; el.style.transform = 'translateY(' + (1 - k) * dy + 'px)'; }
function pop(el, t, a, d = .5) { const k = back(ent(t, a, d)); el.style.opacity = cl(ent(t, a, d / 2)); el.style.transform = 'scale(' + (.6 + .4 * k) + ')'; }
window.render = (t) => {
  const P = $('#pregunta'), K = $('#cuenta'), R = $('#resultado'), L = $('#lugar'), Z = $('#cierre');
  show(P, t < T.cuenta); show(K, t >= T.cuenta && t < T.resultado); show(R, t >= T.resultado && t < T.lugar);
  show(L, t >= T.lugar && t < T.cierre); show(Z, t >= T.cierre);
  // pregunta
  fade($('#pregunta .q1'), t, 0.05); pop($('#pregunta .q2'), t, 0.45, .55); pop($('#pregunta .plato'), t, 1.0, .6);
  // cuenta atrás
  if (t >= T.cuenta && t < T.resultado) {
    const e = t - T.cuenta;                     // 0..5
    const s = Math.min(4, Math.floor(e));
    const frac = e - Math.floor(e);
    $('#num').textContent = 5 - s;
    const k = 1 + .22 * Math.max(0, 1 - frac / .25);
    $('#num').style.transform = 'scale(' + k + ')';
    $('#aro').setAttribute('stroke-dashoffset', (1646.2 * cl(e / 5)).toFixed(1));
    fade($('#cuenta .mini'), t, T.cuenta, 20, .3);
    const pk = 1 + .04 * Math.sin(e * Math.PI * 2);
    $('#cuenta .pide span').style.transform = 'scale(' + pk + ')';
  }
  // resultado: un círculo de color que se abre desde el centro
  if (t >= T.resultado && t < T.lugar) {
    const r = eo(ent(t, T.resultado, .45)) * 1300;
    R.style.clipPath = 'circle(' + r + 'px at 50% 50%)';
    fade($('#resultado .que'), t, T.resultado + .15, 20);
    pop($('#resultado .pill'), t, T.resultado + .2, .55);
    fade($('#resultado .frase'), t, T.porque, 40, .5);
    const d = $('#resultado .detalle'); if (d) fade(d, t, T.porque + 1.1, 30, .5);
  }
  if (t >= T.lugar && t < T.cierre) {
    fade($('#lugar .tarjeta'), t, T.lugar, 60, .5);
    const q = $('#lugar .preg'); if (q) fade(q, t, T.lugar + 1.0, 40, .5);
  }
  if (t >= T.cierre) {
    pop($('#cierre h2'), t, T.cierre, .55); pop($('#cierre .com'), t, T.cierre + .45, .55);
    fade($('#cierre .fuente'), t, T.cierre + .9, 20); fade($('#cierre .app'), t, T.cierre + 1.2, 20);
  }
  // marca y aviso: siempre; color según el fondo
  const sobreColor = t >= T.resultado + .3 && t < T.lugar;
  $('#marca').style.color = sobreColor ? '#fffdf8' : '#245443';
  $('#aviso').style.color = sobreColor ? '#fffdf8' : '#5c564e';
  $('#marca').style.display = t >= T.cierre ? 'none' : '';
};
</script></body></html>`;
}

function bocadillo(col) {
  return `<svg width="58" height="52" viewBox="0 0 58 52" aria-hidden="true"><path d="M8 4h42a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H26l-12 10v-10H8a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z" fill="none" stroke="${col}" stroke-width="4.5" stroke-linejoin="round"/><circle cx="18" cy="22" r="3.6" fill="${col}"/><circle cx="29" cy="22" r="3.6" fill="${col}"/><circle cx="40" cy="22" r="3.6" fill="${col}"/></svg>`;
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---- Sonido: tic-tac durante la cuenta atrás y una campanilla al revelar ----------------------------------
function audioWav(file, dur) {
  const SR = 44100;
  const N = Math.ceil(dur * SR);
  const buf = new Float32Array(N);
  const add = (t0, fn, len) => {
    const i0 = Math.floor(t0 * SR);
    for (let i = 0; i < len * SR && i0 + i < N; i++) buf[i0 + i] += fn(i / SR);
  };
  // «tic» y «tac»: clic de madera (senos amortiguados + un pelín de ruido), el tac más grave
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
  const clic = (f) => (x) => Math.exp(-x * 90) * (0.55 * Math.sin(2 * Math.PI * f * x) + 0.25 * Math.sin(2 * Math.PI * f * 2.7 * x) + 0.18 * rnd());
  for (let s = 0; s < 5; s++) {
    add(T.cuenta + s, clic(1900), 0.12);
    add(T.cuenta + s + 0.5, clic(1250), 0.12);
  }
  // campanilla al revelar: acorde suave
  const campana = (fs, amp) => (x) => {
    let v = 0;
    fs.forEach((f, k) => (v += Math.sin(2 * Math.PI * f * x) * Math.exp(-x * (2.2 + k))));
    return amp * v * Math.min(1, x * 200);
  };
  add(T.resultado, campana([880, 1108.7, 1318.5], 0.16), 2.2);
  // «pop» suave al cambiar de escena
  const pop = (x) => 0.35 * Math.exp(-x * 40) * Math.sin(2 * Math.PI * (420 + 600 * Math.exp(-x * 30)) * x);
  [0.45, T.porque, T.lugar, T.cierre].forEach((t) => add(t, pop, 0.2));
  // a WAV 16 bits mono
  const data = Buffer.alloc(N * 2);
  for (let i = 0; i < N; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i] * 0.9)) * 32767), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

// ---- Datos del alimento: copiados de foods.js ------------------------------------------------------------
async function datos(v) {
  const { FOODS } = await import(pathToFileURL(path.join(ROOT, 'src', 'engine', 'foods.js')).href);
  const { categoryFor } = await import(pathToFileURL(path.join(ROOT, 'src', 'ui', 'art-ui.js')).href);
  const { categoriaSvg } = await import(pathToFileURL(path.join(ROOT, 'src', 'ui', 'art', 'categorias.js')).href);
  const f = FOODS.find((x) => x.id === v.foodId);
  if (!f) throw new Error(`No está en foods.js: ${v.foodId}`);
  const norm = (s) => s.toLowerCase();
  if (!f.aliases.map(norm).includes(norm(v.alimento)) && norm(f.name) !== norm(v.alimento))
    throw new Error(`«${v.alimento}» no es un alias de ${f.id} en foods.js`);
  // Una frase literal del porqué (detail) que nombre la recomendación de la fuente, si la hay.
  const frases = f.detail.split(/(?<=\.)\s+/);
  const detalle = frases.find((s) => /recomienda|señala/.test(s)) || null;
  return {
    ...v,
    level: f.level,
    label: LABEL[f.level],
    phrase: f.phrase,
    detalle,
    lugarTitulo: f.alternative ? 'En su lugar' : 'Ojo',
    lugarTexto: f.alternative || (f.ojo || []).join(' '),
    question: f.question,
    source: f.source,
    svg: categoriaSvg(categoryFor({ foodId: f.id, title: f.name }), { animada: false }),
  };
}

async function hacer(browser, v) {
  const base = `${String(v.n).padStart(2, '0')}-${v.nombre}`;
  const mp4 = path.join(OUT, `${base}.mp4`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-video-'));
  const wav = path.join(tmp, 'audio.wav');
  audioWav(wav, T.fin);

  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.setContent(pagina(v), { waitUntil: 'load' });
  // Las capas ocultas no piden la letra: se cargan todas antes de empezar.
  await page.evaluate(async () => {
    for (const w of [400, 500, 600, 700]) { await document.fonts.load(`${w} 40px F`); await document.fonts.load(`${w} 40px S`); }
    await document.fonts.ready;
  });

  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-i', wav,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart',
    mp4,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fin = new Promise((ok, ko) => ff.on('close', (c) => (c === 0 ? ok() : ko(new Error(`ffmpeg salió con ${c}`)))));

  const total = Math.round(T.fin * FPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.render(t), i / FPS);
    const png = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await fin;

  // Portada: la pregunta con el plato, sin la respuesta (franja de color a la izquierda)
  await page.evaluate(() => window.render(2.9));
  await page.addStyleTag({ content: `body::before{content:'';position:absolute;left:0;top:0;bottom:0;width:22px;background:${COLOR[v.level]};z-index:9}` });
  await page.screenshot({ path: path.join(OUT, `${base}-portada.jpg`), type: 'jpeg', quality: 88 });
  await page.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`✓ ${path.relative(ROOT, mp4)}`);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const filtro = process.argv[2];
  const lista = VIDEOS.filter((v) => !filtro || v.nombre.includes(filtro));
  const browser = await chromium.launch();
  for (const v of lista) await hacer(browser, await datos(v));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
