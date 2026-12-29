// Prueba de gráficos: la aldea de Ísmaro con la imagen nueva y un botón para compararla con la de siempre, en plena partida.
// Solo se carga con ?grafica o si la página lo pide (window.PRUEBA_GRAFICA); el juego normal no pasa por aquí.
import { Real } from '../graficos/real.js';
import { NOMBRES } from './guion.js';

const $ = (id) => document.getElementById(id);
export function monta(J) {
  let quiere = true; const dentro = () => J.M?.n === 3 && J.real?.listo && !J.escenaMenu;
  // ------------------------------------------------------------ carga: se dejan listas las dos imágenes, para cambiar sin tirones
  const calienta = J.calienta.bind(J), usa = J.usaMundo.bind(J), suelta = J.suelta.bind(J), dibuja = J.dibuja.bind(J);
  J.calienta = async () => {
    await calienta(); if (J.M.n !== 3) return; const t = $('carga').querySelector('small'); if (t) t.textContent = 'Preparando la imagen nueva'; await new Promise((r) => setTimeout(r, 30));
    try { const R = J.real || (J.real = new Real(J)); await R.prepara(); R.pon(true); await calienta(); if (!quiere) R.pon(false); } catch (e) { console.error(e); J.real = null; aviso('Este dispositivo no ha podido cargar la imagen nueva: ' + (e?.message || e)); } pinta();
  };
  J.usaMundo = (n) => { if (J.mundos[n] === J.M) return usa(n); J.real?.pon(false); usa(n); if (n === 3 && J.real?.listo) J.real.pon(quiere); pinta(); };
  J.suelta = (n) => { if (n === 3 && J.real) { J.real.pon(false); J.real = null; } return suelta(n); };
  // ------------------------------------------------------------ botón, con los cuadros por segundo de verdad
  const b = document.createElement('button'); b.type = 'button'; b.id = 'compara'; b.hidden = true; b.innerHTML = '<b></b><small></small>'; document.body.append(b);
  const css = document.createElement('style'); css.textContent = `#compara{position:absolute;left:50%;transform:translateX(-50%);top:calc(10px + var(--sa));z-index:26;display:flex;align-items:baseline;gap:10px;min-height:44px;padding:9px 18px;border:1.5px solid rgba(236,227,208,.6);border-radius:22px;background:rgba(8,8,12,.62);color:var(--hueso);font:400 17px Neo,sans-serif;white-space:nowrap;cursor:pointer;touch-action:manipulation} #compara[hidden]{display:none} #compara b{font-weight:700} #compara small{font-size:14px;opacity:.75;font-variant-numeric:tabular-nums} #compara.si{border-color:#f0a13a;background:rgba(64,34,6,.72)} #obj{margin-top:46px}`; document.head.append(css);
  const pinta = () => { b.hidden = !dentro(); b.classList.toggle('si', quiere); b.firstChild.textContent = quiere ? 'Imagen nueva' : 'Imagen de antes'; b.setAttribute('aria-pressed', String(quiere)); };
  const aviso = (t) => J.hud?.aviso?.(t, 6), cambia = () => { if (!dentro()) return; quiere = !quiere; J.real.pon(quiere); n = 0; t0 = 0; pinta(); };
  for (const e of ['pointerdown', 'mousedown', 'touchstart']) b.addEventListener(e, (ev) => { ev.stopPropagation(); if (e === 'pointerdown') { ev.preventDefault(); cambia(); } }, { passive: false });
  b.addEventListener('click', (ev) => { ev.stopPropagation(); if (!ev.detail) cambia(); }); addEventListener('keydown', (e) => { if (e.code === 'KeyV' && !e.repeat) cambia(); });
  let n = 0, t0 = 0; J.dibuja = () => { dibuja(); if (b.hidden === dentro()) pinta(); const t = performance.now(); if (!t0 || t - t0 > 4000) { t0 = t; n = 0; } else if (++n && t - t0 > 1000) { b.lastChild.textContent = `${Math.round(n * 1000 / (t - t0))} por segundo${J.ent.modo === 'tactil' ? '' : ' · tecla V'}`; t0 = t; n = 0; } };
  // ------------------------------------------------------------ portada: directo a la aldea
  const L = $('b-nueva').parentElement; for (const e of [...L.children]) if (/^b-(canto|nueva|dones|sigue)/.test(e.id)) e.style.display = 'none'; $('portada').querySelector('.canto').textContent = 'Prueba de gráficos: la aldea de Ísmaro';
  const pon = (t, f, pral) => { const q = document.createElement('button'); q.type = 'button'; q.textContent = t; if (pral) q.className = 'pral'; q.addEventListener('click', (e) => J.lanza(e, f)); return q; };
  L.prepend(pon('Empezar la prueba', () => J.empieza(9), true), pon('Ir directo al combate: ' + NOMBRES[10], () => J.empieza(10)));
}
