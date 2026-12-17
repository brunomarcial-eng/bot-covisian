// Después de una respuesta útil, una sola línea discreta (nunca antes de la primera respuesta):
//   1. Si no ha marcado alergias ni dieta: «¿Alguna alergia o dieta?», que lleva a Ajustes.
//   2. Si eso ya está (o lo cerró): instalarla en la pantalla de inicio (la misma línea que en Inicio).
// Se cierran con la X y no vuelven. El arranque ya no pregunta nada: se pregunta aquí, cuando tiene sentido.

import { h, icon, announce } from './dom.js';
import { installHint } from './instalar.js';

const PERFIL_KEY = 'pc.v1.avisoPerfil';
let perfilCerradoAhora = false;

function perfilCerrado() {
  if (perfilCerradoAhora) return true;
  try {
    return window.localStorage.getItem(PERFIL_KEY) != null;
  } catch {
    return false;
  }
}

function cerrarPerfil() {
  perfilCerradoAhora = true;
  try {
    window.localStorage.setItem(PERFIL_KEY, JSON.stringify({ closed: true, at: Date.now() }));
  } catch {
    /* modo privado: basta con la memoria de esta visita */
  }
}

const perfilVacio = (p) => !p || ((!p.alergias || !p.alergias.length) && !String(p.otra || '').trim() && (!p.dieta || !p.dieta.length));

function perfilHint() {
  const close = h('button', { type: 'button', class: 'install-hint-close', 'aria-label': 'Cerrar este aviso' }, icon('close', 18, 1.5));
  const box = h(
    'aside',
    { class: 'install-hint nudge-perfil', 'aria-label': 'Alergias y dieta' },
    h(
      'p',
      { class: 'install-hint-text' },
      '¿Alguna alergia, intolerancia o dieta? ',
      h('a', { href: '#/ajustes', onclick: cerrarPerfil }, 'Márcala'),
      ' y la tendré en cuenta en cada respuesta.',
    ),
    close,
  );
  close.addEventListener('click', () => {
    cerrarPerfil();
    box.remove();
    announce('Aviso cerrado. Lo tienes en Ajustes.');
  });
  return box;
}

export function afterAnswer(profile) {
  if (perfilVacio(profile) && !perfilCerrado()) return perfilHint();
  return installHint();
}
