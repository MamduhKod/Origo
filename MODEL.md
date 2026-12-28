# ORIGO 0.3 · spelmodell

## En säsong

1. Varje rike bedömer behovet av föda, råvaror, kunskap, välfärd och försvar. Spelaren väljer en bestående målbild. De självstyrande rikena omprövar sin inriktning efter behov, temperament och hot.
2. Varje grupp samlar inflytande genom arbete, lokala behov och tidigare makt. Alla börjar utan fasta institutioner. En styrka på minst 0,16 ger en rådsplats och 1,6 gånger normal vikt i rådets fördelning av arbete. Platser kan förloras. Den starkaste gruppen omnämns som ledande. Gruppernas identiteter är fördefinierade, deras inflytande och sammansättning växer fram under spelets gång.
3. Delegering låter rådets prioriteringar och lokala behov väga mer. Centralstyrning håller politiken nära målet men ställer högre krav på förvaltning i stora riken. Omställningstakten beror på förvaltning, samhörighet, utbildning, territorium och delegation. Arbetsfördelningen närmar sig målet stegvis.
4. Tillgänglig arbetskraft, väder och mark bestämmer produktionen. Skog kan återhämta sig och malm är ändlig. Rekrytering, utbildning och välfärd konkurrerar om resurser. Brist, fördelning och inflation påverkar sammanhållningen som i sin tur påverkar tillväxt, mobilisering och styrets förmåga.
5. Initiativet roterar. Riken jämför nyttan av att vänta, expandera, handla eller anfalla. En direkt order ersätter spelarens automatiska val första säsongen. Håll gränsen fortsätter tills en annan order väljs. Sändebud kostar fyra trä. Handel kostar två trä per part även vid avslag. Bosättning kräver åtta trä och fem föda. Ett anfall kräver åtta föda och minst fyra soldater. Försvarare får hjälp av nära vänner. Handel och aggression kan påverka tredje part.
6. Handel jämför skillnader i tillgång per invånare. Köparen betalar i önskad valuta så långt saldot räcker och sedan i sin egen. Byteshandel använder föda eller malm. Reservläget använder först den största tillgängliga utländska reserven räknad i varukorgar. Pengar flyttas mellan saldon. Utgivning ökar både penningmängden och utgivarens saldo.
7. Efterfrågan påverkas av export och faktureringsvaluta. Priserna närmar sig ett mål baserat på penningmängd, produktion och efterfrågan. Växelkursen beror även på samhörigheten. Modellen saknar privata banker och orderbok. Nyutgivning kan tillfälligt öka arbetsinsatsen. Inflation kan senare försvaga styret.
8. Splittrade riken kan förlora mark. Riken utan land eller med färre än två invånare upplöses. Relationer avtar gradvis. Det finns inget manus eller förutbestämt slutår.

## Information och återkoppling

Närhet och teknik ger kännedom om grannar. Lokalt synfält ger detaljer om mark. Vid relation minst 0,55 delas uppgifter. Vid högst −0,42 visas ett intervall för armén och underrättelser om territoriet. Observatörsläget visar hela världen. Begränsningen gäller spelarens vy i den lokala appen.

Prognosen simulerar en kopia med normalt väder. Efter ett steg simuleras varje säsongs inhemska fas om från dess faktiska startläge med samma väder. När inriktning, styrform, utgivning eller resursuttag ändras används föregående politik som jämförelse. Annars används Balans med övrig politik oförändrad. Skillnader summeras. Framtida följdeffekter, utlandsorder och ändrat handelsbeteende ingår inte. Skördeskillnaden avser produktion före förbrukning och lagertak.

## Data mellan Blood och klienten

Två exporter använder Float64Array med pekare och antal element. init_world tar frö, terräng, riken och relationer. advance_world tar dessutom säsong, spelarindex, mål, kommando, inställningar och en händelsebuffert. Spelare 16 ger självstyre åt alla.

- Terrängen har 112 × 72 rutor med åtta fält vardera. Biotop, föda, skog, malm, vilt, ägare plus ett, höjd och fukt.
- Riken har 16 rader à 64 fält. 0–11 är befolkning, föda, trä, malm, samhörighet, rättvisa, teknik, armé, utbildning, aggression, huvudort och yta. 20 är förvaltning. 21–25 är arbete, 26–30 inflytande. 31–35 är penningmängd, prisindex, växelkurs, inflation och total export. 36–42 är delegering, överensstämmelse, omställningstakt, autonomipreferens, produktionsindex, skydd och utgivning. 43–47 är markresurser, skörd och efterfrågan. 48–63 är saldon per valuta.
- Relationerna är en symmetrisk matris på 16 × 16. Händelsebufferten har 16 rader à 64 värden. Varje rad innehåller aktörens handling, mål och utfall samt uppgifter för rapporten.
- Inställning 0–4 är politiska vikter. 5–11 styr aggressivitet, öppna handelsförslag, delegering, utgivning, skydd, betalningssätt och automatiska anfall. I kommando 9 används plats 6 för observerat väder.
- Kommando 0 är automatiskt val, 1 handel, 2 angrepp, 3 sändebud, 4 bosättning och 5 avvakta. 6–9 kör enbart den inhemska fasen på klientens kopia vid svagt, normalt, gynnsamt eller angivet väder.
