// Ajustes: cambiar lo del arranque y borrar los datos de este móvil.

import { getProfile, saveProfile, clearAll } from '../store.js';
import { h, announce, fill } from './dom.js';
import { confirmBox } from './components.js';
import { navigate } from './router.js';
import { isStandalone } from './instalar.js';
import { hayFirma, hechoPorAnio } from './firma.js';
import { GUIA_REVISADA } from '../engine/paginas.js';
import { catalogo } from '../capture/catalogo.js';
import { ocrListo, prepararTodo } from '../sinconexion.js';
import { alergiasFieldset, otraField, dietaFieldset, checkedValues } from './profile-fields.js';

export function render({ main }) {
  const profile = getProfile();

  const saved = h('p', { class: 'saved-msg', role: 'status', 'aria-live': 'polite' });
  const form = h(
    'form',
    { novalidate: true, class: 'ajustes-form' },
    alergiasFieldset(profile.alergias, { legend: 'Alergias', hint: 'Lo que las lleve saldrá como «Mejor no».' }),
    h('div', { class: 'mt-lg' }, otraField(profile.otra)),
    dietaFieldset(profile.dieta, {
      legend: 'Dietas y restricciones',
      hint: 'No cambia el semáforo. Solo añade una nota en la respuesta.',
    }),
    h('div', { class: 'actions' }, h('button', { type: 'submit', class: 'btn btn--primary' }, 'Guardar')),
    saved,
  );

  form.addEventListener('change', () => {
    saved.textContent = '';
  });
  form.addEventListener('input', () => {
    saved.textContent = '';
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    saveProfile({
      alergias: checkedValues(form, 'alergias'),
      otra: (form.querySelector('input[name="otra"]')?.value || '').trim(),
      dieta: checkedValues(form, 'dieta'),
    });
    saved.textContent = 'Guardado. Las respuestas ya usan estos ajustes.';
  });

  // Borrar los datos de este móvil
  const dangerArea = h('div', { class: 'actions' });
  const clearBtn = h('button', { type: 'button', class: 'btn btn--danger' }, 'Borrar los datos de este móvil');
  clearBtn.addEventListener('click', () => {
    const box = confirmBox({
      text: '¿Borrar todos los datos de este móvil?',
      detail: 'Se borran tus ajustes, la lista, los favoritos y el historial. No se puede deshacer y volverás al arranque.',
      confirmLabel: 'Borrar todo',
      onConfirm: () => {
        clearAll();
        announce('Datos borrados.');
        navigate('#/arranque/1', { replace: true });
      },
      onCancel: () => {
        fill(dangerArea, clearBtn);
        clearBtn.focus();
      },
    });
    fill(dangerArea, box);
    box.focusMessage();
  });
  dangerArea.append(clearBtn);

  const standalone = isStandalone();
  main.append(
    h('h1', null, 'Ajustes'),
    h('p', { class: 'lead' }, 'Lo que cambies aquí se aplica a todas las respuestas. Se queda en este móvil.'),
    form,
    h(
      'section',
      { class: 'section section--settings', 'aria-labelledby': 'aj-historial' },
      h('h2', { id: 'aj-historial' }, 'Historial'),
      h('p', null, 'Tus últimas consultas, con su semáforo.'),
      h('a', { class: 'btn btn--secondary', href: '#/historial' }, 'Ver el historial'),
    ),
    h(
      'section',
      { class: 'section section--settings', 'aria-labelledby': 'aj-claves' },
      h('h2', { id: 'aj-claves' }, 'Las claves del embarazo'),
      h('p', null, 'Los ocho temas que más se repiten, explicados una sola vez.'),
      h('a', { class: 'btn btn--secondary', href: '#/claves' }, 'Ver las claves'),
    ),
    h(
      'section',
      { class: 'section section--settings', 'aria-labelledby': 'aj-instalar' },
      h('h2', { id: 'aj-instalar' }, 'En la pantalla de inicio'),
      standalone
        ? h('p', null, 'Ya la tienes instalada en este móvil.')
        : h('p', null, 'Ponla junto a tus apps y ábrela sin pasar por el navegador.'),
      ...(standalone ? [] : [h('a', { class: 'btn btn--secondary', href: '#/instalar' }, 'Instalar en el móvil')]),
    ),
    offlineSection(standalone),
    h(
      'section',
      { class: 'section section--settings', 'aria-labelledby': 'aj-aviso' },
      h('h2', { id: 'aj-aviso' }, 'Privacidad y aviso legal'),
      h('p', null, 'Qué se guarda, qué sale de tu móvil y qué no hacemos.'),
      h('a', { class: 'btn btn--secondary', href: '#/aviso' }, 'Privacidad y aviso legal'),
    ),
    h(
      'section',
      { class: 'section section--settings', 'aria-labelledby': 'aj-datos' },
      h('h2', { id: 'aj-datos' }, 'Tus datos'),
      h('p', null, 'Todo está guardado solo en este móvil. No hay cuenta y no lo vemos.'),
      dangerArea,
    ),
    // Firma permanente: se quita vaciando AUTOR en firma.js
    h(
      'div',
      { class: 'firma' },
      hayFirma() ? h('p', { class: 'firma-autor' }, hechoPorAnio()) : null,
      h('p', { class: 'firma-version' }, `¿Puedo comerlo? · Guía revisada en ${GUIA_REVISADA}`),
    ),
  );
}

const fecha = (ms) => new Date(ms).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });

// Sin cobertura: cuántos productos hay guardados y si el lector de fotos está listo.
function offlineSection(standalone) {
  const status = h('p', { class: 'meta', role: 'status', 'aria-live': 'polite' }, 'Mirando…');
  const btn = h('button', { type: 'button', class: 'btn btn--secondary' }, 'Preparar ahora');
  const show = async () => {
    const [e, ocr] = await Promise.all([catalogo().estado(), ocrListo()]);
    if (!e.disponible) {
      status.textContent = 'Este navegador no deja guardar el catálogo. El código de barras necesitará cobertura.';
      btn.hidden = true;
      return;
    }
    const productos = e.productos
      ? `${e.productos.toLocaleString('es-ES')} productos guardados${e.completo && e.ultima ? `, al día el ${fecha(e.ultima)}` : ''}.`
      : 'Aún no hay productos guardados.';
    status.textContent = `${productos} ${ocr ? 'Lector de fotos listo.' : 'Lector de fotos sin preparar.'}`;
  };
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      await prepararTodo({ onProgress: (t) => (status.textContent = t) });
      await show();
    } catch (err) {
      console.warn('Preparar sin cobertura:', err);
      status.textContent = 'No he podido terminar. Vuelve a probar con wifi o buena cobertura.';
    } finally {
      btn.disabled = false;
    }
  });
  show();
  return h(
    'section',
    { class: 'section section--settings', 'aria-labelledby': 'aj-offline' },
    h('h2', { id: 'aj-offline' }, 'Sin cobertura'),
    h(
      'p',
      null,
      'La guía, el motor y los productos de España con ingredientes se guardan en este móvil para usarlos dentro del súper sin cobertura. Se ponen al día solos.',
    ),
    standalone
      ? null
      : h('p', null, 'En iPhone, instálala en la pantalla de inicio: si no, Safari puede borrar lo guardado si pasas semanas sin abrirla.'),
    status,
    h('div', { class: 'actions' }, btn),
  );
}
