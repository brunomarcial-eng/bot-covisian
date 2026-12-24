// El viento, que no se ve, visto: rachas que cruzan el aire, remolinos, granizo, y el odre de cuero donde Eolo los encierra.
import * as THREE from '../../vendor/three.min.js';
import { azar, limita, mezcla, suave } from '../nucleo/mates.js';

// Trazos que llenan una caja alrededor de la cámara y corren con el aire. Sirve para la racha, la lluvia, la espuma arrancada y el granizo
export class Racha {
  constructor(escena, op = {}) {
    const n = op.n || 420, B = op.caja || [34, 16, 34], g = new THREE.BufferGeometry(), S = new Float32Array(n * 2 * 4), P = new Float32Array(n * 2 * 3), R = azar(op.sem || 77);
    for (let i = 0; i < n; i++) { const a = [R(), R(), R(), R()]; for (const e of [0, 1]) { const k = (i * 2 + e) * 4; S.set([a[0], a[1], a[2], e ? a[3] + 2 : a[3]], k); } }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.BufferAttribute(S, 4));
    this.u = { uDes: { value: new THREE.Vector3() }, uVel: { value: new THREE.Vector3(1, 0, 0) }, uCam: { value: new THREE.Vector3() }, uCaja: { value: new THREE.Vector3(...B) }, uLargo: { value: op.largo || 0.10 }, uCol: { value: new THREE.Vector4(...(op.color || [0.8, 0.85, 0.9]), 0) } };
    this.m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: `attribute vec4 aS; uniform vec3 uDes,uVel,uCam,uCaja; uniform float uLargo; varying float vA;
      void main(){ float e=step(1.5,aS.w), r=aS.w-2.*e; vec3 q=aS.xyz*uCaja+uDes*(.75+.5*r); vec3 c=mod(q-uCam,uCaja)-uCaja*.5; float l=length(c/uCaja)*2.; vA=(1.-smoothstep(.55,1.,l))*(.35+.65*r)*(1.-e*.9); vec3 p=uCam+c-uVel*uLargo*(.5+r)*e; p.y+=.22*sin(p.x*.35+p.z*.3+r*20.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, fragmentShader: 'varying float vA; uniform vec4 uCol; void main(){ gl_FragColor=vec4(uCol.rgb,uCol.a*vA); }' }));
    this.m.frustumCulled = false; this.m.renderOrder = 7; this.m.visible = false; escena.add(this.m); this.a = 0; this.meta = 0; this.v = this.u.uVel.value;
  }
  // fuerza: 0..1 de lo que se ve; el vector dice hacia dónde sopla y cuánto corre
  pon(fuerza, x, y, z) { this.meta = fuerza; if (x !== undefined) this.v.set(x, y, z); return this; }
  color(r, g, b) { const c = this.u.uCol.value; c.x = r; c.y = g; c.z = b; }
  paso(dt, cam) { this.a += (this.meta - this.a) * Math.min(1, dt * 3.2); this.m.visible = this.a > 0.01; if (!this.m.visible) return; const d = this.u.uDes.value; d.addScaledVector(this.v, dt); this.u.uCam.value.copy(cam); this.u.uCol.value.w = this.a; }
  quita() { this.m.parent?.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}

// Un remolino: cintas en hélice que giran y se ensanchan con la altura
const helice = () => {
  const P = [], U = [], I = [], N = 46, R = azar(9); for (let k = 0; k < 9; k++) { const f0 = R() * 6.28, y0 = R() * 0.42, y1 = y0 + 0.42 + R() * 0.4, vu = 1.3 + R() * 1.1, an = 0.020 + R() * 0.035, r0 = 0.72 + R() * 0.40, o = P.length / 3; for (let i = 0; i <= N; i++) { const t = i / N, y = mezcla(y0, Math.min(1.1, y1), t), a = f0 + t * vu * 6.283; for (const e of [-1, 1]) { P.push(a, y + e * an * Math.sin(Math.PI * t), r0); U.push(t, e * 0.5 + 0.5); } if (i < N) { const q = o + i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
};
let HEL = null;
export class Remolino {
  constructor(escena, op = {}) {
    this.u = { uT: { value: Math.random() * 9 }, uR: { value: op.r || 1.5 }, uH: { value: op.h || 5 }, uA: { value: 0 }, uC: { value: new THREE.Color(...(op.color || [0.86, 0.90, 0.95])) }, uDob: { value: new THREE.Vector2() } };
    this.m = new THREE.Mesh(HEL ||= helice(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, vertexShader: `uniform float uT,uR,uH; uniform vec2 uDob; varying vec2 vU; varying float vY; void main(){ vU=uv; vY=position.y; float y=position.y, a=position.x-uT*(5.2-2.2*y), r=uR*position.z*(.16+.84*pow(y,.75))*(1.+.07*sin(uT*3.+y*9.)); vec2 d=uDob*y*y+vec2(sin(uT*1.7+y*3.),cos(uT*1.3+y*2.6))*.12*uR*y; gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(a)*r+d.x,y*uH,sin(a)*r+d.y,1.); }`, fragmentShader: 'varying vec2 vU; varying float vY; uniform float uA; uniform vec3 uC; void main(){ float b=smoothstep(0.,.35,vU.y)*smoothstep(1.,.65,vU.y), l=smoothstep(0.,.25,vU.x)*smoothstep(1.,.6,vU.x); gl_FragColor=vec4(uC,uA*b*l*.62*smoothstep(1.12,.55,vY)); }' }));
    this.m.frustumCulled = false; this.m.renderOrder = 6; escena.add(this.m); this.p = this.m.position; this.p.set(op.x || 0, op.y || 0, op.z || 0); this.meta = op.a ?? 1; this.r = op.r || 1.5;
  }
  dobla(x, z) { this.u.uDob.value.set(x, z); }
  paso(dt) { this.u.uT.value += dt; const a = this.u.uA; a.value += (this.meta - a.value) * Math.min(1, dt * 3); this.m.visible = a.value > 0.01; }
  quita() { this.m.parent?.remove(this.m); this.m.material.dispose(); }
}

// Una columna de humo lejana: sube, se deshilacha y se tuerce con el viento
export class Columna {
  constructor(escena, op = {}) {
    const g = new THREE.PlaneGeometry(1, 1, 1, 24).translate(0, 0.5, 0); this.u = { uT: { value: 7 }, uA: { value: op.a ?? 0.6 }, uC: { value: new THREE.Color(...(op.color || [0.30, 0.29, 0.30])) }, uTam: { value: new THREE.Vector3(op.r || 5, op.h || 60, op.tuerce ?? 0.35) } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, vertexShader: `uniform float uT; uniform vec3 uTam; varying vec2 vU; void main(){ vU=uv; float y=uv.y; vec4 c=modelMatrix*vec4(0.,0.,0.,1.); vec3 l=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])); float r=uTam.x*(.12+.88*pow(y,.8)); c.xyz+=l*(position.x*2.*r+uTam.y*uTam.z*y*y+uTam.x*.35*sin(y*7.-uT*.35)*y); c.y+=y*uTam.y; gl_Position=projectionMatrix*viewMatrix*c; }`, fragmentShader: `varying vec2 vU; uniform float uT,uA; uniform vec3 uC; uniform vec3 uTam; float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ float x=(vU.x-.5)*2.,y=vU.y,e=uTam.y/uTam.x*.22; vec2 q=vec2(x*1.3,y*e*2.4-uT*.42); float f=n(q)*.5+n(q*2.3+3.1)*.3+n(q*5.1-1.7)*.2; float b=smoothstep(1.,.15,abs(x+(f-.5)*.9)); float a=b*smoothstep(.22+.30*y,.72,f+.22*(1.-y))*smoothstep(0.,.03,y)*smoothstep(1.,.35,y); gl_FragColor=vec4(uC*(.82+.4*f),a*uA); }` }));
    this.m.frustumCulled = false; this.m.renderOrder = 5; this.m.position.set(op.x || 0, op.y || 0, op.z || 0); escena.add(this.m);
  }
  paso(dt) { this.u.uT.value += dt; }
  quita() { this.m.parent?.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}

// El odre: la piel de un buey de nueve años. Se hincha con cada viento, y con ellos dentro no para quieto. El cuello queda en el origen, hacia +y
const PERFIL = [[0.050, 0.06], [0.074, 0.05], [0.060, 0.02], [0.046, -0.02], [0.050, -0.07], [0.095, -0.13], [0.185, -0.22], [0.275, -0.34], [0.325, -0.48], [0.335, -0.62], [0.300, -0.76], [0.220, -0.88], [0.110, -0.96], [0.0, -0.985]], LN = 22;
// Piel de buey: pelo corto a mechones, manchas y costuras de tripa
let PIEL = null;
function piel() {
  if (PIEL) return PIEL; const N = 512, c = document.createElement('canvas'), q = document.createElement('canvas'); c.width = c.height = q.width = q.height = N; const g = c.getContext('2d'), b = q.getContext('2d'), R = azar(41); g.fillStyle = '#5b3a22'; g.fillRect(0, 0, N, N); b.fillStyle = '#808080'; b.fillRect(0, 0, N, N);
  const mancha = (x, y, r, col) => { for (const dx of [-N, 0, N]) { const z = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); z.addColorStop(0, col); z.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = z; g.fillRect(0, 0, N, N); } }; for (let i = 0; i < 26; i++) mancha(R() * N, R() * N, 30 + R() * 90, i % 3 ? 'rgba(34,18,9,.42)' : 'rgba(150,108,66,.34)');
  for (let i = 0; i < 15000; i++) { const x = R() * N, y = R() * N, a = 1.45 + 0.5 * Math.sin(x * 0.02 + 1) + 0.35 * Math.sin(y * 0.024) + (R() - 0.5) * 0.5, l = 5 + R() * 9, k = R(), f = [Math.cos(a) * l, Math.sin(a) * l]; g.strokeStyle = k > 0.55 ? `rgba(168,120,74,${0.10 + R() * 0.20})` : `rgba(24,12,6,${0.12 + R() * 0.22})`; g.lineWidth = b.lineWidth = 0.8 + R() * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + f[0], y + f[1]); g.stroke(); const v = k > 0.5 ? 190 : 70; b.strokeStyle = `rgba(${v},${v},${v},.35)`; b.beginPath(); b.moveTo(x, y); b.lineTo(x + f[0], y + f[1]); b.stroke(); }
  for (const z of [g, b]) { z.strokeStyle = z === g ? 'rgba(20,10,5,.9)' : '#202020'; z.lineWidth = 5; z.beginPath(); z.moveTo(6, 0); z.lineTo(6, N); z.stroke(); z.strokeStyle = z === g ? '#b99a6c' : '#f0f0f0'; z.lineWidth = 3.4; for (let y = 6; y < N; y += 22) { z.beginPath(); z.moveTo(0, y); z.lineTo(15, y + 9); z.stroke(); } }
  const t = (k, s) => { const T = new THREE.CanvasTexture(k); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.anisotropy = 4; if (s) T.colorSpace = THREE.SRGBColorSpace; return T; }; return (PIEL = { color: t(c, true), alto: t(q) });
}
export class Odre {
  constructor(padre, tex) {
    const g = new THREE.BufferGeometry(), n = PERFIL.length * (LN + 1), U = [], I = []; this.P = new Float32Array(n * 3); PERFIL.forEach((p, j) => { for (let i = 0; i <= LN; i++) U.push(i / LN * 3, j / (PERFIL.length - 1) * 2.2); }); for (let j = 0; j < PERFIL.length - 1; j++) for (let i = 0; i < LN; i++) { const a = j * (LN + 1) + i, b = a + LN + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); this.geo = g; this.lleno = 0; this.bulle = 0; this.t = 0; this.cerrado = 0;
    this.g = new THREE.Group(); const pi = piel(), cuero = new THREE.MeshStandardMaterial({ map: pi.color, bumpMap: pi.alto, bumpScale: 1.6, roughness: 0.74, metalness: 0, side: THREE.DoubleSide }); void tex; this.m = new THREE.Mesh(g, cuero); this.m.castShadow = true; this.m.frustumCulled = false; this.g.add(this.m);
    // costuras y patas atadas de la piel, y el cordón de plata
    const osc = new THREE.MeshStandardMaterial({ color: 0x3a2415, roughness: 0.8 }), pl = new THREE.MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.22, metalness: 0.95, emissive: 0x39434e, emissiveIntensity: 0.5 }); this.patas = [0.9, 2.3, 4.0, 5.5].map((a, i) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.046, 0.13, 12, 1).translate(0, 0.055, 0), osc); q.castShadow = true; q.userData = { a, j: i % 2 ? 10 : 6 }; this.g.add(q); return q; });
    this.cordon = new THREE.Group(); for (const [y, r] of [[-0.030, 0.050], [-0.014, 0.052], [0.002, 0.050]]) { const q = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0075, 8, 26), pl); q.rotation.x = Math.PI / 2 + 0.08; q.position.y = y; this.cordon.add(q); } for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.05, -0.012, 0], [0.082, -0.05, s * 0.03], [0.074, -0.14, s * 0.05], [0.10, -0.21, s * 0.045]].map((p) => new THREE.Vector3(...p))), 16, 0.006, 6), pl); this.cordon.add(q); } this.cordon.visible = false; this.g.add(this.cordon); this.pl = pl; padre.add(this.g); this.forma(0);
  }
  // lleno: 0 vacío y lacio, 1 a reventar; bulle: cuánto pelean los de dentro; cerrado: cuello apretado
  forma(dt) {
    this.t += dt; const { P, t, bulle: b } = this, f = this.lleno, c = 1 - 0.55 * this.cerrado; PERFIL.forEach(([r, y], j) => { const pan = suave(-0.05, -0.30, y), k = mezcla(1, mezcla(0.42, 1.06, f), pan) * (j < 5 ? c : 1), aplas = mezcla(0.34, 1, f); for (let i = 0; i <= LN; i++) { const a = i / LN * 6.2832, on = 1 + pan * (0.05 * Math.sin(a * 3 + y * 9) + b * 0.10 * Math.sin(a * 2 + t * 7.3 + y * 11) * Math.sin(t * 5.1 + y * 7 + a) + b * 0.05 * Math.sin(a * 5 - t * 13)), R = r * k * on, o = (j * (LN + 1) + i) * 3; P[o] = Math.cos(a) * R; P[o + 1] = y * mezcla(0.86, 1, f) - (1 - f) * 0.05 * pan * Math.sin(a * 2 + 1); P[o + 2] = Math.sin(a) * R * mezcla(1, aplas, pan); } });
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); const N = this.geo.attributes.normal; for (let j = 0; j < PERFIL.length; j++) { const a = j * (LN + 1), z = a + LN; for (const k of ['X', 'Y', 'Z']) { const v = (N['get' + k](a) + N['get' + k](z)) / 2; N['set' + k](a, v); N['set' + k](z, v); } }
    for (const q of this.patas) { const { a, j } = q.userData, i = Math.round(a / 6.2832 * LN), o = (j * (LN + 1) + i) * 3; q.position.set(P[o] * 0.94, P[o + 1], P[o + 2] * 0.94); _d.set(P[o], (j > 8 ? -0.5 : 0.35) * Math.hypot(P[o], P[o + 2]), P[o + 2]).normalize(); q.quaternion.setFromUnitVectors(_y, _d); }
  }
  ata(si) { this.cordon.visible = si; this.cerrado = si ? 1 : 0; this.forma(0); }
  // Con el cuello en p y apuntando hacia d (unitario)
  pon(x, y, z, dx, dy, dz) { this.g.position.set(x, y, z); this.g.quaternion.setFromUnitVectors(_y, _d.set(dx, dy, dz).normalize()); }
  quita() { this.g.parent?.remove(this.g); this.geo.dispose(); this.m.material.dispose(); this.pl.dispose(); }
}
const _y = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(); void limita;
