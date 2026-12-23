// Haces de luz que entran por las rendijas del caballo, con polvo en suspensión.
import * as THREE from '../../vendor/three.min.js';
import { uGlobal } from '../personajes/modelo.js';
import { azar } from '../nucleo/mates.js';
export class Haces {
  constructor(padre, n = 15) {
    const R = azar(61), g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1, 1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const a = new Float32Array(n * 4), b = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a[i * 4] = 0; a[i * 4 + 1] = R.entre(-0.55, 1.15); a[i * 4 + 2] = R.entre(-2.5, 2.6); a[i * 4 + 3] = R.entre(0.018, 0.075); b[i * 2] = R(); b[i * 2 + 1] = R.entre(0.35, 1); } g.setAttribute('aA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(b, 2)); g.instanceCount = n;
    this.u = { uTiempo: uGlobal.uTiempo, uDir: { value: new THREE.Vector3(0, 1, 0) }, uCol: { value: new THREE.Color(1, 1, 1) }, uLado: { value: -1 } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader: `attribute vec4 aA; attribute vec2 aB; uniform vec3 uDir; uniform float uLado,uTiempo; varying vec2 vUv; varying float vI; varying vec3 vP;
      void main(){ vec3 o=vec3(uLado*1.50*sqrt(max(.1,1.-aA.y*aA.y*.42)),5.85+aA.y,aA.z); vec3 d=-uDir; vec3 W=(modelMatrix*vec4(o,1.)).xyz; vec3 c=normalize(cross(d,cameraPosition-W)); float t=uv.y; vec3 p=W+d*t*2.9+c*position.x*aA.w*(1.+t*.8)*2.; vUv=uv; vP=p; vI=aB.y*(.75+.25*sin(uTiempo*(.6+aB.x)+aB.x*30.)); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying vec2 vUv; varying float vI; varying vec3 vP; uniform vec3 uCol; uniform float uTiempo; float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));} float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){ float x=abs(vUv.x-.5)*2.; float a=smoothstep(1.,.15,x)*smoothstep(0.,.05,vUv.y)*smoothstep(1.,.35,vUv.y); float d=.45+.75*n(vP*3.2+vec3(0.,uTiempo*.12,uTiempo*.05)); float m=smoothstep(.90,.985,n(vP*64.+vec3(uTiempo*.4,-uTiempo*.25,0.)))*2.2; gl_FragColor=vec4(uCol*a*vI*(d+m),1.); }` })); this.m.frustumCulled = false; this.m.renderOrder = 9; this.m.visible = false; padre.add(this.m);
  }
  pon(cielo, fuerza) { this.m.visible = fuerza > 0; if (fuerza <= 0) return; const d = this.u.uDir.value.copy(cielo.dir); this.u.uLado.value = d.x < 0 ? -1 : 1; const q = cielo.actual; this.u.uCol.value.copy(q.luz).multiplyScalar(q.fza * 0.020 * fuerza * (q.luna ? 0.8 : 1)); }
}
// Haces de sol que se cuelan entre las copas: columnas anchas y tenues, con motas, en los claros del bosque
export class Claros {
  constructor(padre, l) { // l: [x, y del suelo, z, ancho, largo]
    const R = azar(17), n = l.length, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), a = new Float32Array(n * 4), b = new Float32Array(n * 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); l.forEach(([x, y, z, w, L], i) => { a.set([x, y, z, w], i * 4); b.set([R(), L], i * 2); }); g.setAttribute('aA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(b, 2)); g.instanceCount = n;
    this.u = { uTiempo: uGlobal.uTiempo, uDir: { value: new THREE.Vector3(0, 1, 0) }, uCol: { value: new THREE.Color(0, 0, 0) } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader: `attribute vec4 aA; attribute vec2 aB; uniform vec3 uDir; uniform float uTiempo; varying vec2 vUv; varying float vI; varying vec3 vP;
      void main(){ vec3 c=normalize(cross(uDir,cameraPosition-aA.xyz)); float t=uv.y; vec3 p=aA.xyz+uDir*t*aB.y+c*position.x*aA.w*(1.-.35*t); vUv=uv; vP=p; float d=distance(cameraPosition,p); vI=(.70+.30*sin(uTiempo*(.22+.2*aB.x)+aB.x*30.))*smoothstep(1.2,5.,d)*smoothstep(46.,24.,d); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying vec2 vUv; varying float vI; varying vec3 vP; uniform vec3 uCol; uniform float uTiempo; float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ float x=abs(vUv.x-.5)*2., k=.35+.9*n(vec2(vUv.x*7.+uTiempo*.05,vUv.y*.6))*n(vec2(vUv.x*17.-uTiempo*.04,2.)); float a=pow(smoothstep(1.,.0,x),1.3)*smoothstep(0.,.12,vUv.y)*smoothstep(1.,.45,vUv.y); gl_FragColor=vec4(uCol*a*vI*k,1.); }` })); this.m.frustumCulled = false; this.m.renderOrder = 9; padre.add(this.m);
  }
  pon(cielo, f = 1) { const q = cielo.actual; if (!q) return; this.u.uDir.value.copy(cielo.dir); this.u.uCol.value.copy(q.luz).multiplyScalar(q.fza * 0.034 * f); this.m.visible = f > 0.01; }
}
