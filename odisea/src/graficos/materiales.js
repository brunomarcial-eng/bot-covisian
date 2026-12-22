// Material del mundo: luz de luna en tiempo real + luz de fuego horneada por vértice (con dirección,
// para que el relieve responda) + dos luces móviles para antorchas que se desplazan.
import * as THREE from '../../vendor/three.min.js';
import { uGlobal, uMundoRef } from '../personajes/modelo.js';

export const uMundo = {
  uHorno: { value: 1 },                                   // 0 de día, 1 de noche
  uDinP: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
  uDinC: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
  uNieblaLuz: { value: new THREE.Vector3(0, 0, 0) }, uNieblaDir: { value: new THREE.Vector3(0, 1, 0) },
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
Object.assign(uMundoRef, { uDinP: uMundo.uDinP, uDinC: uMundo.uDinC, uNieblaLuz: uMundo.uNieblaLuz, uNieblaDir: uMundo.uNieblaDir });
export const conNiebla = (u) => { u.uNieblaLuz = uMundo.uNieblaLuz; u.uNieblaDir = uMundo.uNieblaDir; return u; };

export function materialMundo(tex, op = {}) {
  const m = new THREE.MeshStandardMaterial({ map: tex.color, normalMap: tex.normal, roughness: 1, metalness: op.metal || 0, color: op.color || 0xffffff, side: op.dosCaras ? THREE.DoubleSide : THREE.FrontSide, envMapIntensity: op.env ?? 1 });
  m.normalScale.set(op.relieve ?? 1, op.relieve ?? 1);
  if (op.dosCaras) m.shadowSide = THREE.DoubleSide;
  if (op.relieveBajo) m.defines = { ...m.defines, BAJO: '' };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uMundo, { uTiempo: uGlobal.uTiempo });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aLuz; attribute vec4 aDir; attribute vec3 aTinte; varying vec4 vLuz; varying vec3 vDir; varying vec3 vTinte; varying vec3 vMun; uniform float uTiempo,uHorno;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 mun=vec4(position,1.);
      #ifdef USE_INSTANCING
       mun=instanceMatrix*mun;
      #endif
      mun=modelMatrix*mun; vMun=mun.xyz;
      float parp=.86+.10*sin(uTiempo*9.1+mun.x*.7+mun.z*.4)+.08*sin(uTiempo*17.3+mun.z*.9)+.06*sin(uTiempo*4.3+mun.x*.31);
      vec3 lz=aLuz.rgb*aLuz.rgb*12.; vLuz=vec4(lz*parp*uHorno,aLuz.a); vDir=(aDir.xyz*2.-1.); vTinte=aTinte*2.;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vLuz; varying vec3 vDir; varying vec3 vTinte; varying vec3 vMun; uniform vec3 uDinP[3]; uniform vec3 uDinC[3];`)
      .replace('#include <map_fragment>', `vec4 tx=texture2D(map,vMapUv); tx.rgb*=tx.rgb; vec4 tn=texture2D(normalMap,vNormalMapUv); float cav=tn.a;
        float mac=.5+.5*sin(vMun.x*.21+sin(vMun.z*.17)*2.)*sin(vMun.z*.19+vMun.y*.33+1.7*sin(vMun.x*.11)); diffuseColor.rgb*=tx.rgb*vTinte*(.86+.28*mac)*mix(.62,1.12,cav);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(roughness*tx.a,.08,1.);')
      .replace('#include <lights_fragment_end>', `
        { vec3 dV=(viewMatrix*vec4(vDir,0.)).xyz; float lD=length(dV); IncidentLight hz; hz.visible=true; hz.direction=dV/max(lD,1e-3); hz.color=vLuz.rgb*min(lD,1.)*PI;
          if(dot(vLuz.rgb,vec3(1.))>.002){ RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); irradiance+=vLuz.rgb*(1.05-.7*min(lD,1.)); }
          for(int i=0;i<3;i++){ if(uDinC[i].r<=0.) continue; vec3 dp=uDinP[i]-vMun; float d2=dot(dp,dp); hz.direction=normalize((viewMatrix*vec4(dp,0.)).xyz); float at=1./(1.+d2*.55)*clamp(1.-d2/196.,0.,1.); hz.color=uDinC[i]*at*PI; if(at>.002) RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); } }
        #include <lights_fragment_end>`)
      .replace('#include <aomap_fragment>', 'float ao=vLuz.a*mix(.55,1.,cav); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(.72,1.,cav);');
  };
  m.customProgramCacheKey = () => 'mundo' + (op.relieveBajo ? 1 : 0);
  return m;
}
