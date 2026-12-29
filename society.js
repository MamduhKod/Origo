// Goods use their inventory offsets in the shared Blood buffer.
const materials = [1, 2, 3, 18, 19];
const material = {
  1: ["Föda", 1, 0.88, "Hushåll, matstöd och rekrytering"],
  2: ["Trä", 2, 0.42, "Smide, forskning, jordbruk, hus och rekrytering"],
  3: ["Malm", 3, 0.25, "Smide och forskning · fyndigheter töms"],
  18: ["Sten", 1.5, 0.09, "Bostäder och försvarsverk · bryts i höglänt mark"],
  19: ["Verktyg", 6, 0.045, "Odling, forskning och försvar · 1 trä + 1 malm"],
};
const plans = [
  ["Bygg reserver", {}, 5, "Spara för handel och kommande satsningar"],
  ["Säkra maten", { 2: 2, 19: 1 }, 0, "+3 föda"],
  ["Bygg bostäder", { 2: 1, 18: 2 }, 3, "Upp till +0,55 invånare"],
  ["Utveckla tekniken", { 3: 1, 19: 1 }, 2, "Teknik efter utbildningsnivå"],
  ["Stärk försvaret", { 18: 2, 19: 1 }, 4, "Upp till +0,42 soldater"],
];
const priceOf = (k) => material[k]?.[1] ?? 0;
const rockAt = (p) => unit((t[8 * p + 6] - 0.42) * 2.7);
function scarcity(i, k) {
  const demand = plans[states[i].goal][1][k] || 0;
  return (
    unit(1 - at(i, k) / Math.max(0.01, at(i, 0) * (material[k][2] + 0.056 * demand))) +
    0.28 * (demand > 0)
  );
}
function goalValue(i, n) {
  return [at(i, 19), at(i, 1) / Math.max(0.01, 0.19 * at(i, 0)), at(i, 0), at(i, 6), at(i, 7)][n];
}
function setGoal(i, n) {
  const g = states[i],
    start = goalValue(i, n);
  g.goal = n;
  g.since = turn;
  g.motions = g.motions.filter((m) => m.course !== n);
  g.initial = start;
  g.target = [
    Math.max(start * 1.25, at(i, 0) * 0.08),
    Math.max(6, start + 1),
    start * 1.5,
    start + 0.25,
    Math.max(start * 1.4, at(i, 0) * 0.12),
  ][n];
  field(i, 12, n);
}
function chooseCourse(i, initial = false) {
  const g = states[i],
    v = needs(i),
    pop = at(i, 0);
  const urgency = [
    g.trade + 0.35 * at(i, 16),
    v[0] + 0.38 * unit(1 - at(i, 1) / (0.76 * pop)),
    unit(pop / (at(i, 11) * 17)) * 0.75,
    v[2] * 0.62 + at(i, 16) * 0.22,
    v[4] + 0.45 * at(i, 9),
  ];
  const weights = plans.map((p, n) => {
    const j = p[2],
      a = delegate(i, j, 3);
    return (
      urgency[n] +
      g.strength[j] * 0.55 +
      (a >= 0 ? quality(i, a) * g.bodies[a].free : 0.0) +
      0.16 * roll(i, n + 70, 0)
    );
  });
  const n = weights.indexOf(Math.max(...weights));
  if (initial) setGoal(i, n);
  else if (turn - g.since >= 8 && weights[n] > weights[g.goal] + 0.12 && at(i, 14) >= 3)
    changeCourse(i, n);
}
// Sectors are economic inputs. Their joint activity accumulates into constituencies.
// An association can cover more than one sector, a charter fixes its jurisdiction.
const roots = ["Jordbruks", "Bruks", "Lärdoms", "By", "Gräns", "Handels", "Lag"];
const constituents = ["odlare", "hantverkare", "lärare", "bybor", "soldater", "köpmän", "lagkunniga"];
function league(i, j) {
  return states[i].leagues.find((l) => l.members.includes(j));
}
function seats(i) {
  return states[i].leagues.map((l) => l.members[0]);
}
function delegate(i, j, right) {
  const a = league(i, j)?.members[0] ?? j;
  return active(i, a, right) ? a : -1;
}
function orgName(i, j) {
  const g = states[i],
    a = league(i, j),
    members = a?.members ?? [j],
    b = g.bodies[members[0]];
  const suffix = did(b, 4) ? "tinget" : did(b, 3) ? "styrelsen" : did(b, 2) ? "nämnden" : "rådet";
  return members.map((k, n) => (n ? roots[k].toLowerCase() : roots[k])).join("- och ") + suffix;
}
function factionName(i, j) {
  const a = league(i, j);
  if (!a) return domains[j];
  const name = a.members.map((k) => constituents[k]).join(" och ");
  return name[0].toUpperCase() + name.slice(1);
}
function found(i, j, why, members = [j]) {
  const g = states[i],
    l = { members, born: turn, why, quiet: 0 };
  g.leagues.push(l);
  return l;
}
function charter(i, j) {
  const g = states[i],
    l = league(i, j);
  if (!l) found(i, j, "Initiativ från ledningen");
  else if (l.members[0] !== j) {
    l.members = l.members.filter((k) => k !== j);
    found(i, j, "Eget mandat från ledningen");
  }
}
function organize(i) {
  const g = states[i],
    v = needs(i),
    k = i * 96,
    pop = Math.max(2, at(i, 0));
  // Observed activity, pressure and repeated support all matter.
  const output = [
    events[k + 3] / (0.33 * pop),
    (events[k + 27] + events[k + 28] + events[k + 16]) / (0.12 * pop),
    events[k + 7] / (0.029 * pop),
    events[k + 5] / (0.022 * pop),
    at(i, 7) / (0.13 * pop),
    g.trade,
    g.court + g.breach * 0.3,
  ];
  const link = topics.map(() => topics.map(() => 0));
  const join = (a, b, n) => {
    link[a][b] += n;
    link[b][a] += n;
  };
  const work = unit((at(i, 13) + refinedBatches(i)) / (0.014 * pop)),
    course = g.productionGoal ?? g.goal,
    lead = plans[course][2];
  const last = craft(i).last,
    lot = last?.id ? getLot(i, last.id) : null;
  if (lot && last.use) join(2, lead, unit(last.use / (0.014 * pop)) * (lot.type === 2 ? 1 : 0.5));
  join(1, lead, work);
  join(0, 3, unit(v[0] + g.unrest));
  join(3, 6, unit(g.unrest * 2 + g.breach * 0.4 + at(i, 72)));
  join(4, 3, g.damage);
  join(1, 2, unit(events[k + 7] / (0.035 * pop)) * 0.55);
  for (const o of accords)
    if (i === o.a || i === o.b) {
      const h = i === o.a ? o.y : o.x;
      join(5, h === 1 ? 0 : 1, 0.6);
      if (plans[course][1][h]) join(5, lead, 0.85);
    }
  for (const j of topics) {
    const effort =
      0.34 * unit(output[j]) +
      0.36 * v[j] +
      0.23 * g.strength[j] +
      0.18 * (g.programs[j] > turn) +
      0.15 * (j === lead) * work;
    g.momentum[j] = 0.79 * g.momentum[j] + 0.21 * effort;
    for (const h of topics) g.ties[j][h] = 0.81 * g.ties[j][h] + 0.19 * unit(link[j][h]);
  }
  for (const l of [...g.leagues]) {
    const [a, b] = l.members;
    if (g.bodies[a]) continue;
    l.quiet = Math.max(...l.members.map((j) => g.momentum[j])) < 0.24 ? l.quiet + 1 : 0;
    if (l.quiet >= 6) {
      note(i, factionName(i, a) + " upplöstes när stödet föll.");
      g.leagues.splice(g.leagues.indexOf(l), 1);
    } else if (b != null && g.ties[a][b] < 0.12) {
      l.members.pop();
      note(i, "Samarbetet mellan " + constituents[a] + " och " + constituents[b] + " upphörde.");
    }
  }
  const rank = topics.slice().sort((a, b) => g.momentum[b] - g.momentum[a]);
  for (const j of rank) {
    const l = league(i, j);
    if (l && (l.members.length > 1 || g.bodies[j])) continue;
    const h = rank
      .filter((b) => b !== j && !league(i, b) && g.momentum[b] > 0.17)
      .sort((a, b) => g.ties[j][b] - g.ties[j][a])[0];
    const pair = h != null && g.ties[j][h] > 0.29;
    if (!l && g.momentum[j] < (pair ? 0.265 : 0.39)) continue;
    if (l && !pair) continue;
    const reason = pair
      ? j === 5 || h === 5
        ? "Gemensamma leveranser"
        : [j, h].includes(lead) && work > 0
          ? plans[course][0]
          : "Gemensamt tryck i " + domains[j].toLowerCase()
      : g.programs[j] > turn
        ? titles[j]
        : v[j] > unit(output[j])
          ? "Behov inom " + domains[j].toLowerCase()
          : "Växande verksamhet inom " + domains[j].toLowerCase();
    const group = l || found(i, j, reason);
    if (pair) {
      group.members.push(h);
      group.born = turn;
      group.why = reason;
    }
    note(i, factionName(i, j) + " organiserar sig. " + reason + ".");
  }
  if (!isHuman(i) && turn % 4 === 0) chooseCourse(i);
}
function proposedRights(i, j) {
  const g = states[i],
    team = league(i, j)?.members ?? [j];
  return (
    1 |
    (g.strength[j] > 0.2 || team.length > 1 ? 2 : 0) |
    (g.momentum[j] > 0.33 || team.length > 1 ? 4 : 0) |
    (g.preference + g.loyal[j] + g.strength[j] > 1.45 ? 8 : 0) |
    (team.includes(6) ? 16 : 0) |
    (g.confidence > 0.56 && g.preference > 0.62 && g.loyal[j] > 0.5 ? 32 : 0)
  );
}

function upgradeSociety(s) {
  if (!s.legacy && s.states[me].leagues) return;
  for (const i of ids) {
    const g = states[i];
    g.leagues ??= [];
    g.ties ??= topics.map(() => topics.map(() => 0));
    g.momentum ??= topics.map(() => 0);
    for (const j of topics) if (g.bodies[j] && !league(i, j)) found(i, j, "Tidigare mandat");
    field(i, 13, 0);
    setGoal(i, 0);
  }
  if (order === 0) order = 5;
  if (s.accounts)
    for (const v of [s.accounts.base, ...s.accounts.months.map((m) => m.v)]) {
      v[18] ??= 0;
      v[19] ??= 0;
    }
}
function workGain(n, work, e, before, army) {
  return [
    e[18],
    work * 3,
    work * 0.55 * (1 - e[8]),
    (2 * work * before[8]) / before[0],
    Math.min(work * 0.42, Math.max(0, army - before[7] * 0.96 - e[6])),
  ][n];
}
function recordWork(e) {
  const g = current(),
    n = g.goal,
    p = plans[n],
    work = mine(13),
    before = production.before,
    k = me * 96;
  let value = 0,
    limit = Math.max(0, before[k] * 0.014 - refinedBatches(me)),
    short = 0;
  for (const [h, qty] of Object.entries(p[1])) {
    const id = +h;
    post(id, -qty * work, p[0]);
    value += priceOf(id) * qty * work;
    const made = { 2: e[27] - e[18], 3: e[28] - e[18], 18: e[16], 19: e[18] }[id];
    const capacity = (before[k + id] + made) / qty;
    if (capacity < limit - 1e-8) {
      short = id;
      limit = capacity;
    }
  }
  post("use", value * e[45], p[0]);
  const extra = craft(me).last;
  if (extra?.use)
    post(
      "use",
      sum(Object.entries(p[1]).map(([h, q]) => q * priceOf(h))) * extra.eff * e[45],
      productName(getLot(me, extra.id)),
    );
  const actual = workGain(n, work + (extra?.eff || 0), e, before.slice(k, k + 96), mine(7));
  g.work = { n, turn, short, actual, work, share: (work + refinedBatches(me)) / (0.014 * before[k]) };
}
function outcomeText(g) {
  const w = g.work;
  if (!w || w.n !== g.goal) return "Nästa produktion om " + [2, 1, 3][phase] + " mån.";
  return (
    `+${num(w.actual, w.n === 3 ? 4 : 2)} ${["verktyg smidda", "föda", "invånare", "teknik", "soldater"][w.n]}` +
    (w.short ? " · Brist på " + goods[w.short] : w.n ? ` · ${pct(w.share)} genomfört` : "")
  );
}
function progress(g) {
  const n = g.goal,
    val = goalValue(me, n),
    d = n === 3 ? 3 : 1;
  return (
    (val >= g.target ? "✓ " : "") +
    num(val, d) +
    " / " +
    num(g.target, d) +
    " " +
    ["verktyg", "säs. mat", "invånare", "teknik", "soldater"][n]
  );
}
function politicalRows() {
  return [...seats(me), ...topics.filter((j) => !league(me, j))];
}
function formationDetail(j) {
  const g = current(),
    a = league(me, j);
  if (!a) return row("Organisering", pct(g.momentum[j]));
  return (
    tiny(date(a.born) + " · " + esc(a.why)) +
    a.members.map((k) => row(domains[k] + " · mobilisering", pct(g.momentum[k]))).join("") +
    (a.members.length > 1 ? tiny("Ett mandat för båda områdena. En röst vid lagstiftning.") : "")
  );
}
function foreignClues(i, level) {
  const g = current(),
    deal = accords.find((o) => (o.a === me && o.b === i) || (o.a === i && o.b === me));
  const o = g.offers.find((o) => o.a === i);
  let result = level >= 2 ? row("Inriktning", plans[states[i].goal][0]) : "";
  if (deal) {
    const s = ourSide(deal);
    result += row(
      "Nästa leverans",
      `+${num(s.receive, 1)} ${goods[s.in]} · −${num(s.pay, 1)} ${goods[s.out]}`,
    );
    const demand = plans[g.goal][1][s.in];
    if (demand)
      result += row("Andel av målets materialbehov", pct(s.receive / (mine(0) * 0.014 * demand)));
  } else if (o) result += row("Senaste krav", o.kind ? "Tribut" : num(o.back, 1) + " " + goods[o.y]);
  return result;
}
function goalCard() {
  const g = current();
  return btn(
    "plans",
    `<span class="row"><small>Rikets mål · Material</small><span>Ändra ›</span></span><b>${plans[g.goal][0]}</b><span>${progress(g)}</span>${bar(unit(goalValue(me, g.goal) / g.target))}<small>${outcomeText(g)}</small>`,
    "course",
  );
}
function recipe(n) {
  const input = Object.entries(plans[n][1])
    .map(([k, q]) => q + " " + goods[k])
    .join(" + ");
  return (input ? input + " → " : "") + plans[n][3];
}
function planView() {
  const g = current(),
    n = g.goal,
    work = g.work;
  const cost = mine(0) * 0.014,
    p = plans[n],
    forecast = planForecast();
  modal(
    "Rikets mål",
    `<div class="eyebrow">${p[0]} · ${progress(g)}</div>
 ${bar(unit(goalValue(me, n) / g.target))}
 ${
   work?.n === n
     ? `<div class="block"><b>${date(work.turn)} · ${outcomeText(g)}</b>${
         n && work.work > 0.0001
           ? tiny(
               Object.entries(p[1])
                 .map(([k, q]) => "−" + num(q * work.work, 2) + " " + goods[k])
                 .join(" · "),
             )
           : ""
       }</div>`
     : ""
 }
 ${craftSummary()}<div class="row"><h3>Material</h3>${btn("desk:trade", "Handla ›", "link")}</div>
 <div class="matRow matHead"><span>Vara · användning</span><span>Lager</span><span>Behov¹</span><span>Värde²</span></div>
 ${materials
   .map((k) => {
     const need = cost * (p[1][k] || 0);
     return `<div class="matRow ${need ? "used" : ""}"><span><b>${material[k][0]}</b><small>${material[k][3]}</small></span><span>${num(mine(k), 1)}</span><span class="${need > mine(k) ? "red" : ""}">${need ? num(need, 1) : "–"}</span><span>${num(priceOf(k), 1)}</span></div>`;
   })
   .join("")}
 ${tiny("¹ Grundmetod utan förädling. ² Varukorgar per enhet.")} ${btn("atelier", "Förädling, forskning och import ›", "wide")}
 <div class="planList"><div class="row"><h3>Prognos · normalt väder</h3><span>Byte · 1 beslut + 3 ${coins[me]}</span></div>
 ${plans.map(([name], j) => btn("plan:" + j, `<span><b>${name}</b><small>${forecast[j].formula}</small></span><strong>${forecast[j].text}</strong>`, "planChoice " + (j === n ? "current" : ""), watch || j === n || mine(14) < 3)).join("")}
 ${tiny("Kassa " + num(mine(14), 1) + " " + coins[me] + " · Prognosen utgår från dagens lager.")}</div>`,
  );
}
function handlePlan(op, i) {
  if (op === "plans") {
    planView();
    return true;
  }
  if (op !== "plan") return false;
  if (!isHuman(me) || !plans[i] || current().goal === i || mine(14) < 3 || !spendDecision(true))
    return true;
  changeCourse(me, i);
  spent("", 0);
  return true;
}

// Groups compare the output they can secure with their own priorities.
// A motion carries the proposed allocation from the day it was submitted.
function lobby(i, j) {
  const g = states[i],
    l = league(i, j);
  if (!l || turn - g.since < 8 || g.motions.some((m) => m.course != null)) return;
  const pressure = needs(i);
  const scores = plans.map(([, inputs, benefit], n) => {
    const support = sum(
      l.members.map((h) =>
        h === benefit ? 1 : h === 1 && inputs[19] ? 0.38 : h === 6 && n === 0 ? 0.25 : 0,
      ),
    );
    const ready = Math.min(
      1,
      ...Object.entries(inputs).map(([k, q]) => at(i, +k) / (at(i, 0) * 0.014 * q)),
    );
    return support * (0.4 + pressure[benefit] + 0.35 * ready + g.strength[benefit]);
  });
  const n = scores.indexOf(Math.max(...scores));
  if (scores[n] > 1.03 && scores[n] > scores[g.goal] + 0.26) return n;
}
function changeCourse(i, n) {
  const g = states[i];
  add(i, 14, -3, "Ny materialpolitik");
  setGoal(i, n);
  g.work = null;
  note(i, plans[n][0] + " · " + recipe(n) + ".");
}
function courseMotion(m, index) {
  const g = current(),
    n = m.course,
    next = plans[n];
  modal(
    motionTitle(me, m),
    `<div class="eyebrow">${sourceName(me, m.j)} · ${m.end - turn} säs. kvar</div>
 ${formationDetail(m.j)}
 ${row("Ersätter", plans[g.goal][0])}
 <div class="block"><b>${recipe(n)}</b>${Object.entries(next[1])
   .map(([h, q]) =>
     row(material[h][0] + " · lager / behov", num(mine(+h), 1) + " / " + num(mine(0) * 0.014 * q, 1)),
   )
   .join("")}</div>
 ${row("Statskassa", num(mine(14), 1) + " " + coins[me])}
 ${btn("resolve:" + index + ":1", "Byt mål · 3 " + coins[me], "wide gold", g.attention < 1 || mine(14) < 3)}
 ${btn("resolve:" + index + ":0", "Avslå", "wide", g.attention < 1)}
 ${btn("plans", "Jämför mål och material ›", "link")}`,
  );
}

// Frozen ledger, policy, climate and borders. Only priority and switching fee differ.
function planForecast() {
  return plans.map(([, input], n) => {
    const copy = c.slice();
    copy[me * 96 + 12] = n;
    if (n !== current().goal) copy[me * 96 + 14] = Math.max(0, mine(14) - 3);
    const batch = allocateCraft(me, copy.slice());
    const [next, e] = counter([t, copy, r], 7, policy, turn + 1);
    const work = next[13],
      out = workGain(n, work + batch.eff, e, copy.subarray(me * 96, me * 96 + 96), next[7]);
    const text = `+${num(out, n === 3 ? 4 : 2)} ${["smidda verktyg", "föda", "invånare", "teknik", "soldater"][n]}`;
    let formula = Object.entries(input)
      .map(([k, q]) => `${num(work * q, 2)} ${goods[k]}`)
      .join(" + ");
    if (batch.use)
      formula =
        (work > 1e-8 ? formula + " + " : "") +
        num(batch.use, 2) +
        " " +
        productName(getLot(me, batch.id));
    return {
      text,
      formula: n ? (work + batch.use > 0 ? formula : "Material saknas") : "Spara överskottet",
    };
  });
}
