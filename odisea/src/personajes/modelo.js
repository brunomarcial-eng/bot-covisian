// Descomprime las piezas esculpidas, las combina en modelos y les da material.
import { uBlason } from '../graficos/blasones.js';
import * as THREE from '../../vendor/three.min.js';
import { PARTES, BIN, REPOSO } from '../datos/personajes.js';
import { PIEL as TEXTURAS } from '../datos/piel.js';
import { Esqueleto } from './esqueleto.js';
import { GENTE, ART_PARS, ART_NORMAL, ART_POSICION, PELO_REAL, PIEL_REAL, OJO_REAL, TELA_REAL, PIELES_REAL, LUZ_PIEL } from './gente.js';

let piezas = null;
const EDAD = { a: 74, b: 92, c: 190, d: 36, e: 105, f: 84 }; // cuánto se marcan arrugas y poros en cada cara (128: como están esculpidos)
const integra = (b, o, n, c, dos) => { // deshace la codificación por diferencias
  const m = n * c, sal = dos ? new Uint16Array(m) : new Uint8Array(m);
  for (let k = 0; k < c; k++) { let v = 0; for (let i = 0; i < n; i++) { const q = o + k * n + i; if (dos) { const z = b[q] | (b[q + m] << 8); v = (v + ((z >>> 1) ^ -(z & 1))) & 0xffff; } else v = (v + b[q]) & 255; sal[i * c + k] = v; } }
  return sal;
};
// Dirección de la hebra en cada vértice: hacia dónde crece la v de su mechón (tres o dos vértices por anillo)
function hebras({ v: n, pos, uv }) {
  const x = new Uint8Array(n * 3).fill(128), cel = (i) => uv[i * 2] >> 11; for (let i = 0; i < n; i++) {
    if (!uv[i * 2 + 1]) continue; let a = i, b = i; for (const k of [3, 2]) { if (i + k < n && uv[(i + k) * 2] === uv[i * 2] && uv[(i + k) * 2 + 1] > uv[i * 2 + 1]) b = i + k; if (i >= k && uv[(i - k) * 2] === uv[i * 2] && uv[(i - k) * 2 + 1] < uv[i * 2 + 1]) a = i - k; if (a !== b) break; } if (cel(a) !== cel(b)) continue;
    const d = [0, 1, 2].map((c) => pos[b * 3 + c] - pos[a * 3 + c]), l = Math.hypot(...d) || 1; for (let c = 0; c < 3; c++) x[i * 3 + c] = Math.round(d[c] / l * 127 + 128);
  } return x;
}
export async function cargaPiezas() {
  if (piezas) return; const p = {}; await suma(p, PARTES, BIN); await cargaTexturas(); piezas = p;
}
// Piezas que solo hacen falta en un canto: se cargan aparte, al entrar en él
export const sumaPiezas = (PARTES, BIN) => suma(piezas, PARTES, BIN);
async function suma(piezas, PARTES, BIN) {
  const crudo = Uint8Array.from(atob(BIN), (c) => c.charCodeAt(0));
  const b = new Uint8Array(await new Response(new Blob([crudo]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  for (const p of PARTES) {
    const q = integra(b, p.p, p.v, 3, true), pos = new Float32Array(p.v * 3), n = integra(b, p.no, p.v, 3, true), nor = new Int16Array(p.v * 3);
    for (let i = 0; i < pos.length; i++) { pos[i] = p.min[i % 3] + q[i] / 65535 * (p.max[i % 3] - p.min[i % 3]); nor[i] = (n[i] - 1023) * 32; }
    piezas[p.n] = { v: p.v, mat: p.mat, f: p.f, edad: p.n.startsWith('cabeza_') ? EDAD[p.n.slice(7)] : undefined, pos, nor, x: p.x, uv: p.u === undefined ? null : integra(b, p.u, p.v, 2, true), col: integra(b, p.c, p.v, 4, false), idx: integra(b, p.i, p.v, 4, false), pes: integra(b, p.w, p.v, 4, false), t: p.t.map((n2, k) => integra(b, p.k[k], n2, 1, true)) };
    if (p.mat === 1 && p.u !== undefined) piezas[p.n].x = hebras(piezas[p.n]);
  }
}

// Relieve y color de la piel de manos y cara, uno al lado del otro. En el relieve: pendiente en u y en v, huecos.
const uPielR = { value: null }, uPielC = { value: null }, uPielE = { value: new THREE.Vector2(1, 1) };
async function cargaTexturas() {
  const T = 1024, R = new Uint8Array(T * 2 * T * 4), C = new Uint8Array(T * 2 * T * 4); for (let i = 0; i < R.length; i += 4) { R[i] = R[i + 1] = 128; R[i + 2] = R[i + 3] = 255; C[i] = C[i + 1] = C[i + 2] = 170; C[i + 3] = 255; }
  const lee = async (s) => { const im = await createImageBitmap(new Blob([Uint8Array.from(atob(s), (c) => c.charCodeAt(0))], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); im.close?.(); return x.getImageData(0, 0, c.width, c.height).data; };
  await Promise.all(['mano', 'cara'].map(async (z, k) => {
    const t = TEXTURAS[z]; if (!t) return; const [r, c] = await Promise.all([lee(t.r), lee(t.c)]); uPielE.value.setComponent(k, t.esc);
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const o = ((T - 1 - y) * T * 2 + k * T + x) * 4, a = (y * T * 3 + x) * 4, b = (y * T + x) * 4; R[o] = r[a]; R[o + 1] = r[a + T * 4]; R[o + 2] = r[a + T * 8]; C[o] = c[b]; C[o + 1] = c[b + 1]; C[o + 2] = c[b + 2]; }
  }));
  for (const [u, d] of [[uPielR, R], [uPielC, C]]) { const t = new THREE.DataTexture(d, T * 2, T); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; u.value = t; }
}

// Une varias piezas en una sola malla (una llamada de dibujo) con cuatro niveles de detalle.
// Con coraza, la túnica y el cinto son los que se tallaron para ir debajo y encima de ella.
const modelos = new Map();
// Lo que la ropa tapa no debe asomar al dar un paso largo: con vestido hasta los pies sobran los muslos y las rodillas;
// con túnica corta, el muslo adelgaza un poco de la rodilla para arriba.
function bajoFalda(p, lista) {
  if (lista.some((n) => n.endsWith('_peplo'))) return { ...p, t: p.t.map((t) => { const r = []; for (let i = 0; i < t.length; i += 3) if (Math.min(p.pos[t[i] * 3 + 1], p.pos[t[i + 1] * 3 + 1], p.pos[t[i + 2] * 3 + 1]) < 0.30) r.push(t[i], t[i + 1], t[i + 2]); return r; }) };
  if (!lista.some((n) => n.startsWith('tunica'))) return p;
  const pos = Float32Array.from(p.pos), c = [[0, 0, 0], [0, 0, 0]]; for (let i = 0; i < p.v; i++) if (pos[i * 3 + 1] > 0.55) { const o = c[pos[i * 3] > 0 ? 0 : 1]; o[0] += pos[i * 3]; o[1] += pos[i * 3 + 2]; o[2]++; }
  for (let i = 0; i < p.v; i++) { const f = Math.min(1, Math.max(0, (pos[i * 3 + 1] - 0.50) / 0.08)), k = 0.22 * f * f * (3 - 2 * f), o = c[pos[i * 3] > 0 ? 0 : 1]; if (k > 0 && o[2]) { pos[i * 3] += (o[0] / o[2] - pos[i * 3]) * k; pos[i * 3 + 2] += (o[1] / o[2] - pos[i * 3 + 2]) * k; } }
  return { ...p, pos };
}
// Cuánto pelo o barba tiene encima cada punto de la cara (0..255): para la sombra de la raíz
function cercaPelo(p, ps) {
  const L = ps.filter((h) => h.mat === 1 && h.uv && h !== p); if (!L.length) return null; const T = 0.012, celda = new Map(), k = (x, y, z) => (Math.floor(x / T) + 64) * 65536 + (Math.floor(y / T)) * 256 + Math.floor(z / T) + 64;
  for (const h of L) for (let i = 0; i < h.v; i++) { if (h.uv[i * 2 + 1] > 26000) continue; const a = h.pos[i * 3], b = h.pos[i * 3 + 1], c = h.pos[i * 3 + 2], q = k(a, b, c); let l = celda.get(q); if (!l) celda.set(q, l = []); if (l.length < 60) l.push(a, b, c); }
  const s = new Uint8Array(p.v); for (let i = 0; i < p.v; i++) { const a = p.pos[i * 3], b = p.pos[i * 3 + 1], c = p.pos[i * 3 + 2]; let m = 1; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) { const l = celda.get(k(a + x * T, b + y * T, c + z * T)); if (l) for (let j = 0; j < l.length; j += 3) { const d = (l[j] - a) ** 2 + (l[j + 1] - b) ** 2 + (l[j + 2] - c) ** 2; if (d < m) m = d; } } const d = Math.sqrt(m); s[i] = 255 * Math.min(1, Math.max(0, 1 - (d - 0.0025) / 0.0095)); } return s;
}
export function geometria(lista) {
  if (lista.some((n) => n.startsWith('coraza'))) lista = lista.map((n) => (n === 'tunica' || n === 'cinturon' ? n + '_c' : n));
  const clave = lista.join('|'); if (modelos.has(clave)) return modelos.get(clave);
  const ps = lista.map((n) => { if (!piezas[n]) throw new Error('No existe la pieza ' + n); return n === 'piernas' ? bajoFalda(piezas[n], lista) : piezas[n]; });
  const n = ps.reduce((a, p) => a + p.v, 0);
  const pos = new Float32Array(n * 3), nor = new Int16Array(n * 4), col = new Uint8Array(n * 4), idx = new Uint8Array(n * 4), pes = new Uint8Array(n * 4), mat = new Uint8Array(n * 4), uv = new Uint16Array(n * 2);
  const ind = [0, 1, 2, 3].map((k) => new (n > 65535 ? Uint32Array : Uint16Array)(ps.reduce((a, p) => a + p.t[k].length, 0))), oi = [0, 0, 0, 0]; let o = 0;
  for (const p of ps) {
    pos.set(p.pos, o * 3); col.set(p.col, o * 4); idx.set(p.idx, o * 4); pes.set(p.pes, o * 4); if (p.uv) uv.set(p.uv, o * 2);
    for (let i = 0; i < p.v; i++) for (let c = 0; c < 4; c++) { const q = (o + i) * 4 + c; if (c < 3) nor[q] = p.nor[i * 3 + c]; mat[q] = c ? (p.x ? p.x[i * 3 + c - 1] : p.f ?? p.edad ?? 128) : p.mat; }
    if (p.mat === 0) { const c = p.edad === undefined ? null : cercaPelo(p, ps); for (let i = 0; i < p.v; i++) mat[(o + i) * 4 + 2] = c ? c[i] : 0; }
    for (let k = 0; k < 4; k++) { const t = p.t[k], s = ind[k]; for (let i = 0; i < t.length; i++) s[oi[k]++] = t[i] + o; }
    o += p.v;
  }
  const at = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nor, 4, true), aColor: new THREE.BufferAttribute(col, 4, true), aMat: new THREE.BufferAttribute(mat, 4), aUv: new THREE.BufferAttribute(uv, 2, true), skinIndex: new THREE.BufferAttribute(idx, 4), skinWeight: new THREE.BufferAttribute(pes, 4, true) }; at.aMat.gpuType = THREE.FloatType;
  const r = ind.map((l) => { if (!l.length) return null; const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new THREE.BufferAttribute(l, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.5); return g; });
  r[1] ||= r[0]; r[2] ||= r[1]; r[3] ||= r[2]; modelos.set(clave, r); return r;
}

// ------------------------------------------------------------------ material
// Paleta por material: color, rugosidad y metal. Orden: piel, pelo, tela, tela2, cuero, bronce, iris, hueso, escamas, oro.
const RM = [[0.56, 0], [0.55, 0], [0.92, 0], [0.86, 0], [0.60, 0], [0.33, 1], [0.05, 0], [0.42, 0], [0.38, 1], [0.25, 0.80]];
const COL = ['#a37050', '#1a1210', '#6d6252', '#4a1a14', '#3a2417', '#8f6338', '#4a2c16', '#b9a884', '#80592f', '#d9ad5c'];
// Las rellena materiales.js para no crear una dependencia circular.
export const uMundoRef = {};
// Dentro de la cueva no llega el sol y el cielo apenas: uCueva es la elipse de la sala (centro x z, semiejes); con semieje 0, no hay cueva; con semiejes negativos, es una sala rectangular
export const CUEVA = `uniform vec4 uCueva; uniform float uTecho; float enCueva(vec3 p){ if(uCueva.z<0.){ vec2 q=abs(p.xz-uCueva.xy)+uCueva.zw; return smoothstep(.2,-.6,max(q.x,q.y))*step(p.y,uTecho); } if(uCueva.z==0.) return 0.; float d=length((p.xz-uCueva.xy)/uCueva.zw), k=max(smoothstep(1.17,1.09,d),smoothstep(5.6,4.9,abs(p.x-uCueva.x))*step(uCueva.y,p.z)); return k*smoothstep(-20.,-31.,p.z)*step(p.y,24.); }`;
export const uGlobal = { uBorde: { value: 1 }, uTiempo: { value: 0 }, uDetalle: { value: 1 }, uRelleno: { value: 1 } };

// Ruido en una textura 3D con mipmaps: valor en alfa y pendiente en rgb. Al no calcular el relieve
// comparando píxeles vecinos no salen bloques, y de lejos se difumina solo en vez de centellear.
export const uRuido = { get value() { return (this.t ||= hazRuido()); } };
function hazRuido() {
  const N = 48, C = 12, R = new Float32Array(C * C * C * 2); let s = 7; for (let i = 0; i < R.length; i++) { s = (s * 1103515245 + 12345) >>> 0; R[i] = (s >>> 8) / 16777216; }
  const v = new Float32Array(N * N * N), F = N / C, sv = (t) => t * t * t * (t * (t * 6 - 15) + 10), en = (x, y, z, o) => R[((z % C) * C + (y % C)) * C + (x % C) + o];
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) for (let c = 0; c < 2; c++) { const k = c ? 1 : F, X = x / k, Y = y / k, Z = z / k; if (c) { v[i] = v[i] * 0.86 + 0.14 * en(x * 5 + y * 7 + z, y * 3 + z * 11 + x, z * 7 + x * 3, C * C * C); break; } const a = X | 0, b = Y | 0, d = Z | 0, f = sv(X - a), g = sv(Y - b), h = sv(Z - d), l = (p, q, t) => p + (q - p) * t; v[i] = l(l(l(en(a, b, d, 0), en(a + 1, b, d, 0), f), l(en(a, b + 1, d, 0), en(a + 1, b + 1, d, 0), f), g), l(l(en(a, b, d + 1, 0), en(a + 1, b, d + 1, 0), f), l(en(a, b + 1, d + 1, 0), en(a + 1, b + 1, d + 1, 0), f), g), h); }
  const D = new Uint8Array(N * N * N * 4), V = (x, y, z) => v[(((z + N) % N) * N + ((y + N) % N)) * N + ((x + N) % N)], e8 = (q) => Math.max(0, Math.min(255, Math.round(q * 127 + 128)));
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) { D[i] = e8((V(x + 1, y, z) - V(x - 1, y, z)) * F / 4); D[i + 1] = e8((V(x, y + 1, z) - V(x, y - 1, z)) * F / 4); D[i + 2] = e8((V(x, y, z + 1) - V(x, y, z - 1)) * F / 4); D[i + 3] = V(x, y, z) * 255; }
  const t = new THREE.Data3DTexture(D, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
// Segunda textura: celdas irregulares con grietas entre ellas. Da el grano del cuero, los pliegues finos de la
// piel, la chapa batida y el hueso cuarteado. Mismo reparto: pendiente en rgb y valor en alfa.
export const uCel = { get value() { return (this.t ||= hazCeldas()); } };
function hazCeldas() {
  const N = 48, C = 8, K = C / N, P = new Float32Array(C * C * C * 3); let s = 91; for (let i = 0; i < P.length; i++) { s = (s * 1103515245 + 12345) >>> 0; P[i] = 0.12 + 0.76 * (s >>> 8) / 16777216; }
  const v = new Float32Array(N * N * N), W = new Int8Array(C + 2).map((_, i) => (i + C - 1) % C);
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    const X = (x + 0.5) * K, Y = (y + 0.5) * K, Z = (z + 0.5) * K, a = X | 0, b = Y | 0, c = Z | 0; let d1 = 9, d2 = 9;
    for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let h = -1; h < 2; h++) { const o = ((W[c + k + 1] * C + W[b + j + 1]) * C + W[a + h + 1]) * 3, u = a + h + P[o] - X, w = b + j + P[o + 1] - Y, q = c + k + P[o + 2] - Z, d = u * u + w * w + q * q; if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    const t = Math.min(1, Math.max(0, (Math.sqrt(d2) - Math.sqrt(d1)) / 0.42)); v[i] = t * (2 - t);
  }
  const D = new Uint8Array(N * N * N * 4), V = (x, y, z) => v[(((z + N) % N) * N + ((y + N) % N)) * N + ((x + N) % N)], e8 = (q) => Math.max(0, Math.min(255, Math.round(q * 127 + 128)));
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) { D[i] = e8((V(x + 1, y, z) - V(x - 1, y, z)) / K / 8); D[i + 1] = e8((V(x, y + 1, z) - V(x, y - 1, z)) / K / 8); D[i + 2] = e8((V(x, y, z + 1) - V(x, y, z - 1)) / K / 8); D[i + 3] = V(x, y, z) * 255; }
  const t = new THREE.Data3DTexture(D, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const HO = REPOSO.hombro, DB = new THREE.Vector2(REPOSO.codo[0] - HO[0], REPOSO.codo[1] - HO[1]).normalize(), f4 = (v) => v.toFixed(4); // hombro y dirección del brazo: sitúan la cenefa de la manga
const RUIDO = /* glsl */`
uniform highp sampler3D uRuido, uCel;
vec4 c4(vec3 p){ vec4 t=texture(uCel,p/8.); return vec4((t.rgb*2.-1.)*4.,t.a); } // celdas: 0 en la grieta, 1 en el centro
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec4 r4(vec3 p){ vec4 t=texture(uRuido,p/12.); return vec4((t.rgb*2.-1.)*2.,t.a); } // xyz: pendiente, w: valor
float n3(vec3 p){ return texture(uRuido,p/12.).a; }
float escama(vec3 q,out float id,out float den){ // escamas de bronce cosidas en filas solapadas
  float a=atan(q.x,q.z+.02)*8.6, f=q.y/.0235, fi=floor(f); vec2 e=vec2(fract(a+.5*mod(fi,2.))-.5,fract(f));
  float d=e.y>.62?abs(e.x)*1.02:length(vec2(e.x*1.02,(e.y-.62)*.86)); den=smoothstep(.535,.455,d); id=h31(vec3(fi,floor(a+.5*mod(fi,2.)),3.)); return den*(.0024+.0022*(1.-e.y)+.0012*(1.-4.*e.x*e.x)); }
`;
const PATRON = /* glsl */`
 int mt=int(vMat+.5); vec3 q=vRest; float rug=uRM[mt].x, met=uRM[mt].y; vec3 bas=uPal[mt]*vCol.rgb; vec3 gr=vec3(0.); vec2 hh=vec2(0.); float espec=1.;
 vec3 qx=dFdx(q), qy=dFdy(q); float pie=length(qx)+length(qy); // tamaño del píxel sobre la superficie
 if(vOjo.x>.9&&mt==3&&uEsc>7.5){ // pelta tracia: piel de vaca con su pelo, ribete cosido y ojos pintados
  vec4 g=r4(vec3(q.x*150.,q.z*38.,q.y*60.)),h=r4(q*11.+uEsc*3.1),k=r4(q*31.); float mc=smoothstep(.49,.53,h.w+.10*(k.w-.5)); bas=mix(vec3(.62,.54,.42),vec3(.20,.095,.045),mc)*(.66+.6*g.w)*(.8+.35*k.w);
  vec2 oj=vec2(abs(q.x)-.150,q.z+.02); float ro=length(oj*vec2(1.,1.35)),aa=max(fwidth(ro),.002),us=smoothstep(.72,.60,g.w*.45+k.w*.55); float bl=smoothstep(.086+aa,.086-aa,ro)*smoothstep(.012,.020,ro),ne=max(smoothstep(.034+aa,.034-aa,ro),smoothstep(.010+aa,.010-aa,abs(ro-.080))); bas=mix(bas,vec3(.78,.70,.54)*(.8+.3*g.w),bl*us); bas=mix(bas,uPal[2]*.35+vec3(.10,.018,.010),ne*us); rug=.78; gr=g.xyz*vec3(150.,38.,60.)*.0004+k.xyz*31.*.0009; mt=10; }
 else if(vOjo.x>.9&&mt==3){ // cara del escudo: emblema pintado, desconchado por los golpes
  vec2 e=vec2(q.x,-q.z)*1.2375+.5, ce=vec2(mod(uEsc,4.),floor(uEsc*.25+.01)); float m=texture(uBlason,(ce+clamp(e,.01,.99))*vec2(.25,.5)).r; vec4 g=r4(q*70.),h=r4(q*22.); float us=smoothstep(.70,.60,g.w*.5+h.w*.5), tj=smoothstep(.022,.0,abs(n3(vec3(q.x*9.+q.z*31.,q.z*7.,2.))-.52))*smoothstep(.5,.7,h.w);
  bas=mix(bas*(.72+.5*h.w),vec3(.80,.66,.42)*(.72+.4*g.w),m*us); bas=mix(bas,vec3(.20,.125,.07),tj*.7); bas*=1.-.45*smoothstep(.30,.40,length(q.xz)); rug=mix(.62,.80,m); gr=g.xyz*(70.*.0005)+h.xyz*(22.*.0012); mt=10; }
 else if(vOjo.x>.9&&mt==4){ // por dentro, tablas
  float tb=q.x/.082, fi=floor(tb), fr=fract(tb), ra=smoothstep(0.,.05,fr)*smoothstep(1.,.95,fr); vec4 v=r4(vec3(q.x*110.,q.y*20.,q.z*7.+fi*3.7)), h=r4(q*16.); bas=mix(vec3(.135,.078,.040),vec3(.40,.255,.140),v.w)*(.72+.5*h31(vec3(fi,4.,9.)))*(.75+.45*h.w)*mix(.30,1.,ra); rug=.74; gr=v.xyz*vec3(110.,20.,7.)*.0004; espec=.7; mt=11; }
 if(mt==6){ // ojo: blanco húmedo, limbo, iris con fibras y pupila
  vec3 o=normalize(vOjo*2.-1.); float r=acos(clamp(o.z,-1.,1.))*1.08, w=max(fwidth(r),.012), a=atan(o.y,o.x); float fib=.55+.75*n3(vec3(cos(a)*5.,sin(a)*5.,r*14.))+.35*(n3(vec3(cos(a)*17.,sin(a)*17.,2.))-.5);
  vec3 iris=uPal[6]*fib*mix(1.7,.85,smoothstep(.17,.36,r)); iris=mix(iris,iris*.18,smoothstep(.31,.395,r)); vec3 esc=mix(vec3(.50,.455,.41),vec3(.40,.17,.13),.55*smoothstep(.55,1.15,r)*(.6+.6*n3(o*9.)));
  bas=mix(iris,esc,smoothstep(.375-w,.375+w,r)); bas*=smoothstep(.165-w,.165+w,r)*.985+.015; bas*=vCol.a*vCol.rgb; rug=.06;
${OJO_REAL} }
 // gr: relieve fino (se apaga pronto). gm: relieve grande, pliegues y abolladuras, que se conserva hasta lejos.
 float dOjo=length(vViewPosition), cerca=uDetalle*clamp(1.5-dOjo*.16,0.,1.), medio=uDetalle*clamp(2.2-dOjo*.10,0.,1.); vec3 gm=vec3(0.); vec3 POLVO=vec3(.112,.092,.070);
 if(mt==0){ // piel: poros, pliegues, manchas, venas en brazos y piernas, sudor y polvo
  vec4 g=r4(q*150.), m=r4(q*31.), b=r4(q*9.); float miembro=max(smoothstep(.235,.27,abs(q.x)),1.-smoothstep(.62,.68,q.y)); gr=g.xyz*(150.*.00016)+m.xyz*(31.*.0004);
  vec2 ux=dFdx(vPiel),uy=dFdy(vPiel); if(vPiel.x+vPiel.y>.002){ float ca=step(.5,vPiel.x); vec4 t=texture(uPielR,vPiel); vec2 pd=(t.xy*255.-128.)/127.*mix(uPielE.x,uPielE.y,ca)*.001; hh=vec2(dot(pd,ux*vec2(2.,1.)),dot(pd,uy*vec2(2.,1.)))*medio*mix(vOjo.x*2.,1.,ca); bas*=texture(uPielC,vPiel).rgb*1.5; espec*=.4+.6*t.b; miembro=0.; gr*=.35; if(ca<.5&&vPiel.y>.924&&vPiel.x<.125){ rug=.30; espec=1.; } }
  bas*=mix(vec3(.80,.74,.71),vec3(1.16,1.15,1.14),m.w)*(.88+.24*g.w); bas*=mix(vec3(1.),vec3(1.05,.93,.90),smoothstep(.45,.75,b.w)); 
  #if DETALLE>1
  vec4 p=r4(q*430.), c=c4(q*330.); float fi=vPiel.x+vPiel.y>.002?.35:1.; gr+=(p.xyz*(430.*.000075)+c.xyz*(330.*.000085))*fi; bas*=.90+.13*c.w; rug+=(p.w-.5)*.10;
  vec4 v=r4(vec3(q.x*20.,q.y*13.,q.z*24.)+m.xyz*.10); float ve=smoothstep(.055,.0,abs(v.w-.5))*miembro; gr+=v.xyz*sign(.5-v.w)*ve*.045; bas*=mix(vec3(1.),vec3(.80,.88,.92),ve*.9);
  #endif
  float suc=smoothstep(.50,.80,b.w*.55+m.w*.35+g.w*.12+.20*(1.-smoothstep(.05,.45,q.y))+.05*miembro)*step(0.,uSangre); bas=mix(bas,POLVO*(.7+.6*g.w),suc*.55); rug+=.20*suc+(m.w-.5)*.10-.13*smoothstep(.55,.35,b.w); espec*=.85+.4*g.w-.4*suc;
${PIEL_REAL} }
 #ifdef REAL
 ${PELO_REAL}
 #endif
 else if(mt==1&&vPiel.x+vPiel.y>.002){ // mechón: hebras a lo largo, brillo sobre la hebra y borde deshilachado
  float X=vPiel.x*32., id=floor(X), u=clamp((X-id-.04)/.92,0.,1.), v=vPiel.y, lej=clamp(1.7-fwidth(u)*9.,0.,1.); vec4 h=r4(vec3(u*6.+id*3.1,v*1.1+id*1.7,id*.37)), h2=r4(vec3(u*21.+id*5.3,v*2.2,id*.71)); float H=mix(.5,h.w*.55+h2.w*.45,mix(.35,1.,lej));
  hh=(h.x*6.*.0010+h2.x*21.*.00055)*vec2(dFdx(u),dFdy(u))*medio*lej; gHebra=normalize(vOjo+vec3(1e-5));
  bas*=mix(.42,1.55,smoothstep(.28,.74,H))*mix(.70,1.12,v); rug=.62; espec=.35; float e=abs(2.*u-1.); gAlfa=smoothstep(.10,.34,H+.74-1.02*e*e*e-.80*smoothstep(.40,1.,v)*(.55+.45*e)-(1.-lej)*.12); }
 else if(mt==1){ vec4 p=r4(vec3(q.x*430.,q.y*60.,q.z*430.)); gr=p.xyz*vec3(430.,60.,430.)*.00028; bas*=.70+1.7*p.w*p.w; rug+=.12*(p.w-.5); espec=1.;
${PIELES_REAL} }
 else if(mt==2||mt==3){ // lana y lino: caída, arrugas, hilo irregular, cenefas, desgaste y barro
  vec4 w=r4(q*9.), a=r4(vec3(q.x*21.,q.y*5.5,q.z*21.)+w.xyz*.35), g=r4(vec3(q.x*62.,q.y*31.,q.z*62.)); gm=a.xyz*vec3(21.,5.5,21.)*.0052+g.xyz*vec3(62.,31.,62.)*.00085;
  bas*=mix((.70+.50*a.w+.12*g.w)*(.90+.22*w.w),.95+.12*a.w,uSangre<0.?.7:0.); espec=.5; float hilo=.5;
  #if DETALLE>1
  float tr=clamp(1.7-pie*1400.,0.,1.), tm=clamp(1.6-pie*420.,0.,1.); vec2 s=vec2(q.y,q.x+q.z)*1500.; vec4 h1=r4(vec3(q.x*30.,q.y*560.,q.z*30.)), h2=r4(vec3(q.x*620.,q.y*26.,q.z*620.)); hilo=h1.w;
  gr=tr*.15*vec3(sin(s.x)*cos(s.y),cos(s.x)*sin(s.y),sin(s.x)*cos(s.y))+h1.xyz*vec3(30.,560.,30.)*.00016+h2.xyz*vec3(620.,26.,620.)*.00012; bas*=(1.-.12*tr*(1.-sin(s.x)*sin(s.y)))*(1.+tm*(.30*(h1.w-.5)+.26*(h2.w-.5)));
  #endif
  float br=0., gas=smoothstep(.78,.40,g.w*.55+hilo*.45); // hilo de la cenefa, gastado
  if(vOjo.x<.9){ if(mt==2){ float f=clamp(1.6-pie*260.,0.,1.);
    if(q.y<.60){ float an=atan(q.x,q.z)*.21/.036; vec2 e=vec2(fract(an)*6.,(q.y-.523)/.0062); float in1=step(0.,e.y)*step(e.y,5.); vec2 k=floor(e); float g1=(k.y>3.5||k.y<.5)?1.:(k.x<.5||(k.x>3.5&&k.x<4.5&&k.y>1.5)||(k.y<2.5&&k.y>1.5&&k.x>1.5&&k.x<4.5))?1.:0.; br=in1*mix(.55,g1,f); br=max(br,smoothstep(.0022,.0012,abs(q.y-.564))); }
    vec3 es=(q-vec3(0.,1.556,.040))/vec3(.092,.098,.098); float de=(length(es)-1.)*.095, tm2=(abs(q.x)-${f4(HO[0])})*${f4(DB.x)}+(q.y-${f4(HO[1])})*${f4(DB.y)}, an2=abs(q.x)>.2?atan(q.z,q.y-1.30)*9.:atan(es.x,es.z)*11.; float u=q.y>1.36&&abs(q.x)<.19?(de-.0025)/.0125:abs(q.x)>.2?(tm2-.126)/.017:-1.; // cuello y mangas: triángulos entre dos listas
    if(u>0.&&u<1.){ float tri=step(abs(fract(an2)-.5)*2.,1.-clamp((u-.2)/.6,0.,1.)); br=max(br,(u<.16||u>.84)?1.:mix(.5,tri,f)); } }
   if(mt==3&&uZig>.5&&q.z<.06){ // zeira: bandas de zigzags, rombos y escalones tejidas en el manto
     float aZ=atan(q.x,-q.z+.02)*3.6,vY=q.y/.165,fi=floor(vY),fy=fract(vY),fx=fract(aZ*mix(2.,3.,mod(fi,2.)))-.5,fz=clamp(1.7-pie*110.,0.,1.); float d3=mod(fi,3.)<.5?step(abs(abs(fx)*1.2-fy*1.0+.25),.11)+step(abs(abs(fx)*1.2-fy*1.0-.05),.05):mod(fi,3.)<1.5?step(abs(fx)*1.5+abs(fy-.5),.36)-step(abs(fx)*1.5+abs(fy-.5),.17):step(abs(fy-.25-.5*step(0.,fx)),.10)+step(abs(fx),.035)*step(.25,fy)*step(fy,.75); d3=clamp(d3,0.,1.); float li=step(fy,.045)+step(.955,fy); vec3 cA=vec3(.60,.49,.29),cB=vec3(.30,.060,.028); bas=mix(bas,(mod(fi,2.)<.5?cA:cB)*(.62+.6*g.w),mix(.34,d3,fz)*.92*smoothstep(.85,.45,g.w*.5+hilo*.5)); bas=mix(bas,cA*(.6+.6*g.w),li*.85*fz); }
   else if(mt==3&&q.y<.47&&q.z<.03) br=max(smoothstep(.006,.004,abs(q.y-.400)),smoothstep(.0035,.002,abs(q.y-.424))); }
  bas=mix(bas,vec3(.70,.54,.29)*(.62+.6*g.w),br*.88*gas); float cui=vOjo.x>.9||uSangre<0.?0.:1., suc=cui*smoothstep(.52,.80,w.w*.44+g.w*.20+a.w*.10+.34*(1.-smoothstep(.36,.95,q.y))); bas=mix(bas,POLVO*(.75+.6*g.w),suc*.62); rug+=.05*suc;
${TELA_REAL} }

 #ifdef LANA
 else if(mt==4&&vOjo.x>.002&&vOjo.x<.1){ // vellón: hebras rizadas alrededor de cada vedija, grasa y paja en los huecos
  vec4 a=r4(q*26.), c=c4(q*120.+a.xyz*1.1), h=r4(q*210.+a.xyz*3.), g=r4(q*70.); gm=c.xyz*(120.*.00042)+g.xyz*(70.*.0010); gr=h.xyz*(210.*.00030); float ho=vCol.a; bas=uPal[1]*vCol.rgb*(.50+.62*c.w)*(.70+.62*h.w)*mix(vec3(.62,.52,.42),vec3(1.12),smoothstep(.35,.95,ho)); bas=mix(bas,bas*vec3(.62,.50,.36),smoothstep(.52,.76,a.w)*.7); rug=.92; espec=.35; }
 #endif
 else if(mt==4){ // cuero: grano cuarteado, brillo de uso y roce
  vec4 c=c4(q*150.), s=r4(q*34.); gr=c.xyz*(150.*.00013); gm=s.xyz*(34.*.0011); float gri=1.-c.w; bas*=(.62+.60*s.w)*(1.-.28*gri); rug+=.16*gri-.14*smoothstep(.5,.8,s.w);
  #if DETALLE>1
  vec4 d=c4(q*420.+3.), e=r4(q*390.); gr+=d.xyz*(420.*.00004)+e.xyz*(390.*.00008); bas*=(.84+.20*d.w)*(.92+.16*e.w); rug+=.12*(e.w-.5);
  #endif
  bas=mix(bas,bas*1.9+vec3(.03,.018,.008),smoothstep(.62,.85,s.w)*.35*c.w); }
 else if(mt==5||mt==9){ // bronce batido: golpes de martillo, abolladuras, arañazos, pátina en los huecos
  vec4 m=r4(q*19.), c=c4(q*46.); float ho=mt==9?.7:1., hueco=1.-vCol.a; gm=m.xyz*(19.*.0012*ho); gr=c.xyz*(46.*.00034*ho); float s2=m.w;
  #if DETALLE>1
  vec4 s=r4(q*110.), l=r4(vec3(q.x*11.+q.y*7.,(q.y-q.x*.7+q.z*.4)*210.,q.z*11.)), l2=r4(vec3(q.x*9.-q.y*8.,(q.y+q.x*.9-q.z*.3)*170.,q.z*9.)+5.); s2=s.w; gr+=s.xyz*(110.*.00012); float ra=max(smoothstep(.80,.90,l.w),smoothstep(.82,.92,l2.w))*cerca; bas*=1.+.5*ra; rug+=.16*ra+.05*(l.w-.5);
  #endif
  float pat=smoothstep(.40,.95,hueco*1.6+m.w*.42+.18*s2-(mt==9?.18:0.)); bas=mix(bas*(.80+.36*m.w)*(.90+.14*c.w),mix(vec3(.040,.040,.030),vec3(.070,.105,.082),smoothstep(.5,.75,s2)*step(4.5,float(mt))*(mt==5?1.:.3)),pat*(mt==5?.72:.5)); rug=mix(rug+.12*(s2-.42)+.10*(.5-m.w),.74,pat); met=mix(met,.35,pat);
  if(mt==9&&q.z>.0752&&abs(q.y)<.02){ gHoja=1.; // hoja: cuerpo mate con acanaladuras y huellas de martillo, filo claro recién afilado, mellas
   float filo=smoothstep(1.10,1.19,vCol.r), ax=abs(q.x); vec4 z=r4(vec3(q.x*380.,q.y*380.,q.z*9.)), n=r4(vec3(q.x*60.,q.y*60.,q.z*30.)), h=c4(vec3(q.x*70.,q.y*70.,q.z*52.)); float can=smoothstep(.0016,.0,abs(ax-.0066))+.7*smoothstep(.0012,.0,abs(ax-.0100)), mel=smoothstep(.70,.86,r4(vec3(sign(q.x)*3.,q.x*60.,q.z*95.)).w)*filo;
   gr=z.xyz*vec3(380.,380.,9.)*.00007*(1.-.6*filo)+h.xyz*vec3(70.,70.,52.)*.00016*(1.-filo); gm=vec3(sign(q.x)*(smoothstep(.0,.0016,ax-.0066)-smoothstep(-.0016,.0,ax-.0066))*can*.35,0.,0.)+n.xyz*vec3(60.,60.,30.)*.0005;
   vec3 cla=mix(bas,vec3(.66,.60,.50),.70); float man=smoothstep(.48,.72,n.w*.6+z.w*.25+h.w*.15); bas=mix(cla*(.42+.72*z.w),vec3(.075,.068,.055),man*.60)*(1.-.62*can); bas=mix(bas,vec3(.96,.92,.82),filo*.9)*(1.-.6*mel); rug=mix(.30+.20*(z.w-.5)+.22*man+.10*can,.15+.3*mel,filo); met=mix(.94-.25*man,1.,filo);
   #ifdef REAL
   bas=mix(vec3(.84,.67,.43)*(.78+.30*z.w),vec3(.12,.10,.065),man*.14+can*.55); bas=mix(bas,vec3(.97,.90,.76),filo*.9)*(1.-.30*mel); rug=mix(.23+.18*(z.w-.5)+.14*man+.12*can,.11+.2*mel,filo); met=1.;
   #endif
  } }
 else if(mt==7){ // colmillo: vetas, grietas finas y amarilleo
  vec4 s=r4(vec3(q.x*300.,q.y*60.,q.z*300.)), c=c4(vec3(q.x*120.,q.y*34.,q.z*120.)), n=r4(q*40.); gr=s.xyz*vec3(300.,60.,300.)*.00014+c.xyz*vec3(120.,34.,120.)*.00014; bas*=mix(vec3(.50,.40,.28),vec3(.92,.86,.74),n.w*.55+c.w*.45)*(.75+.4*s.w); rug+=.16-.14*c.w; }
 else if(mt==8){ float id,den,i2,d2; float al=escama(q,id,den); id=mix(.5,id,clamp(1.8-pie*230.,.08,1.)); float k=clamp(1.5-pie*130.,0.,1.); hh=k*vec2(escama(q+qx,i2,d2)-al,escama(q+qy,i2,d2)-al); hh=clamp(hh,-pie*1.6,pie*1.6)*cerca; vec4 c=r4(q*70.); float pat=smoothstep(.45,.95,n3(q*24.)*.6+id*.45+.5*(1.-vCol.a));
  bas=mix(bas*(.55+.75*id)*(.85+.3*c.w),mix(vec3(.040,.040,.032),vec3(.060,.095,.075),c.w),pat*.60)*mix(1.,mix(.16,1.,den),k); gr=c.xyz*(70.*.00028); rug=mix(rug+.16*id+.14*(c.w-.5),.72,pat); met=mix(met,.5,pat); }
`;
const PIEL = /* glsl */`
// La piel deja pasar algo de luz: la sombra propia se suaviza y se tiñe de rojo.
void RE_Direct_Piel(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
 vec3 esp=reflectedLight.directSpecular; RE_Direct_Physical(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); reflectedLight.directSpecular=mix(esp,reflectedLight.directSpecular,gEspec);
${LUZ_PIEL} if(vMat<.5){ float nl=dot(geometryNormal,directLight.direction); vec3 k=vec3(.34,.18,.12), w=clamp((nl+k)/(1.+k),0.,1.); w=w*w*(1.+k*.5); reflectedLight.directDiffuse+=max(w-clamp(nl,0.,1.),0.)*directLight.color*BRDF_Lambert(material.diffuseColor)*.85; }
 else if(vMat<1.5){ float gh=dot(gHebra,gHebra); if(gh>.5){ vec3 hv=normalize(directLight.direction+geometryViewDir); float th=dot(gHebra,hv), s1=pow(max(1.-th*th,0.),42.), th2=th+.12, s2=pow(max(1.-th2*th2,0.),11.); float nl=clamp(dot(geometryNormal,directLight.direction)*.7+.3,0.,1.); reflectedLight.directSpecular+=directLight.color*nl*(s1*.035+s2*.30*material.diffuseColor); } }
 else
 #endif
 if(vMat>1.5&&vMat<3.5){ float b=1.-clamp(dot(geometryNormal,geometryViewDir),0.,1.); reflectedLight.directDiffuse+=b*b*b*.35*clamp(dot(geometryNormal,directLight.direction)*.6+.4,0.,1.)*directLight.color*BRDF_Lambert(material.diffuseColor); }
}
#undef RE_Direct
#define RE_Direct RE_Direct_Piel
`;

// La hierba moly tiene sus colores, la lleve quien la lleve
let MOLY = null;
export const matMoly = () => (MOLY ||= materialPersonaje({ paleta: { 1: '#0b0908', 4: '#4f7a2a', 7: '#f4f1e6', 9: '#e6c04e' }, detalle: true, manchas: -1 }));
export function materialPersonaje({ paleta = {}, detalle = true, manchas = 0, lana = false } = {}) {
  const pal = COL.map((c, i) => new THREE.Color(paleta[i] || c)); { const p = pal[0], l = p.r * 0.2126 + p.g * 0.7152 + p.b * 0.0722; p.lerp(new THREE.Color(l, l, l), 0.30).multiplyScalar(1.12); } // tez morena, no anaranjada
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 1, envMapIntensity: 1 });
  const niv = detalle === false ? 0 : detalle === true ? 2 : detalle; m.defines = { DETALLE: niv }; if (lana) m.defines.LANA = 1; if (GENTE.on) m.defines.REAL = ''; m.alphaToCoverage = niv > 0;
  const luces = { uLuzP: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uLuzC: { value: [new THREE.Vector3(), new THREE.Vector3()] } };
  const u = { ...luces, uPal: { value: pal }, uRM: { value: RM.map((r) => new THREE.Vector2(...r)) }, uSangre: { value: manchas }, uFlash: { value: 0 }, uTiempo: uGlobal.uTiempo, uDetalle: uGlobal.uDetalle, uBorde: uGlobal.uBorde, uRelleno: uGlobal.uRelleno, uRuido, uCel, uBlason, uPielR, uPielC, uPielE, uEsc: { value: 0 }, uZig: { value: 0 }, uArt: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uFalda: { value: new THREE.Vector4() } };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, uMundoRef);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aColor; attribute vec4 aMat; attribute vec2 aUv; varying vec2 vPiel; varying vec4 vCol; varying float vMat; varying vec3 vRest; varying vec3 vMunP; varying vec3 vOjo;\n' + ART_PARS)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vMunP=(modelMatrix*vec4(transformed,1.)).xyz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vCol=vec4(aColor.rgb*1.992,aColor.a); vMat=aMat.x; vOjo=aMat.x>.5&&aMat.x<1.5?hebra:aMat.yzw/255.; vRest=position; vPiel=aUv;')
      .replace('#include <skinnormal_vertex>', ART_NORMAL).replace('#include <skinning_vertex>', ART_POSICION)
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n vec3 hebra=aMat.yzw/127.5-1.;\n#ifdef USE_SKINNING\n hebra=(skinMatrix*vec4(hebra,0.)).xyz;\n#endif\n hebra=normalMatrix*hebra;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${CUEVA} uniform sampler2D uBlason,uPielR,uPielC; uniform vec2 uPielE; varying highp vec2 vPiel; uniform float uEsc,uZig; uniform vec3 uPal[10]; uniform vec2 uRM[10]; uniform float uSangre,uFlash,uTiempo,uDetalle,uBorde,uRelleno; varying vec4 vCol; varying float vMat; varying highp vec3 vRest; varying vec3 vMunP; varying vec3 vOjo; float gEspec=1.,gHoja=0.,gAlfa=1.,gOre=0.,gOjo=1.,gPelo=1.;\n#ifdef REAL\n varying vec3 vVol;\n#endif\n vec3 gHebra=vec3(0.); uniform vec3 uLuzP[2],uLuzC[2],uDinP[3],uDinC[3];\n${RUIDO}`)
      .replace('#include <color_fragment>', `${PATRON}
        float sg=smoothstep(.62-.3*uSangre,.70-.3*uSangre,n3(q*14.)*.7+n3(q*47.)*.3)*step(.01,uSangre)*(mt>9?.35:1.); bas=mix(bas,vec3(.055,.004,.003),sg*.9); rug=mix(rug,.28,sg);
        diffuseColor.rgb=bas; gEspec=espec;
        #if DETALLE>0
        diffuseColor.a=vMat>.5&&vMat<1.5?gAlfa:1.;
        #endif`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${PIEL}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rug,.06,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
      .replace('#include <normal_fragment_maps>', `#if DETALLE>0
        { vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition); vec3 gt=gr*cerca+gm*medio; float hx=dot(gt,qx)+hh.x,hy=dot(gt,qy)+hh.y; vec3 r1=cross(dpy,normal),r2=cross(normal,dpx); float det=dot(dpx,r1); normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2)*1.3); }
        #endif`)
      .replace('#include <lights_fragment_end>', `{ IncidentLight hz; hz.visible=true; irradiance*=uRelleno; float kC=enCueva(vMunP); reflectedLight.directDiffuse*=1.-kC; reflectedLight.directSpecular*=1.-kC; irradiance*=1.-.80*kC; radiance*=1.-.72*kC;
          #ifdef REAL
          irradiance*=mt==0?vec3(1.40,1.29,1.14):vec3(1.34); /* a contraluz la cara se sigue leyendo */
          if(mt==1&&vPiel.x+vPiel.y>.002){ radiance*=.30; irradiance*=.80; } radiance*=gOjo;
          #endif
          #ifdef USE_ENVMAP
          { vec3 rf=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix); radiance*=mix(1.,mix(.34,1.55,smoothstep(-.35,.30,rf.y)),metalnessFactor); } // el suelo oscuro y el cielo claro dibujan la forma del metal
          radiance=mix(radiance,vec3(dot(radiance,vec3(.45,.40,.15)))*vec3(1.20,1.,.68)*1.6,gHoja*.72); // la hoja pulida destella más clara que el resto
          radiance*=1.+(uRelleno-1.)*1.1; // de noche el metal también recoge el cielo encendido
          #endif
          for(int i=0;i<2;i++){ if(uLuzC[i].r<=0.) continue; vec3 dp=uLuzP[i]-vMunP; hz.direction=normalize((viewMatrix*vec4(dp,0.)).xyz); hz.color=uLuzC[i]*PI*(.9+.12*sin(uTiempo*9.+uLuzP[i].x)); RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); irradiance+=uLuzC[i]*.30; }
          for(int i=0;i<3;i++){ if(uDinC[i].r<=0.) continue; vec3 dp=uDinP[i]-vMunP; float d2=dot(dp,dp); hz.direction=normalize((viewMatrix*vec4(dp,0.)).xyz); hz.color=uDinC[i]*PI/(1.+d2*.55)*clamp(1.-d2/196.,0.,1.); RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); } }
        #include <lights_fragment_end>`)
      .replace('#include <aomap_fragment>', `float ao=vCol.a;\n#ifdef REAL\n reflectedLight.indirectDiffuse*=mt==0?pow(vec3(max(ao,.06)),vec3(.55,.76,.86)):vec3(ao);\n#else\n reflectedLight.indirectDiffuse*=ao;\n#endif\n reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(1.,ao,.55); reflectedLight.directSpecular*=mix(1.,ao,.75);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.,.72,.4)*uFlash;\n { float bo=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.); vec3 nw=inverseTransformDirection(normal,viewMatrix); totalEmissiveRadiance+=vec3(.046,.060,.086)*bo*bo*bo*(.35+.65*clamp(nw.y*.7+.5,0.,1.))*uBorde*vCol.a*smoothstep(1.2,3.,length(vViewPosition)); }');
  };
  m.customProgramCacheKey = () => 'personaje' + niv + (lana ? 'l' : '');
  return m;
}

// ------------------------------------------------------------------ vestuario
const cara = (k, ...o) => ['cabeza_' + k, 'ojos_' + k, 'cejas_' + k, ...o.map((n) => n + '_' + k)], CUERPO = ['brazos', 'piernas', 'sandalias', 'tunica'], TRACIO = ['brazos', 'piernas', 'botas', 'tunica'], HOPLITA = ['cinturon', 'tiras', 'munequeras', 'grebas', 'correas'];
export const VESTUARIO = {
  // Griegos: nombres homéricos, caras inventadas
  odiseo: { piezas: [...CUERPO, ...cara('a', 'pelo', 'barba'), 'cinta', 'coraza_placas', 'tahali', 'vaina', 'contera', 'fibulas', ...HOPLITA, 'capa'], paleta: { 0: '#ab7a5b', 1: '#1f130b', 2: '#6e6350', 3: '#4a1026', 4: '#3a241a', 5: '#7a5630', 6: '#5d7061', 9: '#c08a35' } },
  diomedes: { piezas: [...CUERPO, ...cara('b', 'pelo', 'barba'), 'coraza_placas', 'hombreras', ...HOPLITA], paleta: { 0: '#8f5d40', 1: '#120d0b', 2: '#54483a', 5: '#634628' } },
  epeo: { piezas: [...CUERPO, ...cara('c', 'pelo', 'barba'), 'cinturon', 'munequeras'], paleta: { 0: '#ab7858', 1: '#6b635a', 2: '#5e4f3c', 6: '#55656b' } },
  neoptolemo: { piezas: [...CUERPO, ...cara('d', 'pelo'), 'coraza_placas', ...HOPLITA], paleta: { 0: '#b17d5c', 1: '#3a2415', 2: '#6a5d4a', 5: '#74512c', 6: '#5f4a22' } },
  griego: { piezas: [...CUERPO, ...cara('f', 'barba'), 'casco_colmillos', 'casco_colmillos_borde', 'coraza_placas', ...HOPLITA, 'capa'], paleta: { 2: '#8e2318', 3: '#861c13', 5: '#8d6430' }, otro: 'griegoB' },
  griegoB: { piezas: [...CUERPO, ...cara('b', 'barba'), 'casco_colmillos', 'casco_colmillos_borde', 'coraza_placas', 'hombreras', ...HOPLITA], paleta: { 0: '#8b5a3e', 1: '#1a110c', 2: '#a02c1c', 3: '#7d1a12', 5: '#7c5628' } },
  menelao: { piezas: [...CUERPO, ...cara('e', 'pelo', 'barba'), 'coraza_placas', 'hombreras', ...HOPLITA, 'capa'], paleta: { 0: '#b98463', 1: '#43220f', 2: '#7a2418', 3: '#8c1f15', 5: '#a2762f' } },
  comandante: { piezas: [...CUERPO, ...cara('b', 'barba'), 'casco_capitan', 'porta_penacho', 'penacho_capitan', 'coraza_escamas', 'hombreras', ...HOPLITA, 'capa'], paleta: { 0: '#935f43', 1: '#0f0c0b', 2: '#17335f', 3: '#1d4b92', 5: '#c08a2e', 6: '#3f4a4d' } },
  // Troyanos
  guardia: { piezas: [...CUERPO, ...cara('e', 'barba'), 'casco_troyano', 'porta_penacho', 'penacho', 'coraza_escamas', ...HOPLITA], paleta: { 0: '#986548', 2: '#26466f', 3: '#1d3c6c' }, otro: 'guardiaB' },
  guardiaB: { piezas: [...CUERPO, ...cara('f', 'barba'), 'casco_troyano', 'porta_penacho', 'penacho', 'coraza_escamas', ...HOPLITA], paleta: { 0: '#a57150', 1: '#2b1b10', 2: '#2f4c63', 3: '#1a3560' } },
  guardia2: { piezas: [...CUERPO, ...cara('b', 'barba'), 'casco_troyano', 'coraza_escamas', 'hombreras', 'cinturon', 'tiras', 'munequeras', 'correas', 'capa'], paleta: { 0: '#83553b', 2: '#2c4a5e', 3: '#1f3f70' } },
  arquero: { piezas: [...CUERPO, ...cara('f', 'pelo', 'barba'), 'cinturon', 'tiras', 'munequeras', 'capa'], paleta: { 0: '#9d6a4b', 1: '#2a1d15', 2: '#3f5a70', 3: '#22405f' }, otro: 'arqueroB' },
  arqueroB: { piezas: [...CUERPO, ...cara('d', 'pelo', 'barba'), 'cinturon', 'tiras', 'munequeras', 'capa'], paleta: { 0: '#8f5e42', 1: '#17100c', 2: '#46596a', 3: '#28415a' } },
  capitan: { piezas: [...CUERPO, ...cara('c', 'barba'), 'casco_capitan', 'porta_penacho', 'penacho_capitan', 'coraza_placas', 'hombreras', ...HOPLITA, 'capa'], paleta: { 0: '#935f43', 1: '#15100e', 2: '#16294a', 3: '#1f4684', 5: '#8f6a30', 6: '#3f4a4d' } },
  // Cícones de Tracia: pelo rojizo, gorro de zorro, botas altas, manto de dibujos y pelta de media luna
  cicon: { piezas: [...TRACIO, ...cara('b', 'barba'), 'gorro', 'cinturon', 'tiras', 'munequeras', 'capa'], paleta: { 0: '#b07f5f', 1: '#4a2a15', 2: '#8d6a26', 3: '#33402a', 4: '#3c2414' }, otro: 'ciconB', zeira: 1 },
  ciconB: { piezas: [...TRACIO, ...cara('f', 'barba'), 'gorro', 'cinturon', 'tiras', 'munequeras', 'capa'], paleta: { 0: '#a87756', 1: '#5f3b1c', 2: '#5d6132', 3: '#4a2a18', 4: '#3a2618' }, zeira: 1 },
  ciconE: { piezas: [...TRACIO, ...cara('e', 'barba'), 'gorro', 'coraza_escamas', 'cinturon', 'tiras', 'munequeras', 'capa'], paleta: { 0: '#a5734f', 1: '#38200f', 2: '#6d5a24', 3: '#26352a', 4: '#33200f', 8: '#7d6a45' }, otro: 'ciconF', zeira: 1 },
  ciconF: { piezas: [...TRACIO, ...cara('c', 'barba'), 'gorro', 'coraza_escamas', 'hombreras', 'cinturon', 'tiras', 'munequeras'], paleta: { 0: '#b1805e', 1: '#553116', 2: '#8a4f1f', 3: '#33402a', 5: '#7d6236', 8: '#75603c' } },
  ciconA: { piezas: [...TRACIO, ...cara('d', 'barba'), 'gorro', 'cinturon', 'munequeras'], paleta: { 0: '#b58665', 1: '#65401f', 2: '#97823f', 4: '#3b2616' }, otro: 'ciconC' },
  ciconC: { piezas: [...TRACIO, ...cara('e', 'barba'), 'gorro', 'cinturon', 'munequeras', 'capa'], paleta: { 0: '#a87856', 1: '#402513', 2: '#6f7440', 3: '#5a2c1a' }, zeira: 1 },
  eufemo: { piezas: [...TRACIO, ...cara('c', 'barba'), 'casco_capitan', 'porta_penacho', 'penacho_capitan', 'coraza_placas', 'hombreras', 'cinturon', 'tiras', 'munequeras', 'capa'], paleta: { 0: '#a4724f', 1: '#5c3216', 2: '#26402c', 3: '#a9761f', 5: '#b98a3a', 6: '#5a6a5e' } },
  maron: { piezas: [...CUERPO, ...cara('c', 'pelo', 'barba'), 'corona', 'cinturon', 'capa'], paleta: { 0: '#a9795a', 1: '#a8a095', 2: '#c9bfa6', 3: '#cfc6b0', 4: '#7a5a34', 6: '#57666b' } },
  antenor: { piezas: [...CUERPO, ...cara('c', 'pelo', 'barba'), 'cinta', 'cinturon', 'fibulas', 'capa'], paleta: { 0: '#a87a5c', 1: '#cfc8bb', 2: '#2c456c', 3: '#7a2230', 4: '#6a4a2a', 6: '#4c4636', 9: '#c79a3e' }, limpio: true },
  anticlo: { piezas: [...CUERPO, ...cara('e', 'pelo', 'barba'), 'cinturon', 'munequeras', 'grebas'], paleta: { 0: '#a9704f', 1: '#4a2c18', 2: '#7a2a1c', 4: '#4a2f1c', 5: '#74512c' } },
  helicaon: { piezas: [...CUERPO, ...cara('d', 'pelo'), 'cinturon', 'munequeras'], paleta: { 0: '#a87455', 1: '#2a1a10', 2: '#4a6484', 4: '#4a2f1c' } },
  cautivo: { piezas: [...CUERPO, ...cara('d', 'barba'), 'pelo_d'], paleta: { 0: '#a5714f', 1: '#1c120c', 2: '#6f3a28' }, otro: 'cautivoB' },
  cautivoB: { piezas: [...CUERPO, ...cara('e', 'pelo', 'barba')], paleta: { 0: '#8f5d40', 1: '#2a1a10', 2: '#7d4636' } },
  aldeano: { piezas: [...CUERPO, ...cara('f', 'pelo', 'barba'), 'cinturon'], paleta: { 2: '#8a7756' } },
  aldeano2: { piezas: [...CUERPO, ...cara('d', 'pelo'), 'cinturon'], paleta: { 0: '#a87455', 2: '#7a5a34' } },
  // La isla del loto: guardianes de lino y violeta con máscara tallada, compañeros hechizados con guirnalda y lotófagos de paz
  lotero: { piezas: [...CUERPO, ...cara('d', 'pelo'), 'mascara', 'cinturon', 'tiras', 'munequeras', 'capa'], paleta: { 0: '#a8745a', 1: '#1d140f', 2: '#b7a682', 3: '#4b2a63', 4: '#4a2f1c', 7: '#d9ccb4' }, otro: 'loteroB' },
  loteroB: { piezas: [...CUERPO, ...cara('f', 'pelo'), 'mascara', 'cinturon', 'munequeras', 'capa'], paleta: { 0: '#9c6a4c', 1: '#33221a', 2: '#8f7f9c', 3: '#33224a', 4: '#3c2616', 7: '#cfbf9f' } },
  loteroV: { piezas: [...CUERPO, ...cara('b', 'pelo'), 'mascara', 'cinturon', 'tiras', 'munequeras'], paleta: { 0: '#a5714f', 1: '#1a120e', 2: '#7a5c8a', 4: '#4a2f1c', 7: '#d2c3a6' } },
  loteroM: { piezas: [...CUERPO, ...cara('c', 'pelo'), 'mascara', 'coraza_escamas', 'cinturon', 'tiras', 'munequeras', 'capa'], paleta: { 0: '#9f6d4d', 1: '#241812', 2: '#5d4470', 3: '#8f7a4e', 4: '#33201a', 7: '#cbb893', 8: '#8a7a92' } },
  leteo: { piezas: [...CUERPO, ...cara('c', 'pelo'), 'mascara_jefe', 'coraza_escamas', 'hombreras', 'cinturon', 'tiras', 'munequeras', 'grebas', 'correas', 'capa'], paleta: { 0: '#a87455', 1: '#b9b1a6', 2: '#3d2850', 3: '#6a3a86', 4: '#33201a', 5: '#a2762f', 7: '#dccfb6', 8: '#7b5f86' } },
  hechizado: { piezas: [...CUERPO, ...cara('f', 'pelo', 'barba'), 'guirnalda', 'coraza_placas', ...HOPLITA], paleta: { 0: '#a06c4b', 2: '#8e2318', 5: '#8d6430', 7: '#d8cdb8' }, otro: 'hechizadoB' },
  hechizadoB: { piezas: [...CUERPO, ...cara('b', 'pelo', 'barba'), 'guirnalda', 'cinturon', 'tiras', 'munequeras', 'grebas', 'correas'], paleta: { 0: '#8b5a3e', 1: '#1a110c', 2: '#a02c1c', 5: '#7c5628', 7: '#d8cdb8' } },
  lotofago: { piezas: [...CUERPO, ...cara('e', 'pelo', 'barba'), 'guirnalda', 'cinturon'], paleta: { 0: '#ab7858', 1: '#8d857a', 2: '#c9bb99', 4: '#6d4c2c', 7: '#d8cdb8' }, otro: 'lotofagoB' },
  lotofagoB: { piezas: [...CUERPO, ...cara('d', 'pelo'), 'guirnalda', 'cinturon', 'capa'], paleta: { 0: '#a8745a', 1: '#3a2818', 2: '#b89bb0', 3: '#c7b78f', 4: '#5c4026', 7: '#d8cdb8' } },
  brazosPV: { piezas: ['brazos_pv', 'munequeras'], paleta: { 4: '#33221a' } },
  pataPV: { piezas: ['piernas', 'sandalias', 'grebas', 'correas', 'tiras'], paleta: { 0: '#ab7a5b', 2: '#6e6350', 3: '#4a1026', 4: '#3a241a', 5: '#7a5630' }, limpio: true }, // su pierna, para echar abajo una puerta
};

// Emblemas del escudo (ver blasones.js): delfín, estrella, espirales y toro para los griegos; caballo, luna y rosa para Troya
const TRACIA = [8, 9, 10], GRECIA = [0, 1, 0, 2, 3], TROYA = [4, 5, 4, 6];
export const EMBLEMA = { odiseo: [0], diomedes: [3], neoptolemo: [2], menelao: [1], griego: GRECIA, griegoB: GRECIA, capitan: [6], comandante: [7], brazosPV: [0], cicon: TRACIA, ciconE: TRACIA, ciconA: TRACIA, eufemo: [9] };
let turno = 0, turnoE = 0;
export function creaPersonaje(nombre, { detalle = true, sombra = true, Esq = Esqueleto } = {}) {
  const v0 = VESTUARIO[nombre], par = v0.otro ? turno++ : 0, v = par % 2 ? VESTUARIO[v0.otro] : v0, g = geometria(v.piezas), e = new Esq(); e.conCapa = v.piezas.includes('capa'); e.ancho = v.ancho || 0;
  const mat = materialPersonaje({ paleta: v.paleta, detalle, lana: !!v.lana, manchas: v.limpio ? -1 : 0 }), malla = new THREE.SkinnedMesh(g[0], mat); // material propio: cada uno recibe su luz
  if (v0.otro) { const k = 0.86 + 0.28 * ((turno * 0.618) % 1); mat.userData.u.uPal.value[0].multiplyScalar(k); mat.userData.u.uPal.value[2].multiplyScalar(1.7 - k * 0.7); } // nadie es idéntico a otro
  const L = EMBLEMA[nombre] || TROYA; mat.userData.u.uEsc.value = L[turnoE++ % L.length];
  mat.userData.u.uZig.value = v.zeira || 0; malla.castShadow = sombra; // la sombra se dibuja con la malla ligera: no se nota y cuesta la mitad
  malla.onBeforeShadow = (_r, _o, _c, _s, ge) => { malla.userData.ix = ge.index; ge.index = g[nivel < 1 ? 2 : 3].index; }; malla.onAfterShadow = (_r, _o, _c, _s, ge) => { ge.index = malla.userData.ix; }; malla.receiveShadow = true; malla.frustumCulled = true; malla.bindMode = 'detached';
  malla.bind(e.esqueleto, new THREE.Matrix4()); e.art = mat.userData.u.uArt.value; e.falD = mat.userData.u.uFalda.value;
  malla.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.7); malla.computeBoundingSphere = () => {};
  e.raiz.add(malla); let nivel = 0;
  // Nivel 0 a un paso, 1 cerca, 2 a media distancia y 3 de lejos. Con margen para que no salte entre dos.
  const per = { raiz: e.raiz, malla, mat, u: mat.userData.u, esq: e, geo: g, nombre, nivel: 0, pon(n) { if (n !== nivel) { nivel = per.nivel = n; malla.geometry = g[n]; } }, detalle(d, cal) { const L = cal.lod; let n = 0; while (n < 3 && d >= L[n] * (nivel <= n ? 1.08 : 1)) n++; per.pon(n); } };
  return per;
}
