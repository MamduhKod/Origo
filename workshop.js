function workshopShortcut() {
  const a = craft(me);
  return btn(
    "desk:atelier",
    `<b>Förädling ›</b><span>${a.lots.filter((p) => p.learned).length} metoder · Forskning ${pct(unit(a.study))}</span>`,
    "workLink",
  );
}
function craftSummary() {
  const a = craft(me),
    w = a.last,
    p = w && getLot(me, w.id);
  if (!p || w.n !== current().goal) return "";
  return (
    row(
      productName(p),
      num(w.use || w.made, 2) + (w.use ? " · index " + num((100 * w.eff) / w.use) : " i lager"),
    ) +
    (w.net != null
      ? row(
          "Mot grundmetod · samma väder",
          sign(w.net, w.n === 3 ? 4 : 2) + " " + ["", "föda", "invånare", "teknik", "soldater"][w.n],
        )
      : "")
  );
}
const feedLabel = (h) => inputs[h][0];
function indexTable(p, i = me) {
  return `<div class="indices">${axes
    .slice(1)
    .map((s, z) => {
      const v = potency(i, p, z + 1);
      return `<span class="${current().goal === z + 1 ? "chosen" : ""}"><small>${s}</small><b class="${v >= 1 ? "green" : ""}">${num(v * 100)}</b><i style="width:${unit(v / 2.65) * 100}%"></i></span>`;
    })
    .join("")}</div>`;
}
function lotRow(p) {
  const a = craft(me);
  return btn(
    "method:" + p.id,
    `<div class="row"><b>${productName(p)}</b><span>${a.selection === p.id ? "Vald" : a.last?.id === p.id ? "Senast använd" : "›"}</span></div>
 <small>${displayKind(p)} · ${p.learned ? "Metod " + p.level : "Endast varan"}${p.type !== 2 ? " · " + num(p.qty, 2) + " i lager" : ""}</small>${indexTable(p)}`,
    "lotRow" + (a.selection === p.id ? " active" : ""),
  );
}
function workshopRoom() {
  const a = craft(me),
    n = current().goal,
    lots = a.lots.filter((p) => p.learned || p.qty > 0.00001),
    project = plans[n][0];
  const blocked = !isHuman(me);

  return `<div class="roomTitle"><div><div class="eyebrow">${names[me]} · ${monthName()}</div><h1>Förädling</h1></div>
 ${btn("mart", "Köp och sälj ›", "gold")}</div>
 <div class="roomGrid"><section class="reportLeft">
 <div class="row"><h3>Forskning</h3>${btn("research", "Inriktning ›", "compact", blocked)}</div>
 ${row(a.focus ? axes[a.focus] : "Följ rikets mål", pct(unit(a.study)))}${bar(unit(a.study))}
 ${a.rate ? tiny("Senaste säsong +" + num(100 * a.rate, 1) + " procentenheter") : ""}
 ${a.boost ? tiny("Extra anslag · " + a.boost + " säsonger kvar") : btn("sponsor", "+80 % forskning i 4 säsonger · 5 " + coins[me], "wide", blocked || mine(14) < 5)}
 ${section("Lokala råvaror", deposits.map((h, z) => btn("feed:" + z, `<b>${feedLabel(h)}</b><span>${num(rawStock(me, h), 2)} · Visa på karta ›</span>`, "workLink")).join(""))}
 ${btn("desk:resources", "Bokföring och trender ›", "link")}
 </section><section class="reportRight">
 <div class="row"><h3>${project}</h3>${btn("plans", "Byt mål ›", "compact")}</div>
 ${craftSummary()}
 <div class="row">${btn("use:0", "Automatiskt", a.selection === 0 ? "active" : "", blocked)} ${btn("use:-1", "Bara grundmetod", a.selection === -1 ? "active" : "", blocked)}</div>
 ${tiny("Index 100 = grundmetod. " + (n ? "Vald användning · " + axes[n] : "Välj en vara att producera för lagret."))}
 ${
   lots
     .sort((p, q) => (n ? potency(me, q, n) - potency(me, p, n) : q.level - p.level))
     .map(lotRow)
     .join("") ||
   `<div class="emptyLab"><h3>Inga upptäckter ännu</h3>${btn("mart", "Utforska grannarnas metoder ›", "link")}</div>`
 }
 </section></div>`;
}
function methodView(p) {
  const a = craft(me),
    n = current().goal;
  const parent = getLot(me, p.parent);
  const desc = p.learned
    ? `<h3>En sats</h3>${p.h.map((h, z) => row(feedLabel(h) + " · lager / behov", num(rawStock(me, h), 2) + " / " + num(p.q[z], 2))).join("")}
 ${row("Arbetstid vid full produktion", pct([0.028, 0.04, 0.078][p.type]))}`
    : tiny("Du har varan. Köp eller upptäck metoden för att tillverka den.");
  modal(
    productName(p),
    `<div class="eyebrow">${displayKind(p)} · ${p.learned ? "Förädlingsgrad " + p.level : "Import"}</div>
 ${indexTable(p)}${tiny("Index 100 = grundmetod")}
 ${parent ? tiny("Bygger på " + productName(parent)) : ""}
 ${desc}
 ${p.learned ? row("Möjligt från dagens lager", num(Math.min(mine(0) * 0.014, ...p.h.map((h, z) => availableInput(me, h, c) / p.q[z])), 2) + " satser") : ""}
 ${p.type === 2 ? tiny("Tjänsten utförs på plats. Utbildning och förvaltning påverkar utfallet.") : row("I lager", num(p.qty, 2))}
 ${!n && p.type === 2 ? tiny("Välj ett mål där tjänsten kan användas.") : ""}
 ${btn("use:" + p.id, n ? "Använd för " + axes[n].toLowerCase() + " · 1 beslut" : "Tillverka för lagret · 1 beslut", "wide gold", !isHuman(me) || a.selection === p.id || (!n && (!p.learned || p.type === 2)))}
 ${btn("mart", "Specialhandel ›", "wide")}`,
  );
}
let market = [];
function marketView(sell = false) {
  const contacts = known.filter((j) => j !== me && alive(j));
  market = contacts.flatMap((j) =>
    sell
      ? deals(j, me).filter(
          (o) =>
            o.price <= at(j, 14) &&
            o.price <= at(j, 48 + j) &&
            o.type !== 2 &&
            (!o.p || potency(j, o.p, states[j].goal) > 0.9),
        )
      : deals(me, j),
  );
  const goal = current().goal;
  const score = (o) => (o.p ? (goal ? potency(me, o.p, goal) : Math.max(...o.p.score)) : 0);
  market.sort((a, b) => score(b) - score(a) || a.price - b.price);
  const entries = market.map((o, z) =>
    btn(
      "quote:" + z,
      `<span><b>${dealTitle(o)}</b><small>${names[sell ? o.buyer : o.seller]}${o.p ? " · " + displayKind(o.p) + " · " + axes[goal || bestUse(o.p)] + " " + num(score(o) * 100) : ""}</small></span><strong>${num(o.price, 1)} ${coins[o.buyer]} ›</strong>`,
      "quote",
    ),
  );
  const list = (filter) => {
    const rows = entries.filter((_, z) => filter(market[z]));
    return (
      rows.slice(0, 6).join("") +
      (rows.length > 6
        ? `<details class="officeDetails"><summary>Visa ${rows.length - 6} fler</summary>${rows.slice(6).join("")}</details>`
        : "")
    );
  };
  const product = list((o) => o.type === 1),
    methods = list((o) => o.type === 2),
    raw = list((o) => !o.type);
  modal(
    "Specialhandel",
    `<div class="row">${btn("mart:0", "Köp", sell ? "" : "active")}${btn("mart:1", "Sälj", sell ? "active" : "")}<b>${num(mine(14), 1)} ${coins[me]}</b></div>
 ${tiny(sell ? "Köparens valuta går till din valutareserv." : "Pris i din valuta · produktivitetsindex jämfört med grundmetod 100")}
 ${product ? section("Varor och redskap", product) : ""}${methods ? section("Lär dig en metod", methods) : ""}${raw ? section("Råvaror", raw) : ""}
 ${!market.length ? tiny("Inga bud från kända grannar.") : ""}`,
  );
}
function quoteView(z) {
  const o = market[z],
    sell = o.seller === me;
  modal(
    dealTitle(o),
    `<div class="eyebrow">${names[o.seller]} → ${names[o.buyer]}</div>
 ${o.p ? indexTable(o.p, o.buyer) : ""}
 ${o.type === 2 ? row("Insats per sats", ingredientText(o.p)) + tiny("Metoden kan användas direkt med egna insatsvaror.") : row("Ditt lager", num(o.type === 1 ? getLot(me, o.id)?.qty || 0 : rawStock(me, o.id), 2))}
 ${row(sell ? "Till valutareserv" : "Ur statskassan", num(o.price, 1) + " " + coins[o.buyer])}
 ${btn("exchangeLot:" + z, (sell ? "Sälj" : "Köp") + " · 1 beslut", "wide gold", !isHuman(me) || at(o.buyer, 14) < o.price)}
 ${btn("mart:" + Number(sell), "‹ Specialhandel", "link")}`,
  );
}
function handleWorkshop(op, i) {
  const a = craft(me);
  if (op === "mart") {
    marketView(i === 1);
    return true;
  }
  if (op === "quote") {
    quoteView(i);
    return true;
  }
  if (op === "method") {
    methodView(getLot(me, i));
    return true;
  }
  if (op === "feed") {
    layer = i + 6;
    $("layer").selectedIndex = layer;
    setView("map");
    home();
    draw();
    return true;
  }
  if (op === "research") {
    modal(
      "Forskning",
      ["Följ rikets mål", ...axes.slice(1)]
        .map((s, n) =>
          btn("investigate:" + n, s, "wide " + (a.focus === n ? "active" : ""), a.focus === n),
        )
        .join("") + tiny("Byte · 1 beslut. Upptäckter beror på lokala råvaror och tidigare metoder."),
    );
    return true;
  }
  if (!["sponsor", "investigate", "exchangeLot", "use"].includes(op)) return false;
  if (!isHuman(me)) return true;
  if (op === "sponsor") {
    if (a.boost || mine(14) < 5 || !spendDecision()) return true;
    a.boost = 4;
    add(me, 14, -5, "Forskningsanslag");
    spent("Forskningsanslag · 5 " + coins[me] + ".", 0);
  } else if (op === "investigate") {
    if (a.focus === i || !spendDecision()) return true;
    a.focus = i;
    spent("Forskning · " + (axes[i] || "följ rikets mål") + ".", 0);
  } else if (op === "use") {
    if (a.selection === i || !spendDecision()) return true;
    a.selection = i;
    spent(
      "Förädling · " +
        (i === 0 ? "automatiskt" : i === -1 ? "grundmetod" : productName(getLot(me, i))) +
        ".",
      0,
    );
  } else {
    const o = market[i];
    if (!o || !spendDecision()) return true;
    if (!purchase(o)) {
      current().attention++;
      return true;
    }
    spent("", 0);
  }
  return true;
}
