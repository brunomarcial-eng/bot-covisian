// Vídeos del formato JUEGO («¿Crees que una embarazada puede comer…?») para Reels y Shorts.
//
// Historia, narrada por una voz de mujer:
//   1. Restaurante: ella mira la carta.            «Cena en un japonés. Y en la carta…»
//   2. La carta, con el plato rodeado.              «¿Crees que una embarazada puede comer…?»
//   3. Reloj de arena, 5 s, tic-tac y comentarios.  «Tienes cinco segundos. Responde en los comentarios.»
//   4. Sello con la respuesta y su color.           «Mejor no.»
//   5. La lupa: el porqué.                          frase de la app + la recomendación de la fuente
//   6. En su lugar: los platos alternativos.        «En su lugar: …» (alternativa de la app)
//   7. Ella se lo pregunta al camarero.             «Y al pedir, pregunta: …» (pregunta de la app)
//   8. Cierre.                                      «¿No estás de acuerdo? Déjalo en comentarios.»
//
//   node scripts/videos-juego.cjs            → hace todos los vídeos de la lista
//   node scripts/videos-juego.cjs tataki     → solo los que contienen «tataki» en el nombre
//
// Salida: difusion/videos/<nn>-<nombre>.mp4 y su portada .jpg (1080×1920).
// Todo lo que se dice del alimento sale de src/engine/foods.js. Lo que no es del alimento (la escena del
// restaurante, «Tienes cinco segundos…») es ambientación y no afirma nada sobre comida.
// Sonido: voz sintética (scripts/videos-voz.py), y efectos y música generados aquí. Nada con derechos.
// Necesita Playwright con Chromium, ffmpeg y Python con kokoro-onnx (ver videos-voz.py).
// Variables: VOZ_PY (Python con kokoro-onnx; por defecto python3) y KOKORO_DIR (carpeta del modelo).

const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawn, execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'difusion', 'videos');
const CACHE = path.join(os.tmpdir(), 'puedo-comerlo-voz');
const font = (f) => `data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, 'fonts', f)).toString('base64')}`;

const W = 1080;
const H = 1920;
const FPS = 30;
const SR = 44100;

// ---- La lista de vídeos JUEGO ----------------------------------------------------------------------------
// alimento: cómo se dice en la pregunta (tiene que ser un alias del alimento en foods.js).
// escena: frase de ambientación, estilo del local y la carta (platos inventados; «resaltado» es el nuestro).
// plato: dibujo del plato. bichos: lo que sale en la lupa, con la palabra de la frase que lo nombra.
// alternativas: dibujo y etiqueta (fragmento literal de la alternativa de foods.js).
const VIDEOS = [
  {
    n: 1, nombre: 'tataki-de-atun', alimento: 'tataki de atún', foodId: 'pescado-crudo',
    escena: { intro: 'Cena en un japonés. Y en la carta…', estilo: 'japones', carta: ['Edamame', 'Gyozas', 'Tataki de atún', 'Ramen'], resaltado: 2 },
    plato: 'tataki',
    lupa: { fondo: '#d9606a', vetas: '#e98a8e', bichos: [{ tipo: 'listeria', palabra: 'listeria', etiqueta: 'Listeria' }, { tipo: 'anisakis', palabra: 'anisakis', etiqueta: 'Anisakis' }] },
    alternativas: [
      { arte: 'pescado', etiqueta: 'Hecho a la plancha', palabra: 'plancha' },
      { arte: 'sushiVegetal', etiqueta: 'Sushi vegetal', palabra: 'sushi' },
    ],
    comentarios: ['¡Sí!', 'Yo diría que no', 'Ni idea…', 'Mmm…'],
  },
];

const LABEL = { si: 'Sí', cuidado: 'Con cuidado', no: 'Mejor no' };
const COLOR = { si: '#245443', cuidado: '#b04f10', no: '#7a332c' };
const AVISO = 'Orientativa. No sustituye el consejo de tu matrona, ginecólogo o médico.';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---- Datos del alimento: copiados de foods.js ------------------------------------------------------------
async function datos(v) {
  const { FOODS } = await import(pathToFileURL(path.join(ROOT, 'src', 'engine', 'foods.js')).href);
  const f = FOODS.find((x) => x.id === v.foodId);
  if (!f) throw new Error(`No está en foods.js: ${v.foodId}`);
  const norm = (s) => s.toLowerCase();
  if (!f.aliases.map(norm).includes(norm(v.alimento)) && norm(f.name) !== norm(v.alimento))
    throw new Error(`«${v.alimento}» no es un alias de ${f.id} en foods.js`);
  const detalle = f.detail.split(/(?<=\.)\s+/).find((s) => /recomienda|señala/.test(s)) || '';
  const lugar = f.alternative ? `En su lugar: ${minus(f.alternative)}` : `Ojo: ${(f.ojo || []).join(' ')}`;
  for (const a of v.alternativas) if (!lugar.toLowerCase().includes(a.palabra)) throw new Error(`«${a.palabra}» no está en la alternativa`);
  const frases = [
    { id: 'intro', text: v.escena.intro },
    { id: 'pregunta', text: `¿Crees que una embarazada puede comer ${v.alimento}?` },
    { id: 'cuenta', text: 'Tienes cinco segundos. Responde en los comentarios.' },
    { id: 'veredicto', text: `${LABEL[f.level]}.` },
    { id: 'porque', text: `${f.phrase} ${detalle}`.trim() },
    { id: 'lugar', text: lugar },
    ...(f.question ? [{ id: 'pide', text: `Y al pedir, pregunta: ${minus(f.question)}` }] : []),
    { id: 'cierre', text: '¿No estás de acuerdo? Déjalo en comentarios.' },
  ];
  return { ...v, food: f, level: f.level, label: LABEL[f.level], color: COLOR[f.level], frases, question: f.question, source: f.source };
}
const minus = (s) => s.replace(/^(¿?)(\p{Lu})(?!\p{Lu})/u, (m, a, b) => a + b.toLowerCase());

// ---- Voz ------------------------------------------------------------------------------------------------
function voz(v) {
  const dir = path.join(CACHE, v.nombre);
  fs.mkdirSync(dir, { recursive: true });
  const json = path.join(dir, 'frases.json');
  fs.writeFileSync(json, JSON.stringify(v.frases));
  const py = process.env.VOZ_PY || 'python3';
  const out = execFileSync(py, ['-I', path.join(__dirname, 'videos-voz.py'), json, dir], { encoding: 'utf8', env: process.env });
  const durs = JSON.parse(out.trim().split('\n').pop());
  return { dir, durs };
}

// ---- Guion de tiempos -----------------------------------------------------------------------------------
function tiempos(v, durs) {
  const planos = [];
  const voces = [];
  let t = 0;
  const plano = (id, capa, dur, extra = {}) => { planos.push({ id, capa, a: t, b: t + dur, ...extra }); t += dur; };
  const habla = (id, desde) => { voces.push({ id, a: desde, b: desde + durs[id], text: v.frases.find((f) => f.id === id).text }); return desde + durs[id]; };

  let fin = habla('intro', 0.35); plano('restaurante', 'rest', fin + 0.25);
  fin = habla('pregunta', t + 0.3); plano('carta', 'carta', fin + 0.45 - t);
  fin = habla('cuenta', t + 0.25); plano('cuenta', 'cuenta', Math.max(5, fin + 0.5 - t));
  fin = habla('veredicto', t + 0.45); plano('veredicto', 'color', fin + 0.55 - t);
  fin = habla('porque', t + 0.35); plano('porque', 'color', fin + 0.45 - t);
  fin = habla('lugar', t + 0.35); plano('lugar', 'lugar', fin + 0.6 - t);
  if (durs.pide) { fin = habla('pide', t + 0.35); plano('pide', 'rest', fin + 0.6 - t); }
  fin = habla('cierre', t + 0.4); plano('cierre', 'fin', fin + 2.2 - t);
  return { planos, voces, total: t };
}

// Momento en que la voz dice una palabra (reparto proporcional a las letras).
function palabras(texto, a, b) {
  const ws = texto.split(/\s+/);
  const peso = ws.map((w) => w.length + 2);
  const total = peso.reduce((x, y) => x + y, 0);
  let acc = 0;
  return ws.map((w, i) => { const s = a + 0.05 + ((b - a - 0.1) * acc) / total; acc += peso[i]; return { w, t: s }; });
}
function momento(voces, id, palabra) {
  const vz = voces.find((x) => x.id === id);
  const p = palabras(vz.text, vz.a, vz.b).find((x) => x.w.toLowerCase().includes(palabra));
  return p ? p.t : vz.a;
}

// ---- La página ------------------------------------------------------------------------------------------
async function pagina(v, guion) {
  const A = await import(pathToFileURL(path.join(__dirname, 'videos-arte.mjs')).href);
  const { categoriaSvg } = await import(pathToFileURL(path.join(ROOT, 'src', 'ui', 'art', 'categorias.js')).href);
  const appPlato = (cat) => categoriaSvg(cat, { animada: false }).replace('<svg ', '<svg x="-80" y="-80" width="160" height="160" ');
  const arte = { tataki: A.platoTataki, sushiVegetal: A.platoSushiVegetal };
  const dibujo = (k) => (arte[k] ? `<g transform="scale(.9)">${arte[k]()}</g>` : `<g transform="scale(3.3)">${appPlato(k)}</g>`);
  const platoMesa = (k) => `<g transform="translate(760 1205) scale(.55 .26)">${dibujo(k)}</g>`;
  const c = v.color;
  const etiqueta = (txt) => { const w = 60 + txt.length * 30; return `<g transform="translate(0 330)"><rect x="${-w / 2}" y="-48" width="${w}" height="96" rx="48" fill="#245443"/><text y="18" text-anchor="middle" font-family="S" font-weight="800" font-size="52" fill="#fffdf8">${esc(txt)}</text></g>`; };

  // Capas (cada una es una escena a pantalla completa)
  const rest = `${A.fondoRestaurante(v.escena.estilo)}${A.lampara(640, 560)}${A.silla(200, 1000)}` +
    `<g transform="translate(330 730)">${A.mujer({ textoCarta: 'Carta' })}</g>` +
    `<g id="cam" transform="translate(1000 760)">${A.camarero()}</g>` +
    `${A.mesa(430, 1080, 1230)}${A.vaso(960, 1225)}`;
  const carta = `<rect width="1080" height="1920" fill="${A.P.arenaO}"/>` +
    `<g id="cartaG">${A.cartaCerca('Carta', v.escena.carta.map(esc), v.escena.resaltado)}</g>` +
    `<g id="platoCarta" transform="translate(700 1180)"><g class="in"><g transform="rotate(-6) scale(.62)">${dibujo(v.plato)}</g></g></g>`;
  const cuenta = `<rect width="1080" height="1920" fill="${A.P.crema}"/>` +
    `<g id="reloj" transform="translate(300 790)"><g class="in"></g></g>` +
    v.comentarios.map((m, i) => `<g class="com" data-i="${i}" transform="translate(${i % 2 ? 500 : 80} ${1000 + i * 0})"><g class="in">${A.comentario(esc(m), [A.P.melocoton, A.P.salviaL, A.P.arena, A.P.melocoton][i % 4])}</g></g>`).join('');
  const color = `<rect width="1080" height="1920" fill="${c}"/>` +
    `<g id="platoV" transform="translate(540 800)"><g class="in"><g transform="scale(1.35)">${dibujo(v.plato)}</g></g></g>` +
    `<g id="lupa" transform="translate(520 760)"><g class="in">${A.lupa({ fondo: v.lupa.fondo, vetas: v.lupa.vetas, bichos: v.lupa.bichos.map((b) => b.tipo) })}</g></g>` +
    `<g id="sello" transform="translate(540 820)"><g class="in">${A.sello(esc(v.label), c)}</g></g>`;
  const lugar = `<rect width="1080" height="1920" fill="${A.P.crema}"/>` +
    `<g id="platoFuera" transform="translate(540 780)"><g class="in">${dibujo(v.plato)}<path d="M-200-200L200 200M200-200L-200 200" stroke="${c}" stroke-width="34" stroke-linecap="round" class="tache" opacity="0"/></g></g>` +
    v.alternativas.map((a, i) => `<g class="alt" data-i="${i}" transform="translate(540 760)"><g class="in">${dibujo(a.arte)}${etiqueta(a.etiqueta)}</g></g>`).join('');
  const fin = `${A.fondoRestaurante(v.escena.estilo)}${A.lampara(640, 560)}${A.silla(200, 1000)}` +
    `<g transform="translate(330 730)">${A.mujer({ conCarta: false, sonrisa: 1 })}</g>` +
    `${A.mesa(430, 1080, 1230)}${A.vaso(960, 1225)}${platoMesa(v.alternativas[0].arte)}`;

  const svg = (id, body) => `<div class="capa" id="${id}"><svg viewBox="0 0 1080 1920" width="1080" height="1920"><g class="cam">${body}</g></svg></div>`;
  const chips = v.lupa.bichos.map((b, i) => `<span class="chip" data-i="${i}">${esc(b.etiqueta)}</span>`).join('');

  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@font-face{font-family:F;font-weight:300 900;src:url('${font('fraunces-latin-var.woff2')}') format('woff2')}
@font-face{font-family:S;font-weight:300 900;src:url('${font('sourcesans3-latin-var.woff2')}') format('woff2')}
*{box-sizing:border-box}
html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#f3eee6;font-family:S,sans-serif;color:#241f1a}
.capa{position:absolute;inset:0;display:none;will-change:transform}
.capa svg{display:block}
.sobre{position:absolute;left:0;right:0;text-align:center;display:none}
.titulo{top:300px;font-family:F;font-weight:700;font-size:84px;line-height:1.05;padding:0 70px}
.mini{top:300px;font-family:F;font-weight:600;font-size:54px;line-height:1.12;padding:0 80px}
.mini b{color:#8d4324}
#num{position:absolute;left:600px;top:560px;width:380px;height:460px;display:none;align-items:center;justify-content:center;font-family:F;font-weight:800;font-size:330px;color:#241f1a}
.chips{top:1150px;display:none;gap:26px;justify-content:center}
.chip{display:inline-block;background:#fffdf8;color:${c};font-weight:800;font-size:52px;padding:14px 38px;border-radius:999px;opacity:0;margin:0 12px;box-shadow:0 8px 0 rgba(36,31,26,.18)}
.chipAlt{color:#245443;font-size:48px}
#bocadillo{position:absolute;left:70px;right:70px;top:270px;background:#fffdf8;border-radius:44px;padding:40px 50px;font-family:F;font-weight:600;font-size:56px;line-height:1.16;display:none;box-shadow:0 12px 0 rgba(36,31,26,.14)}
#bocadillo:after{content:'';position:absolute;left:250px;bottom:-46px;border:26px solid transparent;border-top:34px solid #fffdf8;border-left:10px solid transparent}
#bocadillo small{display:block;font-family:S;font-size:32px;font-weight:800;color:#8d4324;letter-spacing:.06em;text-transform:uppercase;margin-bottom:10px}
#cierreCaja{position:absolute;left:70px;right:70px;top:280px;background:#fffdf8;border-radius:48px;padding:50px 40px 56px;text-align:center;display:none;box-shadow:0 14px 0 rgba(36,31,26,.14)}
#cierreCaja h2{font-family:F;font-weight:800;font-size:92px;line-height:1.02;margin:0 0 34px}
#cierreCaja .pill{display:inline-flex;align-items:center;gap:20px;background:#245443;color:#fffdf8;font-weight:800;font-size:52px;padding:22px 44px;border-radius:999px}
#cierreApp{position:absolute;left:90px;right:90px;top:1300px;text-align:center;font-size:40px;line-height:1.3;display:none;background:rgba(255,253,248,.92);border-radius:30px;padding:22px 26px}
#cierreApp b{font-family:F;font-weight:700;color:#245443}
#pide{position:absolute;left:0;right:0;top:1400px;display:none;justify-content:center}
#pide span{display:inline-flex;align-items:center;gap:20px;background:#245443;color:#fffdf8;font-weight:800;font-size:50px;padding:20px 42px;border-radius:999px}
#subs{position:absolute;left:60px;right:60px;bottom:430px;text-align:center;font-weight:800;font-size:64px;line-height:1.14;color:#fffdf8;paint-order:stroke fill;-webkit-text-stroke:11px #241f1a;text-wrap:balance}
#subs .on{color:#f2cd3a}
#aviso{position:absolute;left:0;right:0;bottom:356px;display:flex;justify-content:center}
#aviso span{background:rgba(255,253,248,.88);color:#3d3832;font-size:27px;font-weight:600;padding:8px 22px;border-radius:999px}
#franja{position:absolute;left:0;top:0;bottom:0;width:22px;background:${c};display:none}
.sobre,#num,#bocadillo,#pide,#cierreCaja,#cierreApp,#subs,#aviso,#franja{z-index:10}
</style></head><body>
${svg('rest', rest)}${svg('carta', carta)}${svg('cuenta', cuenta)}${svg('color', color)}${svg('lugar', lugar)}${svg('fin', fin)}
<p class="sobre mini" id="miniQ">¿Una embarazada puede comer <b>${esc(v.alimento)}</b>?</p>
<div id="num">5</div>
<p class="sobre titulo" id="porqueT" style="color:#fffdf8">¿Por qué?</p>
<div class="sobre chips" id="chipsB">${chips}</div>
<p class="sobre titulo" id="lugarT" style="color:#245443">En su lugar</p>
<div id="bocadillo"><small>Pregunta al pedir</small>«${esc(v.question || '')}»</div>
<div id="pide"><span>${bocadillo()}Responde en los comentarios</span></div>
<div id="cierreCaja"><h2>¿No estás de acuerdo?</h2><span class="pill">${bocadillo()}Déjalo en comentarios</span></div>
<div id="cierreApp">Fuente: ${esc(v.source)}<br>Respuesta de <b>¿Puedo comerlo?</b> · app gratis, enlace en la bio</div>
<div id="subs"></div>
<div id="aviso"><span>${AVISO}</span></div>
<div id="franja"></div>
<script>
const G = ${JSON.stringify(guion)};
const V = ${JSON.stringify({ comentarios: v.comentarios.length, bichos: v.lupa.bichos.map((b) => b.t), alts: v.alternativas.map((a) => a.t) })};
const RELOJ = ${JSON.stringify(Array.from({ length: 41 }, (_, i) => A.relojArena(i / 40)))};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = (x) => Math.max(0, Math.min(1, x));
const eo = (x) => 1 - Math.pow(1 - cl(x), 3);
const eio = (x) => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x) => { x = cl(x); const s = 1.9; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const show = (el, on, d = 'block') => { if (window.__prev && !el.closest('.capa')) return; el.style.display = on ? d : 'none'; };
// «in»: aparece con rebote (escala) y opacidad
function pop(g, t, a, d = .5, base = '') {
  const k = back((t - a) / d);
  const el = g.classList && g.classList.contains('in') ? g : $('.in', g) || g;
  el.style.opacity = cl((t - a) / (d * .4));
  el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center';
  el.style.transform = base + ' scale(' + Math.max(0.001, .3 + .7 * k) + ')';
}
function fadeUp(el, t, a, d = .4, dy = 40) { const k = eo((t - a) / d); el.style.opacity = k; el.style.transform = 'translateY(' + (1 - k) * dy + 'px)'; }
function cam(capa, s, cx, cy, dx = 0, dy = 0) { $('.cam', capa).setAttribute('transform', 'translate(' + (cx + dx) + ' ' + (cy + dy) + ') scale(' + s + ') translate(' + (-cx) + ' ' + (-cy) + ')'); }

function subtitulos(t) {
  const el = $('#subs');
  const vz = G.voces.find((x) => t >= x.a - .1 && t <= x.b + .25 && !['veredicto', 'cierre'].includes(x.id));
  if (!vz || window.PORTADA) { el.innerHTML = ''; return; }
  const ws = G.palabras[vz.id];
  // trozos de ~34 letras
  const trozos = []; let cur = [], n = 0;
  ws.forEach((w, i) => { if (n + w.w.length > 34 && cur.length) { trozos.push(cur); cur = []; n = 0; } cur.push(i); n += w.w.length + 1; });
  if (cur.length) trozos.push(cur);
  let act = 0; ws.forEach((w, i) => { if (t >= w.t) act = i; });
  const tz = trozos.find((z) => z.includes(act)) || trozos[0];
  el.innerHTML = tz.map((i) => '<span' + (i === act ? ' class="on"' : '') + '>' + ws[i].w + '</span>').join(' ');
  const a0 = ws[tz[0]].t; const k = back((t - a0 + .02) / .25);
  el.style.transform = 'scale(' + (.85 + .15 * k) + ')';
}

window.render = (t) => {
  const P = G.planos;
  const i = Math.max(0, P.findIndex((p) => t >= p.a && t < p.b) === -1 ? P.length - 1 : P.findIndex((p) => t >= p.a && t < p.b));
  const p = P[i]; const u = t - p.a; const prev = P[i - 1];
  const TR = .32;
  $$('.capa').forEach((c) => { c.style.display = 'none'; c.style.transform = ''; c.style.filter = ''; c.style.clipPath = ''; c.style.zIndex = 0; });
  ['#miniQ', '#num', '#porqueT', '#chipsB', '#lugarT', '#bocadillo', '#pide', '#cierreCaja', '#cierreApp'].forEach((s) => show($(s), false));
  const capa = $('#' + p.capa); show(capa, true); capa.style.zIndex = 2;
  // transición: barrido lateral con desenfoque (salvo el círculo de color del veredicto)
  if (prev && prev.capa !== p.capa && u < TR) {
    const old = $('#' + prev.capa); show(old, true); old.style.zIndex = 1;
    const k = eio(u / TR);
    if (p.id === 'veredicto') { capa.style.clipPath = 'circle(' + (k * 1300) + 'px at 50% 42%)'; }
    else {
      capa.style.transform = 'translateX(' + (1 - k) * 1080 + 'px)'; old.style.transform = 'translateX(' + (-k * 540) + 'px)';
      const b = Math.sin(k * Math.PI) * 14; capa.style.filter = 'blur(' + b + 'px)'; old.style.filter = 'blur(' + b + 'px)';
      window.__prev = true; renderPlano(prev, t - prev.a, old); window.__prev = false;
    }
  }
  renderPlano(p, u, capa);
  subtitulos(t);
};

function vida(capa, t) {
  // lámpara, cortinilla, parpadeo y respiración
  const l = $('#lampara', capa); if (l) l.setAttribute('transform', 'rotate(' + (Math.sin(t * 1.5) * 2.2) + ' 640 0)');
  const o = $('#ojo', capa); if (o) { const b = (t % 3.1) < .13 ? .12 : 1; o.style.transform = 'scaleY(' + b + ')'; }
  const tr = $('#tripa', capa); if (tr) tr.style.transform = 'scale(' + (1 + .012 * Math.sin(t * 2.2)) + ')';
  const cb = $('#cabeza', capa); if (cb) cb.style.transform = 'rotate(' + (Math.sin(t * 1.1) * 1.5) + 'deg)';
}

function renderPlano(p, u, capa) {
  const t = p.a + u; const dur = p.b - p.a;
  vida(capa, t);
  if (p.id === 'restaurante') {
    cam(capa, 1.12 + .22 * eio(u / dur), 400, 980);
    const c = $('#cam', capa); c.style.display = 'none';
  }
  if (p.id === 'carta') {
    cam(capa, 1.02 + .08 * (u / dur), 540, 900);
    const cg = $('#circuloCarta', capa); const vq = G.voces.find((x) => x.id === 'pregunta');
    const pw = G.palabras.pregunta; const ali = (pw[3] || pw[0]).t;
    cg.setAttribute('stroke-dashoffset', 1000 * (1 - eio((t - (ali - .2)) / .7)));
    pop($('#platoCarta', capa), t, vq.b - .2, .55);
  }
  if (p.id === 'cuenta') {
    cam(capa, 1, 540, 960);
    const e = cl(u / 5);
    const r = $('#reloj .in', capa); r.innerHTML = RELOJ[Math.round(e * 40)];
    const flip = eo(u / .45); $('#reloj', capa).setAttribute('transform', 'translate(300 790) rotate(' + (180 - 180 * flip) + ')');
    show($('#miniQ'), true); fadeUp($('#miniQ'), u, 0, .3, -20);
    const nEl = $('#num'); show(nEl, true, 'flex'); const s = Math.min(4, Math.floor(u)); nEl.textContent = u < 5 ? 5 - s : 1;
    const fr = u - Math.floor(u); nEl.style.transform = 'scale(' + (1 + .25 * Math.max(0, 1 - fr / .22)) + ')';
    nEl.style.color = 5 - s <= 2 ? '#8d4324' : '#241f1a';
    $$('.com', capa).forEach((g, k) => {
      const a = .7 + k * 1.05; const y = 1030 + k * 85 - Math.max(0, u - a) * 6;
      g.setAttribute('transform', 'translate(' + (k % 2 ? 420 : 90) + ' ' + y + ')'); pop(g, u, a, .45);
    });
    const vc = G.voces.find((x) => x.id === 'cuenta');
    if (t > vc.b + .2) { show($('#pide'), true, 'flex'); fadeUp($('#pide'), t, vc.b + .2, .3, 30); }
  }
  if (p.id === 'veredicto') {
    pop($('#platoV', capa), u, 0, .4); $('#lupa', capa).style.display = 'none';
    const ss = $('#sello .in', capa); const k = eo((u - .25) / .22);
    ss.style.opacity = cl((u - .25) / .08); ss.style.transformBox = 'fill-box'; ss.style.transformOrigin = 'center';
    ss.style.transform = 'scale(' + (2.6 - 1.6 * k) + ')';
    const sh = u > .47 && u < .8 ? (1 - (u - .47) / .33) * 16 : 0;
    cam(capa, 1, 540, 960, Math.sin(u * 90) * sh, Math.cos(u * 70) * sh);
  }
  if (p.id === 'porque') {
    cam(capa, 1, 540, 960);
    const sl = $('#sello .in', capa); sl.style.opacity = 1 - cl(u / .3); sl.style.transform = 'scale(' + (1 - .3 * cl(u / .3)) + ')';
    const pv = $('#platoV .in', capa); pv.style.opacity = 1 - cl(u / .35);
    const lp = $('#lupa', capa); lp.style.display = ''; pop(lp, u, .15, .6);
    $$('.bicho', capa).forEach((b, k) => { b.firstElementChild.setAttribute('transform', 'rotate(' + Math.sin(t * 4 + k) * 14 + ') translate(' + Math.sin(t * 2.5 + k * 2) * 10 + ' ' + Math.cos(t * 2 + k) * 8 + ')'); });
    show($('#porqueT'), true); fadeUp($('#porqueT'), u, .1, .35);
    show($('#chipsB'), true, 'flex');
    $$('#chipsB .chip').forEach((ch, k) => { const a = V.bichos[k]; ch.style.opacity = cl((t - a) / .15); ch.style.transform = 'scale(' + (.4 + .6 * back((t - a) / .4)) + ')'; });
  }
  if (p.id === 'lugar') {
    cam(capa, 1, 540, 960);
    show($('#lugarT'), true); fadeUp($('#lugarT'), u, .1, .35);
    const fu = $('#platoFuera', capa); const t1 = V.alts[0] - .5;
    const ta = $('.tache', capa); ta.setAttribute('opacity', cl((t - (t1 - .5)) / .15));
    const kOut = eio((t - t1) / .4); fu.setAttribute('transform', 'translate(' + (540 - 1100 * kOut) + ' 780) rotate(' + (-20 * kOut) + ')');
    pop(fu, u, 0, .4, 'scale(.8)');
    const n = V.alts.length;
    $$('.alt', capa).forEach((g, k) => {
      const a = V.alts[k] - .3; const kin = eio((t - a) / .45);
      const fin = n > 1 ? [[290, 700, .8], [790, 1060, .72]][k] || [540, 800, .6] : [540, 760, 1.05];
      // entra desde la derecha; el primero ocupa el centro hasta que llega el segundo
      let x = fin[0], y = fin[1], s = fin[2];
      if (k === 0 && n > 1) { const k2 = eio((t - (V.alts[1] - .3)) / .45); x = 540 + (fin[0] - 540) * k2; y = 760 + (fin[1] - 760) * k2; s = 1.05 + (fin[2] - 1.05) * k2; }
      g.setAttribute('transform', 'translate(' + (x + 1100 * (1 - kin)) + ' ' + y + ') rotate(' + (8 * (1 - kin)) + ') scale(' + s + ')');
      g.style.opacity = t < a ? 0 : 1;
    });
  }
  if (p.id === 'pide') {
    const k = eio(u / .6);
    cam(capa, 1.12, 650, 1000, 0, 0);
    const c = $('#cam', capa); c.style.display = ''; c.setAttribute('transform', 'translate(' + (870 + 260 * (1 - k)) + ' 760)');
    const bc = $('#boliCam', capa); if (bc) bc.setAttribute('transform', 'translate(' + Math.sin(t * 18) * 6 + ' ' + Math.cos(t * 14) * 4 + ')');
    const vz = G.voces.find((x) => x.id === 'pide'); const habla = t > vz.a && t < vz.b;
    const ba = $('#bocaA', capa); ba.setAttribute('opacity', habla ? (Math.sin(t * 22) > 0 ? 1 : .2) : 0);
    $('#bocaC', capa).setAttribute('opacity', habla ? 0 : 1);
    show($('#bocadillo'), u > .45); pop($('#bocadillo'), u, .45, .5);
  }
  if (p.id === 'cierre') {
    cam(capa, 1.05 + .05 * (u / dur), 540, 1000);
    show($('#cierreCaja'), true); pop($('#cierreCaja'), u, .1, .5);
    show($('#cierreApp'), true); fadeUp($('#cierreApp'), u, .9, .4);
  }
}
</script></body></html>`;
}

function bocadillo() {
  return `<svg width="58" height="52" viewBox="0 0 58 52" aria-hidden="true"><path d="M8 4h42a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H26l-12 10v-10H8a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z" fill="none" stroke="#fffdf8" stroke-width="4.5" stroke-linejoin="round"/><circle cx="18" cy="22" r="3.6" fill="#fffdf8"/><circle cx="29" cy="22" r="3.6" fill="#fffdf8"/><circle cx="40" cy="22" r="3.6" fill="#fffdf8"/></svg>`;
}

// ---- Sonido ---------------------------------------------------------------------------------------------
function leerWav(file) {
  const b = fs.readFileSync(file);
  let o = 12; let data = null;
  while (o < b.length) { const id = b.toString('ascii', o, o + 4); const len = b.readUInt32LE(o + 4); if (id === 'data') { data = b.subarray(o + 8, o + 8 + len); break; } o += 8 + len; }
  const out = new Float32Array(data.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = data.readInt16LE(i * 2) / 32768;
  return out;
}

function audio(file, v, g, vozDir) {
  const N = Math.ceil(g.total * SR);
  const voz = new Float32Array(N), sfx = new Float32Array(N), mus = new Float32Array(N);
  const add = (buf, t0, fn, len) => { const i0 = Math.floor(t0 * SR); for (let i = 0; i < len * SR && i0 + i < N; i++) if (i0 + i >= 0) buf[i0 + i] += fn(i / SR, i); };
  let seed = 11; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;

  // voz
  for (const vz of g.voces) { const w = leerWav(path.join(vozDir, `${vz.id}.wav`)); add(voz, vz.a, (x, i) => w[i] || 0, w.length / SR); }

  // tic-tac
  const cuenta = g.planos.find((p) => p.id === 'cuenta');
  const clic = (f) => (x) => Math.exp(-x * 90) * (0.55 * Math.sin(2 * Math.PI * f * x) + 0.25 * Math.sin(2 * Math.PI * f * 2.7 * x) + 0.15 * rnd());
  for (let s = 0; s < 5; s++) { add(sfx, cuenta.a + s, clic(1900), 0.12); add(sfx, cuenta.a + s + 0.5, clic(1250), 0.12); }
  // barrido (whoosh) en cada cambio de escena
  const whoosh = (len) => { let y = 0; return (x) => { const k = x / len; const fc = 0.02 + 0.25 * Math.sin(Math.PI * k); y += fc * (rnd() - y); return 0.5 * y * Math.sin(Math.PI * k); }; };
  g.planos.forEach((p, i) => { if (i && g.planos[i - 1].capa !== p.capa && p.id !== 'veredicto') add(sfx, p.a - 0.05, whoosh(0.4), 0.4); });
  // golpe del sello + acorde
  const ver = g.planos.find((p) => p.id === 'veredicto');
  add(sfx, ver.a + 0.45, (x) => 0.9 * Math.exp(-x * 14) * Math.sin(2 * Math.PI * (60 + 40 * Math.exp(-x * 20)) * x) + 0.25 * Math.exp(-x * 40) * rnd(), 0.5);
  const acorde = v.level === 'si' ? [523.3, 659.3, 784] : v.level === 'cuidado' ? [440, 554.4, 659.3] : [392, 466.2, 587.3];
  add(sfx, ver.a + 0.45, (x) => acorde.reduce((s, f, k) => s + Math.sin(2 * Math.PI * f * x) * Math.exp(-x * (2 + k)), 0) * 0.12 * Math.min(1, x * 300), 2);
  // «pop» al aparecer cosas
  const pop = (x) => 0.3 * Math.exp(-x * 40) * Math.sin(2 * Math.PI * (380 + 700 * Math.exp(-x * 30)) * x);
  v.comentarios.forEach((_, k) => add(sfx, cuenta.a + 0.7 + k * 1.05, pop, 0.2));
  [...v.lupa.bichos, ...v.alternativas].forEach((b) => add(sfx, b.t, pop, 0.2));
  const cierre = g.planos.find((p) => p.id === 'cierre');
  add(sfx, cierre.a + 0.1, (x) => [880, 1108.7, 1318.5].reduce((s, f, k) => s + Math.sin(2 * Math.PI * f * x) * Math.exp(-x * (2.5 + k)), 0) * 0.1 * Math.min(1, x * 300), 2);
  // chisporroteo de la plancha
  const alt0 = v.alternativas[0];
  if (alt0.arte === 'pescado' || alt0.arte === 'carne') { let y = 0; add(sfx, alt0.t - 0.1, (x) => { y = 0.6 * y + 0.4 * rnd(); const r = rnd() > 0.995 ? rnd() * 0.6 : 0; return (rnd() - y) * 0.05 * Math.sin(Math.PI * x / 1.2) + r * Math.exp(-x * 2); }, 1.2); }

  // música de fondo: acordes suaves (Do – La m – Fa – Sol), calla durante la cuenta atrás
  const prog = [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 392]];
  const comp = 2.4;
  for (let i = 0; i < N; i++) {
    const x = i / SR; const ch = prog[Math.floor(x / comp) % 4]; const xc = (x % comp) / comp;
    const env = Math.min(1, xc * 6) * (1 - 0.35 * xc);
    let s = 0; ch.forEach((f, k) => (s += Math.sin(2 * Math.PI * f * x + k) * (k === 0 ? 0.5 : 0.3)));
    s += 0.35 * Math.sin(2 * Math.PI * ch[0] / 2 * x);
    // arpegio suave
    const step = Math.floor((x % comp) / (comp / 8)); const fx = ch[step % 4] * 2; const xs = (x % (comp / 8));
    s += 0.25 * Math.sin(2 * Math.PI * fx * x) * Math.exp(-xs * 9);
    mus[i] = s * env * 0.06;
  }
  // mezcla: la música baja con la voz y desaparece en la cuenta atrás
  const out = new Float32Array(N);
  let duck = 1;
  for (let i = 0; i < N; i++) {
    const x = i / SR;
    const hablando = g.voces.some((vz) => x > vz.a - 0.1 && x < vz.b + 0.1);
    duck += ((hablando ? 0.45 : 1) - duck) * 0.0004;
    let m = 1;
    if (x > cuenta.a - 0.3 && x < ver.a + 0.4) m = Math.max(0, Math.min(1, Math.max((cuenta.a - x) / 0.3, (x - ver.a - 0.4) / 0.4)));
    if (x > g.total - 1.2) m *= Math.max(0, (g.total - x) / 1.2);
    out[i] = voz[i] * 0.95 + sfx[i] * 0.8 + mus[i] * duck * m;
  }
  const peak = out.reduce((a, b) => Math.max(a, Math.abs(b)), 0);
  const data = Buffer.alloc(N * 2);
  for (let i = 0; i < N; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[i] / Math.max(1, peak) * 0.95)) * 32767), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

// ---- Hacer un vídeo ---------------------------------------------------------------------------------------
async function hacer(browser, v) {
  const base = `${String(v.n).padStart(2, '0')}-${v.nombre}`;
  const mp4 = path.join(OUT, `${base}.mp4`);
  const { dir, durs } = voz(v);
  const g = tiempos(v, durs);
  g.palabras = Object.fromEntries(g.voces.map((vz) => [vz.id, palabras(vz.text, vz.a, vz.b)]));
  v.lupa.bichos.forEach((b) => (b.t = momento(g.voces, 'porque', b.palabra)));
  v.alternativas.forEach((a) => (a.t = momento(g.voces, 'lugar', a.palabra)));
  const wav = path.join(dir, 'mezcla.wav');
  audio(wav, v, g, dir);

  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.setContent(await pagina(v, g), { waitUntil: 'load' });
  await page.evaluate(async () => {
    for (const w of [500, 600, 700, 800]) { await document.fonts.load(`${w} 40px F`); await document.fonts.load(`${w} 40px S`); }
    await document.fonts.ready;
  });

  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-i', wav,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', mp4,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fin = new Promise((ok, ko) => ff.on('close', (c) => (c === 0 ? ok() : ko(new Error(`ffmpeg salió con ${c}`)))));
  const total = Math.round(g.total * FPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.render(t), i / FPS);
    const img = await page.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await fin;

  // Portada: la carta con el plato rodeado y la pregunta, sin la respuesta (franja del color a la izquierda)
  const carta = g.planos.find((p) => p.id === 'carta');
  await page.evaluate((t) => { window.render(t); }, carta.b - 0.05);
  await page.evaluate((q) => {
    const s = document.querySelector('#subs'); s.innerHTML = q; s.style.transform = ''; s.style.fontSize = '76px';
    document.querySelector('#franja').style.display = 'block';
  }, esc(`¿Crees que una embarazada puede comer ${v.alimento}?`));
  await page.screenshot({ path: path.join(OUT, `${base}-portada.jpg`), type: 'jpeg', quality: 88 });
  await page.close();
  console.log(`✓ ${path.relative(ROOT, mp4)} (${g.total.toFixed(1)} s)`);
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
