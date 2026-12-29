// The same political model runs for all polities, including newly independent ones.
const domains = [
    "Försörjning",
    "Industri",
    "Utbildning",
    "Välfärd",
    "Försvar",
    "Handel",
    "Rättskipning",
  ],
  rights = [
    "Utreda",
    "Lägga motioner",
    "Verkställa",
    "Fatta egna beslut",
    "Granska och stoppa",
    "Stifta lag",
  ],
  lawNames = [
    "Krig kräver rådets stöd",
    "Begränsa sedelpressen",
    "Fredade matlager",
    "Skydda självständiga organ",
  ],
  lawHelp = [
    "Ett anfall kräver en majoritet bland organ med beslutsrätt och ett fientligt mål.",
    "Förbjud snabb utgivning av pengar.",
    "Förbjud avtal som skulle lämna mindre än två säsongers mat.",
    "Mandat och självständighet kan inte dras in ensidigt.",
  ],
  topics = domains.map((_, j) => j),
  unit = (x) => clamp(x, 0, 1),
  field = (i, j, v) => (c[i * 96 + j] = v),
  add = (i, j, v, category = "Provinsdelning") => {
    if (i === me && stockKey(j)) post(j, v, category);
    return field(i, j, at(i, j) + v);
  },
  adjust = (i, j, v) => field(i, j, unit(at(i, j) + v)),
  rel = (i, j) => r[i * M + j],
  bond = (i, j, v) => (r[i * M + j] = r[j * M + i] = clamp(rel(i, j) + v, -1, 1)),
  isHuman = (i) => i === me && !watch && !states[i].ousted,
  did = (office, right) => Boolean(office && office.mask & (1 << right)),
  current = () => states[me],
  sum = (xs) => xs.reduce((a, b) => a + b, 0),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
let states = [],
  accords = [],
  dispatch = [],
  alertText = "",
  flash = "",
  lastReport = "";
function roll(i, key, n = turn) {
  let h =
    (seed ^
      Math.imul(i + 1, 73856093) ^
      Math.imul(n + 71, 19349663) ^
      Math.imul(key + 55, 83492791)) >>>
    0;
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function note(i, text, urgent = false) {
  const g = states[i];
  g.history.unshift([turn, text]);
  g.history.length = Math.min(48, g.history.length);
  if (i === me) {
    dispatch.push(text);
    if (urgent && !watch) alertText = text;
  }
}
function polity(i) {
  return {
    goal: 0,
    since: turn,
    target: 0,
    initial: 0,
    leagues: [],
    momentum: topics.map(() => 0),
    ties: topics.map(() => topics.map(() => 0)),
    preference: at(i, 39),
    bodies: topics.map(() => null),
    loyal: topics.map(() => 0.52),
    strength: topics.map((j) => 0.08 + 0.14 * roll(i, j, 0)),
    laws: [false, false, false, false],
    motions: [],
    offers: [],
    history: [],
    programs: topics.map(() => 0),
    cooldown: topics.map(() => 0),
    focus: -1,
    until: 0,
    attention: 3,
    limit: 3,
    load: 0,
    staff: 0,
    drain: 0,
    paid: 1,
    confidence: 0.64,
    tradition: 0.25,
    trade: 0,
    damage: 0,
    unrest: 0,
    rebellion: 0,
    debts: 0,
    fracture: 0,
    patron: -1,
    court: 0,
    ousted: false,
    born: turn,
    peak: at(i, 0),
    parent: -1,
    scouts: ids.map(() => 0),
    bluff: 0,
    breach: 0,
    follow: [],
    contacts: [],
    offerAfter: 0,
    exiles: 0,
  };
}
function setupPolities() {
  dispatch = [];
  alertText = flash = lastReport = "";
  accords = [];
  states = ids.map(polity);
  for (const i of ids.filter(alive)) {
    assess(i);
    if (isHuman(i)) setGoal(i, 0);
    else chooseCourse(i, true);
    refreshBudget(i);
    compose(i);
  }
  setupCraft();
  for (const i of ids.filter(alive)) approach(i);
}
function power(i) {
  return at(i, 7) * (0.52 + at(i, 4)) * (0.7 + at(i, 20) * 0.4) * (1 + at(i, 6) * 0.12);
}
function estimate(i, j) {
  let error = clamp(0.65 - at(i, 73) * 0.35 - Math.abs(rel(i, j)) * 0.4, 0.04, 0.65);
  if (states[i].scouts[j] > turn) error *= 0.2;
  return (
    power(j) *
    Math.max(
      0.16,
      1 +
        error * (roll(i, 200 + j, Math.floor(turn / 4)) * 2 - 1) +
        (states[i].scouts[j] > turn ? 0 : at(j, 79)),
    )
  );
}
function finance(i) {
  return Math.max(0.22, at(i, 0) * 0.0035);
}
function price(i, j, mask, fund) {
  return (
    finance(i) * (0.24 + 0.09 * rights.filter((_, k) => mask & (1 << k)).length) * (fund + 1) * 0.65
  );
}
function quality(i, j) {
  const g = states[i],
    b = g.bodies[j];
  if (!b) return 0;
  return unit(b.skill * (0.4 + 0.6 * g.paid) * (0.65 + 0.35 * b.trust) * (1 - 0.48 * b.capture));
}
function legitimacy(i, j) {
  const g = states[i],
    b = g.bodies[j];
  return b ? unit(b.trust * 0.52 + g.loyal[j] * 0.28 + at(i, 5) * 0.2) : 0;
}
function active(i, j, right) {
  return did(states[i].bodies[j], right) && states[i].paid > 0.25;
}
function courtPower(i) {
  let g = states[i];
  return Math.max(0, ...topics.map((j) => (active(i, j, 4) ? quality(i, j) * g.bodies[j].free : 0)));
}
function majority(i, law) {
  const g = states[i],
    votes = topics.filter((j) => active(i, j, 5));
  if (!votes.length) return true;
  return (
    votes.filter((j) =>
      law === 3 ? g.bodies[j].free > 0.32 : !league(i, j)?.members.includes([4, 3, 5][law]),
    ).length >
    votes.length / 2
  );
}
function canAttack(i, j) {
  if (states[i].patron >= 0 || states[j]?.patron === i) return false;
  if (!states[i].laws[0]) return true;
  const voters = topics.filter((x) => active(i, x, 3));
  return (
    rel(i, j) < -0.2 &&
    voters.filter((x) => league(i, x)?.members.includes(4) || rel(i, j) < -0.55).length >
      voters.length / 2
  );
}
function assess(i) {
  const g = states[i],
    pop = at(i, 0);
  g.contacts = ids.filter(
    (j) =>
      j !== i &&
      alive(j) &&
      (diff(at(i, 10), at(j, 10)) < (28 + Math.min(14, at(i, 6) * 2)) ** 2 ||
        Math.abs(rel(i, j)) > 0.08 ||
        g.scouts[j] > turn),
  );
  g.power = balanceOfPower(i);
  field(i, 39, 1 - g.power.leader);
  const count = g.bodies.filter(Boolean).length;
  g.drain = sum(g.bodies.map((b, j) => (b ? price(i, j, b.mask, b.fund) : 0)));
  g.staff =
    1.65 +
    at(i, 20) * 2 +
    sum(
      topics.map(
        (j) =>
          quality(i, j) *
          (0.2 + 0.5 * active(i, j, 0) + 0.7 * active(i, j, 2) + 0.55 * active(i, j, 3)),
      ),
    );
  g.load =
    0.9 +
    Math.sqrt(pop) * 0.044 +
    at(i, 11) * 0.031 +
    g.contacts.length * 0.115 +
    0.28 * accords.filter((a) => a.a === i || a.b === i).length +
    0.25 * count +
    0.32 * g.debts;
  const stress = unit((g.load - g.staff) / Math.max(1, g.staff));
  g.limit = clamp(
    Math.round(2.7 + at(i, 20) + sum(topics.map((j) => preparation(i, j))) - 2 * stress),
    1,
    8,
  );
  g.budget ??= g.limit;
  g.court = courtPower(i);
  field(i, 72, stress);
  field(
    i,
    73,
    unit(sum(topics.map((j) => quality(i, j) * (active(i, j, 0) + 0.4 * active(i, j, 2)))) * 0.5),
  );
  field(i, 74, clamp(g.court + g.confidence - 0.62 - g.debts * 0.18, -1, 1));
  field(
    i,
    75,
    Number((g.laws[0] && (!isHuman(i) || order !== 2 || !canAttack(i, aim))) || g.patron >= 0),
  );
  const hunger = unit(1 - at(i, 1) / (0.42 * pop));
  field(
    i,
    76,
    unit(
      0.26 * hunger +
        0.3 * stress +
        0.45 * (1 - at(i, 4)) +
        0.28 * (1 - g.confidence) +
        0.16 * g.damage +
        0.18 * g.unrest,
    ),
  );
  field(i, 77, g.until > turn ? g.focus + 1 : 0);
  field(i, 78, g.patron + 1);
  field(i, 79, g.bluff > turn ? 0.55 : 0);
  for (let j = 0; j < 5; j++) {
    const a = league(i, j)?.members[0] ?? j,
      b = g.bodies[a];
    let mandate = b
      ? quality(i, a) * (0.1 + 0.35 * active(i, a, 2) + 0.68 * active(i, a, 3)) * b.free
      : 0;
    field(
      i,
      90 + j,
      unit(
        mandate * (1 - 0.7 * g.power.review[a]) +
          g.power.shares[a] * 0.6 +
          (g.programs[j] > turn ? 0.48 : 0),
      ),
    );
  }
}
function needs(i) {
  const g = states[i],
    pop = at(i, 0),
    threat = Math.max(
      0,
      ...g.contacts.map(
        (j) => (Math.max(0, -rel(i, j) + 0.045) * estimate(i, j)) / Math.max(1, power(i)),
      ),
    );
  return [
    unit(1 - at(i, 1) / pop + 0.08),
    unit(1 - (at(i, 2) + at(i, 3)) / (pop * 0.53)),
    unit(0.91 - at(i, 8)),
    unit(1.05 - Math.min(at(i, 5), at(i, 4))),
    unit(threat * 0.75 + g.damage + 0.06),
    unit(g.trade * 0.6 + g.contacts.length * 0.075 + Math.max(0, at(i, 34)) * 5),
    unit(1 - g.confidence + g.breach * 0.1 + at(i, 72) * 0.44),
  ];
}
function appoint(i, j, mask, fund, free, review = states[i].bodies[j]?.review ?? -1) {
  const g = states[i],
    old = g.bodies[j],
    prior = g.power.leader;
  if (mask) charter(i, j);
  const previousName = orgName(i, j);
  if (!mask) {
    g.bodies[j] = null;
    g.loyal[j] = unit(g.loyal[j] - 0.15);
    for (const body of g.bodies) if (body?.review === j) body.review = -1;
  } else g.bodies[j] = draftOffice(i, j, mask, fund, free, review);
  if (old) g.confidence = unit(g.confidence - Math.abs(old.free - free) * g.tradition * 0.14);
  assess(i);
  note(
    i,
    (!mask ? previousName : orgName(i, j)) +
      (!mask ? " upplöstes." : old ? " fick nytt mandat." : " inrättades.") +
      " Ledningens makt " +
      shareText(prior) +
      " → " +
      shareText(g.power.leader) +
      ".",
  );
}
function tendency(i, j) {
  const g = states[i],
    b = g.bodies[league(i, j)?.members[0] ?? j];
  return unit(0.14 + g.strength[j] * 0.75 + (b?.capture || 0) * 0.42 + needs(i)[j] * 0.56);
}
function projectCost(i, j) {
  return Math.max(2, Math.ceil(at(i, 0) * [0.035, 0.04, 0.052, 0.065, 0.044, 0.032, 0.039][j]));
}
const reformNames = [
  "Lagerhållning",
  "Verktyg",
  "Lärlingsplatser",
  "Matutdelning",
  "Mobilisering",
  "Handelsresor",
  "Lagprövning",
];
const titles = [
  "Säkra kommande skördar",
  "Utöka gruvdriften",
  "Finansiera lärlingsplatser",
  "Finansiera matstöd",
  "Rusta gränsförsvaret",
  "Skicka handelsdelegationer",
  "Ge lagen en egen väktare",
];
function compose(i) {
  const g = states[i],
    v = needs(i);
  const scores = topics
    .filter(
      (j) =>
        g.cooldown[j] <= turn &&
        g.programs[j] <= turn &&
        !g.motions.some((m) => m.j === j) &&
        !(j === 6 && g.court > 0.45 && g.laws[2]),
    )
    .map((j) => ({
      j,
      w:
        v[j] * 0.65 +
        g.strength[j] * 0.46 +
        0.11 * roll(i, j + 48) +
        0.17 * (delegate(i, j, 1) >= 0) +
        0.22 * g.momentum[j] +
        0.13 * (g.goal !== 0 && plans[g.goal][2] === j),
    }))
    .sort((a, b) => b.w - a.w);
  if (!scores.length || g.motions.length >= 2) return;
  const { j, w } = scores[0];
  if (w < 0.31) return;
  // Organised groups lobby for a charter, then seek control of their portfolio.
  const body = g.bodies[j];
  const petition =
    j !== 6 &&
    league(i, j)?.members[0] === j &&
    g.strength[j] + g.momentum[j] * 0.5 > 0.29 &&
    turn > 0 &&
    (!body || (!did(body, 3) && g.strength[j] > 0.35)) &&
    g.loyal[j] > 0.31 &&
    v[j] < 0.83;
  const m = { j, born: turn, end: turn + 8, read: false, weight: w, need: v[j], petition };
  if (!petition) m.course = lobby(i, j);
  g.motions.push(m);
}
function motionTitle(i, m) {
  if (m.course != null) return "Nytt mål · " + plans[m.course][0];
  return m.petition
    ? states[i].bodies[m.j]
      ? "Ge " + orgName(i, m.j) + " beslutanderätt"
      : "Inrätta " + orgName(i, m.j)
    : titles[m.j];
}
const measures = [
  "Matlager",
  "Material i lager",
  "Utbildning",
  "Samhörighet",
  "Armé",
  "Exportvärde",
  "Förtroende",
  "Administrativ kapacitet",
];
function measure(i, j) {
  return [
    at(i, 1),
    at(i, 2) + at(i, 3),
    100 * at(i, 8),
    100 * at(i, 4),
    at(i, 7),
    at(i, 35),
    100 * states[i].confidence,
    states[i].staff,
  ][j];
}
function resolve(i, m, mode) {
  const g = states[i],
    j = m.j,
    k = 14;
  if (!g.motions.includes(m)) return false;
  if (m.course != null) {
    if (mode && (at(i, 14) < 3 || mode !== 1)) return false;
    g.motions.splice(g.motions.indexOf(m), 1);
    g.cooldown[j] = turn + 8;
    for (const h of league(i, j)?.members ?? [j]) g.loyal[h] = unit(g.loyal[h] + (mode ? 0.1 : -0.07));
    if (mode) changeCourse(i, m.course);
    else note(i, factionName(i, j) + " fick avslag på förslaget att byta mål.");
    return true;
  }
  if (mode === 3) {
    if (!topics.some((k) => active(i, k, 0)) || m.read || at(i, 14) < 1) return false;
    add(i, 14, -1, "Utredning");
    m.read = true;
    m.analyst = topics.filter((k) => active(i, k, 0)).sort((a, b) => quality(i, b) - quality(i, a))[0];
    m.end += 2;
    return true;
  }
  if (mode === 4) {
    if (delegate(i, j, 3) < 0 || m.petition) return false;
    mode = tendency(i, j) > 0.6 && at(i, k) > projectCost(i, j) * 1.5 ? 1 : 0;
  }
  const half = mode === 2,
    cost = m.petition ? 3 : Math.ceil(projectCost(i, j) * (half ? 0.5 : 1));
  if (mode && at(i, k) < cost) return false;
  g.motions.splice(g.motions.indexOf(m), 1);
  g.cooldown[j] = turn + 8;
  if (!mode) {
    g.loyal[j] = unit(g.loyal[j] - 0.09);
    g.confidence = unit(g.confidence - 0.025 * g.strength[j]);
    note(i, factionName(i, j) + " fick avslag. Deras stöd minskade.");
    return true;
  }
  const duration = half ? 4 : 8,
    amount = half ? 0.5 : 1;
  const indicator = m.petition ? 7 : j;
  g.follow.push({ end: turn + duration, j, indicator, initial: measure(i, indicator) });
  add(i, k, -cost, m.petition ? "Nytt mandat" : titles[j]);
  g.programs[j] = turn + duration;
  g.loyal[j] = unit(g.loyal[j] + 0.19 * amount);
  g.strength[j] = unit(g.strength[j] + 0.06 * amount);
  if (m.petition) {
    const old = g.bodies[j];
    appoint(
      i,
      j,
      (old?.mask || 0) | (half ? 3 : isHuman(i) ? 15 : proposedRights(i, j) | (old ? 8 : 0)),
      old?.fund ?? 1,
      Math.max(old?.free || 0, half ? 0.25 : 0.75),
    );
    return true;
  }
  if (j < 5) {
    const rival = [1, 0, 4, 4, 3][j];
    g.loyal[rival] = unit(g.loyal[rival] - 0.05 * amount);
    adjust(i, 80 + j, 0.066 * amount);
    if (j === 3) {
      adjust(i, 4, 0.065 * amount);
      adjust(i, 5, 0.075 * amount);
    }
    if (j === 4) add(i, 7, Math.max(0, Math.min(at(i, 0) * 0.04 * amount, at(i, 0) * 0.24 - at(i, 7))));
    if (!isHuman(i)) {
      g.focus = j;
      g.until = turn + duration;
    }
  } else if (j === 5) {
    for (let q of g.contacts) bond(i, q, 0.055 * amount);
    g.trade = unit(g.trade + 0.25 * amount);
  } else {
    const seat = league(i, 6)?.members[0] ?? 6;
    if (!g.bodies[seat]) appoint(i, seat, 17, 1, 0.85);
    else {
      g.bodies[seat].mask |= 16;
      g.bodies[seat].free = Math.max(0.85, g.bodies[seat].free);
    }
    if (majority(i, 2)) g.laws[2] = true;
    g.confidence = unit(g.confidence + 0.04 * amount);
  }
  note(i, titles[j] + " · " + cost + " " + coins[i] + ". " + factionName(i, j) + " stärktes.");
  assess(i);
  return true;
}
function administer(i) {
  const g = states[i];
  assess(i);
  let bill = g.drain,
    paid = Math.min(bill, at(i, 14));
  add(i, 14, -paid, "Förvaltning");
  g.paid = bill ? paid / bill : 1;
  g.debts = clamp(g.debts * 0.78 + 1 - g.paid, 0, 4);
  // The decision budget is renewed at the season boundary.
  if (g.patron >= 0 && !alive(g.patron)) {
    g.patron = -1;
    note(i, "Beskyddaren föll. Vi är självständiga igen.", true);
  }
  if (g.laws[1] && isHuman(i) && policy.issue === 2) policy.issue = 1;
  for (const m of [...g.motions]) {
    if (m.end <= turn) resolve(i, m, 0);
    else if (
      !isHuman(i) ||
      (m.course == null && !m.petition && delegate(i, m.j, 3) >= 0 && turn >= m.born + 2)
    ) {
      let vote = tendency(i, m.j),
        money = at(i, 14),
        cost = m.petition ? 3 : projectCost(i, m.j);
      if (m.course != null) {
        resolve(i, m, money > 9 && vote + g.momentum[m.j] > 0.95 ? 1 : 0);
        continue;
      }
      if (isHuman(i))
        note(i, orgName(i, m.j) + " avgjorde frågan om " + reformNames[m.j].toLowerCase() + ".");
      resolve(i, m, vote > 0.54 && money > cost * 1.35 ? 1 : vote > 0.45 && money > cost ? 2 : 0);
    }
  }
  if (!isHuman(i) && g.laws[0] && g.damage > 0.4 && majority(i, 0)) g.laws[0] = false;
  if (!isHuman(i) && turn % 4 === i % 4) {
    let v = needs(i);
    let j = seats(i)
      .filter((j) => !g.bodies[j])
      .sort((a, b) => v[b] + g.strength[b] - v[a] - g.strength[a])[0];
    if (
      j != null &&
      at(i, 14) > 12 + bill * 4 &&
      g.strength[j] + v[j] > 0.58 &&
      g.bodies.filter(Boolean).length < 1 + at(i, 11) / 23 + at(i, 20) * 2
    ) {
      add(i, 14, -3, "Inrättande av organ");
      appoint(i, j, proposedRights(i, j), 1, 0.25 + g.preference * 0.65);
    }
    if (g.debts > 2) {
      let b = g.bodies.findIndex(Boolean);
      if (b >= 0) appoint(i, b, 0, 0, 0);
    }
    if (g.court > 0.25 && at(i, 9) < 0.38) g.laws[0] = true;
    if (g.bluff <= turn && at(i, 76) > 0.44 && at(i, 14) > 4) {
      g.bluff = turn + 5;
      add(i, 14, -3, "Styrkedemonstration");
    }
  }
  if (g.patron >= 0) {
    const j = g.patron;
    let due = Math.min(at(i, 2), at(i, 0) * 0.007);
    add(i, 2, -due, "Tribut");
    add(j, 2, due, "Tribut");
    if (!isHuman(i) && power(i) > power(j) * 0.82 && g.confidence > 0.52) sever(i);
  }
  assess(i);
}

// Treaties are bilateral obligations. A supplies x to B, who supplies y to A.

function exchange(a, b, x, y, qty, ratio = 1) {
  return {
    a,
    b,
    x,
    y,
    qty,
    back: Math.round(((qty * priceOf(x)) / priceOf(y)) * ratio * 10) / 10,
    left: 4,
    miss: 0,
    end: turn + 8,
    kind: 0,
  };
}
function linked(i, j) {
  return accords.some((o) => (o.a === i && o.b === j) || (o.a === j && o.b === i));
}
function foodVeto(i, good, q) {
  return states[i].laws[2] && good === 1 && at(i, 1) - q < 0.38 * at(i, 0);
}
function feasible(o) {
  return (
    at(o.a, o.x) >= o.qty &&
    at(o.b, o.y) >= o.back &&
    !foodVeto(o.a, o.x, o.qty) &&
    !foodVeto(o.b, o.y, o.back)
  );
}
function wants(o, i) {
  let { a, b, x, y, qty, back } = o,
    j = i === a ? b : a;
  if (o.kind) return at(i, 76) > 0.4 && estimate(i, j) > power(i) * 1.45 && states[j].patron < 0;
  if (!feasible(o) || rel(i, j) < -0.55) return false;
  const send = i === a ? x : y,
    take = i === a ? y : x,
    give = i === a ? qty : back,
    get = i === a ? back : qty;
  let scarce = (h) => scarcity(i, h);
  return (
    get * priceOf(take) * (1 + scarce(take) + rel(i, j) * 0.4 + quality(i, 5) * 0.24) >=
    give * priceOf(send) * (0.88 + scarce(send))
  );
}
function approach(i) {
  const g = states[i];
  if (g.offerAfter > turn || g.offers.length || !g.contacts.length) return;
  let best = 0.035,
    offer;
  for (const j of g.contacts) {
    if (isHuman(j) || !alive(j) || linked(i, j) || states[j].offers.some((o) => o.a === i)) continue;
    const danger = estimate(i, j) / Math.max(0.5, power(i));

    if (
      g.patron < 0 &&
      states[j].patron < 0 &&
      !states.some((s) => s.patron === i) &&
      danger > 1.55 &&
      at(i, 76) > 0.36 &&
      at(j, 9) > 0.36 &&
      rel(i, j) < 0.34
    ) {
      offer = { a: j, b: i, kind: 1, end: turn + 5 };
      break;
    }
    if (rel(i, j) < -0.45) continue;
    for (const x of materials)
      for (const y of materials) {
        if (x === y) continue;
        const gap = (h) => priceOf(h) * (at(j, h) / at(j, 0) - at(i, h) / at(i, 0));
        const score =
          gap(x) -
          gap(y) +
          0.35 * (scarcity(i, x) - scarcity(j, x) + scarcity(j, y) - scarcity(i, y)) +
          0.08 * rel(i, j);
        const qty =
          Math.floor(
            Math.min(
              at(j, x) * 0.13,
              ((at(i, y) * priceOf(y)) / priceOf(x)) * 0.13,
              Math.min(at(i, 0), at(j, 0)) * 0.033,
            ) * 10,
          ) / 10;
        if (qty < 0.5 || score <= best) continue;
        const o = exchange(j, i, x, y, qty, at(i, 76) > 0.38 ? 1.35 : 1);
        if (wants(o, j) && wants(o, i)) {
          best = score;
          offer = o;
        }
      }
  }
  if (offer) {
    g.offers.push(offer);
    g.offerAfter = turn + 8;
    note(
      i,
      names[offer.a] +
        (offer.kind ? " kräver tribut i utbyte mot skydd." : " föreslår ett handelsavtal."),
      offer.kind === 1,
    );
  }
}
function sever(i) {
  const g = states[i],
    j = g.patron;
  if (j < 0) return;
  g.patron = -1;
  bond(i, j, -0.86);
  note(i, "Vi bröt oss loss från " + names[j] + ".", true);
  note(j, names[i] + " slutade betala tribut.", true);
}
function accept(o, yes) {
  let { a, b } = o;
  states[b].offers = states[b].offers.filter((q) => q !== o);
  if (!alive(a) || !alive(b)) return;
  if (yes && o.kind) {
    if (states[a].patron >= 0 || states[b].patron >= 0 || states.some((s) => s.patron === b))
      yes = false;
    else states[b].patron = a;
  } else if (yes) {
    if (linked(a, b) || !feasible(o)) yes = false;
    else accords.push({ ...o });
  }
  bond(a, b, yes ? (o.kind ? 0.38 : 0.1) : o.kind ? -0.38 : -0.035);
  for (let i of [a, b]) {
    const j = i === a ? b : a;
    note(
      i,
      o.kind
        ? yes
          ? names[b] + " betalar nu tribut till " + names[a] + "."
          : names[b] + " avvisade kravet från " + names[a] + "."
        : yes
          ? "Avtal med " + names[j] + " i fyra säsonger."
          : "Inget avtal med " + names[j] + ".",
    );
  }
}
function deliveries() {
  for (let o of accords) {
    const { a, b, x, y, qty, back } = o;
    if (!alive(a) || !alive(b)) {
      o.left = 0;
      continue;
    }
    if (feasible(o)) {
      for (const [from, to, h, n] of [
        [a, b, x, qty],
        [b, a, y, back],
      ]) {
        add(from, h, -n, "Avtal med " + names[to]);
        add(to, h, n, "Avtal med " + names[from]);
        add(from, 35, n * priceOf(h));
        add(from, 47, n * priceOf(h) * 0.17);
        states[from].trade = unit(states[from].trade + 0.09);
        if (from === me) deliverySignal(to, h, n, from === a ? y : x, from === a ? back : qty);
        note(
          from,
          "Leverans till " +
            names[to] +
            " · −" +
            num(n, 1) +
            " " +
            goods[h] +
            ", +" +
            num(from === a ? back : qty, 1) +
            " " +
            goods[from === a ? y : x] +
            ".",
        );
      }
      bond(a, b, 0.055);
    } else {
      o.miss++;
      bond(a, b, -0.12);
      for (const i of [a, b])
        note(
          i,
          "Leveransen till " + names[i === a ? b : a] + " uteblev på grund av brist eller lagkrav.",
          o.miss === 1,
        );
    }
    o.left--;
    if (o.left === 0 || o.miss >= 2)
      for (let i of [a, b]) note(i, "Avtalet med " + names[i === a ? b : a] + " har upphört.");
  }
  accords = accords.filter((o) => o.left > 0 && o.miss < 2);
}
function possessions(i) {
  let out = [];
  for (let p = 0; p < N; p++) if (owner(p) === i) out.push(p);
  return out;
}
function province(i) {
  const land = possessions(i),
    cap = capital(i);
  if (land.length < 5 || at(i, 0) < 16) return [];
  let edge = land.sort((a, b) => diff(b, cap) - diff(a, cap))[0];
  return land
    .filter((p) => p !== cap)
    .sort((a, b) => diff(a, edge) - diff(b, edge))
    .slice(0, Math.max(2, Math.floor(land.length * 0.28)));
}
function successor() {
  return ids.find((i) => i >= 16 && states[i].parent < 0);
}
function split(i, peace) {
  const g = states[i],
    land = province(i),
    j = successor();
  if (!land.length) return false;
  if (j == null) {
    if (peace) return false;
    // At the population limit, an exposed province can join a neighbouring polity.
    const ally = g.contacts
      .filter(
        (q) => alive(q) && states[q].confidence > g.confidence && land.some((p) => adjacent(p, q)),
      )
      .sort((a, b) => states[b].confidence - states[a].confidence)[0];
    const share = land.length / at(i, 11);
    for (const p of land) t[p * 8 + 5] = ally == null ? 0 : ally + 1;
    add(i, 11, -land.length);
    for (let h of [0, ...materials, 7]) {
      let n = at(i, h) * share;
      add(i, h, -n);
      if (ally != null) add(ally, h, n);
    }
    shareCraft(i, ally, share);
    if (ally != null) {
      add(ally, 11, land.length);
      note(ally, "En provins från " + names[i] + " anslöt sig till oss.", true);
    }
    g.unrest *= 0.5;
    g.fracture = 0;
    note(
      i,
      ally != null
        ? "Utmarkerna gick över till " + names[ally] + "."
        : "Utmarkerna lämnade riket. Bosättningarna skingrades.",
      true,
    );
    return true;
  }
  const share = land.length / at(i, 11);
  for (let p of land) t[p * 8 + 5] = j + 1;
  c.set(c.slice(i * 96, i * 96 + 48), j * 96);
  for (let h of [0, ...materials, 7, 40]) {
    field(j, h, at(i, h) * share);
    add(i, h, -at(j, h));
  }
  // Claims on existing currencies are divided, never copied. New state issues its own currency.
  for (let z of ids) {
    const part = at(i, 48 + z) * share;
    add(i, 48 + z, -part);
    add(j, 48 + z, part);
    if (z !== j) bond(j, z, rel(i, z) * 0.4);
  }
  r[j * M + j] = 1;
  r[j * M + i] = r[i * M + j] = peace ? 0.68 : -0.58;
  field(j, 10, land[0]);
  field(j, 11, land.length);
  add(i, 11, -land.length);
  add(i, 14, -at(i, 14) * share, "Provinsdelning");
  field(j, 14, at(j, 0) * 0.32);
  field(j, 31, at(j, 0) * 1.5);
  field(j, 48 + j, at(j, 31));
  field(j, 32, 1);
  field(j, 33, 1);
  field(j, 35, 0);
  field(j, 4, peace ? 0.74 : 0.56);
  field(j, 9, unit(at(i, 9) + roll(j, 900) * 0.3 - 0.15));
  for (let k = 80; k < 90; k++) field(j, k, at(i, k));
  states[j] = polity(j);
  shareCraft(i, j, share);
  states[j].preference = g.preference;
  states[j].parent = i;
  states[j].leagues = g.leagues
    .filter((l) => g.bodies[l.members[0]])
    .map((l) => ({ ...l, members: l.members.slice() }));
  setGoal(j, g.goal);
  states[j].bodies = g.bodies.map((b) => b && { ...b, skill: b.skill * 0.8, capture: b.capture * 0.6 });
  states[j].laws = g.laws.slice();
  states[j].tradition = g.tradition;
  g.unrest *= 0.42;
  g.fracture = 0;
  adjust(i, 4, peace ? 0.05 : -0.04);
  note(
    i,
    names[j] +
      (peace
        ? " fick självstyre och blev vår allierade."
        : " bröt sig loss med " + land.length + " områden."),
    !peace,
  );
  note(j, "Vårt rike blev självständigt från " + names[i] + ".");
  assess(i);
  assess(j);
  return true;
}
function disband(i) {
  const g = states[i],
    j = g.patron;
  let annex = j >= 0 && alive(j) && estimate(i, j) > power(i) * 2;
  for (let p of possessions(i)) t[p * 8 + 5] = annex ? j + 1 : 0;
  shareCraft(i, annex ? j : null, 1);
  if (annex) {
    for (let h of [0, ...materials, 11]) add(j, h, at(i, h), "Införlivande");
    note(j, names[i] + " införlivades i vårt rike.", true);
  }
  for (let h of [0, ...materials, 7, 11]) add(i, h, -at(i, h), "Sammanbrott");
  note(
    i,
    annex
      ? names[j] + " annekterade riket."
      : "De sista samhällsfunktionerna upphörde. Invånarna skingrades.",
    true,
  );
}
function aftermath(i, prior) {
  const g = states[i],
    k = i * 96;
  if (!alive(i)) {
    if (prior[k] >= 2) note(i, "Vi förlorade vår sista bosättning eller befolkning.", true);
    return;
  }
  const hurt = at(i, 11) < prior[k + 11],
    hungry = events[k + 8] > 0.001;
  if (owner(at(i, 10)) !== i) field(i, 10, capital(i));
  g.peak = Math.max(g.peak, at(i, 0));
  g.damage = unit(g.damage * 0.87 + (hurt ? 0.43 : 0));
  g.trade = unit(g.trade * 0.92 + (at(i, 35) > prior[k + 35] || events[k] === 2 ? 0.16 : 0));
  g.tradition = unit(g.tradition + 0.003 * (1 - g.tradition));
  const v = needs(i);
  for (const j of topics) {
    const b = g.bodies[j],
      base = j < 5 ? at(i, 26 + j) : j === 5 ? g.trade : g.court;
    g.strength[j] = unit(
      0.91 * g.strength[j] +
        0.09 * (0.6 * base + 0.3 * v[j] + 0.14 * (g.programs[j] > turn) + 0.1 * Boolean(b)),
    );
    g.loyal[j] = unit(
      g.loyal[j] + 0.035 * (0.65 - v[j] * 0.35 - g.loyal[j]) + (g.programs[j] > turn ? 0.009 : 0),
    );
    if (!b) continue;
    b.skill = unit(
      b.skill +
        0.022 * (0.14 + 0.15 * b.fund + at(i, 8) * 0.21 + base * 0.45 - b.skill) -
        0.024 * (1 - g.paid),
    );
    b.capture = unit(
      b.capture +
        0.02 * (g.strength[j] * b.free * 1.6 - 0.42 * g.court - 0.75 * g.power.review[j] - b.capture),
    );
    b.trust = unit(b.trust + 0.03 * (g.paid * (1 - b.capture) * 0.8 - b.trust));
    if (active(i, j, 5) && b.free > 0.6 && roll(i, 250 + j) < 0.04 * b.skill) {
      let law = j === 5 ? 1 : j === 6 ? 3 : j === 3 ? 2 : 0;
      if (!g.laws[law] && majority(i, law) && j !== 4) {
        g.laws[law] = true;
        note(i, orgName(i, j) + " fick igenom en grundlag. " + lawNames[law] + ".", true);
      }
    }
  }
  const support = sum(topics.map((j) => g.loyal[j] * g.strength[j])) / Math.max(0.01, sum(g.strength));
  g.confidence = unit(
    g.confidence +
      0.065 * (at(i, 4) * 0.42 + at(i, 5) * 0.27 + support * 0.31 - g.confidence) +
      0.004 * g.court -
      0.045 * hungry -
      0.022 * hurt -
      0.009 * g.debts,
  );
  const overload = at(i, 72);
  g.unrest = unit(
    g.unrest * 0.93 +
      0.074 * overload +
      0.071 * hungry +
      0.05 * hurt +
      0.06 * Math.max(0, 0.57 - g.confidence) +
      0.05 * Math.max(0, 0.48 - at(i, 4)) -
      0.009 * g.court,
  );
  adjust(i, 4, 0.008 * (g.confidence - 0.51) - 0.018 * g.unrest - 0.008 * overload);
  if (g.unrest > 0.29 || g.confidence < 0.34) {
    let refuge = g.contacts
      .filter((j) => alive(j) && states[j].confidence > g.confidence + 0.1 && rel(i, j) > -0.3)
      .sort((a, b) => states[b].confidence - states[a].confidence)[0];
    let n = Math.max(0, Math.min(at(i, 0) - 2, at(i, 0) * 0.022 * g.unrest));
    if (refuge != null && n > 0) {
      add(i, 0, -n);
      add(refuge, 0, n);
      g.exiles += n;
      if (n >= 1 && turn % 4 === 0) note(i, num(n) + " invånare flyttade till " + names[refuge] + ".");
    }
  }
  g.fracture = Math.max(
    0,
    g.fracture +
      (g.unrest > 0.39 && (overload > 0.16 || at(i, 4) < 0.39 || g.damage > 0.31) ? 1 : -0.7),
  );
  if (g.fracture >= 2 && g.fracture < 3)
    note(
      i,
      "Utmarkerna hotar att bryta sig loss. Avlasta förvaltningen eller släpp en provins fri.",
      true,
    );
  if (g.fracture >= 5 && at(i, 11) >= 5) split(i, false);
  const mutiny = g.confidence < 0.25 && at(i, 4) < 0.36 && support < 0.53;
  g.rebellion = mutiny ? g.rebellion + 1 : Math.max(0, g.rebellion - 1);
  if (g.rebellion === 2) note(i, "Upproret växer. Folket och förvaltningen sviker ledningen.", true);
  if (g.rebellion >= 5) {
    if (isHuman(i)) g.ousted = true;
    g.confidence = 0.43;
    g.rebellion = 0;
    g.tradition *= 0.75;
    g.preference = roll(i, 301);
    g.focus = 3;
    g.until = turn + 10;
    note(i, "Ledningen avsattes i ett uppror. Riket lever vidare.", true);
  }
  if (
    g.unrest > 0.72 &&
    at(i, 20) < 0.13 &&
    at(i, 4) < 0.19 &&
    (hungry || g.debts > 1.5 || at(i, 7) < 1)
  )
    disband(i);
  if (!alive(i)) return;
  assess(i);
  for (let f of g.follow.filter((f) => f.end <= turn)) {
    const n = f.indicator;
    const fmt = (v) => num(v, 1) + ([2, 3, 6].includes(n) ? " %" : "");
    note(
      i,
      "Uppföljning av " +
        (n === 7 ? orgName(i, f.j) : reformNames[f.j].toLowerCase()) +
        " · " +
        measures[n] +
        " " +
        fmt(f.initial) +
        " → " +
        fmt(measure(i, n)) +
        ".",
    );
  }
  g.follow = g.follow.filter((f) => f.end > turn);
  organize(i);
  if (turn % 4 === 0) compose(i);
  if (turn % 4 === 0 || at(i, 76) > 0.55) approach(i);
}
function prepareSeason() {
  for (const i of ids.filter(alive)) {
    const g = states[i];
    for (let o of [...g.offers]) {
      if (isHuman(o.a)) {
        g.offers = g.offers.filter((d) => d !== o);
        continue;
      }
      if (!alive(o.a) || o.end <= turn) accept(o, false);
      else if (!isHuman(i) || (!o.kind && delegate(i, 5, 3) >= 0 && turn + 6 >= o.end))
        accept(o, wants(o, i));
    }
    administer(i);
  }
}
function finishSeason(prior) {
  for (const i of ids) if (events[i * 96] === 3) captureCraft(i, events[i * 96 + 1]);
  foreignCraft();
  deliveries();
  for (const i of ids) if (prior[i * 96] >= 2) aftermath(i, prior);
  for (const g of states) g.offers = g.offers.filter((o) => alive(o.a));
  accords = accords.filter((o) => alive(o.a) && alive(o.b));
}
