// La muchedumbre de los muertos, de lejos: siluetas de humo que flotan entre la bruma y se deshacen si uno se acerca.
import * as THREE from '../../vendor/three.min.js';
import { azar, TAU } from '../nucleo/mates.js';
import { conNiebla } from '../graficos/materiales.js';
import { uGlobal } from '../personajes/modelo.js';

let TEX = null;
function siluetas() { // cuatro figuras: guerrero con lanza y casco, mujer con velo, anciano con báculo y muchacho
  if (TEX) return TEX; const W = 512, H = 256, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.filter = 'blur(1.6px)'; g.lineCap = g.lineJoin = 'round';
  const en = (i, f) => { g.save(); g.translate(i * 128 + 64, 0); f(); g.restore(); }, elip = (x, y, a, b, k = 1, r = 0) => { g.fillStyle = `rgba(255,255,255,${k})`; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); }, forma = (P, k = 1) => { g.fillStyle = `rgba(255,255,255,${k})`; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); g.fill(); };
  const linea = (w, ...p) => { g.strokeStyle = '#fff'; g.lineWidth = w; g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); };
  en(0, () => { linea(3, [30, 14], [24, 236]); elip(30, 14, 3, 9); elip(0, 42, 11, 14); forma([[-4, 24], [-22, 18], [-26, 50], [-14, 46], [0, 28]]); forma([[-22, 66], [0, 56], [22, 66], [19, 104], [15, 130], [-15, 130], [-19, 104]]); forma([[-18, 122], [18, 122], [24, 160], [-24, 160]]); linea(11, [-8, 154], [-10, 200], [-9, 246]); linea(11, [9, 154], [12, 200], [14, 246]); linea(8, [20, 70], [30, 96], [27, 116]); elip(-24, 104, 22, 28); });
  en(1, () => { elip(0, 48, 10, 13); forma([[0, 28], [-17, 38], [-22, 74], [-25, 130], [-27, 200], [-30, 246], [30, 246], [26, 200], [22, 130], [20, 74], [17, 38]], 0.92); });
  en(2, () => { elip(-4, 58, 10, 13); forma([[-14, 56], [2, 62], [4, 88], [-10, 90]], 0.9); forma([[-24, 82], [-2, 70], [18, 84], [20, 150], [24, 246], [-26, 246], [-22, 150]]); linea(3, [32, 74], [30, 246]); linea(7, [14, 90], [28, 112], [31, 118]); });
  en(3, () => { elip(0, 98, 9, 11); forma([[-14, 116], [0, 110], [14, 116], [13, 150], [17, 186], [-17, 186], [-13, 150]]); linea(8, [-6, 182], [-8, 246]); linea(8, [7, 182], [9, 246]); linea(6, [-13, 120], [-18, 158]); linea(6, [13, 120], [18, 158]); });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 2; return TEX = t;
}
// sitios: [x, y, z] de cada una. u.uGana: cuántas hay (0-1) · u.uGrito: se agitan y alzan · u.uCerca: a qué distancia se deshacen · u.uVa: adónde se ha movido la multitud entera
export function multitud(sitios, op = {}) {
  const n = sitios.length, R = azar(op.sem || 901), g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1, 1, 5); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv); const S = new Float32Array(n * 4), D = new Float32Array(n * 4); sitios.forEach(([x, y, z], i) => { S.set([x, y, z, R.entre(1.72, 2.06)], i * 4); D.set([Math.floor(R() * 3.6), R() * TAU, R(), R() < 0.5 ? -1 : 1], i * 4); }); g.setAttribute('aSit', new THREE.InstancedBufferAttribute(S, 4)); g.setAttribute('aDat', new THREE.InstancedBufferAttribute(D, 4)); g.instanceCount = n;
  const u = conNiebla({ ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTiempo: uGlobal.uTiempo, uTex: { value: siluetas() }, uGana: { value: op.gana ?? 1 }, uGrito: { value: 0 }, uCerca: { value: op.cerca ?? 9 }, uVa: { value: new THREE.Vector3() }, uColor: { value: new THREE.Color(...(op.color || [0.150, 0.200, 0.205])) } });
  const m = new THREE.ShaderMaterial({ uniforms: u, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `#include <common>
    #include <fog_pars_vertex>
    attribute vec4 aSit,aDat; uniform float uTiempo,uGrito,uCerca,uGana; uniform vec3 uVa; varying vec2 vU; varying float vA,vS; varying vec3 vP;
    void main(){ vec3 c=aSit.xyz+uVa; float t=uTiempo*(.35+.25*aDat.z)+aDat.y; c.x+=sin(t)*.35; c.z+=cos(t*.8)*.30; c.y+=.05+.05*sin(t*2.1)+uGrito*.35*aDat.z; vec3 v=cameraPosition-c; v.y=0.; float d=length(v); vec3 r=normalize(vec3(v.z,0.,-v.x)); float h=aSit.w; vU=vec2((aDat.x+.5+(uv.x-.5)*aDat.w)*.25,uv.y); vec3 p=c+r*(position.x*h*.5+sin(uTiempo*(1.3+uGrito*5.)+aDat.y*3.+uv.y*3.)*.04*(1.+uGrito*2.)*(1.-uv.y))+vec3(0.,(position.y+.5)*h,0.);
      vP=p; vS=aDat.y; vA=smoothstep(uCerca,uCerca+6.,d)*step(aDat.z,uGana); vec4 mvPosition=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `#include <common>
    #include <fog_pars_fragment>
    uniform sampler2D uTex; uniform float uTiempo,uGrito; uniform vec3 uColor; varying vec2 vU; varying float vA,vS; varying vec3 vP; float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){ float k=texture2D(uTex,vU).r; vec2 q=vec2(vU.x*22.+vS,vU.y*5.-uTiempo*.35); float hu=n(q)*.6+n(q*2.3+3.)*.4; float a=k*smoothstep(.0,.42,vU.y+(hu-.5)*.5)*(.50+.55*hu)*vA; if(a<.01) discard; vec3 c=uColor*(.45+.75*vU.y)*(.75+.5*hu)*(1.+uGrito*.5); gl_FragColor=vec4(c,a*.74);
      #include <fog_fragment>
    }` });
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 2; q.name = 'multitud'; return q;
}
