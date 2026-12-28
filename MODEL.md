# Modell – små regler, emergenta konsekvenser

## Tillstånd
Världen är ett rutnät med 56 × 36 rutor. Terrängen genereras med flera skalor av interpolerat deterministiskt brus: hav, slätt, skog, berg och öken. Även bördighet, skog, malm och vilt varierar. Rutor kan ha en ägare. Skogen återbildas delvis vid varaktigt uttag, medan malmen förbrukas.

Sju civilisationer börjar med olika stora populationer och egenskaper. En civilisation representeras som en population som delar resurser, inte som en enskild agent med en förprogrammerad berättelse.

## Säsong
1. Varje civilisation mäter befolkning, resurser från egna rutor, behov av föda, relationer och hot.
2. En AI-civilisations fördelning av arbetskraft bestäms av nyttofunktioner. För exempelvis föda ökar vikten kontinuerligt från 32 upp till 97 vid matbrist; försvarsvikten ökar vid yttre hot. Spelaren kan ersätta de automatiska vikterna med egna prioriteringar.
3. Arbetskraft, teknik, sammanhållning, lokala resurser och en slumpmässig skördefaktor avgör utbyte. Försörjning och välfärd kostar föda. Forskning kostar trä och malm. Rekrytering kostar trä och föda. En rangordning av möjliga externa handlingar beräknas sedan utifrån tillståndet.
4. Tillväxten är en funktion av sammanhållning, matbrist och markens bärkraft. Sammanhållningen ändras genom rättvisa, tillgång till mat och misslyckanden. Utbildning och sammanhållning multiplicerar teknikutbytet.
5. Autonoma samhällen poängsätter möjliga handlingar: expandera till intilliggande ledig mark, handla, angripa ett angränsande område eller avstå. Poängen beror bland annat på resursbrist, befolkningstryck, lokala resurser, avstånd, aggression, relationer och relativ styrka samt liten slumpvariation. Spelarens uttryckliga order ersätter den autonoma utrikeshandlingen. Handlingar har kostnader och kan misslyckas.
6. Handel och diplomatiska närmanden stärker relationer; expansion intill en annan civilisation och våld försämrar dem. Civilisationer kan bli misstänksamma mot aktörer som samarbetar med deras fiender. Vänner till en angripen part bidrar indirekt till försvarsstyrkan. Relationen avklingar långsamt mot neutralitet.
7. Svaga populationer kan förlora territorium vid låg samhörighet eller helt upplösas. Turordningen roterar varje säsong.

Inga krig eller upptäckter är tidsbestämda. Slumpen är reproducerbar genom fröet och säsongsnumret. Under identiska inputs bör samma värld utvecklas likadant.

## Experiment
- Kör ett frö i observatörsläge i minst 40 år. Titta på hur gränser och allianser formas innan du ingriper.
- Starta om med samma frö. Lägg större andel på forskning och välfärd i den första civilisationen, mindre på försvaret. Jämför population, teknik och relationer.
- Upprepa med aggressiv politik och hög militär prioritering. Notera att armén konkurrerar om samma resurser som forskning och välfärd.
- Hitta ett malmrikt men matfattigt område. Försök skapa ekonomisk stabilitet via handel och markutvidgning. Prova detta i flera frön, inte bara ett.

## WASM-ABI
Exportfunktioner: init_world(seed, tiles, civs, relations); advance_world(seed, season, player, target, command, settings, tiles, civs, relations, events).
Alla arrayer är f64, skickade som pekare och antal. player=7 betyder alla autonoma. command 0=AI, 1=handel, 2=angrepp, 3=diplomati. settings: [föda, material, forskning, välfärd, militär, aggression (0–1)].
Tile: 8 fält [terrain, föda, trä, malm, vilt, ägare(0=ledig; 1–7), höjd, fukt].
Civ: 20 fält: 0 population, 1 föda, 2 trä, 3 malm, 4 samhörighet, 5 rättvisa, 6 teknik, 7 armé, 8 utbildning, 9 aggressivitet, 10 huvudort, 11 rutor, 12 födobalans, 13 populationens förändring, 16 innovationsbenägenhet. Övriga reserverade.
Relation: symmetrisk matris 7×7, värde −1..1.
Event: en rad per civilisation/säsong [kod, mål, mängd]. Vid flera händelser för samma civilisation kan senare händelser skriva över tidigare.
