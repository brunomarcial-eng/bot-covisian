// Los siervos del cíclope: pastores salvajes con zamarra de vellón y una calavera de carnero por yelmo. Son inventados:
// en Homero el cíclope vive solo. Sus piezas (tools/esculpir.mjs, SIERVO=1) se cargan solo al entrar en el canto quinto.
import { sumaPiezas, VESTUARIO } from './modelo.js';
let lista = null;
export const cargaSiervos = () => (lista ||= (async () => { const m = await import('../datos/siervo.js'); await sumaPiezas(m.PARTES, m.BIN); })());
const C = VESTUARIO.cautivo.piezas.filter((n) => !/_[a-f]$/.test(n)), cara = (k) => ['cabeza_' + k, 'ojos_' + k, 'cejas_' + k, 'barba_' + k], PIEL = ['sie_zamarra', 'sie_perneras', 'cinturon', 'munequeras'];
Object.assign(VESTUARIO, {
  siervo: { piezas: [...C, ...cara('b'), 'sie_craneo', ...PIEL], paleta: { 0: '#8f6044', 1: '#8b7c64', 2: '#5a4a34', 4: '#4a3120', 7: '#cdbd9b' }, otro: 'siervoB', lana: 1 },
  siervoB: { piezas: [...C, ...cara('e'), 'sie_craneo', ...PIEL], paleta: { 0: '#a06f4f', 1: '#33271c', 2: '#6b5638', 4: '#3c2818', 7: '#bba986' }, lana: 1 },
  siervoC: { piezas: [...C, ...cara('c'), 'pelo_c', ...PIEL], paleta: { 0: '#96664a', 1: '#40321f', 2: '#4c4030', 4: '#4a3120' }, otro: 'siervoD', lana: 1 },
  siervoD: { piezas: [...C, ...cara('f'), 'pelo_f', ...PIEL], paleta: { 0: '#a77554', 1: '#6a5c48', 2: '#66543a', 4: '#3c2818' }, lana: 1 },
  mayoral: { piezas: [...C, ...cara('c'), 'sie_craneo', ...PIEL, 'correas'], paleta: { 0: '#87593f', 1: '#b7ab93', 2: '#3f3426', 3: '#4a3526', 4: '#33210f', 5: '#6d5230', 7: '#e0d2b2' }, lana: 1 },
});
