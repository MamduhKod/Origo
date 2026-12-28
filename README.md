# ORIGO

Ett turbaserat civilisationsspel av **[Mamduh Halawa](https://github.com/MamduhKod)** · [MIT](LICENSE)

Sju riken konkurrerar om mark, mat och inflytande på en slumpgenererad planet. Varje säsong väljer du hur folket ska arbeta och vilken order ditt rike ska genomföra. Dina grannar fattar egna beslut. Alla spelregler och ekonomiska prognoser körs lokalt i Blood, kompilerat till WebAssembly.

## Spela utan installation

Ladda ner [ORIGO.html](https://github.com/MamduhKod/Origo/raw/refs/heads/main/ORIGO.html) och öppna filen i en modern webbläsare. Filen innehåller hela spelet. Ingen server behövs.

1. Prova att ändra fördelningen mellan föda, material, forskning, välfärd och försvar. Prognosen uppdateras medan tiden står still.
2. Klicka på en ljus ruta intill ditt rike för att välja var en bosättning ska grundas. Du kan också klicka på en granne för handel, diplomati eller anfall. Håll gränserna är standard. Om du delegerar kan rådet välja att strida.
3. Avsluta säsongen. Rapporten visar vad din order kostade, hur vädret påverkade matlagret och hur en ändrad arbetsfördelning föll ut jämfört med den tidigare vid samma väder. Prognosen gäller innan order och utländska handlingar.
4. Välj Planera nästa tur när du är klar. Krönikan bevarar de senaste 80 rapporterna i den pågående sessionen.
5. Under Spara / läs in finns en lokal sparplats om miljön tillåter lagring. Du sparar själv. Använd samma app eller webbläsare och filplats för att fortsätta. Kartan, politiken och befolkningshistoriken sparas. Rapporthistorik och pågående order utelämnas.

**Observera** ger alla riken självstyre. Stega manuellt eller kör en säsong var femte sekund. Matbrist, angrepp eller förlorad mark i riket du följer pausar automatiken.

## Mac-app

Appen använder AppKit och WebKit. En lokal Mac med macOS 13 eller senare och Xcodes kommandoradsverktyg kan bygga den fristående appen från den medföljande spelfilen.

```sh
./mac/build.sh
open dist/ORIGO.app
```

Bygget använder en lokal ad hoc-signatur. Det är inte notariserat av Apple. Webbläsarversionen innehåller samma spel.

## Utveckling

- [main.blood](main.blood) innehåller spelmotorn. Se [MODEL.md](MODEL.md) för spelregler och gränssnitt.
- [game.js](game.js) hanterar kartan, kontroller, krönika och jämförelser av simulerade utfall.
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

Version 0.2.0 är en sandlåda. Invånare och arméer modelleras som kontinuerliga storheter. Enskilda människor, nya utbrytarriken och formella alliansavtal ingår ännu inte.
