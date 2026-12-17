// Arranque: una sola pantalla, una sola vez. Quien llega quiere la respuesta ya: alergias y dieta se
// sugieren después de la primera respuesta (nudges.js) y se marcan en Ajustes. PROHIBIDO cualquier pregunta clínica.

import { getProfile, saveProfile, setOnboarded } from '../store.js';
import { h } from './dom.js';
import { navigate } from './router.js';
import { coverArt } from './art-ui.js';
import { hechoPor } from './firma.js';

const TOTAL = 1;

// Arriba, solo la firma: es una única pantalla, sin pasos ni «Atrás».
function header() {
  return h('div', { class: 'steps' }, h('div', { class: 'steps-head' }, h('span', { class: 'steps-by' }, hechoPor())));
}

function stepForm(onSubmit, children, { label = 'Seguir' } = {}) {
  const button = h('button', { type: 'submit', class: 'btn btn--primary' }, label);
  const form = h('form', { novalidate: true }, children, h('div', { class: 'actions' }, button));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    onSubmit(form);
  });
  return { form, button };
}

// ---------- Portada ----------

// Título y texto arriba, la mesa a sangre debajo, «Empezar» y, tras el botón, la privacidad en una línea y
// la nota. El pie literal está siempre abajo.
function step1() {
  const { form } = stepForm(
    () => {
      saveProfile(getProfile());
      setOnboarded(true);
      navigate('#/', { replace: true });
    },
    [
      h('h1', { class: 'cover-title' }, '¿Puedo comerlo?'),
      h('p', { class: 'lead' }, 'Para la carta y para el súper. Una respuesta corta, y el motivo solo si lo abres.'),
      coverArt(),
    ],
    { label: 'Empezar' },
  );
  form.append(
    h(
      'p',
      { class: 'disclaimer-note' },
      'Es una guía orientativa, no una app médica. No hay un médico detrás y no sustituye a tu matrona, a tu ginecólogo ni a tu médico.',
    ),
    h(
      'p',
      { class: 'privacy-line' },
      'Sin cuenta y sin datos de salud: lo que marques se queda en este móvil. ',
      h('a', { class: 'text-link text-link--small', href: '#/aviso' }, 'Privacidad'),
    ),
  );
  return [form];
}

const STEPS = { 1: step1 };

export function render({ main, segs }) {
  const n = parseInt(segs[1], 10);
  if (!Number.isFinite(n) || n < 1 || n > TOTAL) {
    navigate('#/arranque/1', { replace: true });
    return;
  }
  main.append(header(), ...STEPS[n](getProfile()));
  main.classList.toggle('is-cover', n === 1);
}
