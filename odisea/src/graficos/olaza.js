// La ola grande: un muro de agua con su cresta de espuma que viene hacia la nave, la levanta y pasa. Vive en el grupo que se inclina con el mar.
import * as THREE from '../../vendor/three.min.js';
import { suave, mezcla } from '../nucleo/mates.js';

// Perfil: [distancia a la cresta (negativo, hacia la nave), altura]
const PER = [[-13, -0.10], [-9, 0.03], [-6.4, 0.13], [-4.4, 0.29], [-2.9, 0.50], [-1.9, 0.72], [-1.15, 0.90], [-0.5, 0.985], [0.2, 1], [1.2, 0.95], [2.8, 0.83], [5, 0.64], [8, 0.41], [12, 0.18], [17, -0.10]], NX = 90;
export class Olaza {
  constructor(oceano, op = {}) {
    const W = op.ancho || 92, g = new THREE.BufferGeometry(), P = [], U = [], I = [], n = PER.length; for (let j = 0; j < n; j++) for (let i = 0; i <= NX; i++) { const u = i / NX * 2 - 1, x = Math.sign(u) * Math.pow(Math.abs(u), 1.3) * W / 2, cae = 1 - suave(0.45, 1, Math.abs(u)), on = 1 + 0.13 * Math.sin(x * 0.31 + 1) + 0.07 * Math.sin(x * 0.83 + 2); P.push(x, PER[j][1] * mezcla(0, on, cae) - (1 - cae) * 0.35, PER[j][0] + 1.5 * Math.sin(x * 0.12) + 0.5 * Math.sin(x * 0.45 + 1)); U.push(x, PER[j][1]); } for (let j = 0; j < n - 1; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const u = oceano.u; this.u = { uA: { value: 0 }, uSu: { value: op.suave ?? 1 } }; for (const k of ['uTiempo', 'uAstro', 'uAstroC', 'uHor', 'uCen']) this.u[k] = u[k]; for (const k of Object.keys(u)) if (k.startsWith('fog') || k.startsWith('uNie')) this.u[k] = u[k];
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, side: THREE.DoubleSide, vertexShader: 'varying vec3 vP,vN; varying vec2 vU; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `varying vec3 vP,vN; varying vec2 vU; uniform float uTiempo,uA,uSu; uniform vec3 uAstro,uAstroC,uHor,uCen;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float r(vec2 p){return n(p*.6)*.5+n(p*1.7+3.)*.3+n(p*4.3)*.2;}
      void main(){ vec2 q=vec2(vU.x,vU.y*7.+uTiempo*2.6); float a=r(q),e=.12; vec3 N=normalize(vN*sign(dot(vN,cameraPosition-vP))+vec3(a-r(q+vec2(e,0.)),0.,a-r(q+vec2(0.,e)))*3.2*mix(1.,uSu*min(1.,14./length(cameraPosition-vP)),step(uSu,.99))); vec3 V=normalize(cameraPosition-vP); float F=.03+.97*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N); vec3 cielo=mix(uHor,uCen,pow(clamp(R.y,0.,1.),.55));
        vec3 agua=mix(vec3(.010,.028,.036),vec3(.05,.16,.15),smoothstep(.35,1.,vU.y))*(uHor*1.3+uAstroC*.16+.05); vec3 col=mix(agua,cielo,F)+uAstroC*pow(max(dot(N,normalize(V+uAstro)),0.),90.)*.6;
        float ve=smoothstep(.55,.82,n(vec2(vU.x*1.3,vU.y*2.2+uTiempo*.9))+.25*n(q*3.)), cr=smoothstep(.80,.99,vU.y+.22*(n(vec2(vU.x*.9,uTiempo*1.4))-.5)); float es=clamp(cr+ve*.35*smoothstep(.05,.7,vU.y),0.,1.)*(.55+.45*n(q*2.3)); col=mix(col,uHor*1.25+uAstroC*.35+.05,es*.9);
        gl_FragColor=vec4(col,uA*smoothstep(-.09,.05,vU.y)); }` })); this.m.frustumCulled = false; this.m.renderOrder = 3; oceano.bal.add(this.m); this.o = oceano; this.R = 70; this.a = 0; this.H = op.H || 4.2; this.v = op.v || 11; this.pon();
  }
  // Lo que inclina la nave ahora mismo: de proa cuando viene, de popa cuando se va
  pendiente() { const q = this.R / 8.5; return this.viva ? q * Math.exp(0.5 - q * q * 0.5) * this.H / 9.5 : 0; }
  get viva() { return this.R > -46; }
  pon() { const { m, R, a } = this, k = mezcla(1, 0.16, suave(12, 3, Math.abs(R - 1))); m.position.set(Math.sin(a) * R, -0.3, Math.cos(a) * R); m.rotation.y = a; m.scale.set(1, this.H * k, 1); this.u.uA.value = suave(78, 58, R) * suave(-46, -26, R) * mezcla(1, 0.55, suave(9, 2, Math.abs(R))); m.visible = this.u.uA.value > 0.01; }
  paso(dt) { this.R -= this.v * dt; this.pon(); }
  quita() { this.m.parent?.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}
