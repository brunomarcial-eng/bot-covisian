// Quien sale en el canto noveno. Caras y ropas inventadas; de la obra vienen el rebaño del Sol y sus pastoras, Faetusa y Lampetia, y la voz de las Sirenas,
// que en Homero no se describen: el cuerpo de ave es el de los vasos griegos.
import { VESTUARIO } from './modelo.js';
const cara = (k, ...o) => ['cabeza_' + k, 'ojos_' + k, 'cejas_' + k, ...o.map((n) => n + '_' + k)];
Object.assign(VESTUARIO, {
  // De las Sirenas, solo la cabeza: el resto es ave (sirena.js)
  sirena: { piezas: [...cara('g', 'pelo'), 'cir_rizos', 'cinta'], paleta: { 0: '#c9a48c', 1: '#150d0a', 2: '#5a2a1c', 4: '#7a5a30', 6: '#4a2c0c', 9: '#d8a648' }, limpio: true },
  sirenaB: { piezas: [...cara('g', 'pelo'), 'cir_rizos', 'cinta'], paleta: { 0: '#b58a70', 1: '#6b2a12', 2: '#3a4a30', 4: '#7a5a30', 6: '#33421e', 9: '#c9a050' }, limpio: true },
  // De Homero: el vestido blanco y largo, el ceñidor de oro y las trenzas. En el canto noveno solo se la ve de lejos y a contraluz
  calipso: { piezas: ['cir_brazos', 'piernas', 'sandalias', 'cir_peplo', 'cir_cenidor', ...cara('g', 'pelo'), 'cir_rizos', 'cinta'], paleta: { 0: '#bb8c6c', 1: '#3a2114', 2: '#cfc8b4', 3: '#5f7f8c', 4: '#9a8a66', 6: '#3f7a6c', 9: '#e2bd62' }, limpio: true },
  lampetia: { piezas: ['cir_brazos', 'piernas', 'sandalias', 'cir_peplo', 'cir_cenidor', ...cara('g', 'pelo'), 'cir_rizos', 'corona'], paleta: { 0: '#c79f80', 1: '#a8702c', 2: '#e8c98a', 3: '#b5602a', 4: '#a8803c', 6: '#8a6a2a', 9: '#f0c05a' }, limpio: true },
});
