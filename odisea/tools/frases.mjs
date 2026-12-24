// Lista de todo lo que se dice en las cinemáticas, narrador y personajes, para grabarlo con voces.py. Uso: node tools/frases.mjs > frases.json
import { readFileSync, existsSync } from 'node:fs'; import { QUIEN } from '../src/nucleo/voces.js';
const S = new Map(); for (const f of ['cine', 'cine3', 'cine4', 'cine5']) { const u = new URL(`../src/juego/${f}.js`, import.meta.url); if (!existsSync(u)) continue; for (const m of readFileSync(u, 'utf8').matchAll(/\['([^']*)', '([^']+)', ([\d.]+)\]/g)) if (m[1] in QUIEN) S.set(m[1] + '|' + m[2], { q: QUIEN[m[1]], t: m[2], s: +m[3] }); }
console.log(JSON.stringify([...S.values()], null, 1));
