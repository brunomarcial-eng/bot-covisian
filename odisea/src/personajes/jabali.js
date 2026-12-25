// El jabalí: malla esculpida (tools/jabali.mjs), pelaje entrecano y todo lo que sabe hacer con el cuerpo:
// hozar, medir, escarbar, embestir, dar la cornada, quedar aturdido y caer de lado.
import * as THREE from '../../vendor/three.min.js';
import { MALLA, HUESOS, BIN } from '../datos/jabali.js';
import { Bestia, despliega, materialBestia, FASE, acota, suave, mezcla, TAU } from './bestia.js';
let geos = null;
export async function cargaJabalies() { geos ||= await despliega(MALLA, BIN, 0.55, 1.05); }
const CAPAS = [['#5a4632', '#1c1510', '#a08560'], ['#4a3b2f', '#15110e', '#8d7a62'], ['#6b4f34', '#231811', '#b0905f'], ['#3d3630', '#120f0d', '#8b8378']];
const PINTA = `vec4 g=r4(q*5.),p=r4(vec3(q.x*260.,q.y*170.,q.z*62.)),h=r4(q*30.);
 if(mt<.5){ vec3 c=mix(uOsc*1.1,uMan,vCol.g); bas=mix(c*min(ma,1.25),uPun,clamp((ma-1.)*.80+(p.w-.60)*.34,0.,.60)*mix(.35,1.,vCol.g)); bas*=(.70+.48*g.w)*(.80+.36*p.w); gr=p.xyz*vec3(260.,170.,62.)*.00020+h.xyz*30.*.0010; rug=.66; float ba=smoothstep(.55,.06,q.y)*smoothstep(.35,.85,h.w*.6+g.w*.5); bas=mix(bas,vec3(.150,.112,.072),ba*.6); }
 else if(mt<1.5){ bas=vec3(.050,.040,.034)*(.6+.8*p.w); gr=h.xyz*30.*.0008; rug=.42; }
 else if(mt<2.5){ bas=mix(vec3(.090,.058,.050),vec3(.36,.115,.095),smoothstep(.15,.6,vCol.g))*min(ma,1.3)*(.7+.5*h.w); gr=h.xyz*30.*.0011+r4(q*110.).xyz*110.*.00022; rug=mix(.34,.22,vCol.g); }
 else if(mt<3.5){ bas=mix(vec3(.62,.52,.35),vec3(.33,.22,.11),clamp((1.02-ma)*3.2,0.,1.))*(.72+.5*p.w); gr=h.xyz*30.*.0005; rug=.30; }
 else { bas=vec3(.050,.020,.008); rug=.04; }`;
// Los cerdos de Circe: el mismo cuerpo sin colmillos ni cerdas oscuras, piel rosada con manchas de barro
const LECHON = `if(mt>2.5&&mt<3.5) discard; vec4 g=r4(q*4.),h=r4(q*30.),p=r4(vec3(q.x*260.,q.y*170.,q.z*62.)),m=r4(vRest*2.3+uSem);
 if(mt<.5){ bas=mix(uMan,uPun,clamp((g.w-.35)*1.3,0.,1.))*(.80+.30*h.w)*(.90+.18*p.w); bas=mix(bas,uOsc,smoothstep(uManc,uManc+.05,m.w)); float ba=smoothstep(.62,.12,q.y)*smoothstep(.30,.62,h.w*.5+g.w*.6); bas=mix(bas,vec3(.115,.080,.050),ba*.85); gr=p.xyz*vec3(260.,170.,62.)*.00010+h.xyz*30.*.0011; rug=mix(.58,.80,ba); }
 else if(mt<1.5){ bas=vec3(.070,.055,.046)*(.6+.8*p.w); gr=h.xyz*30.*.0008; rug=.42; }
 else if(mt<2.5){ bas=mix(vec3(.46,.235,.20),vec3(.50,.17,.15),smoothstep(.15,.6,vCol.g))*mix(1.,min(ma,1.3),.45)*(.7+.5*h.w); gr=h.xyz*30.*.0011; rug=mix(.34,.22,vCol.g); }
 else { bas=vec3(.050,.026,.014); rug=.04; }
 if(uDes>.001){ float d=mix(.12,.92,uDes)-r4(vRest*4.6+uSem*1.7).w; if(d>0.) discard; float b=smoothstep(-.11,-.01,d); bas=mix(bas,vec3(1.75,1.30,.62),b*.9); }`; // uDes: el hechizo que se deshace a jirones
const PIARA = [['#c48d78', '#5b4338', '#dcae97', 0.9], ['#c99a84', '#3a2c27', '#e0b8a2', 0.56], ['#b57d68', '#4a342b', '#d0a18b', 0.66], ['#8c6a58', '#2f2521', '#a98570', 0.60]];
export class Jabali extends Bestia {
  constructor(tam = 1, capa = 0, cerdo = false) {
    const [a, b, c, d] = cerdo ? PIARA[capa % PIARA.length] : CAPAS[capa % CAPAS.length]; super(geos, HUESOS, cerdo ? materialBestia('cerdo', { uMan: { value: new THREE.Color(a) }, uOsc: { value: new THREE.Color(b) }, uPun: { value: new THREE.Color(c) }, uManc: { value: d }, uSem: { value: capa * 3.7 }, uDes: { value: 0 } }, 'uniform vec3 uMan,uOsc,uPun; uniform float uManc,uSem,uDes;', LECHON) : materialBestia('jabali', { uMan: { value: new THREE.Color(a) }, uOsc: { value: new THREE.Color(b) }, uPun: { value: new THREE.Color(c) } }, 'uniform vec3 uMan,uOsc,uPun;', PINTA), 0.55, 1.35);
    this.tam = tam; this.raiz.scale.setScalar(tam); this.bocaQ = this.boca = 0; this.cabQ = this.cab = 0; this.giraQ = this.gira = 0; this.oreQ = this.ore = 0; this.accion = null; this.ta = 0; this.caido = 0; this.tCae = 99; this.cojo = 0; this.lado = 1; this.paso(0, 0);
  }
  haz(n, vel = 1) { this.accion = n; this.ta = 0; this.vel = vel; }
  // v: metros por segundo hacia delante; giro: cuánto tuerce (rad/s)
  paso(dt, v = 0, giro = 0) {
    v /= this.tam; this.v += (v - this.v) * Math.min(1, dt * 9); const s = Math.abs(this.v), t = (this.t += dt), kg = suave(3.4, 4.8, s), kt = suave(1.2, 2.1, s) * (1 - kg), kp = 1 - kg - kt, mov = suave(0.05, 0.4, s); let ac = this.accion; if (ac) { this.ta += dt * (this.vel || 1); if (this.ta >= DURA[ac]) ac = this.accion = null; }
    const T = s < 0.05 ? 1 : kg * mezcla(0.42, 0.32, suave(4, 10, s)) + kt * 0.46 + kp * mezcla(1.15, 0.70, suave(0.2, 1.4, s)); this.f = (this.f + dt / T * (mov > 0 ? 1 : 0)) % 1; const f = this.f, w = f * TAU, ap = kg * mezcla(0.34, 0.24, suave(4, 10, s)) + kt * 0.46 + kp * 0.62, A = Math.min(0.40, s * T * ap / 2), r = Math.sign(this.v || 1), R = this.R;
    const sg = (a, k) => a + ((this[k] ?? 0) - a) * Math.exp(-(k === 'cab' ? 9 : 14) * dt), u = ac ? this.ta / DURA[ac] : 0, C = ac === 'cornada' ? u : 0, E = ac === 'escarba' ? suave(0, 0.12, u) * suave(1, 0.90, u) : 0, D = ac === 'aturdido' ? suave(0, 0.08, u) * suave(1, 0.86, u) : 0, he = ac === 'herido' ? Math.sin(Math.PI * Math.min(1, u * 1.3)) : 0, ch = ac === 'choque' ? Math.sin(Math.PI * Math.pow(u, 0.5)) : 0;
    this.cab = sg(this.cabQ, 'cab'); this.boca = sg(Math.max(this.bocaQ, he * 0.9, D * 0.35, C ? 0.7 : 0, this.caido * 0.45), 'boca'); this.gira = sg(this.giraQ, 'gira'); this.ore = sg(Math.max(this.oreQ, D * 0.8, he, this.caido), 'ore');
    // cornada: baja la jeta, la clava y la levanta de lado con todo el cuello
    const baj = C ? suave(0, 0.26, C) - suave(0.30, 0.46, C) * 2.1 + suave(0.52, 1, C) * 1.1 : 0, lad = C ? this.lado * suave(0.26, 0.46, C) * suave(1, 0.62, C) : 0, k = this.caido, kk = suave(0, 1, k), vivo = 1 - kk;
    const bote = mov * vivo * (kg * 0.050 * Math.sin(w + 1.1) + kt * 0.020 * Math.sin(w * 2 + 0.6) + kp * 0.008 * Math.sin(w * 2)), cabe = mov * vivo * kg * 0.115 * Math.sin(w - 0.35) - 0.10 * Math.max(0, -baj) + 0.07 * Math.max(0, baj) + ch * 0.20 + 0.34 * Math.sin(Math.PI * Math.min(1, k * 1.25)) * vivo, resp = (0.0035 + 0.004 * suave(0.3, 0, mov)) * Math.sin(t * (2.6 + 3 * E)) * vivo, tamb = D * 0.11 * Math.sin(t * 3.3), lado = -acota(giro * 0.07, -0.20, 0.20) * mov * vivo + tamb - this.cojo * mov * vivo * (0.05 + 0.10 * Math.max(0, Math.sin(w)));
    this.o.set(D * 0.05 * Math.sin(t * 3.3 + 0.5), mezcla(R[0].y + bote + resp - 0.02 * kg * mov - 0.05 * E - 0.06 * D - 0.05 * ch, 0.185, kk), R[0].z - 0.05 * E + ch * 0.05); this.hueso(0, cabe * vivo + (E * 0.10 - 0.05 * D) * vivo, giro * 0.02 * mov * vivo, lado + this.lado * 1.50 * kk);
    const esp = mov * vivo * kg * 0.16 * Math.sin(w + 0.5); this.hueso(1, -esp - 0.02 * D + resp * 1.2, giro * 0.06 * mov * vivo + lad * 0.14, 0);
    // el cuello es corto: casi todo lo hace la cabeza. cab: 1 agachada para embestir u hozar, −1 levantada
    const hoza = Math.max(0, this.cab - 1), q = this.cab * vivo + baj * 0.9 + E * 0.75, os = 1 - mov, me = E * 0.13 * Math.sin(this.ta * 9) + hoza * 0.10 * Math.sin(t * 5.1) + os * 0.03 * Math.sin(t * 1.3), dub = D * 0.26 * Math.sin(t * 4.1), sac = he * 0.5 * Math.sin(this.ta * 26);
    this.hueso(2, q * 0.30 - cabe * 0.6 + mov * vivo * kg * 0.10 * Math.sin(w + 2.2) - 0.10 * kk, this.gira * 0.30 * vivo + giro * 0.05 + lad * 0.22 + dub * 0.4, 0); this.hueso(3, q * 0.20 + me * 0.3, this.gira * 0.30 * vivo + lad * 0.30 + dub * 0.4 + sac * 0.3, lad * -0.12); this.hueso(4, q * 0.20 - cabe * 0.25 + me + 0.10 * D - he * 0.45 + 0.25 * kk, this.gira * 0.35 * vivo + lad * 0.40 + dub + sac * 0.4, lad * -0.45 + dub * 0.7 + os * 0.04 * Math.sin(t * 0.7));
    this.hueso(5, -0.25 + 0.5 * kg * mov + 0.10 * Math.sin(t * 3.1) * os + E * 0.7, 0.35 * Math.sin(t * 5.3) * (0.3 + 0.7 * suave(0.5, 0.9, Math.sin(t * 0.7))) * vivo, 0); this.hueso(6, 0.3 * kg * mov, 0.4 * Math.sin(t * 5.3 - 1) * 0.6 * vivo, 0);
    this.patas.forEach((P, n) => {
      if (kk > 0.35) { // de lado en el suelo: patas estiradas que ceden y un último temblor
        const c = suave(0.35, 0.8, kk), te = Math.max(0, 1 - this.tCae * 0.8) * 0.22 * Math.sin(t * 21 + n * 2), dd = P.tras ? -0.35 : 0.30, ar = (P.d.x > 0 ? 1 : -1) === this.lado ? 1 : -1; this.hueso(P.i, dd * c + te * 0.5, 0, (ar > 0 ? 0.10 : -0.24) * c * this.lado); this.hueso(P.i + 1, (P.tras ? 0.30 : -0.42) * c + te, 0, 0); this.hueso(P.i + 2, (P.tras ? -0.32 : 0.50) * c + te, 0, 0); this.hueso(P.i + 3, 0.5 * c, 0, 0); return; }
      const fa = (f + kg * FASE.galope[n] + kt * FASE.trote[n] + kp * FASE.paso[n]) % 1, alto = (kg * (P.tras ? 0.17 : 0.21) + kt * 0.12 + kp * 0.055) * mov; let z, y, dob;
      if (fa < ap) { const c = fa / ap; z = mezcla(A, -A, c); y = 0; dob = mezcla(0.30, -0.42, c) * mov; } else { const g = (fa - ap) / (1 - ap), c = g * g * (3 - 2 * g); z = mezcla(-A, A, c); y = alto * Math.sin(Math.PI * Math.pow(g, 0.80)); dob = mezcla(-1.25, 0.25, suave(0.25, 0.95, g)) * mov * (0.4 + 0.6 * kg + 0.3 * kt); }
      if (this.cojo && n === 1) { const q = this.cojo * mov; z *= 1 - 0.62 * q; y = y * (1 - 0.5 * q) + 0.105 * q; dob -= 0.75 * q; } z = r * z + P.d.z + kg * mov * (P.tras ? 0.02 : 0.04); y += P.d.y; /* cojo: lleva en el aire la trasera derecha */ let x = P.d.x;
      if (E && !P.tras) { if (n === (this.lado > 0 ? 2 : 3)) { const c = (this.ta * 2.1) % 1, z0 = c < 0.42 ? mezcla(-0.02, 0.17, suave(0, 0.42, c)) : mezcla(0.17, -0.22, suave(0.42, 0.86, c)), y0 = c < 0.42 ? 0.115 * Math.sin(Math.PI * c / 0.42) : 0.004; z += (z0 + 0.03) * E; y += y0 * E; dob = mezcla(dob, c < 0.42 ? -0.6 : -0.75, E); } else z += 0.06 * E; } else if (E) z -= 0.05 * E;
      if (D) { x += Math.sign(x) * 0.045 * D; z += (P.tras ? -0.04 : 0.05) * D; } if (ch && !P.tras) z += 0.10 * ch;
      this.apoya(P, x, y, z, dob, cabe * vivo + (E * 0.10 - 0.05 * D) * vivo);
    });
    this.hueso(23, this.boca * 0.42 + (os > 0.5 && hoza ? 0.10 * Math.max(0, Math.sin(t * 7)) : 0)); for (const i of [24, 25]) { const a = i === 24 ? 1 : -1, tic = os * 0.5 * suave(0.93, 0.99, Math.sin(t * 1.9 + a * 1.7)) * Math.sin(t * 30); this.hueso(i, -0.75 * this.ore - 0.35 * kg * mov + 0.05 * Math.sin(w + 1) * mov, a * (0.30 * this.ore + tic), -a * 0.55 * this.ore); }
    if (this.muerto) { this.tCae = (this.tCae || 0) + dt; this.caido = Math.min(1, this.caido + dt * 2.3); }
  }
  cae(lado) { this.muerto = true; this.tCae = 0; this.lado = lado || 1; this.accion = null; this.cabQ = 0.2; this.giraQ = 0; }
}
export const DURA = { cornada: 0.62, escarba: 1.05, aturdido: 2.8, herido: 0.42, choque: 0.5 };
