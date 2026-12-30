// Alta mar. La nave no se mueve de su sitio: lo que corre, sube e inclina el horizonte es el mar, con las mismas olas aquí y en la gráfica.
import * as THREE from '../../vendor/three.min.js';
import { uGlobal } from '../personajes/modelo.js';
import { conNiebla } from '../graficos/materiales.js';
import { limita } from '../nucleo/mates.js';
import { NE, HUNDE } from './telepilo.js';

// [dirección, longitud de onda, altura, velocidad, fase]
const OLAS = [[0.10, 46, 0.42, 8.2, 0], [-0.55, 29, 0.26, 6.6, 1.7], [0.62, 17, 0.15, 5.0, 4.1], [-0.20, 9.5, 0.075, 3.9, 2.2], [1.25, 6.1, 0.040, 3.0, 5.3]].map(([a, l, h, v, f]) => { const k = 6.2832 / l; return [Math.sin(a) * k, Math.cos(a) * k, h, v * k, f]; });
export const SUMA = OLAS.map(([x, z, h, w, f]) => `${h.toFixed(4)}*sin(dot(q,vec2(${x.toFixed(5)},${z.toFixed(5)}))+uTiempo*${w.toFixed(4)}+${f.toFixed(2)})`).join('+');
export class Oceano {
  constructor(padre, x0, nivel = 0) {
    this.x0 = x0; this.nivel = nivel; const g = new THREE.PlaneGeometry(2, 2, 150, 150); g.rotateX(-Math.PI / 2); { const p = g.attributes.position, f = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2.2); for (let i = 0; i < p.count; i++) { p.setX(i, 760 * f(p.getX(i))); p.setZ(i, 760 * f(p.getZ(i))); } }
    const u = this.u = conNiebla({ ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTiempo: uGlobal.uTiempo, uAmp: { value: 0.5 }, uDes: { value: new THREE.Vector2() }, uFuria: { value: 0 }, uEstela: { value: 1 }, uHoyo: { value: new THREE.Vector4(0, 0, 0, 0) }, uCasco: { value: 1 }, uX0: { value: x0 }, uAstro: { value: new THREE.Vector3(0, 1, 0) }, uAstroC: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uCen: { value: new THREE.Color() } });
    const m = new THREE.ShaderMaterial({ uniforms: u, fog: true, vertexShader: `#include <common>
      #include <fog_pars_vertex>
      varying vec3 vP,vN,vL; varying float vH; uniform float uTiempo,uAmp; uniform vec2 uDes; float alto(vec2 q){ return ${SUMA}; }
      void main(){ vec3 p=position; vec2 q=p.xz+uDes; float d=length(p.xz), k=uAmp*(1.-smoothstep(180.,620.,d)*.8); float h=alto(q),e=.35; vH=h; p.y=h*k; vN=normalize(vec3((alto(q-vec2(e,0.))-alto(q+vec2(e,0.)))*k,2.*e,(alto(q-vec2(0.,e))-alto(q+vec2(0.,e)))*k)); vL=vec3(q.x,p.y,q.y); vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=mat3(modelMatrix)*vN; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`, fragmentShader: `#include <common>
      #include <fog_pars_fragment>
      varying vec3 vP,vN,vL; varying float vH; uniform float uTiempo,uAmp,uFuria,uEstela,uCasco,uX0; uniform vec4 uHoyo; uniform vec2 uDes; uniform vec3 uAstro,uAstroC,uHor,uCen;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float ola(vec2 p){float t=uTiempo; return n(p*.35+vec2(t*.25,-t*.5))*.55+n(p*.9+vec2(-t*.4,-t*.7))*.27+n(p*2.3+vec2(t*.6,-t*.9))*.13+n(p*5.7-vec2(t*.9,t*.6))*.05;}
      // medio ancho del casco a la altura y en el largo de este punto del agua: la misma horma que nave.js, para que el mar se corte justo en la madera
      float casco(){ float t=min(abs(vP.z)/${(8.5 * NE[2]).toFixed(3)},1.), Y=(vP.y+${HUNDE.toFixed(3)})/${NE[1].toFixed(3)}, q=.95*pow(max(0.,(t-.72)/.28),2.1), g=1.18+.62*pow(t,3.2); if(Y<=q||t>.985) return 0.; float c=1.-pow(min(1.,(Y-q)/(g-q)),1.087); return ${NE[0].toFixed(3)}*(1.52*pow(max(0.,1.-pow(t,2.5)),.62)+.02)*pow(1.-c*c,.39); }
      void main(){ vec2 l=vL.xz-uDes; if(uHoyo.z>0.&&length(l-uHoyo.xy)<uHoyo.z) discard; float az=abs(l.y)/${(8.5 * NE[2]).toFixed(3)}, an=az<1.?${(1.52 * NE[0]).toFixed(3)}*pow(1.-pow(az,2.5),.62):0.; if(uCasco>.5&&az<1.1&&abs(vP.x-uX0)<casco()-.05) discard;
        vec3 V=normalize(cameraPosition-vP); float d=length(cameraPosition-vP), e=.05+d*.004; vec2 q=vL.xz; float a=ola(q),b=ola(q+vec2(e,0.)),c=ola(q+vec2(0.,e)); float k=(.85+.7*uFuria)/(1.+d*.006); vec3 N=normalize(vN+vec3((a-b)/e*k*.5,0.,(a-c)/e*k*.5));
        float F=.02+.98*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N); vec3 cielo=mix(uHor,uCen,pow(clamp(R.y,0.,1.),.55)); vec3 H=normalize(V+uAstro); float s=pow(max(dot(N,H),0.),380.)*9.+pow(max(dot(N,H),0.),60.)*.45;
        vec3 agua=vec3(.012,.030,.040)*(uHor*.8+uAstroC*.10)*(1.+1.4*smoothstep(.1,.8,vH)); vec3 col=mix(agua,cielo,F)+uAstroC*s;
        float cr=smoothstep(.34-.22*uFuria,.80,vH+.35*(n(q*.8+uTiempo*.3)-.5))*smoothstep(.42,.72,n(q*vec2(1.6,.7)-uTiempo*.4))*(.10+.9*uFuria); float hi=n(q*vec2(.16,3.2)+uTiempo*vec2(.1,.8)); cr+=uFuria*.30*smoothstep(.72,.92,hi)*smoothstep(90.,20.,d);
        float bo=abs(l.x)-an, es=(smoothstep(.95,.0,bo)*smoothstep(1.07,.88,az)*.55+smoothstep(.9,.0,abs(abs(l.x)-(.5+max(0.,${(8.5 * NE[2]).toFixed(2)}-l.y)*.20))-.25)*smoothstep(-34.,-4.,l.y)*step(l.y,${(8.5 * NE[2]).toFixed(2)})*.6+smoothstep(1.7,.2,abs(l.x))*step(l.y,-9.5)*smoothstep(-46.,-10.,l.y)*.55)*uEstela*smoothstep(.40,.64,n(q*mat2(1.5,.8,-.8,1.5)+uTiempo*vec2(.2,-.4))*.42+n(q*mat2(3.1,-2.2,2.2,3.1)-uTiempo*vec2(.3,.2))*.34+n(q*9.7+uTiempo*.4)*.24);
        col+=(uHor*1.15+uAstroC*.32)*(clamp(cr,0.,1.)*.8+es); gl_FragColor=vec4(col,1.);
        #include <fog_fragment>
      }` });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 1; this.bal = new THREE.Group(); this.bal.position.set(x0, nivel, 0); this.bal.add(this.m); padre.add(this.bal); this.amp = this.meta = 0.5; this.furia = 0; this.metaF = 0; this.vel = 6; this.cabeceo = this.balanceo = this.sube = 0; this.exC = this.exB = 0; /* lo que añade una ola grande */ this.alza = 0; this.quieto = 0; /* cuánto baja el mar respecto a quien mira, y si deja de mecerlo */ this.q = new THREE.Quaternion(); this.e = new THREE.Euler();
  }
  alto(x, z) { const t = uGlobal.uTiempo.value, d = this.u.uDes.value, X = x + d.x, Z = z + d.y; let s = 0; for (const [a, b, h, w, f] of OLAS) s += h * Math.sin(X * a + Z * b + t * w + f); return s * this.amp; }
  // meta: altura de las olas; furia: espuma; vel: lo que anda la nave; ladea: escora que le da la vela
  paso(dt, ladea = 0, deriva = 0) {
    const k = 1 - Math.exp(-0.8 * dt); this.amp += (this.meta - this.amp) * k; this.furia += (this.metaF - this.furia) * k; const u = this.u; u.uAmp.value = this.amp; u.uFuria.value = this.furia; u.uDes.value.y += this.vel * dt; u.uDes.value.x += deriva * dt; u.uEstela.value = limita(this.vel / 5);
    const a = this.alto(0, 7), b = this.alto(0, -7), c = this.alto(2.4, 0), d = this.alto(-2.4, 0), s = (a + b + c + d) / 4, f = 1 - Math.exp(-3 * dt); this.sube += (s * 0.72 - this.sube) * f; this.cabeceo += (Math.atan2(a - b, 14) * 0.85 + this.exC - this.cabeceo) * f; this.balanceo += (limita(Math.atan2(c - d, 4.8) * 0.6, -0.16, 0.16) + ladea + this.exB - this.balanceo) * f;
    const q = 1 - this.quieto; this.e.set(this.cabeceo * q, 0, -this.balanceo * q); this.q.setFromEuler(this.e); this.bal.quaternion.copy(this.q); this.bal.position.y = this.nivel - this.sube * q - this.alza;
  }
}
