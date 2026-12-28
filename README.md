# ORIGO – civilisationslaboratorium

Skapat av **[Mamduh Halawa](https://github.com/MamduhKod)** · [MIT-licens](LICENSE)

En experimentell, lokal, emergent civilisationsekologi. **Öppna ORIGO.html direkt i en modern webbläsare** (Safari, Chrome, Edge eller Firefox med WebAssembly-stöd). Ingen server, installation, internetanslutning eller externa bibliotek behövs för att spela. Filen innehåller den kompilerade Blood-motorn. Allt tillstånd finns i minnet och återställs om du laddar om.

## Spela

- Börja som Aster och fördela arbetskraft mellan föda, material, forskning, välfärd och försvar. Prioriteterna normaliseras till 100 %. Du behöver inte ställa in varje säsong.
- Tryck på Nästa säsong eller Spela. Civilisationerna arbetar och väljer sedan själva en lokal handling. Du kan justera aggressivitet eller köa en diplomatisk order till nästa säsong.
- Klicka på en civilisation eller dess territorium för att följa den; Ta kontroll byter styre.
- Observera låter alla sju civilisationer, även din, fatta egna beslut.
- Byt kartlager för att hitta bördig mark, skog, malm eller vilt. Klicka Starta om med samma världsfrö för ett reproducerbart experiment; Slumpa planet skapar ett nytt frö.
- Följ populationsgrafen och loggen. Ingen förutbestämd vinst eller händelsekedja.

## Bygg själv

Simulationslogik och procedurgenerering ligger i main.blood. HTML/CSS/JavaScript innehåller endast presentation, kontroller, val av världsfrö, sparande av grafhistorik i minnet och WASM-kopplingen. Spelreglerna ligger i Blood.

Byggt med Blood 0.0.23. Blood är pre-alpha; nyare versioner kan kräva ändringar. Se https://blood-lang.org/ och dess installationsinstruktioner. För ombyggnad krävs Blood, Clang 16+, wasm-ld och Python 3 (Python används enbart för att bädda in WASM-filen).

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood test --engine vm
blood check
blood lint
./build.sh
node smoke.cjs
```

Mac kan använda sin vanliga webbläsare för den färdiga HTML-filen utan kompilator. Om bygget inte hittar wasm-ld måste du installera en kompatibel LLVM/LLD-version och lägga den i PATH. På macOS kan till exempel en LLVM-installation behövas utöver Apples verktyg.

## Status och begränsningar

Detta är en första sandlåda, inte ett färdigbalanserat strategispel. Befolkning och militär är aggregerade storheter; inga individuella människor, politiska partier, migration mellan civilisationer, teknologiträd eller nya civilisationer vid splittring har implementerats. Allians betyder här en hög ömsesidig relation som påverkar försvarsstyrka, inte ett formellt avtal. Handel omfördelar föda och malm mellan parterna och ökar teknisk kunskap; ingen valuta finns. Ekonomin bygger på förenklade, normaliserade enheter och har inget realistiskt anspråk. Ingen beständig sparfil ännu.

Se MODEL.md för modellens regler och konkreta experiment.
