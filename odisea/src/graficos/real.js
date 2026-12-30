// La imagen del juego: materiales fotografiados con relieve, cielo de verdad, sombras de contacto y vegetación con hojas reales.
// Las fotografías se preparan una vez y cada isla se viste con ellas al cargarse. pon(false) devuelve la imagen de antes, para comparar;
// es también lo que se ve si las fotografías no llegan.
import * as THREE from '../../vendor/three.min.js';
import { MOMENTOS } from './cielo.js';
import { VIEJOS, luzNueva } from './luces.js';
import { conNiebla, MATS, SUELTOS, VERDES } from './materiales.js';
import { uGlobal } from '../personajes/modelo.js';
import { GENTE } from '../personajes/gente.js';
import { COMUN, DE, NUEVA, pintaTexturas } from './texturas.js';
import { RECETA } from './recetas.js';
import { azar, TAU } from '../nucleo/mates.js';

const RAIZ = new URL('../../real/', import.meta.url).href;
// textura de siempre: [con qué se viste, metros por repetición, hondura (m), fuerza de la normal, detalle de cerca, cuánto color del tinte se respeta, tono]
const FICHA = {
  sillar: ['sillar', 4.0, 0.070, 1, 0.8], adobe: ['muro', 3.4, 0.030, 1, 0.8], madera: ['madera', 1.6, 0.008, 1.0, 0.6, 0.35, 1.05], losas: ['losas', 4.4, 0.045, 1.1, 1],
  tierra: ['tierra', 3.6, 0.050, 1.0, 0.7], arena: ['arena', 5.0, 0.020, 1.0, 1], paja: ['paja', 1.3, 0.020, 1.0, 0.3], hierba: ['hierba', 2.3, 0.03, 1.0, 0.6], roca: ['roca', 4.2, 0.070, 1.6, 1, 0.8, 0.62], cana: ['paja', 1.7, 0.020, 1.0, 0.3, 0.45, 0.96],
  bronce: ['bronce', 1.0, 0, 1.0, 0.25], tela: ['tela', 1.2, 0, 1.0, 0.2], corteza: ['corteza', 1.3, 0.030, 1.0, 0.6], palmera: ['palmera', 1.3, 0.030, 1.0, 0.6], musgo: ['musgo', 4.0, 0.060, 1.1, 0.8], hojarasca: ['hojarasca', 2.6, 0.035, 1.0, 0.5], verde: ['verde', 2.3, 0.03, 1.0, 0.6],
  queso: ['queso', 1.0, 0.006, 1.0, 0.2], canteria: ['canteria', 3.6, 0.018, 1.0, 0.5], estuco: ['estuco', 3.0, 0.006, 1.0, 0.4], marmol: ['marmol', 2.4, 0, 1.0, 0], plata: ['plata', 1.0, 0, 1.0, 0.2],
};
const DIRECTAS = ['madera', 'arena', 'paja']; // las que se usan tal cual; las demás solo entran en las recetas y luego se sueltan
const imagen = (n) => new Promise((si, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => si(i); i.onerror = () => { if (i.src.startsWith('blob:')) return no(new Error('no llega ' + n)); fetch(RAIZ + n).then((r) => (r.ok ? r.blob() : Promise.reject(new Error('no llega ' + n)))).then((b) => { i.src = URL.createObjectURL(b); }).catch(no); }; i.src = RAIZ + n; });
const suelta = (i, q = {}) => { const t = new THREE.Texture(i); t.flipY = true; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; Object.assign(t, q); t.needsUpdate = true; return t; };
const VS = 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}', pausa = () => new Promise((r) => setTimeout(r));

// El horno: junta las tres fotos de cada material en dos texturas (color y aspereza; normal, altura y rincones) y cuece las recetas
class Cocina {
  constructor(renderer, cal, tactil) { this.r = renderer; this.tam = cal.rango < 1 ? 512 : 1024; this.gordo = renderer.capabilities.maxTextureSize >= 4096; this.tactil = tactil; this.justo = tactil && !(navigator.deviceMemory >= 8); /* móvil con poca memoria: láminas a mitad de tamaño */ this.hechas = {}; this.fotos = {}; this.pide = {}; this.esc = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.esc.add(this.q); this.aniso = Math.min(16, renderer.capabilities.getMaxAnisotropy()); }
  cuece(T, fs, uniforms) { const { r, q } = this, antes = r.getRenderTarget(), tm = r.toneMapping, rt = new THREE.WebGLRenderTarget(T, T, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: this.aniso, depthBuffer: false }); q.material = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false }); r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(rt); r.render(this.esc, this.cam); q.material.dispose(); r.setRenderTarget(antes); r.toneMapping = tm; return rt.texture; }
  // libera lo que ya no usa ninguna isla cargada
  suelta(vivas) { for (const n in this.hechas) if (!vivas.has(n) && !DIRECTAS.includes(n)) { for (const t of Object.values(this.hechas[n])) t.renderTarget?.dispose(); delete this.hechas[n]; } }
  // baja con tiempo las tres imágenes de cada foto
  baja(n) { return this.pide[n] ||= Promise.all(['_c.jpg', '_n.jpg', '_r.jpg'].map((s) => imagen(n + s))).catch((e) => { delete this.pide[n]; throw e; }); }
  async foto(n) {
    if (this.fotos[n]) return; const [c, nr, r] = (await this.baja(n)).map((i) => suelta(i)); if (this.fotos[n]) return; const u = { c: { value: c }, n: { value: nr }, r: { value: r } }, pre = 'varying vec2 vUv; uniform sampler2D c,n,r;', T = this.tactil && !DIRECTAS.includes(n) ? 512 : this.tam;
    this.fotos[n] = { color: this.cuece(T, pre + 'void main(){ vec3 a=texture2D(c,vUv).rgb; a=mix(a/12.92,pow((a+.055)/1.055,vec3(2.4)),step(.04045,a)); gl_FragColor=vec4(sqrt(a),texture2D(r,vUv).r); }', u), normal: this.cuece(T, pre + 'void main(){ vec3 a=texture2D(n,vUv).rgb; gl_FragColor=vec4(a.xy,a.z,mix(.25,1.,texture2D(r,vUv).g)); }', u) }; for (const t of [c, nr, r]) t.dispose(); delete this.pide[n];
  }
  // deja listos esos materiales; avisa(0..1)
  async prepara(nombres, avisa) {
    const falta = [...new Set(nombres)].filter((n) => !this.hechas[n]); if (!falta.length) return; const F = [...new Set(falta.flatMap((n) => RECETA[n]?.fotos || [n]))]; let k = 0; const paso = () => avisa?.(++k / (F.length + falta.length)); await Promise.all(F.map((n) => this.foto(n).then(paso)));
    for (const n of falta) {
      const d = RECETA[n]; if (!d) { this.hechas[n] = this.fotos[n]; paso(); continue; } const { tam } = this, gr = d.T ?? (tam > 512 && (d.k > 0.2 || n === 'hierba' || n === 'verde') ? 1 : 2), T = tam * (!this.gordo || tam > 512 && (this.justo || this.tactil && d.T) ? Math.min(1, gr) : gr), u = { uSem: { value: d.sem }, uPx: { value: 1 / T } }; d.fotos.forEach((f, i) => { u['c' + i] = { value: this.fotos[f].color }; u['n' + i] = { value: this.fotos[f].normal }; });
      const pre = COMUN + 'uniform sampler2D c0,n0,c1,n1; uniform float uPx;' + d.glsl;
      this.hechas[n] = { color: this.cuece(T, pre + 'void main(){ float ao; vec4 c=color(vUv,ao); gl_FragColor=vec4(sqrt(clamp(c.rgb,0.,1.)),c.a); }', u), normal: this.cuece(T, pre + `void main(){ float e=uPx*1.5; vec2 g=vec2(alto(vUv-vec2(e,0.))-alto(vUv+vec2(e,0.)),alto(vUv-vec2(0.,e))-alto(vUv+vec2(0.,e)))/(2.*e)*${d.k.toFixed(4)}+fino(vUv)*.8; vec2 m=g/sqrt(1.+dot(g,g)); float ao; color(vUv,ao); gl_FragColor=vec4(m*.5+.5,clamp(alto(vUv),0.,1.),ao); }`, u) }; paso(); await pausa();
    }
    for (const n in this.fotos) if (!DIRECTAS.includes(n)) { for (const t of Object.values(this.fotos[n])) t.renderTarget?.dispose(); delete this.fotos[n]; } /* ya cocidas dentro de su receta, no hacen falta */
  }
}

// Color y recorte en dos fotos: se juntan sin pasar por transparencias, que se comerían el color del borde
async function lamina(n, renderer, corta = 0) { // corta: cuántos tamaños grandes se dejan fuera (móviles modestos)
  const [c, a] = await Promise.all([imagen(n + '_c.jpg'), imagen(n + '_a.jpg')]), W = c.width, H = c.height, lee = (i) => { const v = document.createElement('canvas'); v.width = W; v.height = H; const g = v.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; }, C = lee(c), A = lee(a); for (let i = 3; i < C.length; i += 4) C[i] = A[i - 3];
  // niveles hechos a mano: cada uno conserva la parte cubierta, para que las copas lejanas no se queden calvas
  const niveles = [{ data: new Uint8Array(C.buffer), width: W, height: H }], cubre = (d, k) => { let s = 0; for (let i = 3; i < d.length; i += 4) if (d[i] * k > 107) s++; return s / (d.length / 4); }, meta = cubre(C, 1); let w = W, h = H, d = niveles[0].data;
  while (w > 1 || h > 1) { const w2 = Math.max(1, w >> 1), h2 = Math.max(1, h >> 1), e = new Uint8Array(w2 * h2 * 4), sx = w / w2, sy = h / h2; for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) for (let c2 = 0; c2 < 4; c2++) { let s = 0; for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) s += d[((y * sy + j) * w + x * sx + i) * 4 + c2]; e[(y * w2 + x) * 4 + c2] = s / (sx * sy); }
    d = e; w = w2; h = h2; const f = new Uint8Array(e); let a0 = 1, a1 = 4; for (let k = 0; k < 9; k++) { const m = (a0 + a1) / 2; if (cubre(f, m) < meta) a0 = m; else a1 = m; } for (let i = 3; i < f.length; i += 4) f[i] = Math.min(255, f[i] * a1); niveles.push({ data: f, width: w, height: h }); }
  niveles.splice(0, corta); const t = new THREE.DataTexture(niveles[0].data, niveles[0].width, niveles[0].height); t.mipmaps = niveles; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.onUpdate = () => { t.mipmaps = []; t.image = { data: null, width: W >> corta, height: H >> corta }; t.onUpdate = null; }; /* ya está en la tarjeta: aquí sobra */ t.needsUpdate = true; return t;
}

// ------------------------------------------------------------------ cielo
const H0 = 48.0, AZ0 = 214.3; // dónde está el sol en la foto
// lo que hay que bajar en cuanto arranca: con eso se viste Troya
const TROYA = ['roca', 'adobe', 'madera', 'tierra', 'arena', 'paja'];
export class Real {
  constructor(J, tactil) { this.J = J; this.on = false; this.listo = false; this.cocina = new Cocina(J.r, J.cal, tactil); this.lam = {}; this.pedidos = {}; for (const n of TROYA) this.cocina.baja(n).catch(() => {}); this.pide('cielo.jpg').catch(() => {}); this.pide('entorno.png').catch(() => {}); this.lamina('matas').catch(() => {}); }
  pide(n) { return this.pedidos[n] ||= imagen(n).catch((e) => { delete this.pedidos[n]; throw e; }); }
  lamina(n) { return this.lam[n] ||= lamina(n, this.J.r, this.J.cal.rango < 1 ? 1 : 0).catch((e) => { delete this.lam[n]; throw e; }); }
  async prepara(avisa) { // cielo y luz; los materiales, en viste()
    const { J } = this, C = J.cielo, [foto, ent, matas] = await Promise.all([this.pide('cielo.jpg'), this.pide('entorno.png'), this.lamina('matas')]); this.matas = matas; avisa?.(0.1);
    C.u.tC.value = suelta(foto, { wrapS: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 }); this.ent = suelta(ent); C.gira = (d) => { C.u.uGiro.value = AZ0 / 360 * TAU - Math.atan2(d.z, d.x); C.u.uAlz.value = Math.log(H0 / 90) / Math.log(Math.asin(d.y) / (Math.PI / 2)); }; C.fotografia = (q) => this.entorno(q);
    this.on = true; await this.viste(J.M, (p) => avisa?.(0.1 + 0.9 * p)); this.fija(); this.listo = true; this.aplica();
  }
  // sin fotografías (se cortó la red a mitad): el juego sigue con la imagen de antes
  renuncia() { const { J } = this; this.on = this.listo = NUEVA.on = GENTE.on = false; for (const m of MATS) { m.userData.real ||= { f: FICHA[m.userData.tex], tono: m.color.getHex(), ns: m.normalScale.x }; this.muda(m); } for (const e of SUELTOS) { e.m.userData.real ||= { suelto: e.tex }; this.muda(e.m); } for (const e of VERDES) { e.m.map = e.map ||= e.hace(); e.real = true; e.m.needsUpdate = true; } for (const n in J.mundos) this.verde(J.mundos[n], []); this.fija(); this.aplica(); J.real = null; }
  // luz del cielo en alto rango, girada para que el sol de la foto caiga donde el del juego
  entorno(q) {
    const { J } = this, C = J.cielo; C.gira(q.dir); const u = { t: { value: this.ent }, g: C.u.uGiro, uAlz: C.u.uAlz, tin: { value: q.tin || new THREE.Color(1, 1, 1) } }, s = new THREE.Scene(), m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 vD; void main(){vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww;}', fragmentShader: 'varying vec3 vD; uniform sampler2D t; uniform vec3 tin; uniform float g,uAlz; void main(){ vec3 d=normalize(vD); float el=asin(clamp(d.y,-1.,1.)); if(el>0.) el=pow(el/1.5707963,uAlz)*1.5707963; vec2 u=vec2(fract((atan(d.z,d.x)+g)/6.2831853),.5+el/3.1415927); vec3 c=textureLod(t,u,0.).rgb; gl_FragColor=vec4((exp2(c*4.0874628)-1.)*tin,1.); }' })); m.frustumCulled = false; s.add(m);
    const pm = new THREE.PMREMGenerator(J.r), t = pm.fromScene(s, 0.015, 0.1, 100).texture; pm.dispose(); m.geometry.dispose(); m.material.dispose(); return t;
  }
  // Viste lo que haya nacido desde la última vez: se cuecen los materiales que falten y cada uno recibe el suyo
  async viste(M, avisa) {
    const usa = (m) => [con(m.userData.tex), ...Object.values(m.userData.nom || {}).map(con)], con = (n) => FICHA[n]?.[0], L = [...MATS].filter((m) => !m.userData.real), S = SUELTOS.filter((e) => !e.m.userData.real), pide = [...L.flatMap(usa), ...S.map((e) => con(e.tex))].filter(Boolean); this.cocina.suelta(new Set([...[...MATS].flatMap(usa), ...pide]));
    const V = [...VERDES].filter((e) => !e.real), lam = [...new Set(V.map((e) => e.a))]; await Promise.all([this.cocina.prepara(pide, avisa), ...lam.map((n) => this.lamina(n).then((t) => { this[n] = t; }))]); for (const e of V) e.real = true;
    for (const m of L) { m.userData.real = { f: FICHA[m.userData.tex], tono: m.color.getHex(), ns: m.normalScale.x }; this.muda(m); } for (const e of S) { e.m.userData.real = { suelto: e.tex }; this.muda(e.m); } this.verde(M, V);
  }
  vieja(n) { const { J } = this; return pintaTexturas(J.r, DE[n] === 'queso' ? J.cal.tex / 2 : J.cal.tex, DE[n] || false, true)[n]; }
  muda(m) { // pone a un material su textura nueva o la de siempre
    const { on } = this, q = m.userData.real, H = this.cocina.hechas; if (q.suelto) { const t = on ? H[FICHA[q.suelto][0]] : this.vieja(q.suelto); m.map = t.color; m.normalMap = t.normal; if (m.emissiveMap) m.emissiveMap = t.color; if (on) m.defines.REAL = ''; else delete m.defines.REAL; m.needsUpdate = true; return; }
    const { f } = q, t = on ? H[f[0]] : this.vieja(m.userData.tex), U = m.userData; m.map = t.color; m.normalMap = t.normal; m.normalScale.setScalar(on ? (q.ns < 0.4 && f[0] === 'paja' ? 0.6 : 1) : q.ns); U.uMira.value.set(f[5] ?? 1, f[0] === 'muro' ? 1 : 0); m.color.setHex(q.tono); if (on && f[6]) m.color.multiplyScalar(f[6]); const p = q.ns < 0.4 ? 0 : f[2]; /* sogas: sin hondura */ U.uRel.value.set(f[1], this.J.cal.rango > 0 ? p : -p, f[3], f[4]);
    if (U.capas) for (const k in U.capas) { const n = U.nom['m' + k.slice(1)], v = on ? H[FICHA[n][0]] : this.vieja(n); U.capas[k].value = k[0] === 'm' ? v.color : v.normal; } if (on) m.defines.REAL = ''; else delete m.defines.REAL; m.needsUpdate = true;
  }
  fija() { for (const m of MATS) m.userData.fijo = true; for (const e of VERDES) if (e.a === 'selva') e.fijo = true; } // lo de Troya se queda siempre
  limpia() { for (const m of MATS) if (!m.userData.fijo) { m.dispose(); MATS.delete(m); } for (const e of VERDES) if (e.a !== 'selva') { e.m.dispose(); VERDES.delete(e); } for (let i = SUELTOS.length; i--;) { SUELTOS[i].m.dispose(); SUELTOS.splice(i, 1); } }
  pon(on) {
    if (on === this.on || on && !this.listo) return; this.on = NUEVA.on = on; const { J } = this;
    for (const m of MATS) if (m.userData.real) this.muda(m); for (const e of SUELTOS) if (e.m.userData.real) this.muda(e.m); for (const n in J.mundos) this.verde(J.mundos[n], VERDES); this.aplica();
  }
  // luz de cada hora, sombras, revelado y gente
  aplica() {
    const { J, on } = this, C = J.cielo;
    for (const n in VIEJOS) MOMENTOS[n] = on ? luzNueva(n, VIEJOS[n]) : VIEJOS[n]; C.prepara(Object.keys(C.entornos)); if (C.momento) C.pon(C.momento);
    const s = C.luz.shadow; if (J.cal.rango > 1) { s.mapSize.setScalar(on ? 4096 : J.cal.sombra); s.map?.dispose(); s.map = null; } s.radius = on ? 1.6 : 2.2; J.im.nueva(on); this.gente(on);
  }
  // personajes: articulaciones, piel, ojos y pelo nuevos, en vivo
  gente(on) { GENTE.on = on; const ve = new Set(); const mira = (m) => { if (m?.userData?.u?.uArt && !ve.has(m)) { ve.add(m); if (on) m.defines.REAL = ''; else delete m.defines.REAL; m.needsUpdate = true; } }; for (const r of [this.J.M.escena, this.J.brazos?.escena]) r?.traverse?.((o) => { if (Array.isArray(o.material)) o.material.forEach(mira); else mira(o.material); }); }
  verde(M, L) {
    const { on } = this; for (const e of L) { const t = on ? this[e.a] : e.map ||= e.hace(); if (!t) continue; e.m.map = t; e.m.needsUpdate = true; }
    if (M.mato0 === undefined) M.mato0 = M.matojos || null; const m = M.mato0; if (on && !M.hierbaN && m?.userData.alt) { M.hierbaN = this.matojos(m.userData); M.raiz.add(M.hierbaN); } if (M.hierbaN) { M.hierbaN.visible = on; m.visible = !on; }
    if (on && M.pajaN === undefined) { M.pajaN = this.flecos(M.T?.aleros); if (M.pajaN) M.raiz.add(M.pajaN); } if (M.pajaN) M.pajaN.visible = on;
  }
  // flecos de paja en los aleros y en cada capa del tejado: manojos de tallos sueltos, para que el borde no sea un corte limpio
  flecos(L) {
    const rg = this.J.cal.rango; if (!rg || !L?.length) return null; const R = azar(77), P = [], N = [], C = [], I = [], nt = rg > 1 ? 13 : 8;
    for (let k = 0; k < nt; k++) { const x = (k + R()) / nt - 0.5, w = R.entre(0.0035, 0.0075), l = R.entre(0.55, 1), dx = R.entre(-0.25, 0.25), z = R.entre(0, 0.030), cz = R.entre(-0.03, 0.05), o = P.length / 3, t = R.entre(0.62, 1.12); for (let j = 0; j <= 2; j++) { const y = j / 2, a = w * (1 - y * 0.6); for (const q of [-1, 1]) { P.push(x * 0.20 + dx * 0.12 * y * y + q * a, y * l, z + cz * y * y); N.push(q * 0.55, 0.1, 1); const s = t * (0.38 + 0.62 * Math.min(1, y * 1.7)); C.push(s, s, s); } } for (let j = 0; j < 2; j++) { const a = o + j * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    const M = [], K = [], X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), v = new THREE.Vector3(), e = 0.004, pt = (r, u, w) => new THREE.Vector3(...r.Pp(Math.max(0, Math.min(1, u)), Math.max(0, Math.min(1, w))));
    const pon = (r, u, w, du, dw, cae, largo) => { const p = pt(r, u, w), a = pt(r, u + du * e, w + dw * e); Y.subVectors(a, p); if (Y.lengthSq() < 1e-10) return; Y.normalize(); v.copy(Y); Y.y -= cae; Y.normalize(); X.crossVectors(Y, Z.set(0, 1, 0)).normalize(); Z.crossVectors(X, Y).normalize(); if (Z.y < 0) { Z.negate(); X.negate(); } X.applyAxisAngle(Z, R.entre(-0.12, 0.12)); Y.crossVectors(Z, X); const l = largo * R.entre(0.75, 1.25), m = new THREE.Matrix4().makeBasis(X.clone(), Y.clone().multiplyScalar(l), Z.clone()); m.setPosition(p.x - v.x * l * 0.45 + Z.x * 0.012, p.y - v.y * l * 0.45 + Z.y * 0.012, p.z - v.z * l * 0.45 + Z.z * 0.012); M.push(m); const b = R.entre(0.72, 1.08); K.push((r.tin[0] + 1.1) * 0.22 * b, (r.tin[1] + 1.0) * 0.170 * b, (r.tin[2] + 0.9) * 0.102 * b); };
    const paso = rg > 1 ? 0.085 : 0.15; for (const r of L) {
      for (const lado of [0, 1]) { const s = lado ? 1 : -1; for (let t = 0; t < r.L; t += paso) { const u = (t + R() * paso) / r.L; pon(r, u, 0.5 + s * 0.468, 0, s, 0.55, 0.30); if (rg > 1) for (const kk of [0.2, 0.4, 0.6, 0.8]) if (R() < 0.62) { const b = Math.min(1, (r.L / 2 - Math.abs(u - 0.5) * r.L) / r.hip); if (1 - kk < b - 0.03) pon(r, u, 0.5 + s * 0.47 * (kk + 0.012), 0, s, 0.05, 0.24); } } for (let t = 0; t < r.A * 2; t += paso) pon(r, lado ? 0.988 : 0.012, 0.5 + ((t + R() * paso) / (r.A * 2) - 0.5) * 0.92, s * 2, 0, 0.55, 0.30); }
    }
    const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide }), M.length); M.forEach((q, i) => m.setMatrixAt(i, q)); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(K), 3); m.material.onBeforeCompile = (h) => conNiebla(h.uniforms); m.receiveShadow = true; m.frustumCulled = false; m.name = 'flecos'; return m;
  }
  // matas de hierba fotografiada en láminas cruzadas, repetidas en rejilla alrededor de quien mira
  matojos({ alt, caja, tonos }) {
    const me = [0, 1, 2].map((i) => tonos[0][i] * 0.45 + tonos[1][i] * 0.45 + tonos[2][i] * 0.1), lu = me[0] * 0.3 + me[1] * 0.6 + me[2] * 0.1, ref = [1.10, 1.044, 0.447], gl = (v) => v.toFixed(3), tin = me.map((v, i) => [0.88, 1.06, 0.54][i] * v / lu / ref[i]), br = Math.pow(lu / 0.320, 0.45), mz = Math.min(1, 0.66 + 0.5 * Math.hypot(tin[0] - 0.88, tin[1] - 1.06, tin[2] - 0.54)); /* la foto, llevada al color que tiene la hierba en cada isla */
    const P = [], N = [], U = [], I = []; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + 0.2, c = Math.cos(a), s = Math.sin(a), o = P.length / 3, inc = 0.10; for (const [x, y] of [[-0.5, 0], [0.5, 0], [-0.5, 1], [0.5, 1]]) { P.push(x * c - s * inc * (y - 0.3), y, x * s + c * inc * (y - 0.3)); N.push(x * c * 0.8, 1, x * s * 0.8); U.push(x + 0.5, y); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const n = [5000, 14000, 30000][this.J.cal.rango], T = 44, R = azar(616), mat = new THREE.MeshStandardMaterial({ map: this.matas, roughness: 0.75, side: THREE.DoubleSide, alphaTest: 0.40, alphaToCoverage: true }), m = new THREE.InstancedMesh(g, mat, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), cel = new Float32Array(n), v = new THREE.Vector3(), s = new THREE.Vector3();
    for (let i = 0; i < n; i++) { const k = R(), t = k < 0.66 ? 0 : k < 0.90 ? 1 : k < 0.95 ? 2 : 3, h = R.entre(0.10, 0.34) * (t > 1 ? 1.5 : 1), w = h * R.entre(1.5, 2.6); cel[i] = t; M.compose(v.set(R() * T, R(), R() * T), q.setFromEuler(e.set(R.entre(-0.12, 0.12), R() * TAU, R.entre(-0.12, 0.12))), s.set(w, h, w)); m.setMatrixAt(i, M); const b = R.entre(0.62, 1.0), ver = R(); m.setColorAt(i, c.setRGB(b * (1.0 - 0.30 * ver), b * (1.02 - 0.10 * ver), b * (0.92 - 0.26 * ver))); }
    g.setAttribute('aCel', new THREE.InstancedBufferAttribute(cel, 1)); const [x0, x1, z0, z1] = caja;
    mat.onBeforeCompile = (h) => { conNiebla(h.uniforms); h.uniforms.uTiempo = uGlobal.uTiempo; h.uniforms.uAlt = { value: alt }; h.uniforms.uCaja = { value: new THREE.Vector4(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0)) };
      h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTiempo; uniform sampler2D uAlt; uniform vec4 uCaja; attribute float aCel; varying float vK;').replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv=vec2((aCel+.004+uv.x*.992)*.25,1.-uv.y);').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalize(normalMatrix*normalize(mat3(instanceMatrix)*vec3(objectNormal.x,0.,objectNormal.z)*1.2+vec3(0.,1.,0.)));').replace('#include <project_vertex>', `
        vec2 b=instanceMatrix[3].xz, cw=floor((cameraPosition.xz-b)/${T}.+.5)*${T}.+b; vec2 ua=(cw-uCaja.xy)*uCaja.zw; vec4 al=texture2D(uAlt,ua); vec2 eA=vec2(.8,0.); float hx=texture2D(uAlt,ua+eA*uCaja.zw).r-al.r,hz=texture2D(uAlt,ua+eA.yx*uCaja.zw).r-al.r; float dd=distance(cw,cameraPosition.xz), es=step(instanceMatrix[3].y,al.g*1.25)*(1.-smoothstep(${(T / 2 - 7).toFixed(1)},${(T / 2 - 0.5).toFixed(1)},dd))*mix(.55,1.,al.g); vK=uv.y;
        vec3 pp=mat3(instanceMatrix)*transformed*es; pp.y+=(pp.x*hx+pp.z*hz)/.8; float vi=sin(uTiempo*1.7+cw.x*.35+cw.y*.27)+.5*sin(uTiempo*4.1+cw.x*1.7+cw.y); pp.xz+=vec2(.045,.02)*vi*uv.y*uv.y; vec4 mvPosition=viewMatrix*vec4(cw.x+pp.x,al.r+pp.y-.015,cw.y+pp.z,1.); gl_Position=projectionMatrix*mvPosition;`).replace('#include <worldpos_vertex>', 'vec4 worldPosition=vec4(cw.x+pp.x,al.r+pp.y,cw.y+pp.z,1.);');
      h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK;').replace('#include <color_fragment>', `#include <color_fragment>\n { float lh=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(diffuseColor.rgb,lh*vec3(${tin.map(gl)})*${gl(br)},${gl(mz)}); } diffuseColor.rgb*=mix(.50,1.10,smoothstep(0.,.55,vK));`).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal=normalize(vNormal); nonPerturbedNormal=normal;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse*=mix(.45,1.,smoothstep(0.,.5,vK));
        #if NUM_DIR_LIGHTS>0
        { float tr=pow(clamp(dot(-geometryViewDir,directionalLights[0].direction)*.5+.5,0.,1.),3.); reflectedLight.directDiffuse+=tr*.16*vK*directionalLights[0].color*diffuseColor.rgb*vec3(.95,1.15,.55); }
        #endif`); };
    m.receiveShadow = true; m.frustumCulled = false; m.name = 'hierbaReal'; mat.customProgramCacheKey = () => 'hierbaReal' + [...tin, br, mz].map(gl); return m;
  }
}
