// Los caballos de Poseidón: la misma figura que un caballo de carne, hecha de agua y crines de espuma. Del vientre para abajo son mar.
import * as THREE from '../../vendor/three.min.js';
import { Corcel } from './corcel.js';
import { uGlobal, uRuido } from './modelo.js';

function agua() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0, transparent: true }), u = { uTiempo: uGlobal.uTiempo, uRuido, uMar: { value: 0 }, uVida: { value: 1 }, uGolpe: { value: 0 } }; m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aColor; varying vec4 vCol; varying vec3 vRest,vMun; uniform float uTiempo,uVida;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vCol=aColor; vRest=position; { float w=sin(position.y*17.-uTiempo*9.+position.z*11.)*sin(position.x*23.+uTiempo*6.); transformed+=objectNormal*(.010*w+(aColor.g<.004?.045+.03*sin(uTiempo*11.+position.y*31.):.018)+(1.-uVida)*.34); }').replace('#include <project_vertex>', '#include <project_vertex>\n vMun=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler3D uRuido; uniform float uTiempo,uMar,uVida,uGolpe; varying vec4 vCol; varying vec3 vRest,vMun; float n3(vec3 p){ return texture(uRuido,p/12.).a; }')
      .replace('#include <color_fragment>', `vec3 q=vRest; float cae=uTiempo*2.2, a=n3(vec3(q.x*16.,q.y*9.+cae*5.,q.z*16.)), b=n3(vec3(q.x*48.,q.y*30.+cae*11.,q.z*48.)), crin=vCol.g<.004?1.:0.; float es=smoothstep(.42,.78,a*.62+b*.46); es=max(es,crin*(.55+.45*b)); es=max(es,smoothstep(1.05,.55,vMun.y-uMar+.5*(a-.5))); es=mix(es,1.,(1.-uVida)*.8+uGolpe*.7);
       diffuseColor.rgb=mix(vec3(.020,.085,.095),vec3(.74,.82,.85),es); if(vCol.b*4.>3.5) diffuseColor.rgb=vec3(.9,1.,.95); float al=mix(.90,1.,es)*smoothstep(-.10,.45,vMun.y-uMar+.35*(b-.5)); float ro=n3(q*22.+vec3(0.,cae*4.,0.)); if(ro>uVida*1.25-.02) discard; diffuseColor.a=al;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.10,.62,es);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { float f=pow(1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.),2.5); totalEmissiveRadiance+=vec3(.10,.20,.23)*f+vec3(.05,.07,.08)*es+(vCol.b*4.>3.5?vec3(.5,.9,.85):vec3(0.)); }');
  };
  m.customProgramCacheKey = () => 'espuma'; return m;
}
export class Espuma extends Corcel {
  constructor(padre, tam = 1.12) { super('tordo'); this.mat.dispose(); this.mat = this.malla.material = agua(); this.u = this.mat.userData.u; this.malla.castShadow = false; this.malla.onBeforeShadow = () => {}; this.malla.onAfterShadow = () => {}; this.malla.renderOrder = 4; this.malla.frustumCulled = false; this.g = this.raiz; this.g.scale.setScalar(tam); this.tam = tam; padre.add(this.g); }
  punto(i, x, y, z, o = new THREE.Vector3()) { this.g.updateMatrixWorld(); return this.sobre(i, x, y, z, o).applyMatrix4(this.g.matrixWorld); }
  quita() { this.g.removeFromParent(); this.mat.dispose(); }
}
