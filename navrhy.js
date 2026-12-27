// Klikateľné návrhy vzhľadu D, E, F. Políčka berie z data.js; pravidlá sú len naznačené (plná hra je v ui.js + engine.js).
import { DOSKA, SNY, VRECKOVE } from './data.js';
import { ikona } from './js/ikony.js';
import { skrecok } from './js/skrecok.js';

const $ = id => document.getElementById(id), N = DOSKA.length, sen = SNY[0];
const s = { pole: 0, kamos: 4, pras: 45, pen: 25, usm: 2, hod: 0, bezi: false, vybrane: true };
let navrh = ['d', 'e', 'f'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'd';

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

const kresli = () => {
  $('javisko').innerHTML = { d, e, f }[navrh]();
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
