// Quien sale en el canto octavo: los muertos que se acercan a la sangre, los cimerios de la niebla, Orión y Sísifo.
// Caras y ropas inventadas; de la obra vienen el bastón de oro de Tiresias, las armas manchadas de los caídos y la maza de bronce de Orión.
// Todo sale de piezas que ya existen: este canto no descarga vestuario nuevo.
import { VESTUARIO, EMBLEMA } from './modelo.js';
const cara = (k, ...o) => ['cabeza_' + k, 'ojos_' + k, 'cejas_' + k, ...o.map((n) => n + '_' + k)], PIES = ['brazos', 'piernas', 'sandalias'], LARGO = [...PIES, 'les_peplo'], TUNICA = [...PIES, 'tunica'], GUERRA = ['cinturon', 'tiras', 'munequeras', 'grebas', 'correas'], FOCA = ['brazos', 'piernas', 'botas', 'tunica', 'les_piel', 'cinturon', 'munequeras'];
const PIELES = ['brazos', 'piernas', 'botas', 'tunica', 'sie_zamarra', 'sie_perneras', 'cinturon', 'munequeras'];
Object.assign(VESTUARIO, {
  // Los cimerios: nunca han visto el sol. Piel de ceniza, pelo sin color y pieles hasta los ojos
  cimerio: { piezas: [...PIELES, ...cara('e', 'barba'), 'gorro'], paleta: { 0: '#b3a79c', 1: '#8c8780', 2: '#33363a', 4: '#3b3734', 6: '#a9b6ba', 7: '#b9b3a6' }, otro: 'cimerioB', lana: 1 },
  cimerioB: { piezas: [...PIELES, ...cara('b', 'pelo', 'barba'), 'correas'], paleta: { 0: '#a89c92', 1: '#a29c92', 2: '#2a2d33', 4: '#46403a', 6: '#a3b0b6', 7: '#a59f92' }, lana: 1 },
  // Las sombras armadas: como cayeron
  sombraL: { piezas: [...TUNICA, ...cara('f', 'barba'), 'casco_troyano', 'coraza_escamas', ...GUERRA], paleta: { 0: '#9a7a66', 1: '#1d1713', 2: '#4a3a34', 5: '#7a6642', 8: '#6d6450' }, otro: 'sombraM' },
  sombraM: { piezas: [...TUNICA, ...cara('b', 'pelo', 'barba'), 'coraza_placas', ...GUERRA, 'capa'], paleta: { 0: '#957462', 1: '#1a1411', 2: '#5a3a30', 3: '#4a2a26', 5: '#7a5e38' } },
  sombraE: { piezas: [...TUNICA, ...cara('d', 'pelo'), 'coraza_placas', 'hombreras', ...GUERRA], paleta: { 0: '#a07f6a', 1: '#33241a', 2: '#4b4438', 5: '#7d6038' }, otro: 'sombraF' },
  sombraF: { piezas: [...TUNICA, ...cara('e', 'barba'), 'casco_colmillos', 'casco_colmillos_borde', 'coraza_escamas', ...GUERRA], paleta: { 0: '#92705c', 1: '#241a13', 2: '#57382e', 5: '#75603c', 8: '#6a5a44' } },
  // Los que tienen nombre
  tiresias: { piezas: [...LARGO, ...cara('c', 'pelo', 'barba'), 'cinta', 'capa'], paleta: { 0: '#ae8a70', 1: '#e2ded4', 2: '#b9ae97', 3: '#5c5a52', 4: '#7a6038', 6: '#e6ebe8', 9: '#dcae55' }, limpio: true },
  anticlea: { piezas: ['cir_brazos', 'piernas', 'sandalias', 'cir_peplo', 'cir_cenidor', ...cara('g', 'pelo'), 'les_velo'], paleta: { 0: '#a98873', 1: '#aba69f', 2: '#8f8a80', 3: '#46424b', 4: '#6a5a44', 6: '#5d7061', 9: '#8a7a5c' }, limpio: true, ancho: 0.80 },
  aquiles: { piezas: [...TUNICA, ...cara('a', 'pelo'), 'coraza_placas', 'hombreras', ...GUERRA, 'capa'], paleta: { 0: '#b98a68', 1: '#a8742c', 2: '#6e2a20', 3: '#3a1c22', 5: '#b9893c', 6: '#5f7f8c', 9: '#d9a94a' } },
  agamenon: { piezas: [...LARGO, ...cara('e', 'pelo', 'barba'), 'corona', 'munequeras', 'capa'], paleta: { 0: '#a8775a', 1: '#2a1a10', 2: '#b7a98c', 3: '#5a1430', 4: '#8a6630', 6: '#4c4636', 9: '#d6a245' } },
  ayax: { piezas: [...TUNICA, ...cara('c', 'pelo', 'barba'), 'coraza_placas', 'hombreras', ...GUERRA], paleta: { 0: '#94674c', 1: '#17100c', 2: '#3d2a24', 5: '#6f5630', 6: '#4a4438' } },
  // El cazador que arrea en el prado a las mismas fieras que mató; y el que empuja la peña
  orion: { piezas: [...FOCA, ...cara('c', 'pelo', 'barba'), 'les_colmillos', 'les_brazal'], paleta: { 0: '#a88a78', 1: '#3a2416', 2: '#4a3a26', 4: '#6a5436', 5: '#a2762f', 7: '#d2c4a4' } },
  heracles: { piezas: [...PIES, 'tunica', 'les_piel', ...cara('d', 'pelo', 'barba'), 'cinturon', 'munequeras', 'correas'], paleta: { 0: '#9a6f54', 1: '#1c130d', 2: '#4a3826', 4: '#6a4a26', 5: '#c08a34', 7: '#c69a56', 9: '#d9a94a' } }, // con la piel del león y el tahalí de oro (Odisea XI, 609-611)
  sisifo: { piezas: [...PIES, 'tunica', ...cara('f', 'pelo', 'barba'), 'cinturon'], paleta: { 0: '#93705a', 1: '#8f877b', 2: '#4a4438', 4: '#4a3420' } },
});
Object.assign(EMBLEMA, { sombraL: [4, 5, 6], sombraE: [0, 1, 2, 3], ayax: [3], aquiles: [2] });
