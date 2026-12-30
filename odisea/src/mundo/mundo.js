// Monta todo el escenario y lo deja listo para jugar.
import * as THREE from '../../vendor/three.min.js';
import { Colisiones } from './colisiones.js';
import { Constructor } from './constructor.js';
import { Horno } from './horno.js';
import { levantaTroya, hojasPuerta } from './troya.js';
import { levantaCiudadela, levantaGuerra, puertaPalacio } from './ciudadela.js';
import { casaHueca, megaron, techoLiso, enCasa } from './casas.js';
import { piezas } from './piezas.js';
import { construyeCaballo, colisionesVientre } from './caballo.js';
import { altura, llanura, matojos, mar, naves } from './playa.js';
import { pintaTexturas } from '../graficos/texturas.js';
import { materialMundo, uMundo } from '../graficos/materiales.js';
import { Cielo } from '../graficos/cielo.js';
import { Fuego, Ceniza } from '../graficos/fuego.js';
import { azar, suave } from '../nucleo/mates.js';
import { mapaHierba } from './arboles.js';

export const CABALLO = { x: 0, z: -61 };

export async function creaMundo(renderer, cal, avisa) {
  const escena = new THREE.Scene(), col = new Colisiones(4), horno = new Horno(col), pausa = () => new Promise((r) => setTimeout(r)); col.altura = altura;
  avisa(0.05, 'Moliendo pigmentos'); await pausa(); const tex = pintaTexturas(renderer, cal.tex);
  const mats = {}; for (const k in tex) mats[k] = materialMundo(tex[k], { metal: k === 'bronce' ? 0.85 : 0, dosCaras: k === 'tela', relieve: k === 'madera' ? 0.5 : k === 'bronce' ? 0.22 : 1 }); mats.soga = materialMundo(tex.paja, { relieve: 0.3 });
  avisa(0.15, 'Levantando las murallas'); await pausa();
  const C = new Constructor(col), T = levantaTroya(C, horno); C.sub = 1; levantaCiudadela(C, horno, T); C.sub = 1.2; llanura(C);
  const mallas = [], estatico = new THREE.Group(), cuelga = (geos, padre) => { for (const [k, g] of Object.entries(geos)) { const m = new THREE.Mesh(g, mats[k]); m.castShadow = true; m.receiveShadow = true; m.name = k; padre.add(m); mallas.push(m); } }; cuelga(C.termina(), estatico); escena.add(estatico);
  avisa(0.28, 'Armando el caballo'); await pausa();
  const caballo = new THREE.Group(), CC = new Constructor(new Desplaza(col, CABALLO.x, CABALLO.z)); construyeCaballo(CC); cuelga(CC.termina(), caballo); caballo.position.set(CABALLO.x, 0, CABALLO.z); escena.add(caballo);
  const vientre = colisionesVientre(col, CABALLO.x, CABALLO.z);
  // trampilla abatible: tres tablas y dos travesaños, con la bisagra atrás
  const CT = new Constructor({ caja() {} }), tapaG = new THREE.Group(); for (let i = 0; i < 4; i++) CT.caja('madera', (i - 1.5) * 0.236, -0.07, 0.48, 0.228, 0.06, 0.95, { r: 0.008, veta: 2, base: true, tinte: [0.8 + i * 0.06, 0.75, 0.7] }); for (const z of [0.16, 0.80]) CT.caja('madera', 0, -0.125, z, 0.92, 0.055, 0.12, { r: 0.01, veta: 0, base: true, tinte: [0.45, 0.4, 0.38] }); const barra = new Constructor({ caja() {} }); barra.viga('madera', [-0.72, 0, 0], [0.72, 0, 0], 0.045, { tinte: [0.55, 0.5, 0.46] });
  cuelga(CT.termina(), tapaG); tapaG.position.set(0, 4.42, -0.48); caballo.add(tapaG); const tranca = new THREE.Group(); cuelga(barra.termina(), tranca); tranca.position.set(0, 4.48, 0.0); caballo.add(tranca);
  // hojas de la puerta
  const hojas = hojasPuerta(Constructor, col).map((h) => { const g = new THREE.Group(); cuelga(h.geos, g); g.position.set(h.s * 3.5, 0, -2.1); escena.add(g); return { g, s: h.s, col: h.col }; });
  const ceniza = new Ceniza(escena, Math.round(180 + (cal.chispas || 600) * 0.4));
  const palacio = puertaPalacio(Constructor, col, (g, padre) => { cuelga(g, padre); escena.add(padre); });
  // la noche del saqueo: sus colisiones solo cuentan al hornear lo suyo y mientras dura el canto segundo
  const primera = mallas.length, guerra = levantaGuerra(Constructor, col, cuelga); { const l = mallas.splice(primera); for (const c of guerra.cajas) c.activa = false; const cA = casaDeAntenor(col, horno, T, cuelga, escena, guerra); l.push(...mallas.splice(primera)); for (const c of guerra.cajas) c.activa = false; var deGuerra = l, antenor = cA; escena.add(guerra.grupo, guerra.barricada.g, guerra.empalizada.g, ...guerra.empalizada.sogas.map((q) => q.g)); }
  // cabrestante
  const CB = new Constructor(col); CB.col = { caja() {} }; const cab = new THREE.Group(); CB.torno('madera', 0, 0, 0, [[0.42, 0.1], [0.40, 0.2], [0.26, 0.34], [0.24, 0.95], [0.34, 1.08], [0.35, 1.32], [0.0, 1.34]], { lados: 16, tinte: [0.6, 0.55, 0.5] }); for (const a of [0, Math.PI / 2]) CB.viga('madera', [-1.35 * Math.cos(a), 1.2, -1.35 * Math.sin(a)], [1.35 * Math.cos(a), 1.2, 1.35 * Math.sin(a)], 0.05, { tinte: [0.8, 0.74, 0.68] }); for (let i = 0; i < 6; i++) CB.torno('paja', 0, 0.40 + i * 0.09, 0, [[0.26, 0], [0.305, 0.045], [0.26, 0.09]], { lados: 14, tinte: [0.8, 0.7, 0.5] }); CB.torno('bronce', 0, 1.33, 0, [[0.2, 0], [0.19, 0.04], [0, 0.06]], { lados: 14 }); cuelga(CB.termina(), cab); cab.position.set(-6.9, 0, -12.6); escena.add(cab);
  const CF = new Constructor({ caja() {} }); CF.caja('madera', 0, 0, 0, 1.3, 0.16, 1.3, { r: 0.03, tinte: [0.45, 0.4, 0.37] }); CF.soga('soga', [[0.28, 0.7, 0.1], [1.2, 0.6, 1.6], [2.4, 1.6, 3.6], [3.3, 3.2, 5.0]], 0.045, { tinte: [0.95, 0.88, 0.75] }); const base = new THREE.Group(); cuelga(CF.termina(), base); base.position.copy(cab.position); escena.add(base); col.caja(-6.9, -12.6, 0.42, 0.42, 0, 1.3, 0, { vista: false });
  // cuerda por la que se baja
  const cu = new Constructor({ caja() {} }), pc = []; for (let i = 0; i <= 10; i++) pc.push([Math.sin(i * 1.7) * 0.012, 6.9 - i * 0.56, Math.cos(i * 1.3) * 0.012]); cu.soga('soga', pc, 0.021, { tinte: [1.05, 0.98, 0.84] }); for (let i = 0; i < 8; i++) cu.malla('soga', new THREE.TorusKnotGeometry(0.021, 0.0135, 54, 9, 2, 3), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.PI / 2 + i * 0.3, i * 1.9, 0)).setPosition(Math.sin((6.9 - 1.48 - i * 0.42) / 0.56 * 1.7) * 0.012, 1.48 + i * 0.42, Math.cos((6.9 - 1.48 - i * 0.42) / 0.56 * 1.3) * 0.012), { tinte: [0.95, 0.88, 0.74], escUV: [0.5, 0.9] }); const cuerda = new THREE.Group(); cuelga(cu.termina(), cuerda); caballo.add(cuerda); cuerda.visible = false;

  avisa(0.34, 'Encendiendo las antorchas'); await pausa();
  deGuerra[0].userData.antes = () => { for (const c of guerra.cajas) c.activa = true; for (const c of guerra.solidos) c.activa = false; }; mallas.push(...deGuerra);
  await horno.hornea(mallas, { rayos: cal.rayos, avisa: (p) => avisa(0.34 + 0.5 * p, 'Encendiendo las antorchas') });
  for (const c of guerra.cajas) c.activa = false; for (const c of guerra.solidos) c.activa = true; trocea(estatico, 24); trocea(guerra.grupo, 30);
  avisa(0.86, 'Botando las naves'); await pausa();
  // ventanas con luz dentro
  const gv = new THREE.PlaneGeometry(1, 1), vent = new THREE.InstancedMesh(gv, new THREE.ShaderMaterial({ uniforms: { uHorno: uMundo.uHorno }, vertexShader: 'varying vec2 vUv; varying float vI; void main(){vUv=uv; vI=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.73); gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vUv; varying float vI; uniform float uHorno; void main(){ float d=length((vUv-vec2(.5,.25))*vec2(1.,.8)); vec3 c=vec3(1.,.44,.12)*(1.5*exp(-d*3.2)+.18)*(.45+.9*vI); gl_FragColor=vec4(mix(vec3(.02),c,uHorno),1.); }' }), T.ventanas.length); { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); T.ventanas.forEach((v, i) => vent.setMatrixAt(i, M.compose(new THREE.Vector3(v.x, v.y, v.z), q.setFromEuler(e.set(0, v.giro, 0)), new THREE.Vector3(v.w, v.h, 1)))); vent.frustumCulled = false; escena.add(vent); }
  const cielo = new Cielo(escena, renderer, cal), agua = mar(); cielo.mar = agua; escena.add(agua); const mato = matojos(cal.matojos); escena.add(mato); { const caja = [-78, 78, 4, 160]; mato.userData = { caja, tonos: [[0.42, 0.36, 0.18], [0.27, 0.29, 0.12], [0.52, 0.44, 0.23]], alt: mapaHierba(altura, (x, z) => suave(4.4, 7.5, Math.abs(x)) * suave(5, 9, z) * suave(158, 150, z) * 0.85 * suave(-0.15, 0.55, Math.sin(x * 0.2) * Math.sin(z * 0.17 + 1) + 0.35 * Math.sin(x * 0.9 + z * 0.7)), caja) }; }
  // flota
  const CN = new Constructor({ caja() {} }); naves(CN); const flota = new THREE.Group(), R = azar(12), faroles = []; { const geos = CN.termina(); for (let i = 0; i < 9; i++) { const n = new THREE.Group(); for (const [k, g] of Object.entries(geos)) n.add(new THREE.Mesh(g, mats[k])); n.position.set(-150 + i * 36 + R.entre(-9, 9), -7.7, 330 + Math.abs(i - 4) * 16 + R.entre(-20, 25)); n.rotation.y = Math.PI + R.entre(-0.2, 0.2); n.userData.f = R() * 6; n.userData.y = -7.7; flota.add(n); faroles.push({ x: n.position.x, y: -4.4, z: n.position.z - 9, tam: 0.9, tipo: 'mano', halo: 2.2, luz: { on: false } }); } } escena.add(flota);
  const fuego = new Fuego(escena, 230, cal.chispas); const llamas = [...T.antorchas, ...faroles]; fuego.pon(llamas);
  // pétalos y paja pisoteada en la plaza
  const pg = new THREE.PlaneGeometry(0.05, 0.035).rotateX(-Math.PI / 2), pet = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide }), 700); { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), r2 = azar(3); for (let i = 0; i < 700; i++) { const g = Math.pow(r2(), 0.6), a = r2() * 6.28, calle = i % 4 === 0; M.compose(new THREE.Vector3(calle ? r2.entre(-4, 4) : Math.cos(a) * g * 17, 0.012, calle ? r2.entre(-44, -5) : -60 + Math.sin(a) * g * 15), q.setFromEuler(e.set(r2.entre(-0.3, 0.3), r2() * 6, 0)), new THREE.Vector3(1, 1, 1).multiplyScalar(r2.entre(0.7, 1.9))); pet.setMatrixAt(i, M); pet.setColorAt(i, r2() < 0.6 ? c.setRGB(0.30, 0.035, 0.03) : c.setRGB(0.48, 0.40, 0.28)); } pet.receiveShadow = true; pet.frustumCulled = false; pet.material.onBeforeCompile = (s) => { s.uniforms.uNieblaLuz = uMundo.uNieblaLuz; s.uniforms.uNieblaDir = uMundo.uNieblaDir; }; escena.add(pet); }
  cielo.prepara(['alba', 'tarde', 'ocaso', 'noche', 'incendio']); cielo.pon('noche');
  // todo lo de Troya cuelga de un solo nudo: así se esconde entero cuando la partida se va a Ísmaro
  const raiz = new THREE.Group(); raiz.name = 'troya'; raiz.add(estatico, caballo, cab, base, vent, agua, mato, flota, pet, guerra.grupo, guerra.barricada.g, guerra.empalizada.g, ...guerra.empalizada.sogas.map((q) => q.g), ...hojas.map((h) => h.g)); raiz.add(...palacio.map((h) => h.g), antenor.raiz); escena.add(raiz);
  return { n: 1, llamas, raiz, escena, col, horno, T, mats, mallas, estatico, caballo, vientre, tapa: tapaG, tranca, cuerda, hojas, cabrestante: cab, palacio, guerra, antenor, casa: null, interior(p) { return enCasa(this.casa, p); }, ceniza, cielo, mar: agua, fuego, flota, faroles, matojos: mato, petalos: pet, tex, altura };
}
// Parte la ciudad en celdas para no dibujar (ni sombrear) lo que queda fuera de plano. Cada trozo tiene
// su propio índice, pero comparte los vértices: la luz horneada se sigue actualizando en un solo sitio.
export function trocea(grupo, lista, lado) {
  if (!lado) { lado = lista; lista = [...grupo.children]; }
  for (const m of lista) {
    const g = m.geometry, I = g.index?.array, P = g.attributes.position.array; if (!I || I.length < 24000) continue; const celdas = new Map();
    for (let t = 0; t < I.length; t += 3) { const x = (P[I[t] * 3] + P[I[t + 1] * 3] + P[I[t + 2] * 3]) / 3, z = (P[I[t] * 3 + 2] + P[I[t + 1] * 3 + 2] + P[I[t + 2] * 3 + 2]) / 3, k = Math.floor(x / lado) * 1000 + Math.floor(z / lado); let c = celdas.get(k); if (!c) celdas.set(k, c = []); c.push(I[t], I[t + 1], I[t + 2]); }
    // los trozos pequeños van juntos: demasiadas llamadas de dibujo cuestan más que sus triángulos
    const resto = []; for (const [k, l] of celdas) if (l.length < 4500) { for (const i of l) resto.push(i); celdas.delete(k); } if (resto.length) celdas.set('resto', resto);
    grupo.remove(m);
    for (const l of celdas.values()) { const q = new THREE.BufferGeometry(); for (const n in g.attributes) q.setAttribute(n, g.attributes[n]); q.setIndex(new THREE.BufferAttribute(new I.constructor(l), 1)); const b = new THREE.Box3(), v = new THREE.Vector3(); for (const i of l) b.expandByPoint(v.fromArray(P, i * 3)); q.boundingBox = b; q.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); const n = new THREE.Mesh(q, m.material); n.castShadow = m.castShadow; n.receiveShadow = m.receiveShadow; n.name = m.name; n.matrixAutoUpdate = false; grupo.add(n); }
  }
}
// Envoltorio para que el caballo registre sus colisiones ya en su sitio
class Desplaza { constructor(c, x, z) { this.c = c; this.x = x; this.z = z; } caja(x, z, ...r) { return this.c.caja(x + this.x, z + this.z, ...r); } }

// La casa de Anténor, hueca por dentro: solo se abre en el canto segundo; en el primero, su puerta está cerrada y el bloque es macizo
function casaDeAntenor(col, horno, T, cuelga, escena, guerra) {
  const P4 = T.zonas.P4, reg = { caja(...a) { const c = col.caja(...a); guerra.cajas.push(c); return c; } }, R = azar(77), raiz = new THREE.Group(), muros = new THREE.Group(), C = new Constructor(reg), nuevo = () => { const q = new Constructor(reg); q.sub = 1.2; return q; }; C.sub = 1.2; raiz.name = 'antenor'; escena.add(raiz); raiz.add(muros);
  const pieza = (x, y, z, f, giro = 0) => { const g = new THREE.Group(), q = new Constructor({ caja() {} }); q.sub = 1; f(q); cuelga(q.termina(), g); g.position.set(x, y, z); g.rotation.y = giro; raiz.add(g); return g; };
  const T2 = { antorchas: [], escalas: [], ventanas: [] }, K = { C, R, T, horno, pieza, cuelga, raiz, nuevo, techo: techoLiso(C), CAL: [1.04, 0.97, 0.86], ALMAGRE: [0.60, 0.22, 0.14], muebles: (q) => piezas(q, horno, T2, azar(31)) };
  const c = casaHueca(K, { n: 'antenor', x0: 20.5, z0: -69.6, x1: 29.9, z1: -57.2, h: 4.5, puerta: ['o', 0.5, 1.7, 2.6], vanos: [['e', 0.5, 1.3, 2.3]], suelo: 'losas', tinteSuelo: [1.1, 1.02, 0.92], pies: [], dentro: true }); cuelga(C.termina(), muros); muros.traverse((m) => { if (m.isMesh) m.castShadow = false; });
  megaron(K, c); c.ajuar.add(muros); c.raiz = raiz; for (const a of T2.antorchas) { a.dentro = true; a.luz.on = false; T.antorchas.push(a); }
  // el resto del bloque sigue siendo macizo
  for (const [a, b, u, v, y0, y1] of [[20.4, 33, -80, -69.6, -0.2, 6.4], [20.4, 33, -57.2, -46.8, -0.2, 6.4], [20.4, 33, -69.6, -57.2, 4.5, 6.4], [29.9, 33, -69.6, -65.1, -0.2, 4.5], [29.9, 33, -61.7, -57.2, -0.2, 4.5]]) reg.caja((a + b) / 2, (u + v) / 2, (b - a) / 2, (v - u) / 2, y0, y1, 0, {});
  guerra.solidos = P4.solido; return c;
}
