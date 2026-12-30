// Las sombras de los muertos: cualquier personaje del juego vuelto humo. `vida` va de 0 (sombra) a 1 (la sangre le ha devuelto la carne);
// `presencia` la hace aparecer o deshacerse; `herida` es el tajo del bronce, que la abre en jirones sin hacerle daño.
import * as THREE from '../../vendor/three.min.js';

const SALIDA = `#include <opaque_fragment>
  { vec3 nS=normalize(normal); float fr=1.-clamp(dot(normalize(vViewPosition),nS),0.,1.), lu=min(.42,dot(gl_FragColor.rgb,vec3(.30,.55,.15))), al=vMunP.y-uPie;
    vec3 qs=vMunP*vec3(2.6,1.5,2.6)-vec3(0.,uTiempo*.55,uTiempo*.18); float hu=n3(qs*2.)*.62+n3(qs*5.3+4.)*.38;
    float pie=smoothstep(.10,1.25,al+(hu-.5)*1.15), abre=smoothstep(uHerida-.10,uHerida+.12,hu+.18), llega=smoothstep(1.-uPres-.12,1.-uPres+.16,hu*.8+al*.10);
    vec3 gris=mix(vec3(lu),min(gl_FragColor.rgb,vec3(.5)),.20); vec3 som=(gris*vec3(1.05,1.32,1.34)*.95+vec3(.030,.044,.046))*(.70+.7*hu)+mix(vec3(0.),vec3(.20,.29,.29)+uTono,pow(fr,2.0))*.85;
    float a=clamp(.80+.30*pow(fr,1.3)+.95*(hu-.5),0.,1.)*pie*abre*llega;
    float v=smoothstep(-.07,.07,uVida*2.35-.12-al-(hu-.5)*.34), bor=v*(1.-v)*4.;
    gl_FragColor=vec4(mix(som,gl_FragColor.rgb,v)+vec3(1.25,.055,.02)*bor*step(.001,uVida)*step(uVida,.995),mix(a,1.,v)*mix(1.,abre,step(.001,uHerida))); if(gl_FragColor.a<.012) discard; }`;

function vela(m, u, extra = '') { // envuelve el material de siempre: misma malla, misma luz, otra salida
  const antes = m.onBeforeCompile, k = m.customProgramCacheKey(); m.transparent = true; m.alphaToCoverage = false; m.depthWrite = true;
  m.onBeforeCompile = (s, r) => { antes(s, r); Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uVida,uPres,uHerida,uPie; uniform vec3 uTono;').replace('#include <opaque_fragment>', SALIDA); if (extra) s.fragmentShader = s.fragmentShader.replace('void main() {', extra + '\nvoid main() {'); }; m.customProgramCacheKey = () => k + 'sombra'; return m;
}
const HUECO = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true });
// Con pelo de tiras (la melena del león) por delante solo va el cuerpo: las tiras están recortadas por el dibujo y taparían lo de detrás
const HUECO_PELO = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true }); HUECO_PELO.customProgramCacheKey = () => 'huecoPelo';
HUECO_PELO.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aHeb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nif(aHeb.w>.25) transformed=vec3(0.,.6,0.);'); };
// per: lo que devuelve creaPersonaje (con sus armas ya colgadas)
export function ensombrece(per, { tono = [0.10, 0.22, 0.20], vida = 0, presencia = 1 } = {}) {
  const u = { uVida: { value: vida }, uPres: { value: presencia }, uHerida: { value: 0 }, uPie: { value: 0 }, uTono: { value: new THREE.Color(...tono) } }, l = []; per.raiz.traverse((o) => { if (o.isMesh) l.push(o); });
  const hechos = new Map(); for (const o of l) { let m = hechos.get(o.material); if (!m) { m = o.material === per.mat ? per.mat : o.material.clone(); if (m !== per.mat) { m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = o.material.customProgramCacheKey; } hechos.set(o.material, vela(m, u)); } o.material = m; o.renderOrder = 4; o.castShadow = false; }
  // la profundidad va por delante, así no se ven los miembros de detrás a través del cuerpo
  const h = new THREE.SkinnedMesh(per.malla.geometry, HUECO); h.bindMode = 'detached'; h.bind(per.esq.esqueleto, new THREE.Matrix4()); h.boundingSphere = per.malla.boundingSphere; h.computeBoundingSphere = () => {}; h.renderOrder = 3; per.raiz.add(h); const pon = per.pon; per.pon = (n) => { pon(n); h.geometry = per.malla.geometry; };
  return { u, hueco: h, pon({ vida: v, presencia: p, herida: q, pie: y } = {}) { if (v !== undefined) { u.uVida.value = v; per.malla.castShadow = v > 0.6; } if (p !== undefined) { u.uPres.value = p; per.raiz.visible = p > 0.01; } if (q !== undefined) u.uHerida.value = q; if (y !== undefined) u.uPie.value = y; h.visible = u.uPres.value > 0.5 && u.uHerida.value < 0.05; }, quita() { for (const m of hechos.values()) if (m !== per.mat) m.dispose(); } };
}
// Lo mismo para un animal (Bestia): su material trae el ruido con otro nombre
export function ensombreceBestia(cu, { tono = [0.10, 0.22, 0.20], presencia = 1 } = {}) {
  const u = { uVida: { value: 0 }, uPres: { value: presencia }, uHerida: { value: 0 }, uPie: { value: 0 }, uTono: { value: new THREE.Color(...tono) } }; vela(cu.mat, u, 'float n3(vec3 p){ return texture(uRuido,p/12.).a; }'); cu.raiz.traverse((o) => { if (o.isMesh) { o.renderOrder = 4; o.castShadow = false; } });
  const h = new THREE.SkinnedMesh(cu.malla.geometry, cu.malla.geometry.attributes.aHeb ? HUECO_PELO : HUECO); h.bindMode = 'detached'; h.bind(cu.esqueleto, new THREE.Matrix4()); h.boundingSphere = cu.malla.boundingSphere; h.computeBoundingSphere = () => {}; h.renderOrder = 3; cu.raiz.add(h); const det = cu.detalle; cu.detalle = (d) => { det.call(cu, d); h.geometry = cu.malla.geometry; };
  return { u, hueco: h, pon({ presencia: p, herida: q, pie: y } = {}) { if (p !== undefined) { u.uPres.value = p; cu.raiz.visible = p > 0.01; } if (q !== undefined) u.uHerida.value = q; if (y !== undefined) u.uPie.value = y; h.visible = u.uPres.value > 0.5 && u.uHerida.value < 0.05; }, quita() {} };
}
