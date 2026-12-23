// Texturas del mundo pintadas en la GPU al cargar: piedra, adobe, madera, losas, tierra...
// Cada una da dos mapas: color+rugosidad y normal+cavidad. No hay ni un archivo de imagen.
import * as THREE from '../../vendor/three.min.js';

const COMUN = /* glsl */`precision highp float; varying vec2 vUv; uniform float uSem;
float h1(vec2 p,float P){p=mod(p,P)+uSem; vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p,float P){return vec2(h1(p,P),h1(p+17.3,P));}
float n(vec2 p,float P){vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h1(i,P),h1(i+vec2(1,0),P),f.x),mix(h1(i+vec2(0,1),P),h1(i+vec2(1,1),P),f.x),f.y);}
float fbm(vec2 u,float P,int o){float s=0.,a=.5,t=0.; for(int i=0;i<8;i++){ if(i>=o)break; s+=a*n(u*P,P); t+=a; P*=2.; a*=.5;} return s/t;}
// voronoi repetible: x = distancia al borde, y = id de celda, z = distancia al centro
vec3 vor(vec2 u,float P,float J){vec2 x=u*P,i=floor(x),f=fract(x); float d=9.; vec2 mr,mg; for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 g=vec2(b,a); vec2 r=g+.5+(h2(i+g,P)-.5)*J-f; float q=dot(r,r); if(q<d){d=q;mr=r;mg=g;}}
 float e=9.; for(int a=-2;a<=2;a++)for(int b=-2;b<=2;b++){vec2 g=mg+vec2(b,a); vec2 r=g+.5+(h2(i+g,P)-.5)*J-f; if(dot(mr-r,mr-r)>1e-5) e=min(e,dot(.5*(mr+r),normalize(r-mr)));} return vec3(e,h1(i+mg+5.,P),sqrt(d));}
float S(float a,float b,float x){return smoothstep(a,b,x);}
`;
// Cada textura define: float H(vec2 u) altura 0..1  y  vec4 A(vec2 u) color lineal + rugosidad
const DEFS = {
  sillar: { esc: 4.0, fuerza: 7, glsl: `
   vec4 blo(vec2 u){ u+= (vec2(fbm(u,6.,3),fbm(u+.37,6.,3))-.5)*.022; float F=6.; float y=u.y*F, fi=floor(y); float N=3.+floor(h1(vec2(fi,3.),F)*2.); float x=u.x*N+h1(vec2(fi,9.),F); float ci=floor(x); vec2 f=vec2(fract(x),fract(y)); vec2 b=vec2(min(f.x,1.-f.x)/N*F,min(f.y,1.-f.y)); float r=.055; float d=length(max(vec2(.10)-b,0.)); return vec4(1.-S(.0,.10,d),mod(ci,N)+fi*7.,min(b.x,b.y),fi);}
   float H(vec2 u){vec4 b=blo(u); float g=fbm(u,24.,5),gr=fbm(u+.2,7.,3); float pic=S(.60,.75,fbm(u+.6,40.,3)); return b.x*(.62+.22*h1(vec2(b.y,1.),97.)+.16*gr)-.10*pic*b.x+.14*g;}
   vec4 A(vec2 u){vec4 b=blo(u); float id=h1(vec2(b.y,2.),97.); vec3 c=mix(vec3(.30,.262,.208),vec3(.40,.352,.278),id); c=mix(c,vec3(.255,.245,.225),S(.4,.8,h1(vec2(b.y,8.),97.))*.7); c*=.62+.72*fbm(u,16.,5); float hum=S(.52,.75,fbm(u+.11,3.,4)); c=mix(c,vec3(.085,.088,.066),hum*.55); c*=mix(.34,1.,b.x); return vec4(c,.90-.10*id);}` },
  adobe: { esc: 3.4, fuerza: 2.5, glsl: `
   float caida(vec2 u){return S(.585,.625,fbm(u+.31,4.,5)+.05*fbm(u,30.,2));}
   vec3 lad(vec2 u){float F=20.; float fi=floor(u.y*F),x=u.x*8.+.5*mod(fi,2.); vec2 f=vec2(fract(x),fract(u.y*F)); vec2 b=vec2(min(f.x,1.-f.x)*2.5,min(f.y,1.-f.y)); return vec3(S(.03,.20,min(b.x,b.y)+.06*(fbm(u,40.,3)-.5)),mod(floor(x),8.)+fi*9.,0.);}
   float grie(vec2 u){vec2 w=u+(vec2(fbm(u,9.,3),fbm(u+.5,9.,3))-.5)*.10; float v=vor(w,5.,.95).x; return (1.-S(0.,.020,v))*S(.45,.62,fbm(u+.7,3.,3));}
   float H(vec2 u){float c=caida(u); vec3 l=lad(u); float y=.72+.16*fbm(u,7.,4)+.07*fbm(u,60.,3)-.16*grie(u); return mix(y,.30+.20*l.x+.12*fbm(u,50.,3),c);}
   vec4 A(vec2 u){float c=caida(u); vec3 l=lad(u); vec3 y=mix(vec3(.47,.395,.292),vec3(.60,.52,.40),fbm(u,5.,5)); y*=.74+.5*fbm(u+.2,28.,4); y=mix(y,vec3(.30,.225,.15),S(.5,.75,fbm(u+.63,3.,4))*.65); y*=1.-.55*grie(u);
    float ch=S(.5,.78,fbm(vec2(u.x,u.y*.125+.4),16.,3)); y*=1.-.28*ch; vec3 b=mix(vec3(.25,.158,.095),vec3(.36,.24,.15),h1(vec2(l.y,4.),211.))*mix(.42,1.,l.x)*(.7+.6*fbm(u,40.,3)); return vec4(mix(y,b,c),.94);}` },
  madera: { esc: 1.6, fuerza: 3.2, glsl: `
   float H(vec2 u){float N=5.; float x=u.x*N,ci=floor(x),f=fract(x); float b=min(f,1.-f); vec2 g=vec2(u.x*1.,u.y)+vec2(h1(vec2(ci,1.),N),h1(vec2(ci,2.),N)); float v=fbm(vec2(g.x,g.y*.03125),64.,3); float w=fbm(vec2(g.x+.02*fbm(g,5.,2),g.y*.0625),32.,3); float gri=S(.66,.74,fbm(vec2(g.x+.5,g.y*.0625),32.,4)); return S(.0,.055,b)*(.72+.12*h1(vec2(ci,3.),N))+.17*(v-.5)+.12*(w-.5)-.30*gri;}
   vec4 A(vec2 u){float N=5.; float x=u.x*N,ci=floor(x),f=fract(x); float b=min(f,1.-f); vec2 g=vec2(u.x,u.y)+vec2(h1(vec2(ci,1.),N),h1(vec2(ci,2.),N)); float v=fbm(vec2(g.x,g.y*.03125),64.,3),w=fbm(vec2(g.x+.02*fbm(g,5.,2),g.y*.0625),32.,3); float gri=S(.66,.74,fbm(vec2(g.x+.5,g.y*.0625),32.,4)); vec3 c=mix(vec3(.105,.066,.040),vec3(.285,.195,.122),S(.25,.75,w*.6+v*.4)); c=mix(c,vec3(.23,.205,.175),.42*fbm(u+.3,4.,4)); c*=.72+.5*h1(vec2(ci,7.),N); c*=1.-.65*gri; c*=mix(.2,1.,S(0.,.05,b)); return vec4(c,.72+.18*v);}` },
  losas: { esc: 4.4, fuerza: 3.6, glsl: `
   vec3 lo(vec2 u){vec2 w=u+(vec2(fbm(u,8.,3),fbm(u+.5,8.,3))-.5)*.045; return vor(w,7.,.66);}
   float tie(vec2 u){return S(.40,.62,fbm(u+.77,4.,5));}
   float H(vec2 u){vec3 v=lo(u); float l=S(.02,.105,v.x)*(.60+.26*v.y+.10*fbm(u,14.,4))+.05*fbm(u,70.,2); float t=.50+.18*fbm(u,18.,5); return mix(l,max(l*.75,t),tie(u))+.05*S(.62,.7,fbm(u,90.,2));}
   vec4 A(vec2 u){vec3 v=lo(u); vec3 p=mix(vec3(.235,.215,.180),vec3(.365,.325,.262),v.y)*(.62+.72*fbm(u,18.,5)); p*=mix(.52,1.,S(.01,.07,v.x)); vec3 t=mix(vec3(.215,.165,.112),vec3(.325,.255,.175),fbm(u+.2,22.,5)); float k=max(tie(u),1.-S(.0,.05,v.x)); return vec4(mix(p,t,k*.85),mix(.66+.2*v.y,.97,k));}` },
  tierra: { esc: 3.6, fuerza: 4, glsl: `
   float pie(vec2 u){vec3 v=vor(u,22.,.9); float s=step(.72,v.y); return s*S(.42,.12,v.z)*(.5+.5*v.y);}
   float H(vec2 u){return .42+.26*fbm(u,6.,6)+.10*fbm(u,64.,3)+.30*pie(u);}
   vec4 A(vec2 u){vec3 c=mix(vec3(.245,.185,.122),vec3(.40,.318,.218),fbm(u,5.,6)); c*=.70+.6*fbm(u+.4,48.,4); float p=pie(u); c=mix(c,vec3(.36,.33,.28)*(.6+.6*h1(floor(u*22.),22.)),S(.02,.2,p)); return vec4(c,.97-.12*p);}` },
  arena: { esc: 5.0, fuerza: 2.6, glsl: `
   float on(vec2 u){float w=fbm(u,4.,4); return .5+.5*sin((u.y*26.+w*4.2+.6*sin(u.x*6.2832))*6.2832);}
   float H(vec2 u){return .4+.055*on(u)*S(.45,.7,fbm(u+.2,2.,3))+.30*fbm(u,5.,5)+.06*fbm(u,100.,2);}
   vec4 A(vec2 u){vec3 c=mix(vec3(.42,.345,.245),vec3(.56,.475,.350),fbm(u,4.,5)); c*=.82+.34*fbm(u,90.,2); c=mix(c,vec3(.27,.235,.18),S(.66,.72,fbm(u+.5,50.,3))*.6); return vec4(c,.96);}` },
  bronce: { esc: 1.0, fuerza: 1.6, glsl: `
   float H(vec2 u){return .5+.30*fbm(u,7.,2)+.05*fbm(u,50.,2);}
   vec4 A(vec2 u){float p=S(.46,.80,fbm(u,4.,6)); vec3 c=mix(vec3(.50,.315,.145),vec3(.130,.100,.062),p*.75); c=mix(c,vec3(.12,.18,.14),S(.66,.80,fbm(u+.3,9.,5))*.5); return vec4(c*(.80+.4*fbm(u,40.,3)),mix(.38,.66,p));}` },
  tela: { esc: 1.2, fuerza: 1.4, glsl: `
   float H(vec2 u){return .5+.10*sin(u.x*6.2832*90.)*sin(u.y*6.2832*90.)+.5*fbm(u,6.,4);}
   vec4 A(vec2 u){float f=fract(u.x*3.); float r=S(.10,.13,f)*S(.36,.33,f)+.6*S(.42,.44,f)*S(.50,.48,f); vec3 c=mix(vec3(.44,.355,.245),vec3(.235,.070,.040),r); c*=.62+.7*fbm(u,8.,5); c*=.9+.2*n(u*200.,200.); return vec4(c,.95);}` },
  paja: { esc: 1.3, fuerza: 4, glsl: `
   float H(vec2 u){float a=fbm(vec2(u.x+.15*fbm(u,4.,2),u.y*.0625),64.,3),b=fbm(vec2(u.x*.0625,u.y+.15*fbm(u+.3,4.,2)),64.,3); return max(a,b*.95)+.3*fbm(u,5.,3)*.5;}
   vec4 A(vec2 u){float h=H(u); vec3 c=mix(vec3(.17,.115,.055),vec3(.52,.40,.215),S(.42,.85,h)); return vec4(c*(.75+.5*fbm(u,9.,3)),.93);}` },
};
// Las de campo solo se pintan si la partida llega a Ísmaro
const DEFS3 = {
  hierba: { esc: 2.3, fuerza: 3.4, glsl: `
   float bri(vec2 u,float P,float a){ vec2 w=vec2(u.x+a*u.y+.05*fbm(u,6.,2),u.y); return fbm(vec2(w.x,w.y*.125),P,2); }
   float H(vec2 u){float a=bri(u,96.,1.),b=bri(u+.37,96.,-1.),c=bri(u+.61,64.,0.); return .30+.50*max(a,max(b,c))+.35*(fbm(u,7.,4)-.5);}
   vec4 A(vec2 u){float h=H(u); float g=fbm(u+.2,5.,5); vec3 v=mix(vec3(.085,.115,.030),vec3(.235,.270,.085),S(.45,.80,h)); vec3 s=mix(vec3(.20,.150,.075),vec3(.47,.395,.205),S(.45,.80,h)); vec3 c=mix(v,s,S(.42,.66,g)); c=mix(c,vec3(.175,.130,.085),S(.60,.72,fbm(u+.71,8.,4))*.75); return vec4(c*(.75+.5*fbm(u,30.,2)),.95);}` },
  roca: { esc: 4.2, fuerza: 9, glsl: `
   float gri(vec2 u,float P){vec2 w=u+(vec2(fbm(u,5.,4),fbm(u+.41,5.,4))-.5)*.20; return vor(vec2(w.x,w.y),P,.95).x;}
   float est(vec2 u){return fbm(vec2(u.x*.25+.0,u.y+.12*fbm(u,4.,3)),16.,4);}
   float H(vec2 u){float a=S(0.,.10,gri(u,4.)),b=S(0.,.06,gri(u+.3,9.)); return .20+.15*a+.05*b+.46*fbm(u,6.,6)+.42*(est(u)-.5)+.05*fbm(u,80.,2);}
   vec4 A(vec2 u){vec3 c=mix(vec3(.225,.205,.175),vec3(.435,.400,.345),fbm(u,5.,6)); c=mix(c,vec3(.36,.285,.20),S(.52,.74,fbm(u+.33,3.,5))*.7); c*=mix(.62,1.,S(0.,.06,gri(u,4.)))*mix(.84,1.,S(0.,.05,gri(u+.3,9.)))*(.72+.56*est(u)); float l=S(.58,.66,fbm(u+.8,11.,5)); c=mix(c,vec3(.33,.335,.235),l*.55); c=mix(c,vec3(.46,.30,.10),S(.68,.72,fbm(u+.15,17.,4))*.6); return vec4(c*(.75+.5*fbm(u,50.,3)),.90);}` },
  cana: { esc: 1.7, fuerza: 5, glsl: `
   float heb(vec2 u){vec2 w=vec2(u.x+.030*fbm(u,3.,3),u.y); return .55*fbm(vec2(w.x,w.y*.03125),96.,2)+.45*fbm(vec2(w.x+.4,w.y*.0625),48.,3);}
   float haz(vec2 u){float N=9.; float x=u.x*N+.35*sin(u.y*6.2832+h1(vec2(floor(u.x*N),2.),N)*6.); float f=fract(x); return sqrt(max(0.,1.-pow(abs(f*2.-1.),3.)));}
   float H(vec2 u){return .62*heb(u)+.22*haz(u)+.22*fbm(u,6.,3);}
   vec4 A(vec2 u){float h=heb(u); vec3 c=mix(vec3(.125,.095,.055),vec3(.50,.405,.245),S(.30,.72,h)); c=mix(c,vec3(.29,.275,.235)*(.55+.9*h),S(.40,.68,fbm(u+.5,3.,4))*.75); c*=mix(.55,1.05,haz(u)); return vec4(c*(.72+.55*fbm(u,8.,4)),.96);}` },
};
export const ESCALA = Object.fromEntries(Object.entries({ ...DEFS, ...DEFS3 }).map(([k, d]) => [k, d.esc]));

export function pintaTexturas(renderer, tam, campo = false) {
  const esc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; esc.add(q);
  const vs = 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}';
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()), sal = {}, antes = renderer.getRenderTarget(), tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  let sem = campo ? 11 : 1;
  for (const [k, d] of Object.entries(campo ? DEFS3 : DEFS)) {
    const T = k === 'bronce' || k === 'tela' ? tam / 2 : tam;
    const hacer = (main, srgb) => {
      const rt = new THREE.WebGLRenderTarget(T, T, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: aniso, depthBuffer: false });
      q.material = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: COMUN + d.glsl + main, uniforms: { uSem: { value: sem * 3.7 }, uPx: { value: 1 / T } }, depthTest: false, depthWrite: false });
      renderer.setRenderTarget(rt); renderer.render(esc, cam); q.material.dispose(); return rt.texture;
    };
    // El color se guarda con raíz cuadrada para no perder tonos oscuros; el material lo deshace.
    const color = hacer('void main(){vec4 c=A(vUv); gl_FragColor=vec4(sqrt(clamp(c.rgb,0.,1.)),c.a);}');
    const normal = hacer(`uniform float uPx; void main(){float e=uPx*1.5; float a=H(vUv+vec2(e,0.)),b=H(vUv-vec2(e,0.)),c=H(vUv+vec2(0.,e)),f=H(vUv-vec2(0.,e)),h=H(vUv);
      vec3 N=normalize(vec3((b-a),(f-c),e*2.*${(24 / d.fuerza).toFixed(3)})); float cav=clamp(.5+(h-.25*(a+b+c+f))*6.+.6*(h-.55),0.,1.); gl_FragColor=vec4(N*.5+.5,cav);}`);
    sal[k] = { color, normal }; sem++;
  }
  renderer.setRenderTarget(antes); renderer.toneMapping = tm; q.geometry.dispose();
  return sal;
}
