// The desk shows the most time-sensitive decisions. Details stay in the dossiers.
const programHelp = [
  "Odlare lär ut effektivare metoder. Skördarna förbättras, men industrin tappar inflytande.",
  "Bättre verktyg ökar utvinningen och tömmer fyndigheterna snabbare. Odlarna protesterar.",
  "Nya lärare stärker forskningen. Officerarna vill ha resurserna till försvaret.",
  "Mat delas ut direkt. Samhörighet och rättvisa ökar, men armén får mindre stöd.",
  "Nya soldater mobiliseras. Byalagen oroar sig för minskad arbetskraft.",
  "Sänd köpmän till alla kända grannar. Relationerna förbättras och handelsaktiviteten stiger.",
  "Inrätta oberoende granskning och försök freda matlagren i grundlag. Domstolen kräver löpande finansiering.",
];
const severity = (x) => (x < 0.26 ? "Låg" : x < 0.52 ? "Måttlig" : x < 0.76 ? "Hög" : "Mycket hög"),
  section = (title, body) => '<div class="section"><h3>' + title + "</h3>" + body + "</div>",
  bar = (x, warning = false) =>
    '<div class="bar"><i style="width:' +
    unit(x) * 100 +
    "%;background:" +
    (warning ? "var(--red)" : "var(--gold)") +
    '"></i></div>',
  tiny = (s) => '<p class="tiny">' + s + "</p>",
  panelNote = (s) => '<div class="block">' + s + "</div>",
  choice = (id, label, arr, val) =>
    "<label>" + label + '<select id="' + id + '">' + options(arr, val) + "</select></label>",
  officeCount = (g) => g.bodies.filter(Boolean).length;
function regime(i) {
  let g = states[i],
    count = officeCount(g),
    v = topics.filter((j) => active(i, j, 3));
  if (g.patron >= 0) return "Vasall under " + names[g.patron];
  if (!count) return "Personligt styre";
  if (g.court > 0.25 && g.laws.some(Boolean) && v.length) return "Konstitutionellt rådsstyre";
  if (g.court > 0.25 && g.laws.some(Boolean)) return "Lagbundet styre";
  if (v.length === 1) return "Maktcentrum · " + offices[v[0]];
  return v.length ? "Rådsstyre" : "Rådgivande förvaltning";
}
function warning() {
  const g = current();
  if (g.rebellion) return "Ledningen hotas av uppror";
  if (g.fracture) return "Provinser hotar att lämna riket";
  if (g.patron >= 0) return "Tribut till " + names[g.patron];
  if (g.paid < 0.8) return "Organ saknar finansiering";
  if (mine(72) > 0.2) return "Förvaltningen är överbelastad";
  if (mine(76) > 0.44) return "Grannarna ser vår svaghet";
  if (g.unrest > 0.27) return "Invånare söker sig bort";
  return "";
}
function sourceName(i, j) {
  return active(i, j, 1) ? offices[j] : factions[j];
}
function leadership(focus, look, orderTxt) {
  let g = current(),
    free = Math.floor(g.attention),
    n = officeCount(g);
  if ((!alive(me) || g.ousted) && !watch)
    return (
      '<div class="eyebrow">Slutet på ditt styre</div><h2>' +
      (g.ousted ? "Du har avsatts" : "Riket har fallit") +
      "</h2><p>" +
      esc(g.history[0]?.[1] || "") +
      "</p>" +
      row("Största befolkning", num(g.peak)) +
      row("Tid som rike", num((turn - g.born) / 4, 1) + " år") +
      btn("history", "Följ förloppet", "wide") +
      btn("observe", "Se världen efteråt", "wide") +
      btn("world", "Ny värld", "wide gold")
    );
  if (watch)
    return (
      '<div class="eyebrow">Observatör</div><h2>' +
      ids.filter(alive).length +
      " självstyrande riken</h2><p>Välj ett rike på kartan för att se dess styre eller ta över.</p>" +
      btn("neighbors", "Se alla riken", "wide") +
      btn("watch", "Återta styret", "wide") +
      btn("loop", running ? "Pausa" : "Kör automatiskt", "wide")
    );
  let cases = [
    ...g.motions.map((m, z) => [
      m.end,
      item(
        "motion:" + z,
        motionTitle(me, m),
        sourceName(me, m.j) + " · " + (m.end - turn) + " säs. kvar",
      ),
    ]),
    ...g.offers.map((o, z) => [
      o.end,
      item(
        "offer:" + z,
        o.kind ? "Krav på tribut" : "Avtal med " + names[o.a],
        o.kind
          ? names[o.a] + " erbjuder beskydd"
          : "Vi får " + goods[o.x] + " mot " + goods[o.y] + " · " + (o.end - turn) + " säs. kvar",
      ),
    ]),
  ].sort((a, b) => a[0] - b[0]);
  return (
    '<div class="row"><div class="eyebrow m0">Beslutsrum</div>' +
    btn("attention", "Beslut " + free + " / " + g.limit, "compact") +
    "</div>" +
    (warning() ? btn("stability", "⚠ " + warning() + "  ›", "alarm wide") : "") +
    '<div class="cases">' +
    (cases.map((x) => x[1]).join("") ||
      "<p>Inga öppna ärenden. Låt tiden gå eller se över ditt styre.</p>") +
    "</div>" +
    '<div class="section"><div class="row"><div class="eyebrow m0">Din politik</div>' +
    btn("policy", "Byt fokus", "compact") +
    "</div><h2>" +
    focus[0] +
    "</h2>" +
    '<div class="seg">' +
    forms.map((s, i) => btn("rule:" + i, s, policy.rule === i ? "active" : "")).join("") +
    "</div>" +
    "<p>" +
    look +
    "</p>" +
    (order > 0 && order < 5
      ? '<p class="notice">' + orderTxt + " " + btn("auto", "Ångra", "link") + "</p>"
      : "") +
    "</div>" +
    '<div class="section controls">' +
    item("council", "Statsapparat", regime(me) + " · " + n + " organ") +
    item(
      "stability",
      "Rikets tillstånd",
      "Förtroende " + pct(g.confidence) + " · " + (g.unrest > 0.25 ? "Oro i landet" : "Lugnt i landet"),
    ) +
    item(
      "neighbors",
      "Omvärld",
      orderTxt + " · " + known.filter((i) => i !== me).length + " kontakter",
    ) +
    item(
      "financeView",
      "Ekonomi",
      coins[me] + " · " + (mine(34) > 0.012 ? "Priserna stiger" : issues[policy.issue]),
    ) +
    "</div>" +
    '<div class="row">' +
    btn("loop", running ? "Pausa" : "Kör till nästa varning", "compact") +
    btn("watch", "Observera", "link") +
    "</div>"
  );
}
function describeNeed(j) {
  const g = current();
  return [
    "Maten räcker i " + num(seasons(c.slice(me * 96, me * 96 + 96)), 1) + " säsonger utan skörd.",
    "Vi har " + num(mine(2)) + " trä och " + num(mine(3)) + " malm för " + num(mine(0)) + " invånare.",
    "Utbildningsnivån är " + pct(mine(8)) + ". Teknik kräver utbildning, trä och malm.",
    "Rättvisan ligger på " + pct(mine(5)) + " och samhörigheten på " + pct(mine(4)) + ".",
    "Gränstrycket bedöms som " +
      severity(needs(me)[4]).toLowerCase() +
      ". Vi har " +
      num(mine(7)) +
      " soldater.",
    "Vi har kontakt med " +
      g.contacts.length +
      " grannar. Handelsaktiviteten är " +
      severity(g.trade).toLowerCase() +
      ".",
    "Förtroendet är " +
      pct(g.confidence) +
      ". " +
      (g.court ? "Granskningen behöver skydd." : "Ingen oberoende granskare är verksam."),
  ][j];
}
function motionView(index) {
  const g = current(),
    m = g.motions[index];
  if (!m) return;
  const j = m.j,
    fee = m.petition ? 3 : projectCost(me, j),
    good = j === 3 && !m.petition ? 1 : 2,
    can = g.attention >= 1;
  const analyst = m.read
    ? m.analyst
    : topics.filter((k) => active(me, k, 0)).sort((a, b) => quality(me, b) - quality(me, a))[0];
  const q = analyst == null ? 0 : quality(me, analyst),
    risk = needs(me)[j];
  const estimate = unit(
    risk + (roll(me, 33 + j, m.born) - 0.5) * (1 - q) * 0.86 + (g.bodies[j]?.capture || 0) * 0.4,
  );
  modal(
    motionTitle(me, m),
    '<div class="eyebrow">' +
      sourceName(me, j) +
      " · " +
      (m.end - turn) +
      " säsonger kvar</div><p>" +
      describeNeed(j) +
      "</p>" +
      panelNote(
        "<h3>Förslaget</h3><p>" +
          (m.petition
            ? factions[j] +
              " vill ge " +
              offices[j] +
              " mandat att utreda, föreslå, genomföra och besluta på egen hand. Beslut kan gå snabbare men gruppen får större inflytande."
            : programHelp[j]) +
          "</p>" +
          row("Kostnad nu", fee + " " + goods[good]) +
          row("I lager", num(mine(good))) +
          tiny(
            m.petition
              ? "Organet kräver löpande finansiering i trä. En kompromiss ger enbart utrednings- och initiativrätt utöver befintligt mandat."
              : j < 5
                ? "Ger ökad kompetens och stärker gruppens inflytande över arbetet i åtta säsonger."
                : "Gruppen får större inflytande.",
          ),
      ) +
      (m.read
        ? '<p class="notice">' +
          offices[analyst] +
          " bedömer behovet som " +
          severity(estimate).toLowerCase() +
          ". " +
          (estimate > 0.52 ? "Prioritera förslaget." : "Avvakta eller begränsa insatsen.") +
          " Tillförlitlighet " +
          pct(q) +
          ".</p>"
        : tiny("Avslag eller uteblivet svar minskar stödet hos " + factions[j] + ".")) +
      (!can ? tiny("Du behöver mer beslutstid. Låt en säsong gå.") : "") +
      btn(
        "resolve:" + index + ":1",
        "Godkänn · " + fee + " " + goods[good],
        "wide gold",
        !can || mine(good) < fee,
      ) +
      (j === 6
        ? ""
        : btn(
            "resolve:" + index + ":2",
            m.petition
              ? "Begränsat mandat · 3 trä"
              : "Halv satsning · " + Math.ceil(fee / 2) + " " + goods[good],
            "wide",
            !can || mine(good) < (m.petition ? 3 : Math.ceil(fee / 2)),
          )) +
      btn("resolve:" + index + ":0", "Avslå", "wide", !can) +
      (m.read
        ? ""
        : analyst != null
          ? btn(
              "resolve:" + index + ":3",
              "Begär utredning · 1 trä, två extra säsonger",
              "wide",
              !can || mine(2) < 1,
            )
          : btn("office:" + j, "Skapa organ för utredning", "wide")) +
      (active(me, j, 3)
        ? btn("resolve:" + index + ":4", "Låt " + offices[j] + " avgöra", "wide")
        : btn("office:" + j, "Fördela mandat", "link")) +
      tiny(
        "Ett eget besked tar ett beslut. " +
          (active(me, j, 3) ? "Organet avgör själv efter två säsonger." : ""),
      ),
  );
}
function councilView() {
  const g = current();
  modal(
    "Statsapparaten",
    '<div class="eyebrow">' +
      regime(me) +
      "</div><p>Du väljer vilka grupper som får ett formellt organ och vilka befogenheter det har. Kompetens byggs upp genom arbete.</p>" +
      row("Ärenden · kapacitet / belastning", num(g.staff, 1) + " / " + num(g.load, 1)) +
      bar(g.load / g.staff, g.load > g.staff) +
      row("Drift per säsong", num(g.drain, 2) + " trä") +
      btn("laws", "Grundlagar · " + g.laws.filter(Boolean).length + " i kraft", "wide") +
      section(
        "Organ och fraktioner",
        topics
          .map((j) => {
            let b = g.bodies[j];
            return item(
              "office:" + j,
              b ? offices[j] : factions[j],
              b
                ? rights.filter((v, k) => did(b, k)).join(" · ")
                : "Utan mandat · " + domains[j].toLowerCase(),
            );
          })
          .join(""),
      ) +
      btn("culture", "Kultur och kompetens", "wide") +
      btn("history", "Beslut och följder", "wide"),
  );
}
function officeView(j) {
  let g = current(),
    b = g.bodies[j],
    mask = b?.mask ?? (j === 6 ? 17 : 7);
  modal(
    offices[j],
    '<div class="eyebrow">' +
      domains[j] +
      " · " +
      factions[j] +
      "</div>" +
      row("Fraktionens styrka", pct(g.strength[j])) +
      row("Stöd för styret", pct(g.loyal[j])) +
      (b
        ? row("Kompetens", pct(b.skill)) +
          row("Risk för särintressen", pct(b.capture)) +
          row("Legitimitet", pct(legitimacy(me, j)))
        : "<p>Det finns inget formellt organ på området. Det kostar 3 trä att grunda ett.</p>") +
      section(
        "Mandat",
        rights
          .map(
            (v, k) =>
              '<label class="check"><input type="checkbox" id="right' +
              k +
              '" ' +
              (mask & (1 << k) ? "checked" : "") +
              "><span>" +
              v +
              "<small>" +
              [
                "Bereder ärenden och ger bättre underrättelser.",
                "Ger gruppen företräde att lämna motioner.",
                "Ökar kapaciteten och påverkar arbetsfördelningen.",
                "Avgör egna ärenden efter två säsonger. Handel kan även ingå avtal.",
                "Kan hindra grundlagsbrott. Oberoende och kompetens avgör styrkan.",
                "Röstar om lagar och kan driva egna lagförslag.",
              ][k] +
              "</small></span></label>",
          )
          .join(""),
      ) +
      choice("fund", "Anslag", ["Sparsamt", "Normalt", "Generöst"], b?.fund ?? 1) +
      choice(
        "free",
        "Självständighet",
        ["Under ledaren", "Delad makt", "Oberoende"],
        b ? Math.round(b.free * 2) : 1,
      ) +
      '<p id="expense"></p>' +
      btn(
        "appoint:" + j,
        b ? "Ändra mandat · ett beslut" : "Inrätta · 3 trä och ett beslut",
        "wide gold",
        !isHuman(me) || g.attention < 1 || (!b && mine(2) < 3),
      ) +
      (b ? btn("remove:" + j, "Upplös organet", "wide", !isHuman(me) || g.attention < 1) : "") +
      btn("council", "‹ Statsapparaten", "link"),
  );
  const expense = () => {
    $("expense").textContent =
      "Drift per säsong · " + num(price(me, j, readMask(), +$("fund").value), 2) + " trä.";
  };
  $("body")
    .querySelectorAll("input,select")
    .forEach((x) => (x.onchange = expense));
  expense();
}
function readMask() {
  return sum(rights.map((_, j) => ($("right" + j).checked ? 1 << j : 0)));
}
function lawsView() {
  const g = current();
  modal(
    "Grundlagar",
    "<p>Organ med lagstiftningsrätt röstar om ändringar. Utan sådana organ stiftar du själv lag. Varje ändring tar en beslutspunkt.</p>" +
      row("Oberoende granskning", pct(g.court)) +
      lawNames
        .map((s, j) =>
          section(
            s,
            "<p>" +
              lawHelp[j] +
              "</p>" +
              btn(
                "law:" + j,
                (g.laws[j] ? "Upphäv" : "Anta") + (majority(me, j) ? "" : " · saknar majoritet"),
                "wide " + (g.laws[j] ? "active" : ""),
                !isHuman(me) || g.attention < 1 || !majority(me, j),
              ),
          ),
        )
        .join("") +
      btn("council", "‹ Statsapparaten", "link"),
  );
}
function lawBlock(j) {
  modal(
    "Beslutet strider mot grundlagen",
    "<h3>" +
      lawNames[j] +
      "</h3><p>" +
      lawHelp[j] +
      "</p>" +
      btn("laws", "Begär lagändring", "wide gold") +
      (current().court > 0.32
        ? "<p>Oberoende granskare stoppar ett ensidigt ingrepp.</p>"
        : btn(
            "violate:" + j,
            "Sätt lagen ur spel · förlora 18 procentenheter förtroende",
            "wide",
            current().attention < 1,
          )),
  );
}
function cultureView() {
  let g = current();
  modal(
    "Kultur och kompetens",
    "<p>Det som många arbetar med under lång tid blir en vana. När en ny politik avviker från vanorna blir omställningen långsammare. Erfarenhet gör arbetet effektivare.</p>" +
      topics
        .slice(0, 5)
        .map((j) =>
          section(
            domains[j],
            row("Vana → arbete idag", pct(mine(85 + j)) + " → " + pct(mine(21 + j))) +
              row("Kompetens", pct(mine(80 + j))) +
              bar(mine(80 + j)),
          ),
        )
        .join("") +
      section(
        "Pågående satsningar",
        topics
          .filter((j) => g.programs[j] > turn)
          .map((j) => row(reformNames[j], g.programs[j] - turn + " säs."))
          .join("") || "<p>Inga pågående satsningar.</p>",
      ),
  );
}
function stability() {
  let g = current(),
    land = province(me);
  modal(
    "Rikets tillstånd",
    '<div class="eyebrow">' +
      (warning() || "Inga akuta hot") +
      "</div>" +
      row("Förtroende för ledningen", pct(g.confidence)) +
      bar(g.confidence) +
      row("Oro i provinserna", severity(g.unrest)) +
      bar(g.unrest, true) +
      row("Sårbarhet utåt", severity(mine(76))) +
      row("Överbelastning", pct(mine(72))) +
      row("Utflyttade sedan grundandet", num(g.exiles)) +
      "<p>För stora åtaganden, förlorad mark och matbrist driver på oro. Förtroendet återhämtar sig med försörjning, rättvisa och stöd hos fraktionerna.</p>" +
      section(
        "Handlingsalternativ",
        btn("policy", "Ändra politik", "wide") +
          btn("council", "Omfördela ansvar", "wide") +
          btn(
            "relief",
            "Nödhjälp · " + Math.ceil(mine(0) * 0.12) + " föda",
            "wide",
            mine(1) < Math.ceil(mine(0) * 0.12) || g.attention < 1 || !isHuman(me),
          ) +
          btn(
            "bluff",
            g.bluff > turn ? "Styrkedemonstration pågår" : "Visa upp armén · 3 trä",
            "wide",
            !isHuman(me) || g.bluff > turn || mine(2) < 3 || g.attention < 1,
          ) +
          tiny(
            "Grannar kan överskatta din armé i sex säsonger. Nödhjälp dämpar oro och stärker samhörigheten.",
          ) +
          (g.patron >= 0
            ? btn(
                "sever",
                "Bryt tributavtalet med " + names[g.patron],
                "wide",
                !isHuman(me) || g.attention < 1,
              )
            : "") +
          btn(
            "release",
            "Förhandla om självständighet · " + land.length + " områden",
            "wide",
            !isHuman(me) || !land.length || successor() == null || g.attention < 1,
          ),
      ) +
      btn("history", "Beslut och följder", "wide"),
  );
}

function terms(o, i) {
  let home = i === o.a;
  return (
    row("Vi får per säsong", num(home ? o.back : o.qty, 1) + " " + goods[home ? o.y : o.x]) +
    row("Vi lämnar", num(home ? o.qty : o.back, 1) + " " + goods[home ? o.x : o.y]) +
    row("Återstående tid", o.left + " säsonger")
  );
}
function treatyList() {
  let g = current();
  return (
    (g.patron >= 0
      ? panelNote(
          "Beskyddare · " + names[g.patron] + btn("sever", "Bryt avtalet", "wide", !isHuman(me)),
        )
      : "") +
    ids
      .filter((i) => alive(i) && states[i].patron === me)
      .map((i) => row("Betalar tribut", names[i]))
      .join("") +
    g.offers
      .map((o, z) => item("offer:" + z, names[o.a], o.kind ? "Krav på tribut" : "Avtalsförslag"))
      .join("") +
    accords
      .map((o, z) =>
        o.a === me || o.b === me
          ? section(
              "Avtal med " + names[o.a === me ? o.b : o.a],
              terms(o, me) +
                btn("cancel:" + z, "Bryt avtalet · försämrar relationen", "wide", !isHuman(me)),
            )
          : "",
      )
      .join("")
  );
}
function offerView(z) {
  let o = current().offers[z];
  if (!o) return;
  let can = current().attention >= 1 && isHuman(me);
  modal(
    names[o.a] + (o.kind ? " kräver tribut" : " vill handla"),
    '<div class="eyebrow">Utrikesärende · ' +
      (o.end - turn) +
      " säsonger kvar</div>" +
      (o.kind
        ? "<p>De erbjuder militärt beskydd mot " +
          num(mine(0) * 0.007, 2) +
          " trä per säsong vid dagens folkmängd. Vi förlorar rätten att inleda krig. Om staten faller kan de ta över vårt territorium.</p>"
        : terms(o, me) +
          "<p>En utebliven leverans skadar relationen. Efter två missar upphör avtalet.</p>" +
          panelNote(
            "Köpmännen vill stärka handeln. " +
              (o.y === 1
                ? "Odlarna varnar för minskade matlager."
                : o.y === 3
                  ? "Officerarna vill behålla malmen."
                  : "Förvaltningen behöver trä för sin drift."),
          )) +
      btn("answer:" + z + ":1", "Acceptera", "wide gold", !can) +
      (o.kind ? "" : btn("answer:" + z + ":2", "Motbud · lämna 20 % mindre", "wide", !can)) +
      btn("answer:" + z + ":0", "Avvisa", "wide", !can) +
      tiny(
        "Ett svar tar ett beslut. " + (o.kind ? "Avslag skärper konflikten." : "Ett motbud kan nekas."),
      ),
  );
}
function foreignActions(i) {
  if (watch || !isHuman(me)) return "";
  const g = current();
  return section(
    "Förhandling",
    btn(
      "negotiate:" + i,
      "Föreslå ett fyra säsonger långt avtal",
      "wide",
      linked(me, i) || g.attention < 1 || !isHuman(me),
    ) +
      btn(
        "spy:" + i,
        g.scouts[i] > turn ? "Spanare på plats" : "Bedöm styrkan · 2 trä",
        "wide",
        g.scouts[i] > turn || mine(2) < 2 || g.attention < 1 || !isHuman(me),
      ) +
      (g.patron < 0 && states[i].patron < 0
        ? btn("demand:" + i, "Kräv tribut mot beskydd", "wide", g.attention < 1 || !isHuman(me))
        : "") +
      tiny(
        "Spaning ger en militär uppskattning i åtta säsonger. Avvisade tributkrav skadar relationerna.",
      ),
  );
}
function propose(i) {
  modal(
    "Förhandla med " + names[i],
    "<p>Föreslå ett varubyte i fyra säsonger. Första leveransen sker efter nästa skörd. Båda länderna kan bryta avtalet.</p>" +
      choice("give", "Vi erbjuder", goods.slice(1), 0) +
      choice("take", "I utbyte mot", goods.slice(1), 2) +
      '<label>Mängd att lämna per säsong<input id="amount" type="number" min="1" max="500" step="1" value="4"></label>' +
      choice("bargain", "Förhandlingslinje", ["Erbjud rabatt", "Jämnt byte", "Kräv mer"], 1) +
      '<div id="preview"></div>' +
      btn("send:" + i, "Skicka förslag · ett beslut", "wide gold"),
  );
  $("body")
    .querySelectorAll("select,input")
    .forEach((x) => (x.oninput = () => preview(i)));
  preview(i);
}
function preview(i) {
  const o = exchange(
    me,
    i,
    1 + +$("give").value,
    1 + +$("take").value,
    clamp(Math.round(+$("amount").value), 1, 500),
    [0.75, 1, 1.3][+$("bargain").value],
  );
  $("preview").innerHTML = o.x === o.y ? "<p>Välj två olika varor.</p>" : terms(o, me);
  return o;
}
function guide() {
  modal(
    "Så leder du riket",
    [
      [
        "Välj vad som förtjänar din tid",
        "Fraktioner driver sina intressen. Ett eget svar, avtal eller en organisationsändring tar ett beslut. Beslutstiden fylls på varje säsong. Låt tiden gå när du är klar.",
      ],
      [
        "Fördela makten",
        "Under Statsapparat väljer du organ, anslag och mandat. Analys ger mer beslutsutrymme. Beslutsrätt låter ett organ avgöra egna motioner. Ett starkt oberoende granskningsorgan kan stoppa lagbrott.",
      ],
      [
        "Styr långsiktigt",
        "Centralstyrning når snabbt fram i små riken. Delat och delegerat styre ger mer plats åt lokala grupper. Deras inflytande och kompetens förändras genom arbetet. Kulturen förändras långsammare.",
      ],
      [
        "Förhandla",
        "Klicka på ett rike eller välj Omvärld. Byt varor, använd sändebud eller erbjud beskydd. Handelsavtal löper i fyra säsonger. I Ekonomi väljer du valuta för enskilda affärer.",
      ],
      [
        "Överlev",
        "När kostnaderna växer kan invånare emigrera, provinser bryta sig loss och ledningen avsättas. Nödhjälp, mindre administration eller fredlig delning kan hjälpa. Under Rikets tillstånd ser du hoten.",
      ],
      [
        "Styr tiden",
        "Välj en säsong, ett eller tre år. Mellanslag går vidare från kartvyn. Automatiken pausar vid hot. Krönikan redovisar utfall och vädereffekt. Observatörsläget visar hela världen.",
      ],
    ]
      .map(([h, p]) => "<h3>" + h + "</h3><p>" + p + "</p><br>")
      .join(""),
  );
}
function spent(text, cost = 1) {
  const g = current();
  g.attention = Math.max(0, g.attention - cost);
  if (text) note(me, text);
  flash = text || g.history[0]?.[1] || "Beslutet gäller nu.";
  assess(me);
  survey();
  closeDialog();
}
function handlePolitics(op, i, u) {
  const g = current();
  switch (op) {
    case "attention":
      modal(
        "Din beslutstid",
        "<p>Du har " +
          Math.floor(g.attention) +
          " av " +
          g.limit +
          " beslut kvar. Varje säsong återfår du en fjärdedel av din kapacitet. En stor förvaltning behöver finansiering och samordning.</p>" +
          row("Belastning", num(g.load, 1)) +
          row("Kapacitet", num(g.staff, 1)) +
          btn("council", "Fördela ansvar", "wide"),
      );
      return true;
    case "stability":
      stability();
      return true;
    case "history":
      modal(
        "Beslut och följder",
        g.history.map(([n, s]) => '<p class="record">' + date(n) + " · " + esc(s) + "</p>").join("") ||
          "<p>Här visas viktiga beslut, leveranser och förändringar i riket.</p>",
      );
      return true;
    case "motion":
      motionView(i);
      return true;
    case "office":
      officeView(i);
      return true;
    case "culture":
      cultureView();
      return true;
    case "laws":
      lawsView();
      return true;
    case "offer":
      offerView(i);
      return true;
    case "negotiate":
      propose(i);
      return true;
    case "release":
      modal(
        "Släpp en provins fri",
        "<p>Vi lämnar " +
          province(me).length +
          " yttre områden med invånare och reserver till ett självständigt, vänligt rike. Det minskar oron men innebär en permanent landförlust.</p>" +
          btn("liberate", "Bevilja självständighet", "wide gold"),
      );
      return true;
  }
  if (
    ![
      "liberate",
      "appoint",
      "remove",
      "law",
      "violate",
      "resolve",
      "relief",
      "bluff",
      "sever",
      "spy",
      "send",
      "answer",
      "demand",
      "cancel",
    ].includes(op)
  )
    return false;
  if (!isHuman(me) || !alive(me)) return true;
  if (g.attention < 1 && !(op === "resolve" && u === 4)) {
    modal("Beslutstiden är slut", "<p>Låt tiden gå en säsong eller delegera ärendet.</p>");
    return true;
  }
  switch (op) {
    case "appoint":
    case "remove": {
      let b = g.bodies[i],
        mask = op === "remove" ? 0 : readMask(),
        free = op === "remove" ? 0 : +$("free").value * 0.5;
      if (op === "appoint" && !mask) {
        $("expense").textContent = "Markera minst ett mandat.";
        return true;
      }
      if (g.laws[3] && b && ((mask & b.mask) !== b.mask || b.free > free)) {
        lawBlock(3);
        return true;
      }
      if (!b) add(me, 2, -3);
      appoint(me, i, mask, op === "remove" ? 0 : +$("fund").value, free);
      spent();
      break;
    }
    case "law":
    case "violate":
      if (op === "violate") {
        if (g.court > 0.32) return true;
        g.confidence = unit(g.confidence - 0.18);
        g.breach++;
        adjust(me, 4, -0.085);
      } else if (!majority(me, i)) return true;
      g.laws[i] = op === "violate" ? false : !g.laws[i];
      if (g.laws[1] && policy.issue === 2) policy.issue = 1;
      if (g.laws[0] && order === 2) {
        order = 0;
        aim = M;
      }
      spent(
        (op === "violate"
          ? "Lagen åsidosattes. "
          : g.laws[i]
            ? "Ny grundlag. "
            : "Upphävd grundlag. ") + lawNames[i],
      );
      break;
    case "resolve": {
      const m = g.motions[i];
      if (resolve(me, m, u)) {
        if (u === 3) {
          g.attention--;
          motionView(i);
        } else spent("", u === 4 ? 0 : 1);
      }
      break;
    }
    case "relief":
      add(me, 1, -Math.ceil(mine(0) * 0.12));
      adjust(me, 4, 0.075);
      g.unrest = unit(g.unrest - 0.17);
      g.confidence = unit(g.confidence + 0.06);
      spent("Nödhjälpen dämpade oron och stärkte samhörigheten.");
      break;
    case "bluff":
      add(me, 2, -3);
      g.bluff = turn + 6;
      spent("Vi visar upp armén. Omvärldens bedömning kan påverkas under sex säsonger.");
      break;
    case "liberate":
      if (split(me, true)) {
        home();
        spent();
      }
      break;
    case "sever":
      sever(me);
      spent();
      break;
    case "spy":
      g.scouts[i] = turn + 8;
      add(me, 2, -2);
      spent("Spanare bevakar " + names[i] + " i åtta säsonger.");
      nation(i);
      break;
    case "send": {
      let o = preview(i);
      if (o.x === o.y) return true;
      if (foodVeto(me, o.x, o.qty)) {
        lawBlock(2);
        return true;
      }
      accept(o, wants(o, i));
      spent();
      break;
    }
    case "answer": {
      let o = g.offers[i];
      if (!o) return true;
      let modified = u === 2 ? { ...o, back: Math.round(o.back * 8) / 10 } : o;
      if (!o.kind && u && foodVeto(me, o.y, modified.back)) {
        lawBlock(2);
        return true;
      }
      if (u === 2) {
        g.offers[i] = modified;
        o = modified;
      }
      accept(o, u === 1 || (u === 2 && wants(o, o.a)));
      spent();
      break;
    }
    case "demand": {
      const o = { a: me, b: i, kind: 1 };
      accept(o, wants(o, i));
      spent();
      break;
    }
    case "cancel": {
      let o = accords[i],
        j = o.a === me ? o.b : o.a;
      accords.splice(i, 1);
      bond(me, j, -0.21);
      spent("Vi bröt avtalet med " + names[j] + ". Relationen försämrades.");
      break;
    }
  }
  return true;
}
function loadSnapshot() {
  const s = JSON.parse(localStorage.getItem(storageKey));
  if (!s) {
    const old = JSON.parse(localStorage.getItem("origo-3"));
    if (old && old.world[1].length === 1024 && old.world[2].length === 256 && old.me < 16) {
      const v = Array(M * 96).fill(0),
        mat = Array(M * M).fill(0);
      for (let j = 0; j < 16; j++) {
        for (let k = 0; k < 64; k++) v[j * 96 + k] = old.world[1][j * 64 + k];
        for (let k = 0; k < 16; k++) mat[j * M + k] = old.world[2][j * 16 + k];
        for (let k = 0; k < 5; k++) {
          v[j * 96 + 80 + k] = 0.25;
          v[j * 96 + 85 + k] = v[j * 96 + 21 + k];
        }
      }
      return { ...old, world: [old.world[0], v, mat], legacy: true };
    }
    throw Error();
  }
  if (
    !s ||
    !Array.isArray(s.states) ||
    s.states.length !== M ||
    !Array.isArray(s.accords) ||
    !Array.isArray(s.dispatch) ||
    typeof s.lastReport !== "string" ||
    typeof s.flash !== "string"
  )
    throw Error();
  const numeric = (x) =>
    x == null ||
    typeof x === "boolean" ||
    Number.isFinite(x) ||
    (typeof x === "object" && Object.values(x).every(numeric));
  for (let g of s.states) {
    const { history, ...data } = g;
    if (
      !numeric(data) ||
      !Array.isArray(history) ||
      !history.every((a) => Number.isInteger(a[0]) && typeof a[1] === "string") ||
      g.bodies.length !== 7 ||
      g.loyal.length !== 7 ||
      !Array.isArray(g.offers) ||
      !Array.isArray(g.motions)
    )
      throw Error();
  }
  if (!numeric(s.accords) || !s.dispatch.every((v) => typeof v === "string" && !/[<>]/.test(v)))
    throw Error();
  return { ...s, legacy: false };
}
