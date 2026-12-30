// Los animales de Polifemo: el carnero grande y el mastín. Mallas esculpidas con tools/carnero.mjs y tools/mastin.mjs.
import * as THREE from '../../vendor/three.min.js';
import { Bestia, despliega, materialBestia, FASE, acota, suave, mezcla, TAU } from './bestia.js';
let gC = null, HC = null, gM = null, HM = null;
const carneros = async () => { if (gC) return; const c = await import('../datos/carnero.js'), g = await despliega(c.MALLA, c.BIN, 0.6, 1.05); HC = c.HUESOS; gC = g; }, mastines = async () => { if (gM) return; const m = await import('../datos/mastin.js'), g = await despliega(m.MALLA, m.BIN, 0.5, 1.05); HM = m.HUESOS; gM = g; };
export const cargaRebano = (sinPerros) => Promise.all(sinPerros ? [carneros()] : [carneros(), mastines()]);

// Andar, trotar y correr de un animal de cuatro patas, con la cabeza y las orejas aparte
export class Cuadrupedo extends Bestia {
  monta(tam, F) { this.F = F; this.tam = tam; this.raiz.scale.setScalar(tam); this.bocaQ = this.boca = 0; this.cabQ = this.cab = 0; this.giraQ = this.gira = 0; this.oreQ = this.ore = 0; this.echQ = this.ech = 0; this.accion = null; this.ta = 0; this.caido = 0; this.lado = 1; this.paso(0, 0); }
  haz(n, vel = 1) { this.accion = this.F.dura[n] ? n : 'herido'; this.ta = 0; this.vel = vel; } // un gesto que este animal no tiene: se encoge
  gesto() {}
  // v: metros por segundo hacia delante; giro: cuánto tuerce (rad/s). cab: 1 agachada, −1 levantada. ech: 1 echado
  paso(dt, v = 0, giro = 0) {
    v /= this.tam; const { F, R } = this; this.v += (v - this.v) * Math.min(1, dt * 9); const s = Math.abs(this.v), t = (this.t += dt), kg = suave(F.gal[0], F.gal[1], s), kt = suave(1.1, 1.9, s) * (1 - kg), kp = 1 - kg - kt, mov = suave(0.05, 0.4, s); let ac = this.accion; if (ac) { this.ta += dt * (this.vel || 1); if (this.ta >= F.dura[ac]) ac = this.accion = null; }
    const T = s < 0.05 ? 1 : kg * mezcla(0.44, 0.34, suave(4, 10, s)) + kt * 0.48 + kp * mezcla(1.15, 0.70, suave(0.2, 1.4, s)); this.f = (this.f + dt / T * (mov > 0 ? 1 : 0)) % 1; const f = this.f, w = f * TAU, ap = kg * mezcla(0.34, 0.24, suave(4, 10, s)) + kt * 0.46 + kp * 0.62, A = Math.min(F.zanca, s * T * ap / 2), r = Math.sign(this.v || 1), u = ac ? this.ta / F.dura[ac] : 0;
    const sg = (a, k, q = 12) => a + ((this[k] ?? 0) - a) * Math.exp(-q * dt); const G = this.g = { baj: 0, ade: 0, alz: 0, gir: 0, lad: 0, cab: 0, boca: 0, del: 0, tra: 0, sub: 0, ore: 0 }; if (ac) this.gesto(ac, u, G); this.cab = sg(this.cabQ, 'cab', 8); this.boca = sg(Math.max(this.bocaQ, G.boca, this.caido * 0.4), 'boca', 22); this.gira = sg(this.giraQ, 'gira', 8); this.ore = sg(Math.max(this.oreQ, G.ore, this.caido), 'ore'); this.ech = sg(this.echQ, 'ech', 3);
    const k = this.caido, kk = suave(0, 1, k), vivo = 1 - kk, ec = this.ech * vivo, os = (1 - mov) * vivo, bote = mov * vivo * (kg * 0.050 * Math.sin(w + 1.1) + kt * 0.020 * Math.sin(w * 2 + 0.6) + kp * 0.007 * Math.sin(w * 2)), cabe = mov * vivo * kg * F.cabeceo * Math.sin(w - 0.35) + G.alz + 0.3 * Math.sin(Math.PI * Math.min(1, k * 1.25)) * vivo, resp = F.resp * (1 + 0.8 * os) * Math.sin(t * F.fr) * vivo, lado = -acota(giro * 0.07, -0.18, 0.18) * mov * vivo + G.lad;
    this.o.set(0, mezcla(R[0].y + bote + resp + G.sub - ec * F.echa - (F.agazapa || 0), F.tumba, kk), R[0].z + G.ade); this.hueso(0, cabe * vivo, giro * 0.02 * mov * vivo, lado + this.lado * 1.50 * kk); const esp = mov * vivo * kg * F.lomo * Math.sin(w + 0.5); this.hueso(1, -esp + resp * 1.2 + G.del, giro * 0.06 * mov * vivo + G.gir * 0.2, 0);
    const q = this.cab * vivo * F.baja + G.cab, me = os * 0.03 * Math.sin(t * 1.3); this.hueso(2, q * 0.42 - cabe * 0.6 + mov * vivo * kg * 0.08 * Math.sin(w + 2.2) - 0.2 * kk, this.gira * 0.30 * vivo + giro * 0.05 + G.gir * 0.35, 0); this.hueso(3, q * 0.34 + me * 0.4, this.gira * 0.30 * vivo + G.gir * 0.35, 0); this.hueso(4, q * 0.24 - cabe * 0.25 + me + kp * mov * 0.05 * Math.sin(w * 2 + 1) + 0.2 * kk - Math.max(0, this.cab - 1) * 0.12 * Math.max(0, Math.sin(t * 5)), this.gira * 0.35 * vivo + G.gir * 0.4, os * 0.04 * Math.sin(t * 0.7) + G.lad * 0.5);
    this.cola(t, mov, os, kg, w, G);
    this.patas.forEach((P, n) => {
      if (kk > 0.35) { const c = suave(0.35, 0.8, kk), te = Math.max(0, 1 - this.tCae * 0.8) * 0.22 * Math.sin(t * 21 + n * 2), dd = P.tras ? -0.35 - 0.34 * (this.atado || 0) : 0.30 + 0.36 * (this.atado || 0), ar = (P.d.x > 0 ? 1 : -1) === this.lado ? 1 : -1; this.hueso(P.i, dd * c + te * 0.5, 0, (ar > 0 ? 0.10 : -0.24) * c * this.lado); this.hueso(P.i + 1, (P.tras ? 0.30 : -0.42) * c + te, 0, 0); this.hueso(P.i + 2, (P.tras ? -0.32 : 0.50) * c + te, 0, 0); this.hueso(P.i + 3, 0.5 * c, 0, 0); return; }
      const fa = (f + kg * FASE.galope[n] + kt * FASE.trote[n] + kp * FASE.paso[n]) % 1, alto = (kg * (P.tras ? 0.17 : 0.21) + kt * 0.12 + kp * 0.055) * mov; let z, y, dob; if (fa < ap) { const c = fa / ap; z = mezcla(A, -A, c); y = 0; dob = mezcla(0.30, -0.42, c) * mov; } else { const g = (fa - ap) / (1 - ap), c = g * g * (3 - 2 * g); z = mezcla(-A, A, c); y = alto * Math.sin(Math.PI * Math.pow(g, 0.80)); dob = mezcla(-1.25, 0.25, suave(0.25, 0.95, g)) * mov * (0.4 + 0.6 * kg + 0.3 * kt); }
      z = r * z + P.d.z + kg * mov * (P.tras ? 0.02 : 0.04) + (P.tras ? G.tra : G.ade * 0.4 + G.zd || 0); y += P.d.y + (P.tras ? 0 : G.yd || 0); const es = P.tras ? 0 : F.esfinge || 0; /* echado como una esfinge: codos en el suelo y antebrazos hacia delante */ if (ec > 0.01) { z += ec * (P.tras ? 0.16 : es ? es + (n === 2 ? 0.02 : -0.02) : 0.10); y += ec * 0.01; } this.apoya(P, P.d.x, y, z, es ? dob * (1 - ec) : dob - ec * 0.9, cabe * vivo, P.tras ? F.cadera : es ? mezcla(F.hombro, -0.05, ec) : F.hombro);
    });
    this.hueso(23, this.boca * F.muerde + (this.rumia && os > 0.5 ? 0.06 * Math.max(0, Math.sin(t * 6)) : 0)); for (const i of [24, 25]) { const a = i === 24 ? 1 : -1, tic = os * 0.4 * suave(0.93, 0.99, Math.sin(t * 1.9 + a * 1.7)) * Math.sin(t * 30); this.orejas(i, a, tic, kg * mov, w); }
    if (this.muerto) { this.tCae = (this.tCae || 0) + dt; this.caido = Math.min(1, this.caido + dt * 2.3); }
  }
  cola(t, mov, os) { this.hueso(5, 0.05, 0.3 * Math.sin(t * 7) * suave(0.6, 0.9, Math.sin(t * 0.6)) * (os + 0.3), 0); this.hueso(6, 0, 0.3 * Math.sin(t * 7 - 1) * suave(0.6, 0.9, Math.sin(t * 0.6)), 0); }
  orejas(i, a, tic, co, w) { this.hueso(i, 0.15 * Math.sin(w + 1) * co, a * tic * 0.5, a * (tic - 0.5 * this.ore)); }
  cae(lado) { this.muerto = true; this.tCae = 0; this.lado = lado || 1; this.accion = null; this.cabQ = 0; this.giraQ = 0; }
}
// ---------------------------------------------------------------- carnero
const LANAS = [['#e6d9bd', '#7a6244'], ['#d8c6a2', '#6a5138'], ['#efe6d2', '#8a7354'], ['#6d5a48', '#2c221b'], ['#2b2624', '#0e0c0c']];
const PINTA_C = `vec4 g=r4(q*6.),h=r4(q*26.),c=r4(vec3(q.x*52.,q.y*46.,q.z*52.)+h.xyz*1.3);
 if(mt<.5){ float ri=c.w*.55+h.w*.45; bas=mix(uSuc,uLan,clamp(vCol.g*.72+.28+(g.w-.5)*.35,0.,1.))*min(ma,1.3)*(.62+.62*ri); float ba=smoothstep(.62,.30,q.y)*smoothstep(.40,.80,h.w*.5+g.w*.5); bas=mix(bas,vec3(.115,.082,.052),ba*.55); gr=c.xyz*50.*.00085+h.xyz*26.*.0014; rug=.93; }
 else if(mt<1.5){ bas=mix(vec3(.20,.135,.080),vec3(.42,.33,.215),vCol.g)*min(ma,1.3)*(.62+.6*h.w); gr=h.xyz*26.*.0012+c.xyz*50.*.0003; rug=.48; }
 else if(mt<2.5){ bas=vec3(.115,.070,.062)*ma*(.8+.4*h.w); gr=h.xyz*26.*.0009; rug=.32; }
 else if(mt<3.5){ bas=mix(uSuc*.50,uLan*.80,vCol.g)*min(ma,1.25)*(.70+.45*r4(vec3(q.x*300.,q.y*150.,q.z*150.)).w); gr=r4(vec3(q.x*300.,q.y*150.,q.z*150.)).xyz*.020+h.xyz*26.*.0006; rug=.78; }
 else { float d=length(q-uOjo.xyz); vec3 e=normalize(q-uOjo.xyz); bas=mix(vec3(.46,.27,.075),vec3(.012,.009,.007),smoothstep(.40,.30,abs(e.y*.8+e.z*.6))*smoothstep(.80,.66,abs(e.z*.8-e.y*.6))); rug=.05; }`;
const FC = { gal: [3.4, 4.8], zanca: 0.34, cabeceo: 0.085, lomo: 0.10, resp: 0.0035, fr: 2.0, echa: 0.36, tumba: 0.23, baja: 0.95, hombro: 0.5, cadera: 0.55, muerde: 0.22, dura: { topa: 0.75, sacude: 0.9, herido: 0.45 } };
export class Carnero extends Cuadrupedo {
  constructor(tam = 1.4, capa = 0) { const [a, b] = LANAS[capa % LANAS.length]; super(gC, HC, materialBestia('carnero', { uLan: { value: new THREE.Color(a) }, uSuc: { value: new THREE.Color(b) }, uOjo: { value: new THREE.Vector3(0.0818, 0.8882, 0.6884) } }, 'uniform vec3 uLan,uSuc,uOjo;', PINTA_C), 0.6, 1.25); this.rumia = true; this.monta(tam, FC); }
  gesto(n, u, G) { if (n === 'topa') { G.cab = 1.0 * (suave(0, 0.35, u) - suave(0.42, 0.9, u)); G.ade = 0.16 * suave(0.35, 0.5, u) * suave(1, 0.6, u) - 0.10 * suave(0, 0.3, u) * suave(0.5, 0.35, u); } else if (n === 'sacude') { G.gir = 0.35 * Math.sin(u * 44) * Math.sin(u * Math.PI); G.lad = 0.10 * Math.sin(u * 44) * Math.sin(u * Math.PI); } else { G.cab = -0.4 * Math.sin(u * Math.PI); G.boca = Math.sin(u * Math.PI); } }
}
// ---------------------------------------------------------------- mastín
const CAPAS = [['#6e5235', '#1b1411'], ['#4c3f35', '#1d1714'], ['#8a6a45', '#2a1d15']];
const PINTA_M = `vec4 g=r4(q*5.),h=r4(q*30.),p=r4(vec3(q.x*300.,q.y*190.,q.z*90.));
 vec3 fc=mix(vec3(250.,180.,46.),vec3(250.,46.,180.),smoothstep(.42,.32,q.y)); vec4 c=r4((q+h.xyz*.0022)*fc); float me=smoothstep(.22,.78,c.w);
 if(mt<.5){ float ra=smoothstep(.45,.62,r4(vec3(q.x*3.,q.y*4.,q.z*22.)).w)*smoothstep(.2,.7,vCol.g); bas=mix(uOsc,uMan,clamp(vCol.g-ra*.45,0.,1.))*min(ma,1.3)*(.62+.42*g.w)*(.74+.42*p.w)*(.72+.44*me); gr=p.xyz*vec3(300.,190.,90.)*.00012+h.xyz*30.*.0009+c.xyz*fc*.00026; rug=.60; }
 else if(mt<1.5){ float me=vCol.g; bas=mix(vec3(.105,.052,.026)*(.6+.8*h.w),vec3(.52,.31,.10),me); met=me; rug=mix(.62,.34,me); gr=h.xyz*30.*mix(.0016,.0005,me); }
 else if(mt<2.5){ bas=mix(vec3(.030,.024,.022),vec3(.40,.105,.090),smoothstep(.15,.6,vCol.g))*min(ma,1.3)*(.7+.5*h.w); gr=h.xyz*30.*.0008; rug=mix(.30,.18,vCol.g); }
 else if(mt<3.5){ bas=mix(vec3(.70,.62,.46),vec3(.34,.24,.13),clamp((1.02-ma)*3.,0.,1.))*(.75+.4*p.w); rug=.26; }
 else { bas=mix(vec3(.30,.13,.025),vec3(.008,.006,.005),smoothstep(.0085,.0068,length(q-uOjo.xyz-uMira*.0150)) ); rug=.05; }`;
const FM = { gal: [2.9, 4.0], zanca: 0.42, cabeceo: 0.11, lomo: 0.24, resp: 0.0040, fr: 4.2, echa: 0.30, tumba: 0.125, baja: 0.75, hombro: 0.55, cadera: 0.60, muerde: 0.62, dura: { muerde: 0.72, salta: 1.0, ladra: 0.42, grune: 1.3, herido: 0.45 } };
export class Mastin extends Cuadrupedo {
  constructor(tam = 1.15, capa = 0) { const [a, b] = CAPAS[capa % CAPAS.length]; super(gM, HM, materialBestia('mastin', { uMan: { value: new THREE.Color(a) }, uOsc: { value: new THREE.Color(b) }, uOjo: { value: new THREE.Vector3(0.0564, 0.8041, 0.6124) }, uMira: { value: new THREE.Vector3(0.45, 0.1, 0.88).normalize() } }, 'uniform vec3 uMan,uOsc,uOjo,uMira;', PINTA_M), 0.5, 1.15); this.monta(tam, FM); }
  gesto(n, u, G) {
    if (n === 'muerde') { const a = suave(0, 0.30, u) * suave(0.44, 0.34, u), b = suave(0.34, 0.46, u) * suave(1, 0.62, u); G.ade = -0.10 * a + 0.24 * b; G.cab = 0.35 * a - 0.30 * b; G.boca = suave(0.08, 0.30, u) * suave(0.50, 0.44, u); G.sub = -0.06 * a; G.gir = 0.35 * Math.sin(u * 40) * suave(0.5, 0.6, u) * suave(1, 0.8, u); G.ore = 0.8; }
    else if (n === 'salta') { const a = suave(0, 0.22, u) * suave(0.34, 0.24, u), b = Math.sin(Math.PI * suave(0.24, 0.90, u)); G.sub = -0.13 * a + 0.36 * b; G.alz = 0.16 * a - 0.42 * Math.sin(TAU * suave(0.24, 0.92, u)) * 0.8; G.boca = suave(0.20, 0.36, u) * suave(0.92, 0.70, u); G.cab = -0.35 * b; G.zd = 0.22 * b; G.yd = 0.34 * b; G.tra = -0.16 * b; G.ore = 1; }
    else if (n === 'ladra') { const b = Math.sin(Math.PI * Math.min(1, u * 1.6)); G.boca = 0.8 * b; G.cab = -0.28 * b; G.ade = 0.03 * b; } else if (n === 'grune') { G.boca = 0.22 + 0.05 * Math.sin(u * 60); G.cab = 0.30; G.sub = -0.045; G.ore = 1; } else { G.cab = 0.4 * Math.sin(u * Math.PI); G.gir = 0.6 * Math.sin(u * Math.PI); G.boca = 0.6 * Math.sin(u * Math.PI); G.sub = -0.05 * Math.sin(u * Math.PI); }
  }
  cola(t, mov, os, kg, w, G) { this.hueso(5, -0.35 * mov - (this.accion ? 0.3 : 0) + 0.10 * Math.sin(w) * kg, 0.12 * Math.sin(t * 3) * os, 0); this.hueso(6, -0.30 * mov + 0.15 * Math.sin(w - 1) * kg, 0.18 * Math.sin(t * 3 - 1), 0); void G; }
  orejas(i, a, tic, co, w) { this.hueso(i, -0.35 * co + 0.25 * Math.sin(w + 1) * co - 0.55 * this.ore, a * tic * 0.4, a * (0.25 * co - 0.2 * this.ore)); }
}
