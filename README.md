<p align="center">
  <a href="assets/origo-cover.png">
    <img src="assets/origo-cover.png" width="320" alt="ORIGO av Mamduh Halawa – en planet med lysande städer och handelsvägar">
  </a>
</p>

# ORIGO

Ett lokalt civilisationsspel i realtid av **[Mamduh Halawa](https://github.com/MamduhKod)** · [MIT](LICENSE)

Du leder ett av 2–16 samhällen på en slumpgenererad planet. Grupper i samhället vill påverka hur du styr och andra riken söker avtal eller kräver tribut. Det går att överleva genom att lämna ifrån sig mark och makt. Det går också att förlora styret medan civilisationen överlever.

## Spela utan installation

Ladda ner [ORIGO.html](https://github.com/MamduhKod/Origo/raw/refs/heads/experiment/foradling/ORIGO.html) och öppna filen i en modern webbläsare. Hela spelet finns i filen och går att spela offline.

### Från by till stormakt i 0.9.0

Din första värld börjar i Velora med 38 invånare. Klockan går även under samtal. Tryck på pausknappen om du behöver tänka. Under **Meny → Ny värld** kan du välja frö, antal samhällen, ditt folk, folkmängd, storleksskillnader, väder och naturresurser. Byar kan växa till riken och ett rike kan krympa till en by. Nya vyer blir tillgängliga med befolkning, handel och organisering.

I **Inrikespolitik** kan du bli kallad till lägesmöte, mandatförhandling, överläggning eller medling. Öppna kallelsen och läs dagordningen. Ställ en fråga, pröva förslaget eller gå därifrån. En avslutad diskussion lämnar en obesvarad motion på bordet. Pröva att fråga ”Minns ni beslutet?” efter ett avslag.

Öppna **Utrikespolitik** och välj en granne. Fråga ”Vill ni handla?” för att få ett konkret förslag om ni har något att byta. Resväg, erfarenhet och diplomati styr hur många månader det tar. Ett avtal du själv föreslår prövas när budet kommer fram. Det kan vara för sent då.

### Valfri lokal språkmodell

Spelet fungerar från början med lokala regler. Vill du pröva en modell, installera och starta [Ollama](https://ollama.com/download/mac). I Mac-paketet kan du öppna **ORIGO-LLM.command** bredvid appen. Den erbjuder att hämta `qwen3:0.6b` och öppnar spelet på `http://127.0.0.1:47839/`. Låt terminalfönstret vara öppet medan du spelar. Du kan också själv köra `ollama pull qwen3:0.6b`. Andra lokala modeller med stöd för strukturerade svar kan väljas.

Gå till **Meny → Lokal språkmodell → Hitta lokala modeller** och välj modellen. Valet gäller sessionen. Modellen får ett kort läge och upp till fyra tidigare utbyten med just den motparten. Den väljer en avsikt och formulerar en kort replik. Spelmotorn bestämmer villkoren, räknar och genomför åtgärder. Vid fel används de lokala reglerna. Startfilen kräver Perl och delar endast ut spelets HTML på datorns lokala adress. Appen, en nedladdad fil och webbläsarens lokala adress har separata sparplatser.

### Statsapparaten

Öppna **Statsapparat → Försörjning**. Pröva Utreda och Lägga motioner. På varje mandat syns organets kapacitet. Hela rikets marginal visar också vad samordning och minskad direktstyrning kostar. Jämför med en egen inspektion som under två säsonger ger dig lokala uppgifter och extra kapacitet. Inspektionen kostar ett beslut och en valutaenhet.

Lägesbilden visar vad du vet i dag. Utredarnas kompetens, anslag och arbetsbelastning styr precisionen. En myndighet kan utreda utan att själv avgöra några frågor. För att se dess särintressen kan du tillsätta en extern granskare eller göra en egen inspektion.

### Makt och förädling

Öppna **Politik** eller **Statsapparat**. Du börjar med hela styrningen. Ge ett organ egna befogenheter, ändra dess anslag eller självständighet och se hur din andel förändras. Ge en annan institution granskningsrätt och rikta tillsynen mot det första organet. Kartan visar samarbete, rivalitet och tillsyn. Datarummet följer ledningens makt över tid.

**Förädling** visar vad riket kan framställa av lokala och importerade råvaror. Forskning utvecklar nya kombinationer med olika produktivitet för mat, bostäder, teknik och försvar. Köp en färdig vara eller lär dig en metod. Efter erövringar finns chans att överta både produkter och kunnande. Ett index på 100 motsvarar grundmetoden. Kontrollera även nettot jämfört med en säsong i samma väder.

Versionen har en egen sparplats och läser äldre sparningar om de finns tillgängliga i samma lokala lagring.

### Rikets mål

Öppna **Rikets mål** på beslutsbordet. Jämför vad samma lager kan ge i mat, bostäder, teknik och försvar. Ett byte kostar 3 i din valuta och ett beslut. Välj **Bygg reserver** om du vill spara överskottet. Nästa produktionsmånad visar kortet vad som faktiskt tillkom och vilken vara som eventuellt saknades.

Prova **Säkra maten** i Aster med frö 144. Spela några säsonger och öppna **Statsapparat**. Följ hur behovet av verktyg förbinder odlarna med hantverkarna. Jämför med en omgång där samma verktyg går till försvaret.

**Sten** finns främst i höglänt mark. **Verktyg** smids av trä och malm. Båda kan bytas i handelsavtal. Det finns ett kartlager för sten och separata konton för alla fem varorna. Du börjar med **Håll gränsen** och kan ge ett stående uppdrag om handel och bosättning under **Omvärld**.

### Vyer

Välj **Karta** (1), **Utrikespolitik** (2), **Inrikespolitik** (3) eller **Datarum** (4). Esc stänger en dialog eller panel. **Meny → Klassisk vy** visar det tidigare gränssnittet. R öppnar den sökbara **regelboken**. Kameran och kartlagret följer med vid byten.

**Datarum** visar inkomster och utgifter per vara och valuta samt trender för samhälle, styre, ekonomi och arbete. Välj en rad och klicka på en punkt för att granska en period. Historiken följer med vid sparning. Äldre världar börjar föra bok vid inläsning.

Under **Ekonomi** ser du statens inkomster och utgifter i din valuta, inhemsk omsättning, export, import och handelsbalans. **Handel** visar lager och utlovade leveranser. **Finans** jämför kända valutakurser. **Grupper** visar utfall per insats och hur organ bidrar till beslutsramen.

**Ⅱ** pausar klockan. **▶** startar den igen. En månad tar 20, 10 eller 5 sekunder. Byt hastighet under körning. Det separata manuella steget gäller **Led vidare**.

### Verktyg i klassisk vy

- På **Mitt beslutsbord** får du motioner och förslag från grannarna. Öppna en motion för att se vem som driver den, kostnaden och vilka som kan förlora på den. Du kan avvakta tills tidsfristen löper ut.
- I **Statsapparat** kan du själv skapa organ med egna mandat. En grupp som får utredningsrätt kan bedöma motioner. Med beslutanderätt kan den också avgöra egna ärenden. Grupper kan föreslå en ny prioritering av material. Du avgör själv om målet ska ändras.
- Välj politiskt fokus och utforma mandat som avgör hur mycket makt du behåller. Prova **Led vidare** ett år i taget. Beslutstiden återhämtas varje säsong. **Krönika** visar utfallet och **Beslut och följder** bevarar de senaste politiska händelserna.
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
- [planet.js](planet.js) bygger startvärlden. [envoys.js](envoys.js) hanterar kallelser, minne och samtal. [atlas.js](atlas.js) visar kartans paneler.
- [craft.js](craft.js) och [workshop.js](workshop.js) sköter förädling, upptäckter och specialhandel.
- [authority.js](authority.js) beräknar maktfördelningen och visar maktkartan.
- [society.js](society.js) kopplar materialflöden till mål, intressen och gemensamma mandat.
- [state.js](state.js) hanterar organ, inre och yttre tryck, avtal, utbrytningar och sönderfall.
- [leadership.js](leadership.js) innehåller beslutsrummet och de politiska verktygen.
- [game.js](game.js) hanterar kontroller, krönika och jämförelser av simulerade utfall.
- [accounts.js](accounts.js) bokför förändringar och [reports.js](reports.js) visar historiken.
- [commerce.js](commerce.js), [clock.js](clock.js), [groups.js](groups.js) och [signals.js](signals.js) hanterar handel, tid, effektivitet och kartbesked.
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
node test-atlas.cjs
node test-world.cjs
node test-accounts.cjs
node test-cabinet.cjs
```

För ändringar enbart i webbklienten använder du `./build.sh --ui` med befintlig motor. Version 0.9.0 har sju verksamhetsområden. Grupper kan växa fram kring ett eller två av dessa områden. Mandat, kompetens, inflytande och beslut utvecklas under spelet. Upp till åtta nya riken kan bildas per värld. Invånare och arméer modelleras som kontinuerliga storheter.
