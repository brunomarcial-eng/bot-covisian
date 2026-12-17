// Inicio: «¿Qué vas a comer?»

import { getHistory, getPending, clearPendingDone } from '../store.js';
import { h, icon } from './dom.js';
import { entries, entryLink, sectionHead } from './components.js';
import { entryRow } from './entries.js';
import { recordSearch } from './buscar.js';
import { buildHash, navigate } from './router.js';
import { installHint } from './instalar.js';
import { emptyState, tileArt } from './art-ui.js';

// Dos accesos grandes, cada uno con su plato dibujado asomando por la derecha.
function tile(href, title, kicker, art, variant = '') {
  return h(
    'a',
    { class: `tile${variant ? ` tile--${variant}` : ''}`, href },
    h('span', { class: 'tile-kicker' }, kicker),
    h('span', { class: 'tile-title' }, title),
    tileArt(art),
  );
}

const DUDAS = [
  ['Sushi', 'sushi'],
  ['Jamón', 'jamón'],
  ['Café', 'café'],
];

export function render({ main, profile }) {
  const input = h('input', {
    id: 'plato',
    class: 'field-input',
    type: 'search',
    name: 'q',
    placeholder: 'Sushi, tortilla, jamón…',
    autocomplete: 'off',
    autocapitalize: 'none',
    spellcheck: 'false',
    enterkeyhint: 'search',
    maxlength: 120,
  });
  const form = h(
    'form',
    { class: 'search-form', role: 'search', novalidate: true },
    h('label', { class: 'label', for: 'plato' }, 'O escribe el plato'),
    h(
      'div',
      { class: 'field-box' },
      input,
      h('button', { type: 'submit', class: 'field-go', 'aria-label': 'Buscar' }, icon('search', 22, 1.7)),
    ),
  );
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (q) recordSearch(q, profile);
    navigate(buildHash('buscar', { q }));
  });

  main.append(
    h('h1', null, '¿Qué vas a comer?'),
    h('p', { class: 'lead' }, 'En la mesa o en el súper. La respuesta, primero.'),
    h(
      'div',
      { class: 'tiles' },
      tile('#/fuera', 'Comer fuera', 'Foto de la carta o el plato', 'arroz'),
      tile('#/super', 'En el súper', 'Código de barras o etiqueta', 'fruta', 'light'),
    ),
    form,
    // Las tres dudas que más se repiten, a un toque.
    h(
      'div',
      { class: 'dudas', role: 'group', 'aria-label': 'Lo más preguntado' },
      h('p', { class: 'dudas-label' }, 'Lo más preguntado'),
      h(
        'ul',
        { class: 'chips' },
        DUDAS.map(([label, q]) => h('li', null, h('a', { class: 'chip', href: buildHash('buscar', { q }) }, label))),
      ),
    ),
  );

  const apuntados = pendingSection(profile);
  if (apuntados) main.append(apuntados);

  const history = getHistory().slice(0, 3);
  if (!history.length) {
    main.append(
      h(
        'section',
        { class: 'section section--last-empty', 'aria-labelledby': 'lo-ultimo' },
        sectionHead('Lo último', 'lo-ultimo'),
        emptyState('fruta', h('p', null, 'Aquí irán tus últimas respuestas.')),
      ),
    );
  }
  if (history.length) {
    main.append(
      h(
        'section',
        { class: 'section', 'aria-labelledby': 'lo-ultimo' },
        sectionHead('Lo último', 'lo-ultimo', h('a', { class: 'text-link text-link--small', href: '#/historial' }, 'Ver el historial')),
        entries(history.map((e) => entryRow(e, profile, { headingLevel: 3 }))),
      ),
    );
  }

  // Las claves: una línea discreta (no es un quinto destino de la barra).
  main.append(
    h(
      'a',
      { class: 'claves-link', href: '#/claves' },
      h('span', null, 'Las claves del embarazo: los 8 temas que más se repiten'),
      icon('arrow-right', 20, 1.4),
    ),
  );

  // Una línea discreta, solo si no está instalada y no la ha cerrado.
  const hint = installHint();
  if (hint) main.append(hint);
}

// Códigos escaneados sin cobertura: los que esperan y los que ya se han mirado solos.
function pendingSection(profile) {
  const list = getPending();
  if (!list.length) return null;
  const waiting = list.filter((e) => e.estado === 'pendiente');
  const done = list.filter((e) => e.estado !== 'pendiente');
  const history = getHistory();
  const rows = done.map((p) => {
    const entry = p.entryId && history.find((e) => e.id === p.entryId);
    if (entry) return entryRow(entry, profile, { headingLevel: 3 });
    return entryLink({
      href: '#/super',
      level: 'duda',
      title: `Código ${p.code}`,
      phrase: 'No lo encuentro. Fotografía los ingredientes.',
      headingLevel: 3,
    });
  });
  const seen = done.length
    ? h(
        'button',
        {
          type: 'button',
          class: 'text-link text-link--small',
          onclick: () => {
            clearPendingDone();
            const again = pendingSection(profile);
            if (again) section.replaceWith(again);
            else section.remove();
          },
        },
        'Visto',
      )
    : null;
  const section = h(
    'section',
    { class: 'section', 'aria-labelledby': 'apuntados' },
    sectionHead('Apuntado sin cobertura', 'apuntados', seen),
    waiting.length
      ? h(
          'p',
          { class: 'meta' },
          waiting.length === 1
            ? 'Tienes 1 código esperando. Lo miro en cuanto vuelva la conexión.'
            : `Tienes ${waiting.length} códigos esperando. Los miro en cuanto vuelva la conexión.`,
        )
      : null,
    rows.length ? entries(rows) : null,
  );
  return section;
}
