# Škrečkov sen 🐹

Milá online hra o peniažkoch pre detičky z 1. stupňa ZŠ (6 – 10 rokov). Škrečko a škrečka pobehujú po 30 farebných políčkach,
pomáhajú susedom a babičke, dostávajú vreckové a kŕmia prasiatko, aby si splnili svoj sen. Na každom kroku sa rozhodujú:
chcem to, alebo to naozaj potrebujem? Hrá sa na jednom počítači s rodičmi doma alebo s pani učiteľkou v triede.

**Hrať:** https://vratislavr.github.io/skreci-sen/ (po zapnutí GitHub Pages)

## Ako sa hrá

1. Vyber, koľko škrečkov sa hrá (1 – 4), každému meno, postavičku (škrečko / škrečka) a farbu oblečka. Ktoréhokoľvek môže hrať počítač.
2. Každý si vylosuje **sen** s cenou (napr. bicykel 105 €, kolobežka 75 €). Na začiatku má 20 € v peňaženke, prasiatko je zatiaľ hladné.
3. Hádžeš kocôčkou a škrečko cupitá po políčkach:

| Políčko | Čo sa stane |
|---|---|
| 🏁 Štart | vreckové 30 € a odmena prasiatka: 5 € za každých 50 €, ktoré v ňom sú |
| 🐕 Zarobíš (zelené) | dáš peniaze do prasiatka, do peňaženky, alebo polovicu do každého? |
| ✏️ Potrebujem (červené) | musíš zaplatiť; ak v peňaženke chýba, berie sa z prasiatka |
| 🍭 Chcem (oranžové) | kúpiš si to (dostaneš úsmev), alebo odoláš? |
| ❓ Tajomná karta | 18 kariet: dary, nájdená peňaženka, reklama, podvod, zľava či zdraženie sna, počtárske príklady |
| 🐷 Prasiatko | nakŕm ho peniažkami z peňaženky |
| ❤️ Darček | daruj 5 € do zbierky a získaš úsmev |
| 🤝 Pomôž kamarátovi | daruj 5 € škrečkovi, ktorý má najmenej peniažkov; on ich dostane a ty získaš úsmev |
| 💌 Darček od krstnej mamy | vzácne veľké políčko: +50 € |
| 🤒 Nádcha | jedno kolo si oddýchneš pod perinkou |

4. Keď máš dosť na svoj sen, kúpiš si ho. Hra končí, keď si všetci splnia sen, alebo po zvolenom počte kôl (10 / 15 / 20).

**Dve ceny:** 🏆 *Sporivý škrečko / Sporivá škrečka* (kto si sen splní prvý) a 😊 *Najveselšie srdiečko* (najviac úsmevov za radosť a pomoc druhým),
aby sa tešilo viac detí. Na konci sú otázky na rozhovor pre rodičov a pani učiteľky a **zápisníčky** (štruktúrovaný záznamový list) všetkých hráčov (príjem, výdavok, do prasiatka, peňaženka, prasiatko), ktoré sa dajú vytlačiť.

Hra sa hrá na jednom zariadení (počítač alebo projektor v triede). Rozohratá hra sa ukladá v prehliadači.

## Verzia na tlač (stolová hra)

[skreckov-sen-na-tlac.pdf](skreckov-sen-na-tlac.pdf) obsahuje 17 strán A4, ktoré stačí vytlačiť a vystrihnúť:
pravidlá, hraciu dosku na zlepenie z dvoch polovíc, 8 kariet snov, 18 tajomných kariet aj s rubmi, hráčsku dosku
(prasiatko, peňaženka, úsmevy), hracie peniaze 5 – 100 € („škrečie eurá“, zámerne iné ako skutočné bankovky),
úsmevy, papierovú kocku, 8 stojacich figúrok a zápisníček. Bankára robí rodič alebo pani učiteľka.

Na papieri deti s peniažkami narábajú vlastnými rukami: počítajú, rozmieňajú a vydávajú. Online verzia za ne počíta sama.

PDF vzniká zo stránky [tlac.html](tlac.html), ktorá berie sumy a karty z `data.js`. Keď v hre zmeníš čísla,
otvor `tlac.html` v prehliadači a vytlač ju (alebo ulož ako PDF). Počtárske karty majú na papieri pevné príklady.

## Prečo takto

Hra vychádza z analýzy stolovej hry VR€CKOVÉ (EFC). Preberá to, čo funguje (kocka, farebné políčka s detskými príbehmi, bankovky,
viac víťazov), a pridáva štyri mechaniky, ktoré tam chýbajú:

- **políčka s voľbou** – dieťa samo rozhoduje medzi míňaním a sporením,
- **prasiatko s odmenou** – oddelené úspory, ktoré pri Štarte „úročia“,
- **cieľ sporenia** – sen s cenou, z marketingu sa stáva mechanika,
- **zápisníček (štruktúrovaný záznamový list)** – dieťa vidí tok peňazí, nielen kôpku bankoviek.

Z analýzy skutočnej dosky VR€CKOVÉ hra preberá ešte tri nápady (vlastným spôsobom): **pomoc kamarátovi** ako jedinú interakciu
medzi hráčmi, **jedno vzácne veľké políčko** pre napätie a **väčší rozptyl výdavkov** (Školské potreby −20 €). Dve kocky a tri figúrky
na hráča hra zámerne nepreberá, pre prvákov by boli zbytočne zložité.

Texty sú písané milo a so zdrobneninami, aby boli blízke malým deťom a zároveň sa páčili rodičom.

Všetky sumy sú po 5 €, aby sa dali vyskladať bankovkami 5, 10, 20, 50 a 100 €. Peňaženka aj prasiatko sa zobrazujú ako bankovky.

## Kalibrácia

`npm test` odohrá 300 partií 4 počítačových hráčov po 15 kôl. Sen si splní ~62 % hráčov, prvý sen padne okolo 8. kola,
takže sa hra zmestí do vyučovacej hodiny. Počítač dáva príjmy väčšinou do prasiatka a občas si niečo kúpi.

## Vývoj

```bash
npm test      # pravidlá a kalibrácia
npm start     # http://localhost:8000 (cez file:// sa moduly nenačítajú)
```

| Súbor | Čo robí |
|---|---|
| `data.js` | sny, políčka, tajomné karty a sumy – čísla sa dajú meniť priamo tu |
| `engine.js` | pravidlá bez DOM (dajú sa testovať a simulovať) |
| `ui.js`, `index.html`, `sen.css` | obrazovky, doska, dialógy, záznamový list |
| `js/skrecok.js`, `js/hudba.js`, `styles.css`, `hra.css`, `assets/` | prevzaté z hry [Von z klietky](https://github.com/VratislavR/von-z-klietky): škrečok, hudba a zvuky, štýly |
| `test/sen.test.mjs` | testy a kalibrácia |

## Zverejnenie na github.io

Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.

## Autor

Ing. Vratislav Režo, PhD. · [www.anitaklimkova.sk](https://www.anitaklimkova.sk/)
