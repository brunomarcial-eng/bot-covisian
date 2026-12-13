// Dibujos de los vídeos JUEGO: la mujer en el restaurante, el camarero, la carta, los platos,
// la lupa con los microbios, el reloj de arena y los comentarios. Mismo estilo plano que la app
// (formas simples, sombras duras desplazadas, paleta de la app). Sin personas reales ni marcas.
//
// Todo en SVG. Las partes que se mueven llevan un id o una clase que el vídeo anima (videos-juego.cjs).

export const P = {
  crema: '#f3eee6',
  hoja: '#fffdf8',
  tinta: '#241f1a',
  gris: '#5c564e',
  salvia: '#245443',
  salviaM: '#5f8a73',
  salviaL: '#cbd9cd',
  salviaP: '#e4ece6',
  arcilla: '#8d4324',
  naranja: '#b04f10',
  vino: '#7a332c',
  arena: '#e6d8bd',
  arenaO: '#d9c6a3',
  melocoton: '#f3dccb',
  borde: '#e3dacd',
  limon: '#f2cd3a',
  piel: '#d9a07a',
  pielS: '#c2855e',
  piel2: '#a8714c',
  piel2S: '#8f5e3e',
  pelo: '#3b2418',
  pelo2: '#1f1712',
  madera: '#a8693c',
  maderaO: '#7d4a28',
};
const sombra = (d, dx = 6, dy = 9, o = 0.13) => `<path d="${d}" fill="${P.tinta}" opacity="${o}" transform="translate(${dx} ${dy})"/>`;

// ---- Fondo de restaurante (1080×1920) --------------------------------------------------------------------
// estilo: 'japones' (cortinilla noren y farolillo) | 'bar' (pizarra y bombilla) | 'casa' (cocina)
export function fondoRestaurante(estilo = 'japones') {
  let s = `<rect width="1080" height="1920" fill="${P.arena}"/>`;
  // zócalo de madera
  s += `<rect y="1060" width="1080" height="860" fill="${P.arenaO}"/>`;
  s += `<path d="M0 1060H1080" stroke="${P.madera}" stroke-width="10"/>`;
  for (let x = 60; x < 1080; x += 120) s += `<path d="M${x} 1075V1920" stroke="#cdb892" stroke-width="4"/>`;
  // ventana con la noche y la luna
  s += `<g transform="translate(70 330)">${sombra('M0 0h380v440H0z')}<rect width="380" height="440" rx="10" fill="${P.madera}"/>` +
    `<rect x="20" y="20" width="340" height="400" rx="4" fill="#3d3530"/>` +
    `<circle cx="270" cy="110" r="38" fill="${P.limon}" opacity=".9"/><circle cx="286" cy="98" r="34" fill="#3d3530"/>` +
    `<g fill="${P.hoja}" opacity=".7"><circle cx="90" cy="80" r="4"/><circle cx="160" cy="150" r="3"/><circle cx="60" cy="230" r="3"/><circle cx="210" cy="60" r="2.5"/></g>` +
    `<path d="M20 330Q100 300 190 330T360 320V420H20z" fill="#2b2522"/>` +
    `<path d="M190 20V420M20 220H360" stroke="${P.madera}" stroke-width="14"/></g>`;
  if (estilo === 'japones') {
    // cortinilla noren
    s += `<g transform="translate(560 250)">${sombra('M0 0h460v230H0z', 5, 7, .1)}<rect x="-10" y="-14" width="480" height="18" rx="9" fill="${P.maderaO}"/>`;
    for (let i = 0; i < 3; i++)
      s += `<path id="noren${i}" d="M${i * 155} 0h150v220q-75 18-150 0z" fill="${P.vino}"/>`;
    s += `<circle cx="230" cy="110" r="52" fill="${P.hoja}" opacity=".92"/><circle cx="230" cy="110" r="30" fill="${P.vino}"/><path d="M230 80v60M200 110h60" stroke="${P.hoja}" stroke-width="8"/></g>`;
  } else if (estilo === 'bar') {
    s += `<g transform="translate(580 300)">${sombra('M0 0h400v300H0z')}<rect width="400" height="300" rx="10" fill="${P.maderaO}"/><rect x="18" y="18" width="364" height="264" rx="4" fill="#33403a"/>` +
      `<g stroke="${P.hoja}" stroke-width="6" stroke-linecap="round" opacity=".8"><path d="M60 80h170M60 140h230M60 200h130"/></g></g>`;
  }
  // planta en una maceta
  s += `<g transform="translate(980 1060)"><path d="M-60 0h120l-14 -110h-92z" fill="${P.arcilla}" transform="scale(1 -1) translate(0 0)"/>` +
    `<g fill="${P.salviaM}"><ellipse cx="-30" cy="-190" rx="26" ry="70" transform="rotate(-25 -30 -190)"/><ellipse cx="25" cy="-210" rx="26" ry="80" transform="rotate(18 25 -210)"/><ellipse cx="0" cy="-160" rx="22" ry="60"/></g>` +
    `<path d="M-62 -120h124l-12 120h-100z" fill="${P.arcilla}"/><path d="M-62 -120h124v18h-124z" fill="${P.maderaO}"/></g>`;
  return s;
}

// Lámpara colgante (farolillo). Se balancea girando el grupo #lampara alrededor de (cx, 0).
export function lampara(cx = 640, largo = 560) {
  return `<g id="lampara" style="transform-origin:${cx}px 0px">` +
    `<path d="M${cx} 0V${largo - 120}" stroke="${P.tinta}" stroke-width="5"/>` +
    `<ellipse cx="${cx}" cy="${largo}" rx="200" ry="150" fill="${P.limon}" opacity=".16"/>` +
    `<rect x="${cx - 36}" y="${largo - 132}" width="72" height="22" rx="6" fill="${P.tinta}"/>` +
    `<ellipse cx="${cx}" cy="${largo - 30}" rx="92" ry="92" fill="${P.naranja}"/>` +
    `<ellipse cx="${cx}" cy="${largo - 30}" rx="92" ry="92" fill="none" stroke="${P.arcilla}" stroke-width="5"/>` +
    `<g stroke="${P.arcilla}" stroke-width="4" fill="none" opacity=".7"><path d="M${cx - 88} ${largo - 60}Q${cx} ${largo - 50} ${cx + 88} ${largo - 60}"/><path d="M${cx - 92} ${largo - 25}Q${cx} ${largo - 15} ${cx + 92} ${largo - 25}"/><path d="M${cx - 84} ${largo + 10}Q${cx} ${largo + 20} ${cx + 84} ${largo + 10}"/></g>` +
    `<ellipse cx="${cx - 30}" cy="${largo - 70}" rx="22" ry="30" fill="${P.limon}" opacity=".55"/>` +
    `<rect x="${cx - 30}" y="${largo + 56}" width="60" height="18" rx="6" fill="${P.tinta}"/></g>`;
}

// ---- La mujer, sentada de perfil mirando a la derecha ------------------------------------------------------
// Centro de la cabeza en (0,0). Partes animables: #ojo (parpadeo), #boca (habla), #brazoCarta, #tripa.
// conCarta: sostiene la carta. sonrisa: 0 (neutra) … 1 (contenta).
export function mujer({ conCarta = true, textoCarta = 'Carta', sonrisa = 0.4 } = {}) {
  const pelo =
    `<path d="M-92 10C-104-70-40-112 12-104C60-98 86-64 84-20C70-44 40-58 6-56C-10-40-24-10-30 30C-50 40-70 60-78 90C-96 70-92 40-92 10Z" fill="${P.pelo}"/>` +
    `<circle cx="-62" cy="-96" r="44" fill="${P.pelo}"/><circle cx="-50" cy="-108" r="14" fill="#5a3826" opacity=".6"/>`;
  const cara =
    `<path d="M-84 0C-84-58-40-92 10-90C56-88 88-52 86-6C86 8 96 18 96 30C96 38 86 40 84 46C82 70 64 92 30 96C-20 102-84 70-84 0Z" fill="${P.piel}"/>` +
    `<ellipse cx="44" cy="40" rx="16" ry="11" fill="#e98c6a" opacity=".45"/>` +
    `<g id="ojo" style="transform-origin:52px 2px"><ellipse cx="52" cy="2" rx="7" ry="9" fill="${P.tinta}"/></g>` +
    `<path d="M38-22Q52-30 66-22" stroke="${P.pelo}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<g id="boca"><path id="bocaC" d="M58 60Q72 ${60 + 10 * sonrisa} 84 56" stroke="${P.tinta}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<ellipse id="bocaA" cx="72" cy="62" rx="10" ry="8" fill="#6b2a22" opacity="0"/></g>` +
    `<ellipse cx="-30" cy="10" rx="14" ry="20" fill="${P.pielS}"/>`;
  const flequillo = `<path d="M-20-86C20-104 76-80 86-28C64-56 26-62-6-50Z" fill="${P.pelo}"/>`;
  // cuerpo: jersey, tripa redonda y brazo
  const torso = 'M-70 120C-60 96-20 88 10 92C40 96 60 110 64 140L80 330C40 360-60 370-110 340L-120 220C-122 170-96 136-70 120Z';
  const tripa = 'M0 220C60 196 150 214 170 290C186 352 140 400 70 404C20 406-20 390-30 360Z';
  let s = `<g id="mujer">`;
  s += `<path d="M-24 80h44v40h-44z" fill="${P.pielS}"/>`; // cuello
  s += sombra(torso, 8, 10, .1) + `<path d="${torso}" fill="${P.salviaM}"/>`;
  s += `<g id="tripa" style="transform-origin:40px 300px">${sombra(tripa, 8, 10, .1)}<path d="${tripa}" fill="${P.salviaM}"/>` +
    `<path d="M40 236C100 228 150 256 160 300" stroke="${P.hoja}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".35"/></g>`;
  s += `<path d="M-60 118Q0 136 54 116" stroke="${P.salvia}" stroke-width="12" fill="none" stroke-linecap="round"/>`; // cuello del jersey
  if (conCarta) {
    s += `<g id="brazoCarta">` +
      `<path d="M-40 150C-20 220 40 250 120 236" stroke="${P.salviaM}" stroke-width="56" fill="none" stroke-linecap="round"/>` +
      `<path d="M-40 150C-20 220 40 250 120 236" stroke="${P.salvia}" stroke-width="56" fill="none" stroke-linecap="round" opacity=".18"/>` +
      `<g transform="translate(150 120) rotate(-10)">${sombra('M0 0h180v250H0z', 8, 10, .14)}<rect width="180" height="250" rx="10" fill="${P.vino}"/>` +
      `<rect x="12" y="12" width="156" height="226" rx="6" fill="${P.hoja}"/>` +
      `<text x="90" y="62" text-anchor="middle" font-family="F" font-weight="700" font-size="34" fill="${P.vino}">${textoCarta}</text>` +
      `<g stroke="${P.borde}" stroke-width="8" stroke-linecap="round"><path d="M34 100h112M34 136h96M34 172h112M34 208h80"/></g></g>` +
      `<circle cx="140" cy="232" r="24" fill="${P.piel}"/><circle cx="160" cy="210" r="13" fill="${P.piel}"/></g>`;
  } else {
    s += `<path d="M-40 150C-10 240 60 280 150 290" stroke="${P.salviaM}" stroke-width="56" fill="none" stroke-linecap="round"/>` +
      `<circle cx="160" cy="292" r="25" fill="${P.piel}"/>`;
  }
  s += `<g id="cabeza" style="transform-origin:0px 80px">${pelo}${cara}${flequillo}</g>`;
  s += `</g>`;
  return s;
}

// Camarero de pie, visto de lado mirando a la izquierda. Cabeza en (0,0). #boliCam se mueve al apuntar.
export function camarero() {
  const torso = 'M-80 110C-70 92-30 86 0 88C40 90 76 104 82 140L96 520H-96L-90 200C-90 160-88 128-80 110Z';
  return `<g id="camarero">` +
    `<path d="M-22 76h44v40h-44z" fill="${P.piel2S}"/>` +
    sombra(torso, 8, 10, .1) + `<path d="${torso}" fill="${P.hoja}"/>` +
    `<path d="M-90 300H92L100 560H-100Z" fill="${P.tinta}"/><path d="M-60 300c0-30 120-30 120 0" fill="none" stroke="${P.tinta}" stroke-width="10"/>` +
    `<path d="M-20 100L0 140L20 100" fill="${P.tinta}"/>` +
    // brazo con la libreta
    `<path d="M30 150C40 220 0 260-70 270" stroke="${P.hoja}" stroke-width="54" fill="none" stroke-linecap="round"/>` +
    `<path d="M30 150C40 220 0 260-70 270" stroke="${P.borde}" stroke-width="54" fill="none" stroke-linecap="round" opacity=".4"/>` +
    `<g transform="translate(-170 196) rotate(8)"><rect width="110" height="140" rx="8" fill="${P.arena}" stroke="${P.arenaO}" stroke-width="4"/><g stroke="${P.arenaO}" stroke-width="5" stroke-linecap="round"><path d="M18 36h74M18 64h60M18 92h70"/></g></g>` +
    `<circle cx="-80" cy="268" r="24" fill="${P.piel2}"/>` +
    `<g id="boliCam"><path d="M-110 200l-30 60" stroke="${P.arcilla}" stroke-width="8" stroke-linecap="round"/></g>` +
    // cabeza (de perfil, mirando a la izquierda)
    `<path d="M84 0C84-58 40-92-10-90C-56-88-88-52-86-6C-86 8-96 18-96 30C-96 38-86 40-84 46C-82 70-64 92-30 96C20 102 84 70 84 0Z" fill="${P.piel2}"/>` +
    `<path d="M-80-30C-80-90-10-110 40-96C90-80 96-30 86 20C80 0 70-30 40-40C10-50-40-50-80-30Z" fill="${P.pelo2}"/>` +
    `<ellipse cx="-52" cy="2" rx="7" ry="9" fill="${P.tinta}"/>` +
    `<path d="M-58 58Q-72 66-84 56" stroke="${P.tinta}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="30" cy="10" rx="14" ry="20" fill="${P.piel2S}"/>` +
    `</g>`;
}

// Mesa con mantel vista de frente. Tablero en y=top.
export function mesa(x0, x1, top) {
  return `<g id="mesa">${sombra(`M${x0} ${top}H${x1}V${top + 300}H${x0}Z`, 0, 14, .12)}` +
    `<rect x="${x0}" y="${top - 18}" width="${x1 - x0}" height="36" rx="10" fill="${P.hoja}"/>` +
    `<path d="M${x0} ${top}H${x1}V${top + 260}Q${(x0 + x1) / 2} ${top + 290} ${x0} ${top + 260}Z" fill="${P.hoja}"/>` +
    `<path d="M${x0 + 40} ${top + 40}V${top + 250}M${x0 + 200} ${top + 40}V${top + 270}M${x0 + 360} ${top + 40}V${top + 275}M${x0 + 520} ${top + 40}V${top + 270}" stroke="${P.borde}" stroke-width="5"/>` +
    `<path d="M${x0} ${top + 18}H${x1}" stroke="${P.borde}" stroke-width="6"/></g>`;
}

export function silla(x, y) {
  return `<g transform="translate(${x} ${y})"><rect x="-20" y="-330" width="40" height="560" rx="14" fill="${P.maderaO}"/>` +
    `<rect x="-24" y="-340" width="48" height="190" rx="16" fill="${P.madera}"/><rect x="-10" y="160" width="230" height="34" rx="12" fill="${P.madera}"/>` +
    `<rect x="180" y="180" width="30" height="300" fill="${P.maderaO}"/></g>`;
}

export function vaso(x, y) {
  return `<g transform="translate(${x} ${y})"><path d="M-34-120h68l-8 120h-52z" fill="${P.salviaL}" opacity=".7"/><path d="M-30-80h60l-5 80h-50z" fill="${P.salviaP}"/>` +
    `<path d="M-20-108v90" stroke="${P.hoja}" stroke-width="6" stroke-linecap="round" opacity=".8"/></g>`;
}

// ---- La carta, de cerca: platos inventados y uno resaltado ----------------------------------------------
// #circuloCarta se dibuja con stroke-dashoffset.
export function cartaCerca(titulo, platos, resaltado) {
  let s = `<g transform="translate(140 320) rotate(-3)">${sombra('M0 0h800v980H0z', 14, 18, .16)}` +
    `<rect width="800" height="980" rx="20" fill="${P.vino}"/><rect x="26" y="26" width="748" height="928" rx="12" fill="${P.hoja}"/>` +
    `<text x="400" y="150" text-anchor="middle" font-family="F" font-weight="700" font-size="78" fill="${P.vino}">${titulo}</text>` +
    `<path d="M250 190h300" stroke="${P.arcilla}" stroke-width="4"/>`;
  platos.forEach((p, i) => {
    const y = 300 + i * 150;
    const es = i === resaltado;
    s += `<text x="90" y="${y}" font-family="F" font-weight="${es ? 700 : 500}" font-size="${es ? 64 : 56}" fill="${P.tinta}">${p}</text>` +
      `<path d="M90 ${y + 32}h620" stroke="${P.borde}" stroke-width="3" stroke-dasharray="6 12"/>`;
    if (es)
      s += `<path id="circuloCarta" d="M60 ${y - 30}C60 ${y - 110} 740 ${y - 100} 740 ${y - 20}C740 ${y + 60} 70 ${y + 70} 64 ${y - 10}C60 ${y - 60} 200 ${y - 96} 330 ${y - 98}" fill="none" stroke="${P.arcilla}" stroke-width="10" stroke-linecap="round" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="1000"/>`;
  });
  return s + `</g>`;
}

// ---- Platos (vistos desde arriba, centrados en 0,0; radio ~ 260) -------------------------------------------
export function platoTataki() {
  let s = `${sombra('M-300-150H300V150H-300Z', 10, 16, .14)}<rect x="-300" y="-150" width="600" height="300" rx="40" fill="${P.tinta}"/>` +
    `<rect x="-284" y="-134" width="568" height="268" rx="30" fill="#3a332d"/>`;
  for (let i = 0; i < 6; i++) {
    const x = -200 + i * 72;
    s += `<g transform="translate(${x} 0) rotate(${-8 + i * 2})">` +
      `<rect x="-44" y="-96" width="96" height="192" rx="18" fill="#5a3b2e"/>` +
      `<rect x="-34" y="-86" width="76" height="172" rx="12" fill="#c8434f"/>` +
      `<rect x="-26" y="-78" width="60" height="156" rx="10" fill="#d9606a"/>` +
      `<path d="M-14-60v120" stroke="#e98a8e" stroke-width="5" stroke-linecap="round" opacity=".6"/></g>`;
  }
  // sésamo y cebollino
  const pts = [[-190, -70], [-120, 40], [-60, -50], [10, 60], [70, -30], [140, 50], [200, -60], [-150, 70], [30, -80], [110, 80]];
  s += pts.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.5" fill="${P.hoja}" transform="rotate(${x % 50} ${x} ${y})"/>`).join('');
  s += [[-160, -20], [-20, 20], [100, -10], [180, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#7fb24a" stroke-width="5"/>`).join('');
  // cuenco de salsa
  s += `<g transform="translate(240 120)"><circle r="56" fill="${P.hoja}" stroke="${P.borde}" stroke-width="4"/><circle r="40" fill="#4a2a1c"/><ellipse cx="-12" cy="-12" rx="12" ry="7" fill="${P.hoja}" opacity=".3"/></g>`;
  return s;
}

export function platoSushiVegetal() {
  let s = `${sombra('M-260 0a260 260 0 1 0 520 0a260 260 0 1 0 -520 0', 10, 16, .14)}<circle r="260" fill="${P.hoja}" stroke="${P.borde}" stroke-width="5"/><circle r="200" fill="#f6f1e6"/>`;
  const rollos = [[-100, -80], [30, -110], [130, -10], [80, 110], [-50, 110], [-140, 30]];
  rollos.forEach(([x, y], i) => {
    s += `<g transform="translate(${x} ${y})"><circle r="62" fill="#2f3a2b"/><circle r="52" fill="${P.hoja}"/>` +
      `<g fill="#efe6d4">${[[-20, -24], [18, -30], [30, 10], [-30, 16], [0, 34]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="7" ry="4"/>`).join('')}</g>` +
      (i % 2 ? `<rect x="-16" y="-16" width="32" height="32" rx="6" fill="#7fb24a"/><rect x="-6" y="-6" width="14" height="14" rx="3" fill="#b9d98a"/>`
             : `<rect x="-18" y="-10" width="22" height="22" rx="5" fill="${P.naranja}"/><rect x="2" y="-14" width="18" height="26" rx="5" fill="#7fb24a"/>`) + `</g>`;
  });
  s += `<g transform="translate(150 150)"><path d="M-30 10C-30-20 10-30 30-10C40 0 30 20 10 24C-10 28-30 24-30 10Z" fill="#9cbd5a"/></g>`;
  return s;
}

// ---- Lupa con microbios (el porqué) ----------------------------------------------------------------------
// Dentro, un trozo del alimento en crudo y los bichos que se mueven (.bicho con --i).
export function lupa({ fondo = '#d9606a', vetas = '#e98a8e', bichos = ['listeria', 'anisakis'] } = {}) {
  let s = `<defs><clipPath id="vidrio"><circle r="300"/></clipPath></defs>` +
    `${sombra('M-300 0a300 300 0 1 0 600 0a300 300 0 1 0 -600 0', 12, 18, .16)}` +
    `<path d="M200 220L400 440" stroke="${P.maderaO}" stroke-width="70" stroke-linecap="round" transform="translate(10 14)" opacity=".15"/>` +
    `<path d="M200 220L400 440" stroke="${P.madera}" stroke-width="70" stroke-linecap="round"/>` +
    `<g clip-path="url(#vidrio)"><rect x="-320" y="-320" width="640" height="640" fill="${fondo}"/>` +
    `<g stroke="${vetas}" stroke-width="16" fill="none" stroke-linecap="round" opacity=".7"><path d="M-300-160Q0-220 300-140"/><path d="M-300 0Q0-60 300 20"/><path d="M-300 160Q0 100 300 180"/></g>`;
  const sitios = [[-140, -120], [90, -150], [-40, 40], [150, 80], [-170, 150], [40, 190], [180, -30], [-80, -10]];
  sitios.forEach(([x, y], i) => {
    const tipo = bichos[i % bichos.length];
    s += `<g class="bicho" style="--i:${i}" transform="translate(${x} ${y})"><g>${bicho(tipo)}</g></g>`;
  });
  s += `</g><circle r="300" fill="none" stroke="${P.tinta}" stroke-width="26"/><circle r="300" fill="none" stroke="${P.maderaO}" stroke-width="14"/>` +
    `<path d="M-210-130A250 250 0 0 1-90-230" stroke="${P.hoja}" stroke-width="16" fill="none" stroke-linecap="round" opacity=".6"/>`;
  return s;
}

export function bicho(tipo) {
  if (tipo === 'listeria')
    return `<rect x="-34" y="-14" width="68" height="28" rx="14" fill="${P.salviaM}" stroke="${P.salvia}" stroke-width="5"/>` +
      `<g stroke="${P.salvia}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M34 0q14-10 26 0t22 4"/><path d="M-34 0q-14 10-26 0"/></g>` +
      `<circle cx="-8" cy="-2" r="4" fill="${P.hoja}"/><circle cx="8" cy="-2" r="4" fill="${P.hoja}"/>`;
  if (tipo === 'anisakis')
    return `<path d="M-50 10C-30-30 0 30 20-6S50-20 56 6" stroke="${P.hoja}" stroke-width="12" fill="none" stroke-linecap="round"/>` +
      `<path d="M-50 10C-30-30 0 30 20-6S50-20 56 6" stroke="${P.arena}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (tipo === 'toxoplasma')
    return `<path d="M-40 0C-30-26 30-26 44 0C30 26-30 26-40 0Z" fill="${P.melocoton}" stroke="${P.arcilla}" stroke-width="5"/><circle cx="8" r="9" fill="${P.arcilla}"/>`;
  return `<circle r="20" fill="${P.salviaM}"/>`;
}

// ---- Reloj de arena (p: 0 lleno arriba … 1 todo abajo) ----------------------------------------------------
export function relojArena(p) {
  const arriba = 1 - p;
  const hTop = 150 * arriba;
  const hBot = 150 * p;
  return `<g>` +
    `<defs><clipPath id="vTop"><path d="M-110-190H110C110-80 20-40 8 0H-8C-20-40-110-80-110-190Z"/></clipPath>` +
    `<clipPath id="vBot"><path d="M-110 190H110C110 80 20 40 8 0H-8C-20 40-110 80-110 190Z"/></clipPath></defs>` +
    `<path d="M-110-190H110C110-80 20-40 8 0C20 40 110 80 110 190H-110C-110 80-20 40-8 0C-20-40-110-80-110-190Z" fill="${P.hoja}" opacity=".85" stroke="${P.borde}" stroke-width="6"/>` +
    `<g clip-path="url(#vTop)"><rect x="-120" y="${-hTop - 10 * arriba}" width="240" height="${hTop + 20}" fill="${P.limon}"/><path d="M-120 ${-hTop - 10 * arriba}Q0 ${-hTop + 20 * arriba} 120 ${-hTop - 10 * arriba}" fill="${P.limon}"/></g>` +
    `<g clip-path="url(#vBot)"><path d="M-120 190V${190 - hBot}Q0 ${190 - hBot - 50 * Math.min(1, p * 3)} 120 ${190 - hBot}V190Z" fill="${P.limon}"/></g>` +
    (p > 0 && p < 1 ? `<path d="M0 0V${190 - hBot}" stroke="${P.limon}" stroke-width="7"/>` : '') +
    `<rect x="-150" y="-226" width="300" height="40" rx="14" fill="${P.madera}"/><rect x="-150" y="186" width="300" height="40" rx="14" fill="${P.madera}"/>` +
    `<rect x="-140" y="-190" width="18" height="380" fill="${P.maderaO}"/><rect x="122" y="-190" width="18" height="380" fill="${P.maderaO}"/>` +
    `</g>`;
}

// ---- Burbuja de comentario con avatar sin cara -----------------------------------------------------------
export function comentario(texto, color = P.melocoton) {
  const w = 60 + texto.length * 24;
  return `<g>${sombra(`M0 0h${w + 90}v86H0z`, 6, 8, .12)}<rect width="${w + 90}" height="86" rx="43" fill="${P.hoja}"/>` +
    `<circle cx="43" cy="43" r="30" fill="${color}"/><circle cx="43" cy="36" r="11" fill="${P.hoja}" opacity=".8"/><path d="M25 62c6-12 30-12 36 0" fill="${P.hoja}" opacity=".8"/>` +
    `<text x="90" y="56" font-family="S" font-weight="700" font-size="38" fill="${P.tinta}">${texto}</text></g>`;
}

// Sello «Mejor no» / «Con cuidado» / «Sí»
export function sello(texto, color) {
  const w = 120 + texto.length * 62;
  return `<g transform="rotate(-9)"><rect x="${-w / 2}" y="-90" width="${w}" height="180" rx="30" fill="${P.hoja}" opacity=".94"/>` +
    `<rect x="${-w / 2 + 14}" y="-76" width="${w - 28}" height="152" rx="22" fill="none" stroke="${color}" stroke-width="12"/>` +
    `<text x="0" y="38" text-anchor="middle" font-family="F" font-weight="800" font-size="112" fill="${color}">${texto}</text></g>`;
}
