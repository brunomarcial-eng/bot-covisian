// Quien sale en el canto sexto: la casa de Eolo, los piratas de la sexta noche y los lestrigones. Caras y ropas inventadas.
// Las piezas nuevas (tools/esculpir.mjs, SEIS=1) se cargan solo al entrar en ese canto; el resto sale del vestuario común.
import { sumaPiezas, VESTUARIO, EMBLEMA } from './modelo.js';
let lista = null;
export const cargaRopas = () => (lista ||= (async () => { const m = await import('../datos/ropas.js'); await sumaPiezas(m.PARTES, m.BIN); })());
const cara = (k, ...o) => ['cabeza_' + k, 'ojos_' + k, 'cejas_' + k, ...o.map((n) => n + '_' + k)], PIES = ['brazos', 'piernas', 'sandalias'], FOCA = ['brazos', 'piernas', 'botas', 'tunica', 'les_piel', 'cinturon', 'munequeras'], LARGO = [...PIES, 'les_peplo'];
Object.assign(VESTUARIO, {
  // La isla de Eolo: blanco, azul de mar abierto y bronce pulido
  eolo: { piezas: [...LARGO, ...cara('c', 'pelo', 'barba'), 'corona', 'munequeras', 'capa'], paleta: { 0: '#b58566', 1: '#d6d2c6', 2: '#d9cfb8', 3: '#1f4a63', 4: '#a37a3a', 6: '#6d8794', 9: '#d6a245' } },
  eolida: { piezas: [...PIES, 'tunica', ...cara('d', 'pelo'), 'coraza_placas', 'hombreras', 'cinturon', 'tiras', 'munequeras', 'grebas', 'capa'], paleta: { 0: '#b4835f', 1: '#5a3a1c', 2: '#d8d0ba', 3: '#2f6f8c', 4: '#5c4326', 5: '#b98a42', 6: '#5f7f8c' }, otro: 'eolidaB' },
  eolidaB: { piezas: [...PIES, 'tunica', ...cara('a', 'pelo'), 'cinta', 'coraza_placas', 'cinturon', 'tiras', 'munequeras', 'grebas', 'capa'], paleta: { 0: '#ab7a58', 1: '#2c1c10', 2: '#cfd6d2', 3: '#4a8fa0', 4: '#5c4326', 5: '#a97b3a', 6: '#6a8a86', 9: '#d6a245' } },
  // Las hijas de Eolo, y quien va a por agua a la fuente
  doncella: { piezas: [...LARGO, ...cara('d', 'pelo'), 'les_velo'], paleta: { 0: '#bb8d6c', 1: '#3a2415', 2: '#cdd3c6', 3: '#4f8392', 4: '#7a5a34' }, otro: 'doncellaB' },
  doncellaB: { piezas: [...LARGO, ...cara('d', 'pelo'), 'les_velo'], paleta: { 0: '#ad7d5c', 1: '#1f140c', 2: '#c9b48c', 3: '#8a4a36', 4: '#7a5a34' } },
  // Piratas: gorro de fieltro, cuero y lo que han ido quitando a otros
  pirata: { piezas: [...PIES, 'tunica', ...cara('e', 'barba'), 'gorro', 'cinturon', 'correas', 'munequeras'], paleta: { 0: '#8d5a3c', 1: '#120d0a', 2: '#3a3f3c', 4: '#2c1d13' }, otro: 'pirataB' },
  pirataB: { piezas: [...PIES, 'tunica', ...cara('b', 'pelo', 'barba'), 'cinturon', 'tiras', 'munequeras'], paleta: { 0: '#9b6545', 1: '#23160e', 2: '#5a2a1e', 4: '#33221a' } },
  pirataJ: { piezas: [...PIES, 'tunica', ...cara('f', 'pelo', 'barba'), 'coraza_escamas', 'hombreras', 'cinturon', 'tiras', 'munequeras', 'capa'], paleta: { 0: '#94603f', 1: '#1a120d', 2: '#40201a', 3: '#231f26', 4: '#2a1c12', 8: '#6b5a44' } },
  heraldo: { piezas: [...PIES, 'tunica', ...cara('f', 'pelo', 'barba'), 'cinturon', 'munequeras', 'capa'], paleta: { 0: '#a26c4a', 1: '#4a3421', 2: '#8e2318', 3: '#7d1a12' } },
  // Lestrigones: piel de foca, colmillos al cuello, brazaletes de bronce y barbas de cobre
  lestrigon: { piezas: [...FOCA, ...cara('c', 'pelo', 'barba'), 'les_colmillos', 'les_brazal'], paleta: { 0: '#b98a72', 1: '#7a3716', 2: '#2f3433', 4: '#5c6064', 5: '#8d6430', 7: '#cdbd9b' }, otro: 'lestrigonB' },
  lestrigonB: { piezas: [...FOCA, ...cara('e', 'pelo', 'barba'), 'les_brazal'], paleta: { 0: '#ac7d66', 1: '#4d2610', 2: '#3b2f28', 4: '#6d6457', 5: '#7d5a2c' } },
  lestrigonP: { piezas: [...FOCA, ...cara('b', 'pelo', 'barba'), 'les_colmillos', 'sie_perneras'], paleta: { 0: '#b08269', 1: '#8a4a1e', 2: '#4a4536', 4: '#7b7468', 7: '#c9b994' }, otro: 'lestrigonB' },
  antifates: { piezas: [...FOCA, ...cara('c', 'pelo', 'barba'), 'les_colmillos', 'les_brazal', 'hombreras', 'corona', 'capa'], paleta: { 0: '#b0826c', 1: '#a5704a', 2: '#4b1d17', 3: '#3a3d42', 4: '#474a50', 5: '#a2762f', 7: '#e0d2b2', 9: '#c9953c' } },
  muchacha: { piezas: [...LARGO, ...cara('d', 'pelo'), 'les_velo', 'les_brazal'], paleta: { 0: '#c0937a', 1: '#7a3716', 2: '#8f9c93', 3: '#6d3527', 4: '#5a4a34', 5: '#8d6430' } },
  reina: { piezas: [...LARGO, ...cara('d', 'pelo'), 'les_velo', 'les_colmillos', 'les_brazal'], paleta: { 0: '#b58871', 1: '#8d8578', 2: '#4a2230', 3: '#2f3336', 4: '#5a4a34', 5: '#a2762f', 7: '#e0d2b2' } },
});
Object.assign(EMBLEMA, { eolida: [6], eolidaB: [6], pirata: [8, 9], pirataJ: [10] });
