// Dáta hry Škrečkov sen (1. stupeň ZŠ). Sumy sú v celých eurách, vždy po 5 €, aby sa dali vyskladať bankovkami 5 – 100 €.
// Čísla sa dajú meniť priamo tu.

export const START_PENIAZE = 20;   // v peňaženke na začiatku
export const VRECKOVE = 30;        // pri prechode Štartom
export const ODMENA = [50, 5];     // prasiatko: za každých 50 € v ňom pridá 5 €
export const BANKOVKY = [100, 50, 20, 10, 5];

// Sen = cieľ sporenia, každý si jeden vylosuje.
export const SNY = [
  { ikona: '🚲', nazov: 'Bicykel', cena: 105 },
  { ikona: '🛼', nazov: 'Kolieskové korčule', cena: 85 },
  { ikona: '🛴', nazov: 'Kolobežka', cena: 75 },
  { ikona: '🏰', nazov: 'Stavebnica hrad', cena: 95 },
  { ikona: '🎸', nazov: 'Detská gitara', cena: 95 },
  { ikona: '🔭', nazov: 'Ďalekohľad', cena: 90 },
  { ikona: '⚽', nazov: 'Loptička a dres', cena: 75 },
  { ikona: '⛺', nazov: 'Stan na výlety s rodinkou', cena: 85 },
];

// Políčka dosky. t = typ (farba ako v hre Von z klietky):
// V štart, P príjem, E výdavok (potrebujem), D lákadlo (chcem), S tajomná karta, R prasiatko, T darovanie, O vynechaj kolo
// kamarat = darček ide škrečkovi, ktorý má najmenej peniažkov (jediná pomoc medzi hráčmi)
const F = (t, ikona, nazov, suma = 0, kamarat = false) => ({ t, ikona, nazov, suma, kamarat });
export const DOSKA = [
  F('V', '🏁', 'Štart · vreckové', VRECKOVE),
  F('P', '🐕', 'Venčíš susedkinho psíka', 10),
  F('D', '🍭', 'Cukríky v obchodíku', 5),
  F('S', '❓', 'Tajomná karta'),
  F('P', '🛒', 'Nakúpiš babičke', 5),
  F('E', '✏️', 'Školské potreby', 20),
  F('R', '🐷', 'Prasiatko'),
  F('P', '🍋', 'Stánok s limonádkou', 20),
  F('D', '🎮', 'Hra do mobilu', 15),
  F('T', '🐶', 'Zbierka pre psíkov v útulku', 5),
  F('S', '❓', 'Tajomná karta'),
  F('P', '🚗', 'Umyješ autíčko ockovi', 10),
  F('E', '🎁', 'Darček pre kamarátku', 10),
  F('O', '🤒', 'Nádcha – kolo oddychuješ'),
  F('P', '💌', 'Darček od krstnej mamy', 50),
  F('P', '🧸', 'Burza starých hračiek', 15),
  F('D', '🍦', 'Zmrzlinka', 5),
  F('S', '❓', 'Tajomná karta'),
  F('E', '🚌', 'Výlet so školou', 15),
  F('R', '🐷', 'Prasiatko'),
  F('P', '🍂', 'Hrabeš lístie v záhradke', 10),
  F('T', '🤝', 'Pomôž kamarátovi', 5, true),
  F('D', '🃏', 'Zberateľské kartičky', 10),
  F('S', '❓', 'Tajomná karta'),
  F('P', '🌷', 'Polievaš susedove kvetinky', 5),
  F('T', '🎒', 'Zbierka pre detičky v núdzi', 5),
  F('E', '🧢', 'Nová čiapočka namiesto stratenej', 10),
  F('D', '🍟', 'Hranolčeky v bufete', 5),
  F('P', '📚', 'Predáš prečítané knižky', 10),
  F('S', '❓', 'Tajomná karta'),
];

// Tajomné karty. druh: prijem | platba (povinná) | lakadlo (voľba) | usmev | strata | zlava | drahsie | najdena | podvod | pocty | odmena
export const KARTY = [
  { id: 'K01', ikona: '👵', druh: 'prijem', suma: 20, nazov: 'Meniny u babičky', text: 'Babička ti na meniny darovala 20 €. Ešte ťa pohladkala po hlávke.' },
  { id: 'K02', ikona: '🎂', druh: 'prijem', suma: 15, nazov: 'Narodeniny', text: 'Na narodeninovej oslavičke si dostal(a) 15 €. Všetko najlepšie!' },
  { id: 'K03', ikona: '🖍️', druh: 'prijem', suma: 10, nazov: 'Súťaž v kreslení', text: 'Tvoj obrázok sa všetkým veľmi páčil a vyhral! Odmena je 10 €.' },
  { id: 'K04', ikona: '👛', druh: 'najdena', suma: 10, nazov: 'Nájdená peňaženka', text: 'Na lavičke v parku leží peňaženka s 10 € a kartičkou s menom. Čo urobíš?' },
  { id: 'K05', ikona: '🕳️', druh: 'strata', nazov: 'Dierka vo vrecku', text: 'Ojoj, vo vrecku bola malá dierka. Na ihrisku sa ti vytratila polovička peniažkov z peňaženky.', poucenie: 'Peniažky v prasiatku sú doma v bezpečí.' },
  { id: 'K06', ikona: '🏷️', druh: 'zlava', suma: 10, nazov: 'Zľava!', text: 'Juchú, tvoj sen je v akcii! Je lacnejší o 10 €.' },
  { id: 'K07', ikona: '📈', druh: 'drahsie', suma: 5, nazov: 'Obchodík zdražel', text: 'Tvoj sen trošku zdražel, o 5 €.', poucenie: 'Ceny sa časom menia a väčšinou pomaličky rastú.' },
  { id: 'K08', ikona: '🧢', druh: 'lakadlo', suma: 15, nazov: 'Rovnaká šiltovka', text: 'Kamarát by chcel, aby ste mali rovnaké šiltovky. Stojí 15 €.', poucenie: 'Kamarátmi ste aj bez rovnakej šiltovky. Nemusíš mať všetko, čo majú ostatní.' },
  { id: 'K09', ikona: '📺', druh: 'lakadlo', suma: 20, nazov: 'Reklama', text: 'V reklame vravia, že túto hračku MUSÍŠ mať. Stojí 20 €.', poucenie: 'Reklama sa snaží, aby sme míňali. Skús sa spýtať: chcem to, alebo to naozaj potrebujem?' },
  { id: 'K10', ikona: '🔧', druh: 'platba', suma: 10, nazov: 'Pokazený bicykel', text: 'Spadla ti reťaz a praskla duša. Oprava stojí 10 €.', poucenie: 'Bicykel potrebuješ. Na také chvíľky je dobré mať niečo odložené.' },
  { id: 'K11', ikona: '🧹', druh: 'usmev', nazov: 'Pomoc doma', text: 'Bez prosenia si upratal(a) izbičku. Mamička sa usmieva od ucha k uchu.' },
  { id: 'K12', ikona: '📖', druh: 'usmev', nazov: 'Pomoc spolužiakovi', text: '{Pomohol|Pomohla} si spolužiakovi s úlohou. Ďakuje ti!' },
  { id: 'K13', ikona: '🥐', druh: 'lakadlo', suma: 5, nazov: 'Desiata pre spolužiaka', text: 'Spolužiak si doma zabudol desiatu a je hladný. Kúpiš mu rožtek za 5 €?', usmev: true },
  { id: 'K14', ikona: '🎩', druh: 'podvod', suma: 10, nazov: 'Zázračná ponuka', text: 'Neznámy pán sa usmieva a sľubuje: „Daj mi 10 € a zajtra ti vrátim 20 €!“' },
  { id: 'K15', ikona: '🧮', druh: 'pocty', nazov: 'Počtárska karta', text: 'Malá hádanka s peniažkami. Keď ju vypočítaš, vyhráš 5 €.' },
  { id: 'K16', ikona: '🧮', druh: 'pocty', nazov: 'Počtárska karta', text: 'Malá hádanka s peniažkami. Keď ju vypočítaš, vyhráš 5 €.' },
  { id: 'K17', ikona: '🐷', druh: 'odmena', nazov: 'Prasiatko sa teší', text: 'Prasiatko ťa chce pochváliť. Odmenu dostaneš hneď teraz: 5 € za každých 50 € v ňom.' },
  { id: 'K18', ikona: '💧', druh: 'platba', suma: 5, nazov: 'Rozliaty čajík', text: 'Ups, čajík sa vylial na knižku z knižnice. Náhrada stojí 5 €.' },
];
