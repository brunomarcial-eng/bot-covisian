// El mundo del canto sexto. Son tres sitios en uno: la isla de Eolo, la nave en alta mar y el puerto de Telépilo.
// Están tan lejos unos de otros que nunca se ven a la vez; solo se dibuja aquel en el que está el jugador.
import * as THREE from '../../vendor/three.min.js';
import { azar, suave, limita } from '../nucleo/mates.js';
import { Colisiones } from './colisiones.js';
import { Constructor } from './constructor.js';
import { Horno } from './horno.js';
import { piezas } from './piezas.js';
import { roca } from './ciudadela.js';
import { mar, naves } from './playa.js';
import { trocea } from './mundo.js';
import { hierba, Arboleda } from './arboles.js';
import { nave, jarcia, remos, cascoCol, seco } from './nave.js';
import { pintaTexturas } from '../graficos/texturas.js';
import { uMundo, materialMundo, materialTerreno, suelto } from '../graficos/materiales.js';
import { vn } from './antro.js';
import { XE, XM, NIVEL, SALA6, DESPENSA, AMARRE, AMARRE_E, PLAZA, zona, altura, alturaP, fueraP, aCamino, tierra, limite, baseP, baseE, baseM, libre } from './telepilo.js';
import { levantaEolia } from './eolia.js';
import { levantaAltaMar } from './altamar.js';
import { levantaPuerto } from './puerto.js';
import { levantaDespensa } from './despensa.js';

const mudo = { caja() {} }, CAL = [0.92, 0.90, 0.84];
const COSTA_P = 'max(max((1.-length((vP.xz-vec2(-20.5,3.))/vec2(19.5,25.5)))*21.,5.2-length(vP.xz-vec2(-14.5,22.)-vec2(5.,40.)*clamp(dot(vP.xz-vec2(-14.5,22.),vec2(5.,40.))/1625.,0.,1.))),vP.z-(50.5+2.2*sin(vP.x*.075+1.)+1.4*sin(vP.x*.21+.4)+7.*smoothstep(40.,120.,abs(vP.x))))';
export async function creaOdre(M0, renderer, cal, avisa) {
  const pausa = () => new Promise((r) => setTimeout(r)), { tex, cielo, fuego, escena, ceniza } = M0; avisa(0.05, 'Rumbo a la isla que flota'); await pausa();
  const campo = pintaTexturas(renderer, cal.tex, true), mats = { ...M0.mats, queso: materialMundo(pintaTexturas(renderer, cal.tex / 2, 'queso').queso), roca: materialMundo(campo.roca), cana: materialMundo(campo.cana), hierba: materialMundo(campo.hierba), terreno: materialTerreno(tex.tierra, campo.hierba, tex.arena, campo.roca) }; if (!cielo.entornos.eolia) cielo.prepara(['eolia', 'nocturna', 'lamo', 'galerna', 'egeo', 'aurora']);
  const col = new Colisiones(4), horno = new Horno(col), raiz = new THREE.Group(), T = { antorchas: [], escalas: [], ventanas: [], telas: [], paja: [], refugios: [], zonas: {} }, mallas = []; raiz.name = 'odre'; col.altura = altura; col.limite = limite; libre.pasillo = 0; libre.borde = true;
  horno.bajo = (x, y, z) => (x > 750 ? y < 13 : x < -750 ? true : y < alturaP(x, z) + 4);
  const cuelga = (geos, padre) => { for (const [k, g] of Object.entries(geos)) { const m = new THREE.Mesh(g, mats[k]); m.castShadow = m.receiveShadow = true; m.name = k; padre.add(m); mallas.push(m); } return padre; };
  const sitio = (sem) => { const g = new THREE.Group(), C = new Constructor(col), R = azar(sem), A = new Arboleda(C, cal), Z = piezas(C, horno, T, R); C.sub = 1.05; raiz.add(g); return { g, C, R, A, Z }; };
  const pieza = (padre, x, y, z, f, giro = 0) => { const g = new THREE.Group(), q = new Constructor(mudo); q.sub = 1; f(q); cuelga(q.termina(), g); g.position.set(x, y, z); g.rotation.y = giro; padre.add(g); return g; };
  // Cada sitio se queda con sus propios fuegos
  const fuegos = {}, conFuegos = (n, f) => { const a = T.antorchas.length, r = f(); fuegos[n] = T.antorchas.slice(a); return r; };
  const P = sitio(606), E = sitio(616), O = sitio(626); T.util = P.Z;
  const puerto = conFuegos('puerto', () => { const q = levantaPuerto({ ...P, T, horno, col }); q.despensa = levantaDespensa({ ...P, T, horno, col, paño: q.paño, pieza: (...a) => pieza(P.g, ...a) }); return q; }); avisa(0.14, 'Levantando el muro de bronce'); await pausa();
  const eolia = conFuegos('eolia', () => levantaEolia({ ...E, T, horno, col })), alta = conFuegos('mar', () => levantaAltaMar({ ...O, raiz: O.g, mats, mallas, col, tex }));
  // la nave de Odiseo en cada amarradero
  const barcas = [], nao = (padre, x, z, giro) => { const n = new THREE.Group(); for (const [f, nom] of [[nave, 'casco'], [jarcia, 'velas'], [remos, 'remos']]) { const q = new Constructor(mudo), s = new THREE.Group(); q.sub = nom === 'casco' ? 1 : undefined; if (nom !== 'casco') delete q.sub; f(q); for (const [k, ge] of Object.entries(q.termina())) { const m = new THREE.Mesh(ge, mats[k]); m.castShadow = m.receiveShadow = true; m.name = k; s.add(m); if (nom === 'casco') mallas.push(m); } n[nom] = s; n.add(s); } const y = NIVEL - 0.62; n.position.set(x, y, z); n.rotation.set(0, giro, 0, 'YXZ'); n.add(seco(NIVEL)); padre.add(n); const b = { g: n, x, y, z, giro, col: [] }; barcas.push(b); return b; };
  const propia = nao(P.g, AMARRE.x, AMARRE.z, 0), deEolo = nao(E.g, XE + AMARRE_E.x, AMARRE_E.z, Math.PI / 2); propia.col = cascoCol(col, propia.x, propia.y, propia.z);
  for (const s of [P, E, O]) cuelga(s.C.termina(), s.g); const quietas = new Map([P, E, O].map((s) => [s, s.g.children.filter((m) => m.isMesh)]));
  avisa(0.22, 'Calentando el bronce al sol'); await pausa();
  // lo que está al raso y no tiene fuego cerca no necesita tantos rayos
  await horno.hornea(mallas, { rayos: Math.max(6, Math.round(cal.rayos * 0.55)), avisa: (p) => avisa(0.22 + 0.62 * p, 'Calentando el bronce al sol') });
  avisa(0.86, 'Cerrando el puerto'); await pausa();
  const sombra = cal.rango > 0 || cal.sombra > 1024, follaje = P.A.termina(sombra); P.g.add(follaje); if (E.A.l.length) E.g.add(E.A.termina(sombra));
  const matas = hierba(Math.round(cal.matojos * 1.8), alturaP, (x, z) => { const f = fueraP(x, z), s = aCamino(x, z), t = tierra(x, z); if (t < 1.4 || f > 9 || z > 46 || z < -48) return 0; return suave(0.9, 3.0, s) * limita(0.35 + 0.95 * vn(x * 0.11 + 3, z * 0.11), 0, 1); }, [-46, 46, -48, 44], [[0.30, 0.33, 0.13], [0.40, 0.39, 0.18], [0.22, 0.29, 0.10]]); P.g.add(matas);
  const agua = mar({ nivel: NIVEL, costa: COSTA_P, espuma: 0.35 }); P.g.add(agua); agua.material.uniforms.uOla.value = 1;
  const aguaE = mar({ nivel: NIVEL, costa: `length(vP.xz-vec2(${XE}.,0.))-21.`, espuma: 0.6 }); aguaE.geometry.translate(XE - 10, 0, 0); E.g.add(aguaE);
  // las once naves, apiñadas y tranquilas dentro del puerto
  const flota = new THREE.Group(), R2 = azar(12); { const CN = new Constructor(mudo); naves(CN); const geos = CN.termina(); [[-31, 14, 1.1], [-26, 17.5, 1.3], [-20, 19.5, 1.5], [-13.5, 14.5, 1.9], [-33, 5, 0.5], [-27.5, 6, 0.4], [-21.5, 7.5, 0.3], [-15.5, 4, 0.2], [-30, -6, -0.5], [-23, -8, -0.2], [-15.5, -6, 0.1]].forEach(([x, z, g], i) => { const n = new THREE.Group(); for (const [k, q] of Object.entries(geos)) { const m = new THREE.Mesh(q, mats[k]); m.castShadow = m.receiveShadow = true; n.add(m); } n.position.set(x, 0.1, z); n.rotation.y = g + R2.entre(-0.12, 0.12); n.userData = { f: R2() * 6, y: 0.1, i, x, z, g: n.rotation.y }; flota.add(n); }); } P.g.add(flota);
  escena.add(raiz); for (const [s, l] of quietas) trocea(s.g, l, 24);
  // Las peñas que arrojan los lestrigones
  const penas = Array.from({ length: 9 }, (_, i) => { const g = pieza(P.g, 0, -50, 0, (q) => roca(q, 'roca', 0, 0, 0, 0.78, { hunde: 0, grano: 0.5, tinte: CAL, sem: i % 3 })), som = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40), new THREE.MeshBasicMaterial({ color: 0x140a06, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); som.rotation.x = -Math.PI / 2; som.renderOrder = 2; som.visible = false; g.visible = false; g.rotation.y = i; P.g.add(som); const mat = suelto(new THREE.MeshStandardMaterial({ map: campo.roca.color, normalMap: campo.roca.normal, roughness: 0.95, emissive: 0x3a2f26, emissiveMap: campo.roca.color }), 'roca'); g.traverse((o) => { if (o.isMesh) o.material = mat; }); return { g, som, mat, usa: false }; });
  const { x0, x1, z0, z1 } = SALA6, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2 + 0.5, hz = (z1 - z0) / 2 + 0.5;
  const M = { ...M0, n: 6, penas, llamas: fuegos.puerto, fuegos, raiz, col, horno, T, mallas, hojas: [], barcas, propia, deEolo, puerto, eolia, alta, flota, faroles: [], bases: (x, z) => (x > 750 ? baseE(x - XE, z) : x < -750 ? baseM(x - XM, z) : baseP(x, z)), pisa: (p, c) => (p.x < -750 ? 'madera' : p.x > 750 ? 'piedra' : c ? (c.mat === 'madera' ? 'madera' : c.mat === 'paja' ? 'tierra' : 'piedra') : p.z < z1 && p.z > DESPENSA.z0 && Math.abs(p.x) < hx ? 'piedra' : 'tierra'), mojado: (p) => p.y < NIVEL, mar: agua, matojos: matas, arboles: follaje, altura, nivelMar: NIVEL, cielo, fuego, ceniza, tex, campo, uHorno: uMundo.uHorno, cueva: [cx, (z1 + DESPENSA.z0) / 2, -hx, -(z1 - DESPENSA.z0) / 2 - 0.5], adentro: null, rompibles: [], rompe: () => false,
    interior: (p) => (Math.abs(p.x) > hx || p.y > PLAZA + 14 ? 0 : suave(z1 + 2.5, z1 - 5, p.z) * suave(DESPENSA.z0 - 1, DESPENSA.z0, p.z)), pieza };
  // Pasar de un sitio a otro: se enciende el suyo y se apagan los demás
  M.sitios = { puerto: { g: P.g, mar: agua }, eolia: { g: E.g, mar: aguaE }, mar: { g: O.g, mar: alta.oceano.m } }; M.sitio = null; M.en = zona;
  M.aSitio = (n) => { if (M.sitio === n) return false; M.sitio = n; for (const [k, s] of Object.entries(M.sitios)) s.g.visible = k === n; M.mar = M.sitios[n].mar; cielo.mar = M.mar; flota.visible = n === 'puerto'; M.llamas = fuegos[n]; fuego.pon(M.llamas); if (cielo.actual) cielo.aplica(cielo.actual); return true; };
  return M;
}
