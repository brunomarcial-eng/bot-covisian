// La versión nueva de la imagen, encendida y apagada en vivo: materiales fotografiados con relieve, cielo de verdad,
// sombras de contacto y vegetación con hojas reales. Mientras no se encienda, el juego es el de siempre.
import * as THREE from '../../vendor/three.min.js';
import { MOMENTOS } from './cielo.js';
import { conNiebla } from './materiales.js';
import { uGlobal } from '../personajes/modelo.js';
import { GENTE } from '../personajes/gente.js';
import { COMUN, DEFS } from './texturas.js';
import { azar, TAU } from '../nucleo/mates.js';

const RAIZ = new URL('../../real/', import.meta.url).href;
// nombre: [archivo, metros por repetición, hondura (m), fuerza de la normal, detalle de cerca, cuánto color del tinte se respeta, tono]
const FICHA = {
  sillar: ['sillar', 4.0, 0.070, 1, 0.8], adobe: ['muro', 3.4, 0.030, 1, 0.8], madera: ['madera', 1.6, 0.008, 1.0, 0.6, 0.35, 1.05], losas: ['losas', 4.4, 0.045, 1.1, 1],
  tierra: ['tierra', 3.6, 0.050, 1.0, 0.7], arena: ['arena', 5.0, 0.020, 1.0, 1], paja: ['paja', 1.3, 0.020, 1.0, 0.3], hierba: ['hierba', 2.3, 0.03, 1.0, 0.6], roca: ['roca', 4.2, 0.070, 1.6, 1, 0.8, 0.62], cana: ['paja', 1.7, 0.020, 1.0, 0.3, 0.45, 0.96],
};
const FOTOS = ['roca', 'adobe', 'madera', 'losas', 'tierra', 'arena', 'paja', 'hierba'];
// Sillares y adobe conservan su despiece de siempre, pero cada piedra es un trozo distinto de roca fotografiada y el
// enlucido que se cae deja ver ladrillos de barro de verdad
const RECETA = {
  sillar: { sem: 3.7, fotos: ['roca', 'arena'], glsl: DEFS.sillar.glsl + `
    vec2 desv(vec2 u,out vec4 b){ b=blo(u); return u*2.+vec2(h1(vec2(b.y,31.),211.),h1(vec2(b.y,47.),211.)); }
    float alto(vec2 u){ vec4 b; vec2 w=desv(u,b); float f=textureLod(n0,w,1.).b; return b.x*(.60+.16*h1(vec2(b.y,1.),97.)+.30*(f-.4))+.10*textureLod(n1,u*3.,1.).b*(1.-b.x); }
    vec4 color(vec2 u,out float ao){ vec4 b; vec2 w=desv(u,b); vec4 c=texture2D(c0,w); c.rgb*=c.rgb; float id=h1(vec2(b.y,2.),97.),i2=h1(vec2(b.y,8.),97.); vec3 t=mix(vec3(.86,.80,.70),vec3(1.08,1.0,.86),id); t=mix(t,vec3(.70,.71,.70),S(.45,.85,i2)*.75); c.rgb*=t*.92; float man=S(.50,.74,fbm(u+.11,3.,4)); c.rgb=mix(c.rgb,c.rgb*vec3(.46,.48,.40),man*.65); vec4 m=texture2D(c1,u*3.); m.rgb*=m.rgb; ao=mix(.16,1.,S(.05,.75,b.x))*mix(.75,1.,texture2D(n0,w).a); return mix(vec4(m.rgb*vec3(.34,.31,.27),.97),c,S(.12,.62,b.x)); }
    vec2 fino(vec2 u){ vec4 b; vec2 w=desv(u,b); return (texture2D(n0,w).xy*2.-1.)*b.x*.85; }`, k: 0.30 },
  muro: { sem: 7.4, fotos: ['adobe', 'tierra'], glsl: DEFS.adobe.glsl + `
    float alto(vec2 u){ float c=caida(u); vec3 l=lad(u); return mix(.72+.24*textureLod(n0,u,1.).b-.12*grie(u),.24+.24*l.x+.16*textureLod(n1,u*2.+l.y*.37,1.).b*l.x,c); }
    vec4 color(vec2 u,out float ao){ float c=caida(u); vec3 l=lad(u); vec4 e=texture2D(c0,u); e.rgb*=e.rgb; e.rgb*=1.-.5*grie(u); float ch=S(.5,.78,fbm(vec2(u.x,u.y*.125+.4),16.,3)); e.rgb*=mix(vec3(1.),vec3(.70,.62,.52),ch*.75); e.rgb=mix(e.rgb,e.rgb*vec3(.66,.58,.48),S(.5,.75,fbm(u+.63,3.,4))*.75); vec4 b=texture2D(c1,u*2.+l.y*.37); b.rgb*=b.rgb; b.rgb*=mix(vec3(.72,.60,.50),vec3(1.12,.94,.80),h1(vec2(l.y,4.),211.))*mix(.38,1.,l.x); float bo=S(.02,.30,abs(fbm(u+.31,4.,5)+.05*fbm(u,30.,2)-.605)*12.); ao=mix(1.,mix(.40,1.,l.x),c)*mix(.62,1.,bo); return mix(e,b,c); }
    vec2 fino(vec2 u){ float c=caida(u); vec3 l=lad(u); return mix((texture2D(n0,u).xy*2.-1.)*1.3,(texture2D(n1,u*2.+l.y*.37).xy*2.-1.)*l.x*.7,c); }`, k: 0.16 },
};
const imagen = (n) => new Promise((si, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => si(i); i.onerror = () => { if (i.src.startsWith('blob:')) return no(new Error('no llega ' + n)); fetch(RAIZ + n).then((r) => (r.ok ? r.blob() : Promise.reject(new Error('no llega ' + n)))).then((b) => { i.src = URL.createObjectURL(b); }).catch(no); }; i.src = RAIZ + n; });
const suelta = (i, q = {}) => { const t = new THREE.Texture(i); t.flipY = true; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; Object.assign(t, q); t.needsUpdate = true; return t; };
const VS = 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}';

// Junta las tres fotos de cada material en dos texturas: color y aspereza; normal, altura y rincones
async function hornea(renderer, tam, avisa) {
  const sal = {}, esc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; esc.add(q); const aniso = Math.min(16, renderer.capabilities.getMaxAnisotropy()); let k = 0; const nombres = FOTOS;
  await Promise.all(nombres.map(async (n) => {
    const [c, nr, r] = (await Promise.all(['_c.jpg', '_n.jpg', '_r.jpg'].map((s) => imagen(n + s)))).map((i) => suelta(i)), u = { c: { value: c }, n: { value: nr }, r: { value: r } }, antes = renderer.getRenderTarget();
    const hacer = (fs) => { const rt = new THREE.WebGLRenderTarget(tam, tam, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: aniso, depthBuffer: false }); q.material = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 vUv; uniform sampler2D c,n,r;' + fs, uniforms: u, depthTest: false, depthWrite: false }); renderer.setRenderTarget(rt); renderer.render(esc, cam); q.material.dispose(); return rt.texture; };
    sal[n] = { color: hacer('void main(){ vec3 a=texture2D(c,vUv).rgb; a=mix(a/12.92,pow((a+.055)/1.055,vec3(2.4)),step(.04045,a)); gl_FragColor=vec4(sqrt(a),texture2D(r,vUv).r); }'), normal: hacer('void main(){ vec3 a=texture2D(n,vUv).rgb; gl_FragColor=vec4(a.xy,a.z,mix(.25,1.,texture2D(r,vUv).g)); }') };
    renderer.setRenderTarget(antes); for (const t of [c, nr, r]) t.dispose(); avisa?.(++k / nombres.length);
  }));
  for (const [n, d] of Object.entries(RECETA)) {
    const T = tam > 512 && renderer.capabilities.maxTextureSize >= 4096 ? tam * 2 : tam, antes = renderer.getRenderTarget(), u = { uSem: { value: d.sem }, uPx: { value: 1 / T } }; d.fotos.forEach((f, i) => { u['c' + i] = { value: sal[f].color }; u['n' + i] = { value: sal[f].normal }; });
    const hacer = (fs) => { const rt = new THREE.WebGLRenderTarget(T, T, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: aniso, depthBuffer: false }); q.material = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: COMUN + 'uniform sampler2D c0,n0,c1,n1; uniform float uPx;' + d.glsl + fs, uniforms: u, depthTest: false, depthWrite: false }); renderer.setRenderTarget(rt); renderer.render(esc, cam); q.material.dispose(); return rt.texture; };
    sal[n] = { color: hacer('void main(){ float ao; vec4 c=color(vUv,ao); gl_FragColor=vec4(sqrt(clamp(c.rgb,0.,1.)),c.a); }'), normal: hacer(`void main(){ float e=uPx*1.5; vec2 g=vec2(alto(vUv-vec2(e,0.))-alto(vUv+vec2(e,0.)),alto(vUv-vec2(0.,e))-alto(vUv+vec2(0.,e)))/(2.*e)*${(d.k / 4).toFixed(4)}+fino(vUv)*.8; vec2 m=g/sqrt(1.+dot(g,g)); float ao; color(vUv,ao); gl_FragColor=vec4(m*.5+.5,clamp(alto(vUv),0.,1.),ao); }`) }; renderer.setRenderTarget(antes);
  }
  q.geometry.dispose(); return sal;
}

// Color y recorte en dos fotos: se juntan sin pasar por transparencias, que se comerían el color del borde
async function lamina(n, renderer) {
  const [c, a] = await Promise.all([imagen(n + '_c.jpg'), imagen(n + '_a.jpg')]), W = c.width, H = c.height, lee = (i) => { const v = document.createElement('canvas'); v.width = W; v.height = H; const g = v.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; }, C = lee(c), A = lee(a); for (let i = 3; i < C.length; i += 4) C[i] = A[i - 3];
  // niveles hechos a mano: cada uno conserva la parte cubierta, para que las copas lejanas no se queden calvas
  const niveles = [{ data: new Uint8Array(C.buffer), width: W, height: H }], cubre = (d, k) => { let s = 0; for (let i = 3; i < d.length; i += 4) if (d[i] * k > 107) s++; return s / (d.length / 4); }, meta = cubre(C, 1); let w = W, h = H, d = niveles[0].data;
  while (w > 1 || h > 1) { const w2 = Math.max(1, w >> 1), h2 = Math.max(1, h >> 1), e = new Uint8Array(w2 * h2 * 4), sx = w / w2, sy = h / h2; for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) for (let c2 = 0; c2 < 4; c2++) { let s = 0; for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) s += d[((y * sy + j) * w + x * sx + i) * 4 + c2]; e[(y * w2 + x) * 4 + c2] = s / (sx * sy); }
    d = e; w = w2; h = h2; const f = new Uint8Array(e); let a0 = 1, a1 = 4; for (let k = 0; k < 9; k++) { const m = (a0 + a1) / 2; if (cubre(f, m) < meta) a0 = m; else a1 = m; } for (let i = 3; i < f.length; i += 4) f[i] = Math.min(255, f[i] * a1); niveles.push({ data: f, width: w, height: h }); }
  const t = new THREE.DataTexture(niveles[0].data, W, H); t.mipmaps = niveles; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
}

// ------------------------------------------------------------------ cielo
const H0 = 48.0, AZ0 = 214.3; // dónde está el sol en la foto
const CIELO_FS = `varying vec3 vD; uniform sampler2D tC; uniform vec3 uDir; uniform float uGiro,uAlz; void main(){ vec3 d=normalize(vD); float az=atan(d.z,d.x)+uGiro, el=asin(clamp(d.y,-1.,1.)); float e2=el>0.?pow(el/1.5707963,uAlz)*1.5707963:el*.25;
   vec2 u=vec2(az/6.2831853,1.-(.5-e2/3.1415927)/.53); vec2 gx=dFdx(u),gy=dFdy(u); gx.x-=floor(gx.x+.5); gy.x-=floor(gy.x+.5); vec3 c=textureGrad(tC,u,gx,gy).rgb; c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); c=c*1.2+4.2*pow(c,vec3(8.)); float lz=dot(c,vec3(.25,.6,.15)); c=mix(vec3(lz),c,.74)*vec3(1.06,1.10,1.0); c=mix(c,vec3(.66,.76,.88),.16+.34*exp(-max(d.y,0.)*7.)); c*=1.12;
   float m=max(dot(d,uDir),0.); c+=vec3(1.,.93,.82)*(pow(m,900.)*5.+smoothstep(.99965,.99985,m)*26.); gl_FragColor=vec4(c,1.); }`;

export class Real {
  constructor(J) { this.J = J; this.on = false; this.listo = false; }
  async prepara(avisa) {
    if (this.listo) return; const { J } = this, r = J.r, tam = J.cal.rango < 1 ? 512 : 1024;
    const [mats, hojas, matas, foto, ent] = await Promise.all([hornea(r, tam, (p) => avisa?.(p * 0.7)), lamina('hojas', r), lamina('matas', r), imagen('cielo.jpg'), imagen('entorno.png')]);
    this.mats = mats; this.hojas = hojas; this.matas = matas; this.foto = suelta(foto, { wrapS: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 });
    this.uCie = { tC: { value: this.foto }, uDir: J.cielo.u.uDir, uGiro: { value: 0 }, uAlz: { value: 1 } }; this.matCielo = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: this.uCie, vertexShader: J.cielo.malla.material.vertexShader, fragmentShader: CIELO_FS });
    this.entorno(ent); this.mundo(J.M); this.listo = true; avisa?.(1);
  }
  // luz del cielo en alto rango, girada para que el sol de la foto caiga donde el del juego
  entorno(img) {
    const { J } = this, q = MOMENTOS.egeo, d = q.dir, az = Math.atan2(d.z, d.x), el = Math.asin(d.y); this.uCie.uGiro.value = AZ0 / 360 * TAU - az; this.uCie.uAlz.value = Math.log(H0 / 90) / Math.log(el / (Math.PI / 2));
    const t = suelta(img), s = new THREE.Scene(), m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: { value: t }, g: this.uCie.uGiro, uAlz: this.uCie.uAlz }, vertexShader: 'varying vec3 vD; void main(){vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww;}', fragmentShader: 'varying vec3 vD; uniform sampler2D t; uniform float g,uAlz; void main(){ vec3 d=normalize(vD); float el=asin(clamp(d.y,-1.,1.)); if(el>0.) el=pow(el/1.5707963,uAlz)*1.5707963; vec2 u=vec2(fract((atan(d.z,d.x)+g)/6.2831853),.5+el/3.1415927); vec3 c=textureLod(t,u,0.).rgb; gl_FragColor=vec4(exp2(c*4.0874628)-1.,1.); }' })); m.frustumCulled = false; s.add(m);
    const pm = new THREE.PMREMGenerator(J.r); this.env = pm.fromScene(s, 0.015, 0.1, 100).texture; pm.dispose(); m.geometry.dispose(); m.material.dispose(); t.dispose();
    this.egeo = { ...q, luz: new THREE.Color(1, 0.90, 0.76), fza: 7.4, amb: 0.95, nie: new THREE.Color(0.50, 0.60, 0.74), den: 0.0034, nieL: new THREE.Color(0.30, 0.22, 0.12), exp: 0.84 }; this.viejo = q;
  }
  mundo(M) { // qué material lleva cada foto
    this.lista = []; const ve = new Set(); for (const o of M.mallas) { const m = o.material, f = FICHA[o.name === 'terreno' ? 'tierra' : o.name]; if (!m?.userData?.uRel || !f || ve.has(m)) continue; ve.add(m); this.lista.push({ m, f, tono: m.color.getHex(), map: m.map, normal: m.normalMap, ns: m.normalScale.x, capas: m.userData.capas && Object.fromEntries(Object.entries(m.userData.capas).map(([k, u]) => [k, u.value])) }); }
  }
  pon(on) {
    if (!this.listo || on === this.on) return; this.on = on; const { J } = this, C = J.cielo, M = J.M;
    for (const e of this.lista) { const { m, f } = e, t = this.mats[f[0]]; m.map = on ? t.color : e.map; m.normalMap = on ? t.normal : e.normal; m.normalScale.setScalar(on ? 1 : e.ns); m.userData.uMira.value = f[5] ?? 1; m.color.setHex(e.tono); if (on && f[6]) m.color.multiplyScalar(f[6]); m.userData.uRel.value.set(f[1], J.cal.rango > 0 ? f[2] : 0, f[3], f[4]); if (e.capas) { const R = { mHie: this.mats.hierba.color, nHie: this.mats.hierba.normal, mAre: this.mats.arena.color, nAre: this.mats.arena.normal, mRoc: this.mats.roca.color, nRoc: this.mats.roca.normal }; for (const k in e.capas) m.userData.capas[k].value = on ? R[k] : e.capas[k]; } if (on) m.defines.REAL = ''; else delete m.defines.REAL; m.needsUpdate = true; }
    this.verde(on);
    if (!this.mCie0) { this.mCie0 = C.malla.material; const p0 = C.pon; C.pon = (n) => { p0.call(C, n); this.boveda(); }; } this.boveda(); if (!this.env0) this.env0 = C.entornos.egeo; C.entornos.egeo = on ? this.env : this.env0; MOMENTOS.egeo = on ? this.egeo : this.viejo; const s = C.luz.shadow; if (J.cal.rango > 1) { s.mapSize.setScalar(on ? 4096 : J.cal.sombra); s.map?.dispose(); s.map = null; } s.radius = on ? 1.6 : 2.2; if (C.momento === 'egeo') C.pon('egeo');
    J.im.nueva(on); J.im.sol = J.cielo.dir; this.gente(on);
  }
  boveda() { const C = this.J.cielo; C.malla.material = this.on && C.momento === 'egeo' ? this.matCielo : this.mCie0; } /* la foto del cielo es de mediodía: a otras horas, el pintado */
  // personajes: articulaciones, piel, ojos y pelo nuevos, en vivo
  gente(on) { GENTE.on = on; const ve = new Set(); const mira = (m) => { if (m?.userData?.u?.uArt && !ve.has(m)) { ve.add(m); if (on) m.defines.REAL = ''; else delete m.defines.REAL; m.needsUpdate = true; } }; for (const r of [this.J.M.raiz.parent || this.J.M.raiz, this.J.brazos?.escena]) r?.traverse?.((o) => { if (Array.isArray(o.material)) o.material.forEach(mira); else mira(o.material); }); }
  verde(on) {
    const M = this.J.M, a = M.arboles; if (a) { a.userData.map0 ||= a.material.map; a.material.map = on ? this.hojas : a.userData.map0; a.customDepthMaterial.map = a.material.map; a.material.needsUpdate = a.customDepthMaterial.needsUpdate = true; }
    if (on && !this.hierba && M.matojos?.userData.alt) { this.hierba = this.matojos(M.matojos.userData); M.raiz.add(this.hierba); } if (this.hierba) { this.hierba.visible = on; M.matojos.visible = !on; }
    if (on && this.paja === undefined) { this.paja = this.flecos(M.T.aleros); if (this.paja) M.raiz.add(this.paja); } if (this.paja) this.paja.visible = on;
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
  matojos({ alt, caja }) {
    const P = [], N = [], U = [], I = []; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + 0.2, c = Math.cos(a), s = Math.sin(a), o = P.length / 3, inc = 0.10; for (const [x, y] of [[-0.5, 0], [0.5, 0], [-0.5, 1], [0.5, 1]]) { P.push(x * c - s * inc * (y - 0.3), y, x * s + c * inc * (y - 0.3)); N.push(x * c * 0.8, 1, x * s * 0.8); U.push(x + 0.5, y); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const n = [5000, 14000, 30000][this.J.cal.rango], T = 44, R = azar(616), mat = new THREE.MeshStandardMaterial({ map: this.matas, roughness: 0.75, side: THREE.DoubleSide, alphaTest: 0.40, alphaToCoverage: true }), m = new THREE.InstancedMesh(g, mat, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), cel = new Float32Array(n), v = new THREE.Vector3(), s = new THREE.Vector3();
    for (let i = 0; i < n; i++) { const k = R(), t = k < 0.66 ? 0 : k < 0.90 ? 1 : k < 0.95 ? 2 : 3, h = R.entre(0.10, 0.34) * (t > 1 ? 1.5 : 1), w = h * R.entre(1.5, 2.6); cel[i] = t; M.compose(v.set(R() * T, R(), R() * T), q.setFromEuler(e.set(R.entre(-0.12, 0.12), R() * TAU, R.entre(-0.12, 0.12))), s.set(w, h, w)); m.setMatrixAt(i, M); const b = R.entre(0.62, 1.0), ver = R(); m.setColorAt(i, c.setRGB(b * (0.98 - 0.22 * ver), b * (0.94 - 0.06 * ver), b * (0.84 - 0.14 * ver))); }
    g.setAttribute('aCel', new THREE.InstancedBufferAttribute(cel, 1)); const [x0, x1, z0, z1] = caja;
    mat.onBeforeCompile = (h) => { conNiebla(h.uniforms); h.uniforms.uTiempo = uGlobal.uTiempo; h.uniforms.uAlt = { value: alt }; h.uniforms.uCaja = { value: new THREE.Vector4(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0)) };
      h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTiempo; uniform sampler2D uAlt; uniform vec4 uCaja; attribute float aCel; varying float vK;').replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv=vec2((aCel+.004+uv.x*.992)*.25,1.-uv.y);').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalize(normalMatrix*normalize(mat3(instanceMatrix)*vec3(objectNormal.x,0.,objectNormal.z)*1.2+vec3(0.,1.,0.)));').replace('#include <project_vertex>', `
        vec2 b=instanceMatrix[3].xz, cw=floor((cameraPosition.xz-b)/${T}.+.5)*${T}.+b; vec2 ua=(cw-uCaja.xy)*uCaja.zw; vec4 al=texture2D(uAlt,ua); vec2 eA=vec2(.8,0.); float hx=texture2D(uAlt,ua+eA*uCaja.zw).r-al.r,hz=texture2D(uAlt,ua+eA.yx*uCaja.zw).r-al.r; float dd=distance(cw,cameraPosition.xz), es=step(instanceMatrix[3].y,al.g*1.25)*(1.-smoothstep(${(T / 2 - 7).toFixed(1)},${(T / 2 - 0.5).toFixed(1)},dd))*mix(.55,1.,al.g); vK=uv.y;
        vec3 pp=mat3(instanceMatrix)*transformed*es; pp.y+=(pp.x*hx+pp.z*hz)/.8; float vi=sin(uTiempo*1.7+cw.x*.35+cw.y*.27)+.5*sin(uTiempo*4.1+cw.x*1.7+cw.y); pp.xz+=vec2(.045,.02)*vi*uv.y*uv.y; vec4 mvPosition=viewMatrix*vec4(cw.x+pp.x,al.r+pp.y-.015,cw.y+pp.z,1.); gl_Position=projectionMatrix*mvPosition;`).replace('#include <worldpos_vertex>', 'vec4 worldPosition=vec4(cw.x+pp.x,al.r+pp.y,cw.y+pp.z,1.);');
      h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=mix(.55,1.05,smoothstep(0.,.55,vK));').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal=normalize(vNormal); nonPerturbedNormal=normal;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse*=mix(.45,1.,smoothstep(0.,.5,vK));
        #if NUM_DIR_LIGHTS>0
        { float tr=pow(clamp(dot(-geometryViewDir,directionalLights[0].direction)*.5+.5,0.,1.),3.); reflectedLight.directDiffuse+=tr*.16*vK*directionalLights[0].color*diffuseColor.rgb*vec3(1.2,1.1,.5); }
        #endif`); };
    m.receiveShadow = true; m.frustumCulled = false; m.name = 'hierbaReal'; return m;
  }
}
