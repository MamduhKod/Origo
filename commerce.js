function ourSide(o) {
  const from = o.a === me;
  return {
    out: from ? o.x : o.y,
    pay: from ? o.qty : o.back,
    in: from ? o.y : o.x,
    receive: from ? o.back : o.qty,
    partner: from ? o.b : o.a,
  };
}
function scheduled(k) {
  let outgoing = 0,
    incoming = 0;
  for (const o of accords) {
    if (o.a !== me && o.b !== me) continue;
    const side = ourSide(o);
    if (side.out === k) outgoing += side.pay;
    if (side.in === k) incoming += side.receive;
  }
  return { outgoing, incoming };
}
function stockPanel(offer = null) {
  const side = offer && ourSide(offer);
  const line = (name, v, out, inc, left, cls = "") =>
    `<div class="supplyLine ${cls}"><span>${name}</span><span>${v}</span><span>${out}</span><span>${inc}</span><b>${left}</b></div>`;
  let body = line("Vara", "I lager", "Lämna", "Få", "Kvar", "tableLabel");
  for (const k of materials) {
    let { outgoing, incoming } = scheduled(k);
    if (side?.out === k) outgoing += side.pay;
    if (side?.in === k) incoming += side.receive;
    const balance = mine(k) - outgoing + incoming;
    body += line(
      material[k][0],
      num(mine(k), 2),
      outgoing ? num(outgoing, 2) : "–",
      incoming ? num(incoming, 2) : "–",
      num(balance, 2),
      mine(k) < outgoing ? "shortfall" : side?.out === k ? "offered" : "",
    );
  }
  return `<div class="stockPanel"><div class="eyebrow">Ditt lager · ${side ? "med förslaget" : "gällande avtal"}</div>${body}<small>En leverans per avtal, före produktion och förbrukning.</small></div>`;
}
function tradeCheck(o) {
  const { out, pay } = ourSide(o),
    { outgoing } = scheduled(out);
  if (foodVeto(me, out, pay)) return "Matreserven skyddas av grundlagen.";
  if (mine(out) < pay)
    return "Det saknas " + num(pay - mine(out), 2) + " " + goods[out] + " till första leveransen.";
  if (mine(out) < outgoing + pay) return "Lagret täcker inte alla utlovade leveranser samtidigt.";
  if (mine(out) < outgoing + pay * o.left)
    return "Hela avtalet kräver nya tillskott av " + goods[out] + ".";
  return "";
}
function rateText(i) {
  return `1 ${coins[me]} = ${num(mine(33) / at(i, 33), 5)} ${coins[i]}`;
}
function tradeRoom() {
  const offers = current()
    .offers.map((o, z) =>
      o.kind
        ? ""
        : item(
            "offer:" + z,
            names[o.a],
            `Vi får ${num(o.qty, 1)} ${goods[o.x]} mot ${num(o.back, 1)} ${goods[o.y]}`,
          ),
    )
    .join("");
  const agreements = accords
    .map((o, z) => {
      if (o.a !== me && o.b !== me) return "";
      const side = ourSide(o);
      return `<div class="tradeAgreement"><div class="row"><b>${names[side.partner]}</b><small>${o.left} säs. kvar</small></div>
   <p>−${num(side.pay, 1)} ${goods[side.out]} · +${num(side.receive, 1)} ${goods[side.in]} per säsong</p>
   ${o.miss ? '<small class="red">En missad leverans</small>' : ""}
   ${btn("cancel:" + z, "Bryt avtalet · sämre relation", "link", !isHuman(me))}</div>`;
    })
    .join("");
  const partners = known
    .filter((i) => i !== me)
    .map(
      (i) => `<div class="tradePartner">
 <button class="partnerName" data-a="nation:${i}"><b>${tag(i)} ›</b><small>${rateText(i)}</small></button>
 ${btn("negotiate:" + i, linked(me, i) ? "Avtal finns" : "Förhandla", "compact", !isHuman(me) || linked(me, i) || current().attention < 1)}
 </div>`,
    )
    .join("");
  const season = accounts.months
    .slice(-3)
    .flatMap((m) => m.flows)
    .filter(
      ([k, v, x]) =>
        x.startsWith("Avtal med ") ||
        ["Import", "Export", "Inköp", "Försäljning", "Handelskostnader"].includes(x),
    );
  const log = season
    .map(([k, v, x]) =>
      row(
        esc(x),
        sign(v, 2) + " " + (materials.includes(k) ? goods[k] : k === 14 ? coins[me] : coins[k - 48]),
      ),
    )
    .join("");
  return `<div class="roomTitle"><div><div class="eyebrow">${names[me]} · ${date(turn)}</div><h1>Handel</h1></div>
 <div>${btn("financeView", modes[policy.coin] + " · Byt betalning", "compact", watch)} ${btn("report:group:finance", "Finans ›", "link")}</div></div>
 ${summary?.stop ? btn("view:politics", esc(summary.stop) + " ›", "alarm wide reportWarning") : ""}
 <div class="roomGrid"><div class="reportLeft">
 ${stockPanel()} ${btn("mart", "Specialhandel · produkter och metoder ›", "wide")} ${btn("plans", "Användning och värde ›", "wide")}
 ${row("Mat utan ny skörd", num(seasons(c.slice(me * 96, me * 96 + 96)), 1) + " säsonger")}
 ${row("Statskassa", num(mine(14), 2) + " " + coins[me])}
 ${section("Pågående avtal", agreements || "<p>Inga aktiva varuavtal.</p>")}
 ${section("Senaste säsongens handel", log || "<p>Inga transaktioner.</p>")}
 </div><div class="reportRight">
 ${offers ? "<h3>Inkomna förslag</h3>" + offers : ""}
 <div class="row tradeHeading"><h3>Handelspartner</h3><small>${Math.floor(current().attention)} beslut kvar</small></div>
 ${partners || "<p>Inga kända handelspartner.</p>"}
 </div></div>`;
}
function financeRows(p) {
  return known
    .filter((i) => i !== me && Number.isFinite(p.last["fx" + i]))
    .map((i) => ["fx" + i, coins[me] + " / " + coins[i], 0, 5, i]);
}
function forexTable(rows, now, windowed) {
  return `<div class="fxTitle">1 ${coins[me]} i andra valutor</div><div class="fxTable"><div class="fxLine tableLabel"><span>Valuta</span><span>Kurs</span><span>Ändring</span><span>I reserv</span></div>
 ${
   rows
     .map(([k, title, p, digits, i]) => {
       const rate = now.last[k],
         previous = now.first[k],
         change = previous ? (rate / previous - 1) * 100 : null,
         trend = availableQuotes(windowed, now, k);
       return `<button class="fxLine" data-a="report:key:${k}" aria-pressed="${reportState.key === k}"><span><b>${coins[i]}</b> · ${names[i]}${tinyTrend(trend.map((p) => p.last[k]))}</span><span>${num(rate, digits)}</span><span class="${change > 0 ? "green" : change < 0 ? "red" : ""}">${change == null ? "–" : sign(change, 2) + " %"}</span><span>${num(now.last[48 + i], 2)}</span></button>`;
     })
     .join("") || "<p>Inga kända kurser för perioden.</p>"
 }</div>
 <div class="reportFoot">${btn("financeView", "Penningpolitik ›", "link")}${btn("report:group:trade", "Handel ›", "link")}</div>`;
}
function availableQuotes(windowed, now, key) {
  // Do not connect a line across a gap in contact.
  let first = windowed.indexOf(now),
    last = first;
  while (first > 0 && Number.isFinite(windowed[first - 1].last[key])) first--;
  while (last < windowed.length - 1 && Number.isFinite(windowed[last + 1].last[key])) last++;
  return windowed.slice(first, last + 1);
}
function quoteSummary(d, now) {
  const [k, , , , i] = d,
    rate = now.last[k],
    prior = now.first[k];
  return `<div class="balance">1 ${coins[me]} = ${num(rate, 5)} ${coins[i]} ${prior ? `<b class="${rate > prior ? "green" : rate < prior ? "red" : ""}">${sign((rate / prior - 1) * 100, 2)} %</b>` : ""}</div>
 <small>1 ${coins[i]} = ${num(1 / rate, 5)} ${coins[me]}</small>`;
}

function economyDetails(period) {
  const cash = coins[me],
    use = new Map(),
    imports = Array(20).fill(0),
    exports = Array(20).fill(0);
  let taxes = 0,
    mint = 0;
  for (const [k, v, label] of period.flows) {
    if (k === "use") use.set(label, (use.get(label) || 0) + v);
    if (k === 14 && label === "Skatter") taxes += v;
    if (k === 14 && label === "Penningutgivning") mint += v;
    if (
      materials.includes(k) &&
      (["Import", "Export"].includes(label) || label.startsWith("Avtal med "))
    ) {
      (v > 0 ? imports : exports)[k] += Math.abs(v);
    }
  }
  const value = (xs) => sum(xs.map((n, k) => priceOf(k) * n));
  const special = period.totals.craftTrade || [0, 0];
  const x = value(exports) + special[0],
    m = value(imports) + special[1],
    gross = sum([...use.values()]),
    spending = period.totals[14]?.[1] || 0;
  return `<div class="roomGrid localAccounts"><section class="reportLeft">
 <div class="eyebrow">Inrikes · ${cash}</div><h3>Inhemsk omsättning</h3>
 ${row("Varor och tjänster", num(gross, 2) + " " + cash)}
 ${row("Per invånare", period.last[0] ? num(gross / period.last[0], 3) : "–")}
 ${[...use].map(([label, n]) => row(esc(label), num(n, 2) + " · " + pct(n / gross))).join("")}
 ${section("Statens finanser", row("Skattesats vid periodslut", pct(period.last[17])) + row("Skatteintäkter", num(taxes, 2)) + row("Offentliga utgifter", num(spending, 2)) + row("Budgetsaldo före utgivning", sign(taxes - spending, 2)) + row("Nya pengar", num(mint, 2)))}
 </section><section class="reportRight">
 <div class="eyebrow">Utrikes · varukorgar</div><h3>Utrikeshandel</h3>
 ${row("Specialhandel · ut / in", num(special[0], 2) + " / " + num(special[1], 2))} ${row("Export", num(x, 2))}${row("Import", num(m, 2))}${row("Handelsbalans", sign(x - m, 2))}
 <div class="section"><h3>Handlade mängder</h3>
 <div class="fxLine tableLabel"><span>Vara</span><span>Ut</span><span>In</span><span>Netto in</span></div>
 ${materials.map((k) => `<div class="fxLine"><span>${goods[k]}</span><span>${num(exports[k], 2)}</span><span>${num(imports[k], 2)}</span><span>${sign(imports[k] - exports[k], 2)}</span></div>`).join("")}</div>
 ${btn("report:group:trade", "Handel och avtal ›", "link")}</section></div>`;
}
