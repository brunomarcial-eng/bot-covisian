// Recuento anónimo de visitas con Vercel Web Analytics («capa 1»): cuántas personas, qué pantalla se abre y
// desde dónde llegan (la web de origen y ?utm_source=tiktok|instagram|youtube de los enlaces de las redes).
// Sin cookies ni nada guardado en el móvil, y solo en la web publicada (ANALITICA_HOSTS): nunca en local ni en
// las pruebas. Nunca se manda lo que se busca ni el alimento: solo el nombre de la pantalla.
//
// La app cambia de pantalla con el # de la dirección, que el contador de Vercel no ve solo: por eso va sin
// recuento automático y cada pantalla se cuenta a mano.

import { ANALITICA_HOSTS } from './config.js';

const activa = typeof location !== 'undefined' && ANALITICA_HOSTS.includes(location.hostname);
let cargada = false;
let primera = true;

function cargar() {
  if (cargada) return;
  cargada = true;
  window.va =
    window.va ||
    function () {
      (window.vaq = window.vaq || []).push(arguments);
    };
  // Lo que va tras el # (pantalla, búsqueda, alimento) nunca sale del móvil: se corta antes de enviar.
  window.va('beforeSend', (ev) => ({ ...ev, url: String(ev.url || '').split('#')[0] }));
  const s = document.createElement('script');
  s.defer = true;
  s.src = '/_vercel/insights/script.js';
  s.dataset.disableAutoTrack = 'true';
  document.head.append(s);
}

// `pantalla`: el primer trozo del # («», «fuera», «ficha»…). Nada de lo que va detrás (búsqueda, alimento).
export function contarPantalla(pantalla) {
  if (!activa) return;
  try {
    cargar();
    const ruta = `/${pantalla || 'inicio'}`;
    // La primera visita lleva la dirección de entrada tal cual: ahí están ?utm_source=… y la web de origen.
    // Las siguientes, solo la pantalla.
    window.va('pageview', primera ? { route: ruta } : { route: ruta, path: ruta });
    primera = false;
  } catch {
    /* el recuento nunca puede romper la app */
  }
}
