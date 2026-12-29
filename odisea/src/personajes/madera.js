// Los guardianes de cedro de Calipso: cualquier personaje del juego vuelto talla. La carne, la ropa y el cuero son madera con su veta,
// sus grietas y su musgo; el bronce que llevan está verde de años, y en las cuencas les queda un ascua.
const TALLA = `if(mt==6) bas=mix(vec3(.012,.008,.006),vec3(3.4,1.35,.22),uAscua)*(.55+.45*vCol.a);
  else if(mt==5||mt==9){ float ve=smoothstep(.40,.66,n3(q*13.)*.65+n3(q*41.)*.35); bas=mix(bas*.8,vec3(.135,.30,.235),ve*uVerde); met=mix(met,.12,ve*uVerde); rug=mix(rug,.82,ve*uVerde); }
  else if(mt>9){ float mu=smoothstep(.52,.72,n3(q*7.)*.6+n3(q*26.)*.4)*uMusgo; bas=mix(vec3(dot(bas,vec3(.40,.40,.20)))*vec3(1.7,1.15,.70),mix(vec3(.030,.055,.016),vec3(.095,.140,.040),n3(q*90.)),mu*.8); met=0.; rug=.88; }
  else { float br=smoothstep(.19,.27,abs(q.x))*smoothstep(.70,.86,q.y); vec3 e=normalize(vec3(sign(q.x)*.64,-.77,0.)); float a=mix(q.y,dot(q,e),br); vec3 c=mix(vec3(q.x,0.,q.z),q-e*dot(q,e),br); vec3 w=vec3(c.x*52.,a*2.6,(c.z+c.y)*52.);
    vec4 f1=r4(w),f2=r4(w*vec3(2.7,2.4,2.7)+5.); float an=.5+.5*sin(length(c.xz)*150.+f1.w*9.), gt=smoothstep(.655,.70,n3(vec3(c.x*46.,a*2.1,(c.z+c.y)*46.)+9.));
    float os=mt==1?.40:mt==2||mt==3?.62:mt==4?.50:1.; vec3 ma=mix(vec3(.105,.046,.020),vec3(.360,.165,.070),f1.w*.62+an*.34)*(.62+.70*f2.w)*os; ma*=1.-.86*gt;
    float mu=smoothstep(.54,.74,n3(q*6.)*.6+n3(q*23.)*.4+.06*q.y-.04)*uMusgo; if(mt==1) mu=max(mu,.75*uMusgo); ma=mix(ma,mix(vec3(.030,.055,.016),vec3(.095,.140,.040),n3(q*90.)),mu);
    bas=ma*(.55+.45*vCol.a); met=0.; rug=mix(.80,.96,mu); espec=.45; gr=f1.xyz*vec3(52.,2.6,52.)*.00050+f2.xyz*vec3(140.,6.,140.)*.00013; }
  diffuseColor.rgb=bas; gEspec=espec;`;
export function amadera(per, { musgo = 0.8, verde = 0.8 } = {}) {
  const m = per.mat, antes = m.onBeforeCompile, k = m.customProgramCacheKey(), u = { uMusgo: { value: musgo }, uVerde: { value: verde }, uAscua: { value: 1 } };
  m.onBeforeCompile = (s, r) => { antes(s, r); Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uMusgo,uVerde,uAscua;').replace('diffuseColor.rgb=bas; gEspec=espec;', TALLA); }; m.customProgramCacheKey = () => k + 'talla'; m.needsUpdate = true; per.talla = u; return per;
}
