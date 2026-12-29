// The desk shows the most time-sensitive decisions. Details stay in the dossiers.
const programHelp = [
  "Odlare lär ut effektivare metoder. Skördarna förbättras, men industrin tappar inflytande.",
  "Bättre verktyg ökar utvinningen och tömmer fyndigheterna snabbare. Odlarna protesterar.",
  "Nya lärare stärker forskningen. Officerarna vill ha resurserna till försvaret.",
  "Hushållen får stöd direkt. Samhörighet och rättvisa ökar, men armén får mindre stöd.",
  "Nya soldater mobiliseras. Byborna oroar sig för minskad arbetskraft.",
  "Sänd köpmän till alla kända grannar. Relationerna förbättras och handelsaktiviteten stiger.",
  "Inrätta oberoende granskning och försök freda matlagren i grundlag. Domstolen kräver löpande finansiering.",
];
const severity = (x) => num(x * 100) + " / 100",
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
  if (v.length === 1) return "Maktcentrum · " + orgName(i, v[0]);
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
  return delegate(i, j, 1) >= 0 ? orgName(i, j) : factionName(i, j);
}
function leadership(focus, look, orderTxt) {
  const fold = foldButton("politics");
  let g = current(),
    free = Math.floor(g.attention),
    n = officeCount(g);
  if ((!alive(me) || g.ousted) && !watch)
    return (
      fold +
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
      fold +
      '<div class="eyebrow">Observatör</div><h2>' +
      ids.filter(alive).length +
      " självstyrande riken</h2>" +
      btn("neighbors", "Se alla riken", "wide") +
      btn("watch", "Återta styret", "wide") +
      btn("view:data", "Datarum ↗", "wide")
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
    '<section class="inbox"><div class="row"><div class="eyebrow m0">Mitt beslutsbord</div><div class="decisionTools">' +
    btn("attention", "Beslut " + free + " / " + (g.budget ?? g.limit), "compact") +
    fold +
    "</div></div>" +
    (warning() ? btn("stability", "⚠ " + warning() + "  ›", "alarm wide") : "") +
    goalCard() +
    workshopShortcut() +
    '<div class="cases">' +
    (cases.map((x) => x[1]).join("") || "<p>Inga öppna ärenden.</p>") +
    "</div></section>" +
    '<section class="direction"><div class="section"><div class="row"><div class="eyebrow m0">Din politik</div>' +
    btn("policy", "Byt fokus", "compact") +
    "</div><h2>" +
    focus[0] +
    "</h2>" +
    powerStrip() +
    "<p>" +
    look +
    "</p>" +
    btn("outlook:0", "Försörjning · se underlag ›", "link") +
    (order > 0 && order < 5
      ? '<p class="notice">' + orderTxt + " " + btn("peace", "Ångra", "link") + "</p>"
      : "") +
    "</div>" +
    '<div class="section controls">' +
    item("council", "Statsapparat", regime(me) + " · " + n + " organ") +
    item(
      "stability",
      "Rikets tillstånd",
      "Förtroende " + pct(g.confidence) + " · " + ("Oro " + pct(g.unrest)),
    ) +
    item(
      "neighbors",
      "Omvärld",
      orderTxt + " · " + known.filter((i) => i !== me).length + " kontakter",
    ) +
    item(
      "financeView",
      "Ekonomi",
      "Priser " + sign(mine(34) * 100, 2) + " % · Skatt " + pct(mine(17)),
    ) +
    "</div>" +
    '<div class="row">' +
    btn("budget", "Kassa · " + num(mine(14), 1) + " " + coins[me] + " ›", "compact") +
    btn("watch", "Observera", "link") +
    "</div></section>" +
    (document.body.dataset.view === "politics" ? organList() : "")
  );
}
function describeNeed(j) {
  const g = current();
  return [
    "Maten räcker i " + num(seasons(c.slice(me * 96, me * 96 + 96)), 1) + " säsonger utan skörd.",
    "Vi har " +
      num(mine(2)) +
      " trä och " +
      num(mine(3)) +
      " malm för " +
      num(mine(0)) +
      " invånare.",
    "Utbildningsnivån är " + pct(mine(8)) + ".",
    "Rättvisan ligger på " + pct(mine(5)) + " och samhörigheten på " + pct(mine(4)) + ".",
    "Gränstrycket bedöms som " +
      observation(needs(me)[4], insight(me, 4)).toLowerCase() +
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
  if (m.course != null) return courseMotion(m, index);
  const j = m.j,
    fee = m.petition ? 3 : projectCost(me, j),
    good = 14,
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
            ? factionName(me, j) +
              " begär att " +
              orgName(me, j) +
              " får utreda, föreslå, genomföra och fatta egna beslut."
            : programHelp[j]) +
          "</p>" +
          row("Kostnad nu", fee + " " + coins[me]) +
          row("Statskassa", num(mine(good), 2) + " " + coins[me]) +
          row("Bedömt behov", observation(needs(me)[j], insight(me, j))) +
          (m.petition ? petitionPreview(j) : "") +
          (j < 5 && !m.petition
            ? ""
            : tiny(
                m.petition
                  ? "Begränsat mandat lägger bara till utredning och initiativ. Drift tillkommer."
                  : "Gruppen får större inflytande.",
              )),
      ) +
      (m.read
        ? '<p class="notice">' +
          orgName(me, analyst) +
          " bedömer behovet som " +
          observation(estimate, q) +
          ". " +
          (q < 0.15
            ? "Underlaget räcker inte."
            : estimate > 0.52
              ? "Prioritera förslaget."
              : "Avvakta eller begränsa insatsen.") +
          " Tillförlitlighet " +
          pct(q) +
          ".</p>"
        : tiny("Avslag eller passivitet minskar stödet hos " + factionName(me, j) + ".")) +
      (!can ? tiny("Beslutstiden är slut.") : "") +
      btn(
        "resolve:" + index + ":1",
        "Godkänn · " + fee + " " + coins[me] + (!m.petition ? " · 8 säsonger" : ""),
        "wide gold",
        !can || mine(good) < fee,
      ) +
      (j === 6
        ? ""
        : btn(
            "resolve:" + index + ":2",
            m.petition
              ? "Begränsat mandat · 3 " + coins[me]
              : "Halv satsning · " + Math.ceil(fee / 2) + " " + coins[me] + " · 4 säsonger",
            "wide",
            !can || mine(good) < (m.petition ? 3 : Math.ceil(fee / 2)),
          )) +
      btn("resolve:" + index + ":0", "Avslå", "wide", !can) +
      (m.read
        ? ""
        : analyst != null
          ? btn(
              "resolve:" + index + ":3",
              "Begär utredning · 1 " + coins[me] + ", två extra säsonger",
              "wide",
              !can || mine(14) < 1,
            )
          : btn("office:" + j, "Skapa organ för utredning", "wide")) +
      (delegate(me, j, 3) >= 0 && !m.petition
        ? btn("resolve:" + index + ":4", "Låt " + orgName(me, j) + " avgöra", "wide")
        : btn("office:" + j, "Fördela mandat", "link")) +
      tiny(
        "1 beslut. " +
          (delegate(me, j, 3) >= 0 && !m.petition ? "Organet får avgöra efter två säsonger." : ""),
      ),
  );
}
function councilView() {
  const g = current();
  modal(
    "Statsapparaten",
    '<div class="eyebrow">' +
      regime(me) +
      "</div>" +
      powerMap() +
      row("Ärenden · kapacitet / belastning", casesText(g.staff) + " / " + casesText(g.load)) +
      bar(g.load / g.staff, g.load > g.staff) +
      row("Ledningen · egen kapacitet", casesText(cabinet(me).central)) +
      row("I kö från förra säsongen", casesText(g.queue || 0)) +
      row("Beslut nästa säsong", g.limit) +
      row("Drift per säsong", num(g.drain, 2) + " " + coins[me]) +
      btn("laws", "Grundlagar · " + g.laws.filter(Boolean).length + " i kraft", "wide") +
      section(
        "Organ och fraktioner",
        politicalRows()
          .map((j) => {
            let b = g.bodies[j];
            return item(
              "office:" + j,
              b ? orgName(me, j) + " · " + shareText(g.power.shares[j]) : factionName(me, j),
              b
                ? rights.filter((v, k) => did(b, k)).join(" · ")
                : league(me, j)
                  ? "Utan mandat · " + esc(league(me, j).why)
                  : "Direktstyre · bilda organ",
            );
          })
          .join(""),
      ) +
      btn("desk:groups", "Gruppernas effektivitet ›", "wide") +
      btn("culture", "Kultur och kompetens", "wide") +
      btn("history", "Beslut och följder", "wide"),
  );
}
function officeView(j) {
  const g = current(),
    b = g.bodies[j],
    mask = b?.mask ?? (j === 6 ? 17 : 1);
  const members = league(me, j)?.members ?? [j];
  const labels = [
    "Bedömer lokala behov",
    "Prioriterar egna förslag",
    "Genomför politik",
    members.includes(5) ? "Avgör även varuavtal" : "Avgör egna motioner",
    "Kan stoppa lagbrott",
    "Röstar om lagar",
  ];
  modal(
    orgName(me, j),
    '<div class="eyebrow">' +
      (league(me, j) ? factionName(me, j) : "Direktstyre · " + domains[j]) +
      "</div>" +
      '<div class="charter"><div><h3>Mandat</h3><div class="mandates">' +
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
            labels[k] +
            '</small><small class="rightGain" id="gain' +
            k +
            '"></small></span></label>',
        )
        .join("") +
      "</div>" +
      reviewChoice(j) +
      '<div class="settings8">' +
      choice("fund", "Anslag", ["50 %", "100 %", "150 %"], b?.fund ?? 1) +
      choice(
        "free",
        "Självständighet",
        Array.from(
          { length: 21 },
          (_, x) => x * 5 + " %" + (x === 0 ? " · Under ledaren" : x === 20 ? " · Oberoende" : ""),
        ),
        b ? Math.round(b.free * 20) : 10,
      ) +
      "</div>" +
      '<div class="dossier"><h3>Lägesbild idag</h3>' +
      members.map((k) => fieldReport(k) + visitButton(k)).join("") +
      "</div></div>" +
      '<div class="projection"><div id="effects" aria-live="polite"></div><p id="expense"></p>' +
      btn(
        "appoint:" + j,
        b ? "Ändra mandat · ett beslut" : "Inrätta · 3 " + coins[me] + " och ett beslut",
        "wide gold",
        !isHuman(me) || g.attention < 1 || (!b && mine(14) < 3),
      ) +
      (b ? btn("remove:" + j, "Upplös organet", "wide", !isHuman(me) || g.attention < 1) : "") +
      btn("council", "‹ Statsapparaten", "link") +
      "</div></div>" +
      relationsOf(j) +
      '<details class="officeDetails"><summary>Bakgrund, stöd och resultat</summary>' +
      formationDetail(j) +
      members.map((k) => groupCard(k)).join("") +
      row("Fraktionens styrka", pct(g.strength[j])) +
      (b ? row("Legitimitet", observation(legitimacy(me, j), insight(me, j))) : "") +
      "</details>",
  );
  $("body")
    .querySelectorAll("input,select")
    .forEach((x) => (x.onchange = () => updateAuthorityPreview(j)));
  updateAuthorityPreview(j);
}
function readMask() {
  return sum(rights.map((_, j) => ($("right" + j).checked ? 1 << j : 0)));
}
function lawsView() {
  const g = current();
  modal(
    "Grundlagar",
    "<p>1 beslut per lagändring.</p>" +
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
      section(
        "Handlingsalternativ",
        btn("policy", "Ändra politik", "wide") +
          btn("council", "Omfördela ansvar", "wide") +
          btn(
            "relief",
            "Nödhjälp · " + Math.ceil(mine(0) * 0.12) + " " + coins[me],
            "wide",
            mine(14) < Math.ceil(mine(0) * 0.12) || g.attention < 1 || !isHuman(me),
          ) +
          btn(
            "bluff",
            g.bluff > turn ? "Styrkedemonstration pågår" : "Visa upp armén · 3 " + coins[me],
            "wide",
            !isHuman(me) || g.bluff > turn || mine(14) < 3 || g.attention < 1,
          ) +
          tiny("Styrkedemonstration · 6 säsonger. Nödhjälp dämpar oron.") +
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
        ? "<p>Beskydd mot " +
          num(mine(0) * 0.007, 2) +
          " trä per säsong nu. Ingen egen krigsrätt. Risk för annektering vid kollaps.</p>"
        : stockPanel(o) +
          terms(o, me) +
          (tradeCheck(o) ? '<p class="red">' + tradeCheck(o) + "</p>" : "") +
          "<p>Två missade leveranser avslutar avtalet.</p>" +
          panelNote(
            material[o.y][0] +
              " · " +
              material[o.y][3] +
              (plans[current().goal][1][o.y] ? " · Behövs för ditt mål." : ""),
          )) +
      btn("answer:" + z + ":1", "Acceptera", "wide gold", !can || (!o.kind && mine(o.y) < o.back)) +
      (o.kind
        ? ""
        : btn(
            "answer:" + z + ":2",
            "Motbud · lämna " + num(Math.round(o.back * 8) / 10, 1) + " " + goods[o.y],
            "wide",
            !can || mine(o.y) < Math.round(o.back * 8) / 10,
          )) +
      btn("answer:" + z + ":0", "Avvisa", "wide", !can) +
      tiny("1 beslut. " + (o.kind ? "Avslag skärper konflikten." : "Ett motbud kan nekas.")),
  );
}
function foreignActions(i) {
  if (watch || !isHuman(me)) return "";
  const g = current();
  return section(
    "Förhandling",
    btn(
      "negotiate:" + i,
      "Föreslå avtal · 4 säsonger",
      "wide",
      linked(me, i) || thread(i).some((x) => x.when < 0) || g.attention < 1 || !isHuman(me),
    ) +
      btn(
        "spy:" + i,
        g.scouts[i] > turn ? "Spanare på plats" : "Bedöm styrkan · 2 " + coins[me],
        "wide",
        g.scouts[i] > turn || mine(14) < 2 || g.attention < 1 || !isHuman(me),
      ) +
      (g.patron < 0 && states[i].patron < 0
        ? btn("demand:" + i, "Kräv tribut mot beskydd", "wide", g.attention < 1 || !isHuman(me))
        : "") +
      tiny("Spaning · 8 säsonger. Nekad tribut skadar relationen."),
  );
}
function propose(i) {
  modal(
    "Förhandla med " + names[i],
    '<div id="stockPreview" aria-live="polite"></div><div class="tradeFields">' +
      choice(
        "give",
        "Vi erbjuder",
        materials.map((k) => material[k][0]),
        0,
      ) +
      choice(
        "take",
        "I utbyte mot",
        materials.map((k) => material[k][0]),
        2,
      ) +
      '<label>Mängd att lämna per säsong<input id="amount" type="number" min="1" max="500" step="1" value="4"></label>' +
      choice("bargain", "Förhandlingslinje", ["Erbjud rabatt", "Jämnt byte", "Kräv mer"], 1) +
      '</div><div id="preview"></div>' +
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
    materials[+$("give").value],
    materials[+$("take").value],
    clamp(Math.round(+$("amount").value), 1, 500),
    [0.75, 1, 1.3][+$("bargain").value],
  );
  const same = o.x === o.y;
  const valid = $("amount").validity.valid && $("amount").value !== "";
  $("stockPreview").innerHTML = stockPanel(same || !valid ? null : o);
  const warning = tradeCheck(o);
  $("preview").innerHTML = same
    ? "<p>Välj två olika varor.</p>"
    : !valid
      ? "<p>Välj ett heltal mellan 1 och 500.</p>"
      : terms(o, me) +
        row(
          "Totalt över fyra säsonger",
          "−" +
            num(o.qty * 4, 1) +
            " " +
            goods[o.x] +
            " · +" +
            num(o.back * 4, 1) +
            " " +
            goods[o.y],
        ) +
        (warning ? '<p class="red">' + warning + "</p>" : "") +
        tiny(
          planet
            ? "Svar om " + delay(me, i) + " mån. Första leverans efter godkännande."
            : "Första leverans i nästa omvärldsfas.",
        );
  $("body").querySelector('[data-a^="send:"]').disabled = same || !valid || mine(o.x) < o.qty;
  return o;
}
function spent(text, cost = 1) {
  const g = current();
  g.attention = Math.max(0, g.attention - cost);
  if (text) note(me, text);
  flash = text || g.history[0]?.[1] || "Beslutet gäller nu.";
  tracePolicy(flash);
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
          (g.budget ?? g.limit) +
          " beslut kvar.</p>" +
          row("Ny ram om", 3 - phase + " mån") +
          row("Nästa ram · prognos", g.limit + " beslut") +
          row("Beredning från organ", num(sum(topics.map((j) => preparation(me, j))), 2)) +
          row("Belastning", casesText(g.load)) +
          row("Kapacitet", casesText(g.staff)) +
          row("Varav ledningen", casesText(cabinet(me).central)) +
          row("Varav organ", casesText(g.staff - cabinet(me).central)) +
          btn("council", "Fördela ansvar", "wide"),
      );
      return true;
    case "stability":
      stability();
      return true;
    case "history":
      modal(
        "Beslut och följder",
        g.history
          .map(([n, s]) => '<p class="record">' + date(n) + " · " + esc(s) + "</p>")
          .join("") || "<p>Inga händelser ännu.</p>",
      );
      return true;
    case "motion":
      motionView(i);
      return true;
    case "outlook":
    case "office":
      officeView(league(me, i)?.members[0] ?? i);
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
      "inspect",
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
    modal("Beslutstiden är slut", "<p>Ny ram om " + (3 - phase) + " mån.</p>");
    return true;
  }
  switch (op) {
    case "inspect": {
      if (!topics.includes(i) || inspection(me, i) || mine(14) < 1) return true;
      const draft = readMask(),
        settings = ["free", "fund", "review"].map((k) => $(k).value);
      add(me, 14, -1, "Egen inspektion");
      g.visit = { j: i, until: turn + 2 };
      spent(
        "Du inspekterar " +
          domains[i].toLowerCase() +
          ". Insyn minst 85 / 100 och kapacitet för fem extra ärenden i två säsonger.",
      );
      const seat = league(me, i)?.members[0] ?? i;
      officeView(seat);
      rights.forEach((_, k) => ($("right" + k).checked = !!(draft & (1 << k))));
      ["free", "fund", "review"].forEach((k, n) => ($(k).value = settings[n]));
      updateAuthorityPreview(seat);
      break;
    }
    case "appoint":
    case "remove": {
      let b = g.bodies[i],
        mask = op === "remove" ? 0 : readMask(),
        free = op === "remove" ? 0 : +$("free").value / 20;
      if (op === "appoint" && !mask) {
        $("expense").textContent = "Markera minst ett mandat.";
        return true;
      }
      if (g.laws[3] && b && ((mask & b.mask) !== b.mask || b.free > free)) {
        lawBlock(3);
        return true;
      }
      if (!b && mine(14) < 3) return true;
      if (!b) add(me, 14, -3, "Inrättande av organ");
      appoint(me, i, mask, op === "remove" ? 0 : +$("fund").value, free, +$("review").value);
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
        order = 5;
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
      if (m && resolve(me, m, u)) {
        if (u === 3) {
          g.attention--;
          motionView(i);
        } else spent("", u === 4 ? 0 : 1);
      }
      break;
    }
    case "relief":
      add(me, 14, -Math.ceil(mine(0) * 0.12), "Nödhjälp");
      adjust(me, 4, 0.075);
      g.unrest = unit(g.unrest - 0.17);
      g.confidence = unit(g.confidence + 0.06);
      spent("Nödhjälpen dämpade oron och stärkte samhörigheten.");
      break;
    case "bluff":
      add(me, 14, -3, "Styrkedemonstration");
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
      add(me, 14, -2, "Spaning");
      spent("Spanare bevakar " + names[i] + " i åtta säsonger.");
      nation(i);
      break;
    case "send": {
      let o = preview(i);
      if (o.x === o.y || mine(o.x) < o.qty || !$("amount").validity.valid || !$("amount").value)
        return true;
      if (foodVeto(me, o.x, o.qty)) {
        lawBlock(2);
        return true;
      }
      if (planet) {
        if (
          !enqueue(
            i,
            "Vi erbjuder " +
              num(o.qty, 1) +
              " " +
              goods[o.x] +
              " mot " +
              num(o.back, 1) +
              " " +
              goods[o.y] +
              ".",
            { tool: "handel", line: "" },
            o,
          )
        ) {
          modal("Budet kunde inte skickas", "<p>Kontrollera om ett annat bud redan är på väg.</p>");
          return true;
        }
        spent("Förslaget är på väg till " + names[i] + ".", 0);
        if (atlas) navigateAtlas("chat", i);
      } else {
        accept(o, wants(o, i));
        spent();
      }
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
      if (planet) {
        if (!enqueue(i, "Vi kräver tribut i utbyte mot beskydd.", { tool: "hot", line: "" }, o)) {
          modal(
            "Kravet kunde inte skickas",
            "<p>Kontrollera om ett annat bud redan är på väg.</p>",
          );
          return true;
        }
        spent("Kravet är på väg till " + names[i] + ".", 0);
        if (atlas) navigateAtlas("chat", i);
      } else {
        accept(o, wants(o, i));
        spent();
      }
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
  const s = JSON.parse(
    localStorage.getItem(storageKey) ||
      localStorage.getItem("origo-8") ||
      localStorage.getItem("origo-7") ||
      localStorage.getItem("origo-4"),
  );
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
    const { history, leagues, ...data } = g;
    if (
      leagues &&
      (!Array.isArray(leagues) ||
        !leagues.every(
          (l) =>
            Array.isArray(l.members) &&
            l.members.length >= 1 &&
            l.members.every((j) => topics.includes(j)) &&
            typeof l.why === "string" &&
            Number.isFinite(l.born) &&
            Number.isFinite(l.quiet),
        ))
    )
      throw Error();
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
