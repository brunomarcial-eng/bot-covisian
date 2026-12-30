// La luz de cada hora en la imagen nueva: sin velo amarillo, con el aire más limpio para que se distinga lo lejano,
// y la fotografía del cielo donde la hora es de sol alto. Lo que aquí no se dice sale de MOMENTOS (cielo.js).
import * as THREE from '../../vendor/three.min.js';
import { MOMENTOS } from './cielo.js';

const C = (r, g, b) => new THREE.Color(r, g, b), lum = (c) => c.r * 0.3 + c.g * 0.6 + c.b * 0.1;
const apaga = (c, k, f = 1) => { const l = lum(c); return C((l + (c.r - l) * k) * f, (l + (c.g - l) * k) * f, (l + (c.b - l) * k) * f); };
const DIA = { luz: C(1, 0.955, 0.88), fza: 6.6, amb: 0.80, nie: C(0.40, 0.52, 0.68), den: 0.0017, nieL: C(0.10, 0.085, 0.06), exp: 0.84, foto: 1 };
const PROPIA = {
  egeo: DIA,
  eolia: { ...DIA, den: 0.0015 },
  cabras: { ...DIA, den: 0.0026 },
  eea: { ...DIA, nie: C(0.40, 0.50, 0.58), den: 0.0036 },
  ogigia: { ...DIA, nie: C(0.40, 0.50, 0.58), den: 0.0034 },
  loto: { ...DIA, nie: C(0.40, 0.50, 0.52), den: 0.0052 },
  sirenas: { ...DIA, nie: C(0.52, 0.60, 0.68), den: 0.0030 },
  trinacia: { ...DIA, nie: C(0.44, 0.53, 0.62), den: 0.0026 },
  tarde: { ...DIA, luz: C(1, 0.91, 0.78), fza: 5.8, amb: 0.82, nie: C(0.46, 0.51, 0.58), den: 0.0024, nieL: C(0.16, 0.12, 0.07), exp: 0.86, tin: C(1.04, 1.0, 0.95) },
  /* el alba del caballo: azul arriba y melocotón solo junto al sol */
  alba: { foto: 0, cen: C(0.085, 0.19, 0.42), hor: C(0.60, 0.50, 0.45), sol: C(3.4, 1.9, 1.0), luz: C(1, 0.78, 0.55), fza: 4.5, amb: 1.70, nie: C(0.38, 0.42, 0.50), den: 0.0024, nieL: C(0.28, 0.17, 0.09), exp: 0.90 },
  /* el sol cae: luz de melocotón en lo que mira a poniente y sombra azulada, sin que la tierra se vuelva parda */
  ocaso: { foto: 0, cen: C(0.12, 0.19, 0.33), hor: C(0.72, 0.47, 0.32), sol: C(3.4, 1.7, 0.8), luz: C(1, 0.72, 0.47), fza: 5.2, amb: 0.84, nie: C(0.36, 0.31, 0.33), den: 0.0034, nieL: C(0.36, 0.20, 0.10), exp: 1.0 },
};
// q: el momento de siempre; devuelve el de la imagen nueva
// cuánto se abre el ojo respecto a la imagen de antes: el revelado nuevo aclara la noche y oscurece un poco el día
const EXP = { noche: 0.84, incendio: 0.80, plenilunio: 0.68 };
export function luzNueva(n, q) {
  const P = PROPIA[n]; if (P) return { ...q, ...P }; const noche = q.luna > 0.5 || q.fza < 2.2 && !q.fue;
  const h = q.fue ? 0.52 : noche ? 0.85 : 0.60; return { ...q, foto: 0, cen: apaga(q.cen, 0.9), hor: apaga(q.hor, h), sol: apaga(q.sol, 0.75), luz: apaga(q.luz, n === 'hechizo' ? 0.30 : noche ? 0.80 : 0.52), nie: apaga(q.nie, q.fue ? 0.45 : noche ? 0.8 : 0.55), nieL: apaga(q.nieL, q.fue ? 0.4 : 0.6, noche ? 0.8 : 0.45), den: q.den * (noche ? 0.72 : 0.55), exp: q.exp * (EXP[n] ?? 1) };
}
export const VIEJOS = { ...MOMENTOS };
