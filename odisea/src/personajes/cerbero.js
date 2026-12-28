// Cerbero: tres cabezas que miran, muerden y se duermen cada una por su cuenta, y una serpiente viva por cola. Malla de tools/cerbero.mjs.
import * as THREE from '../../vendor/three.min.js';
import { despliega, materialBestia, suave, acota, TAU } from './bestia.js';
import { Cuadrupedo } from './rebano.js';
let G = null;
// Las cabezas de los lados son la del centro, girada: se copian al cargar, con sus huesos (32-37 la de su izquierda, 38-43 la de su derecha)
function triplica(geos, T) {
  const at = geos[0].attributes, n = at.position.count, m = T.r.reduce((a, [p, q]) => a + q - p, 0), N = n + 2 * m, cg = Math.cos(T.giro), sg = Math.sin(T.giro), sal = {}, de = [new Int32Array(n).fill(-1), new Int32Array(n).fill(-1)];
  for (const k in at) { const a = at[k], C = a.array.constructor, r = new C(N * a.itemSize); r.set(a.array); sal[k] = { r, s: a.itemSize, n: a.normalized }; } const rep = new Float32Array(N * 4); for (let i = 0; i < n * 3; i++) rep[(i / 3 | 0) * 4 + i % 3] = at.position.array[i]; /* xyz: el sitio en la cabeza del centro · w: qué cabeza es */
  let w = n; const P = sal.position.r, O = sal.normal.r, I = sal.skinIndex.r; [1, -1].forEach((s, e) => { for (const [p, q] of T.r) for (let i = p; i < q; i++, w++) {
    de[e][i] = w; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = s * x, b = z - T.z; P[w * 3] = s * (a * cg + b * sg + T.sale); P[w * 3 + 1] = y - T.baja; P[w * 3 + 2] = T.z - a * sg + b * cg; rep.set([x, y, z, e + 1], w * 4);
    const u = s * O[i * 4], v = O[i * 4 + 2]; O[w * 4] = s * (u * cg + v * sg); O[w * 4 + 1] = O[i * 4 + 1]; O[w * 4 + 2] = -u * sg + v * cg; for (let c = 0; c < 4; c++) { sal.aColor.r[w * 4 + c] = sal.aColor.r[i * 4 + c]; sal.skinWeight.r[w * 4 + c] = sal.skinWeight.r[i * 4 + c]; const j = T.h.indexOf(I[i * 4 + c]); I[w * 4 + c] = j < 0 ? I[i * 4 + c] : T.base + e * 6 + j; } } });
  const nat = { aRest: new THREE.BufferAttribute(rep, 4) }; for (const k in sal) nat[k] = new THREE.BufferAttribute(sal[k].r, sal[k].s, sal[k].n);
  return geos.map((g) => { const ix = g.index.array, l = Array.from(ix); for (const d of de) for (let i = 0; i < ix.length; i += 3) { const a = d[ix[i]], b = d[ix[i + 1]], c = d[ix[i + 2]]; if (a >= 0 && b >= 0 && c >= 0) l.push(a, b, c); } const h = new THREE.BufferGeometry(); for (const k in nat) h.setAttribute(k, nat[k]); h.setIndex(new THREE.BufferAttribute(N > 65535 ? new Uint32Array(l) : new Uint16Array(l), 1)); h.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.55, 0), 1.75); return h; });
}
export async function cargaCerbero() { if (G) return; const d = await import('../datos/cerbero.js'); G = { h: d.HUESOS, o: d.OJO, T: d.TRIO, g: triplica(await despliega(d.MALLA, d.BIN, 0.55, 1.75), d.TRIO) }; }

const PINTA = `float ar=vCab<.5?uArde.x:vCab<1.5?uArde.y:uArde.z; vec4 g=r4(q*5.),h=r4(q*30.),p=r4(vec3(q.x*300.,q.y*190.,q.z*90.));
 if(mt<.5){ float pa=smoothstep(.40,.29,q.y); vec3 fc=mix(vec3(250.,180.,46.),vec3(250.,46.,180.),pa); vec4 c=r4((q+h.xyz*.0022)*fc); float me=smoothstep(.22,.78,c.w); float k=clamp(vCol.g+(g.w-.5)*.42+(c.w-.5)*.20+(p.w-.5)*.13,0.,1.); bas=k<.5?mix(uOsc,uMan,k*2.):mix(uMan,uCla,k*2.-1.); bas*=min(ma,1.35)*(.66+.40*g.w)*(.74+.42*p.w)*(.74+.40*me); float ci=smoothstep(.70,.73,r4(q*vec3(3.,5.,9.)+7.).w)*smoothstep(.40,.60,vCol.g); bas=mix(bas,vec3(.20,.13,.11),ci*.55); gr=p.xyz*vec3(300.,190.,90.)*.00013+h.xyz*30.*.0010+c.xyz*fc*.00028; rug=.88-.14*me; }
 else if(mt<1.5){ if(vCol.g>.80){ bas=mix(vec3(.30,.17,.065),vec3(.46,.30,.12),h.w)*(.55+.6*g.w)*min(ma,1.3); bas=mix(bas,vec3(.055,.105,.080),smoothstep(.56,.74,g.w*.6+h.w*.4)*.75); met=.85; rug=.36+.25*h.w; gr=h.xyz*30.*.0009; }
  else if(vCol.g>.55){ bas=uIri*3.; rug=.1; }
  else { float a=q.z*150.,b=(q.y*1.7+q.x*2.3)*62.; vec2 e=vec2(fract(a*.5+.5*step(.5,fract(b*.5))),fract(b))-.5; float d=1.-smoothstep(.10,.52,length(e*vec2(1.,1.15))); bas=mix(vec3(.018,.026,.022),vec3(.23,.24,.13),vCol.g*2.)*(.45+.95*d)*(.7+.5*g.w)*min(ma,1.3); gr=vec3(0.,e.y*62.,e.x*75.)*.0011; rug=mix(.58,.30,d); } }
 else if(mt<2.5){ bas=mix(vec3(.022,.018,.018),vec3(.40,.085,.060),smoothstep(.15,.6,vCol.g))*min(ma,1.3)*(.7+.5*h.w); bas+=vec3(.42,.075,.012)*ar*smoothstep(.55,.85,vCol.g)*(1.-vCol.a)*.9; gr=h.xyz*30.*.0008; rug=mix(.30,.16,vCol.g); }
 else if(mt<3.5){ bas=mix(vec3(.66,.57,.41),vec3(.30,.20,.11),clamp((1.02-ma)*3.,0.,1.))*(.75+.4*p.w); rug=.24; }
 else { float r=length(q-uOjo.xyz-uMira*uOjo.w*.95); bas=mix(uIri,vec3(.008,.004,.003),smoothstep(uOjo.w*uPup*1.15,uOjo.w*uPup*.85,r)); bas=mix(bas,vec3(.012,.006,.004),smoothstep(uOjo.w*.90,uOjo.w*1.02,r)); gr=vec3(0.); rug=.05; bas+=uIri*ar*smoothstep(uOjo.w*.95,uOjo.w*.4,r)*5.; }`;
const C = (c) => ({ value: new THREE.Color(c) });
function material(ojo) {
  const m = materialBestia('cerbero', { uMan: C('#3d322c'), uOsc: C('#0c0a0a'), uCla: C('#8d7a68'), uIri: C('#ff5414'), uOjo: { value: new THREE.Vector4(...ojo) }, uMira: { value: new THREE.Vector3(0.52, 0.02, 0.85).normalize() }, uPup: { value: 0.30 }, uArde: { value: new THREE.Vector3(1, 1, 1) } }, 'varying float vCab; uniform vec3 uMan,uOsc,uCla,uIri,uMira,uArde; uniform vec4 uOjo; uniform float uPup;', PINTA), f = m.onBeforeCompile;
  m.onBeforeCompile = (s) => { f(s); s.vertexShader = s.vertexShader.replace('attribute vec4 aColor;', 'attribute vec4 aColor; attribute vec4 aRest; varying float vCab;').replace('vRest=position;', 'vRest=aRest.xyz; vCab=aRest.w;'); }; return m; // los dibujos y los ojos, siempre sobre la cabeza sin girar
}
const F = { gal: [2.4, 3.5], zanca: 0.44, cabeceo: 0.10, lomo: 0.22, resp: 0.0060, fr: 2.6, echa: 0.30, tumba: 0.170, baja: 0.80, hombro: 0.52, cadera: 0.56, muerde: 0.62, dura: { muerde: 0.80, tarasca: 1.75, salta: 1.05, ruge: 2.3, grune: 1.3, sacude: 1.0, tira: 1.6, herido: 0.45 } };
const _q = new THREE.Quaternion(), _y = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _m = new THREE.Matrix4(), _u = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0);
export class Cerbero extends Cuadrupedo {
  constructor(tam = 2.1) { super(G.g, G.h, material(G.o), 0.55, 1.75); this.L = [0, 1, 2].map(() => ({ gira: 0, giraQ: 0, alza: 0, alzaQ: 0, boca: 0, bocaQ: 0, sueño: 0, sueñoQ: 0, golpe: 0, fa: Math.random() * 6 })); this.silba = 0; this.monta(tam, F); }
  // muerde(i): la dentellada de una cabeza. i: 0 la del centro, 1 la de su izquierda, 2 la de su derecha
  muerde(i) { this.L[i].golpe = 1e-4; }
  huesoL(i, s, x, y, z) { const p = this.PA[i]; _q.setFromEuler(_e.set(x, y, z)); _y.setFromAxisAngle(Y, s * G.T.giro); _q.premultiply(_y).multiply(_y.invert()); _p.copy(this.R[i]).sub(this.R[p]); this.M[i].multiplyMatrices(this.M[p], _m.compose(_p, _q, _u)); }
  gesto(n, u, g) {
    if (n === 'muerde') { const a = suave(0, 0.30, u) * suave(0.46, 0.36, u), b = suave(0.36, 0.48, u) * suave(1, 0.62, u); g.ade = -0.08 * a + 0.16 * b; g.sub = -0.05 * a; }
    else if (n === 'tarasca') { const b = Math.sin(Math.PI * u); g.ade = 0.10 * b + 0.05 * Math.sin(u * 3 * TAU) * b; g.sub = -0.05 * b; g.gir = 0.22 * Math.sin(u * 1.5 * TAU) * b; }
    else if (n === 'salta') { const a = suave(0, 0.26, u) * suave(0.38, 0.28, u), b = Math.sin(Math.PI * suave(0.28, 0.90, u)); g.sub = -0.15 * a + 0.30 * b; g.alz = 0.14 * a - 0.36 * Math.sin(TAU * suave(0.28, 0.92, u)) * 0.8; g.zd = 0.20 * b; g.yd = 0.30 * b; g.tra = -0.16 * b; g.cab = -0.25 * b; }
    else if (n === 'ruge') { const b = suave(0.05, 0.25, u) * suave(1, 0.74, u); g.cab = -0.34 * b; g.alz = -0.08 * b; g.sub = -0.02 * b; g.ade = 0.04 * b; g.lad = 0.010 * Math.sin(u * 150) * b; }
    else if (n === 'tira') { const b = suave(0, 0.15, u) * suave(1, 0.8, u); g.ade = 0.10 * b + 0.03 * Math.sin(u * 34) * b; g.alz = -0.12 * b; g.gir = 0.35 * Math.sin(u * 17) * b; g.lad = 0.07 * Math.sin(u * 21) * b; } // tirando de la cadena
    else if (n === 'sacude') { const b = Math.sin(u * Math.PI); g.gir = 0.35 * Math.sin(u * 44) * b; g.lad = 0.10 * Math.sin(u * 44) * b; }
    else if (n === 'grune') { g.cab = 0.22; g.sub = -0.045; }
    else { const b = Math.sin(u * Math.PI); g.cab = 0.4 * b; g.gir = 0.5 * b; g.sub = -0.05 * b; }
  }
  paso(dt, v, giro) {
    if (!this.L) return; this.dt = dt; const k = (a, b, q) => b + (a - b) * Math.exp(-q * dt), ru = this.accion === 'ruge' ? suave(0.05, 0.25, this.ta / F.dura.ruge) * suave(1, 0.74, this.ta / F.dura.ruge) : 0;
    this.L.forEach((c, i) => { if (c.golpe > 0) { c.golpe += dt / 0.62; if (c.golpe >= 1) c.golpe = 0; } const u = c.golpe; c.abre = u ? suave(0.06, 0.34, u) * suave(0.52, 0.45, u) : 0; c.lanza = u ? suave(0.32, 0.46, u) * suave(1, 0.60, u) - 0.5 * suave(0, 0.26, u) * suave(0.40, 0.30, u) : 0; c.sueño = k(c.sueño, c.sueñoQ, 4); c.gira = k(c.gira, c.giraQ, 7); c.alza = k(c.alza, c.alzaQ, 7); const ja = 0.09 + 0.05 * Math.sin(this.t * 5.3 + i * 2); c.boca = k(c.boca, Math.max(c.bocaQ, ja, c.abre, ru * (0.9 + 0.1 * Math.sin(this.t * 60 + i)), this.muerto ? 0.4 : 0) * (1 - 0.8 * c.sueño), 22); });
    this.giraQ = 0; this.bocaQ = 0; super.paso(dt, v, giro); this.boca = this.L[0].boca; const vivo = 1 - this.caido, ar = this.mat.userData.u.uArde.value; this.L.forEach((c, i) => ar.setComponent(i, vivo * (1 - c.sueño))); /* la brasa de los ojos se apaga con el sueño */
    // La del centro se corrige sobre lo que ya hizo el cuerpo; las otras dos llevan su cuello entero
    this.L.forEach((c, i) => {
      const s = i === 1 ? 1 : -1, su = c.sueño, os = vivo * (1 - su), m = 0.045 * Math.sin(this.t * 1.5 + c.fa) * os, w = 0.05 * Math.sin(this.t * 0.9 + c.fa * 2) * os, x = (this.cab * F.baja + (this.g?.cab || 0)) * vivo + c.alza * vivo + 0.95 * su + 0.35 * this.caido - 0.55 * c.lanza + m, y = c.gira * vivo + w, z = (i ? s : 0.4) * 0.28 * su + 0.06 * Math.sin(this.t * 0.7 + c.fa) * os; const H = 26 + i * 6, h = i ? (a, ...r) => this.huesoL(H + a, s, ...r) : (a, ...r) => this.hueso([2, 3, 4, 23, 24, 25][a], ...r);
      h(0, x * 0.46 + 0.30 * c.lanza, y * 0.38, z * 0.4); h(1, x * 0.36 + 0.10 * c.lanza, y * 0.34, z * 0.4); h(2, x * 0.18 + 0.30 * su, y * 0.28, z * 0.5); h(3, c.boca * F.muerde, 0, 0); const ore = Math.max(this.oreQ, c.abre, this.accion ? 0.8 : 0) * vivo; c.ore = k(c.ore || 0, ore, 9); for (const a of [4, 5]) { const q = a === 4 ? 1 : -1; h(a, -0.55 * c.ore + 0.25 * su, q * 0.08 * Math.sin(this.t * 2.1 + c.fa + q) * os, q * (-0.30 * c.ore - 0.35 * su)); }
    });
  }
  // La serpiente: se alza sobre la grupa, ondea y, si silba, se echa hacia delante
  cola(t, mov, os, kg) { const c = this.caido, z = this.silba * (1 - c), a = [-0.50 - 0.10 * mov, -0.36, -0.30, -0.12, 0.30, 0.52, 0.50, 0.32]; [5, 6, 26, 27, 28, 29, 30, 31].forEach((i, j) => this.hueso(i, ((a[j] - z * (j < 4 ? 0.24 : -0.10)) * (1 - 0.25 * kg) + 0.07 * Math.sin(t * 1.7 - j * 0.8)) * (1 - c) * -1 + c * 0.05, (0.20 * Math.sin(t * 1.25 - j * 0.75) + 0.10 * Math.sin(t * 3.1 - j) * mov) * (1 - 0.8 * c) + 0.22 * c, 0)); }
  orejas() {}
  morro(i, sal) { const H = 28 + i * 6, s = i === 1 ? 1 : -1, T = G.T, z = 0.80, x = 0; if (!i) return this.sobre(4, 0, 0.74, 0.84, sal); const b = z - T.z; return this.sobre(H, s * (b * Math.sin(T.giro) + T.sale) + x, 0.74 - T.baja, T.z + b * Math.cos(T.giro), sal); }
  cae(lado) { super.cae(lado); this.L.forEach((c) => { c.golpe = 0; c.sueñoQ = 0; }); }
}
void acota;
