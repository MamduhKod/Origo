# ORIGO

Ett turbaserat civilisationsspel av **[Mamduh Halawa](https://github.com/MamduhKod)** · [MIT](LICENSE)

Du leder ett av sexton riken på en slumpgenererad planet. Grupper i samhället vill påverka hur du styr och andra riken söker avtal eller kräver tribut. Det går att överleva genom att lämna ifrån sig mark och makt. Det går också att förlora styret medan civilisationen överlever.

## Spela utan installation

Ladda ner [ORIGO.html](https://github.com/MamduhKod/Origo/raw/refs/heads/main/ORIGO.html) och öppna filen i en modern webbläsare. Hela spelet finns i filen och går att spela offline.

### Vyer i 0.4.1

Välj **Karta** (1), **Översikt** (2) eller **Politik** (3). Hörnknappen växlar mellan en enskild vy och översikten. Esc stänger en dialog eller återgår till översikten. R öppnar den sökbara **regelboken**. Kameran och kartlagret följer med vid byten. Spelregler och sparformat är oförändrade sedan 0.4.0.

### Din första mandatperiod

- I **Beslutsrum** får du motioner och förslag från grannarna. Öppna en motion för att se vem som driver den, kostnaden och vilka som kan förlora på den. Du kan avvakta tills tidsfristen löper ut.
- I **Statsapparat** kan du själv skapa organ med egna mandat. Ge Akademin utredningsrätt och se hur den bedömer en motion. Med beslutanderätt kan den också avgöra sina egna ärenden.
- Välj politiskt fokus och hur mycket av arbetsfördelningen du vill styra centralt. Prova **Led vidare** ett år i taget. Beslutstiden återhämtas varje säsong. **Krönika** visar utfallet och **Beslut och följder** bevarar de senaste politiska händelserna.
- I **Omvärld** kan du förhandla, skicka spanare, erbjuda skydd mot tribut eller anfalla över en gemensam gräns. Gröna linjer på kartan visar avtal och korallfärgade visar tribut. Under **Ekonomi** finns egna valutor, reserver och uttag av råvaror.
- **Rikets tillstånd** visar förtroende, överbelastning och risken för sönderfall. Du kan dela ut nödhjälp, demonstrera styrka eller låta en provins gå sin egen väg. Utropstecken visar hotade områden.
- **Observera** låter alla riken fatta egna beslut. Se hur samma frö utvecklas under andra ledare eller välj en annan civilisation. **Ny värld** skapar en ny karta eller återskapar ett utgångsläge.

Spara manuellt i samma app eller webbläsare och öppna filen på samma plats. Beslut, organ, avtal och politisk historik följer med. Säsongsrapporterna finns bara under pågående session. Om sparplatsen är tom kan spelet läsa ett lokalt 0.3-spel där det är åtkomligt. Då skapas de nya politiska strukturerna vid inläsning.

## Mac-app

Appen använder AppKit och WebKit. En lokal Mac med macOS 13 eller senare och Xcodes kommandoradsverktyg kan bygga den fristående appen från den medföljande spelfilen.

```sh
./mac/build.sh
open dist/ORIGO.app
```

Bygget använder en lokal ad hoc-signatur. Det är inte notariserat av Apple. Webbläsarversionen innehåller samma spel.

## Utveckling

- [main.blood](main.blood) kör ekonomi, kompetens, kultur, befolkning och territoriell konkurrens via WebAssembly. Se [MODEL.md](MODEL.md) för spelregler och gränssnitt.
- [state.js](state.js) hanterar organ, inre och yttre tryck, avtal, utbrytningar och sönderfall.
- [leadership.js](leadership.js) innehåller beslutsrummet och de politiska verktygen.
- [game.js](game.js) hanterar kontroller, krönika och jämförelser av simulerade utfall.
- [views.js](views.js) styr vyerna och [rules.js](rules.js) innehåller regelboken.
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
node test-world.cjs
```

För ändringar enbart i webbklienten använder du `./build.sh --ui` med befintlig motor. Version 0.4.1 använder sju fördefinierade områden för fraktioner och organ. Deras mandat, kompetens, inflytande och beslut utvecklas under spelet. Upp till åtta nya riken kan bildas per värld. Invånare och arméer modelleras som kontinuerliga storheter.
