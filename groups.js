function preparation(i, j) {
  const g = states[i],
    b = g.bodies[j];
  if (!b) return 0;
  const share = Math.min(1, g.staff / Math.max(0.01, g.load));
  return (
    quality(i, j) * (Number(active(i, j, 0)) + 0.65 * active(i, j, 1)) * share * (0.75 + b.fund * 0.25)
  );
}
function refreshBudget(i) {
  const g = states[i];
  assess(i);
  g.budget = g.limit;
  g.attention = g.limit;
}
const yields = [
  ["Skörd", "föda", "arbetare"],
  ["Uttag", "trä + malm + sten", "arbetare"],
  ["Teknikvinst", "teknik", "arbetare"],
  ["Utdelad välfärd", "föda", "arbetare"],
  ["Rekryter", "soldater", "arbetare"],
  ["Exportvärde", "varukorgar", "affär"],
  ["Granskningsstyrka", "poäng", "valutaenhet"],
];
function trackProduction(e) {
  const g = current(),
    workers = e[46],
    out = [e[3], e[27] + e[28] + e[16], e[15] - production.before[me * 96 + 6], e[5], e[6]];
  g.result = out.map((x, j) => [x, workers * mine(21 + j), turn]);
}
function trackOutside(e, prior) {
  const g = current();
  g.result ??= [];
  const trades = accounts.pending.filter(
    ([h, v, s]) => materials.includes(h) && v < 0 && (s === "Export" || s.startsWith("Avtal med ")),
  ).length;
  g.result[5] = [mine(35) - prior[me * 96 + 35], trades, turn - 1];
  const a = delegate(me, 6, 4),
    b = g.bodies[a],
    cost = b ? price(me, 6, b.mask, b.fund) * g.paid : 0;
  g.result[6] = [a >= 0 ? quality(me, a) * b.free : 0, cost, turn - 1];
}
function groupCard(j) {
  const g = current(),
    b = g.bodies[j],
    r = g.result?.[j];
  return (
    '<div class="groupCard">' +
    (r && r[1] > 0
      ? row(yields[j][0] + " · " + date(r[2]), num(r[0], 5) + " " + yields[j][1]) +
        row("Per " + yields[j][2], num(r[0] / r[1], 6))
      : "<small>Ingen mätbar insats ännu.</small>") +
    (b ? row("Beredning per säsong", num(preparation(me, j), 2) + " poäng") : "") +
    "</div>"
  );
}
function groupsRoom() {
  const g = current();
  return `<div class="roomTitle"><div><div class="eyebrow">${names[me]} · ${monthName()}</div><h1>Gruppernas effektivitet</h1></div>
 ${btn("attention", Math.floor(g.attention) + " av " + g.budget + " beslut kvar", "compact")}</div>
 <div class="roomGrid"><div class="reportLeft"><h3>Senaste produktion</h3>
 ${topics
   .map((j) => {
     const r = g.result?.[j],
       [metric, unit, input] = yields[j];
     const info =
       r && r[1] > 0
         ? num(r[0], 5) + " " + unit + " / " + num(r[1], 2) + " " + input + " · " + date(r[2])
         : "Ingen mätbar insats";
     return btn(
       "office:" + (league(me, j)?.members[0] ?? j),
       `<span><b>${factionName(me, j)}</b> · ${metric}<small>${info}</small></span><strong>${r && r[1] > 0 ? num(r[0] / r[1], 6) : "–"}<small>per ${input}</small></strong>`,
       "groupLine",
     );
   })
   .join("")}</div><div class="reportRight">
 <h3>Beredning inför nästa säsong</h3>
 ${row("Kapacitet / belastning", num(g.staff, 2) + " / " + num(g.load, 2))}
 ${row("Nästa ram · prognos", g.limit + " beslut")}
 ${topics
   .filter((j) => !league(me, j) || league(me, j).members[0] === j)
   .map((j) => {
     const b = g.bodies[j],
       prep = preparation(me, j),
       cost = b ? price(me, j, b.mask, b.fund) * g.paid : 0;
     return btn(
       "office:" + (league(me, j)?.members[0] ?? j),
       `<span><b>${b ? orgName(me, j) : factionName(me, j)}</b><small>${b ? num(prep, 2) + " poäng · " + num(cost, 2) + " " + coins[me] + " i drift" : "Utan organ"}</small></span><strong>${b ? (cost ? num(prep / cost, 2) : "–") : "Inrätta +"}<small>${b ? "poäng / " + coins[me] : ""}</small></strong>`,
       "groupLine",
     );
   })
   .join("")}</div></div>`;
}
