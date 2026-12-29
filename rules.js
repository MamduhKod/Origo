const chapters = [
  [
    "Vyer och tid",
    [
      [
        "Spelvyer",
        "Växla mellan karta, utrikespolitik, inrikespolitik och datarum med 1, 2, 3 och 4. Esc stänger en dialog eller panel. Meny → Klassisk vy visar alla reglage. R öppnar regelboken.",
      ],
      [
        "Tid",
        "Ett år har fyra säsonger. Led vidare går fram den valda tiden. Mellanslag fungerar från spelplanen. Med ▶ går klockan en månad i taget. Långsam tar 20 sekunder, Medium 10 och Snabb 5. Byt hastighet under spelets gång. Klockan fortsätter under möten och beslut. Pausa med Ⅱ eller mellanslag på kartan.",
      ],
      [
        "Från by till rike",
        "Under Meny → Ny värld väljer du 2–16 samhällen, ditt folk, storlekar, väder och resurser. Folkmängd, mark, verksamhet och organ avgör om ditt samhälle räknas som by, bygd, rike eller stormakt. Det kan också krympa. Fler verktyg syns när samhället växer.",
      ],
      [
        "Kallelser och möten",
        "Inrikespolitik visar kallelser från grupper. Behov kan leda till lägesmöten, motioner till överläggningar eller mandatförhandlingar och rivalitet till medling. En fråga kostar ett beslut och en valutaenhet. En motion ligger kvar om du lämnar mötet utan beslut. Fråga vad gruppen minns för att följa upp ett besked.",
      ],
      [
        "Bud och förhandling",
        "Välj en kontakt i Utrikespolitik. Avstånd, diplomati, avtal och relationer påverkar svarstiden. Du kan ha ett bud på väg till varje granne. Hot kan stänga samtalet i 18 månader. Kontakter ökar erfarenheten. Ett formellt bytesförslag prövas mot aktuella lager när budet når fram.",
      ],
      [
        "Samtalsmotor",
        "Lokala regler används från början. Meny → Lokal språkmodell låter dig välja en installerad Ollama-modell för samtalet. Den tolkar frågan och kan ge en egen replik. Spelet avgör om en motion läggs fram eller en affär blir av.",
      ],
      [
        "Kartan",
        "Dra för att förflytta dig. Zooma med + och − eller håll Ctrl eller ⌘ och rulla. Hem centrerar kartan. Ljusa områden i ett resurslager har rikare tillgångar. Plus och minus visar vunnen och förlorad mark. Klicka på ett kartbesked för att centrera händelsen. Pilarna bläddrar mellan händelser.",
      ],
      [
        "Observatör",
        "När du observerar fattar alla riken egna beslut och hela kartan blir synlig. Du kan ta över ett annat rike. Byte av styre tömmer krönikan.",
      ],
      [
        "Sparplats",
        "Spelet sparas lokalt i samma app eller webbläsare. Beslut, avtal och politisk historik följer med. Krönikans säsongsrapporter gäller sessionen. Även samtal sparas. Äldre världar kan läsas från samma sparplats.",
      ],
    ],
  ],
  [
    "Datarum och bokföring",
    [
      [
        "Perioder",
        "Spelåret går från mars till februari. Varje säsong har tre bokföringsmånader. Först betalas förvaltningen. Sedan följer produktion, förbrukning, penningutgivning och skatt. Sist kommer handel, konflikter och förändringar i riket. Beslut gäller vid nästa berörda fas.",
      ],
      [
        "Inkomster och utgifter",
        "Varje vara och valuta har ett eget konto. Välj en rad för att se var tillskotten kom ifrån och vad som förbrukades. Förluster över lagertaket ingår i utgifterna. Beloppen avrundas efter summering.",
      ],
      [
        "Trender",
        "Klicka på en punkt för att se perioden. Diamanter markerar dina beslut. Streckade punkter gäller delperioder. Förändringar i andelar visas i procentenheter (pe). Jämförelsen med i fjol använder samma månader.",
      ],
      [
        "Historik",
        "Datarummet sparar upp till 60 spelår för det rike du följer. När du byter rike eller läser in en äldre värld utan bokföring börjar en ny serie.",
      ],
    ],
  ],
  [
    "Politik och genomförande",
    [
      [
        "Inriktning",
        "Fokus anger hur arbetskraften ska fördelas och gäller tills du ändrar det. Mer arbete på ett område lämnar mindre till de andra. Utbildning, rättvisa och samhörighet hjälper förvaltningen. Teknisk utveckling kräver utbildning, trä och malm.",
      ],
      [
        "Maktkartan",
        "Under Politik eller Statsapparat syns din andel av styrningen i mitten. Du styr betyder att ett område ligger direkt under dig. Grupp har ännu inget mandat. Välj ett område för att se medlemmar, relationer och befogenheter.",
      ],
      [
        "Centralisering",
        "Din andel anger hur tungt din inriktning väger i arbetsfördelningen. Resten styrs av lokala behov och institutionernas inflytande. Den faktiska omställningen tar tid. Rätt att fatta beslut, stoppa lagbrott och rösta om lagar följer respektive mandat.",
      ],
      [
        "Förskjutning av makt",
        "Mandat, självständighet, anslag och kompetens ger ett organ tyngd. Betalningsproblem försvagar det. Samarbete förstärker parternas inflytande och rivalitet försvagar det. Grundlagar kan förhindra att makt återtas ensidigt. En kraftig omsvängning kan kosta förtroende.",
      ],
      [
        "Riktad tillsyn",
        "Ge ett organ rätt att granska och välj vem det ska ha tillsyn över. Granskarens förmåga och självständighet minskar den andras inflytande och risken för särintressen. Tillsynen flyttar inga formella mandat. Öppna ett organ för att se vem som granskar vem.",
      ],
      [
        "Kultur",
        "Erfarenhet höjer kompetensen. Vanor förändras över längre tid. Ett mål som ligger långt från det invanda tar längre tid att genomföra och kan kosta förtroende.",
      ],
      [
        "Rapporten",
        "Den direkta effekten jämförs med föregående politik efter en ändring, annars med Balans. Varje säsong räknas om med samma väder och startläge. Utrikesbeslut och långsiktiga följder ingår inte. Uppföljningen av en satsning visar däremot hela utvecklingen under perioden.",
      ],
    ],
  ],
  [
    "Beslut, fraktioner och mandat",
    [
      [
        "Beslutstid",
        "Ett eget besked, ett nytt organ eller en lagändring tar ett beslut. En ny ram på 1–8 beslut sätts var tredje månad. Byte av inriktning, mandat, ekonomisk politik och nya order tar också ett beslut. Oanvända beslut förs inte vidare. Pågående politik kräver inga nya besked.",
      ],
      [
        "Motioner",
        "Grupper driver egna intressen. Behov, tidigare aktivitet och initiativrätt påverkar vilka motioner som når dig. Avslag och uteblivna svar minskar stödet hos avsändaren. En hel satsning gäller i åtta säsonger och en halv i fyra.",
      ],
      [
        "Gruppernas effektivitet",
        "För de fem produktionsområdena visas utfall per arbetare. Handel mäts i exportvärde per affär och rättskipning i granskningsstyrka per satsad valutaenhet. Ett organ med rätt att utreda eller föreslå bidrar till nästa beslutsram. Kompetens, anslag, tillit, särintressen och arbetsbelastning påverkar beredningen.",
      ],
      [
        "Kapacitet",
        "Kapacitet mäts i normala ärenden per säsong. Ledningen arbetar bättre när utbildningen och förvaltningen stärks och arbetet följer invanda rutiner. Varje organ kräver samordning och pengar. Vid överbelastning går genomförandet långsammare och 35 % av överskottet följer med till nästa säsong.",
      ],
      [
        "Mandat och makt",
        "Siffran på varje mandat är organets eget bidrag. Rikets lediga kapacitet tar även hänsyn till ledningens minskade inflytande och arbetet med att samordna organen. Mer självständighet underlättar verkställighet och lärande men ger särintressen större spelrum. Tillsyn och lagstiftning ger inga extra ärenden.",
      ],
      [
        "Insyn och egna inspektioner",
        "Utan underlag är lokala behov, lojalitet och produktionsprognoser okända. Utredare ger insyn inom sina områden. Under 15 av 100 saknas underlag. Från 90 visas aktuella index utan intervall. Vädret är alltid osäkert. Särintressen kräver riktad tillsyn eller egen inspektion. Redovisade lager och historiska utfall är kända.",
      ],
      [
        "Direktstyre",
        "En egen inspektion kostar ett beslut och en valutaenhet. I två säsonger får du minst 85 i insyn på ett område och ledningen hanterar fem extra ärenden per säsong. En ny inspektion ersätter den gamla. Riket kan också anlita utredare utan att ge dem beslutsrätt.",
      ],
      [
        "Beredning och beslut",
        "Utredare och initiativtagare ger beredningspoäng. De läggs till 2,7 och förvaltningens index delat med 100. Överbelastning kan kosta upp till två poäng. Summan avrundas till närmaste heltal och ger 1–8 beslut. Prognosen utgår från dagens läge. Den nya ramen sätts vid säsongsskiftet.",
      ],
      [
        "Utreda och lägga motioner",
        "Utredare ger underlag och bättre underrättelser. Särintressen kan färga analysen. Initiativrätt ger gruppens motioner företräde.",
      ],
      [
        "Verkställa och besluta",
        "Verkställighet stärker kapaciteten och påverkar arbetsfördelningen. Beslutsrätt låter organet avgöra egna motioner efter två säsonger. Organ med beslutsrätt inom handel kan även ingå varuavtal. Bara du kan byta ditt rikes materialmål.",
      ],
      [
        "Granska och stifta lag",
        "Granskare kan stoppa grundlagsbrott. Kompetens, anslag och självständighet påverkar deras styrka. Lagstiftande organ röstar om ändringar och kan driva egna lagförslag. Utan sådana organ stiftar ledaren själv lag.",
      ],
    ],
  ],
  [
    "Förädling och upptäckter",
    [
      [
        "Råvaror",
        "Jordmån, fukt och växtlighet styr utbudet av lin, lera, salt och örter. Varje rike kan undersöka kombinationer med råvaror det har i lager. Andra riken börjar med en egen specialitet när de har förutsättningar för det.",
      ],
      [
        "Forskning",
        "Utbildning, faktisk forskning, övning och institutionell kompetens driver upptäckter. Vid 100 procent provas lokala kombinationer. Tidigare metoder med gemensamma insatsvaror kan förbättra resultatet. Ett extra anslag gäller i fyra säsonger.",
      ],
      [
        "Produktivitetsindex",
        "100 motsvarar grundmetodens direkta utfall för en sats. Index 150 ger 50 procent mer per sats före kostnader och begränsningar. Automatiken väljer ett användbart alternativ efter lager, arbetstid och utbyte. För övriga satser används grundmetoden. Jämförelsen i Förädling visar nettoskillnaden i målindikatorn vid samma väder.",
      ],
      [
        "Varor, redskap och tjänster",
        "En tillverkad vara eller ett redskap kan sparas och förbrukas per sats. Tjänster utförs på plats. De kräver mer arbete och påverkas av utbildning och förvaltning. Under Bygg reserver kan du välja en vara för lagerproduktion.",
      ],
      [
        "Handel och erövring",
        "En köpt vara kan användas direkt. En metod låter dig tillverka den om du får tag på insatsvarorna. Specialhandel sker direkt i köparens valuta. Köparen betalar ur statskassan och säljaren får valutareserver. Efter ett lyckat anfall kan ett rike ta en del av ett lager och ibland lära sig en metod. Utbildning förbättrar chansen.",
      ],
    ],
  ],
  [
    "Rikets mål och material",
    [
      [
        "Prioritering",
        "Rikets mål styr hur material används. Bytet kostar ett beslut och 3 i egen valuta. Målet gäller tills du byter. Stapeln visar aktuellt utfall mot ett riktvärde som sätts vid bytet. Fokus styr hur många som arbetar inom varje område.",
      ],
      [
        "Prognos och utfall",
        "Prognosen räknar på nuvarande lager och normalt väder. Nästa produktionsmånad visar kortet vad satsningen tillförde, före annan förbrukning och förluster. Högst 1,4 satser per 100 invånare används varje säsong. Brist på ett material minskar hela insatsen.",
      ],
      [
        "Från mark till verktyg",
        "Sten bryts främst i höglänt mark. Smedjor förädlar ett trä och en malm till ett verktyg. Vid 24 sten eller 10 verktyg per 100 invånare pausas respektive produktion. Verktyg kan sparas eller användas direkt.",
      ],
      [
        "Recept",
        "Två trä och ett verktyg ger tre föda. Ett trä och två sten ger upp till 0,55 nya invånare beroende på hunger. En malm och ett verktyg ger teknik i proportion till utbildningen och omvänt till folkmängden. Två sten och ett verktyg ger upp till 0,42 soldater. Armén begränsas till en fjärdedel av befolkningen.",
      ],
      [
        "Material och makt",
        "Återkommande arbete och gemensamma behov kan förena grupper. Ett organ med två medlemsgrupper får mandat över båda områdena, en gemensam driftkostnad och en röst. Utan formellt mandat kan samarbetet upplösas. Grupper kan också begära att du byter mål.",
      ],
    ],
  ],
  [
    "Försörjning och ekonomi",
    [
      [
        "Statskassan",
        "Skatter och nya pengar fyller kassan. Staten betalar politiska satsningar, löner, organ och expeditioner i egen valuta. Pengarna går till invånarna. Kassan ingår i rikets totala saldo. Varor används i produktion, försörjning och handel.",
      ],
      [
        "Skatt och efterfrågan",
        "Du kan beskatta inhemsk omsättning med 12, 18 eller 26 %. Högre skatt minskar arbetsinsatsen. Inhemsk användning och export ökar efterfrågan på valutan. Utrikeshandel värderas i varukorgar. Föda värderas till 1, sten till 1,5, trä till 2, malm till 3 och verktyg till 6. Andra rikens intresse för ett avtal beror också på vad de har i lager och vad de prioriterar.",
      ],
      [
        "Finans",
        "Kursen visar hur mycket utländsk valuta du får för en egen enhet. Den räknas om vid säsongens slut. Du ser bara riken du känner till och inga kurser från tiden före kontakt.",
      ],
      [
        "Lager",
        "En säsongs mat motsvarar invånarnas behov utan ny skörd. Mat används också för välfärd och rekrytering. Matlagret rymmer ungefär tio säsonger.",
      ],
      [
        "Mark",
        "Skydd minskar uttaget av råvaror. Skog kan återhämta sig. Malm är ändlig. Kartan visar lokala tillgångar och Ekonomi sammanfattar hela rikets reserver.",
      ],
      [
        "Valuta",
        "Varje rike har egna pengar. Export och fakturering ökar efterfrågan. Nyutgivning kan öka arbetsinsatsen men även ge inflation, sämre köpkraft och lägre förtroende.",
      ],
      [
        "Betalning",
        "Enskild handel omfattar föda, trä och malm och använder vald valuta. I avtal kan du byta alla fem varorna. När köparen saknar den betalas återstoden med köparens pengar. Reservläget använder först den största utländska reserven. Byteshandel använder föda eller malm.",
      ],
    ],
  ],
  [
    "Grannar, handel och krig",
    [
      [
        "Insyn",
        "Nära områden ger säkrare uppgifter. Teknik vidgar räckvidden. Nära allierade delar information. För fiender och riken under spaning visas uppskattad militär styrka. En styrkedemonstration kan vilseleda andra.",
      ],
      [
        "Avtal",
        "Avtal byter varor i fyra säsonger. Första leveransen sker i nästa omvärldsfas. Om någon inte kan leverera uteblir båda leveranserna och relationen försämras. Två missar avslutar avtalet. Grönt på kartan visar handel och korall visar tribut.",
      ],
      [
        "Order",
        "Du börjar med Håll gränsen. En direkt order gäller en säsong, sedan återgår riket till Håll gränsen. Delegerad expansion söker handel och ledig mark tills du ändrar ordern. Du måste själv beordra anfall när du styr.",
      ],
      [
        "Konflikt",
        "Anfall kräver gemensam landgräns. Berg och nära vänner stärker försvaret. Krig kan kosta liv och försämra relationer med andra riken. Även handel kan väcka motstånd hos en handelspartners fiender.",
      ],
      [
        "Tribut",
        "Beskyddaren tar emot trä och bidrar till försvaret. Vasallen får inte inleda krig. Att bryta avtalet skärper konflikten.",
      ],
    ],
  ],
  [
    "Oro och sammanbrott",
    [
      [
        "Förtroende",
        "Rättvisa, fungerande försörjning och stöd hos fraktionerna stärker styret. Förlorad mark, matbrist och överbelastning kan driva invånare att lämna landet.",
      ],
      [
        "Självständighet",
        "Utropstecken visar hotade provinser. En provins som lämnar tar med sig mark, invånare och reserver. En fredlig delning ger en vänlig granne. När alla åtta nya riken har bildats kan fler provinser gå till grannar eller skingras.",
      ],
      [
        "Styrets fall",
        "Långvarigt svagt stöd kan leda till avsättning även om riket överlever. Om förvaltning, samhörighet och försörjning eller försvar sviktar samtidigt kan samhället upplösas. En mäktig beskyddare kan då ta över.",
      ],
    ],
  ],
];
function guide() {
  modal(
    "Regelbok",
    '<div class="rulebook"><input type="search" aria-label="Sök i regelboken" placeholder="Sök i regelboken" id="ruleSearch">' +
      chapters
        .map(
          ([title, entries]) =>
            "<details><summary>" +
            title +
            "</summary>" +
            entries
              .map(([key, text]) => "<article><b>" + key + "</b><p>" + text + "</p></article>")
              .join("") +
            "</details>",
        )
        .join("") +
      '<p id="noMatch" hidden>Inga träffar.</p></div>',
  );
  const box = $("ruleSearch");
  box.focus();
  box.oninput = () => {
    const q = box.value.trim().toLocaleLowerCase("sv");
    let found = false;
    for (const group of $("body").querySelectorAll("details")) {
      const title = group.querySelector("summary").textContent.toLocaleLowerCase("sv").includes(q);
      for (const a of group.querySelectorAll("article"))
        a.hidden = !title && !a.textContent.toLocaleLowerCase("sv").includes(q);
      group.hidden = !group.querySelector("article:not([hidden])");
      group.open = !!q && !group.hidden;
      if (!group.hidden) found = true;
    }
    $("noMatch").hidden = found;
  };
}
