// Lista de lo que dice el narrador en las cinemáticas, para grabarlo con voces.py. Uso: node tools/frases.mjs > frases.json
import { readFileSync, existsSync } from 'node:fs';
const S = new Map(); for (const f of ['cine', 'cine3']) { const u = new URL(`../src/juego/${f}.js`, import.meta.url); if (!existsSync(u)) continue; for (const m of readFileSync(u, 'utf8').matchAll(/\['', '([^']+)', ([\d.]+)\]/g)) S.set(m[1], { q: 'na', t: m[1], s: +m[2] }); }
console.log(JSON.stringify([...S.values()], null, 1));
