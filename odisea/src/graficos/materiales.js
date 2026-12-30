// Material del mundo: luz de luna en tiempo real + luz de fuego horneada por vértice (con dirección,
// para que el relieve responda) + dos luces móviles para antorchas que se desplazan.
import * as THREE from '../../vendor/three.min.js';
import { uGlobal, uMundoRef, CUEVA } from '../personajes/modelo.js';
import { RELIEVE, COLOR_REAL, NORMAL_REAL, LUZ_REAL, suelo } from './relieve.js';

export const uMundo = {
  uHorno: { value: 1 },                                   // 0 de día, 1 de noche
  uDinP: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
  uDinC: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
  uNieblaLuz: { value: new THREE.Vector3(0, 0, 0) }, uNieblaDir: { value: new THREE.Vector3(0, 1, 0) },
  uCueva: { value: new THREE.Vector4(0, 0, 0, 0) }, uTecho: { value: 28 }, // uTecho: hasta qué altura llega la sala rectangular
};

// Niebla con altura y brillo hacia la luna o el sol: afecta a todo lo que tenga niebla.
THREE.ShaderChunk.fog_pars_vertex = 'varying float vFogDepth; varying vec3 vFogPos;';
THREE.ShaderChunk.fog_vertex = 'vFogDepth=-mvPosition.z; vFogPos=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;';
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
 uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogPos; uniform vec3 uNieblaLuz; uniform vec3 uNieblaDir; uniform float fogDensity;
#endif`;
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
 { float dF=length(vFogPos); vec3 rF=vFogPos/max(dF,.001); float yF=cameraPosition.y+vFogPos.y*.5; float hF=mix(1.,exp(-max(yF+4.,0.)*.055),.75);
   float fF=1.-exp(-dF*fogDensity*hF); float mF=pow(max(dot(rF,uNieblaDir),0.),6.); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+uNieblaLuz*mF,fF); }
#endif`;
Object.assign(uMundoRef, { uDinP: uMundo.uDinP, uDinC: uMundo.uDinC, uNieblaLuz: uMundo.uNieblaLuz, uNieblaDir: uMundo.uNieblaDir, uCueva: uMundo.uCueva, uTecho: uMundo.uTecho });
// Todo lo que se viste con la imagen nueva según nace: materiales del mundo y láminas de hojas
export const MATS = new Set(), VERDES = new Set();
// Materiales sueltos, sin luz horneada (velas, peñas que vuelan): solo cambian de textura; la normal nueva guarda la altura en el azul
export const SUELTOS = [];
export function suelto(m, tex) { const base = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { base.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `
    #ifdef REAL
     vec2 nq=(texture2D(normalMap,vNormalMapUv).xy*2.-1.)*normalScale; normal=normalize(tbn*vec3(nq,sqrt(max(1.-dot(nq,nq),.05))));
    #else
     #include <normal_fragment_maps>
    #endif`); }; m.defines ||= {}; SUELTOS.push({ m, tex }); return m; }
export const conNiebla = (u) => { u.uNieblaLuz = uMundo.uNieblaLuz; u.uNieblaDir = uMundo.uNieblaDir; return u; };

export function materialMundo(tex, op = {}) {
  const m = new THREE.MeshStandardMaterial({ map: tex.color, normalMap: tex.normal, roughness: 1, metalness: op.metal || 0, color: op.color || 0xffffff, side: op.dosCaras ? THREE.DoubleSide : THREE.FrontSide, envMapIntensity: op.env ?? 1 });
  m.normalScale.set(op.relieve ?? 1, op.relieve ?? 1);
  if (op.dosCaras) m.shadowSide = THREE.DoubleSide;
  if (op.relieveBajo) m.defines = { ...m.defines, BAJO: '' }; const uRel = m.userData.uRel = { value: new THREE.Vector4(1, 0, 1, 1) }, uMira = m.userData.uMira = { value: new THREE.Vector2(1, 0) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uMundo, { uTiempo: uGlobal.uTiempo, uRel, uMira });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aLuz; attribute vec4 aDir; attribute vec3 aTinte; varying vec4 vLuz; varying vec3 vDir; varying vec3 vTinte; varying vec3 vMun; varying float vCue; uniform float uTiempo,uHorno; ${CUEVA}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 mun=vec4(position,1.);
      #ifdef USE_INSTANCING
       mun=instanceMatrix*mun;
      #endif
      mun=modelMatrix*mun; vMun=mun.xyz;
      float parp=.86+.10*sin(uTiempo*9.1+mun.x*.7+mun.z*.4)+.08*sin(uTiempo*17.3+mun.z*.9)+.06*sin(uTiempo*4.3+mun.x*.31);
      vec3 lz=aLuz.rgb*aLuz.rgb*12.; vCue=enCueva(vMun); vLuz=vec4(lz*parp*mix(uHorno,1.,vCue),aLuz.a); vDir=(aDir.xyz*2.-1.); vTinte=aTinte*2.;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vLuz; varying vec3 vDir; varying vec3 vTinte; varying vec3 vMun; varying float vCue; uniform vec3 uDinP[3]; uniform vec3 uDinC[3];`)
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + RELIEVE)
      .replace('#include <map_fragment>', `
        #ifdef REAL
${COLOR_REAL}
        #else
        vec4 tx=texture2D(map,vMapUv); tx.rgb*=tx.rgb; vec4 tn=texture2D(normalMap,vNormalMapUv); float cav=tn.a;
        float mac=.5+.5*sin(vMun.x*.21+sin(vMun.z*.17)*2.)*sin(vMun.z*.19+vMun.y*.33+1.7*sin(vMun.x*.11)); diffuseColor.rgb*=tx.rgb*vTinte*(.86+.28*mac)*mix(.62,1.12,cav);
        #endif
`)
      .replace('#include <normal_fragment_maps>', `
#ifdef REAL
 ${NORMAL_REAL}
#else
#include <normal_fragment_maps>
#endif`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(roughness*tx.a,.08,1.);')
      .replace('#include <lights_fragment_end>', `
        /* el fuego, menos naranja que antes: que se lea el color de cada cosa */
        #ifdef REAL
        vec3 lF=mix(vec3(dot(vLuz.rgb,vec3(.3,.6,.1))),vLuz.rgb,.72);
        #else
        vec3 lF=vLuz.rgb;
        #endif
        { reflectedLight.directDiffuse*=1.-vCue; reflectedLight.directSpecular*=1.-vCue; irradiance*=1.-.78*vCue; radiance*=1.-.80*vCue; vec3 dV=(viewMatrix*vec4(vDir,0.)).xyz; float lD=length(dV); IncidentLight hz; hz.visible=true; hz.direction=dV/max(lD,1e-3); hz.color=lF*min(lD,1.)*PI;
          if(dot(lF,vec3(1.))>.002){ RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); irradiance+=lF*(1.05-.7*min(lD,1.)); }
          for(int i=0;i<3;i++){ if(uDinC[i].r<=0.) continue; vec3 dp=uDinP[i]-vMun; float d2=dot(dp,dp); hz.direction=normalize((viewMatrix*vec4(dp,0.)).xyz); float at=1./(1.+d2*.55)*clamp(1.-d2/196.,0.,1.); hz.color=uDinC[i]*at*PI; if(at>.002) RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); } }
        #include <lights_fragment_end>`)
      .replace('#include <aomap_fragment>', `
        #ifdef REAL
        ${LUZ_REAL}
        #else
        float ao=vLuz.a*mix(.55,1.,cav); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(.72,1.,cav);
        #endif`);
  };
  m.customProgramCacheKey = () => 'mundo' + (op.relieveBajo ? 1 : 0); m.userData.tex = tex.color.name; MATS.add(m);
  return m;
}

// Suelo de campo: tierra, hierba y arena mezcladas por altura del grano, sin cortes a la vista.
// aTinte lleva los pesos: r hierba, g arena, b humedad
// roca: aflora donde la cuesta es fuerte, proyectada de lado para que no se estire
export function materialTerreno(tierra, hierba, arena, roca = null) {
  const m = materialMundo(tierra, {}), base = m.onBeforeCompile, U = m.userData.capas = { mHie: { value: hierba.color }, nHie: { value: hierba.normal }, mAre: { value: arena.color }, nAre: { value: arena.normal } }; if (roca) Object.assign(U, { mRoc: { value: roca.color }, nRoc: { value: roca.normal } }); m.onBeforeCompile = (s) => {
    base(s); Object.assign(s.uniforms, U);
    const f = s.fragmentShader, a = f.indexOf('vec4 tx=texture2D(map,vMapUv)'), b = f.indexOf(';', f.indexOf('diffuseColor.rgb*=tx.rgb*vTinte', a)) + 1;
    s.fragmentShader = f.slice(0, a) + `
        vec2 uH=vMun.xz*${(1 / 2.3).toFixed(4)},uA=vMun.xz*.2; vec4 tx=texture2D(map,vMapUv),t1=texture2D(mHie,uH),t2=texture2D(mAre,uA),tn=texture2D(normalMap,vNormalMapUv),n1=texture2D(nHie,uH),n2=texture2D(nAre,uA);
        float mac=.5+.5*sin(vMun.x*.21+sin(vMun.z*.17)*2.)*sin(vMun.z*.19+vMun.y*.33+1.7*sin(vMun.x*.11)), gr=t2.g*1.2-.7+tn.a*.5-.2;
        float wh=smoothstep(.36,.64,vTinte.r*.5+(n1.a-.5)*.42+(mac-.5)*.22), wa=smoothstep(.34,.66,vTinte.g*.5+gr*.30+(mac-.5)*.26);
        float dL=smoothstep(9.,42.,distance(vMun,cameraPosition)); vec3 t3=texture2D(mHie,uH*.099+.3).rgb; float lej=t3.g; t1.rgb=mix(t1.rgb,t3,dL*.8); n1.xyz=mix(n1.xyz,vec3(.5,.5,1.),dL*.6);
        tx=mix(mix(tx,t1,wh),t2,wa); tn=mix(mix(tn,n1,wh),n2,wa);${roca ? ` vec3 nW=abs(inverseTransformDirection(normalize(vNormal),viewMatrix)); float wr=smoothstep(.80,.62,nW.y+(mac-.5)*.10); if(wr>.003){ float lx=smoothstep(.40,.60,nW.x/(nW.x+nW.z+1e-3)); vec4 r1=mix(texture2D(mRoc,vMun.xy*.238),texture2D(mRoc,vMun.zy*.238),lx),r2=mix(texture2D(nRoc,vMun.xy*.238),texture2D(nRoc,vMun.zy*.238),lx); r1.rgb*=mix(vec3(1.),vec3(.86,.96,.72),mac); tx=mix(tx,r1,wr); tn=mix(tn,r2,wr); wa*=1.-wr; }` : ''} float cav=tn.a;
        tx.rgb*=tx.rgb; diffuseColor.rgb*=tx.rgb*(.84+.32*mac)*mix(.62,1.12,cav)*mix(1.,.62+1.05*lej,.75*(1.-wa))*vec3(1.,.93,.85+.15*(1.-vTinte.b))*(1.-.27*vTinte.b);` + f.slice(b);
    { const F = s.fragmentShader, i = F.indexOf(COLOR_REAL); s.fragmentShader = F.slice(0, i) + suelo(!!roca) + F.slice(i + COLOR_REAL.length); }
    s.uniforms.uCeniza = m.userData.uCeniza; s.fragmentShader = s.fragmentShader.replace('varying vec4 vLuz;', `uniform vec4 uCeniza; uniform sampler2D mHie,nHie,mAre,nAre${roca ? ',mRoc,nRoc' : ''}; varying vec4 vLuz;`).replace('#include <normal_fragment_maps>', 'vec3 mapN=tn.xyz*2.-1.; mapN.xy*=normalScale; normal=normalize(tbn*mapN);');
  }; m.customProgramCacheKey = () => 'terreno' + (roca ? 1 : 0); m.userData.uCeniza = { value: new THREE.Vector4(1, 1, 1, 0) }; m.userData.nom = { mHie: hierba.color.name, mAre: arena.color.name, ...(roca ? { mRoc: roca.color.name } : {}) }; return m;
}
