// Pravidlá hry Škrečkov sen – bez DOM, aby sa dali testovať a simulovať.
// io (rozhranie) dodá ui.js alebo test: kocka(p, n), krok(p, zostava), karta(p, karta, moznosti, aiVolba) -> index voľby.
import { DOSKA, KARTY, SNY, START_PENIAZE, VRECKOVE, ODMENA } from './data.js';

export const N = DOSKA.length;
export const rod = (p, t) => t.replaceAll('(a)', p.zena ? 'a' : '').replace(/\{([^|}]*)\|([^}]*)\}/g, (_, m, z) => (p.zena ? z : m));
export const eur = n => `${n} €`;
export const naTahu = g => g.hraci[g.na];
export const pod5 = n => Math.floor(n / 5) * 5;
export const odmena = p => Math.floor(p.prasiatko / ODMENA[0]) * ODMENA[1];
export const spolu = p => p.penazenka + p.prasiatko;

// mulberry32: rovnaký seed = rovnaká hra (testy)
function rnd(g) {
  let t = (g.seed = (g.seed + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const nahoda = (g, n) => Math.floor(rnd(g) * n);
function zamiesaj(g, arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = nahoda(g, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export function novaHra({ hraci, kola = 15, seed = Date.now() }) {
  const g = { seed: seed >>> 0, na: 0, kolo: 0, maxKol: kola, koniec: false, posledneKolo: null, log: [], balik: [] };
  const sny = zamiesaj(g, SNY);
  g.hraci = hraci.map((h, i) => ({
    meno: h.meno, zena: !!h.zena, farba: h.farba, ai: !!h.ai, sen: { ...sny[i % sny.length] },
    penazenka: START_PENIAZE, prasiatko: 0, usmevy: 0, pole: 0, vynechaj: false, splnene: null, tahov: 0,
    zaznam: [{ tah: 0, co: 'Začíname!', prijem: START_PENIAZE, vydavok: 0, doPras: 0, pen: START_PENIAZE, pras: 0 }],
  }));
  g.log.push('Ideme na to! Každý škrečko šetrí na svoj sen.');
  return g;
}

// záznamový list: jeden riadok = jeden pohyb peňazí
function zapis(p, co, { prijem = 0, vydavok = 0, doPras = 0 } = {}) {
  p.zaznam.push({ tah: p.tahov, co, prijem, vydavok, doPras, pen: p.penazenka, pras: p.prasiatko });
}
const log = (g, p, text) => { g.log.push(rod(p, `${p.meno}: ${text}`)); if (g.log.length > 40) g.log.shift(); };
const ukaz = (io, p, karta) => io.karta(p, karta, ['OK'], 0);

// --- peniaze ---
async function prijem(g, io, p, suma, karta) {
  const pol = pod5(suma / 2);
  const moz = ['Do prasiatka 🐷', 'Do peňaženky 👛'];
  if (pol >= 5) moz.splice(1, 0, `Polovicu: ${pol} € do prasiatka`);
  // počítač: väčšinou šetrí, občas si nechá na míňanie
  const r = rnd(g), ai = r < 0.55 ? 0 : r < 0.85 && moz.length === 3 ? 1 : moz.length - 1;
  const v = await io.karta(p, { ...karta, suma: `+${suma} €`, fx: 'mince', otazka: 'Kam ich uložíš?' }, moz, ai);
  const doPras = v === 0 ? suma : moz.length === 3 && v === 1 ? pol : 0;
  p.prasiatko += doPras; p.penazenka += suma - doPras;
  zapis(p, karta.nazov, { prijem: suma, doPras });
  log(g, p, `+${suma} €${doPras ? `, z toho ${doPras} € do prasiatka` : ' do peňaženky'}.`);
}

// povinná platba: najprv z peňaženky, čo chýba, ide z prasiatka (do mínusu sa nejde)
export function zaplat(p, suma, co) {
  const zPen = Math.min(p.penazenka, suma), zPras = Math.min(p.prasiatko, suma - zPen);
  p.penazenka -= zPen; p.prasiatko -= zPras;
  zapis(p, co, { vydavok: zPen + zPras, doPras: -zPras });
  return { zPras, chyba: suma - zPen - zPras };
}
async function povinne(g, io, p, suma, karta) {
  await io.karta(p, { ...karta, suma: `−${suma} €`, fx: 'tras', otazka: 'Toto naozaj potrebuješ, tak to zaplatíme.' }, ['Zaplatím'], 0);
  const { zPras, chyba } = zaplat(p, suma, karta.nazov);
  log(g, p, `zaplatil(a) ${suma - chyba} € za: ${karta.nazov}.`);
  if (zPras) await ukaz(io, p, { t: 'R', ikona: '🐷', nazov: 'Prasiatko pomohlo', fx: 'dazd',
    text: `V peňaženke nebolo dosť, tak ${zPras} € požičalo prasiatko.`, poucenie: 'Keď si v peňaženke necháš trošku peniažkov na nečakané veci, tvoj sen nemusí čakať.' });
}
async function lakadlo(g, io, p, suma, karta) {
  const k = { ...karta, suma: `−${suma} €`, otazka: 'Chcem to, alebo to potrebujem?' };
  if (p.penazenka < suma) {
    await ukaz(io, p, { ...k, otazka: '', poucenie: `V peňaženke máš len ${p.penazenka} €. Prasiatko si stráži tvoj sen, tak to necháme na inokedy.` });
    return;
  }
  const v = await io.karta(p, k, ['Kúpim si to 😊', 'Odolám a šetrím na sen 💪'], rnd(g) < (karta.usmev ? 0.6 : 0.35) ? 0 : 1);
  if (v === 0) {
    p.penazenka -= suma; p.usmevy++;
    zapis(p, karta.nazov, { vydavok: suma });
    log(g, p, `si {doprial|dopriala}: ${karta.nazov.toLowerCase()} za ${suma} €. Úsmev navyše!`);
  } else log(g, p, `odolal(a): ${karta.nazov}. Šikovne, peniažky ostali.`);
}
async function odmenaPrasiatka(g, io, p) {
  const b = odmena(p);
  if (!b) return;
  p.prasiatko += b;
  zapis(p, 'Odmena za sporenie', { prijem: b, doPras: b });
  log(g, p, `prasiatko pridalo odmenu ${b} €.`);
  await ukaz(io, p, { t: 'R', ikona: '🐷', nazov: 'Odmena za sporenie', suma: `+${b} €`, fx: 'mince',
    text: `Prasiatko je spokojné a pridalo ti ${b} €: ${ODMENA[1]} € za každých ${ODMENA[0]} €, ktoré v ňom máš.`, poucenie: 'Kto šetrí, tomu peniažky pribúdajú aj samé. V banke sa tomu hovorí úrok.' });
}

// --- políčka ---
async function akcia(g, io, p) {
  const f = DOSKA[p.pole], k = { t: f.t, ikona: f.ikona, nazov: f.nazov, text: '' };
  if (f.t === 'P') return prijem(g, io, p, f.suma, { ...k, text: rod(p, `Zarobil(a) si ${f.suma} €. Šikovne!`) });
  if (f.t === 'E') return povinne(g, io, p, f.suma, { ...k, text: `Toto stojí ${f.suma} €.` });
  if (f.t === 'D') return lakadlo(g, io, p, f.suma, { ...k, text: `Mňam, to by sa ti páčilo! Stojí ${f.suma} €.` });
  if (f.t === 'S') return tajomna(g, io, p);
  if (f.t === 'O') {
    p.vynechaj = true; log(g, p, 'má nádchu a jedno kolo si oddýchne.');
    return ukaz(io, p, { ...k, fx: 'dazd', text: rod(p, 'Hapčí! Chytila ťa nádcha. Zababuš sa do perinky a jedno kolo si oddýchni.') });
  }
  if (f.t === 'T') {
    // kamarát = ten, kto ešte šetrí a má najmenej peniažkov; bez neho sa darček dáva do zbierky
    const kam = f.kamarat ? g.hraci.filter(x => x !== p && x.splnene === null).sort((a, b) => spolu(a) - spolu(b))[0] : null;
    if (f.kamarat && !kam) k.nazov = 'Zbierka v škole';
    const komu = kam ? `${kam.meno} má zatiaľ najmenej peniažkov. Daruješ ${kam.zena ? 'jej' : 'mu'} ${f.suma} € z peňaženky?` : `Daruješ ${f.suma} € z peňaženky?`;
    if (p.penazenka < f.suma) return ukaz(io, p, { ...k, text: `Darovať sa dá ${f.suma} €, ale v peňaženke máš len ${p.penazenka} €. Nevadí, pomôcť sa dá aj milým slovom.` });
    const v = await io.karta(p, { ...k, text: komu, poucenie: kam ? 'Kamaráti si pomáhajú. Za dar dostaneš úsmev.' : 'Pomáhať druhým hreje pri srdiečku. Za dar dostaneš úsmev.' },
      [`Darujem ${f.suma} € ❤️`, 'Tentoraz nie'], rnd(g) < 0.6 ? 0 : 1);
    if (v === 0) {
      p.penazenka -= f.suma; p.usmevy++; zapis(p, kam ? `Darček pre: ${kam.meno}` : k.nazov, { vydavok: f.suma }); log(g, p, `daroval(a) ${f.suma} €${kam ? ` pre: ${kam.meno}` : ''}.`);
      if (kam) { kam.penazenka += f.suma; zapis(kam, `Darček od: ${p.meno}`, { prijem: f.suma }); }
      await ukaz(io, p, { ...k, ikona: '❤️', nazov: 'Ďakujeme!', fx: 'srdce', text: kam ? `${kam.meno} sa veľmi teší. Za dar dostávaš úsmev.` : 'Si zlatíčko. Za dar dostávaš úsmev.' });
    }
    return;
  }
  if (f.t === 'R') {
    const w = p.penazenka, pol = pod5(w / 2);
    if (!w) return ukaz(io, p, { ...k, text: 'Peňaženka je zatiaľ prázdna. Nabudúce!' });
    const moz = [`Všetko: ${w} €`, ...(pol >= 5 && pol < w ? [`Polovicu: ${pol} €`] : []), 'Nechám v peňaženke'];
    const v = await io.karta(p, { ...k, text: `Prasiatko by rado papalo. V peňaženke máš ${w} €. Koľko mu dáš?` }, moz, rnd(g) < 0.7 ? 0 : moz.length - 1);
    const suma = v === 0 ? w : v === moz.length - 1 ? 0 : pol;
    if (suma) { p.penazenka -= suma; p.prasiatko += suma; zapis(p, 'Nakŕmené prasiatko', { doPras: suma }); log(g, p, `nakŕmil(a) prasiatko ${suma} €.`); }
  }
}

function pocty(g) {
  const a = 5 * (4 + nahoda(g, 9)), b = 5 * (1 + nahoda(g, a / 5 - 1)), c = a - b;
  const moz = zamiesaj(g, [c, c + 5, c >= 5 ? c - 5 : c + 10]);
  return { otazka: `Máš ${a} € a kúpiš si knižku za ${b} €. Koľko ti zostane?`, moz, spravne: moz.indexOf(c) };
}

async function tajomna(g, io, p) {
  if (!g.balik.length) g.balik = zamiesaj(g, KARTY.map(c => c.id));
  const id = g.balik.pop(), c = KARTY.find(x => x.id === id);
  const k = { t: 'S', ikona: c.ikona, nazov: c.nazov, text: rod(p, c.text), poucenie: c.poucenie && rod(p, c.poucenie) };
  switch (c.druh) {
    case 'prijem': return prijem(g, io, p, c.suma, k);
    case 'platba': return povinne(g, io, p, c.suma, k);
    case 'lakadlo': return lakadlo(g, io, p, c.suma, { ...k, usmev: c.usmev });
    case 'usmev': p.usmevy++; log(g, p, `dostáva úsmev: ${c.nazov}.`); return ukaz(io, p, { ...k, fx: 'srdce', suma: '+1 😊' });
    case 'strata': {
      const s = pod5(p.penazenka / 2);
      if (s) { p.penazenka -= s; zapis(p, c.nazov, { vydavok: s }); log(g, p, `stratil(a) ${s} €. Nabudúce si zašijeme vrecko.`); }
      return ukaz(io, p, { ...k, fx: s ? 'dazd' : '', suma: s ? `−${s} €` : '', text: rod(p, s ? `${k.text} Bolo to ${s} €.` : 'Našťastie si v peňaženke nemal(a) skoro nič. Uf!') });
    }
    case 'zlava': p.sen.cena = Math.max(30, p.sen.cena - c.suma); log(g, p, `sen zlacnel na ${p.sen.cena} €. Juchú!`); return ukaz(io, p, { ...k, fx: 'konfety', text: `${k.text} Teraz stojí ${p.sen.cena} €.` });
    case 'drahsie': p.sen.cena += c.suma; log(g, p, `sen zdražel na ${p.sen.cena} €.`); return ukaz(io, p, { ...k, fx: 'tras', text: `${k.text} Teraz stojí ${p.sen.cena} €.` });
    case 'odmena': if (odmena(p)) return odmenaPrasiatka(g, io, p);
      return ukaz(io, p, { ...k, text: `V prasiatku máš ${p.prasiatko} €. Odmenu ti dá, keď v ňom budeš mať aspoň ${ODMENA[0]} €. Šetri ďalej!` });
    case 'najdena': {
      const v = await io.karta(p, k, ['Vrátim ju majiteľke 🤝', 'Nechám si ju'], rnd(g) < 0.85 ? 0 : 1);
      if (v === 1) {
        p.penazenka += c.suma; zapis(p, c.nazov + ' (nechaná)', { prijem: c.suma }); log(g, p, `si nechal(a) cudziu peňaženku.`);
        return ukaz(io, p, { ...k, fx: 'tras', suma: `+${c.suma} €`, text: 'Peniažky máš, ale niekto smutný ich teraz hľadá.', poucenie: rod(p, 'Ako by ti bolo, keby si ju stratil(a) ty?') });
      }
      p.usmevy++; log(g, p, 'vrátil(a) peňaženku. {Aký poctivý škrečko|Aká poctivá škrečka}!');
      return prijem(g, io, p, 5, { ...k, ikona: '🤝', nazov: 'Odmena za poctivosť', text: 'Majiteľka sa od radosti rozplakala. Dáva ti 5 € a ty máš úsmev navyše.' });
    }
    case 'podvod': {
      const moz = p.penazenka >= c.suma ? ['Nie, ďakujem, to je podozrivé', `Dám mu ${c.suma} €`] : ['Nie, ďakujem, to je podozrivé'];
      const v = await io.karta(p, k, moz, moz.length > 1 && rnd(g) < 0.2 ? 1 : 0);
      if (v === 1) {
        p.penazenka -= c.suma; zapis(p, c.nazov, { vydavok: c.suma }); log(g, p, `naletel(a) podvodníkovi a {prišiel|prišla} o ${c.suma} €.`);
        return ukaz(io, p, { ...k, fx: 'dazd', suma: `−${c.suma} €`, text: 'Pán sa už neukázal. To mrzí, však?', poucenie: 'Keď niečo znie až príliš krásne, býva to podvod. Nabudúce sa poraď s mamičkou alebo ockom.' });
      }
      log(g, p, '{bol|bola} {múdry|múdra} a na podvod neskočil(a).');
      return ukaz(io, p, { ...k, fx: 'konfety', text: 'Výborne! Nikto ti len tak nezdvojnásobí peniažky.', poucenie: 'Keď niečo znie až príliš krásne, býva to podvod. Vždy sa poraď s mamičkou alebo ockom.' });
    }
    case 'pocty': {
      const q = pocty(g);
      const v = await io.karta(p, { ...k, otazka: q.otazka }, q.moz.map(eur), rnd(g) < 0.85 ? q.spravne : (q.spravne + 1) % 3);
      if (v === q.spravne) return prijem(g, io, p, 5, { ...k, nazov: 'Správne, ty počtárik!', text: rod(p, 'Vypočítal(a) si to výborne. Vyhrávaš 5 €.') });
      return ukaz(io, p, { ...k, fx: 'tras', text: `Skoro! Správne je ${q.moz[q.spravne]} €. Nabudúce to určite vyjde.` });
    }
  }
}

async function skusSen(g, io, p) {
  if (p.splnene !== null || spolu(p) < p.sen.cena) return;
  const zPras = Math.min(p.prasiatko, p.sen.cena), zPen = p.sen.cena - zPras;
  await io.karta(p, { t: 'V', ikona: p.sen.ikona, nazov: 'Hurá, sen sa plní!', fx: 'sen',
    text: `${p.sen.nazov} stojí ${p.sen.cena} €. V prasiatku máš ${p.prasiatko} €${zPen ? ` a ${zPen} € pridáš z peňaženky` : ''}.` }, ['Kúpiť si sen! 🎉'], 0);
  p.prasiatko -= zPras; p.penazenka -= zPen;
  p.splnene = g.hraci.filter(x => x.splnene !== null).length + 1;
  p.kedySplnene = g.kolo + 1;
  zapis(p, `Kúpený sen: ${p.sen.nazov}`, { vydavok: p.sen.cena, doPras: -zPras });
  log(g, p, `si splnil(a) sen: ${p.sen.nazov}! Hurá!`);
}

// jeden ťah hráča na rade
export async function odohraj(g, io) {
  const p = naTahu(g);
  if (p.vynechaj) {
    p.vynechaj = false; log(g, p, 'ešte oddychuje pod perinkou.');
    return ukaz(io, p, { t: 'O', ikona: '🤒', nazov: 'Oddychuješ', text: 'Ešte si chvíľku poležíš v perinke a popiješ čajík. Nabudúce už hráš!' });
  }
  p.tahov++;
  const hod = 1 + nahoda(g, 6);
  await io.kocka?.(p, hod);
  let start = false;
  for (let s = hod; s > 0; s--) {
    p.pole = (p.pole + 1) % N;
    if (p.pole === 0) start = true;
    await io.krok?.(p, s - 1);
  }
  if (start) {
    log(g, p, `{prešiel|prešla} Štartom: vreckové ${VRECKOVE} €.`);
    await odmenaPrasiatka(g, io, p);
    await prijem(g, io, p, VRECKOVE, { t: 'V', ikona: '🏁', nazov: 'Vreckové', text: rod(p, `{Prešiel|Prešla} si Štartom. Tu máš vreckové ${VRECKOVE} €!`) });
  }
  if (p.pole !== 0) await akcia(g, io, p);
  await skusSen(g, io, p);
}

// ďalší hráč; hráči so splneným snom už nehrajú
export function posun(g) {
  const hra = () => g.hraci.some(p => p.splnene === null);
  do {
    g.na = (g.na + 1) % g.hraci.length;
    if (g.na === 0) g.kolo++;
  } while (hra() && naTahu(g).splnene !== null);
  if (!hra() || g.kolo >= g.maxKol || (g.posledneKolo !== null && g.kolo > g.posledneKolo)) {
    g.koniec = true; g.log.push('Koniec hry!');
  }
}
export function ukonciPoKole(g) { if (g.posledneKolo === null) g.posledneKolo = g.kolo; }

// poradie: najprv splnené sny (kto skôr), potom podľa toho, koľko % sna majú našetrené
export const percent = p => (p.splnene !== null ? 100 : Math.min(99, Math.round(100 * spolu(p) / p.sen.cena)));
export const poradie = g => [...g.hraci].sort((a, b) => (a.splnene ?? 99) - (b.splnene ?? 99) || percent(b) - percent(a));
