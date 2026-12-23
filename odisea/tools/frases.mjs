// Lista de todo lo que se dice en el juego, para grabarlo con voces.py. Uso: node tools/frases.mjs > frases.json
import { readFileSync } from 'node:fs'; import { ODISEO, GRIEGOS, TROYANOS, JEFES } from '../src/datos/frases.js';
const S = new Map(), pon = (q, t, s, c) => { const k = q + '|' + t; if (!S.has(k)) S.set(k, { q, t, s: +s || 0, c }); };
for (const f of ['cine', 'guerra', 'guion', 'comandante', 'jugador']) { const x = readFileSync(new URL(`../src/juego/${f}.js`, import.meta.url), 'utf8');
  for (const m of x.matchAll(/\['([^'\]]*)', '([^']+)', ([\d.]+)\]/g)) pon(m[1], m[2], m[3], 'dialogo'); for (const m of x.matchAll(/subtitulo\('([^']*)', ((?:[^()]|\([^)]*\))*?), ([\d.]+)\)/g)) for (const t of m[2].matchAll(/'([^']{6,})'/g)) pon(m[1], t[1], m[3], 'dialogo'); }
const suelta = (q, L) => { for (const c in L) for (const t of L[c]) pon(q, t, 0, c); }; suelta('Odiseo', ODISEO); suelta('griegos', GRIEGOS); suelta('troyanos', TROYANOS); for (const q in JEFES) suelta(q, JEFES[q]);
console.log(JSON.stringify([...S.values()], null, 1));
