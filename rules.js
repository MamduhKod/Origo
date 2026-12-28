const chapters = [
  [
    "Vyer och tid",
    [
      [
        "Spelvyer",
        "Växla mellan karta, översikt, politik och datarum med 1, 2, 3 och 4. Hörnknappen förstorar en panel. Esc stänger en dialog eller återgår till översikten. R öppnar regelboken.",
      ],
      [
        "Tid",
        "Ett år har fyra säsonger. Led vidare går fram den valda tiden. Mellanslag fungerar från spelplanen. Med ▶ går klockan en månad i taget. Långsam tar 20 sekunder, Medium 10 och Snabb 5. Byt hastighet under spelets gång. Spelet pausar vid varningar, öppna dialoger och när du lämnar fliken.",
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
        "Spelet sparas lokalt i samma app eller webbläsare. Beslut, avtal och politisk historik följer med. Krönikans säsongsrapporter gäller sessionen. En tom sparplats kan läsa en tidigare lokal 0.3-värld.",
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
        "Centralstyrt",
        "Dina mål väger tyngst. Ett litet rike ställer om snabbt. Stora avstånd och många ärenden kan bromsa en central ledning.",
      ],
      [
        "Delat och delegerat",
        "Delat styre väger dina mål mot lokala behov. Vid delegering får grupper med inflytande större genomslag. Det kan underlätta samordning i stora riken.",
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
        "Ett eget besked, ett nytt organ eller en lagändring tar ett beslut. En ny ram på 1–8 beslut sätts var tredje månad. Byte av inriktning, styrform, ekonomisk politik och nya order tar också ett beslut. Oanvända beslut förs inte vidare. Pågående politik kräver inga nya besked.",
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
        "Befolkning, territorium, omvärldskontakter och avtal skapar arbete. Varje organ kostar pengar och tar tid att samordna. Kompetenta organ kan avlasta ledningen. Obetalda kostnader försvagar dem.",
      ],
      [
        "Utreda och lägga motioner",
        "Utredare ger underlag och bättre underrättelser. Särintressen kan färga analysen. Initiativrätt ger gruppens motioner företräde.",
      ],
      [
        "Verkställa och besluta",
        "Verkställighet stärker kapaciteten och påverkar arbetsfördelningen. Beslutsrätt låter organet avgöra egna motioner efter två säsonger. Handelskammaren kan även ingå varuavtal.",
      ],
      [
        "Granska och stifta lag",
        "Granskare kan stoppa grundlagsbrott. Kompetens, anslag och självständighet påverkar deras styrka. Lagstiftande organ röstar om ändringar och kan driva egna lagförslag. Utan sådana organ stiftar ledaren själv lag.",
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
        "Du kan beskatta inhemsk omsättning med 12, 18 eller 26 %. Högre skatt minskar arbetsinsatsen. Inhemsk användning och export ökar efterfrågan på valutan. Utrikeshandel värderas i varukorgar. Föda räknas som en varukorg per enhet, trä och malm som två.",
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
        "Enskild handel använder vald valuta. När köparen saknar den betalas återstoden med köparens pengar. Reservläget använder först den största utländska reserven. Byteshandel använder föda eller malm.",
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
        "En order genomförs första säsongen. Vid fredlig expansion söker riket handel och ledig mark. Håll gränsen stoppar egna initiativ. Du måste själv beordra anfall när du styr.",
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
