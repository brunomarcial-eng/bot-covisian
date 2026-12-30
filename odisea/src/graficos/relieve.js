// Materiales fotografiados: relieve de verdad (la piedra tapa a la piedra), su propia sombra y detalle de cerca.
// Solo cuenta con la marca REAL; sin ella los materiales siguen siendo los de siempre.
export const RELIEVE = `
  #ifdef REAL
   uniform vec4 uRel; uniform vec2 uMira; /* metros por repetición, hondura en metros, fuerza de la normal, detalle; cuánto color del tinte se respeta y si es pared encalada (lo que mira al cielo es azotea, sin ladrillo) */
   vec4 tG(sampler2D s,vec2 u,vec2 a,vec2 b){ return textureGrad(s,u,a,b); }
   /* baja por el relieve hasta tocar: devuelve uv y altura */
   vec3 hunde(sampler2D N,vec2 u,vec2 a,vec2 b,vec3 v,float p,float n){ vec2 d=v.xy/max(v.z,.24)*p/n; float z=1., h=tG(N,u,a,b).b, h0=h; for(int i=0;i<24;i++){ if(z<=h||z<=0.) break; z-=1./n; u-=d; h0=h; h=tG(N,u,a,b).b; } float x=h-z, y=z+1./n-h0, w=x/max(x+y,1e-4); if(z<1.) { u+=d*w; z+=w/n; } return vec3(u,z); }
   /* móviles modestos: un solo paso de relieve y una sola mirada hacia el sol */
   vec2 hundeUno(sampler2D N,vec2 u,vec2 a,vec2 b,vec3 v,float p){ float h=tG(N,u,a,b).b; u-=v.xy/max(v.z,.42)*p*(1.-h)*.8; h=tG(N,u,a,b).b; return u-v.xy/max(v.z,.42)*p*(1.-h)*.2; }
   float solUno(sampler2D N,vec2 u,vec2 a,vec2 b,vec3 l,float p){ if(l.z<=.02) return 1.; float h=tG(N,u,a,b).b, k=tG(N,u+l.xy/max(l.z,.3)*p*.22,a,b).b; return 1.-smoothstep(.05,.30,k-h)*.62; }
   float tapaSol(sampler2D N,vec2 u,vec2 a,vec2 b,float z,vec3 l,float p){ if(l.z<=.02) return 1.; vec2 d=l.xy/max(l.z,.16)*p; float s=0.; for(int i=1;i<=6;i++){ float t=float(i)*.085; s=max(s,(tG(N,u+d*t,a,b).b-z-t)*(1.15-t)); } return 1.-smoothstep(.0,.16,s)*.92; }
   vec3 norma(vec4 t,float f){ vec2 q=(t.xy*2.-1.)*f; return vec3(q,sqrt(max(1.-dot(q,q),.05))); }
   float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
   float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.)),f.x),f.y); }
   float pisada(vec2 p){ return ruido(p*2.3+11.)*.60+ruido(p*5.1+4.)*.40; }
  #endif
`;
// materiales con uv propio
export const COLOR_REAL = `
  vec2 gA=dFdx(vMapUv),gB=dFdy(vMapUv),uR=vMapUv; float dC=length(vViewPosition),sR=1.; vec3 nG=normalize(vNormal); 
  #ifdef DOUBLE_SIDED
   nG*=gl_FrontFacing?1.:-1.;
  #endif
  mat3 tB=getTangentFrame(-vViewPosition,nG,vMapUv); float cer=1.-smoothstep(9.,17.,dC);
  if(cer>0.&&uRel.y>0.){ vec3 vT=normalize(vViewPosition)*tB; float p=uRel.y/uRel.x*cer; vec3 r=hunde(normalMap,vMapUv,gA,gB,vT,p,mix(18.,8.,abs(vT.z))); uR=r.xy;
   #if NUM_DIR_LIGHTS>0
    if(dC<12.) sR=mix(1.,tapaSol(normalMap,uR,gA,gB,r.z,directionalLights[0].direction*tB,p),cer);
   #endif
  }
  else if(cer>0.&&uRel.y<0.){ vec3 vT=normalize(vViewPosition)*tB; float p=-uRel.y/uRel.x*cer; uR=hundeUno(normalMap,vMapUv,gA,gB,vT,p);
   #if NUM_DIR_LIGHTS>0
    sR=mix(1.,solUno(normalMap,uR,gA,gB,directionalLights[0].direction*tB,p),cer);
   #endif
  }
  vec4 tx=tG(map,uR,gA,gB), tn=tG(normalMap,uR,gA,gB); if(uMira.y>0.){ float te=smoothstep(.6,.85,inverseTransformDirection(nG,viewMatrix).y), le=max(te*.90,smoothstep(14.,70.,dC)*.42); vec3 pr=textureLod(map,uR,12.).rgb; pr*=mix(1.,.80+.24*ruido(vMun.xz*1.3)+.18*ruido(vMun.xz*7.),te); tx.rgb=mix(tx.rgb,pr,le); tn.xy=mix(tn.xy,vec2(.5),te*.85); tn.a=mix(tn.a,.92,te); }
  vec3 nR=norma(tn,uRel.z); float cav=mix(tn.a,1.,.18), med=textureLod(map,uR,12.).g, m2=texture2D(map,uR*.171+.23).g;
  float cD=(1.-smoothstep(1.2,6.5,dC))*uRel.w; if(cD>.01){ vec2 uD=uR*6.7+.37; vec4 d1=texture2D(map,uD), d2=texture2D(normalMap,uD); tx.rgb*=mix(1.,clamp(d1.g/med,.55,1.5),.42*cD); nR.xy+=(d2.xy*2.-1.)*.62*cD; nR=normalize(nR); }
  tx.rgb*=tx.rgb*mix(.62,1.10,tn.a); float mac=ruido(vMun.xz*.23+vMun.y*.31)*.6+ruido(vMun.xz*.9+vMun.yx*.7)*.4;
  vec3 tT=mix(vec3(dot(vTinte,vec3(.3,.6,.1))),vTinte,uMira.x);
  diffuseColor.rgb*=tx.rgb*tT*mix(1.,clamp(m2*m2/(med*med),.6,1.55),.55)*(.84+.32*mac);
  { float su=(1.-smoothstep(.18,.78,vLuz.a+.28*(mac-.5)))*.62; diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.50,.40),su); }
`;
// suelo de campo: tierra, hierba, arena y roca, cada una por su altura y sin que se note la repetición
export const suelo = (roca) => `
  vec2 gA=dFdx(vMapUv),gB=dFdy(vMapUv),uR=vMapUv; float dC=length(vViewPosition),sR=1.; vec3 nG=normalize(vNormal); mat3 tB=getTangentFrame(-vViewPosition,nG,vMapUv); float cer=1.-smoothstep(7.,13.,dC);
  if(cer>0.&&uRel.y>0.){ vec3 vT=normalize(vViewPosition)*tB; float p=uRel.y/uRel.x*cer; vec3 r=hunde(normalMap,vMapUv,gA,gB,vT,p,mix(16.,8.,abs(vT.z))); uR=r.xy;
   #if NUM_DIR_LIGHTS>0
    if(dC<9.) sR=mix(1.,tapaSol(normalMap,uR,gA,gB,r.z,directionalLights[0].direction*tB,p),cer);
   #endif
  }
  else if(cer>0.&&uRel.y<0.){ vec3 vT=normalize(vViewPosition)*tB; float p=-uRel.y/uRel.x*cer; uR=hundeUno(normalMap,vMapUv,gA,gB,vT,p);
   #if NUM_DIR_LIGHTS>0
    sR=mix(1.,solUno(normalMap,uR,gA,gB,directionalLights[0].direction*tB,p),cer);
   #endif
  }
  float b0=ruido(uR*1.35),b1=ruido(uR*.42+7.),b2=ruido(uR*3.1+3.); mat2 G=mat2(.80,.60,-.60,.80);
  vec2 uH=uR*1.44,uA=uR*.90,u2=G*uR*.83+.41,uH2=G*uH*.77+.13; vec2 a2=G*gA*.83,c2=G*gB*.83;
  vec4 t0=tG(map,uR,gA,gB),n0=tG(normalMap,uR,gA,gB); { float q=smoothstep(.42,.58,b1*.6+b0*.4+(n0.b-.5)*.10); vec4 a=tG(map,u2,a2,c2),b=tG(normalMap,u2,a2,c2); b.xy=((b.xy*2.-1.)*G)*.5+.5; t0=mix(t0,a,q); n0=mix(n0,b,q); }
  vec4 t1=texture2D(mHie,uH),n1=texture2D(nHie,uH); { float q=smoothstep(.40,.60,b0*.7+b2*.3); vec4 a=texture2D(mHie,uH2),b=texture2D(nHie,uH2); b.xy=((b.xy*2.-1.)*G)*.5+.5; t1=mix(t1,a,q); n1=mix(n1,b,q); }
  vec4 t2=texture2D(mAre,uA),n2=texture2D(nAre,uA); float mac=b1*.6+b0*.4;
  float wh=smoothstep(.40,.60,vTinte.r*.5+(n1.b-n0.b)*.16+(b0-.5)*.30+(b2-.5)*.12), wa=smoothstep(.36,.64,vTinte.g*.5+(n2.b-n0.b)*.16+(b0-.5)*.22+(b2-.5)*.10);
  float lej=smoothstep(8.,46.,dC); { vec3 l1=texture2D(mHie,uH*.117+.3).rgb, l0=texture2D(map,uR*.131+.6).rgb; float g1=textureLod(mHie,uH,12.).g, g0=textureLod(map,uR,12.).g; t1.rgb*=mix(1.,clamp(l1.g/g1,.62,1.5),.55+.35*lej); t0.rgb*=mix(1.,clamp(l0.g/g0,.66,1.45),.45+.35*lej);
   float lz=smoothstep(55.,190.,dC); if(lz>0.){ vec3 m1=textureLod(mHie,uH,12.).rgb,m0=textureLod(map,uR,12.).rgb; float q1=tG(mHie,G*uH*.023+.2,G*gA*.033,G*gB*.033).g/g1,q0=tG(map,G*uR*.021+.5,G*gA*.021,G*gB*.021).g/g0; t1.rgb=mix(t1.rgb,m1*clamp(q1,.62,1.5),lz*.86); t0.rgb=mix(t0.rgb,m0*clamp(q0,.66,1.45),lz*.86); n0.xy=mix(n0.xy,vec2(.5),lz*.8); n1.xy=mix(n1.xy,vec2(.5),lz*.8); } /* los montes del fondo: manchas grandes, no losetas */ }
  vec4 tx=mix(mix(t0,t1,wh),t2,wa), tn=mix(mix(n0,n1,wh),n2,wa);
  ${roca ? 'vec3 nW=abs(inverseTransformDirection(nG,viewMatrix)); float wr=smoothstep(.80,.62,nW.y+(b0-.5)*.16); if(wr>.003){ float lx=smoothstep(.40,.60,nW.x/(nW.x+nW.z+1e-3)); vec4 r1=mix(texture2D(mRoc,vMun.xy*.24),texture2D(mRoc,vMun.zy*.24),lx),r2=mix(texture2D(nRoc,vMun.xy*.24),texture2D(nRoc,vMun.zy*.24),lx); r1.rgb*=vec3(.88,.82,.73); tx=mix(tx,r1,wr); tn=mix(tn,r2,wr); wa*=1.-wr; wh*=1.-wr; }' : ''}
  vec3 nR=norma(tn,uRel.z*(1.-.45*lej)); float cav=mix(tn.a,1.,.12); float cD=(1.-smoothstep(1.,5.,dC))*uRel.w; if(cD>.01){ vec2 uD=uR*7.3+.37; float md=textureLod(map,uD,12.).g; tx.rgb*=mix(1.,clamp(texture2D(map,uD).g/md,.55,1.5),.42*cD); nR.xy+=(texture2D(normalMap,uD).xy*2.-1.)*.5*cD; nR=normalize(nR); }
  float aR=wa*(1.-smoothstep(16.,44.,dC)); if(aR>.01){ // arena pisada: hoyos y lomos de un palmo, que la foto sola queda lisa
   vec2 pA=uR*3.6; const float eA=.05; float h0=pisada(pA); vec2 gH=vec2(pisada(pA+vec2(eA,0.)),pisada(pA+vec2(0.,eA)))-h0; nR.xy-=gH/eA*.125*aR; nR=normalize(nR); tx.rgb*=mix(1.,.80+.32*h0,aR); }
  tx.rgb*=mix(1.,.94,wa); tx.rgb*=tx.rgb*mix(.62,1.10,tn.a); if(uCeniza.a>0.) tx.rgb=mix(tx.rgb,vec3(dot(tx.rgb,vec3(.3,.6,.1))),uCeniza.a)*uCeniza.rgb; diffuseColor.rgb*=tx.rgb*(.80+.40*mac)*mix(vec3(1.),vec3(.52,.47,.42),vTinte.b*.8); tx.a*=1.-.62*clamp(vTinte.b,0.,1.);
`;
export const NORMAL_REAL = 'normal=normalize(tbn*vec3(nR.xy*normalScale,nR.z));';
export const LUZ_REAL = 'float ao=min(vLuz.a*1.06,1.)*mix(.42,1.,cav); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=sR*mix(.86,1.,cav); reflectedLight.directSpecular*=sR*cav;';
