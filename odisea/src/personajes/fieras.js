// Los animales de la isla de Circe: el lobo, el león y el gran ciervo. Mallas esculpidas con tools/lobo.mjs, tools/leon.mjs y tools/ciervo.mjs.
import * as THREE from '../../vendor/three.min.js';
import { despliega, materialBestia, suave, TAU } from './bestia.js';
import { Cuadrupedo } from './rebano.js';
import { pelajeLeon } from './melena.js';
const G = {}; // nombre → { geos, huesos }
const pide = async (n, y, r) => { if (G[n]) return; const d = await import(`../datos/${n}.js`); G[n] = { h: d.HUESOS, o: d.OJO, g: await despliega(d.MALLA, d.BIN, y, r) }; };
const TALLA = { lobo: [0.5, 1.1], leon: [0.5, 1.15], ciervo: [0.8, 1.5], vaca: [0.75, 1.5], rata: [0.55, 1.0], osa: [0.5, 1.15] };
export const cargaFieras = (l = ['lobo', 'leon', 'ciervo']) => Promise.all(l.map((n) => pide(n, ...TALLA[n])));

// Pelo en tres tonos: vCol.g va del oscuro del lomo (0) al propio (0,5) y al claro del vientre (1)
const PINTA = `vec4 g=r4(q*5.),h=r4(q*30.),p=r4(vec3(q.x*300.,q.y*190.,q.z*90.));
 if(mt<.5){ float pa=smoothstep(uPata,uPata*.72,q.y); vec3 fc=mix(vec3(250.,180.,46.),vec3(250.,46.,180.),pa); vec4 c=r4((q+h.xyz*.0022)*fc); float me=smoothstep(.22,.78,c.w); float k=clamp(vCol.g+(g.w-.5)*uVeta+(c.w-.5)*max(0.,.62*uVeta-.08)+(p.w-.5)*.30*uVeta,0.,1.); bas=k<.5?mix(uOsc,uMan,k*2.):mix(uMan,uCla,k*2.-1.); bas*=min(ma,1.35)*(.70+.34*g.w)*(.74+.42*p.w)*(.76+.36*me); gr=p.xyz*vec3(300.,190.,90.)*.00012+h.xyz*30.*.0009+c.xyz*fc*.00026; rug=.62; }
 else if(mt<1.5){ vec4 m=r4(vec3(q.x*90.,q.y*22.,q.z*60.)); bas=mix(uCri*.45,uCri,vCol.g)*min(ma,1.35)*(.55+.75*m.w)*(.8+.35*p.w); gr=m.xyz*vec3(90.,22.,60.)*.00042; rug=.58; }
 else if(mt<2.5){ bas=mix(vec3(.030,.024,.022),vec3(.40,.105,.090),smoothstep(.15,.6,vCol.g))*min(ma,1.3)*(.7+.5*h.w); gr=h.xyz*30.*.0008; rug=mix(.30,.18,vCol.g); }
 else if(mt<3.5){ bas=mix(vec3(.70,.62,.46),vec3(.34,.24,.13),clamp((1.02-ma)*3.,0.,1.))*(.75+.4*p.w); rug=.26; }
 else { float r=length(q-uOjo.xyz-uMira*uOjo.w*.95); bas=mix(uIri,vec3(.008,.006,.005),smoothstep(uOjo.w*uPup*1.15,uOjo.w*uPup*.85,r)); bas=mix(bas,vec3(.012,.008,.006),smoothstep(uOjo.w*.90,uOjo.w*1.02,r)); gr=vec3(0.); rug=.05; bas+=uIri*uHechizo*smoothstep(uOjo.w*.9,uOjo.w*.5,r)*3.; }`;
const DECL = 'uniform vec3 uMan,uOsc,uCla,uCri,uIri,uMira; uniform vec4 uOjo; uniform float uPup,uVeta,uHechizo,uPata;';
const C = (c) => ({ value: new THREE.Color(c) });
export const pelaje = (n, { man, osc, cla, cri = '#3a2412', iri, ojo, mira, pup = 0.45, veta = 0.5, pata = 0.45 }) => materialBestia(n, { uMan: C(man), uOsc: C(osc), uCla: C(cla), uCri: C(cri), uIri: C(iri), uOjo: { value: new THREE.Vector4(...ojo) }, uMira: { value: new THREE.Vector3(...mira).normalize() }, uPup: { value: pup }, uVeta: { value: veta }, uPata: { value: pata }, uHechizo: { value: 0 } }, DECL, PINTA);

// ---------------------------------------------------------------- lobo
const LOBOS = [{ man: '#7a6a55', osc: '#26201b', cla: '#b8a684' }, { man: '#66605a', osc: '#1d1b1b', cla: '#a9a295' }, { man: '#86694a', osc: '#33241a', cla: '#bfa983' }, { man: '#4d4742', osc: '#12100f', cla: '#857b6d' }];
const FL = { esfinge: 0.33, gal: [2.9, 4.0], zanca: 0.44, cabeceo: 0.10, lomo: 0.26, resp: 0.0040, fr: 3.8, echa: 0.43, tumba: 0.115, baja: 0.85, hombro: 0.55, cadera: 0.60, muerde: 0.60, dura: { muerde: 0.66, salta: 0.95, grune: 1.3, aulla: 2.6, sacude: 0.9, frota: 2.4, herido: 0.45 } };
class Fiera extends Cuadrupedo {
  gesto(n, u, G) {
    if (n === 'muerde') { const a = suave(0, 0.30, u) * suave(0.44, 0.34, u), b = suave(0.34, 0.46, u) * suave(1, 0.62, u); G.ade = -0.10 * a + 0.24 * b; G.cab = 0.35 * a - 0.30 * b; G.boca = suave(0.08, 0.30, u) * suave(0.50, 0.44, u); G.sub = -0.06 * a; G.gir = 0.35 * Math.sin(u * 40) * suave(0.5, 0.6, u) * suave(1, 0.8, u); G.ore = 0.8; }
    else if (n === 'salta') { const a = suave(0, 0.22, u) * suave(0.34, 0.24, u), b = Math.sin(Math.PI * suave(0.24, 0.90, u)); G.sub = -0.14 * a + 0.36 * b; G.alz = 0.16 * a - 0.42 * Math.sin(TAU * suave(0.24, 0.92, u)) * 0.8; G.boca = suave(0.20, 0.36, u) * suave(0.92, 0.70, u); G.cab = -0.35 * b; G.zd = 0.22 * b; G.yd = 0.34 * b; G.tra = -0.16 * b; G.ore = 1; }
    else if (n === 'zarpa') { const a = suave(0, 0.32, u) * suave(0.5, 0.40, u), b = suave(0.38, 0.52, u) * suave(1, 0.66, u); G.sub = 0.05 * a - 0.03 * b; G.alz = -0.16 * a; G.gir = 0.55 * a - 0.60 * b; G.ade = -0.06 * a + 0.20 * b; G.boca = 0.6 * a + 0.8 * b; G.yd = 0.42 * a + 0.10 * b; G.zd = 0.20 * a + 0.34 * b; G.ore = 1; }
    else if (n === 'ruge') { const b = suave(0.05, 0.25, u) * suave(1, 0.72, u); G.boca = b * (0.92 + 0.08 * Math.sin(u * 120)); G.cab = -0.30 * b; G.alz = -0.05 * b; G.sub = -0.02 * b; G.ade = 0.05 * b; G.lad = 0.012 * Math.sin(u * 150) * b; G.ore = 0.7 * b; }
    else if (n === 'aulla') { const b = suave(0, 0.22, u) * suave(1, 0.82, u); G.cab = -1.35 * b; G.boca = 0.38 * b; G.sub = -0.03 * b; G.alz = -0.08 * b; G.ore = 0.6 * b; }
    else if (n === 'grune') { G.boca = 0.22 + 0.05 * Math.sin(u * 60); G.cab = 0.30; G.sub = -0.045; G.ore = 1; }
    else if (n === 'sacude') { const b = Math.sin(u * Math.PI); G.gir = 0.35 * Math.sin(u * 44) * b; G.lad = 0.10 * Math.sin(u * 44) * b; }
    else if (n === 'frota') { const b = Math.sin(u * Math.PI); G.lad = 0.16 * Math.sin(u * TAU) * b; G.gir = 0.55 * Math.sin(u * TAU) * b; G.cab = 0.25 * b; G.sub = -0.02 * b; }
    else { G.cab = 0.4 * Math.sin(u * Math.PI); G.gir = 0.6 * Math.sin(u * Math.PI); G.boca = 0.6 * Math.sin(u * Math.PI); G.sub = -0.05 * Math.sin(u * Math.PI); }
  }
  set hechizo(v) { this.mat.userData.u.uHechizo.value = v; }
  orejas(i, a, tic, co, w) { this.hueso(i, -0.25 * co + 0.12 * Math.sin(w + 1) * co - 0.75 * this.ore, a * tic * 0.4, a * (-0.10 * co - 0.35 * this.ore)); }
}
export class Lobo extends Fiera {
  constructor(tam = 1.12, capa = 0) { super(G.lobo.g, G.lobo.h, pelaje('fiera', { ...LOBOS[capa % LOBOS.length], iri: '#c4872a', ojo: G.lobo.o, mira: [0.62, 0.05, 0.78], pup: 0.38 }), 0.5, 1.15); this.monta(tam, FL); }
  cola(t, mov, os, kg, w) { const m = this.manso || 0; this.hueso(5, -0.50 * mov * kg - 0.15 * mov + 0.10 * Math.sin(w) * kg - (this.accion ? 0.35 : 0) + 0.15 * this.ore, 0.10 * Math.sin(t * 2.2) * os + 0.35 * m * Math.sin(t * 8), 0); this.hueso(6, -0.25 * mov + 0.15 * Math.sin(w - 1) * kg, 0.14 * Math.sin(t * 2.2 - 1) + 0.35 * m * Math.sin(t * 8 - 0.8), 0); }
}
// ---------------------------------------------------------------- la rata de la despensa: corre pegada al suelo y arrastra la cola
const RATAS = [{ man: '#5b4c3e', osc: '#16120f', cla: '#b08573' }, { man: '#6b5a45', osc: '#221a13', cla: '#b98f7b' }, { man: '#4a433c', osc: '#0e0c0b', cla: '#9f7a6c' }];
const FT = { gal: [3.0, 4.4], zanca: 0.30, cabeceo: 0.09, lomo: 0.22, resp: 0.0050, fr: 5.6, echa: 0.06, agazapa: 0.105, tumba: 0.165, baja: 0.55, hombro: 0.50, cadera: 0.55, muerde: 0.62, dura: { muerde: 0.52, salta: 0.78, grune: 0.9, sacude: 0.7, yergue: 1.8, herido: 0.40 } };
export class Rata extends Fiera {
  constructor(tam = 0.8, capa = 0) { super(G.rata.g, G.rata.h, pelaje('fiera', { ...RATAS[capa % RATAS.length], cri: '#2a1d16', iri: '#1c0806', ojo: G.rata.o, mira: [0.80, 0.18, 0.57], pup: 0.80, veta: 0.42, pata: 0.24 }), 0.55, 1.0); this.monta(tam, FT); }
  gesto(n, u, G) { if (n === 'yergue') { const b = suave(0, 0.2, u) * suave(1, 0.84, u); G.alz = -0.62 * b; G.sub = 0.13 * b; G.cab = 0.30 * b + 0.10 * Math.sin(u * 60) * b; G.yd = 0.30 * b; G.zd = 0.02 * b; G.gir = 0.3 * Math.sin(u * 9) * b; } else super.gesto(n, u, G); }
  cola(t, mov, os, kg, w) { const k = this.accion ? 1 : 0; this.hueso(5, 0.05 * Math.sin(w) * mov - 0.16 * kg, 0.22 * Math.sin(t * 1.3) * os + 0.16 * Math.sin(w) * mov + 0.2 * k * Math.sin(t * 12), 0); this.hueso(6, -0.10 * kg, 0.40 * Math.sin(t * 1.3 - 1.2) * os + 0.30 * Math.sin(w - 1.2) * mov + 0.3 * k * Math.sin(t * 12 - 1), 0); }
}
// ---------------------------------------------------------------- la osa de la gruta: pesada, se bambolea al andar y se pone en pie para asustar
const FO = { gal: [2.3, 3.3], zanca: 0.40, cabeceo: 0.13, lomo: 0.20, resp: 0.0060, fr: 2.2, echa: 0.30, tumba: 0.180, baja: 0.80, hombro: 0.50, cadera: 0.55, muerde: 0.60, dura: { muerde: 0.85, zarpa: 0.92, reves: 0.92, ruge: 2.2, yergue: 2.9, grune: 1.4, sacude: 1.1, choca: 1.0, herido: 0.45 } };
export class Osa extends Fiera {
  constructor(tam = 1.9) { super(G.osa.g, G.osa.h, pelaje('fiera', { man: '#6b4526', osc: '#1f130b', cla: '#b98a55', cri: '#3a2412', iri: '#5a3312', ojo: G.osa.o, mira: [0.62, 0.05, 0.78], pup: 0.62, veta: 0.46, pata: 0.40 }), 0.5, 1.2); this.pie = 0; this.monta(tam, FO); }
  // En pie: el cuerpo gira sobre la grupa, las manos cuelgan delante del pecho y la cabeza sigue mirando al frente
  gesto(n, u, G) {
    const alza = (b) => { G.alz = -1.06 * b; G.sub = -0.015 * b; G.ade = 0.02 * b; G.tra = 0.10 * b; G.cab = 0.80 * b; };
    if (n === 'yergue') { const b = suave(0, 0.20, u) * suave(1, 0.88, u), m = Math.sin(u * 17) * b, r = suave(0.24, 0.34, u) * suave(0.72, 0.60, u); alza(b); G.yd = 0.42 * b + 0.05 * m; G.zd = -0.02 * b + 0.05 * m; G.boca = r * (0.9 + 0.1 * Math.sin(u * 130)); G.gir = 0.16 * Math.sin(u * 9) * b; G.lad = 0.03 * Math.sin(u * 11) * b; G.ore = r; }
    else if (n === 'zarpa' || n === 'reves') { const s = n === 'zarpa' ? 1 : -1, a = suave(0, 0.34, u) * suave(0.52, 0.42, u), b = suave(0.40, 0.54, u) * suave(1, 0.66, u); G.alz = -0.34 * a - 0.10 * b; G.sub = 0.05 * a; G.ade = -0.06 * a + 0.22 * b; G.gir = s * (0.62 * a - 0.75 * b); G.lad = s * (0.10 * a - 0.10 * b); G.boca = 0.5 * a + 0.8 * b; G.yd = 0.52 * a + 0.14 * b; G.zd = 0.10 * a + 0.42 * b; G.cab = 0.22 * a - 0.10 * b; G.ore = 1; }
    else if (n === 'choca') { const b = suave(0, 0.12, u) * suave(1, 0.5, u); G.sub = -0.12 * b; G.ade = -0.16 * b; G.cab = 0.7 * b; G.gir = 0.4 * Math.sin(u * 13) * b; G.lad = 0.14 * Math.sin(u * 9) * b; G.boca = 0.5 * b; }
    else super.gesto(n, u, G);
  }
  cola() { this.hueso(5, 0.05, 0, 0); this.hueso(6, 0, 0, 0); }
  orejas(i, a, tic, co) { this.hueso(i, -0.55 * this.ore, a * tic * 0.4, a * (-0.06 * co - 0.3 * this.ore)); }
}
// ---------------------------------------------------------------- león
const LEONES = [{ man: '#a88763', osc: '#33241a', cla: '#dccdb2', cri: '#71523a', cro: '#1a130e', crc: '#bf9d6e' }, { man: '#977757', osc: '#2a1d14', cla: '#d2c2a6', cri: '#47301f', cro: '#0e0a08', crc: '#a68052' }, { man: '#b89a74', osc: '#3f2d1e', cla: '#e6d9c0', cri: '#946a40', cro: '#2f1f13', crc: '#d8b888' }]; // capa, melena (cri) y sus dos extremos: la raíz y el pecho (cro), el cerco de la cara (crc)
const FE = { esfinge: 0.30, gal: [2.7, 3.8], zanca: 0.44, cabeceo: 0.10, lomo: 0.26, resp: 0.0046, fr: 2.6, echa: 0.385, tumba: 0.140, baja: 0.75, hombro: 0.55, cadera: 0.60, muerde: 0.66, dura: { muerde: 0.80, salta: 1.05, zarpa: 0.78, ruge: 2.2, grune: 1.4, sacude: 1.0, frota: 2.6, herido: 0.5 } };
export class Leon extends Fiera {
  constructor(tam = 1.45, capa = 0) { super(G.leon.g, G.leon.h, pelajeLeon({ ...LEONES[capa % LEONES.length], iri: '#a07a34', ojo: G.leon.o, mira: [0.50, 0.02, 0.87], pup: 0.34 }), 0.5, 1.25); this.monta(tam, FE); }
  // La melena va detrás del cuerpo: un muelle blando recibe los tirones de la cabeza y del paso (en las medidas del animal sin escala)
  paso(dt, v = 0, giro = 0) {
    super.paso(dt, v, giro); const m = this.mece || (this.mece = { p: [0, 0, 0], v: [0, 0, 0], a: null }), G = this.g, q = [this.gira * 0.6 + G.gir * 0.7 + G.lad * 0.5, this.o.y - G.alz * 0.4 - (this.cab * 0.4 + G.cab) * 0.12, this.v * 0.05 + G.ade];
    if (dt > 0 && m.a) { const n = Math.min(4, Math.ceil(dt / 0.02)), h = Math.min(dt, 0.08) / n, tira = [-0.10, -0.55, -0.40], ca = this.caido, meta = [-this.lado * 0.045 * ca - giro * 0.006, 0.012 * this.boca - 0.02 * ca, -0.0045 * this.v + 0.010 * this.boca]; for (let i = 0; i < 3; i++) { m.v[i] += Math.max(-1.2, Math.min(1.2, (q[i] - m.a[i]) * tira[i] * 9)); for (let k = 0; k < n; k++) { m.v[i] += ((meta[i] - m.p[i]) * 95 - m.v[i] * 7.5) * h; m.p[i] += m.v[i] * h; } m.p[i] = Math.max(-0.055, Math.min(0.055, m.p[i])); } }
    m.a = q; this.mat.userData.u.uMece.value.set(...m.p);
  }
  cola(t, mov, os, kg, w) { const ir = this.accion ? 1 : 0; this.hueso(5, -0.30 * mov * kg + 0.10 * Math.sin(w) * kg - 0.10, 0.16 * Math.sin(t * 1.4) * os + 0.3 * ir * Math.sin(t * 9), 0); this.hueso(6, -0.55 * mov * kg - 0.30 * os - 0.2, 0.40 * Math.sin(t * 1.4 - 1.1) + 0.3 * ir * Math.sin(t * 9 - 1), 0); }
}
// ---------------------------------------------------------------- ciervo
const FV = { gal: [3.0, 4.2], zanca: 0.55, cabeceo: 0.07, lomo: 0.14, resp: 0.0040, fr: 2.4, echa: 0.45, tumba: 0.150, baja: 1.9, hombro: 0.45, cadera: 0.52, muerde: 0.20, dura: { alerta: 1.6, brama: 2.4, sacude: 0.9, salta: 0.9, herido: 0.5 } };
export class Ciervo extends Fiera {
  constructor(tam = 1.12) { super(G.ciervo.g, G.ciervo.h, pelaje('fiera', { man: '#8a5a34', osc: '#3a2415', cla: '#d9c39c', cri: '#cdb592', iri: '#3a1f0c', ojo: G.ciervo.o, mira: [0.80, 0.05, 0.6], pup: 0.5, veta: 0.25, pata: 0.66 }), 0.95, 1.6); this.rumia = true; this.monta(tam, FV); }
  gesto(n, u, G) { if (n === 'alerta') { const b = suave(0, 0.12, u) * suave(1, 0.85, u); G.cab = -0.28 * b; G.ore = 0; G.gir = 0.5 * b * Math.sin(u * 5); } else if (n === 'brama') { const b = suave(0.05, 0.25, u) * suave(1, 0.8, u); G.cab = -0.55 * b; G.boca = b; G.alz = -0.03 * b; } else super.gesto(n, u, G); }
  // A hombros de quien lo lleva: el cuerpo curvado alrededor de su nuca, las cuatro patas atadas por delante y el cuello colgando
  hombros(dt, b = 0, w = 0) {
    const t = (this.t += dt), h = b * Math.sin(w), v = b * Math.cos(w * 2), R = this.R; this.o.copy(R[0]); this.hueso(0, -0.26, 0, 0); this.hueso(1, 0.52 + 0.02 * v, 0, 0); this.hueso(2, 0.05, 0.50 + 0.05 * h, 0); this.hueso(3, 0.02, 0.42 + 0.07 * h, 0.05); this.hueso(4, 0.05 + 0.04 * v, 0.20 + 0.10 * h, 0.12 + 0.05 * Math.sin(t * 0.9)); this.hueso(5, -0.2, 0.3, 0); this.hueso(6, 0, 0.2 + 0.1 * h, 0);
    this.patas.forEach((P, n) => { const l = n % 2 ? -1 : 1; this.apoya(P, l * 0.045, 0.185 + (P.tras ? 0.02 : 0), P.tras ? -0.13 : -0.045, 0.9, 0, 0.9); }); this.hueso(23, 0.08); for (const i of [24, 25]) this.hueso(i, 0.3, 0, (i === 24 ? -1 : 1) * 0.6);
  }
  cola(t, mov, os) { this.hueso(5, -0.5 * mov, 0.2 * Math.sin(t * 6) * suave(0.7, 0.95, Math.sin(t * 0.7)) * (os + 0.3), 0); this.hueso(6, -0.3 * mov, 0, 0); }
  orejas(i, a, tic, co) { this.hueso(i, 0.1 * tic, a * (0.35 * co + tic * 0.6), a * (tic * 0.5 - 0.35 * co - 0.6 * this.ore)); }
}
// ---------------------------------------------------------------- las vacas del Sol y su toro
const FB = { gal: [2.6, 3.7], zanca: 0.40, cabeceo: 0.075, lomo: 0.10, resp: 0.0050, fr: 1.7, echa: 0.40, tumba: 0.215, baja: 1.15, hombro: 0.42, cadera: 0.48, muerde: 0.20, dura: { muge: 2.2, cornea: 0.70, escarba: 1.3, sacude: 0.9, tropieza: 1.4, herido: 0.5 } };
export const RESES = [{ man: '#cfc3ab', osc: '#6a5f52', cla: '#f3ecdd' }, { man: '#d8cdb8', osc: '#7c7062', cla: '#f7f1e4' }, { man: '#c4b69b', osc: '#5a4e42', cla: '#ece2cd' }, { man: '#d9b98a', osc: '#5b3b1f', cla: '#f6e2b8' }];
export class Vaca extends Fiera {
  constructor(tam = 1.40, capa = 0, op = {}) { super(G.vaca.g, G.vaca.h, pelaje('fiera', { ...RESES[capa % RESES.length], cri: '#e0a53a', iri: op.iri || '#2c1809', ojo: G.vaca.o, mira: [0.86, 0.02, 0.5], pup: 0.55, veta: 0.22, pata: 0.52 }), 0.8, 1.5); this.rumia = !op.bravo; this.monta(tam, FB); }
  gesto(n, u, G) {
    if (n === 'muge') { const b = suave(0.05, 0.25, u) * suave(1, 0.78, u); G.cab = -0.42 * b; G.boca = 0.9 * b; G.alz = -0.02 * b; G.ore = -0.2 * b; }
    else if (n === 'cornea') { const a = suave(0, 0.26, u) * suave(0.42, 0.32, u), b = suave(0.32, 0.50, u) * suave(1, 0.66, u); G.cab = 0.95 * a - 0.55 * b; G.ade = -0.08 * a + 0.24 * b; G.sub = -0.05 * a + 0.03 * b; G.gir = 0.30 * b * Math.sin(u * 14); G.alz = 0.05 * a - 0.10 * b; }
    else if (n === 'escarba') { const b = suave(0, 0.12, u) * suave(1, 0.9, u), c = Math.max(0, Math.sin(u * 19)); G.cab = 0.85 * b; G.sub = -0.03 * b; G.yd = 0.10 * c * b; G.zd = (0.10 * Math.cos(u * 19) - 0.05) * b; G.ore = 0.8 * b; }
    else if (n === 'tropieza') { const b = suave(0, 0.18, u) * suave(1, 0.62, u); G.sub = -0.20 * b; G.alz = 0.22 * b; G.cab = 0.55 * b; G.lad = 0.10 * b * Math.sin(u * 9); G.tra = 0.10 * b; }
    else super.gesto(n, u, G);
  }
  cola(t, mov, os, kg) { const m = suave(0.55, 0.92, Math.sin(t * 0.55 + (this.tam * 40) % 6)); this.hueso(5, -0.75 * mov * kg - 0.06 * os, 0.55 * m * Math.sin(t * 5.2) * (os + 0.2), 0); this.hueso(6, -0.35 * mov * kg, 0.60 * m * Math.sin(t * 5.2 - 0.9), 0); }
  orejas(i, a, tic, co) { this.hueso(i, 0.1 * tic, a * (0.30 * co + tic * 0.7), a * (tic * 0.5 - 0.20 * co - 0.5 * this.ore)); }
}
