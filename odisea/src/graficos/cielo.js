// Cielo y luz de cada momento: amanecer en la playa, entrada en Troya, ocaso y noche cerrada.
import * as THREE from '../../vendor/three.min.js';
import { uGlobal } from '../personajes/modelo.js';
import { uMundo } from './materiales.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z).normalize(), C = (r, g, b) => new THREE.Color(r, g, b);
// dir: hacia el astro · luz: color e intensidad de la direccional · amb: fuerza del ambiente · exp: exposición
export const MOMENTOS = {
  alba: { dir: V(-0.52, 0.17, 0.62), cen: C(0.16, 0.23, 0.33), hor: C(0.80, 0.62, 0.46), sol: C(3.4, 2.1, 1.2), luz: C(1, 0.74, 0.50), fza: 4.0, amb: 0.95, est: 0, nub: 0.75, nie: C(0.52, 0.44, 0.37), den: 0.0052, nieL: C(0.55, 0.34, 0.16), exp: 0.92, luna: 0 },
  tarde: { dir: V(-0.62, 0.36, 0.42), cen: C(0.17, 0.27, 0.42), hor: C(0.74, 0.62, 0.48), sol: C(3.2, 2.3, 1.5), luz: C(1, 0.80, 0.56), fza: 4.6, amb: 0.85, est: 0, nub: 0.6, nie: C(0.52, 0.45, 0.36), den: 0.0042, nieL: C(0.45, 0.30, 0.16), exp: 0.86, luna: 0 },
  ocaso: { dir: V(-0.90, 0.20, 0.18), cen: C(0.10, 0.12, 0.21), hor: C(0.78, 0.33, 0.13), sol: C(3.6, 1.3, 0.45), luz: C(1, 0.46, 0.18), fza: 4.2, amb: 0.55, est: 0.05, nub: 0.8, nie: C(0.30, 0.17, 0.10), den: 0.006, nieL: C(0.6, 0.22, 0.07), exp: 0.95, luna: 0 },
  egeo: { dir: V(-0.62, 0.50, 0.52), cen: C(0.085, 0.215, 0.45), hor: C(0.62, 0.72, 0.78), sol: C(3.0, 2.5, 1.8), luz: C(1, 0.84, 0.62), fza: 5.2, amb: 0.92, est: 0, nub: 0.72, nie: C(0.47, 0.54, 0.58), den: 0.0030, nieL: C(0.34, 0.26, 0.16), exp: 0.96, luna: 0 },
  bruma: { dir: V(0.66, 0.20, 0.50), cen: C(0.23, 0.29, 0.36), hor: C(0.74, 0.66, 0.58), sol: C(2.2, 1.5, 0.95), luz: C(1, 0.76, 0.54), fza: 3.0, amb: 1.05, est: 0, nub: 0.9, nie: C(0.52, 0.49, 0.46), den: 0.0145, nieL: C(0.50, 0.33, 0.18), exp: 0.90, luna: 0 },
  // la isla del loto: mañana húmeda, tarde quieta, ocaso violeta y anochecer con el bosque ardiendo
  loto: { dir: V(-0.50, 0.66, 0.40), cen: C(0.12, 0.27, 0.42), hor: C(0.80, 0.80, 0.60), sol: C(3.2, 2.7, 1.7), luz: C(1, 0.87, 0.58), fza: 6.2, amb: 0.95, est: 0, nub: 0.55, nie: C(0.42, 0.47, 0.29), den: 0.0125, nieL: C(0.66, 0.52, 0.20), exp: 1.08, luna: 0 },
  calma: { dir: V(-0.66, 0.40, -0.34), cen: C(0.17, 0.23, 0.33), hor: C(0.82, 0.66, 0.46), sol: C(3.3, 2.3, 1.3), luz: C(1, 0.76, 0.46), fza: 5.0, amb: 0.84, est: 0, nub: 0.7, nie: C(0.46, 0.38, 0.28), den: 0.0120, nieL: C(0.62, 0.38, 0.15), exp: 0.94, luna: 0 },
  sagrado: { dir: V(-0.80, 0.24, 0.30), cen: C(0.13, 0.12, 0.25), hor: C(0.76, 0.42, 0.38), sol: C(3.4, 1.6, 0.8), luz: C(1, 0.56, 0.32), fza: 4.4, amb: 0.80, est: 0.04, nub: 0.85, nie: C(0.34, 0.21, 0.23), den: 0.0110, nieL: C(0.62, 0.26, 0.14), exp: 1.0, luna: 0 },
  galerna: { dir: V(0.40, 0.55, 0.50), cen: C(0.050, 0.062, 0.080), hor: C(0.185, 0.215, 0.245), sol: C(0.4, 0.45, 0.5), luz: C(0.62, 0.74, 0.88), fza: 1.7, amb: 0.95, est: 0, nub: 1.0, nie: C(0.115, 0.140, 0.165), den: 0.0170, nieL: C(0.08, 0.10, 0.12), exp: 1.1, luna: 0 },
  huida: { dir: V(-0.82, 0.16, -0.20), cen: C(0.065, 0.060, 0.120), hor: C(0.62, 0.24, 0.12), sol: C(3.2, 1.1, 0.4), luz: C(1, 0.46, 0.22), fza: 3.4, amb: 0.95, est: 0.12, nub: 0.95, nie: C(0.20, 0.115, 0.085), den: 0.0110, nieL: C(0.55, 0.20, 0.07), exp: 1.14, luna: 0, fue: 0.35 },
  // la tierra de los cíclopes: mediodía limpio, el lucero de la tarde y la aurora de dedos de rosa
  cabras: { dir: V(0.56, 0.62, 0.46), cen: C(0.080, 0.200, 0.43), hor: C(0.66, 0.74, 0.76), sol: C(3.1, 2.6, 1.9), luz: C(1, 0.87, 0.66), fza: 5.6, amb: 0.92, est: 0, nub: 0.85, nie: C(0.49, 0.55, 0.55), den: 0.0050, nieL: C(0.36, 0.28, 0.17), exp: 0.96, luna: 0 },
  lucero: { dir: V(-0.80, 0.15, 0.50), cen: C(0.055, 0.075, 0.170), hor: C(0.58, 0.30, 0.22), sol: C(2.8, 1.2, 0.55), luz: C(1, 0.54, 0.32), fza: 2.4, amb: 0.80, est: 0.35, nub: 0.75, nie: C(0.20, 0.145, 0.150), den: 0.0085, nieL: C(0.45, 0.19, 0.09), exp: 1.12, luna: 0 },
  aurora: { dir: V(0.60, 0.24, 0.62), cen: C(0.17, 0.22, 0.36), hor: C(0.92, 0.56, 0.48), sol: C(3.3, 1.9, 1.2), luz: C(1, 0.68, 0.50), fza: 4.4, amb: 0.90, est: 0.05, nub: 0.95, nie: C(0.52, 0.40, 0.39), den: 0.0072, nieL: C(0.55, 0.30, 0.20), exp: 0.95, luna: 0 },
  // el canto sexto: la isla de Eolo, limpia de tanto viento; la noche en alta mar; y el país de Lamo, donde el pastor que vuelve saluda al que sale y nunca acaba de anochecer
  eolia: { dir: V(-0.58, 0.56, 0.48), cen: C(0.060, 0.185, 0.46), hor: C(0.70, 0.80, 0.86), sol: C(3.2, 2.7, 2.0), luz: C(1, 0.88, 0.68), fza: 5.4, amb: 0.90, est: 0, nub: 0.95, nie: C(0.52, 0.60, 0.65), den: 0.0026, nieL: C(0.36, 0.28, 0.17), exp: 0.94, luna: 0 },
  nocturna: { dir: V(-0.48, 0.46, 0.60), cen: C(0.0110, 0.0200, 0.044), hor: C(0.052, 0.078, 0.118), sol: C(1.8, 2.1, 2.5), luz: C(0.55, 0.72, 1.0), fza: 2.1, amb: 1.35, est: 1, nub: 0.40, nie: C(0.028, 0.042, 0.066), den: 0.0045, nieL: C(0.034, 0.048, 0.070), exp: 1.55, luna: 1 },
  lamo: { dir: V(0.70, 0.24, 0.46), cen: C(0.135, 0.185, 0.270), hor: C(0.80, 0.68, 0.46), sol: C(3.0, 2.1, 1.1), luz: C(1, 0.80, 0.50), fza: 4.0, amb: 0.92, est: 0.10, nub: 0.80, nie: C(0.46, 0.42, 0.34), den: 0.0056, nieL: C(0.50, 0.34, 0.16), exp: 0.98, luna: 0 },
  // el canto séptimo: Eea de mañana, el anochecer en que las fieras escuchan y el alba en que toca marcharse
  eea: { dir: V(0.54, 0.60, 0.46), cen: C(0.085, 0.210, 0.42), hor: C(0.72, 0.78, 0.72), sol: C(3.2, 2.7, 1.9), luz: C(1, 0.88, 0.64), fza: 5.8, amb: 0.95, est: 0, nub: 0.75, nie: C(0.45, 0.52, 0.44), den: 0.0074, nieL: C(0.52, 0.42, 0.20), exp: 1.02, luna: 0 },
  hechizo: { dir: V(-0.72, 0.34, 0.44), cen: C(0.060, 0.082, 0.185), hor: C(0.50, 0.34, 0.40), sol: C(2.6, 1.6, 1.35), luz: C(0.98, 0.72, 0.66), fza: 3.4, amb: 1.45, est: 0.45, nub: 0.7, nie: C(0.215, 0.195, 0.255), den: 0.0115, nieL: C(0.40, 0.23, 0.22), exp: 1.42, luna: 0 },
  rosada: { dir: V(0.66, 0.20, 0.52), cen: C(0.15, 0.20, 0.35), hor: C(0.94, 0.58, 0.50), sol: C(3.3, 1.9, 1.3), luz: C(1, 0.68, 0.54), fza: 4.2, amb: 0.95, est: 0.06, nub: 0.95, nie: C(0.50, 0.39, 0.40), den: 0.0070, nieL: C(0.54, 0.29, 0.21), exp: 1.0, luna: 0 },
  noche: { dir: V(0.40, 0.62, 0.52), cen: C(0.0095, 0.0165, 0.034), hor: C(0.040, 0.058, 0.088), sol: C(1.7, 1.95, 2.3), luz: C(0.52, 0.70, 1.0), fza: 1.55, amb: 1.15, est: 1, nub: 0.55, nie: C(0.020, 0.030, 0.047), den: 0.0085, nieL: C(0.030, 0.042, 0.060), exp: 1.5, luna: 1 },
  // el canto octavo: la tierra sin sol de los cimerios, la boca del Érebo con el río de fuego, el prado pálido de los muertos y la luz verde de la Gorgona
  cimeria: { dir: V(-0.40, 0.62, 0.56), cen: C(0.046, 0.058, 0.070), hor: C(0.150, 0.176, 0.186), sol: C(0.30, 0.34, 0.35), luz: C(0.66, 0.82, 0.94), fza: 1.05, amb: 0.95, est: 0, nub: 1.0, nie: C(0.094, 0.112, 0.120), den: 0.0330, nieL: C(0.040, 0.048, 0.050), exp: 1.20, luna: 0 },
  erebo: { dir: V(-0.46, 0.60, 0.50), cen: C(0.034, 0.048, 0.058), hor: C(0.155, 0.205, 0.205), sol: C(0.35, 0.48, 0.46), luz: C(0.60, 0.86, 0.88), fza: 1.8, amb: 1.25, est: 0, nub: 1.0, nie: C(0.098, 0.130, 0.132), den: 0.0205, nieL: C(0.070, 0.070, 0.060), exp: 1.30, luna: 0 },
  asfodelo: { dir: V(-0.34, 0.68, 0.44), cen: C(0.080, 0.088, 0.122), hor: C(0.320, 0.330, 0.385), sol: C(0.55, 0.58, 0.70), luz: C(0.80, 0.86, 1.0), fza: 1.9, amb: 1.30, est: 0, nub: 0.85, nie: C(0.215, 0.225, 0.268), den: 0.0235, nieL: C(0.080, 0.085, 0.110), exp: 1.28, luna: 0 },
  gorgona: { dir: V(0.10, 0.34, -0.90), cen: C(0.018, 0.040, 0.034), hor: C(0.090, 0.215, 0.140), sol: C(0.5, 1.5, 0.8), luz: C(0.46, 1.0, 0.66), fza: 2.1, amb: 1.10, est: 0, nub: 1.0, nie: C(0.040, 0.098, 0.066), den: 0.0190, nieL: C(0.10, 0.26, 0.15), exp: 1.36, luna: 0 },
  // el canto noveno: el sol a plomo sin un soplo en el mar de las Sirenas, el estrecho cerrado bajo la nube que nunca se va de Escila y la isla del Sol
  sirenas: { dir: V(-0.40, 0.72, 0.56), cen: C(0.105, 0.255, 0.43), hor: C(0.86, 0.86, 0.76), sol: C(3.3, 2.8, 2.0), luz: C(1, 0.90, 0.70), fza: 6.0, amb: 0.95, est: 0, nub: 0.35, nie: C(0.60, 0.61, 0.54), den: 0.0056, nieL: C(0.46, 0.38, 0.22), exp: 0.94, luna: 0 },
  estrecho: { dir: V(-0.62, 0.46, 0.34), cen: C(0.070, 0.092, 0.118), hor: C(0.300, 0.330, 0.340), sol: C(0.9, 0.8, 0.65), luz: C(0.92, 0.86, 0.76), fza: 2.3, amb: 1.0, est: 0, nub: 1.0, nie: C(0.185, 0.210, 0.222), den: 0.0125, nieL: C(0.16, 0.14, 0.11), exp: 1.08, luna: 0 },
  trinacia: { dir: V(-0.50, 0.62, 0.52), cen: C(0.085, 0.220, 0.43), hor: C(0.84, 0.78, 0.58), sol: C(3.5, 2.8, 1.7), luz: C(1, 0.87, 0.58), fza: 6.2, amb: 0.92, est: 0, nub: 0.65, nie: C(0.54, 0.52, 0.38), den: 0.0052, nieL: C(0.58, 0.44, 0.18), exp: 0.98, luna: 0 },
  // el canto décimo: Ogigia a media mañana, con la luz verde del bosque; la noche de luna llena de la fuga; y la mar en calma con las estrellas para gobernar
  ogigia: { dir: V(-0.46, 0.60, 0.50), cen: C(0.070, 0.200, 0.42), hor: C(0.76, 0.80, 0.68), sol: C(3.2, 2.7, 1.8), luz: C(1, 0.88, 0.62), fza: 6.0, amb: 1.0, est: 0, nub: 0.60, nie: C(0.44, 0.52, 0.42), den: 0.0070, nieL: C(0.54, 0.45, 0.20), exp: 1.04, luna: 0 },
  plenilunio: { dir: V(0.34, 0.60, 0.62), cen: C(0.0120, 0.0230, 0.048), hor: C(0.056, 0.086, 0.122), sol: C(1.9, 2.2, 2.6), luz: C(0.56, 0.76, 1.0), fza: 3.7, amb: 2.05, est: 1, nub: 0.45, nie: C(0.034, 0.054, 0.074), den: 0.0120, nieL: C(0.050, 0.072, 0.098), exp: 1.86, luna: 1 },
  incendio: { dir: V(0.40, 0.62, 0.52), cen: C(0.020, 0.017, 0.022), hor: C(0.30, 0.105, 0.036), sol: C(2.3, 1.45, 0.95), luz: C(0.72, 0.72, 0.86), fza: 1.35, amb: 1.25, est: 0.35, nub: 1.0, nie: C(0.066, 0.034, 0.021), den: 0.0125, nieL: C(0.060, 0.036, 0.024), exp: 1.42, luna: 1, fue: 1 },
};

export class Cielo {
  constructor(escena, renderer, calidad) {
    this.escena = escena; this.renderer = renderer;
    this.u = { uTiempo: uGlobal.uTiempo, uDir: { value: V(0, 1, 0) }, uCen: { value: C(0, 0, 0) }, uHor: { value: C(0, 0, 0) }, uSol: { value: C(0, 0, 0) }, uEst: { value: 0 }, uNub: { value: 0 }, uLuna: { value: 0 }, uFue: { value: 0 }, uFoto: { value: 0 }, tC: { value: null }, uGiro: { value: 0 }, uAlz: { value: 1 }, uTin: { value: C(1, 1, 1) } };
    const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec3 vD; void main(){vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww;}', fragmentShader: `
      varying vec3 vD; uniform float uTiempo,uEst,uNub,uLuna,uFue; uniform vec3 uDir,uCen,uHor,uSol;
      float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(vec3(i,1.)),h(vec3(i+vec2(1,0),1.)),f.x),mix(h(vec3(i+vec2(0,1),1.)),h(vec3(i+vec2(1,1),1.)),f.x),f.y);}
      float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
      /* la fotografía del cielo, girada para que su sol caiga en el del juego */
      uniform float uFoto,uGiro,uAlz; uniform sampler2D tC; uniform vec3 uTin;
      vec3 foto(vec3 d){ float az=atan(d.z,d.x)+uGiro, el=asin(clamp(d.y,-1.,1.)), e2=el>0.?pow(el/1.5707963,uAlz)*1.5707963:el*.25; vec2 u=vec2(az/6.2831853,1.-(.5-e2/3.1415927)/.53), gx=dFdx(u),gy=dFdy(u); gx.x-=floor(gx.x+.5); gy.x-=floor(gy.x+.5);
        vec3 c=textureGrad(tC,u,gx,gy).rgb; c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); c=c*1.2+4.2*pow(c,vec3(8.)); float lz=dot(c,vec3(.25,.6,.15)); c=mix(vec3(lz),c,.86)*vec3(1.02,1.08,1.02); c=mix(c,vec3(.56,.70,.86),.10+.30*exp(-max(d.y,0.)*8.)); c*=1.08*uTin; float m=max(dot(d,uDir),0.); return c+vec3(1.,.93,.82)*(pow(m,900.)*5.+smoothstep(.99965,.99985,m)*26.); }
      vec3 pintado(vec3 d){ float y=max(d.y,0.); vec3 c=mix(uHor,uCen,pow(y,.42)); float m=max(dot(d,uDir),0.);
        c+=uSol*(pow(m,5.)*.10+pow(m,40.)*.16)*mix(1.,.06,uLuna)*(1.-.6*y);
        vec3 lun=vec3(0.); float disco=0.;
        if(uLuna>.5){ float a=acos(clamp(m,0.,1.)); disco=smoothstep(.0245,.0232,a); vec3 X=normalize(cross(uDir,vec3(0,1,0))),Y=cross(X,uDir); vec2 q=vec2(dot(d,X),dot(d,Y))/.024; float crat=fb(q*2.3+4.); lun=uSol*(.55+.75*crat)*disco; c+=uSol*.0065*exp(-a*7.)+uSol*.03*exp(-a*34.); }
        else c+=uSol*4.*smoothstep(.99955,.9998,m);
        if(uEst>.01&&d.y>0.){ vec3 g=d*190.; vec3 i=floor(g),f=fract(g)-.5; float r=h(i); float s=smoothstep(.988,1.,r)*smoothstep(.34,.0,length(f+(h(i+3.)-.5)*.3)); float tw=.7+.3*sin(uTiempo*(2.+4.*h(i+9.))+r*90.); float via=pow(max(0.,1.-abs(dot(d,normalize(vec3(.62,.35,-.7))))*3.2),2.)*fb(d.xz*5.+d.y*3.); c+=(vec3(.85,.92,1.)*s*tw*1.1*(.3+h(i+5.))+vec3(.012,.013,.017)*via*1.6)*uEst*(1.-disco)*smoothstep(.0,.25,d.y); }
        c+=lun;
        if(uNub>0.&&d.y>.015){ vec2 p=d.xz/(d.y+.16)*1.25+vec2(uTiempo*.0045,0.); float q=fb(p+fb(p*1.7)*.6); float nb=smoothstep(.50,.86,q)*uNub*smoothstep(.015,.16,d.y); float bor=1.-smoothstep(.5,.8,q); vec3 cn=mix(uHor*.62,uHor*1.25+uSol*(.02+.16*pow(m,4.))*mix(1.,.022,uLuna),bor*.8+.2); c=mix(c,cn,nb*.85*(1.-.35*uFue)); }
        if(uFue>.01){ float yy=max(d.y,0.); vec2 a2=normalize(d.xz+1e-4)*2.2; float r1=fb(a2*1.7+vec2(uTiempo*.012,yy*2.2-uTiempo*.05)); float r2=fb(a2*4.1+vec2(yy*5.5-uTiempo*.10,3.)); float col=smoothstep(.40,.72,r1*.65+r2*.42)*smoothstep(.95,.10,yy); float pul=.86+.14*sin(uTiempo*1.7+r1*9.)*sin(uTiempo*.9); vec3 hu=mix(vec3(.016,.012,.013),vec3(.42,.135,.034)*pul,pow(clamp(1.-yy*1.55,0.,1.),2.2)*(.35+.9*r2)); c=mix(c,hu,col*.86*uFue); c+=vec3(.46,.145,.034)*pow(1.-yy,9.)*(.55+.6*r1)*pul*uFue; }
        return mix(c,uHor*.72,smoothstep(.0,-.12,d.y));
        }
      void main(){ vec3 d=normalize(vD), c=vec3(0.); if(uFoto<1.) c=pintado(d); if(uFoto>0.) c=mix(c,foto(d),uFoto); gl_FragColor=vec4(c,1.); }` });
    this.malla = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), mat); this.malla.frustumCulled = false; this.malla.renderOrder = -10; escena.add(this.malla);
    this.luz = new THREE.DirectionalLight(0xffffff, 1); this.luz.castShadow = calidad.sombra > 0; const s = this.luz.shadow; s.mapSize.setScalar(calidad.sombra || 512); s.camera.near = 1; s.camera.far = 130; s.bias = -0.0006; s.normalBias = 0.035; s.radius = 2.2; this.radio = 0; this.radioSombra(calidad.radioSombra || 26); escena.add(this.luz, this.luz.target);
    escena.fog = new THREE.FogExp2(0x000000, 0.004); this.entornos = {}; this.exposicion = 1;
  }
  radioSombra(r) { if (this.radio === r) return; this.radio = r; const c = this.luz.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); this.luz.shadow.normalBias = 0.0014 * r; }
  olvida() { // al dejar una isla se sueltan los reflejos de sus horas; los de Troya se quedan
    const E = this.entornos, A = this.escena; for (const n in E) if (!this.base?.has(n)) { if (A.environment === E[n]) A.environment = E[[...this.base || []][0]] || null; E[n].renderTarget?.dispose(); delete E[n]; }
  }
  prepara(nombres) { // mapas de entorno para reflejos en bronce, uno por momento
    this.base ||= new Set(nombres);
    const pm = new THREE.PMREMGenerator(this.renderer), s = new THREE.Scene(), m = this.malla.clone(); s.add(m); const suelo = new THREE.Mesh(new THREE.CircleGeometry(40, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial()); suelo.position.y = -1.6; s.add(suelo);
    for (const n of nombres) { const q = MOMENTOS[n]; this.entornos[n]?.renderTarget?.dispose(); if (q.foto && this.fotografia) { this.entornos[n] = this.fotografia(q); continue; } this.pinta(q); suelo.material.color.copy(q.hor).multiplyScalar(0.22).add(q.nie.clone().multiplyScalar(0.25)); this.entornos[n] = pm.fromScene(s, 0.02, 0.1, 100).texture; } pm.dispose(); suelo.geometry.dispose();
  }
  pinta(q) { const u = this.u; u.uDir.value.copy(q.dir); u.uCen.value.copy(q.cen); u.uHor.value.copy(q.hor); u.uSol.value.copy(q.sol); u.uEst.value = q.est; u.uNub.value = q.nub; u.uLuna.value = q.luna; u.uFue.value = q.fue || 0; u.uFoto.value = u.tC.value ? q.foto || 0 : 0; if (q.foto) { this.gira?.(q.dirF || q.dir); q.tin ? u.uTin.value.copy(q.tin) : u.uTin.value.setRGB(1, 1, 1); } }
  pon(nombre) { const q = MOMENTOS[nombre]; this.momento = nombre; this.escena.environment = this.entornos[nombre] || null; this.aplica(q); }
  mezcla(a, b, t) { // transición continua (el paso de las horas)
    const A = MOMENTOS[a], B = MOMENTOS[b], r = { ...A }; for (const k of ['cen', 'hor', 'sol', 'luz', 'nie', 'nieL']) r[k] = A[k].clone().lerp(B[k], t); for (const k of ['fza', 'amb', 'est', 'nub', 'den', 'exp']) r[k] = A[k] + (B[k] - A[k]) * t; r.fue = (A.fue || 0) * (1 - t) + (B.fue || 0) * t; r.foto = (A.foto || 0) * (1 - t) + (B.foto || 0) * t; if (r.foto) { const F = A.foto ? A : B; r.dirF = F.dir; r.tin = F.tin; } r.dir = A.dir.clone().lerp(B.dir, t).normalize(); r.luna = t > 0.5 ? B.luna : A.luna; this.escena.environment = this.entornos[t > 0.5 ? b : a] || null; this.aplica(r); return r;
  }
  aplica(q) {
    this.pinta(q); this.dir = q.dir; this.luz.color.copy(q.luz); this.luz.intensity = q.fza; this.escena.environmentIntensity = q.amb; this.escena.fog.color.copy(q.nie); this.escena.fog.density = q.den; uMundo.uNieblaLuz.value.set(q.nieL.r, q.nieL.g, q.nieL.b); uMundo.uNieblaDir.value.copy(q.dir); this.exposicion = q.exp; this.actual = q;
    if (this.mar) { const u = this.mar.material.uniforms; u.uAstro.value.copy(q.dir); u.uAstroC.value.copy(q.luz).multiplyScalar(q.fza * (q.luna ? 0.5 : 0.75)); u.uHor.value.copy(q.hor); u.uCen.value.copy(q.cen); }
  }
  sigue(x, y, z) { // la sombra acompaña a la cámara sin temblar
    const p = (this.radio * 2) / this.luz.shadow.mapSize.x * 4, q = (v) => Math.round(v / p) * p; const X = q(x), Y = q(y), Z = q(z); this.luz.target.position.set(X, Y, Z); this.luz.position.set(X, Y, Z).addScaledVector(this.dir, 62); this.luz.target.updateMatrixWorld(); this.luz.updateMatrixWorld();
  }
}
