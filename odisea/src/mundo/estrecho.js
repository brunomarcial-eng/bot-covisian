// Lo que hay en el mar del canto noveno: la isla de las Sirenas con su prado de huesos, los escollos, la peña lisa de Escila con su cueva
// a media altura, y enfrente la peña baja de Caribdis, con el remolino y la higuera. La nave está quieta: lo que anda y gira es la carta entera.
import * as THREE from '../../vendor/three.min.js';
import { azar, mezcla, suave, limita, TAU } from '../nucleo/mates.js';
import { uGlobal } from '../personajes/modelo.js';
import { conNiebla } from '../graficos/materiales.js';
import { ESCALA } from '../graficos/texturas.js';
import { vn } from './antro.js';
import { roca } from './ciudadela.js';
import { farallon } from './hades.js';
import { Constructor } from './constructor.js';
import { Selva } from './selva.js';
import { SUMA } from './oceano.js';

const mudo = { caja() {} }, HUESO = [1.75, 1.66, 1.42], NEGRA = [0.42, 0.42, 0.46];
export const RC = 15, ESC = { x: 13, y: 15.5, r: 3.1, hondo: 9 }, HIG = { x: -14.5, y: 9.2 }; // radio de Caribdis; la cueva de Escila; la rama de la que se cuelga (desde el centro del remolino)
export function levantaEstrecho({ alta, pieza, cuelga, cal, mats }) {
  const oc = alta.oceano, mapa = new THREE.Group(), S = { mapa, x: 0, z: 0, g: 0, vel: 0 }; mapa.name = 'carta'; oc.bal.add(mapa);
  // Dónde está la nave en la carta: x, z y rumbo (0 mira a z+; positivo, a babor). Todo lo demás gira alrededor de ella
  S.situa = (x, z, g) => { S.x = x; S.z = z; S.g = g; const K = Math.cos(g), Q = Math.sin(g); mapa.rotation.y = -g; mapa.position.set(-(x * K - z * Q), 0, -(x * Q + z * K)); if (S.car.g.visible) { const p = S.aNave(S.car.x, S.car.z); S.car.m.position.set(p[0], 0, p[1]); S.car.u.uCentro.value.set(p[0], p[1]); oc.u.uHoyo.value.set(p[0], p[1], S.car.r * 0.985, 1); } else oc.u.uHoyo.value.z = 0; };
  S.aNave = (cx, cz) => { const dx = cx - S.x, dz = cz - S.z, K = Math.cos(S.g), Q = Math.sin(S.g); return [dx * K - dz * Q, dx * Q + dz * K]; }; // de la carta a la cubierta
  S.aCarta = (x, z) => { const K = Math.cos(S.g), Q = Math.sin(S.g); return [S.x + x * K + z * Q, S.z - x * Q + z * K]; };
  S.anda = (dt, vel, giro) => { const g = S.g + giro * dt; S.vel = vel; S.situa(S.x + Math.sin(g) * vel * dt, S.z + Math.cos(g) * vel * dt, g); };
  const R = azar(1212);

  // ------------------------------------------------------------ la isla de las Sirenas: baja, florida y blanca de huesos. El agua le da por poniente (x-)
  const SX = 30, SZ = 74, bordeS = (x, z) => 1 - Math.hypot(x / SX, z / SZ) + 0.16 * (vn(x * 0.07 + 3, z * 0.05) - 0.5), altoS = (x, z) => { const b = bordeS(x, z); return -1.4 + 3.6 * suave(-0.06, 0.16, b) + 2.8 * suave(0.12, 0.7, b) * (0.6 + 0.8 * vn(x * 0.05, z * 0.05)); };
  const sir = pieza(mapa, 0, 0, 0, (C) => {
    C.manto('hierba', 46, 92, (u, v) => { const x = (u - 0.5) * SX * 2.3, z = (v - 0.5) * SZ * 2.3; return [x, altoS(x, z), z]; }, { cara: -1, uv: (u, v) => [u * SX * 2.3 / 2.3, v * SZ * 2.3 / 2.3], tinte: (u, v, p) => { const h = p[1], k = 0.75 + 0.5 * vn(p[0] * 0.2, p[2] * 0.2), f = vn(p[0] * 0.45 + 9, p[2] * 0.45); return h < 1.1 ? [0.85 * k, 0.78 * k, 0.62 * k] : f > 0.62 ? [1.35 * k, 1.05 * k, 0.55 * k] : [0.72 * k, 0.86 * k, 0.40 * k]; } });
    for (let i = 0; i < 96; i++) { const a = R() * TAU, q = R.entre(0.90, 1.02), x = Math.sin(a) * SX * q, z = Math.cos(a) * SZ * q; roca(C, 'roca', x, Math.max(-0.6, altoS(x, z) - 0.4), z, R.entre(0.6, 2.4), { ey: R.entre(0.6, 1.1), hunde: 0.3, tinte: [0.90, 0.86, 0.76] }); }
    for (const [x, z, r, h] of [[-19, -30, 2.6, 5.4], [-22, 6, 2.9, 6.4], [-18, 38, 2.4, 5.0]]) { farallon(C, x, z, r, h, { y: altoS(x, z), tinte: [0.92, 0.88, 0.78], nu: 30, nv: 20 }); roca(C, 'roca', x - 0.4, altoS(x, z) + h * 0.80, z, 1.35, { ex: 1.3, ey: 0.5, hunde: 0, tinte: [0.92, 0.88, 0.78] }); } // desde aquí cantan
    // huesos: costillares, calaveras y montones, vueltos hacia el agua
    const calavera = (x, y, z, a, s) => { C.torno('roca', x, y, z, [[0.02, 0], [0.085, 0.01], [0.125, 0.07], [0.130, 0.13], [0.105, 0.20], [0.05, 0.235], [0, 0.24]].map(([p, q]) => [p * s, q * s]), { lados: 12, tinte: HUESO }); for (const k of [-1, 1]) C.torno('roca', x + (Math.sin(a) * 0.105 + Math.cos(a) * 0.046 * k) * s, y + 0.075 * s, z + (Math.cos(a) * 0.105 - Math.sin(a) * 0.046 * k) * s, [[0, 0], [0.030 * s, 0.012 * s], [0.030 * s, 0.045 * s], [0, 0.058 * s]], { lados: 7, tinte: [0.10, 0.09, 0.08] }); };
    const costillar = (x, y, z, a, s) => { const K = Math.cos(a), Q = Math.sin(a), P = (u, h, w) => [x + (u * K + w * Q) * s, y + h * s, z + (-u * Q + w * K) * s]; C.cuerda('roca', [P(0, 0.10, -0.55), P(0, 0.14, 0), P(0, 0.09, 0.6)], 0.030 * s, { tinte: HUESO, tramos: 9, lados: 6 }); for (let i = 0; i < 7; i++) for (const k of [-1, 1]) { const w = -0.45 + i * 0.15, l = 0.30 - 0.016 * Math.pow(i - 2.6, 2); C.cuerda('roca', [P(0, 0.12, w), P(k * l * 0.95, 0.24, w + 0.03), P(k * l, 0.42, w + 0.06), P(k * l * 0.42, 0.55, w + 0.10)], 0.016 * s, { tinte: HUESO, tramos: 7, lados: 5, r2: 0.009 * s }); } };
    for (let i = 0; i < 150; i++) { const z = R.entre(-56, 56), x = -SX * Math.sqrt(Math.max(0, 1 - z * z / (SZ * SZ))) * R.entre(0.55, 0.90), y = altoS(x, z) - 0.03, v = R(), a = -Math.PI / 2 + R.entre(-0.9, 0.9), s = R.entre(1.2, 1.9); if (y < 0.7) continue; if (v < 0.4) costillar(x, y, z, R() * TAU, s); else if (v < 0.75) calavera(x, y, z, a, s * 1.2); else for (let k = 0; k < 7; k++) { const b = R() * TAU, l = R.entre(0.3, 0.55), X = x + R.entre(-0.6, 0.6), Q = z + R.entre(-0.6, 0.6); C.viga('roca', [X, y + 0.06 + k * 0.03, Q], [X + Math.cos(b) * l, y + 0.08 + k * 0.035, Q + Math.sin(b) * l], 0.028, { tinte: HUESO, lados: 6 }); } }
    for (let i = 0; i < 4; i++) { const z = [-44, -14, 20, 50][i], x = -SX * Math.sqrt(1 - z * z / (SZ * SZ)) * 0.96, g = [0.5, -0.3, 0.9, -0.6][i], K = Math.cos(g), Q = Math.sin(g), P = (u, h, w) => [x + u * K + w * Q, h, z - u * Q + w * K]; C.cuerda('madera', [P(0, 0.1, -4.6), P(0, -0.1, 0), P(0, 1.6, 5.2), P(0, 3.0, 5.9)], 0.16, { tinte: [0.42, 0.38, 0.34], tramos: 14, lados: 8, r2: 0.10 }); for (let k = 0; k < 8; k++) for (const s of [-1, 1]) { const w = -3.8 + k * 1.05, l = 1.45 * Math.sqrt(1 - Math.pow(w / 5.4, 2)), roto = R() < 0.35 ? 0.55 : 1; C.cuerda('madera', [P(0, 0.05, w), P(s * l * 0.75, 0.35, w), P(s * l, 1.3 * roto, w)], 0.065, { tinte: [0.46, 0.41, 0.36], tramos: 6, lados: 6 }); } } // costillas de naves que no pasaron
  }); sir.name = 'sirenas'; S.sirenas = { g: sir, x: 0, z: 0, SX, SZ, alto: altoS, borde: bordeS, piedras: [[-19.4, -30, 5.4], [-22.4, 6, 6.4], [-18.4, 38, 5.0]].map(([x, z, h]) => [x, altoS(x, z) + h * 0.86 + 0.5, z]) };

  // ------------------------------------------------------------ escollos: la piedra asoma dos palmos y casi no se ve; la espuma, sí
  const variantes = [0, 1, 2].map((k) => { const q = new Constructor(mudo); q.sub = 1; roca(q, 'roca', 0, -1.0, 0, 1.9, { ex: 1.2, ey: 0.78, hunde: 0.12, sem: k * 3.7 + 1, tinte: [0.30, 0.32, 0.34] }); roca(q, 'roca', 1.6, -1.1, 0.9 - k * 0.7, 1.2, { ey: 0.8, hunde: 0.12, sem: k + 5, tinte: [0.28, 0.30, 0.32] }); roca(q, 'roca', -1.5, -1.2, 0.8 * (k - 1), 1.3, { ey: 0.8, hunde: 0.12, sem: k + 8, tinte: [0.28, 0.30, 0.32] }); return q.termina(); });
  const gEsp = new THREE.PlaneGeometry(8.4, 8.4, 10, 10).rotateX(-Math.PI / 2), espuma = (fuerza) => { const u = conNiebla({ ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTiempo: uGlobal.uTiempo, uHor: oc.u.uHor, uAstroC: oc.u.uAstroC, uF: { value: fuerza }, uS: { value: R() * 50 } }), m = new THREE.ShaderMaterial({ uniforms: u, fog: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: `#include <common>
      #include <fog_pars_vertex>
      varying vec2 vQ; void main(){ vQ=position.xz; vec4 mvPosition=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`, fragmentShader: `#include <common>
      #include <fog_pars_fragment>
      varying vec2 vQ; uniform float uTiempo,uF,uS; uniform vec3 uHor,uAstroC; float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ float r=length(vQ), t=uTiempo+uS, a=atan(vQ.y,vQ.x), p=fract(t*.16); float k=n(vQ*1.6+uS+vec2(t*.2,-t*.3))*.5+n(vQ*4.1-t*.4)*.32+n(vQ*9.+t*.5)*.18; float an=smoothstep(.55,.0,abs(r-(1.7+2.2*p+.5*n(vec2(a*2.,uS)))))*(1.-p)+smoothstep(2.6,1.2,r)*.75; float e=an*smoothstep(.40,.66,k+.12*an)*smoothstep(4.1,2.8,r); gl_FragColor=vec4(uHor*1.15+uAstroC*.32,clamp(e*uF,0.,1.));
      #include <fog_fragment>
      }` }), q = new THREE.Mesh(gEsp, m); q.renderOrder = 2; q.userData.u = u; return q; };
  S.escollos = Array.from({ length: 25 }, (_, i) => { const g = new THREE.Group(), p = new THREE.Group(), e = espuma(1); for (const [k, ge] of Object.entries(variantes[i % 3])) { const m = new THREE.Mesh(ge, mats[k]); m.castShadow = m.receiveShadow = true; p.add(m); } p.rotation.y = i * 1.9; g.add(p, e); g.visible = false; mapa.add(g); return { g, p, e, u: e.userData.u, x: 0, z: 0, r: 2.6, falso: false, on: false }; });
  S.ponEscollo = (i, x, z, op = {}) => { const q = S.escollos[i]; Object.assign(q, { x, z, on: true, falso: !!op.falso, dado: false }); q.g.position.set(x, 0, z); q.p.visible = !op.falso; q.u.uF.value = op.espuma ?? 1; q.g.visible = true; return q; };
  S.quitaEscollos = () => { for (const q of S.escollos) { q.on = false; q.g.visible = false; } };

  // ------------------------------------------------------------ Escila: peña lisa, como pulida, que toca el cielo. A media altura, la cueva
  const largo = 210, altoE = 78, cara = (z, h) => { const q = h / altoE, w = Math.abs(z) / (largo / 2), cu = Math.hypot(z / 1.15, h - ESC.y), boca = suave(ESC.r + 1.1, ESC.r * 0.72, cu + 0.35 * (vn(z * 1.3, h * 1.3) - 0.5)); return ESC.x + 1.6 * (vn(z * 0.045 + 7, h * 0.03) - 0.5) * 2 + 0.55 * (vn(z * 0.16, h * 0.06 + 3) - 0.5) * 2 + 0.16 * vn(z * 0.7, h * 0.22) + q * q * 9 + Math.pow(w, 3.2) * 46 + boca * ESC.hondo - 0.9 * suave(ESC.r + 2.6, ESC.r + 0.8, cu) * (1 - boca); };
  const rej = (n, a, b, c, d) => { const l = []; let t = a; while (t < b) { l.push(t); const q = Math.abs(t - c); t += q < d ? 0.36 : q < d * 2.4 ? 0.9 : n; } l.push(b); return l; }, zs = rej(4.2, -largo / 2, largo / 2, 0, 6), hs = rej(3.6, -4, altoE, ESC.y, 6);
  const esc = pieza(mapa, 0, 0, 0, (C) => { const g = C.cubo('roca'), o = g.p.length / 3, E = ESCALA.roca * 2.2, W = zs.length; for (const h of hs) for (const z of zs) { const x = cara(z, h), e = 0.18, nz = (cara(z - e, h) - cara(z + e, h)), ny = (cara(z, h - e) - cara(z, h + e)), l = Math.hypot(2 * e, nz, ny); g.p.push(x, h, z); g.n.push(-2 * e / l, -ny / l, -nz / l); g.u.push(z / E, h / (E * 1.7)); const cu = Math.hypot(z / 1.15, h - ESC.y), k = (0.62 + 0.5 * vn(z * 0.12, h * 0.05)) * mezcla(0.012, 1, suave(ESC.r * 0.95, ESC.r + 1.3, cu)) * mezcla(0.45, 1, suave(-0.5, 2.6, h)); g.t.push(NEGRA[0] * k * 1.25, NEGRA[1] * k * 1.25, NEGRA[2] * k * 1.25); } for (let j = 0; j < hs.length - 1; j++) for (let i = 0; i < W - 1; i++) { const a = o + j * W + i, b = a + 1, c = a + W, d = c + 1; g.i.push(a, b, c, b, d, c); }
    for (let i = 0; i < 40; i++) { const z = R.entre(-92, 92), x = cara(z, 0); roca(C, 'roca', x + 0.6, -1.0, z, R.entre(0.8, 1.9), { ey: R.entre(0.6, 1.0), hunde: 0.2, tinte: [0.34, 0.35, 0.38] }); } }); esc.name = 'escila'; S.escila = { g: esc, x: 0, z: 0, cara, boca: { x: ESC.x + 2.4, y: ESC.y, z: 0 } };

  // ------------------------------------------------------------ Caribdis
  const u = conNiebla({ ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTiempo: uGlobal.uTiempo, uAmp: oc.u.uAmp, uDes: oc.u.uDes, uAstro: oc.u.uAstro, uAstroC: oc.u.uAstroC, uHor: oc.u.uHor, uCen: oc.u.uCen, uCentro: { value: new THREE.Vector2() }, uTraga: { value: 0 }, uVomita: { value: 0 }, uGira: { value: 0 }, uR: { value: RC }, uLomo: { value: new THREE.Vector3(0, 0, 0) }, uCalma: { value: new THREE.Vector2(999, 999) } });
  const gC = new THREE.BufferGeometry(); { const nr = 54, na = 110, P = [], I = []; for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) { const r = RC * Math.pow(j / nr, 0.8), a = i / na * TAU; P.push(Math.cos(a) * r, 0, Math.sin(a) * r); } for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } gC.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gC.setIndex(I); }
  const mC = new THREE.Mesh(gC, new THREE.ShaderMaterial({ uniforms: u, fog: true, side: THREE.DoubleSide, vertexShader: `#include <common>
      #include <fog_pars_vertex>
      varying vec3 vP; varying vec2 vQ; varying float vR; uniform float uTiempo,uAmp,uTraga,uVomita,uGira,uR; uniform vec2 uDes,uCentro,uCalma; uniform vec3 uLomo; float alto(vec2 q){ return ${SUMA}; }
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ vec3 p=position; float r=length(p.xz)/uR, a=atan(p.z,p.x), in1=smoothstep(1.,.62,r); vR=r; vQ=p.xz; float em=smoothstep(1.,.55,r);
        p.y=alto(p.xz+uCentro+uDes)*uAmp*(1.-.8*em); p.y-=uTraga*(10.5*pow(1.-r,1.9)+1.6*in1*(1.-r)); p.y+=uTraga*.34*in1*sin(a*3.+log(max(r,.02))*7.+uGira)*smoothstep(.03,.25,r);
        vec2 ca=p.xz-uCalma; p.y+=uVomita*em*(1.-exp(-dot(ca,ca)/14.))*(1.5*(1.-r)+2.6*(n(p.xz*.42+vec2(uTiempo*1.7,-uTiempo*1.3))-.35)+1.1*(n(p.xz*1.1-uTiempo*2.4)-.4)); { vec2 lo=p.xz-uLomo.xy; p.y+=uLomo.z*exp(-dot(lo,lo)/15.); }
        vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`, fragmentShader: `#include <common>
      #include <fog_pars_fragment>
      varying vec3 vP; varying vec2 vQ; varying float vR; uniform float uTiempo,uTraga,uVomita,uGira,uR; uniform vec2 uCalma; uniform vec3 uAstro,uAstroC,uHor,uCen; float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float vetas(vec2 q,float r){ float l=log(max(r,.02)), g=uGira*mix(.35,1.,smoothstep(1.,.2,r))+l*2.6*uTraga; float c=cos(g),s=sin(g); vec2 p=mat2(c,s,-s,c)*q; float a=atan(p.y,p.x); return n(vec2(cos(a),sin(a))*3.4+vec2(l*5.,l*3.))*.55+n(vec2(cos(a),sin(a))*9.+l*vec2(9.,-7.))*.30+n(p*1.9)*.15; }
      void main(){ vec3 V=normalize(cameraPosition-vP), N=normalize(cross(dFdx(vP),dFdy(vP))); if(dot(N,V)<0.) N=-N; float f=vetas(vQ,vR), e=n(vQ*2.1+uTiempo*vec2(1.2,-1.6))*.6+n(vQ*5.3-uTiempo*2.)*.4; N=normalize(N+vec3(f-.5,0.,e-.5)*.55);
        float F=.02+.98*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N); vec3 cie=mix(uHor,uCen,pow(clamp(R.y,0.,1.),.55))*mix(1.,.28,uTraga*smoothstep(.8,.15,vR)); vec3 H=normalize(V+uAstro); float s=pow(max(dot(N,H),0.),180.)*4.; float hon=uTraga*smoothstep(.75,.05,vR);
        vec3 agua=vec3(.014,.034,.044)*(uHor*.8+uAstroC*.10)*(1.+2.2*uTraga*smoothstep(.95,.5,vR)); vec3 col=mix(agua,cie,F*.85)+uAstroC*s*.45*(1.-hon); col*=1.-.72*hon; col=mix(col,vec3(.030,.026,.022)*(uHor+.2),uTraga*smoothstep(.10,.03,vR));
        float es=uTraga*smoothstep(.50,.72,f+.10*smoothstep(1.,.5,vR))*smoothstep(1.,.86,vR)*mix(1.,.45,hon)+uVomita*smoothstep(.95,.6,vR)*smoothstep(.44,.76,e+.10*(1.-vR))*(1.-.92*exp(-dot(vQ-uCalma,vQ-uCalma)/9.))+.30*smoothstep(.62,.8,f)*smoothstep(1.,.8,vR); col+=(uHor*1.1+uAstroC*.30)*clamp(es,0.,1.)*mix(.92,.52,uTraga)*(1.-.62*hon); gl_FragColor=vec4(col,1.);
      #include <fog_fragment>
      }` })); mC.frustumCulled = false; mC.renderOrder = 1; mC.name = 'caribdis'; oc.bal.add(mC);
  // la peña baja y la higuera que da sombra al remolino (coordenadas desde el centro)
  const gCar = new THREE.Group(); mapa.add(gCar); const hx = -RC - 9, C2 = new Constructor(mudo); C2.sub = 1;
  for (const [x, z, r, h, k] of [[hx - 1, 0, 8.6, 11.5, 0.5], [hx - 7, 8, 7.4, 13, 0.6], [hx - 6, -9, 7.8, 12, 0.7], [hx + 3.6, 5.4, 4.6, 6.4, 0.3], [hx + 3.4, -5.6, 4.8, 7.0, 0.4], [hx - 14, 1, 9, 15, 0.5], [hx + 1, 13, 4.4, 5.6, 0.3], [hx, -14.5, 4.8, 6.0, 0.4]]) farallon(C2, x, z, r, h, { y: -2.2, nu: 34, nv: 24, tinte: [0.60, 0.57, 0.52], aplasta: [1, 1.12], ix: 0.10 * k, iz: 0.04 }); roca(C2, 'roca', hx + 4.6, 7.0, 0, 3.6, { ey: 0.75, hunde: 0, tinte: [0.60, 0.57, 0.52] });
  for (let i = 0; i < 26; i++) { const z = R.entre(-19, 19); roca(C2, 'roca', hx + 7.4 - Math.abs(z) * 0.28 + R.entre(-0.8, 0.8), -0.9, z, R.entre(0.8, 1.8), { ey: 0.8, hunde: 0.2, tinte: [0.44, 0.43, 0.42] }); }
  const SV = new Selva(C2, cal, () => HIG.y, 60), MADERA = [0.86, 0.80, 0.70], VERDE = [0.80, 0.92, 0.56]; SV.R = azar(77); SV.tronco([[HIG.x - 5.2, HIG.y - 2.6, 0.2], [HIG.x - 4.0, HIG.y - 0.4, 0.1], [HIG.x - 1.6, HIG.y + 0.9, -0.1], [HIG.x + 1.6, HIG.y + 1.7, 0.1], [HIG.x + 5.0, HIG.y + 2.7, 0.2], [HIG.x + 8.0, HIG.y + 4.2, 0.1]], (t) => mezcla(0.62, 0.07, Math.pow(t, 0.36)), { tinte: MADERA, ondas: 0.14, lados: 14, tramos: 26 });
  for (const [t, a, l, al] of [[0.12, 1.2, 3.6, 2.6], [0.16, -1.3, 3.8, 2.8], [0.34, 0.9, 4.0, 3.0], [0.38, -1.0, 4.2, 2.7], [0.58, 1.1, 3.4, 2.4], [0.62, -0.8, 3.5, 2.2], [0.80, 0.7, 2.8, 1.8], [0.84, -0.9, 2.6, 1.7], [0.96, 0.1, 2.0, 1.4], [0.26, 0.1, 2.2, 4.0]]) { const x = HIG.x - 4 + 12 * t, y = HIG.y - 0.4 + 4.4 * t, X = x + Math.cos(a) * l, Q = Math.sin(a) * l; SV.tronco([[x, y, 0], [mezcla(x, X, 0.5), y + al * 0.35, Q * 0.5], [X, y + al, Q]], (q) => mezcla(0.24, 0.07, q) * (1 - 0.3 * t), { tinte: MADERA, ondas: 0.1, lados: 8, tramos: 9 }); SV.copa('higuera', X, y + al + 0.5, Q, 3.1, 1.7, 3.1, 120, 1.35, VERDE); SV.copa('higuera', mezcla(x, X, 0.6), y + al * 0.75 + 0.5, Q * 0.6, 2.2, 1.2, 2.2, 50, 1.2, VERDE); }
  for (const [z, l] of [[0.9, 5.4], [-1.0, 5.0], [0.2, 6.2]]) SV.tronco([[HIG.x - 4.2, HIG.y - 0.6, z * 0.3], [HIG.x - 5.4, HIG.y - 2.2, z * 1.4], [HIG.x - 5.6, HIG.y - l, z * 2.2]], (q) => mezcla(0.30, 0.08, q), { tinte: MADERA, lados: 8, tramos: 9 }); // raíces por la peña abajo
  cuelga(C2.termina(), gCar); gCar.add(SV.termina(cal.rango > 0)); S.car = { g: gCar, m: mC, u, x: 0, z: 0, r: RC, traga: 0, vomita: 0, metaT: 0, metaV: 0, gira: 0 };
  // traga y vomita: 0..1. El giro se acelera cuanto más abierta
  S.car.paso = (dt) => { const c = S.car, k = 1 - Math.exp(-dt * 0.9); c.traga += (c.metaT - c.traga) * k; c.vomita += (c.metaV - c.vomita) * k; c.gira += dt * (0.5 + 2.6 * c.traga); u.uTraga.value = c.traga; u.uVomita.value = c.vomita; u.uGira.value = c.gira; };
  S.car.hondo = (d) => { const r = limita(d / RC, 0, 1); return -S.car.traga * (10.5 * Math.pow(1 - r, 1.9) + 1.6 * suave(1, 0.62, r) * (1 - r)); };

  { const c = new THREE.CatmullRomCurve3([[-4.0, -0.4, 0.1], [-1.6, 0.9, -0.1], [1.6, 1.7, 0.1], [5.0, 2.7, 0.2], [8.0, 4.2, 0.1]].map(([x, y, z]) => new THREE.Vector3(HIG.x + x, HIG.y + y, z))), L = c.getPoints(60); S.car.rama = (x) => { let i = 0; while (i < 59 && L[i + 1].x < x) i++; const a = L[i], b = L[i + 1], k = limita((x - a.x) / (b.x - a.x)); return { y: mezcla(a.y, b.y, k), z: mezcla(a.z, b.z, k), r: mezcla(0.62, 0.07, Math.pow(limita((x - HIG.x + 5.2) / 13.2), 0.36)) }; }; } // por dónde pasa la rama gorda, x desde el centro
  // Qué se ve: 'sirenas', 'estrecho', 'higuera' o nada
  S.ve = (q) => { sir.visible = q === 'sirenas'; esc.visible = q === 'estrecho' || q === 'higuera'; gCar.visible = mC.visible = q === 'estrecho' || q === 'higuera'; if (q !== 'sirenas') S.quitaEscollos(); S.situa(S.x, S.z, S.g); };
  S.pon = (q, x, z) => { const o = S[q]; o.x = x; o.z = z; o.g.position.set(x, 0, z); S.situa(S.x, S.z, S.g); };
  S.pon('sirenas', 62, 250); S.pon('escila', 0, 120); S.pon('car', -30, 120); S.ve('');
  return S;
}
