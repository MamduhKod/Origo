# ORIGO

Ett turbaserat civilisationsspel av **[Mamduh Halawa](https://github.com/MamduhKod)** · [MIT](LICENSE)

Du leder ett av sexton riken på en slumpgenererad planet. Du väljer politik, ser hur rådet omsätter den i arbete och följer hur land, förtroende och välstånd förändras. Grannarna gör egna avvägningar mellan handel, expansion och anfall. Simuleringen körs lokalt i Blood, kompilerat till WebAssembly.

## Spela utan installation

Ladda ner [ORIGO.html](https://github.com/MamduhKod/Origo/raw/refs/heads/main/ORIGO.html) och öppna filen i en modern webbläsare. Hela spelet finns i filen.

1. Välj **Byt fokus**. Prova Trygg försörjning och Delegerat i Aster. Politiken gäller tills du ändrar den.
2. Välj **Led vidare** för att låta ett år gå. Du kan också välja en säsong, tre år eller automatisk körning med paus vid varningar. Mellanslag fungerar när kartvyn har fokus.
3. Läs rapporten under kartan. **Se utfallet** öppnar en krönika med de senaste 60 rapporterna. Jämförelsen använder samma väder och startläge för varje enskild säsong. Den mäter den direkta inhemska effekten.
4. Öppna **Rikets råd** för att se vilka grupper som vinner inflytande och hur väl besluten genomförs. **Ekonomi** styr penningutgivning, betalning vid handel och uttag av naturresurser.
5. Dra kartan för att flytta den. Klicka på ledigt land vid gränsen för att grunda en bosättning, eller på ett känt rike för diplomati, handel och anfall. Rådet söker handel och mark som standard. Anfall kräver din order när du leder riket.
6. Välj **Ny värld** för ett nytt frö eller en annan utgångspunkt. Velora börjar med 38 invånare och Namar med 960. **Observera** ger alla riken självstyre och gör världen synlig. Du kan sedan ta över ett annat rike.

**Spara / läs in** använder en lokal sparplats i samma app eller webbläsare om lagring tillåts. Använd samma filplats när du fortsätter. Politik, order och värld sparas. Krönikan är tillfällig. Sparfiler från 0.2 fungerar inte i 0.3.

## Mac-app

Appen använder AppKit och WebKit. En lokal Mac med macOS 13 eller senare och Xcodes kommandoradsverktyg kan bygga den fristående appen från den medföljande spelfilen.

```sh
./mac/build.sh
open dist/ORIGO.app
```

Bygget använder en lokal ad hoc-signatur. Det är inte notariserat av Apple. Webbläsarversionen innehåller samma spel.

## Utveckling

- [main.blood](main.blood) innehåller spelmotorn. Se [MODEL.md](MODEL.md) för spelregler och gränssnitt.
- [game.js](game.js) hanterar kontroller, krönika och jämförelser av simulerade utfall.
- [map.js](map.js) ritar terräng, gränser och resurslager.
- [index.template.html](index.template.html) och [style.css](style.css) beskriver gränssnittet.
- [mac](mac) innehåller källkod och byggskript för skrivbordsappen.

För att bygga om spelmotorn behövs [Blood](https://blood-lang.org/) 0.0.23, Clang 16+, wasm-ld och Python 3. Blood är i pre-alpha. Node.js används för integrationstester. För gränssnittstestet behövs även Playwright med Chromium. Miljövariabeln CHROME kan ange sökvägen till en installerad Chromium.

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood check
blood test --engine vm
blood lint
./build.sh
node smoke.cjs
node test-ui.cjs
```

Version 0.3.0 är en sandlåda. Invånare och arméer modelleras som kontinuerliga storheter. Enskilda människor, nya utbrytarriken och formella alliansavtal ingår ännu inte.
