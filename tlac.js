// Škrečkov sen na tlač: doska, karty, hracie peniaze, hráčske dosky, úsmevy, figúrky, zápisníček a pravidlá.
// Všetky sumy a texty berie z data.js, takže tlačená verzia sedí s online hrou.
import { DOSKA, KARTY, SNY, START_PENIAZE, VRECKOVE, ODMENA, BANKOVKY } from './data.js';
import { skrecok, FARBY_OBLECENIA } from './js/skrecok.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const neutral = t => t.replace(/\{([^|}]*)\|([^}]*)\}/g, '$1/$2'); // „{Pomohol|Pomohla}“ → „Pomohol/Pomohla“
const strana = (obsah, trieda = '') => `<section class="strana ${trieda}">${obsah}</section>`;
const hlavicka = (nadpis, pod = '', mini = false) => `<header class="hl${mini ? ' mini' : ''}"><span class="logo"></span><div><h1>${nadpis}</h1>${pod ? `<p>${pod}</p>` : ''}</div></header>`;
const N = DOSKA.length;

// ---------- doska (rovnaká geometria ako online hra, len so slovným popisom políčka) ----------
const R_VON = 495, R_DNU = 335, S = 500;
const bod = (r, u) => [S + r * Math.cos(u * Math.PI / 180), S + r * Math.sin(u * Math.PI / 180)];
const NAPIS = { V: f => `+${f.suma} €`, P: f => `+${f.suma} €`, E: f => `−${f.suma} €`, D: f => `${f.suma} €?`, S: () => '?', R: () => 'šetri', T: f => `${f.suma} € ❤`, O: () => 'stoj' };
function riadky(text, max = 11) {
  const r = [];
  for (const s of text.split(' ')) (r.length && (r.at(-1) + ' ' + s).length <= max) ? r[r.length - 1] += ' ' + s : r.push(s);
  return r.slice(0, 3);
}
function doska() {
  const krok = 360 / N;
  const polia = DOSKA.map((f, i) => {
    const a0 = -90 + i * krok, a1 = a0 + krok, am = a0 + krok / 2;
    const [x0, y0] = bod(R_VON, a0), [x1, y1] = bod(R_VON, a1), [x2, y2] = bod(R_DNU, a1), [x3, y3] = bod(R_DNU, a0);
    // text každého políčka sa číta zvonka dosky (spodok písmen k okraju), ako pri stolovej hre, kde deti sedia dookola
    const [cx, cy] = bod(415, am), rot = am - 90;
    const meno = f.t === 'V' ? ['ŠTART', 'vreckové'] : riadky(f.nazov, 13);
    return `<g class="seg" data-t="${f.t}">
      <path d="M${x0} ${y0}A${R_VON} ${R_VON} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${R_DNU} ${R_DNU} 0 0 0 ${x3} ${y3}Z"/>
      <g transform="translate(${cx} ${cy}) rotate(${rot})"><text class="ik" y="50">${f.ikona}</text><text class="su" y="12">${NAPIS[f.t](f)}</text>
      ${meno.map((r, k) => `<text class="me" y="${-30 + (k - (meno.length - 1) / 2) * 12}">${esc(r)}</text>`).join('')}</g></g>`;
  }).join('');
  // šípka smeru pohybu za Štartom
  const [ax, ay] = bod(300, -90 + 1.6 * krok);
  return `<svg viewBox="0 0 1000 1000" class="doska-svg">
    <circle cx="500" cy="500" r="499" fill="#fff3dc"/>${polia}
    <circle cx="500" cy="500" r="${R_DNU - 4}" fill="#fffaf0" stroke="#e9b86a" stroke-width="6"/>
    <text x="${ax}" y="${ay}" class="sipka" transform="rotate(${-90 + 1.6 * krok + 90} ${ax} ${ay})">➜ smer hry</text>
    <g transform="translate(455 175) scale(.9)">${skrecok('#e03131', false).replace('<svg', '<svg width="100" height="106"')}</g>
    <text x="500" y="300" class="ti">ŠKREČKOV SEN</text>
    <rect x="390" y="345" width="220" height="300" rx="18" fill="none" stroke="#7048e8" stroke-width="5" stroke-dasharray="16 10"/>
    <text x="500" y="480" class="kar">❓</text><text x="500" y="540" class="kar2">Tajomné</text><text x="500" y="572" class="kar2">karty</text>
    <text x="500" y="700" class="po">Prechodom cez Štart: vreckové ${VRECKOVE} €</text>
    <text x="500" y="735" class="po">a prasiatko pridá ${ODMENA[1]} € za každých ${ODMENA[0]} €.</text></svg>`;
}
const polovica = (strana2) => strana(`<div class="pol ${strana2 ? 'prava' : 'lava'}">${doska()}</div>
  <p class="navod">${strana2 ? 'Pravá' : 'Ľavá'} polovica dosky. Odstrihni ${strana2 ? 'ľavý' : 'pravý'} biely okraj po čiarku a obe polovice zlep zozadu páskou.</p>`, 'doska');

// ---------- karty ----------
const AKCIA = {
  prijem: c => `Banka ti dá ${c.suma} €. Ty rozhodneš: do prasiatka, do peňaženky, alebo polovicu do každého?`,
  platba: c => `Toto potrebuješ. Zaplať ${c.suma} € z peňaženky. Ak tam nemáš dosť, zvyšok zober z prasiatka.`,
  lakadlo: c => `Chceš? Zaplať ${c.suma} € z peňaženky a vezmi si úsmev. Alebo odolaj a šetri.`,
  usmev: () => 'Vezmi si 1 úsmev.',
  strata: () => 'Vráť do banky polovicu peniažkov z peňaženky. Prasiatko je doma v bezpečí.',
  zlava: c => `Tvoj sen je lacnejší o ${c.suma} €. Zapíš si novú cenu do zápisníčka.`,
  drahsie: c => `Tvoj sen je drahší o ${c.suma} €. Zapíš si novú cenu do zápisníčka.`,
  najdena: c => `Vrátiš ju? Áno: banka ti dá 5 € odmenu a vezmeš si úsmev. Nie: vezmi si ${c.suma} €.`,
  podvod: c => `Dáš mu ${c.suma} €? Áno: zaplať ich banke, pán sa už neukáže. Nie: výborne, nič neplatíš!`,
  odmena: () => `Banka ti hneď dá ${ODMENA[1]} € za každých ${ODMENA[0]} € v prasiatku.`,
};
const POCTY = [[40, 15], [55, 20], [30, 5], [65, 25]]; // pevné príklady pre papierové počtárske karty
let pocty = 0;
function karta(c) {
  let text = neutral(c.text), akcia, odpoved = '';
  if (c.druh === 'pocty') {
    const [a, b] = POCTY[pocty++ % POCTY.length];
    text = `Máš ${a} € a kúpiš si knižku za ${b} €. Koľko ti zostane?`;
    akcia = 'Správne? Banka ti dá 5 €.'; odpoved = `<small class="odp">Odpoveď: ${a - b} €</small>`;
  } else akcia = AKCIA[c.druh](c);
  return `<div class="karta tajomna"><div class="ik">${c.ikona}</div><h3>${esc(c.nazov)}</h3><p>${esc(text)}</p>
    <p class="akcia">${esc(akcia)}</p>${c.poucenie ? `<p class="pouc">💡 ${esc(neutral(c.poucenie))}</p>` : ''}${odpoved}</div>`;
}
const snova = s => `<div class="karta sen"><small>Môj sen</small><div class="ik">${s.ikona}</div><h3>${esc(s.nazov)}</h3><div class="cena">${s.cena} €</div>
  <p>Kúpiš si ho, keď budeš mať v prasiatku a peňaženke spolu aspoň ${s.cena} €.</p></div>`;
const rub = (text, trieda) => `<div class="karta rub ${trieda}"><span class="logo"></span><b>${text}</b></div>`;
const stranyKariet = (karty, nadpis, pod) => {
  const out = [];
  for (let i = 0; i < karty.length; i += 9) out.push(strana(hlavicka(nadpis, pod, true) + `<div class="mriezka-k">${karty.slice(i, i + 9).join('')}</div>`));
  return out.join('');
};

// ---------- hracie peniaze (zámerne iná veľkosť a vzhľad ako skutočné eurá) ----------
const FARBA_BK = { 5: '#868e96', 10: '#e03131', 20: '#1c7ed6', 50: '#f08c00', 100: '#2f9e44' };
const KUSOV = { 5: 3, 10: 3, 20: 2, 50: 1, 100: 1 }; // koľkokrát vytlačiť stranu pre 4 hráčov
const bankovka = h => `<div class="bk" style="--c:${FARBA_BK[h]}"><b class="h1">${h}</b><div class="mid">${skrecok('#fff3dc', h % 20 === 10)}<span>ŠKREČIE EURÁ<br><small>hracie peniaze</small></span></div><b class="h2">${h}</b></div>`;
const peniaze = BANKOVKY.slice().reverse().map(h => strana(hlavicka(`Hracie peniaze · ${h} €`, `Vytlač ${KUSOV[h]}× (pre 4 hráčov). 12 bankoviek na strane, strihaj po čiarach.`)
  + `<div class="mriezka-bk">${bankovka(h).repeat(12)}</div>`)).join('');

// ---------- hráčska doska ----------
const hracska = strana(`${hlavicka('Moja hráčska doska', 'Vytlač pre každého hráča jednu.')}
  <div class="meno">Meno: <span></span></div>
  <div class="hrac">
    <div class="miesto sen-m"><small>Sem polož kartu svojho sna</small><span>⭐</span></div>
    <div class="miesto pras"><h2>🐷 Prasiatko</h2><p>Tu šetríš na sen. Pri Štarte ti prasiatko pridá ${ODMENA[1]} € za každých ${ODMENA[0]} €.</p></div>
    <div class="miesto pen"><h2>👛 Peňaženka</h2><p>Z peňaženky platíš to, čo chceš aj čo potrebuješ.</p></div>
    <div class="miesto usm"><h2>😊 Úsmevy</h2><p>Za radosť a za pomoc druhým.</p></div>
  </div>
  <p class="navod">Na začiatku hry máš v peňaženke ${START_PENIAZE} € a prasiatko je prázdne.</p>`);

// ---------- úsmevy, kocka, figúrky ----------
const usmevy = strana(`${hlavicka('Úsmevy a kocka', 'Úsmevy vystrihni (stačí 1 strana). Kocku vystrihni, prelož a zlep, alebo použi obyčajnú.')}
  <div class="usmevy">${'<span>😊</span>'.repeat(35)}</div>
  <svg class="kocka-siet" viewBox="0 0 400 300">${[[100, 0, 1], [0, 100, 2], [100, 100, 3], [200, 100, 4], [300, 100, 5], [100, 200, 6]].map(([x, y, n]) => {
    const b = { 1: [[50, 50]], 2: [[25, 25], [75, 75]], 3: [[25, 25], [50, 50], [75, 75]], 4: [[25, 25], [75, 25], [25, 75], [75, 75]], 5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]], 6: [[25, 25], [75, 25], [25, 50], [75, 50], [25, 75], [75, 75]] }[n];
    return `<rect x="${x}" y="${y}" width="100" height="100" fill="#fff" stroke="#3b2412" stroke-width="2"/>${b.map(([a, c]) => `<circle cx="${x + a}" cy="${y + c}" r="9" fill="#3b2412"/>`).join('')}`;
  }).join('')}<g fill="none" stroke="#999" stroke-dasharray="4 4"><path d="M100 0l-18 14v72l18 14M200 0l18 14v72l-18 14M0 100l14-18h72M300 100l14-18h72l14 18M100 300l-18-14v-72M200 300l18-14v-72"/></g></svg>`);
// hlavy sa stretnú na prehybe v strede, chlopne dole sa zlepia k sebe a figúrka stojí
const figurka = (f, z) => `<div class="fig"><div class="podst"></div><div class="zad">${skrecok(f, z)}</div><div class="pred">${skrecok(f, z)}</div><div class="podst"></div></div>`;
const figurky = strana(`${hlavicka('Figúrky škrečkov', 'Vystrihni po plnej čiare, prelož po prerušovaných a spodné časti zlep k sebe – figúrka bude stáť.')}
  <div class="figurky">${FARBY_OBLECENIA.slice(0, 8).map((f, i) => figurka(f, i % 2 === 1)).join('')}</div>`);

// ---------- zápisníček ----------
const zapisnicek = strana(`${hlavicka('Môj zápisníček', 'Po každom ťahu zapíš, kam išli peniažky. Vytlač pre každého hráča.')}
  <div class="meno">Meno: <span></span> &nbsp; Môj sen: <span></span> &nbsp; Cena: <span class="kr"></span> €</div>
  <table class="zap"><thead><tr><th>Ťah</th><th>Čo sa stalo</th><th>Príjem</th><th>Výdavok</th><th>Do prasiatka</th><th>👛 mám</th><th>🐷 mám</th></tr></thead>
  <tbody><tr><td>0</td><td>Začíname!</td><td>${START_PENIAZE}</td><td></td><td></td><td>${START_PENIAZE}</td><td>0</td></tr>${'<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>'.repeat(24)}</tbody></table>`);

// ---------- pravidlá ----------
const TYPY = [
  ['V', '🏁', 'Štart', `Keď ním prejdeš alebo na ňom zastaneš: najprv ti prasiatko pridá ${ODMENA[1]} € za každých ${ODMENA[0]} €, ktoré v ňom máš. Potom dostaneš vreckové ${VRECKOVE} € a rozhodneš, kam ho dáš.`],
  ['P', '🐕', 'Zarobíš (zelené)', 'Banka ti dá sumu z políčka. Ty rozhodneš: do prasiatka, do peňaženky, alebo polovicu do každého.'],
  ['E', '✏️', 'Potrebujem (červené)', 'Zaplať z peňaženky. Ak nestačí, zvyšok zober z prasiatka. Do mínusu sa nejde.'],
  ['D', '🍭', 'Chcem (oranžové)', 'Kúpiš si to z peňaženky a vezmeš si úsmev, alebo odoláš. Z prasiatka sa na to neberie.'],
  ['S', '❓', 'Tajomná karta', 'Potiahni kartu zo stredu, prečítajte ju nahlas a urob, čo píše. Kartu vráť pod balíček.'],
  ['R', '🐷', 'Prasiatko', 'Prelož z peňaženky do prasiatka, koľko chceš.'],
  ['T', '❤️', 'Darček', 'Môžeš darovať 5 € z peňaženky a vezmeš si úsmev. Na 🤝 Pomôž kamarátovi dostane 5 € škrečko, ktorý má zatiaľ najmenej peniažkov.'],
  ['O', '🤒', 'Nádcha', 'Ďalšie kolo vynecháš.'],
];
const pravidla = strana(`${hlavicka('Ako sa hrá Škrečkov sen', `Pre 1 – 4 škrečkov od 6 rokov a jedného bankára (rodič alebo pani učiteľka). Asi 30 minút.`)}
  <div class="dva">
    <div><h2>Príprava</h2><ol>
      <li>Zlep dosku a polož ju do stredu. Tajomné karty zamiešaj a polož do stredu lícom dolu.</li>
      <li>Každý si vyberie figúrku, hráčsku dosku a zápisníček. Figúrky postavte na Štart.</li>
      <li>Karty snov zamiešaj. Každý si jednu vytiahne a položí na hráčsku dosku.</li>
      <li>Bankár dá každému ${START_PENIAZE} € do peňaženky. Ostatné peniaze a úsmevy má banka.</li></ol>
    <h2>Ťah</h2><ol>
      <li>Hoď kocôčkou a posuň figúrku v smere šípky.</li>
      <li>Urob, čo hovorí políčko (tabuľka vpravo).</li>
      <li>Zapíš pohyb peňazí do zápisníčka.</li>
      <li>Ak máš v prasiatku a peňaženke <b>spolu aspoň cenu sna</b>, kúp si ho: zaplať banke, najprv z prasiatka. Tvoj sen je splnený a ďalej už nehráš – môžeš pomáhať bankárovi.</li></ol>
    <h2>Koniec a víťazi</h2>
    <p>Hra končí, keď si všetci splnia sen, alebo po 15 kolách (bankár si ich odškrtáva: ${'☐'.repeat(15)}).</p>
    <p>🏆 <b>Sporivý škrečko / Sporivá škrečka</b> – kto si sen splní prvý (ak nikto, kto má najväčšiu časť ceny).<br>😊 <b>Najveselšie srdiečko</b> – kto má najviac úsmevov.</p>
    <p class="tip">Tip pre najmenších: hrajte len s bankovkami 5 a 10 € – deti si precvičia sčítanie.</p></div>
    <div><h2>Políčka</h2><table class="typy">${TYPY.map(([t, i, n, x]) => `<tr><td><span class="chip" data-t="${t}">${i}</span></td><td><b>${n}</b><br>${x}</td></tr>`).join('')}</table>
    <h2>Porozprávajme sa po hre</h2><ul>
      <li>Čo si si kúpil(a) hneď? Urobil(a) by si to aj nabudúce?</li>
      <li>Ktoré veci sme potrebovali a ktoré sme len chceli?</li>
      <li>Prečo je lepšie mať úspory v prasiatku ako vo vrecku s dierkou?</li>
      <li>Čo sľuboval neznámy pán? Ako spoznáme, že niekto chce oklamať?</li></ul></div></div>`);

const obsah = strana(`${hlavicka('Škrečkov sen na vytlačenie', 'Hravé šetrenie pre detičky z 1. stupňa. Všetko vytlač na A4 – najlepšie na hrubší papier.')}
  <table class="obsah-t"><thead><tr><th>Čo</th><th>Strán</th><th>Koľkokrát vytlačiť</th></tr></thead><tbody>
    <tr><td>Pravidlá</td><td>1</td><td>1×</td></tr>
    <tr><td>Hracia doska (2 polovice, zlepiť)</td><td>2</td><td>1×</td></tr>
    <tr><td>Karty snov (${SNY.length}) a tajomné karty (${KARTY.length})</td><td>${1 + Math.ceil(KARTY.length / 9)}</td><td>1×</td></tr>
    <tr><td>Ruby kariet (nepovinné, obojstranná tlač)</td><td>1</td><td>${1 + Math.ceil(KARTY.length / 9)}×</td></tr>
    <tr><td>Hráčska doska</td><td>1</td><td>1× pre každého hráča</td></tr>
    <tr><td>Hracie peniaze ${BANKOVKY.slice().reverse().join(', ')} €</td><td>${BANKOVKY.length}</td><td>${BANKOVKY.slice().reverse().map(h => `${h} € ${KUSOV[h]}×`).join(', ')}</td></tr>
    <tr><td>Úsmevy a kocka</td><td>1</td><td>1×</td></tr>
    <tr><td>Figúrky</td><td>1</td><td>1×</td></tr>
    <tr><td>Zápisníček</td><td>1</td><td>1× pre každého hráča</td></tr></tbody></table>
  <h2>Budeš potrebovať</h2><p>Nožnice, lepidlo alebo lepiacu pásku a obyčajnú kocku (ak nechceš lepiť papierovú). Na karty a peniaze sa hodí papier 160 – 200 g/m².</p>
  <p class="navod">Hracie peniaze sú „škrečie eurá“ – zámerne nevyzerajú ako skutočné bankovky.</p>
  <div class="obal">${[0, 1, 2, 3].map(i => skrecok(FARBY_OBLECENIA[i], i % 2 === 1)).join('')}</div>
  <p class="autor">Autor: Ing. Vratislav Režo, PhD. · online verzia hry: vratislavr.github.io/skreci-sen</p>`);

document.getElementById('strany').innerHTML = [
  obsah, pravidla, polovica(false), polovica(true),
  strana(hlavicka('Karty snov', 'Vystrihni. Každý hráč si na začiatku jednu vytiahne.', true) + `<div class="mriezka-k">${SNY.map(snova).join('')}${rub('Škrečkov sen', 'sen-rub')}</div>`),
  stranyKariet(KARTY.map(karta), 'Tajomné karty', 'Vystrihni a zamiešaj. Počtárske karty majú odpoveď dolu – číta ju bankár.'),
  strana(hlavicka('Ruby kariet', 'Nepovinné: vytlač na zadnú stranu kariet.', true) + `<div class="mriezka-k">${rub('?', '').repeat(9)}</div>`),
  hracska, peniaze, usmevy, figurky, zapisnicek,
].join('');
