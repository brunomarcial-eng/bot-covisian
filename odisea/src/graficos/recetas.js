// Las piedras, la grava y los enlucidos de la versión nueva: conservan el dibujo, el bulto y la rugosidad de los de siempre
// (juntas hondas, sillares almohadillados, cantos rodados) y toman de las fotografías el color y el grano fino.
import { DEFS, DEFS3, DEFS4, DEFS5, DEFS6 } from './texturas.js';

// cantos rodados: x altura del canto, y cuál es, z si hay canto
const CANTOS = `
  vec3 canto(vec2 u,float P,float q){ vec3 v=vor(u,P,.82); float hay=step(1.-q,fract(v.y*7.31+.17)), d=clamp(v.x*3.1,0.,1.); return vec3(hay*sqrt(1.-(1.-d)*(1.-d))*(.55+.45*fract(v.y*3.7)),v.y,hay*S(.04,.16,v.x)); }
  vec3 grava(vec2 u,float A,float B,float C,float q){ vec3 a=canto(u,A,q*.55),b=canto(u+.31,B,q*.8),c=canto(u+.63,C,q); b.x*=.62; c.x*=.36; vec3 r=a; if(b.x>r.x) r=b; if(c.x>r.x) r=c; return r; }
  vec3 tonoPiedra(float id){ float t=fract(id*13.7); vec3 c=mix(vec3(.50,.47,.42),vec3(.80,.77,.71),fract(id*5.3)); c=mix(c,vec3(.44,.45,.46),step(.62,t)*.8); return mix(c,vec3(.62,.50,.40),step(.88,t)*.6); }
`;
// Los que no tienen fotografía propia: su dibujo y su bulto de siempre, con el grano, el claroscuro y el filo de una fotografía parecida.
// esc: a qué tamaño va la foto; mez: cuánto manda en el color; alz: cuánto en la altura; sat y tono: sin virar a amarillo; ao: hondura de los rincones
const injerto = (glsl, sem, foto, { k, esc = 1, mez = 0.6, alz = 0.22, fino = 0.6, sat = 0.82, tono = '1.,1.,1.', ao = 4, base = 0.74, filo = '', T = 1 }) => ({ sem, fotos: [foto], k, T, glsl: glsl + `
    float alto(vec2 u){ return clamp(H(u)+${alz.toFixed(3)}*(textureLod(n0,u*${esc.toFixed(2)},1.).b-.5),0.,1.); }
    vec4 color(vec2 u,out float ao){ vec4 a=A(u); const vec3 W=vec3(.3,.6,.1); vec3 p=texture2D(c0,u*${esc.toFixed(2)}).rgb, m=textureLod(c0,vec2(.5),12.).rgb; float l=dot(p*p,W)/max(dot(m*m,W),.01); a.rgb*=mix(1.,clamp(l,.40,1.75),${mez.toFixed(3)}); float g=dot(a.rgb,W); a.rgb=mix(vec3(g),a.rgb,${sat.toFixed(3)})*vec3(${tono}); float e=.0055,h=H(u); ao=clamp(${base.toFixed(3)}+(h-.25*(H(u+vec2(e,0.))+H(u-vec2(e,0.))+H(u+vec2(0.,e))+H(u-vec2(0.,e))))*${ao.toFixed(2)}+.45*(h-.55),.22,1.); return a; }
    vec2 fino(vec2 u){ vec2 f=(texture2D(n0,u*${esc.toFixed(2)}).xy*2.-1.)*${fino.toFixed(3)}; ${filo} return f; }` });
// k: cuánto pesa el relieve en la normal; fino: el grano que pone la fotografía; T: tamaño del horneado
export const RECETA = {
  bronce: injerto(DEFS.bronce.glsl.replace('float H(vec2 u){return .5+.30*fbm(u,7.,2)+.05*fbm(u,50.,2);}', 'float H(vec2 u){ float m=1.-S(.0,.85,vor(u,13.,.85).z); return .42+.22*fbm(u,6.,2)+.24*m+.05*fbm(u,60.,2); }'), 25.9, 'arena', { k: 0.050, mez: 0.18, alz: 0.03, fino: 0.10, sat: 0.86, ao: 2, base: 0.86, T: 0.5 }),
  tela: injerto(DEFS.tela.glsl, 29.6, 'adobe', { k: 0.045, mez: 0.12, alz: 0.04, fino: 0.12, sat: 0.92, ao: 2, base: 0.86, filo: 'f+=vec2(cos(u.x*6.2832*128.)*step(0.,sin(u.y*6.2832*64.)),cos(u.y*6.2832*128.)*step(0.,-sin(u.x*6.2832*64.)))*.20;' }),
  corteza: injerto(DEFS4.corteza.glsl, 114.7, 'madera', { k: 0.20, mez: 0.55, alz: 0.16, fino: 0.8, sat: 0.72, ao: 5, base: 0.70 }),
  palmera: injerto(DEFS4.palmera.glsl, 118.4, 'paja', { k: 0.19, mez: 0.5, alz: 0.16, fino: 0.7, sat: 0.70, ao: 5, base: 0.70 }),
  musgo: injerto(DEFS4.musgo.glsl, 122.1, 'roca', { k: 0.165, esc: 2, mez: 0.72, alz: 0.20, fino: 0.95, sat: 0.84, ao: 5, base: 0.72, T: 2 }),
  hojarasca: injerto(DEFS4.hojarasca.glsl, 125.8, 'tierra', { k: 0.115, mez: 0.62, alz: 0.14, fino: 0.55, sat: 0.74, tono: '.98,1.,.96', ao: 5, base: 0.72, T: 2 }),
  queso: injerto(DEFS5.queso.glsl, 40.7, 'arena', { k: 0.055, mez: 0.25, alz: 0.08, fino: 0.30, sat: 0.84, ao: 4, base: 0.82, T: 0.5 }),
  canteria: injerto(DEFS6.canteria.glsl, 40.7, 'roca', { k: 0.105, esc: 2, mez: 0.50, alz: 0.10, fino: 0.55, sat: 0.62, tono: '1.02,1.,.97', ao: 4, base: 0.78, T: 2 }),
  estuco: injerto(DEFS6.estuco.glsl, 44.4, 'adobe', { k: 0.050, mez: 0.45, alz: 0.14, fino: 0.55, sat: 0.62, tono: '1.02,1.,.97', ao: 4, base: 0.84 }),
  marmol: injerto(DEFS6.marmol.glsl, 48.1, 'roca', { k: 0.020, esc: 2, mez: 0.16, alz: 0.02, fino: 0.08, sat: 0.55, ao: 1, base: 0.92 }),
  plata: injerto(DEFS6.plata.glsl, 51.8, 'arena', { k: 0.040, mez: 0.12, alz: 0.02, fino: 0.06, sat: 0.9, ao: 1, base: 0.9, T: 0.5 }),
  losas: { sem: 14.8, fotos: ['roca', 'tierra'], k: 0.150, glsl: DEFS.losas.glsl + CANTOS + `
    vec2 trozo(vec2 u,vec3 v){ return u*1.6+vec2(h1(vec2(floor(v.y*97.),3.),211.),h1(vec2(floor(v.y*97.),9.),211.)); }
    float alto(vec2 u){ vec3 v=lo(u); vec3 g=grava(u,40.,72.,128.,.50); float r=textureLod(n0,trozo(u,v),1.).b, su=.14+.14*fbm(u,18.,4)+.12*g.x; float l=S(.020,.12,v.x)*(.66+.20*v.y+.10*fbm(u,14.,4)+.09*(r-.5)); l-=.10*S(.60,.72,fbm(u+.6,34.,3))*S(.05,.12,v.x); float t=.42+.26*fbm(u,18.,4)+.06*fbm(u,70.,3)+.16*g.x; return mix(max(l,su),max(l*.80,t),tie(u)*.92); }
    vec4 color(vec2 u,out float ao){ vec3 v=lo(u); vec3 g=grava(u,40.,72.,128.,.50); vec4 p=texture2D(c0,trozo(u,v)); p.rgb*=p.rgb; float cl=dot(p.rgb,vec3(.3,.6,.1)); p.rgb=mix(vec3(cl),p.rgb,.75); { vec3 pm=textureLod(c0,vec2(.5),12.).rgb; p.rgb=mix(pm*pm*vec3(.99,1.,1.),p.rgb,.52); } p.rgb*=mix(vec3(.80,.83,.86),vec3(1.20,1.18,1.13),v.y)*(.66+.62*fbm(u,18.,4)); p.rgb*=mix(.34,1.,S(.018,.10,v.x));
      vec4 e=texture2D(c1,u*1.22); e.rgb*=e.rgb; float el=dot(e.rgb,vec3(.3,.6,.1)); e.rgb=mix(vec3(el),e.rgb,.84)*(.46+.52*fbm(u+.4,24.,4))*vec3(1.,.97,.91); vec4 q=texture2D(c0,u*5.+g.y*3.1); q.rgb*=q.rgb; e.rgb=mix(e.rgb,tonoPiedra(g.y)*vec3(1.,.95,.87)*(.10+.95*dot(q.rgb,vec3(.33))),S(.10,.34,g.x)*.80);
      float L=S(.015,.10,v.x)*.80, su=max(1.-S(.015,.065,v.x),tie(u)*S(.0,.14,(.42+.26*fbm(u,18.,4)+.16*g.x)-L*(.66+.20*v.y)+.12)); ao=mix(mix(.20,1.,S(.0,.12,v.x)),.52+.48*S(.0,.45,g.x),su); return mix(p,e,su); }
    vec2 fino(vec2 u){ vec3 v=lo(u); return (texture2D(n0,trozo(u,v)).xy*2.-1.)*S(.02,.10,v.x)*.42; }` },
  tierra: { sem: 18.5, fotos: ['tierra', 'roca'], k: 0.165, glsl: CANTOS + `
    vec3 gr(vec2 u){ return grava(u,30.,54.,104.,.24+.46*S(.40,.66,fbm(u+.7,4.,3))); }
    float alto(vec2 u){ vec3 g=gr(u); return .22+.30*fbm(u,7.,5)+.12*fbm(u,56.,4)+.28*g.x+.10*(textureLod(n0,u,1.).b-.5); }
    vec4 color(vec2 u,out float ao){ vec3 g=gr(u); vec4 e=texture2D(c0,u); e.rgb*=e.rgb; float l=dot(e.rgb,vec3(.3,.6,.1)); e.rgb=mix(vec3(l),e.rgb,.82)*(.44+.52*fbm(u+.4,20.,4))*vec3(1.,.97,.92); vec4 q=texture2D(c1,u*5.+g.y*3.1); q.rgb*=q.rgb; e.rgb=mix(e.rgb,tonoPiedra(g.y)*vec3(.98,.90,.80)*(.10+.90*dot(q.rgb,vec3(.33))),S(.10,.36,g.x)*.80); ao=.46+.54*S(.02,.42,g.x+.55*fbm(u,30.,3)); return e; }
    vec2 fino(vec2 u){ return (texture2D(n0,u).xy*2.-1.)*.7; }` },
  sillar: { sem: 3.7, fotos: ['roca', 'arena'], k: 0.185, glsl: DEFS.sillar.glsl + `
    vec2 desv(vec2 u,out vec4 b){ b=blo(u); return u*2.+vec2(h1(vec2(b.y,31.),211.),h1(vec2(b.y,47.),211.)); }
    float alto(vec2 u){ vec4 b; vec2 w=desv(u,b); float f=textureLod(n0,w,1.).b, pic=S(.58,.74,fbm(u+.6,40.,3)); return b.x*(.52+.18*h1(vec2(b.y,1.),97.)+.24*(fbm(u+.2,7.,4)-.4)+.34*(f-.45)+.16*(fbm(u,24.,4)-.5)-.11*pic)+.10*textureLod(n1,u*3.,1.).b*(1.-b.x); }
    vec4 color(vec2 u,out float ao){ vec4 b; vec2 w=desv(u,b); vec4 c=texture2D(c0,w); c.rgb*=c.rgb; c.rgb=mix(vec3(dot(c.rgb,vec3(.3,.6,.1))),c.rgb,.80); float id=h1(vec2(b.y,2.),97.),i2=h1(vec2(b.y,8.),97.); vec3 t=mix(vec3(.80,.78,.74),vec3(1.06,1.02,.94),id); t=mix(t,vec3(.68,.70,.72),S(.45,.85,i2)*.8); c.rgb*=t*(.62+.62*fbm(u,16.,4)); float man=S(.50,.74,fbm(u+.11,3.,4)); c.rgb=mix(c.rgb,c.rgb*vec3(.44,.47,.42),man*.65); vec4 m=texture2D(c1,u*3.); m.rgb*=m.rgb; float pic=S(.58,.74,fbm(u+.6,40.,3)); ao=mix(.14,1.,S(.05,.80,b.x))*mix(.70,1.,texture2D(n0,w).a)*(1.-.38*pic); return mix(vec4(m.rgb*vec3(.28,.27,.25),.97),c,S(.12,.62,b.x)); }
    vec2 fino(vec2 u){ vec4 b; vec2 w=desv(u,b); return (texture2D(n0,w).xy*2.-1.)*b.x*1.1; }` },
  muro: { sem: 7.4, fotos: ['adobe', 'tierra'], k: 0.075, glsl: DEFS.adobe.glsl + `
    float alto(vec2 u){ float c=caida(u); vec3 l=lad(u); return mix(.72+.24*textureLod(n0,u,1.).b+.12*(fbm(u,7.,4)-.5)+.05*fbm(u,60.,3)-.14*grie(u),.24+.24*l.x+.16*textureLod(n1,u*2.+l.y*.37,1.).b*l.x,c); }
    vec4 color(vec2 u,out float ao){ float c=caida(u); vec3 l=lad(u); vec4 e=texture2D(c0,u); e.rgb*=e.rgb; e.rgb=mix(vec3(dot(e.rgb,vec3(.3,.6,.1))),e.rgb,.60); e.rgb*=1.-.5*grie(u); float ch=S(.5,.78,fbm(vec2(u.x,u.y*.125+.4),16.,3)); e.rgb*=mix(vec3(1.),vec3(.68,.64,.58),ch*.75)*(.80+.40*fbm(u+.2,28.,4)); e.rgb=mix(e.rgb,e.rgb*vec3(.62,.58,.52),S(.5,.75,fbm(u+.63,3.,4))*.75); vec4 b=texture2D(c1,u*2.+l.y*.37); b.rgb*=b.rgb; b.rgb*=mix(vec3(.72,.60,.50),vec3(1.08,.92,.80),h1(vec2(l.y,4.),211.))*mix(.34,1.,l.x); float bo=S(.02,.30,abs(fbm(u+.31,4.,5)+.05*fbm(u,30.,2)-.605)*12.); ao=mix(1.-.35*grie(u),mix(.36,1.,l.x),c)*mix(.58,1.,bo); return mix(e,b,c); }
    vec2 fino(vec2 u){ float c=caida(u); vec3 l=lad(u); return mix((texture2D(n0,u).xy*2.-1.)*1.5,(texture2D(n1,u*2.+l.y*.37).xy*2.-1.)*l.x*.9,c); }` },
  roca: { sem: 44.4, fotos: ['roca', 'arena'], k: 0.21, glsl: DEFS3.roca.glsl + `
    float alto(vec2 u){ return H(u)*.86+.30*(textureLod(n0,u,1.).b-.4); }
    vec4 color(vec2 u,out float ao){ vec4 c=texture2D(c0,u); c.rgb*=c.rgb; c.rgb=mix(vec3(dot(c.rgb,vec3(.3,.6,.1))),c.rgb,.80)*(.60+.72*est(u)); float a=S(0.,.07,gri(u,4.)),b=S(0.,.05,gri(u+.3,9.)); ao=mix(.42,1.,a)*mix(.72,1.,b)*mix(.70,1.,S(.30,.62,fbm(u,6.,5))); c.rgb*=mix(.60,1.,a)*mix(.84,1.,b); c.rgb=mix(c.rgb,c.rgb*vec3(.72,.80,.52),S(.58,.68,fbm(u+.8,11.,4))*.6); return c; }
    vec2 fino(vec2 u){ return (texture2D(n0,u).xy*2.-1.)*1.3; }` },
  hierba: { sem: 40.7, fotos: ['hierba', 'tierra'], k: 0.115, glsl: `
    float bri(vec2 u,float P,float a){ vec2 w=vec2(u.x+a*u.y+.05*fbm(u,6.,2),u.y); return fbm(vec2(w.x,w.y*.125),P,2); }
    float bri3(vec2 u){ return max(bri(u,96.,1.),max(bri(u+.37,96.,-1.),bri(u+.61,64.,0.))); }
    float alto(vec2 u){ return .26+.44*bri3(u)+.30*(fbm(u,7.,4)-.5)+.16*textureLod(n0,u,1.).b; }
    vec4 color(vec2 u,out float ao){ float h=bri3(u), f=S(.42,.82,h); vec4 c=texture2D(c0,u); c.rgb*=c.rgb; vec3 s=mix(vec3(.11,.10,.07),vec3(.34,.32,.21),f), v=c.rgb*mix(vec3(.38,.52,.40),vec3(1.14,1.46,1.02),f); c.rgb=mix(v,s,S(.54,.74,fbm(u+.2,5.,5))*.55); vec4 t=texture2D(c1,u); c.rgb=mix(c.rgb,t.rgb*t.rgb*.55,S(.60,.72,fbm(u+.71,8.,4))*.55); ao=.42+.58*f; return c; }
    vec2 fino(vec2 u){ return (texture2D(n0,u).xy*2.-1.)*.6; }` },
  verde: { sem: 129.5, fotos: ['hierba', 'tierra'], k: 0.115, glsl: `
    float bri(vec2 u,float P,float a){ vec2 w=vec2(u.x+a*u.y+.05*fbm(u,6.,2),u.y); return fbm(vec2(w.x,w.y*.125),P,2); }
    float bri3(vec2 u){ return max(bri(u,96.,1.),max(bri(u+.37,96.,-1.),bri(u+.61,64.,0.))); }
    float alto(vec2 u){ return .26+.44*bri3(u)+.30*(fbm(u,7.,4)-.5)+.16*textureLod(n0,u,1.).b; }
    vec4 color(vec2 u,out float ao){ float h=bri3(u), f=S(.42,.82,h); vec4 c=texture2D(c0,u); c.rgb*=c.rgb; vec3 s=mix(vec3(.075,.090,.045),vec3(.235,.260,.125),f), v=c.rgb*mix(vec3(.32,.50,.34),vec3(.98,1.42,.84),f); c.rgb=mix(v,s,S(.54,.74,fbm(u+.2,5.,5))*.55); vec4 t=texture2D(c1,u); c.rgb=mix(c.rgb,t.rgb*t.rgb*.55,S(.60,.72,fbm(u+.71,8.,4))*.55); ao=.42+.58*f; return c; }
    vec2 fino(vec2 u){ return (texture2D(n0,u).xy*2.-1.)*.6; }` },
};
