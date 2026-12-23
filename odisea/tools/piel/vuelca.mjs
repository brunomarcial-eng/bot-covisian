import { writeFileSync } from 'node:fs';
const D=new URL('../', import.meta.url).href; const { forma, postura, hueso, CARAS: MALLA, PESOS, REP, DA, NP, V, subdivide, recorta, triangula, normales, MANOS } = await import(D+'humano.mjs'); const { CARAS } = await import(D+'caras.mjs');
const S = (process.env.TALLER || '.') + '/taller/';
const w=(n,a,T)=>writeFileSync(S+n, Buffer.from(T.from(a).buffer)); const v=postura(forma(CARAS.a));
const saca=(nom,f,veces)=>{ let m=recorta({p:v,w:PESOS,c:MALLA.body},f); for(let i=0;i<veces;i++) m=subdivide(m); const t=triangula(m.c); w(nom+'.p',m.p,Float32Array); w(nom+'.n',normales(m.p,t),Float32Array); w(nom+'.t',t,Uint32Array); console.log(nom,m.p.length/3,t.length/3); };
saca('mhbrazo',(x,y)=>x>0.17&&y<1.52&&y>0.7,2); saca('mhcab',(x,y,z)=>y>1.30&&Math.abs(x)<0.25,2); saca('mhtodo',()=>true,1);
const P=(n,e)=>hueso(v,n,e).map(q=>+q.toFixed(4)); console.log({ojo:P('eye.L'),mand:P('jaw'),bar:P('jaw','tail'),ore:P('neck01'),n21:P('finger2-1.L'),n31:P('finger3-1.L'),p33:P('finger3-3.L','tail'),p11:P('finger1-1.L'),p13:P('finger1-3.L','tail')}); console.log(JSON.stringify({REP,DA,NP}));
let mx=[-9,-9,-9],mn=[9,9,9]; for(const f of MALLA.body) for(const i of f){ if(v[i*3+1]>1.56) for(let c=0;c<3;c++){mx[c]=Math.max(mx[c],v[i*3+c]);mn[c]=Math.min(mn[c],v[i*3+c]);} } console.log('cabeza',mn,mx);
