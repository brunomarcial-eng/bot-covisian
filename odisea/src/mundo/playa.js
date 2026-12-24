// La llanura, la playa, el mar y las naves negras.
import * as THREE from '../../vendor/three.min.js';
import { azar, mezcla, suave, TAU } from '../nucleo/mates.js';
import { uMundo, conNiebla } from '../graficos/materiales.js';
import { uGlobal } from '../personajes/modelo.js';

export const NIVEL_MAR = -7.9;
export function altura(x, z) {
  if (z <= 2.2) return 0;
  const d = Math.abs(x), via = suave(3.5, 14, d), base = -7.0 * suave(4, 132, z) - 5.5 * suave(150, 225, z);
  const ond = (Math.sin(x * 0.11 + z * 0.05) * 0.55 + Math.sin(x * 0.043 - z * 0.09 + 2) * 0.8 + Math.sin(x * 0.31 + z * 0.23) * 0.16) * via * suave(6, 26, z) * (1 - suave(140, 172, z) * 0.8);
  return base + ond + 0.03 * Math.sin(x * 1.7) * Math.sin(z * 1.3) - 0.10 * (1 - via) * suave(4, 12, z);
}

export function llanura(C) {
  const g = C.cubo('arena'), t = C.cubo('tierra'), fz = [], fx = []; for (let z = 2.4; z < 250;) { fz.push(z); z += z < 30 ? 1.3 : z < 120 ? 2.6 : z < 190 ? 2.0 : 7; } for (let x = 0; x < 230;) { fx.push(x); x += x < 12 ? 1.3 : x < 50 ? 2.7 : 9; } const xs = [...fx.slice(1).reverse().map((v) => -v), ...fx];
  for (const [c, dentro] of [[g, (z) => z > 96], [t, (z) => z <= 96]]) {
    const id = new Map(), v = (i, j) => { const k = i * 4096 + j; let q = id.get(k); if (q === undefined) { q = c.p.length / 3; id.set(k, q); const x = xs[i], z = fz[j], y = altura(x, z), e = 0.4, nx = altura(x - e, z) - altura(x + e, z), nz = altura(x, Math.max(2.3, z - e)) - altura(x, z + e), l = Math.hypot(nx, 2 * e, nz); c.p.push(x, y, z); c.n.push(nx / l, 2 * e / l, nz / l); const s = c === g ? 5 : 3.6; c.u.push(x / s, z / s); const m = 1 - 0.42 * suave(172, 181, z); c.t.push(m, m, m); } return q; };
    for (let j = 0; j < fz.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) if (dentro((fz[j] + fz[j + 1]) / 2)) { const a = v(i, j), b = v(i + 1, j), d = v(i, j + 1), e = v(i + 1, j + 1); c.i.push(a, d, b, b, d, e); }
  }
  // restos del campamento griego: estacas, ceniza, tiendas rotas
  const R = azar(77), PEZ = [0.25, 0.23, 0.22];
  for (let i = 0; i < 70; i++) { const s = R() < 0.5 ? -1 : 1, x = s * R.entre(9, 60), z = R.entre(118, 166), y = altura(x, z); C.viga('madera', [x, y - 0.3, z], [x + R.entre(-0.4, 0.4), y + R.entre(0.8, 2.6), z + R.entre(-0.4, 0.4)], R.entre(0.05, 0.11), { tinte: PEZ, lados: 6 }); }
  for (let i = 0; i < 9; i++) { const s = i % 2 ? -1 : 1, x = s * R.entre(12, 42), z = R.entre(122, 160), y = altura(x, z), w = R.entre(2, 3.4), h = R.entre(1.6, 2.4), a = R() * 3, K = Math.cos(a), S = Math.sin(a), P = (u, v, k) => [x + u * K + v * S, y + k, z - u * S + v * K]; C.viga('madera', P(0, -w, 0), P(0, -w * 0.9, h), 0.06, { tinte: PEZ }); C.viga('madera', P(0, w, 0), P(0, w * 0.9, h), 0.06, { tinte: PEZ }); C.viga('madera', P(0, -w, h - 0.05), P(0, w, h - 0.3), 0.05, { tinte: PEZ }); for (const q of [-1, 1]) if (R() < 0.8) { const A = P(0, -w * 0.9, h - 0.06), B = P(0, w * (R() < 0.4 ? 0.2 : 0.9), h - 0.25), D = P(q * w * 0.75, -w * 0.95, 0.1), E = P(q * w * 0.75, w * 0.8, 0.1); C.cuad('tela', q > 0 ? [A, D, E, B] : [A, B, E, D], [[0, 0], [0, 2], [3, 2], [3, 0]], { tinte: [0.6, 0.56, 0.52] }); } }
  for (let i = 0; i < 26; i++) { const s = R() < 0.5 ? -1 : 1, x = s * R.entre(7, 70), z = R.entre(10, 172), e = R.entre(0.3, 1.5); C.caja('sillar', x, altura(x, z) - e * 0.35, z, e * 1.4, e, e, { giro: R() * 6, r: e * 0.3, amp: 0.1, sub: 0.7, col: false }); }
}

// op.donde(R) → [x, z] o null; op.altura; op.tono
export function matojos(n, op = {}) {
  const alt = op.altura || altura, R = azar(5), hojas = [], idx = [], nor = [];
  for (let i = 0; i < 13; i++) { const a = R() * TAU, l = R.entre(0.25, 0.62), b = R.entre(0.12, 0.42), c = Math.cos(a), s = Math.sin(a), w = 0.014, o = hojas.length / 3; hojas.push(-s * w + c * 0.05, 0, c * w + s * 0.05, s * w + c * 0.05, 0, -c * w + s * 0.05, c * b * 0.5 - s * w * 0.7, l * 0.7, s * b * 0.5 + c * w * 0.7, c * b * 0.5 + s * w * 0.7, l * 0.7, s * b * 0.5 - c * w * 0.7, c * b, l, s * b); for (let k = 0; k < 5; k++) nor.push(c * 0.3, 0.9, s * 0.3); idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(hojas, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: op.tono || '#6d6138', roughness: 1, side: THREE.DoubleSide }), n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); m.material.onBeforeCompile = (s) => { conNiebla(s.uniforms); s.uniforms.uTiempo = uGlobal.uTiempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTiempo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x+=position.y*position.y*.35*sin(uTiempo*1.7+instanceMatrix[3].x*.4+instanceMatrix[3].z*.3);'); };
  for (let i = 0; i < n; i++) { let x, z; if (op.donde) { let q; do q = op.donde(R); while (!q); [x, z] = q; } else do { x = R.entre(-75, 75); z = R.entre(5, 158); } while (Math.abs(x) < 4.6 + R() * 2 || Math.sin(x * 0.2) * Math.sin(z * 0.17 + 1) + R() * 0.8 < 0.1); const s = R.entre(0.7, 1.9); M.compose(new THREE.Vector3(x, alt(x, z) - 0.03, z), q.setFromEuler(e.set(0, R() * 6.28, 0)), new THREE.Vector3(s, s * R.entre(0.8, 1.3), s)); m.setMatrixAt(i, M); m.setColorAt(i, c.setRGB(R.entre(0.7, 1.2), R.entre(0.7, 1.1), R.entre(0.6, 1))); }
  m.receiveShadow = true; m.frustumCulled = false; return m;
}

// costa: expresión con la distancia mar adentro, para costas que no son una línea recta
export function mar({ nivel = NIVEL_MAR, orilla = 174.5, desde = 150, costa = null, espuma = 1 } = {}) {
  const g = new THREE.PlaneGeometry(1800, 900, 90, 90); g.rotateX(-Math.PI / 2);
  { const p = g.attributes.position; if (costa) for (let i = 0; i < p.count; i++) { const f = (v) => Math.sign(v) * v * v; p.setX(i, 10 + 900 * f(p.getX(i) / 900)); p.setZ(i, 900 * f(p.getZ(i) / 450)); } else for (let i = 0; i < p.count; i++) { const t = (p.getZ(i) + 450) / 900; p.setZ(i, desde + 900 * t * t); } }
  const u = conNiebla({ ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTiempo: uGlobal.uTiempo, uOla: { value: 1 }, uAstro: { value: new THREE.Vector3(0, 1, 0) }, uAstroC: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uCen: { value: new THREE.Color() } });
  const m = new THREE.ShaderMaterial({ uniforms: u, fog: true, transparent: true, vertexShader: `#include <common>
    #include <fog_pars_vertex>
    varying vec3 vP; uniform float uTiempo,uOla; void main(){ vec3 p=position; p.y=${nivel.toFixed(2)}+(.10*sin(p.z*.35-uTiempo*1.1+sin(p.x*.05)*2.)+.06*sin(p.x*.21+uTiempo*.8))*(1.+(uOla-1.)*smoothstep(75.,100.,p.z)); vP=p; vec4 mvPosition=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `#include <common>
    #include <fog_pars_fragment>
    varying vec3 vP; uniform float uTiempo; uniform vec3 uAstro,uAstroC,uHor,uCen;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float ola(vec2 p){float t=uTiempo; return n(p*.35+vec2(t*.25,-t*.5))*.55+n(p*.9+vec2(-t*.4,-t*.7))*.27+n(p*2.3+vec2(t*.6,-t*.9))*.13+n(p*5.7-vec2(t*.9,t*.6))*.05;}
    void main(){ vec3 V=normalize(cameraPosition-vP); float d=length(cameraPosition-vP), e=.05+d*.004; float a=ola(vP.xz),b=ola(vP.xz+vec2(e,0.)),c=ola(vP.xz+vec2(0.,e)); float k=.85/(1.+d*.006); vec3 N=normalize(vec3((a-b)/e*k*.5,1.,(a-c)/e*k*.5));
      float F=.02+.98*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N); vec3 cielo=mix(uHor,uCen,pow(clamp(R.y,0.,1.),.55)); vec3 H=normalize(V+uAstro); float s=pow(max(dot(N,H),0.),380.)*9.+pow(max(dot(N,H),0.),60.)*.45;
      ${costa ? `float cos_=${costa}; if(cos_<-4.) discard;` : ''} float prof=clamp((${costa ? 'cos_+2.5' : `vP.z-${(orilla - 2.5).toFixed(1)}`})/${costa ? '30.' : '46.'},0.,1.); vec3 agua=mix(vec3(.10,.115,.10),vec3(.012,.030,.040),prof)*(uHor*.8+uAstroC*.10); vec3 col=mix(agua,cielo,F)+uAstroC*s;
      float bor=${costa ? 'cos_-(0.' : `vP.z-(${orilla.toFixed(1)}`}+2.2*sin(uTiempo*.42+vP.x*.05)+1.6*n(vec2(vP.x*.12,uTiempo*.1))); float esp=smoothstep(2.6,0.,abs(bor-.6))*${espuma === 1 || !costa ? 'smoothstep(.35,.7,n(vP.xz*vec2(.8,2.2)+uTiempo*.2)+.25)' : 'smoothstep(.38,.66,n(vP.xz*.9+uTiempo*.12)*.45+n(vP.zx*2.3-uTiempo*.16)*.33+n(vP.xz*mat2(4.6,2.7,-2.7,4.6)+uTiempo*.2)*.22)'}; float r2=smoothstep(.72,.84,n(${costa ? 'vec2((vP.x+vP.z)*.06,bor*.30-uTiempo*.28)))*smoothstep(17.,4.,bor)' : 'vec2(vP.x*.05,vP.z*.22-uTiempo*.28)))*smoothstep(40.,6.,bor)'}*step(0.,bor)*${espuma === 1 || !costa ? 'smoothstep(.4,.6,n(vP.xz*1.4))' : 'smoothstep(.44,.64,n(vP.xz*mat2(1.1,.7,-.7,1.1))*.5+n(vP.zx*3.1+uTiempo*.1)*.32+n(vP.xz*7.3)*.18)'}; col+=(uHor*1.3+uAstroC*.35)*max(esp,r2*.7)${espuma === 1 ? '' : '*' + espuma.toFixed(2)};
      gl_FragColor=vec4(col,smoothstep(-1.4,1.2,bor));
      #include <fog_fragment>
    }` });
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 1; return q;
}

// Nave negra: casco afilado, remos, mástil y vela
export function naves(C) {
  const E = 13, sec = 12, p = [], id = []; const PEZ = [0.10, 0.10, 0.11];
  const g = C.cubo('madera'), o = g.p.length / 3; for (let i = 0; i <= E; i++) { const t = i / E * 2 - 1, w = 1.75 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.6)), 0.6) + 0.05, al = 1.0 + 2.0 * Math.pow(Math.abs(t), 4) + (t > 0 ? 0.8 * Math.pow(t, 6) : 0); for (let j = 0; j <= sec; j++) { const a = Math.PI * (j / sec), c = Math.cos(a), s = Math.sin(a); g.p.push(-c * w, al - (al + 0.35) * Math.pow(s, 0.7), t * 10.5); const n = new THREE.Vector3(-c, -s * 0.5, t * 0.3).normalize(); g.n.push(n.x, n.y, n.z); g.u.push(j / sec * 2, i); g.t.push(...PEZ); } }
  for (let i = 0; i < E; i++) for (let j = 0; j < sec; j++) { const a = o + i * (sec + 1) + j; g.i.push(a, a + 1, a + sec + 1, a + 1, a + sec + 2, a + sec + 1, a, a + sec + 1, a + 1, a + 1, a + sec + 1, a + sec + 2); }
  C.viga('madera', [0, 0, 0.6], [0, 8.2, 0.9], 0.13, { tinte: PEZ }); C.viga('madera', [-4.2, 7.3, 0.9], [4.2, 7.3, 0.9], 0.10, { tinte: PEZ }); C.cuerda('madera', [[0, 2.7, 10.2], [0, 4.0, 10.9], [0, 5.0, 10.4], [0, 5.2, 9.7]], 0.13, { tinte: PEZ }); C.cuerda('madera', [[0, 2.4, -10.2], [0, 3.8, -11.0], [0, 4.7, -10.3]], 0.14, { tinte: PEZ });
  const V = (u, v) => [(u - 0.5) * 8 * (1 - 0.06 * v), 7.25 - v * 5.0, 0.95 + 1.35 * Math.sin(v * Math.PI * 0.85) * Math.sin(u * Math.PI)]; for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) C.cuad('tela', [V(i / 8, j / 6), V(i / 8, (j + 1) / 6), V((i + 1) / 8, (j + 1) / 6), V((i + 1) / 8, j / 6)], [[i / 4, j / 4], [i / 4, (j + 1) / 4], [(i + 1) / 4, (j + 1) / 4], [(i + 1) / 4, j / 4]], { tinte: [0.42, 0.40, 0.40] });
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const z = -6.2 + i * 1.35; C.viga('madera', [s * 1.3, 1.0, z], [s * 4.6, -0.5, z - 0.9], 0.05, { tinte: PEZ, lados: 4 }); }
  void p; void id; void mezcla; void uMundo;
}
