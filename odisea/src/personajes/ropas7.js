// Quien sale en el canto séptimo: Circe y Hermes. Caras y ropas inventadas; de la obra vienen la túnica blanca como la plata, el
// ceñidor de oro y los hermosos bucles de ella, y la vara de oro y la figura de muchacho de él.
// Las piezas nuevas (tools/esculpir.mjs, SIETE=1) se cargan solo al entrar en ese canto.
import { sumaPiezas, VESTUARIO } from './modelo.js';
let lista = null;
export const cargaRopas7 = () => (lista ||= (async () => { const m = await import('../datos/ropas7.js'); await sumaPiezas(m.PARTES, m.BIN); })());
const cara = (k, ...o) => ['cabeza_' + k, 'ojos_' + k, 'cejas_' + k, ...o.map((n) => n + '_' + k)], PIES = ['brazos', 'piernas', 'sandalias'];
Object.assign(VESTUARIO, {
  circe: { piezas: ['cir_brazos', 'piernas', 'sandalias', 'cir_peplo', 'cir_cenidor', ...cara('g', 'pelo'), 'cir_rizos', 'cinta'], paleta: { 0: '#c39c82', 1: '#5c2c12', 2: '#d9d9d6', 3: '#6a2440', 4: '#a8803c', 6: '#4c6a3a', 9: '#dfae4e' }, limpio: true },
  // Los que eran hombres: recién vueltos, más jóvenes y más altos, con una túnica de lana limpia
  vuelto: { piezas: [...PIES, 'tunica', 'cinturon', ...cara('a', 'pelo')], paleta: { 0: '#b98864', 1: '#2a1a10', 2: '#9c8f72', 4: '#6d4c2c' }, limpio: true, otro: 'vueltoB' },
  vueltoB: { piezas: [...PIES, 'tunica', 'cinturon', ...cara('e', 'pelo')], paleta: { 0: '#a97752', 1: '#1a100b', 2: '#8a806a', 4: '#4e3522' }, limpio: true },
  polites: { piezas: [...PIES, 'tunica', 'cinturon', ...cara('d', 'pelo', 'barba')], paleta: { 0: '#b07e5b', 1: '#3a2212', 2: '#a5977a', 4: '#6d4c2c' }, limpio: true },
  euribates: { piezas: [...PIES, 'tunica', 'cinturon', ...cara('f', 'pelo')], paleta: { 0: '#7d5236', 1: '#120c08', 2: '#948769', 4: '#4e3522' }, limpio: true },
  perimedes: { piezas: [...PIES, 'tunica', 'cinturon', ...cara('b', 'pelo', 'barba')], paleta: { 0: '#a67350', 1: '#20140c', 2: '#8f8874', 4: '#6d4c2c' }, limpio: true },
  elpenor: { piezas: [...PIES, 'tunica', 'cinturon', ...cara('h', 'pelo')], paleta: { 0: '#c4966f', 1: '#7a4c22', 2: '#aa9f84', 4: '#7a5a34' }, limpio: true },
  hermes: { piezas: [...PIES, 'tunica', 'cinturon', ...cara('h', 'pelo'), 'cinta', 'capa', 'her_alas'], paleta: { 0: '#c2916c', 1: '#5e3a18', 2: '#e4dcc6', 3: '#c98a2e', 4: '#9a6c30', 6: '#4f7288', 9: '#ecc263' }, limpio: true },
});
