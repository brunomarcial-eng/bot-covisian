// Panel privado (#/panel): solo para Bruno. No hay enlace a él en la app; pide una clave que se comprueba en
// el servidor (/api/panel) y, si se quiere, se recuerda en este móvil. Enseña el recuento anónimo de visitas
// (capa 1: cuántas personas, desde qué red, qué pantallas) y los platos pedidos con «Pedir esta ficha».

import { h, fill } from './dom.js';

const K_CLAVE = 'pc.v1.panelClave';
export const K_NO_CONTAR = 'pc.v1.noContar';

const leer = (k) => {
  try {
    return localStorage.getItem(k) || '';
  } catch {
    return '';
  }
};
const guardar = (k, v) => {
  try {
    if (v) localStorage.setItem(k, v);
    else localStorage.removeItem(k);
  } catch {
    /* sin almacenamiento: no se recuerda */
  }
};

const PANTALLAS = {
  inicio: 'Inicio',
  arranque: 'Portada (primera vez)',
  buscar: 'Buscar un alimento',
  fuera: 'Fuera de casa (carta)',
  super: 'En el súper',
  resultado: 'Resultado de una foto o código',
  ficha: 'Ficha de un alimento',
  lista: 'Lista de la compra',
  historial: 'Historial',
  ajustes: 'Ajustes',
  instalar: 'Instalar',
  claves: 'Claves',
  aviso: 'Privacidad',
};
const REDES = { tiktok: 'TikTok', instagram: 'Instagram', youtube: 'YouTube', facebook: 'Facebook', whatsapp: 'WhatsApp', telegram: 'Telegram', pinterest: 'Pinterest', x: 'X', google: 'Google', otra: 'Otra etiqueta' };
const DISPOSITIVOS = { mobile: 'Móvil', desktop: 'Ordenador', tablet: 'Tableta' };
const PERIODOS = [
  [1, 'Hoy'],
  [7, '7 días'],
  [30, '30 días'],
];

const nf = new Intl.NumberFormat('es-ES');
const fechaCorta = (iso) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
};
const nombrePais = (code) => {
  try {
    return code ? new Intl.DisplayNames(['es'], { type: 'region' }).of(code) || code : 'Desconocido';
  } catch {
    return code || 'Desconocido';
  }
};

// Una lista de barras horizontales: nombre, barra proporcional y número.
function barras(filas, { vacio = 'Todavía nada.' } = {}) {
  if (!filas.length) return h('p', { class: 'muted' }, vacio);
  const max = Math.max(1, ...filas.map((f) => f.n));
  return h(
    'ul',
    { class: 'panel-barras' },
    filas.map((f) =>
      h(
        'li',
        null,
        h('span', { class: 'panel-barras-nombre' }, f.nombre),
        h('span', { class: 'panel-barras-n' }, nf.format(f.n)),
        h('span', { class: 'panel-barras-pista', 'aria-hidden': 'true' }, h('span', { style: `width:${Math.max(2, Math.round((f.n / max) * 100))}%` })),
      ),
    ),
  );
}

function bloque(titulo, ayuda, ...cuerpo) {
  return h('section', { class: 'panel-bloque' }, h('h2', null, titulo), ayuda ? h('p', { class: 'panel-ayuda' }, ayuda) : null, ...cuerpo);
}

function porDia(dias) {
  if (dias.length < 2) return null;
  const max = Math.max(1, ...dias.map((d) => d.visitantes));
  return bloque(
    'Personas por día',
    null,
    h(
      'div',
      { class: 'panel-dias', role: 'img', 'aria-label': dias.map((d) => `${fechaCorta(d.fecha)}: ${d.visitantes}`).join(', ') },
      dias.map((d) =>
        h(
          'div',
          { class: 'panel-dia', title: `${fechaCorta(d.fecha)}: ${d.visitantes}` },
          h('span', { class: 'panel-dia-n' }, d.visitantes ? String(d.visitantes) : ''),
          h('span', { class: 'panel-dia-barra', style: `height:${Math.round((d.visitantes / max) * 100)}%` }),
        ),
      ),
    ),
    h('p', { class: 'panel-dias-pie' }, h('span', null, fechaCorta(dias[0].fecha)), h('span', null, fechaCorta(dias[dias.length - 1].fecha))),
  );
}

function pintarDatos(d) {
  const desdeRedes = d.redes.reduce((s, r) => s + r.visitantes, 0);
  const pedidos = d.peticiones;
  return [
    h(
      'div',
      { class: 'panel-cifras' },
      h('div', null, h('strong', null, nf.format(d.total.visitantes)), h('span', null, 'personas')),
      h('div', null, h('strong', null, nf.format(d.total.vistas)), h('span', null, 'pantallas vistas')),
      h('div', null, h('strong', null, nf.format(desdeRedes)), h('span', null, 'llegan por un enlace de red')),
    ),
    porDia(d.porDia),
    bloque(
      'De qué red llegan',
      'Quien entra con el enlace de la bio de cada red.',
      barras(
        d.redes.map((r) => ({ nombre: REDES[r.red] || r.red, n: r.visitantes })).sort((a, b) => b.n - a.n),
        { vacio: 'Nadie ha entrado todavía con un enlace de red.' },
      ),
    ),
    bloque(
      'Desde qué web',
      '«Directo» es quien escribe la dirección, usa la app instalada o viene de una app que no lo dice.',
      barras(d.origenes.map((o) => ({ nombre: o.web || 'Directo o sin dato', n: o.visitantes }))),
    ),
    bloque(
      'Qué usan en la app',
      'Personas que han abierto cada pantalla.',
      barras(d.pantallas.map((p) => ({ nombre: PANTALLAS[p.pantalla] || p.pantalla, n: p.visitantes })).sort((a, b) => b.n - a.n)),
    ),
    bloque(
      'Páginas de alimentos más visitadas',
      'Las páginas públicas para Google (puedo-comer-…).',
      barras(d.paginas.map((p) => ({ nombre: p.pagina.replace('/embarazo/', '').replace(/-/g, ' '), n: p.visitantes }))),
    ),
    bloque('Dispositivo', null, barras(d.dispositivos.map((x) => ({ nombre: DISPOSITIVOS[x.tipo] || 'Sin dato', n: x.visitantes })))),
    bloque('País', null, barras(d.paises.map((p) => ({ nombre: nombrePais(p.pais), n: p.visitantes })))),
    bloque(
      'Platos que te han pedido',
      'Lo que se ha pedido con «Pedir esta ficha» (desde siempre).',
      pedidos === null
        ? h('p', { class: 'muted' }, 'No he podido leerlos ahora.')
        : barras(pedidos.map((p) => ({ nombre: p.texto, n: p.veces })), { vacio: 'Nadie ha pedido ningún plato todavía.' }),
    ),
  ];
}

export function render({ main, signal }) {
  let clave = leer(K_CLAVE);
  let dias = 7;

  const estado = h('p', { class: 'panel-estado', role: 'status', 'aria-live': 'polite' });
  const cuerpo = h('div', { class: 'panel-cuerpo' });

  const noContar = h('input', { type: 'checkbox', id: 'panel-no-contar' });
  noContar.checked = leer(K_NO_CONTAR) === '1';
  noContar.addEventListener('change', () => guardar(K_NO_CONTAR, noContar.checked ? '1' : ''));

  const periodos = h(
    'div',
    { class: 'panel-periodos', role: 'group', 'aria-label': 'Periodo' },
    PERIODOS.map(([n, txt]) =>
      h('button', { type: 'button', class: 'chip', 'data-dias': String(n), 'aria-pressed': String(n === dias), onclick: () => cargar(n) }, txt),
    ),
  );

  const salir = h(
    'button',
    {
      type: 'button',
      class: 'text-link',
      onclick: () => {
        guardar(K_CLAVE, '');
        clave = '';
        pedirClave();
      },
    },
    'Salir de este móvil',
  );

  function pedirClave(error = '') {
    const input = h('input', { id: 'panel-clave', type: 'password', class: 'input', autocomplete: 'current-password', required: true });
    const recordar = h('input', { type: 'checkbox', id: 'panel-recordar', checked: true });
    const form = h(
      'form',
      { class: 'panel-entrar', novalidate: true },
      h('label', { class: 'label', for: 'panel-clave' }, 'Clave del panel'),
      input,
      h('label', { class: 'panel-check' }, recordar, ' Recordar en este móvil'),
      error ? h('p', { class: 'field-error', role: 'alert' }, error) : null,
      h('div', { class: 'actions' }, h('button', { type: 'submit', class: 'btn btn--primary' }, 'Entrar')),
    );
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v) return;
      clave = v;
      guardar(K_CLAVE, recordar.checked ? v : '');
      cargar(dias, { primeraVez: true });
    });
    fill(cuerpo, form);
    estado.textContent = '';
    input.focus();
  }

  async function cargar(n, { primeraVez = false } = {}) {
    dias = n;
    for (const b of periodos.querySelectorAll('button')) b.setAttribute('aria-pressed', String(Number(b.dataset.dias) === n));
    estado.textContent = 'Cargando las cifras…';
    let r;
    try {
      r = await fetch(`/api/panel?dias=${n}`, { headers: { 'X-Clave-Panel': clave }, cache: 'no-store', signal });
    } catch {
      if (signal.aborted) return;
      estado.textContent = 'Sin conexión. Vuelve a intentarlo cuando tengas internet.';
      return;
    }
    if (signal.aborted) return;
    const body = await r.json().catch(() => ({}));
    if (r.status === 401) {
      guardar(K_CLAVE, '');
      pedirClave('Esa clave no es. Vuelve a escribirla.');
      return;
    }
    if (r.status === 429) {
      pedirClave('Demasiados intentos. Espera un cuarto de hora.');
      return;
    }
    if (r.status === 503 && body.error === 'sin_configurar') {
      fill(cuerpo, h('p', { class: 'muted' }, `Falta configurar en Vercel: ${(body.falta || []).join(' y ')}.`));
      estado.textContent = '';
      return;
    }
    if (!r.ok) {
      estado.textContent =
        body.error === 'token'
          ? 'Vercel no acepta el token de las cifras (VERCEL_ANALITICA_TOKEN). Puede que haya caducado.'
          : 'Ahora no puedo leer las cifras. Prueba en un rato.';
      return;
    }
    // Al entrar por primera vez, sus propias visitas dejan de contarse (se puede cambiar abajo).
    if (primeraVez && leer(K_NO_CONTAR) === '') {
      guardar(K_NO_CONTAR, '1');
      noContar.checked = true;
    }
    estado.textContent = '';
    fill(
      cuerpo,
      periodos,
      ...pintarDatos(body),
      h(
        'section',
        { class: 'panel-bloque panel-ajustes' },
        h('label', { class: 'panel-check', for: 'panel-no-contar' }, noContar, ' No contar mis visitas desde este móvil'),
        h('p', { class: 'panel-ayuda' }, 'Las cifras son anónimas: no hay nada de ninguna persona. Pueden tardar unos minutos en aparecer.'),
        salir,
      ),
    );
  }

  main.append(h('h1', null, 'Tu panel'), h('p', { class: 'lead' }, 'Solo para ti: cuánta gente usa la app y de dónde llega.'), estado, cuerpo);
  if (clave) cargar(dias);
  else pedirClave();
}
