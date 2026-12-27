// Klikateľné návrhy vzhľadu D – I (3D scény G a H sú v navrhy3d.js). Políčka berie z data.js; pravidlá sú len naznačené (plná hra je v ui.js + engine.js).
import { DOSKA, SNY, VRECKOVE } from './data.js';
import { ikona } from './js/ikony.js';
import { skrecok } from './js/skrecok.js';

const $ = id => document.getElementById(id), N = DOSKA.length, sen = SNY[0];
const s = { pole: 0, kamos: 4, pras: 45, pen: 25, usm: 2, hod: 0, bezi: false, vybrane: true, cena: sen.cena };
let navrh = 'defghi'.includes(location.hash.slice(1) || '-') ? location.hash.slice(1) : 'g';

const suma = f => ({ V: `+${f.suma} €`, P: `+${f.suma} €`, E: `−${f.suma} €`, D: `${f.suma} €`, S: '?', R: 'papá', T: `${f.suma} €`, O: 'pauza' })[f.t];
const DRUH = { V: 'Štart', P: 'Zarobíš', E: 'Potrebujem', D: 'Chcem', S: 'Prekvapenie', R: 'Prasiatko', T: 'Darček', O: 'Oddych' };
const fig = (kto, trieda = '') => `<span class="figurka ${trieda}">${kto ? skrecok('#1c7ed6', true) : skrecok('#e03131', false)}</span>`;

// voľby na políčku: [ikona, text, zmena stavu]
function volby(f) {
  const plus = f.t === 'V' ? VRECKOVE : f.suma;
  switch (f.t) {
    case 'V': case 'P': return [['🐷', 'Do prasiatka', () => { s.pras += plus; }], ['👛', 'Do peňaženky', () => { s.pen += plus; }]];
    case 'E': return [['👛', `Zaplatím ${f.suma} €`, () => { const z = Math.min(s.pen, f.suma); s.pen -= z; s.pras = Math.max(0, s.pras - f.suma + z); }]];
    case 'D': case 'T': return s.pen < f.suma ? [['👛', 'Teraz nemám dosť', () => {}]]
      : [[f.ikona, f.t === 'D' ? 'Kúpim si to' : 'Darujem', () => { s.pen -= f.suma; s.usm++; }], ['🐷', f.t === 'D' ? 'Odolám' : 'Tentoraz nie', () => {}]];
    case 'R': return [['🐷', `Dám mu ${s.pen} €`, () => { s.pras += s.pen; s.pen = 0; }], ['👛', 'Nechám si', () => {}]];
    default: return [[f.ikona, 'Dobre', () => {}]];
  }
}
const pct = () => Math.min(100, Math.round(100 * s.pras / sen.cena));
const tlacidla = () => s.vybrane
  ? `<button class="hod" id="hod" ${s.bezi ? 'disabled' : ''}>${s.hod && s.bezi ? s.hod : 'Hoď kocôčkou'}</button>`
  : volby(DOSKA[s.pole]).map(([i, t], k) => `<button class="volba v${k}" data-v="${k}">${ikona(i)}<span>${t}</span></button>`).join('');
const karta = () => { const f = DOSKA[s.pole]; return `<section class="karta" data-t="${f.t}" aria-live="polite"><small>${DRUH[f.t]}</small><h2>${f.nazov}</h2><div class="tl">${tlacidla()}</div></section>`; };
// prasiatko, ktoré sa zospodu plní podľa toho, koľko zo sna je našetrené
const plnePrasiatko = () => `<svg class="velke-pras" viewBox="0 0 320 230" role="img" aria-label="V prasiatku je ${s.pras} z ${sen.cena} eur">
  <defs><clipPath id="telo"><ellipse cx="155" cy="118" rx="118" ry="86"/></clipPath></defs>
  <g stroke="var(--ink)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M90 180v34h30v-22M195 192v22h30v-34" fill="#ff8fb8"/><path d="M38 105q-26-8-22 12t14-2" fill="none"/>
    <path d="M176 44q8-34 48-30-4 32-22 48z" fill="#ff8fb8"/><ellipse cx="155" cy="118" rx="118" ry="86" fill="#ffe3ee"/>
    <g clip-path="url(#telo)" stroke="none"><rect class="napln" x="30" y="${204 - 1.72 * pct()}" width="260" height="180" fill="#ffc93c"/></g>
    <ellipse cx="155" cy="118" rx="118" ry="86" fill="none"/><path d="M125 30h52" stroke-width="9"/>
    <rect x="256" y="96" width="38" height="50" rx="17" fill="#ff8fb8"/><circle cx="270" cy="115" r="3"/><circle cx="270" cy="130" r="3"/><circle cx="226" cy="92" r="6" fill="var(--ink)"/></g>
  <text x="145" y="135" text-anchor="middle">${s.pras} €</text></svg>`;

// ---------- D · Plastelína: doska je rám 10 × 7 (presne 30 políčok), v strede rastie prasiatko ----------
const ram = i => i < 10 ? [i + 1, 1] : i < 16 ? [10, i - 8] : i < 25 ? [25 - i, 7] : [1, 31 - i];
function d() {
  return `<div class="n-d"><div class="ram">${DOSKA.map((f, i) => { const [x, y] = ram(i);
    return `<div class="kus${i === s.pole ? ' tu' : ''}" data-t="${f.t}" style="grid-area:${y}/${x}" title="${f.nazov}">${ikona(f.ikona)}<b>${suma(f)}</b>${i === s.pole ? fig(0) : ''}${i === s.kamos ? fig(1) : ''}</div>`; }).join('')}
    <div class="stred"><div class="pokladnica"><p class="ciel">${ikona(sen.ikona)}<span>${sen.nazov}<b>${sen.cena} €</b></span></p>${plnePrasiatko()}
      <p class="pod"><span>${ikona('👛')} ${s.pen} €</span><span>Úsmevy: ${s.usm}</span></p></div>${karta()}</div></div></div>`;
}

// ---------- E · Cesta krajinou: uzavretý chodník cez dedinku, dole kniha s peniažkami ----------
const BODY = [[150, 600], [105, 400], [200, 215], [400, 120], [590, 205], [775, 290], [960, 190], [1150, 90], [1370, 125], [1495, 290], [1460, 500], [1290, 640], [1070, 585], [860, 490], [660, 545], [470, 655], [290, 690]];
const cesta = (() => { const P = BODY, n = P.length, p = i => P[(i + n) % n]; // hladká uzavretá krivka cez body
  return `M${P[0]}` + P.map((_, i) => { const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    return `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c}`; }).join('') + 'Z'; })();
const mer = document.createElementNS('http://www.w3.org/2000/svg', 'path'); mer.setAttribute('d', cesta);
const kamene = DOSKA.map((_, i) => { const b = mer.getPointAtLength(mer.getTotalLength() * i / N); return [b.x, b.y]; });
const strom = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-6 0h12v34H-6z" fill="#8a5a3b"/><path d="M0-78Q42-46 34-14T0 6t-34-20T0-78z" fill="#5f8f5b"/><path d="M0-60Q22-36 18-16" fill="none" stroke="#86b17a" stroke-width="5" stroke-linecap="round"/></g>`;
const domcek = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0h84v62H0z" fill="#fff3da"/><path d="M-12 4L42-42 96 4z" fill="${c}"/><path d="M34 62V32h18v30z" fill="#7a4b34"/><path d="M10 18h15v15H10zM60 18h15v15H60z" fill="#8cc5d6"/></g>`;
function e() {
  const naSvg = (h, x, y, v) => h.replace('<svg', `<svg x="${x}" y="${y}" width="${v}" height="${v}"`);
  return `<div class="n-e"><svg class="krajina" viewBox="0 0 1600 790" role="img" aria-label="Chodník s ${N} políčkami cez dedinku">
    <rect x="-900" y="-400" width="3400" height="1600" fill="#cfe5e2"/><circle cx="1500" cy="40" r="90" fill="#f7d774"/>
    <path d="M-900 260Q-300 300 0 200 250 40 560 130T1100 60t500 100q400 120 900 80v1000H-900z" fill="#b9d3a4"/><path d="M-900 420Q-300 480 0 420 360 300 760 410t840-40q400-20 900 60v900H-900z" fill="#a3c48d"/>
    <path d="M300 440q30-90 150-80t130 80-140 70-140-70z" fill="#8cc5d6"/><path d="M360 425q30-12 60 0M440 455q30-12 60 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${domcek(1090, 330, '#c8553d')}${domcek(1215, 370, '#e0a030')}${domcek(980, 395, '#4f7f95')}${strom(255, 390)}${strom(1345, 340, 1.1)}${strom(620, 395, .8)}${strom(780, 80, .8)}${strom(40, 720)}${strom(1560, 700, 1.2)}${strom(820, 730, .9)}
    <path d="${cesta}" fill="none" stroke="#8a6b45" stroke-width="66" opacity=".35" transform="translate(0 8)"/><path d="${cesta}" fill="none" stroke="#f3dfb5" stroke-width="58"/>
    ${DOSKA.map((f, i) => { const [x, y] = kamene[i]; return `<g class="kamen${i === s.pole ? ' tu' : ''}" data-t="${f.t}"><title>${f.nazov}</title><circle cx="${x}" cy="${y}" r="46"/>${naSvg(ikona(f.ikona), x - 25, y - 37, 50)}<text x="${x}" y="${y + 34}">${suma(f)}</text></g>`; }).join('')}
    ${[[s.kamos, 1], [s.pole, 0]].map(([i, k]) => { const [x, y] = kamene[i], r = Math.hypot(x - 800, y - 390); // škrečok stojí na vonkajšej strane chodníka, nezakrýva políčka
      return naSvg(k ? skrecok('#1c7ed6', true) : skrecok('#e03131', false), x - 38 + 72 * (x - 800) / r, y - 39 + 72 * (y - 390) / r, 76); }).join('')}</svg>
    <div class="kniha"><p class="riadok">${ikona('🐷')}<span>Prasiatko<b>${s.pras} €</b></span></p>${karta()}<p class="riadok">${ikona('👛')}<span>Peňaženka<b>${s.pen} €</b></span></p>
      <p class="riadok sn">${ikona(sen.ikona)}<span>${sen.nazov} ${sen.cena} €<i class="pas"><i style="width:${pct()}%"></i></i></span></p></div></div>`;
}

// ---------- F · Krok za krokom: vidno len najbližšie políčka, každý druh má vlastný tvar, voľba cez pol obrazovky ----------
const TVAR = { V: 'M50 3L62 34 97 36 69 57 79 91 50 72 21 91 31 57 3 36 38 34z', P: 'M50 4a46 46 0 100 92 46 46 0 100-92z', E: 'M7 7h86v86H7z', S: 'M50 2l48 48-48 48L2 50z', T: 'M50 94Q-4 60 6 28 24-4 50 24 76-4 94 28 104 60 50 94z',
  D: 'M50 5q14-6 20 8 16-2 16 14 14 6 9 23 5 17-9 23 0 16-16 14-6 14-20 8-14 6-20-8-16 2-16-14-14-6-9-23-5-17 9-23 0-16 16-14 6-14 20-8z', R: 'M30 5h40q25 0 25 25v40q0 25-25 25H30Q5 95 5 70V30Q5 5 30 5z', O: 'M31 5h38l26 26v38L69 95H31L5 69V31z' };
const tvar = f => `<svg class="tvar" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="${TVAR[f.t]}"/></svg>`;
function f() {
  const tu = DOSKA[s.pole];
  return `<div class="n-f"><ol class="mapka" aria-label="Celá cesta">${DOSKA.map((x, i) => `<li data-t="${x.t}" class="${i === s.pole ? 'tu' : ''}" title="${x.nazov}">${tvar(x)}</li>`).join('')}</ol>
    <div class="pruh">${[0, 1, 2, 3, 4, 5, 6].map(k => { const x = DOSKA[(s.pole + k) % N]; return `<div class="dalsie${k ? '' : ' tu'}" data-t="${x.t}">${tvar(x)}${ikona(x.ikona)}<b>${suma(x)}</b>${k ? '' : fig(0)}${(s.pole + k) % N === s.kamos ? fig(1) : ''}</div>`; }).join('')}</div>
    <div class="otazka"><p><small>${DRUH[tu.t]}</small>${tu.nazov}</p><p class="stav">${ikona('🐷')}<b>${s.pras} €</b>${ikona('👛')}<b>${s.pen} €</b>${ikona(sen.ikona)}<b>${sen.cena} €</b></p></div>
    <div class="polky">${tlacidla()}</div></div>`;
}

// ---------- spoločný panel pre G, H, I ----------
const panel = () => `<ul class="mam"><li>${ikona('🐷')}<span>Prasiatko<b>${s.pras} €</b></span></li><li>${ikona('👛')}<span>Peňaženka<b>${s.pen} €</b></span></li><li>${ikona(sen.ikona)}<span>${sen.nazov}<b>${sen.cena} €</b></span></li></ul>${karta()}`;

// ---------- G, H · 3D ----------
let svet3d = null;
async function kresli3d() {
  if (svet3d?.navrh !== navrh) {
    const moj = svet3d = { navrh };
    $('javisko').innerHTML = `<div class="n-3d"><div class="platno" role="img" aria-label="Hracia doska so škrečkami a skleneným prasiatkom"></div><div class="hud"></div></div>`;
    const host = document.querySelector('.platno');
    try { const { scena } = await import('./navrhy3d.js'); const z = await scena(host, navrh, s, suma); if (svet3d === moj) moj.zmena = z.zmena; else z.zastav(); }
    catch (chyba) { console.warn(chyba); host.innerHTML = '<p class="bez3d">Tento prehliadač nevie ukázať 3D. Pozri si návrh I · Papierové divadlo.</p>'; }
  }
  document.querySelector('.hud').innerHTML = panel(); svet3d?.zmena?.();
}

// ---------- I · Papierové divadlo: vrstvy papiera s tieňmi, svetlo prichádza zozadu ----------
const hladka = P => `M${P[0]}` + P.map((b, i) => { const n = P.length, a = P[(i + n - 1) % n], c = P[(i + 1) % n], z = P[(i + 2) % n]; return `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (z[0] - b[0]) / 6} ${c[1] - (z[1] - b[1]) / 6} ${c}`; }).join('') + 'Z';
const vlna = (rx, ry, amp, n, f) => hladka(Array.from({ length: n * 4 }, (_, i) => { const a = i / (n * 4) * 2 * Math.PI, k = 1 + amp * Math.sin(n * a + f); return [800 + rx * Math.cos(a) * k, 390 + ry * Math.sin(a) * k]; }));
const papier = (d, c, x = '') => `<path d="${d}" fill="${c}" class="pap" ${x}/>`;
const ramik = (rx, ry, amp, n, f, c) => papier(`M-500-300H2100V1300H-500Z${vlna(rx, ry, amp, n, f)}`, c, 'fill-rule="evenodd"');
const listok = (c, v = 60) => `<path d="M0 0Q${v * .42}-${v * .45} 0-${v}Q-${v * .42}-${v * .45} 0 0Z" fill="${c}"/><path d="M0-4V-${v * .8}" stroke="#ffffff55" stroke-width="2"/>`;
const vetva = (x, y, r, k, c, c2) => `<g class="pap" transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="M0 0Q18-110-6-230" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5].flatMap(i => [-1, 1].map(z => `<g transform="translate(${6 - i} ${-30 - i * 36}) rotate(${z * (62 - i * 6)})">${listok(i % 2 ? c : c2, 74 - i * 5)}</g>`)).join('')}<g transform="translate(-6 -226)">${listok(c2, 60)}</g></g>`;
const kvietok = (x, y, k, c, c2 = '#ffd166') => `<g class="pap" transform="translate(${x} ${y}) scale(${k})">${[0, 1, 2, 3, 4, 5, 6].map(i => `<ellipse cx="0" cy="-25" rx="13" ry="25" fill="${c}" transform="rotate(${i * 51.4})"/>`).join('')}${[0, 1, 2, 3, 4, 5, 6].map(i => `<ellipse cx="0" cy="-15" rx="6" ry="14" fill="#ffffff55" transform="rotate(${i * 51.4 + 25})"/>`).join('')}<circle r="12" fill="${c2}"/></g>`;
const oblak = (x, y, k) => `<g class="pap visi" transform="translate(${x} ${y}) scale(${k})"><path d="M0-420V-34" stroke="#ffffffaa" stroke-width="2"/><path d="M-70 18q-34 0-34-28t36-28q6-34 44-34 32 0 42 28 40-8 46 26 4 36-34 36z" fill="#fffdf6"/></g>`;
const papPras = () => `<g transform="translate(628 268)"><g class="pap"><path d="M96 214v44h40v-30M222 228v30h40v-44" fill="#e8638f"/><path d="M42 128q-34-14-30 14t22-2" fill="none" stroke="#e8638f" stroke-width="9" stroke-linecap="round"/><path d="M212 40q14-44 62-38-2 44-30 62z" fill="#e8638f"/></g>
  <g class="pap"><ellipse cx="178" cy="138" rx="146" ry="108" fill="#ff9dbd"/></g><g class="pap"><rect x="296" y="104" width="50" height="66" rx="24" fill="#ffc0d5"/></g><circle cx="314" cy="128" r="5" fill="#a83c64"/><circle cx="314" cy="148" r="5" fill="#a83c64"/><circle cx="266" cy="104" r="8" fill="#3a1d33"/><circle cx="269" cy="101" r="2.6" fill="#fff"/>
  <clipPath id="okno"><ellipse cx="158" cy="146" rx="88" ry="72"/></clipPath><ellipse cx="158" cy="146" rx="88" ry="72" fill="#7d2b4d"/><g clip-path="url(#okno)">${Array.from({ length: 60 }, (_, i) => i).filter(i => Math.floor(i / 10) < pct() / 100 * 6.4).map(i => { const r = Math.floor(i / 10), x = 76 + (i % 10) * 18 + (r % 2) * 9, y = 208 - r * 22; return `<circle cx="${x}" cy="${y + 3}" r="15" fill="#7d2b4d" opacity=".45"/><circle cx="${x}" cy="${y}" r="15" fill="#ffc53d"/><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#e08e1b" stroke-width="2.5"/>`; }).join('')}</g>
  <path fill-rule="evenodd" class="pap" d="M58 146a100 84 0 10200 0 100 84 0 10-200 0zM70 146a88 72 0 11176 0 88 72 0 11-176 0z" fill="#ffc0d5"/><path d="M146 38h64" stroke="#a83c64" stroke-width="11" stroke-linecap="round"/></g>`;
function i() {
  const B = Array.from({ length: 16 }, (_, k) => { const a = k / 16 * 2 * Math.PI - 2.3, v = 1 + .05 * Math.sin(4 * a); return [800 + 615 * Math.cos(a) * v, 398 + 274 * Math.sin(a) * v]; });
  mer.setAttribute('d', hladka(B)); const K = DOSKA.map((_, k) => mer.getPointAtLength(mer.getTotalLength() * k / N));
  const FARBY = { P: '#a9dd9f', E: '#ff9f8c', D: '#ffcb69', S: '#cdb7f4', R: '#ffb3cc', T: '#9ed8ee', O: '#dcd9d2', V: '#ffe27a' }, vloz = (h, x, y, v) => h.replace('<svg', `<svg x="${x}" y="${y}" width="${v}" height="${v}"`);
  return `<div class="n-i"><svg class="divadlo" viewBox="${innerWidth <= 620 ? `${Math.min(1100, Math.max(0, K[s.pole].x - 250))} ${K[s.pole].y - 260} 500 760` : '0 0 1600 800'}" preserveAspectRatio="xMidYMid ${innerWidth <= 620 ? 'slice' : 'meet'}" role="img" aria-label="Papierová hracia doska s ${N} políčkami">
    <defs><radialGradient id="ziar" cx=".5" cy=".46" r=".52"><stop offset="0" stop-color="#fffbe6"/><stop offset=".5" stop-color="#ffe9ae"/><stop offset="1" stop-color="#ffc27a"/></radialGradient></defs>
    <rect x="-500" y="-300" width="2600" height="1600" fill="url(#ziar)"/><g class="luce">${Array.from({ length: 18 }, (_, k) => `<path d="M800 400L${800 + 1500 * Math.cos(k * .349)} ${400 + 1500 * Math.sin(k * .349)}L${800 + 1500 * Math.cos(k * .349 + .15)} ${400 + 1500 * Math.sin(k * .349 + .15)}Z" fill="#fff" opacity=".28"/>`).join('')}</g>
    ${papier('M-600 600L250 560Q420 330 640 450T1050 390t330 150L2200 640V1300H-600z', '#ffb48a')}${papier('M-600 640L230 600Q500 440 760 520t360-30 280 100L2200 660V1300H-600z', '#f98b7f')}${papier('M-600 680L230 640Q480 520 800 585t600 20L2200 680V1300H-600z', '#5fb9a4')}
    ${kvietok(470, 585, .8, '#fff2d2')}${kvietok(1125, 590, .9, '#ffb3cc')}${kvietok(560, 625, .55, '#ffd166', '#ff7a59')}${kvietok(1040, 630, .6, '#fff2d2')}${vetva(425, 640, -8, .75, '#2f8f86', '#7fcfb6')}${vetva(1185, 640, 10, .85, '#2f8f86', '#7fcfb6')}${papPras()}
    <g transform="translate(1048 330) scale(1.35)"><g class="pap"><circle cx="32" cy="32" r="52" fill="#fffdf6"/><circle cx="32" cy="32" r="45" fill="none" stroke="#ffd166" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/></g>${vloz(ikona(sen.ikona), -2, -4, 68)}</g>
    ${ramik(790, 450, .05, 5, .4, '#8fd3bd')}${ramik(850, 490, .06, 6, 2, '#3fa596')}
    ${vetva(120, 420, 40, 1.1, '#2b8a80', '#9adfc6')}${vetva(1490, 430, -38, 1.15, '#2b8a80', '#9adfc6')}${ramik(915, 530, .06, 7, 1, '#1d7a78')}${ramik(985, 575, .055, 6, 3, '#0e5560')}
    ${oblak(330, 118, .8)}${oblak(1290, 104, .95)}${oblak(560, 62, .55)}${vetva(30, 830, 22, 1.3, '#17767a', '#4fb9a5')}${vetva(150, 850, 4, 1, '#ff7a59', '#ffb18f')}${vetva(1570, 830, -22, 1.35, '#17767a', '#4fb9a5')}${vetva(1450, 850, -5, 1, '#ff7a59', '#ffb18f')}${kvietok(70, 90, 1.5, '#ff7a59')}${kvietok(150, 40, .95, '#ffd9a0')}${kvietok(1530, 95, 1.5, '#ff9dbd')}${kvietok(1450, 45, .9, '#fff2d2')}${kvietok(60, 740, 1.1, '#ffd166', '#ff7a59')}${kvietok(1545, 735, 1.1, '#ff7a59')}
    ${papier(`${hladka(B.map(([x, y]) => [800 + (x - 800) * 1.115, 392 + (y - 392) * 1.21]))}${hladka(B.map(([x, y]) => [800 + (x - 800) * .885, 392 + (y - 392) * .79]))}`, '#fff6e0', 'fill-rule="evenodd"')}
    ${DOSKA.map((f, k) => { const { x, y } = K[k]; return `<g class="disk${k === s.pole ? ' tu' : ''}"><title>${f.nazov}</title><g class="pap"><circle cx="${x}" cy="${y}" r="45" fill="#fffdf6"/></g><circle cx="${x}" cy="${y}" r="39" fill="${FARBY[f.t]}"/>${vloz(ikona(f.ikona), x - 23, y - 33, 46)}<text x="${x}" y="${y + 30}">${suma(f)}</text></g>`; }).join('')}
    ${[[s.kamos, 1], [s.pole, 0]].map(([k, z]) => { const { x, y } = K[k], r = Math.hypot(x - 800, y - 392); return `<g class="pap">${vloz(z ? skrecok('#1c7ed6', true) : skrecok('#e03131', false), x - 42 + 64 * (x - 800) / r, y - 48 + 50 * (y - 392) / r, 84)}</g>`; }).join('')}</svg><div class="hud">${panel()}</div></div>`;
}

const kresli = () => {
  if ('gh'.includes(navrh)) kresli3d(); else { svet3d = null; $('javisko').innerHTML = { d, e, f, i }[navrh](); }
  document.body.dataset.navrh = navrh;
  document.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === navrh));
};
document.addEventListener('click', async ev => {
  const n = ev.target.closest('[data-n]'), v = ev.target.closest('[data-v]');
  if (n) { navrh = n.dataset.n; history.replaceState(null, '', '#' + navrh); return kresli(); }
  if (v) { volby(DOSKA[s.pole])[+v.dataset.v][2](); s.vybrane = true; kresli(); return $('hod').focus(); }
  if (ev.target.closest('#hod') && !s.bezi) {
    s.hod = 1 + Math.floor(Math.random() * 6); s.bezi = true;
    for (let k = 0; k < s.hod; k++) { s.pole = (s.pole + 1) % N; kresli(); await new Promise(r => setTimeout(r, 260)); }
    s.bezi = false; s.vybrane = false; kresli(); document.querySelector('[data-v]').focus();
  }
});
kresli();
