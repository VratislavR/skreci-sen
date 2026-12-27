# Game Brief: Škrečkov sen

<!-- Vytvorené podľa šablóny Claude Code Game Studios (.claude/docs/templates/game-brief.md) z už hotovej hry.
     Nadpisy a značky ostávajú po anglicky, ako šablóna vyžaduje. -->

## In your words

> Sprav mi ďalšiu hru podobnú tejto Vr€ckové pre rovnaké vekové publikum, teda prvý stupeň základnej školy, pričom použi z tejto mojej hry všetko, čo sa dá.
>
> Trošku zjemni slovník ako pre detičky, dieťa, škrečkov sen a škrečko a škrečka, používaj zdrobneniny a ideálne prívetivý jazyk, nech je atraktívny aj pre rodičov.
>
> Vieš mi vytvoriť zo škrečkovho sna aj podklady pre tlač fyzickej verzie?
>
> Sprav návrhy, ako by mohla hra vyzerať.

**Pitch:** Škrečko a škrečka zarábajú drobnými prácami, kŕmia prasiatko a rozhodujú sa, či si niečo kúpia hneď, alebo našetria na svoj veľký sen.

**Genre:** rodinná dosková hra s kockou (roll-and-move) o peniazoch, online aj na papieri

**Controls:** myš alebo dotyk: Hoď kocôčkou, potom tlačidlá voľby v okne karty; na papieri kocka a hracie peniaze

**Question:** dá sa šesťročné dieťa naučiť rozdiel medzi „chcem“ a „potrebujem“ hrou, ktorá ho baví 30 minút?

**Hooks:** sen s cenou namiesto „kto má najviac“; prasiatko oddelené od peňaženky, ktoré pri Štarte pridá odmenu; skoro každé políčko je voľba

**Intent:** soft or no failure (you said: prívetivé, nech nikto zle neprehrá); needs N players: 1 – 4 a bankár (you said)

## Look and references

Teplé, mäkké, kreslené; škrečky z hry Von z klietky; kruhová doska s ikonami a sumou na políčku *(inferred (strong))*. Vizuálne smery na výber: [art/navrhy-vzhladu.md](art/navrhy-vzhladu.md).

## First minute

Vylosuješ si sen (napr. bicykel za 105 €), hodíš kocôčkou a hneď na prvom zelenom políčku rozhoduješ: do prasiatka, alebo do peňaženky?

## Challenge

Odolať lákadlám a mať v peňaženke trochu na povinné výdavky, aby sa nemuselo siahnuť do prasiatka.

## Core loop

hod → políčko → voľba (uložiť / minúť / darovať) → zápis do zápisníčka → pri Štarte vreckové a odmena prasiatka

## Goal & fail state

Splniť si sen; prehra je len pomalší sen. Dve ceny: Sporivý škrečko (prvý sen) a Najveselšie srdiečko (najviac úsmevov).

## Features

Všetko hotové: 30 políčok, 18 tajomných kariet, 8 snov, prasiatko s odmenou, zápisníček, pomoc kamarátovi, hráči-počítače, hudba, verzia na tlač.

## Your systems

peniaze (peňaženka / prasiatko), políčka, tajomné karty, úsmevy, sen

## Keep

škrečky, prasiatko, zdrobneniny a milý tón, sumy po 5 €, dve ceny

## Avoid

vzhľad a názvy políčok hry VR€CKOVÉ; prehra, ktorá zabolí; text, ktorý dieťa nemusí čítať

## Out of scope

úver, úrok z dlhu, burza, viac figúrok na hráča, dve kocky

## Build order

hotové; ďalší krok je vizuálny smer (art bible) a test s deťmi

**Kill condition:** ak deti v teste nerozlišujú „chcem“ a „potrebujem“ ani po dvoch partiách *(guessed)*

**Who it's for / what they feel:** deti 6 – 10 rokov s rodičom alebo pani učiteľkou; pocit „rozhodujem ja a môj sen sa blíži“ *(inferred (strong))*

**Games you love / don't:** VR€CKOVÉ (rámec hry, bankovky, viac víťazov); nie preto, že o všetkom rozhoduje kocka
