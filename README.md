# Škrečí sen

Online finančná hra pre 1. stupeň ZŠ (6 – 10 rokov). Škrečky obchádzajú okruh 28 políčok, zarábajú drobnými prácami,
dostávajú vreckové a šetria do prasiatka na svoj sen. Na každom kroku sa rozhodujú: chcem to, alebo to potrebujem?

**Hrať:** https://vratislavr.github.io/skreci-sen/ (po zapnutí GitHub Pages)

## Ako sa hrá

1. Vyber počet hráčov (1 – 4), každému meno, postavu (škrečok / škrečica) a farbu. Ktorýkoľvek hráč môže byť počítač.
2. Každý si vylosuje **sen** s cenou (napr. bicykel 90 €, korčule 70 €). Na začiatku má 20 € v peňaženke, prasiatko je prázdne.
3. Hádžeš kockou a škrečok beží po políčkach:

| Políčko | Čo sa stane |
|---|---|
| 🏁 Štart | vreckové 30 € a odmena prasiatka: 5 € za každých 50 €, ktoré v ňom sú |
| 🐕 Zarobíš (zelené) | dáš peniaze do prasiatka, do peňaženky, alebo polovicu do každého? |
| ✏️ Potrebujem (červené) | musíš zaplatiť; ak v peňaženke chýba, berie sa z prasiatka |
| 🍭 Chcem (oranžové) | kúpiš si to (dostaneš úsmev), alebo odoláš? |
| ❓ Tajomná karta | 18 kariet: dary, nájdená peňaženka, reklama, podvod, zľava či zdraženie sna, počtárske príklady |
| 🐷 Prasiatko | prelož peniaze z peňaženky do prasiatka |
| ❤️ Darovanie | daruj 5 € a získaš úsmev |
| 🤒 Chrípka | vynecháš kolo |

4. Keď máš dosť na svoj sen, kúpiš si ho. Hra končí, keď si všetci splnia sen, alebo po zvolenom počte kôl (10 / 15 / 20).

**Dvaja víťazi:** 🏆 *Sporivý škrečok* (kto si sen splní prvý) a 😊 *Najveselší škrečok* (najviac úsmevov za radosť a pomoc druhým).
Na konci sú otázky na rozhovor v triede a **záznamové listy** všetkých hráčov (príjem, výdavok, do prasiatka, peňaženka, prasiatko), ktoré sa dajú vytlačiť.

Hra sa hrá na jednom zariadení (počítač alebo projektor v triede). Rozohratá hra sa ukladá v prehliadači.

## Prečo takto

Hra vychádza z analýzy stolovej hry VR€CKOVÉ (EFC). Preberá to, čo funguje (kocka, farebné políčka s detskými príbehmi, bankovky,
viac víťazov), a pridáva štyri mechaniky, ktoré tam chýbajú:

- **políčka s voľbou** – dieťa samo rozhoduje medzi míňaním a sporením,
- **prasiatko s odmenou** – oddelené úspory, ktoré pri Štarte „úročia“,
- **cieľ sporenia** – sen s cenou, z marketingu sa stáva mechanika,
- **štruktúrovaný záznamový list** – dieťa vidí tok peňazí, nielen kôpku bankoviek.

Všetky sumy sú po 5 €, aby sa dali vyskladať bankovkami 5, 10, 20, 50 a 100 €. Peňaženka aj prasiatko sa zobrazujú ako bankovky.

## Kalibrácia

`npm test` odohrá 300 partií 4 počítačových hráčov po 15 kôl. Sen si splní ~64 % hráčov, prvý sen padne okolo 8. kola,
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
