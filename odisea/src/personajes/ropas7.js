// Quien sale en el canto séptimo: Circe y Hermes. Caras y ropas inventadas; de la obra vienen la túnica blanca como la plata, el
// ceñidor de oro y los hermosos bucles de ella, y la vara de oro y la figura de muchacho de él.
// Las piezas nuevas (tools/esculpir.mjs, SIETE=1) se cargan solo al entrar en ese canto.
import { sumaPiezas, VESTUARIO } from './modelo.js';
let lista = null;
export const cargaRopas7 = () => (lista ||= (async () => { const m = await import('../datos/ropas7.js'); await sumaPiezas(m.PARTES, m.BIN); })());
const cara = (k, ...o) => ['cabeza_' + k, 'ojos_' + k, 'cejas_' + k, ...o.map((n) => n + '_' + k)], PIES = ['brazos', 'piernas', 'sandalias'];
Object.assign(VESTUARIO, {
  circe: { piezas: ['cir_brazos', 'piernas', 'sandalias', 'cir_peplo', 'cir_cenidor', ...cara('g', 'pelo'), 'cir_rizos', 'cinta'], paleta: { 0: '#c39c82', 1: '#5c2c12', 2: '#d9d9d6', 3: '#6a2440', 4: '#a8803c', 6: '#4c6a3a', 9: '#dfae4e' }, limpio: true },
  hermes: { piezas: [...PIES, 'tunica', 'cinturon', ...cara('h', 'pelo'), 'cinta', 'capa', 'her_alas'], paleta: { 0: '#c2916c', 1: '#5e3a18', 2: '#e4dcc6', 3: '#c98a2e', 4: '#9a6c30', 6: '#4f7288', 9: '#ecc263' }, limpio: true },
});
