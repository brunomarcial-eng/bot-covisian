// Lista de todo lo que se dice en las cinemáticas, narrador y personajes, para grabarlo con voces.py. Uso: node tools/frases.mjs > frases.json
import { readFileSync, existsSync } from 'node:fs'; import { QUIEN } from '../src/nucleo/voces.js'; import { ACTORES } from './direccion.mjs';
const S = new Map(); for (const f of ['cine', 'cine3', 'cine4', 'cine5', 'cine6', 'cine7', 'cine8', 'cine9', 'cine10']) { const u = new URL(`../src/juego/${f}.js`, import.meta.url); if (!existsSync(u)) continue; for (const m of readFileSync(u, 'utf8').matchAll(/\['([^']*)', '([^']+)', ([\d.]+)\]/g)) if (m[1] in QUIEN) S.set(m[1] + '|' + m[2], { q: QUIEN[m[1]], t: m[2], s: +m[3], ...ACTORES[m[2]] }); }
for (const t in ACTORES) if (![...S.values()].some((f) => f.t === t)) console.error('Dirección de una frase que ya no existe:', t);
console.log(JSON.stringify([...S.values()], null, 1));
