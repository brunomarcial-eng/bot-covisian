// El país de los muertos (canto octavo): la orilla sin sol de los cimerios, el bosque de Perséfone, el lugar del foso bajo la peña
// donde se juntan el río de fuego y el río helado, el prado de asfódelos y la cuesta de Sísifo.
import * as THREE from '../../vendor/three.min.js';
import { azar, mezcla, suave, limita, TAU } from '../nucleo/mates.js';
import { Colisiones } from './colisiones.js';
import { Constructor } from './constructor.js';
import { Horno } from './horno.js';
import { piezas } from './piezas.js';
import { roca } from './ciudadela.js';
import { mar } from './playa.js';
import { trocea } from './mundo.js';
import { hierba } from './arboles.js';
import { Selva } from './selva.js';
import { aguaDulce } from './loto.js';
import { humo } from './circe.js';
import { multitud } from './multitud.js';
import { nave, jarcia, remos, cascoCol, seco } from './nave.js';
import { ESCALA, pintaTexturas } from '../graficos/texturas.js';
import { uMundo, conNiebla, materialMundo, materialTerreno } from '../graficos/materiales.js';
import { uGlobal } from '../personajes/modelo.js';
import { vn } from './antro.js';
import { NIVEL, RIO, FOSO, PENA, VADO, COSTA_GLSL, altura, fuera, aSenda, enRio, ejeR, anchoR, enCuesta, limite, baseNav, fuera0, PATIO, PORTON, HITOS, ARGOLLA } from './erebo.js';

const HOLLIN = [0.36, 0.37, 0.40];

// El mismo terreno de las islas, sin verdor: tierra de ceniza y farallones de piedra negra
function ceniciento(m) {
  const antes = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { antes(s, r); const f = s.fragmentShader; s.fragmentShader = f.replace('r1.rgb*=mix(vec3(1.),vec3(.86,.96,.72),mac);', 'vec3 rg=mix(texture2D(mRoc,vMun.xy*.061+.3),texture2D(mRoc,vMun.zy*.061+.3),lx).rgb; r1.rgb=mix(r1.rgb,rg,.45)*vec3(.62,.65,.70)*(.72+.5*mac);').replace('*vec3(1.,.93,.85+.15*(1.-vTinte.b))', '*mix(vec3(.80,.84,.90),vec3(.66,.72,.70),wh)'); if (s.fragmentShader === f) console.warn('terreno sin ceniza'); }; m.customProgramCacheKey = () => 'terrenoCeniza'; m.userData.uCeniza.value.set(0.62, 0.66, 0.70, 0.72); /* lo mismo, para la imagen nueva */ return m;
}
// Un farallón: aguja de piedra con aristas, repisas y estrías, de una sola pieza
export function farallon(C, x, z, r, h, op = {}) {
  const y = (op.y ?? altura(x, z)) - 0.6, sem = op.sem ?? x * 1.7 + z * 0.9, ix = (op.ix ?? 0.10 * Math.sin(sem * 3)) * h, iz = (op.iz ?? 0.08 * Math.cos(sem * 2)) * h, ap = op.aplasta || [1, 1], nu = op.nu || 24, nv = op.nv || 16, T = op.tinte || HOLLIN, E = ESCALA.roca * 1.25;
  const radio = (a, v) => { const ca = Math.cos(a), sa = Math.sin(a), lad = 0.78 + 0.62 * vn(ca * 1.5 + sem, sa * 1.5 + v * 2.6 + 9), est = 0.90 + 0.22 * Math.abs(Math.sin(a * 2.5 + sem + 2.2 * vn(v * 2.2, sem))), fin = 0.90 + 0.20 * vn(ca * 5 + sem, sa * 5 + v * 9), rep = 1 + 0.10 * (vn(v * 9 + sem, ca * 1.2) - 0.5); return r * (Math.pow(1 - v, 0.62) * 0.94 + 0.05 * (1 - v)) * lad * est * fin * rep + 0.02; };
  C.manto('roca', nu, nv, (u, v) => { const a = u * TAU, q = radio(a, v); return [x + Math.cos(a) * q * ap[0] + ix * v * v, y + h * v * (1 - 0.06 * vn(Math.cos(a) * 2 + sem, 3)), z + Math.sin(a) * q * ap[1] + iz * v * v]; }, { cara: -1, uv: (u, v) => [u * TAU * r * 0.8 / E, v * h / E], tinte: (u, v) => { const k = (0.80 + 0.45 * vn(v * 11 + sem, u * 3)) * mezcla(0.72, 1.08, v); return T.map((c) => c * k); } });
  if (op.col !== false) C.col.caja(x, z, r * 0.72 * ap[0], r * 0.72 * ap[1], y - 1, y + h * 0.9, 0);
}
// El Piriflegetón: costra negra que se resquebraja sobre el fuego que corre
function rioDeFuego(y, x0, x1, z0, z1, paso, dentro) {
  const nx = Math.ceil((x1 - x0) / paso), nz = Math.ceil((z1 - z0) / paso), P = [], D = [], I = [], id = new Map(), v = (i, j) => { const k = j * 4096 + i; let q = id.get(k); if (q === undefined) { const x = x0 + i * paso, z = z0 + j * paso; q = D.length; id.set(k, q); P.push(x, y, z); D.push(y - altura(x, z)); } return q; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (!dentro(x0 + (i + 0.5) * paso, z0 + (j + 0.5) * paso)) continue; const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), d = v(i + 1, j + 1); I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aProf', new THREE.Float32BufferAttribute(D, 1)); g.setIndex(I); g.computeBoundingSphere();
  const u = conNiebla({ ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTiempo: uGlobal.uTiempo, uSube: { value: 0 } });
  const m = new THREE.ShaderMaterial({ uniforms: u, fog: true, transparent: true, depthWrite: false, vertexShader: `#include <common>
    #include <fog_pars_vertex>
    attribute float aProf; varying float vD; varying vec3 vP; uniform float uTiempo,uSube; void main(){ vec3 p=position; p.y+=uSube+.05*sin(p.x*1.3+uTiempo*1.1)+.04*sin(p.z*2.1-uTiempo*1.7); vP=p; vD=aProf+uSube; vec4 mvPosition=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `#include <common>
    #include <fog_pars_fragment>
    varying vec3 vP; varying float vD; uniform float uTiempo;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){ return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*8.7+1.)*.08; }
    void main(){ vec2 p=vP.xz*vec2(.55,.8); p.x+=uTiempo*.42; vec2 w=vec2(fb(p*.9+uTiempo*.05),fb(p*.9+9.-uTiempo*.04)); float a=fb(p+w*1.9), grieta=1.-smoothstep(.0,.16,abs(a-.50)), hon=fb(p*.42+w-vec2(uTiempo*.11,0.)); float cal=clamp(grieta*.85+smoothstep(.42,.72,hon)*.95,0.,1.4); cal*=.82+.18*sin(uTiempo*2.3+a*20.);
      vec3 costra=vec3(.020,.012,.010)*(1.+2.*n(p*9.)); vec3 fue=mix(vec3(.55,.035,.004),vec3(2.9,.72,.09),smoothstep(.15,.85,cal)); fue=mix(fue,vec3(3.8,1.9,.55),smoothstep(.95,1.35,cal)); vec3 c=mix(costra,fue,smoothstep(.05,.45,cal)); c+=vec3(1.5,.32,.03)*exp(-max(vD,0.)*9.)*(.6+.4*sin(uTiempo*3.+vP.x*2.));
      gl_FragColor=vec4(c,smoothstep(-.01,.07,vD)*smoothstep(-2.2,2.4,vP.x+1.6*(n(vP.xz*.9+uTiempo*.4)-.5)));
      #include <fog_fragment>
    }` }); const q = new THREE.Mesh(g, m); q.name = 'fuego'; q.renderOrder = 1; return q;
}
// Asfódelos: la vara alta con su espiga de flores blancas. Cada mata son dos láminas cruzadas; el prado se dibuja por parcelas
let FLOR = null;
function pintaAsfodelo() {
  if (FLOR) return FLOR; const W = 128, H = 256, c = document.createElement('canvas'), x = c.getContext('2d'), R = azar(88); c.width = W; c.height = H; x.lineCap = 'round';
  const hoja = (a, l, k) => { x.strokeStyle = `rgb(${70 * k},${92 * k},${74 * k})`; for (let i = 0; i < 14; i++) { const t = i / 14, u = (i + 1) / 14, f = (q) => [64 + Math.sin(a) * l * q * (1 + 0.5 * q), 254 - l * q * (1.15 - 0.55 * q * Math.abs(a))]; x.lineWidth = 4.4 * (1 - t) + 1; x.beginPath(); x.moveTo(...f(t)); x.lineTo(...f(u)); x.stroke(); } };
  for (const [a, l, k] of [[-0.9, 74, 0.8], [0.8, 80, 0.9], [-0.4, 96, 1.05], [0.35, 90, 1.1], [0.05, 70, 0.9]]) hoja(a, l, k);
  x.strokeStyle = '#7d8a72'; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 254); x.quadraticCurveTo(60, 130, 65, 14); x.stroke();
  for (let i = 0; i < 22; i++) { const t = i / 22, y = 16 + t * 104, r = mezcla(2.0, 6.6, Math.min(1, t * 1.3)), s = i % 2 ? 1 : -1, X = 64 + s * R.entre(0.45, 1) * mezcla(1.5, 11, Math.min(1, t * 1.4)), a0 = R() * TAU; for (let k = 0; k < 6; k++) { const a = a0 + k * TAU / 6, e = R.entre(0.86, 1.02); x.fillStyle = `rgb(${236 * e},${232 * e},${226 * e})`; x.beginPath(); x.ellipse(X + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.5, r * 0.62, r * 0.26, a, 0, TAU); x.fill(); } x.fillStyle = 'rgba(150,92,74,.85)'; x.beginPath(); x.arc(X, y, r * 0.17, 0, TAU); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return FLOR = t;
}
function asfodelos(n, denso, caja, lado = 14) {
  const G = new THREE.Group(), R = azar(1108), P = [], N = [], U = [], I = []; G.name = 'asfodelos'; for (const a of [0.3, 0.3 + Math.PI / 2]) for (let k = 0; k <= 3; k++) { const y = k / 3, K = Math.cos(a) * 0.27, S = Math.sin(a) * 0.27, o = P.length / 3; P.push(-K, y, -S, K, y, S); N.push(0, 1, 0, 0, 1, 0); U.push(0, y, 1, y); if (k < 3) I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  const mat = new THREE.MeshStandardMaterial({ map: pintaAsfodelo(), alphaTest: 0.35, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.8 });
  mat.onBeforeCompile = (s) => { conNiebla(s.uniforms); s.uniforms.uTiempo = uGlobal.uTiempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTiempo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n { vec4 b=instanceMatrix*vec4(0.,0.,0.,1.); float v=position.y*position.y; transformed.x+=v*(.10*sin(uTiempo*.9+b.x*.4+b.z*.3)+.03*sin(uTiempo*2.3+b.x*3.)); transformed.z+=v*.07*sin(uTiempo*.7+b.z*.5); }'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal=normalize(vNormal); nonPerturbedNormal=normal;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*diffuseColor.rgb*.11;'); };
  const celdas = new Map(); for (let i = 0, q = 0; i < n && q < n * 12; q++) { const x = R.entre(caja[0], caja[1]), z = R.entre(caja[2], caja[3]); if (R() > denso(x, z)) continue; i++; const k = Math.floor(x / lado) + ',' + Math.floor(z / lado); let l = celdas.get(k); if (!l) celdas.set(k, l = []); l.push([x, z]); }
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  for (const l of celdas.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.InstancedMesh(g, mat, l.length); l.forEach(([x, z], i) => { const s = R.entre(0.55, 1.0); M.compose(new THREE.Vector3(x, altura(x, z) - 0.03, z), q.setFromEuler(e.set(R.entre(-0.1, 0.1), R() * TAU, R.entre(-0.1, 0.1))), new THREE.Vector3(s, s, s)); m.setMatrixAt(i, M); const k = R.entre(0.55, 0.92); m.setColorAt(i, c.setRGB(k, k, k * 1.04)); }); m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'asfodelos'; G.add(m); }
  return G;
}

export async function creaHades(M0, renderer, cal, avisa) {
  const pausa = () => new Promise((r) => setTimeout(r)), { tex, cielo, fuego, escena, ceniza } = M0; avisa(0.05, 'Cruzando el Océano'); await pausa();
  const campo = pintaTexturas(renderer, cal.tex, true), isla = pintaTexturas(renderer, cal.tex, 'isla'), mats = { ...M0.mats, roca: materialMundo(campo.roca), cana: materialMundo(campo.cana), hierba: materialMundo(campo.hierba), corteza: materialMundo(isla.corteza), musgo: materialMundo(isla.musgo), terreno: ceniciento(materialTerreno(tex.tierra, isla.verde, tex.arena, campo.roca)) }; if (!cielo.entornos.erebo) cielo.prepara(['cimeria', 'erebo', 'asfodelo', 'gorgona', 'rosada']);
  const col = new Colisiones(4), horno = new Horno(col), raiz = new THREE.Group(), C = new Constructor(col), R = azar(811), T = { antorchas: [], escalas: [], ventanas: [], telas: [], paja: [], refugios: [], zonas: {} }; col.altura = altura; col.limite = limite; horno.bajo = (x, y, z) => y < altura(x, z) + 4; raiz.name = 'hades';
  const Z = piezas(C, horno, T, R), mudo = { caja() {} }, SV = new Selva(C, cal, altura); T.util = Z; C.sub = 1.05;
  const M_HITOS = []; const mallas = [], cuelga = (geos, padre) => { for (const [k, g] of Object.entries(geos)) { const m = new THREE.Mesh(g, mats[k]); m.castShadow = m.receiveShadow = true; m.name = k; padre.add(m); mallas.push(m); } return padre; }, pieza = (x, y, z, f, giro = 0, padre = raiz) => { const g = new THREE.Group(), q = new Constructor(mudo); q.sub = 1; f(q); cuelga(q.termina(), g); g.position.set(x, y, z); g.rotation.y = giro; padre.add(g); return g; };
  const piedra = (x, z, s, op = {}) => roca(C, 'roca', x, altura(x, z), z, s, { hunde: 0.42, grano: s < 1 ? 0.42 : 0.8, tinte: HOLLIN, ...op });

  // ------------------------------------------------------------ terreno
  { const fz = [], fx = []; for (let z = -190; z < 150;) { fz.push(z); z += z < -140 ? 9 : z < -112 ? 3.5 : z < -104 ? 2 : z < -40 && z > -54 ? 0.8 : z < 60 ? 1.35 : 8; } for (let x = -120; x < 122;) { fx.push(x); const d = x < -46 ? -46 - x : x > 48 ? x - 48 : 0; x += d > 30 ? 7 : d > 8 ? 3.4 : d > 0 ? 2.2 : 1.35; }
    const pesos = (x, z, pe) => { const s = aSenda(x, z), pl = suave(22, 32, z + 3.5 * Math.sin(x * 0.17) + 2 * Math.sin(x * 0.41 + 1)) * suave(0.9, 0.4, pe), rib = suave(2.6, 0.2, enRio(x, z)) * (x < 32 && x > -60 ? 1 : 0), hoyo = suave(7.5, 4.5, Math.hypot(x - FOSO.x, z - FOSO.z)), P = suave(4, -4, fuera(x, z)) * suave(-60, -68, z), hum = Math.max(suave(50, 54, z), rib * suave(2, -1, x), 0.35 * vn(x * 0.3, z * 0.3));
      return [limita((0.10 + 0.55 * P) * (0.5 + 0.9 * vn(x * 0.15 + 3, z * 0.15)) * suave(0.6, 2.6, s) * suave(1, 0.5, pe) * (1 - rib), 0, 1), limita(Math.max(pl, rib * 0.7, hoyo * 0.5), 0, 1), limita(hum, 0, 1)]; };
    const g = C.cubo('terreno'), id = new Map(), v = (i, j) => { const k = i * 4096 + j; let q = id.get(k); if (q !== undefined) return q; q = g.p.length / 3; id.set(k, q); const x = fx[i], z = fz[j], y = altura(x, z), e = 0.35, nx = altura(x - e, z) - altura(x + e, z), nz = altura(x, z - e) - altura(x, z + e), l = Math.hypot(nx, 2 * e, nz); g.p.push(x, y, z); g.n.push(nx / l, 2 * e / l, nz / l); const E = ESCALA.hojarasca; g.u.push(x / E, -z / E); g.t.push(...pesos(x, z, Math.hypot(nx, nz) / (2 * e)).map((w) => w * 2)); return q; };
    for (let j = 0; j < fz.length - 1; j++) for (let i = 0; i < fx.length - 1; i++) { const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), d = v(i + 1, j + 1); g.i.push(a, c, b, b, c, d); } }
  await pausa();

  // ------------------------------------------------------------ la peña, hendida de arriba abajo: por la grieta se despeñan juntos los dos ríos
  { const y = RIO - 2.2, F = (dx, dz, r, h, op) => farallon(C, PENA.x + dx, PENA.z + dz, r, h, { y, nu: 40, nv: 30, ...op });
    F(-5.6, -1.6, 5.2, 21, { ix: 0.10, iz: -0.03, sem: 4.1, aplasta: [0.92, 1] }); F(5.9, -1.8, 5.5, 25, { ix: -0.07, iz: -0.04, sem: 9.7, aplasta: [0.92, 1] }); F(0.2, -7.2, 5.4, 17, { sem: 2.2, aplasta: [1.3, 0.8] }); F(-10.3, 1.7, 2.5, 10.5, { sem: 6.4 }); F(12.4, -3.2, 4.4, 14, { sem: 7.9 }); F(-22.4, -6.6, 3.6, 7.5, { sem: 1.3 }); /* a los lados del paso, nunca encima */ F(17.8, -5.0, 3.8, 9.5, { sem: 3.6 });
    F(0, -3.2, 2.7, 9.5, { sem: 5.5, aplasta: [1.4, 0.5], tinte: [0.035, 0.035, 0.04], col: false }); col.caja(PENA.x + 1.6, PENA.z - 3.2, 10.6, 1.6, -4, 14, 0); }
  // las riberas y las pasaderas del Cocito
  for (let i = 0; i < 128; i++) { const x = mezcla(-44, 29, (i + R()) / 128), s = R() < 0.5 ? 1 : -1, z = ejeR(x) + s * (anchoR(x) + R.entre(0.0, 1.1)); if (Math.abs(x - VADO.x) < 1.6 || Math.abs(x - PENA.x) < 6 && s < 0) continue; roca(C, 'roca', x, altura(x, z) - 0.05, z, R.entre(0.22, 0.95), { grano: 0.42, hunde: 0.35, tinte: x > 1 ? [0.30, 0.27, 0.26] : [0.62, 0.70, 0.76] }); }
  for (const [dx, dz, s] of [[0.2, 2.5, 0.62], [-0.3, 1.1, 0.66], [0.35, -0.3, 0.60], [-0.1, -1.6, 0.66], [0.2, -2.9, 0.62]]) { const x = VADO.x + dx, z = ejeR(VADO.x) + dz; roca(C, 'roca', x, RIO + 0.02, z, s, { ey: 0.6, hunde: 0.05, grano: 0.4, tinte: [0.66, 0.72, 0.76] }); col.caja(x, z, s * 0.8, s * 0.75, -2, RIO + s * 0.40, 0); }
  // la boca del río de fuego, bajo la cuesta
  for (const [dx, dz, s, e] of [[3.4, -3.4, 2.8, 1.2], [3.8, 3.2, 2.9, 1.3], [6.4, 0, 3.8, 1.1], [1.2, -4.8, 1.8, 1.0], [1.4, 4.6, 1.9, 1.0]]) piedra(25 + dx, -47 + dz, s, { ey: e, tinte: [0.30, 0.28, 0.28] });
  await pausa();

  // Lo que caería dentro de la explanada de la puerta se corre a su borde
  const aparte = (x, z, m) => { const dx = x - PATIO.x, dz = z - PATIO.z, D = Math.hypot(dx, dz) || 1, L = PATIO.r + m; if (D < L) return [PATIO.x + dx / D * L, PATIO.z + dz / D * L]; const a = (x - PORTON.x) * PORTON.dx + (z - PORTON.z) * PORTON.dz, b = -(x - PORTON.x) * PORTON.dz + (z - PORTON.z) * PORTON.dx; return Math.abs(a) < 2.6 && Math.abs(b) < 11 ? [x - PORTON.dx * 4.5, z - PORTON.dz * 4.5] : [x, z]; };
  // ------------------------------------------------------------ peñas sueltas, farallones y el sitio del foso
  for (let i = 0; i < 230; i++) { const x = R.entre(-46, 50), z = R.entre(-108, 34), f = fuera0(x, z); if (f < 0.5 || f > 16 || enRio(x, z) < 1.5 && x < 32) continue; const c = enCuesta(x, z)[0] < 9; piedra(...aparte(x, z, 1.6), R.entre(0.5, z < -34 || c ? 1.9 : 1.5), { ey: R.entre(0.7, 1.1), col: f < 1.5 }); }
  for (let i = 0, n = 0; i < 700 && n < 46; i++) { const x = R.entre(-58, 58), z = R.entre(-122, -34), f = fuera(x, z), h = R.entre(5, 17); if (f < 3.2 || f > 24 || enRio(x, z) < 5 && x < 34 || Math.abs(x) < 24 && z < -44 && z > -64 || enCuesta(x, z)[0] < 7.5) continue; n++; farallon(C, x, z, h * R.entre(0.20, 0.32), h, { col: f < 5 }); }
  for (let i = 0; i < 9; i++) { const a = 0.5 + i * 0.72, r = 9.4 + 0.8 * Math.sin(i * 2.1), x = FOSO.x + Math.cos(a) * r, z = FOSO.z + Math.sin(a) * r; if (aSenda(x, z) < 1.9) continue; const h = R.entre(1.2, 2.3), y = altura(x, z); roca(C, 'roca', x, y + h * 0.35, z, 0.62, { ex: 0.8, ey: h * 1.05, ez: 0.62, hunde: 0.1, grano: 0.5, tinte: [0.52, 0.53, 0.56] }); col.caja(x, z, 0.5, 0.42, y - 0.5, y + h, 0); } // piedras hincadas alrededor del sitio
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * R.entre(32, 58), z = R.entre(28, 60); piedra(x, z, R.entre(1.2, 4.2), { ey: R.entre(0.8, 1.7), tinte: [0.46, 0.48, 0.52] }); }

  { const g0 = 0.2, K = Math.cos(g0), Sn = Math.sin(g0); for (let i = 0; i < 74; i++) { const a = i / 74 * TAU, sq = Math.min(1.28, 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))), b = (0.66 + (i % 3) * 0.13 + R.entre(-0.03, 0.03)) * sq, u = Math.cos(a) * b, v = Math.sin(a) * b, x = FOSO.x + u * K + v * Sn, z = FOSO.z - u * Sn + v * K, k = R.entre(0.8, 1.15); roca(C, 'tierra', x, altura(FOSO.x, FOSO.z) - 0.01, z, R.entre(0.10, 0.19) * (i % 3 === 1 ? 1.1 : 0.8), { ey: 0.7, grano: 0.3, hunde: 0.25, sem: i * 2.7, tinte: [0.62 * k, 0.60 * k, 0.60 * k] }); } } // la tierra sacada del hoyo
  // ------------------------------------------------------------ el bosque de Perséfone: altos chopos y sauces que pierden el fruto
  const tr = [], libre = (x, z, r) => { for (const q of tr) if (Math.hypot(q[0] - x, q[1] - z) < r + q[2]) return false; return true; };
  const chopo = (x, z, e, col2 = true) => { const y = altura(x, z), h = R.entre(10.5, 14) * e, r = 0.24 * e, k = R.entre(0.55, 0.85); tr.push([x, z, 1.0 * e]); SV.tronco([[x, y - 0.4, z], [x + 0.18 * e, y + h * 0.4, z - 0.12 * e], [x - 0.08 * e, y + h * 0.97, z + 0.1 * e]], (t) => r * (1.35 - 1.12 * t + 0.6 * suave(0.10, 0, t)), { tinte: [0.62, 0.62, 0.64], ondas: 0.08, lados: 10, tramos: 13 });
    for (let i = 0; i < 9; i++) { const t = 0.30 + i * 0.065, a = i * 2.4 + x, l = mezcla(1.7, 0.7, i / 9) * e, X = x + Math.cos(a) * l * 0.55, Q = z + Math.sin(a) * l * 0.55; SV.tronco([[x, y + h * t, z], [mezcla(x, X, 0.6), y + h * t + l * 0.5, mezcla(z, Q, 0.6)], [X, y + h * t + l * 1.5, Q]], (u) => e * mezcla(0.055, 0.014, u), { tinte: [0.50, 0.50, 0.52], lados: 5, tramos: 4 }); }
    SV.copa('higuera', x, y + h * 0.74, z, 1.15 * e, h * 0.30, 1.15 * e, 44, 0.86 * e, [k * 0.62, k * 0.70, k * 0.66], 0.6); if (col2) col.caja(x, z, r * 1.35, r * 1.35, y - 0.5, y + 4, 0.4, { son: 'madera' }); };
  const sauce = (x, z, e, col2 = true) => { const y = altura(x, z), h = 3.4 * e, a0 = R() * TAU, k = R.entre(0.62, 0.86), T0 = [k * 0.80, k * 0.92, k * 0.82]; tr.push([x, z, 1.6 * e]); SV.tronco([[x, y - 0.3, z], [x + 0.35 * e, y + h * 0.45, z - 0.15 * e], [x + 0.15 * e, y + h, z + 0.12 * e]], (u) => e * mezcla(0.46, 0.27, u) * (1 + 0.5 * suave(0.12, 0, u)), { tinte: [0.56, 0.54, 0.52], ondas: 0.2, lados: 13, tramos: 10 });
    for (let i = 0; i < 6; i++) { const a = a0 + i * TAU / 6 + R.entre(-0.25, 0.25), r = R.entre(1.5, 2.4) * e, X = x + Math.cos(a) * r, Q = z + Math.sin(a) * r, Y = y + h + R.entre(1.3, 2.1) * e; SV.tronco([[x + 0.15 * e, y + h * 0.9, z + 0.12 * e], [mezcla(x, X, 0.5), Y - 0.2 * e, mezcla(z, Q, 0.5)], [X, Y, Q]], (u) => e * mezcla(0.17, 0.05, u), { tinte: [0.52, 0.50, 0.48], ondas: 0.1, lados: 7, tramos: 7 }); const n = Math.round(13 * mezcla(0.6, 1, SV.k)); for (let j = 0; j < n; j++) { const b = a + R.entre(-1.0, 1.0), q = R.entre(-0.8, 0.9) * e; SV.fronda('liana', X + Math.cos(b) * q, Y + R.entre(-0.15, 0.35) * e, Q + Math.sin(b) * q, b, R.entre(-0.55, -1.15), R.entre(1.9, 3.1) * e, R.entre(0.55, 0.85) * e, R.entre(0.3, 0.7), R.entre(0.55, 1), T0, 0.08); } }
    if (col2) col.caja(x, z, 0.42 * e, 0.42 * e, y - 0.4, y + h, 0.6, { son: 'madera' }); };
  for (const [x, z, e] of [[-6.4, 29.6, 1.05], [3.6, 25.4, 1.1], [-19.6, 26.2, 1], [-16.8, 12.6, 1.05], [-1.6, 13.4, 1.1], [-13.4, 0.8, 1.05], [-1.4, 1.6, 1], [11.0, 0.8, 1.05], [-3.6, -10.2, 1.1], [9.6, -13.6, 1.05], [-6.6, -17.6, 1.0], [10.6, -19.4, 1.1]]) chopo(x, z, e);
  for (const [x, z, e] of [[-14.8, 28.6, 1.05], [-4.0, 18.8, 1.1], [-13.6, 5.4, 1.0], [0.6, 6.4, 1.1], [8.6, -10.2, 1.05], [-3.2, -4.6, 1.0]]) sauce(x, z, e);
  for (let i = 0; i < 900 && tr.length < 88; i++) { const x = R.entre(-40, 34), z = R.entre(-26, 32), f = fuera0(x, z), e = R.entre(0.85, 1.15), [X, Q] = aparte(x, z, 2.4); if (f < 0.6 || f > 20 || enCuesta(x, z)[0] < 5.5 || !libre(x, z, 1.7)) continue; R() < 0.68 ? chopo(X, Q, e, f < 2) : sauce(X, Q, e, f < 2); tr[tr.length - 1].splice(0, 2, x, z); }
  for (let i = 0; i < 26; i++) { const x = R.entre(-30, 26), z = R.entre(-24, 28), f = fuera0(x, z); if (f < -2.4 && aSenda(x, z) < 2.4 || f > 4) continue; SV.helecho(...aparte(x, z, 1), R.entre(0.6, 0.95), [0.42, 0.46, 0.44]); }
  await pausa();

  // ------------------------------------------------------------ la puerta del Hades: dos jambas y un dintel de una sola pieza, con su triángulo de descarga, cerrando el paso entre las peñas
  const PU = { x: PORTON.x, z: PORTON.z, y: altura(PORTON.x, PORTON.z), g: Math.atan2(PORTON.dx, PORTON.dz) }; {
    const { x, z, y, g } = PU, nx = -PORTON.dz, nz = PORTON.dx, G = [0.50, 0.51, 0.55], lugar = (a, b) => [x + PORTON.dx * a + nx * b, z + PORTON.dz * a + nz * b];
    for (const s of [-1, 1]) { const [X, Q] = lugar(0, s * 2.55); roca(C, 'roca', X, y + 1.9, Q, 1.18, { ex: 0.98, ey: 2.15, ez: 0.92, hunde: 0, grano: 0.7, sem: 21 + s, tinte: G }); col.caja(X, Q, 1.05, 0.95, y - 1, y + 6, g); const [A, B] = lugar(0.1, s * 1.75); C.caja('roca', A, y - 0.3, B, 0.62, 4.55, 1.30, { giro: g, tinte: G }); col.caja(A, B, 0.33, 0.68, y - 1, y + 4.4, g); }
    C.caja('roca', x, y + 4.22, z, 5.6, 1.05, 1.55, { giro: g, tinte: [0.54, 0.55, 0.58] }); col.caja(x, z, 2.8, 0.8, y + 4.1, y + 5.4, g); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const a = 1.42 - k * 0.42, b = 3.55 - k * 0.28, [X, Q] = lugar(0.03 * Math.sin(k * 5 + s), s * (a + b) / 2); C.caja('roca', X, y + 5.25 + k * 0.52, Q, b - a, 0.525, 1.42 - k * 0.05, { giro: g + 0.02 * Math.sin(k * 3 + s), tinte: G.map((c) => c * (0.90 + 0.07 * ((k * 7 + s + 1) % 3))) }); }
    C.caja('roca', x, y + 7.32, z, 2.7, 0.62, 1.30, { giro: g + 0.02, tinte: G });
    for (const [b, a, r, h] of [[-5.2, 0.2, 2.5, 8.5], [5.3, 0.1, 2.6, 9.5], [-8.8, -0.7, 2.7, 10.5], [9.2, -0.8, 2.6, 8.6], [-12.4, -2.4, 2.4, 7.4], [12.8, -2.8, 2.8, 10.2], [-3.4, 1.4, 1.3, 5.2], [3.5, 1.5, 1.4, 6.0], [16.0, -5.6, 2.4, 7.6]]) { const [X, Q] = lugar(a, b); farallon(C, X, Q, r, h, { sem: b * 1.3 + 40, tinte: [0.40, 0.41, 0.45] }); }
    /* cada una es una pieza: el perro las arranca */
    { const [X, Q] = ARGOLLA, Y = altura(X, Q); roca(C, 'roca', X, Y + 0.20, Q, 0.86, { ex: 1.15, ey: 0.72, ez: 1.0, hunde: 0.15, grano: 0.5, sem: 83, tinte: [0.46, 0.46, 0.49] }); col.caja(X, Q, 0.80, 0.72, Y - 0.5, Y + 0.72, 0.3, { son: 'piedra' }); }
    for (let i = 0; i < 30; i++) { const a = i * 2.399, q = 1.2 + 8.0 * Math.sqrt((i * 0.618) % 1), X = PATIO.x + Math.cos(a) * q, Q = PATIO.z + Math.sin(a) * q, b = i * 1.7, l = 0.15 + 0.06 * (i % 4), k = 0.9 + 0.12 * (i % 3), T = [1.30 * k, 1.24 * k, 1.08 * k], P = (t) => [X + Math.cos(b) * l * t, altura(X + Math.cos(b) * l * t, Q + Math.sin(b) * l * t) + 0.03, Q + Math.sin(b) * l * t]; if (HITOS.some((p) => Math.hypot(p[0] - X, p[1] - Q) < 1.5) || Math.hypot(X - ARGOLLA[0], Q - ARGOLLA[1]) < 1.5) continue; C.viga('estuco' in mats ? 'estuco' : 'roca', P(-1), P(1), 0.022, { r2: 0.018, lados: 5, tinte: T }); for (const t of [-1, 1]) roca(C, 'roca', P(t)[0], P(t)[1], P(t)[2], 0.040, { hunde: 0, grano: 0.2, sem: i + t, tinte: T.map((c) => c * 1.2) }); } /* huesos roídos */ }

  // Las tres piedras hincadas. tumba(k, g): 0 en pie, 1 en tierra, caída hacia g
  M_HITOS.push(...HITOS.map(([x, z], i) => { const y = altura(x, z), h = [3.1, 2.7, 3.4][i], g = pieza(x, y, z, (q) => roca(q, 'roca', 0, h * 0.36, 0, 0.80, { ex: 0.92, ey: h * 0.86, ez: 0.92, hunde: 0.05, grano: 0.6, sem: 60 + i * 3.1, tinte: [0.60, 0.61, 0.64] })), c = col.caja(x, z, 0.66, 0.66, y - 0.5, y + h, 0.4 + i, { son: 'piedra' }), b = col.caja(x, z, 0.62, h * 0.40, y - 0.5, y + 0.34, 0, { son: 'piedra' }), e = new THREE.Vector3(); b.activa = false; g.rotation.order = 'YXZ'; return { x, z, y, h, g, c, b, k: 0, tumba(k, a = 0) { this.k = k; e.set(Math.cos(a), 0, -Math.sin(a)); g.quaternion.setFromAxisAngle(e, 1.53 * k); g.position.set(x, y - 0.34 * k, z); c.activa = k < 0.3; b.activa = k >= 1; if (k < 1) return; col.mueve(b, x, z + 400); b.s = Math.sin(a); b.k = Math.cos(a); b.ex = Math.abs(b.hx * b.k) + Math.abs(b.hz * b.s); b.ez = Math.abs(b.hx * b.s) + Math.abs(b.hz * b.k); col.mueve(b, x + b.s * h * 0.45, z + b.k * h * 0.45); } }; }));

  // Las dos hojas de bronce. pon(k): 0 cerradas, 1 abiertas hacia el bosque
  { const { x, y, z, g } = PU, nx = -PORTON.dz, nz = PORTON.dx, V = [0.80, 0.86, 0.70], hojas = [-1, 1].map((s) => pieza(x + nx * s * 1.42, y, z + nz * s * 1.42, (q) => { const o = s * 0.70; q.caja('bronce', o, 0.04, 0, 1.38, 4.46, 0.11, { tinte: V }); for (const h of [0.30, 1.45, 2.60, 3.85]) { q.caja('bronce', o, h, 0, 1.36, 0.24, 0.17, { tinte: [1.35, 1.12, 0.78] }); for (let i = 0; i < 5; i++) for (const c of [-1, 1]) q.torno('bronce', o - 0.54 + i * 0.27, h + 0.12, c * 0.085, [[0.045, 0], [0.038, 0.022], [0.018, 0.036], [0, 0.040]], { lados: 7, tinte: [1.0, 0.86, 0.58], matriz: new THREE.Matrix4().makeRotationX(c * Math.PI / 2) }); } for (const o of [-s * 0.10, s * 0.62]) { const X = s * 0.70 + o; q.caja('bronce', X, 1.22, -0.075, 0.13, 0.42, 0.05, { tinte: [1.3, 1.1, 0.78] }); q.caja('bronce', X, 1.27, -0.20, 0.10, 0.05, 0.26, { tinte: [1.3, 1.1, 0.78], sinBase: false }); q.caja('bronce', X, 1.27, -0.345, 0.10, 0.22, 0.045, { tinte: [1.3, 1.1, 0.78], sinBase: false }); } }, g)), cj = col.caja(x, z, 1.42, 0.16, y - 0.5, y + 4.2, g, { son: 'bronce', mat: 'bronce' });
    Object.assign(PU, { hojas, cj, k: 0, pon(k) { this.k = k; hojas.forEach((h, i) => { h.rotation.y = g + (i ? -1 : 1) * 1.72 * k; }); cj.activa = k < 0.5; } });
    // La tranca, colgada de los garfios de las dos hojas. pon(i, k, f): el lado i (0 izquierda, 1 derecha) alzado k (0 a 1) o ya caído f (0 a 1)
    const L = 3.3, H = 1.415, tg = pieza(x, y, z, (q) => { q.viga('madera', [-L / 2, 0, 0], [L / 2, 0, 0], 0.092, { r2: 0.084, lados: 10, tinte: [0.60, 0.46, 0.34] }); for (const t of [-1.5, -0.95, 0, 0.95, 1.5]) q.viga('bronce', [t - 0.045, 0, 0], [t + 0.045, 0, 0], 0.104, { r2: 0.104, lados: 12, tinte: [1.2, 1.02, 0.74] }); }), A = new THREE.Vector3(), B = new THREE.Vector3(), ejeX = new THREE.Vector3(1, 0, 0), v = new THREE.Vector3();
    PU.tranca = { g: tg, l: [{ k: 0, f: 0 }, { k: 0, f: 0 }], pon(i, k, f) { const l = this.l[i]; l.k = k; l.f = f; this.l.forEach((c, j) => { const s = j ? 1 : -1, a = -0.225 - (0.75 + 0.45 * this.l[1 - j].f + 0.12 * j) * c.f, b = s * (L / 2 - 0.10 * c.f), X = x + PORTON.dx * a + nx * b, Z = z + PORTON.dz * a + nz * b; (j ? B : A).set(X, mezcla(y + H + 0.40 * c.k, altura(X, Z) + 0.09, c.f * c.f), Z); }); tg.position.copy(A).add(B).multiplyScalar(0.5); tg.quaternion.setFromUnitVectors(ejeX, v.copy(B).sub(A).normalize()); }, en(t) { const u = (t + L / 2) / L; return { x: mezcla(A.x, B.x, u), y: mezcla(A.y, B.y, u), z: mezcla(A.z, B.z, u) }; } }; PU.tranca.pon(0, 0, 0); }

  // ------------------------------------------------------------ la nave varada
  const barcas = []; { const q = new Constructor(mudo), v = new Constructor(mudo), r = new Constructor(mudo); q.sub = 1; nave(q); jarcia(v); remos(r); const [x, z, g] = [0, 50.9, 0.03], n = new THREE.Group(), y = altura(x, z - 4) - 0.32; for (const [c, nom] of [[q, 'casco'], [v, 'velas'], [r, 'remos']]) { const s = new THREE.Group(); for (const [k, ge] of Object.entries(c.termina())) { const m = new THREE.Mesh(ge, mats[k]); m.castShadow = m.receiveShadow = true; m.name = k; s.add(m); if (nom === 'casco') mallas.push(m); } n[nom] = s; n.add(s); } n.position.set(x, y, z); n.rotation.set(0.055, g, 0, 'YXZ'); n.add(seco(NIVEL)); raiz.add(n); barcas.push({ g: n, x, y, z, giro: g, col: cascoCol(col, x, y, z) }); }
  col.caja(0, 60.2, 60, 0.5, -12, 30, 0, { vista: false });

  // ------------------------------------------------------------ la luz del río de fuego
  const L = []; for (const [x, k] of [[2.6, 0.7], [7.5, 1], [13, 1], [18.5, 1], [23.6, 1]]) L.push(horno.luz({ x, y: RIO + 1.5, z: ejeR(x), r: 1, g: 0.36, b: 0.09, fuerza: 24 * k, radio: 24, on: true }));
  for (const [i, dx, dz, t] of [[1, -1.4, 0.6, 1.5], [2, 0.8, -0.9, 2.1], [3, -0.6, 0.8, 1.7], [4, -1.2, -0.4, 2.3], [2, -3.0, 1.2, 1.2]]) T.antorchas.push({ luz: L[i], x: L[i].x + dx, y: RIO + 0.05, z: L[i].z + dz, tam: t, tipo: 'hoguera', apagable: false });
  cuelga(C.termina(), raiz); const estatico = raiz.children.filter((m) => m.isMesh);
  avisa(0.30, 'Buscando la peña de los dos ríos'); await pausa();
  await horno.hornea(mallas, { rayos: Math.max(6, Math.round(cal.rayos * 0.55)), avisa: (p) => avisa(0.30 + 0.56 * p, 'Buscando la peña de los dos ríos') });
  avisa(0.88, 'Escuchando a los que no respiran'); await pausa();
  const sombra = cal.rango > 0 || cal.sombra > 1024, follaje = SV.termina(sombra); raiz.add(follaje);
  const enPrado = (x, z) => suave(3, -3, fuera(x, z)) * suave(-58, -66, z) * suave(0.5, 1.6, aSenda(x, z)), hondo = [[0.13, 0.15, 0.13], [0.20, 0.21, 0.18], [0.30, 0.30, 0.27]];
  const matas = hierba(Math.round(cal.matojos * 1.6), altura, (x, z) => { const s = aSenda(x, z); if (z > 32 || enRio(x, z) < 0.8 && x < 32 || Math.hypot(x - FOSO.x, z - FOSO.z) < 7) return 0; const f = fuera(x, z); return f > 5 ? 0 : suave(0.8, 2.6, s) * suave(33, 26, z) * limita((z < -58 ? 0.55 : 0.12) + 0.8 * vn(x * 0.16 + 3, z * 0.16) - (z < -58 ? 0 : 0.25), 0, 1); }, [-40, 40, -106, 34], hondo); raiz.add(matas);
  const flores = asfodelos(Math.round(3400 * (cal.rango < 1 ? 0.5 : cal.rango < 2 ? 0.8 : 1)), (x, z) => Math.max(enPrado(x, z) * limita(0.18 + 1.15 * vn(x * 0.2, z * 0.2 + 5), 0, 1), z > -30 && fuera(x, z) < 2 ? 0.05 * suave(1.2, 2.4, aSenda(x, z)) * suave(28, 20, z) : 0), [-34, 28, -104, 26]); raiz.add(flores);
  const agua = mar({ nivel: NIVEL, costa: COSTA_GLSL }); raiz.add(agua); const uM = agua.material.uniforms;
  const cocito = aguaDulce(uM, RIO, -60, 4, -54, -40, 0.5, (x, z) => enRio(x, z) < 1.4, { corre: [0.9, 0], riza: 0.9, altura }), fuegoRio = rioDeFuego(RIO + 0.02, -4, 29, -54, -40, 0.5, (x, z) => enRio(x, z) < 1.4); raiz.add(cocito, fuegoRio);
  // los que esperan: unos al otro lado de los ríos, otros por el prado y otros entre los árboles
  const gente = (n, caja, filtro) => { const l = []; for (let i = 0; i < n * 30 && l.length < n; i++) { const x = R.entre(caja[0], caja[1]), z = R.entre(caja[2], caja[3]); if (filtro(x, z)) l.push([x, altura(x, z), z]); } return l; }, kM = cal.rango < 1 ? 0.55 : 1;
  const turba = { rio: multitud(gente(Math.round(120 * kM), [-34, 26, -60, -36], (x, z) => fuera(x, z) < 1.5 && enRio(x, z) > 1.2 && Math.hypot(x - FOSO.x, z - FOSO.z) > 9), { sem: 901, gana: 0 }), prado: multitud(gente(Math.round(260 * kM), [-34, 26, -106, -62], (x, z) => fuera(x, z) < 4 && aSenda(x, z) > 2), { sem: 902, gana: 0, cerca: 7 }), bosque: multitud(gente(Math.round(90 * kM), [-36, 30, -24, 26], (x, z) => fuera(x, z) > -1 && fuera(x, z) < 9), { sem: 903, gana: 0 }) }; for (const q of Object.values(turba)) raiz.add(q);
  // el hoyo de un codo por cada lado, con su reborde de tierra y la sangre dentro
  const hoyo = new THREE.Group(); { const y = altura(FOSO.x, FOSO.z), S = 256, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = S; const d = g.createImageData(S, S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i / S * 2 - 1, v = j / S * 2 - 1, r = Math.pow(Math.pow(Math.abs(u), 3.4) + Math.pow(Math.abs(v), 3.4), 1 / 3.4) + 0.10 * (vn(i * 0.045, j * 0.045) - 0.5) + 0.05 * (vn(i * 0.13 + 7, j * 0.13) - 0.5), s1 = suave(0.66, 0.58, r), k = 0.75 + 0.4 * vn(i * 0.2, j * 0.2), o = (j * S + i) * 4; d.data[o] = mezcla(26 * k, 96, s1); d.data[o + 1] = mezcla(21 * k, 6, s1); d.data[o + 2] = mezcla(18 * k, 7, s1); d.data[o + 3] = 255 * suave(1.0, 0.86, r); } g.putImageData(d, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.22, metalness: 0, envMapIntensity: 1.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.onBeforeCompile = (h) => { conNiebla(h.uniforms); }; const q = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), m); q.receiveShadow = true; q.position.set(FOSO.x, y + 0.035, FOSO.z); q.rotation.y = 0.2; hoyo.add(q); raiz.add(hoyo); }
  const hu = humo(uM, PENA.x, RIO, PENA.z + 4.6, 24, 7); raiz.add(hu);
  escena.add(raiz); trocea(raiz, estatico, 22);
  const M = { ...M0, n: 8, llamas: [...T.antorchas], raiz, col, horno, T, mallas, hojas: [], barcas, propia: barcas[0], porton: PU, hitos: M_HITOS, haces: null, humo: hu, luzRio: L, turba, foso: { g: hoyo }, cocito, fuegoRio, flores, faroles: [], flota: new THREE.Group(), bases: baseNav, mar: agua, agua: (x, z) => (z > 30 ? NIVEL : x < 32 && enRio(x, z) < 1.2 ? RIO : NIVEL), mojado: (p) => p.y < NIVEL + 0.02 || (p.x < 1 && enRio(p.x, p.z) < 0 && p.y < RIO - 0.06), pisa: (p, c) => (c ? (c.mat === 'madera' ? 'madera' : 'piedra') : enCuesta(p.x, p.z)[0] < 3 && p.y > 5 ? 'piedra' : 'tierra'),
    matojos: matas, arboles: follaje, altura, nivelMar: NIVEL, cielo, fuego, ceniza, tex, campo, isla, uHorno: uMundo.uHorno, cueva: [0, 0, 0, 0], adentro: null, rompibles: [], rompe: () => false, pieza, mudo, mats, interior: () => 0 };
  return M;
}
