# Modell – små regler, emergenta konsekvenser

## Tillstånd
Världen är ett rutnät med 56 × 36 rutor. Terrängen genereras med flera skalor av interpolerat deterministiskt brus: hav, slätt, skog, berg och öken. Även bördighet, skog, malm och vilt varierar. Rutor kan ha en ägare. Skogen återbildas delvis vid varaktigt uttag, medan malmen förbrukas.

Sju civilisationer börjar med olika stora populationer och egenskaper. En civilisation representeras som en population som delar resurser, inte som en enskild agent med en förprogrammerad berättelse.

## Säsong
1. Varje civilisation mäter befolkning, resurser från egna rutor, behov av föda, relationer och hot.
2. En AI-civilisations fördelning av arbetskraft bestäms av nyttofunktioner. För exempelvis föda ökar vikten kontinuerligt från 32 upp till 97 vid matbrist; försvarsvikten ökar vid yttre hot. Spelaren kan ersätta de automatiska vikterna med egna prioriteringar.
3. Arbetskraft, teknik, sammanhållning, lokala resurser och en slumpmässig skördefaktor avgör utbyte. Försörjning och välfärd kostar föda. Forskning kostar trä och malm. Rekrytering kostar trä och föda. En rangordning av möjliga externa handlingar beräknas sedan utifrån tillståndet.
4. Tillväxten är en funktion av sammanhållning, matbrist och markens bärkraft. Sammanhållningen ändras genom rättvisa, tillgång till mat och misslyckanden. Utbildning och sammanhållning multiplicerar teknikutbytet.
5. Autonoma samhällen poängsätter möjliga handlingar: expandera till intilliggande ledig mark, handla, angripa ett angränsande område eller avstå. Poängen beror bland annat på resursbrist, befolkningstryck, lokala resurser, avstånd, aggression, relationer och relativ styrka samt liten slumpvariation. Spelaren håller gränsen som standard. En order gäller en säsong. Endast delegering och observatörsläge låter rådet välja offensiva handlingar. Inkommande handel måste aktiveras separat. Handlingar har kostnader och kan misslyckas.
6. Handel och diplomatiska närmanden stärker relationer; expansion intill en annan civilisation och våld försämrar dem. Civilisationer kan bli misstänksamma mot aktörer som samarbetar med deras fiender. Vänner till en angripen part bidrar indirekt till försvarsstyrkan. Relationen avklingar långsamt mot neutralitet.
7. Svaga populationer kan förlora territorium vid låg samhörighet eller helt upplösas. Turordningen roterar varje säsong.

Inga krig eller upptäckter är tidsbestämda. Slumpen är reproducerbar genom fröet och säsongsnumret. Under identiska inputs bör samma värld utvecklas likadant.

## Experiment
- Kör ett frö i observatörsläge i minst 40 år. Titta på hur gränser och allianser formas innan du ingriper.
- Starta om med samma frö. Lägg större andel på forskning och välfärd i den första civilisationen, mindre på försvaret. Jämför population, teknik och relationer.
- Upprepa med aggressiv politik och hög militär prioritering. Notera att armén konkurrerar om samma resurser som forskning och välfärd.
- Hitta ett malmrikt men matfattigt område. Försök skapa ekonomisk stabilitet via handel och markutvidgning. Prova detta i flera frön, inte bara ett.

## WASM-gränssnitt

`init_world(seed, tiles, civs, relations)` och `advance_world(seed, season, player, target, command, settings, tiles, civs, relations, events)` tar numeriska skalärer och f64-arrayer som pekare och antal. Spelarindex 7 ger helt autonoma riken.

| Kommando | Betydelse |
| --- | --- |
| 0 | Delegera |
| 1–3 | Handel, angrepp eller sändebud till riket target |
| 4 | Bosättning på vald ruta target |
| 5 | Håll gränsen |
| 6–8 | Prognos med dålig, normal eller god skörd |
| 9 | Alternativ arbetsfördelning under samma väder som i utfallet |

Prognos och jämförelse körs på separata kopior och avbryts efter den inhemska ekonomin. De förutsäger inte andra rikens handlingar. Vid byte av regent eller laddning börjar en ny jämförelseperiod.

- settings[7] innehåller fem arbetsvikter, aggressivitet och tillåtelse för inkommande handel. Kommando 9 använder sista positionen för väderfaktorn.
- tiles[2016 × 8] innehåller terräng, föda, trä, malm, vilt, ägare (0 ledig, 1–7 riken), höjd och fukt.
- civs[7 × 20] har på index 0–13 befolkning, mat, trä, malm, samhörighet, rättvisa, teknik, armé, utbildning, aggressivitet, ursprunglig huvudort, antal områden, skördebalans och demografisk förändring. Index 16 anger innovationsbenägenhet.
- relations[7 × 7] är symmetrisk med värden från −1 till 1.
- events[7 × 20] lagrar handling, motpart, mängd eller ruta, produktion, behov, välfärd, rekryter, forskningsinsats, brist, tre inhemska lagersaldon, väder, bärkraft, armé, teknik, nettomalm vid handel, stridsruta, splittring och samhörighet. Handlingarna loggas per initiativtagare. Gränsförändringar beräknas från kartans läge före och efter säsongen.
