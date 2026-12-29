// One calculation for active institutions, draft charters and individual toggles.
// One internal unit corresponds to ten ordinary cases per quarter (legacy saves).
const casesText = (x) => num(10 * x, 1);
const capacityWeights = [0.65, 0.35, 1.05, 0.83, 0, 0];
function officeAbility(g, b) {
  return b
    ? unit(b.skill * (0.4 + 0.6 * g.paid) * (0.65 + 0.35 * b.trust) * (1 - 0.48 * b.capture))
    : 0;
}
function inspection(i, j) {
  const visit = states[i].visit;
  return visit?.j === j && visit.until > turn;
}
function officeWork(i, j, b, g = states[i]) {
  const paid = g.paid > 0.25,
    q = officeAbility(g, b);
  const scope = b && paid ? q * (0.65 + 0.35 * g.loyal[j]) * (0.75 + 0.25 * b.fund) : 0;
  const parts = capacityWeights.map((v, k) =>
    did(b, k) ? scope * v * (k < 2 ? 1 : 0.36 + 0.95 * b.free) : 0,
  );
  const cost = b ? price(i, j, b.mask, b.fund) : 0;
  const overhead = b ? 0.12 + 0.04 * (1 - b.free) + 0.045 * Number(did(b, 3)) : 0;
  const research = did(b, 0) ? scope : 0;
  return {
    parts,
    cost,
    overhead,
    capacity: sum(parts),
    prep: 1.55 * research + (did(b, 1) ? 0.98 * scope : 0),
    insight: unit(1.48 * research),
    review: did(b, 4) && paid ? q * b.free : 0,
  };
}
function cabinet(i, bodies = states[i].bodies, power = states[i].power, g = states[i]) {
  const work = topics.map((j) => officeWork(i, j, bodies[j], g));
  const routine = unit(
    1 - sum(topics.slice(0, 5).map((j) => Math.abs(at(i, 21 + j) - at(i, 85 + j)))),
  );
  const visit = g.visit?.until > turn ? 0.5 : 0;
  const central = 1.38 + 1.93 * at(i, 20) + 0.6 * at(i, 8) + 0.41 * routine * power.leader + visit;
  const staff = central + sum(work.map((w) => w.capacity));
  const overhead = sum(work.map((w) => w.overhead));
  const incoming =
    0.9 +
    Math.sqrt(Math.max(0, at(i, 0))) * 0.044 +
    at(i, 11) * 0.031 +
    g.contacts.length * 0.115 +
    0.28 * accords.filter((a) => a.a === i || a.b === i).length +
    0.32 * g.debts +
    overhead;
  const load = incoming + (g.queue || 0),
    share = Math.min(1, staff / load);
  const stress = unit((load - staff) / Math.max(1, staff));
  const prep = sum(work.map((w) => w.prep)) * share;
  const points = 2.7 + at(i, 20) + prep - 2 * stress;
  const limit = clamp(Math.round(points), 1, 8);
  return {
    work,
    central,
    staff,
    load,
    overhead,
    incoming,
    share,
    stress,
    prep,
    points,
    limit,
    drain: sum(work.map((w) => w.cost)),
    court: Math.max(...work.map((w) => w.review)),
  };
}
function skillStep(i, b, activity) {
  const practice = (Number(did(b, 2)) + Number(did(b, 3))) * 0.5;
  const target = unit(
    0.13 + 0.14 * b.fund + at(i, 8) * 0.21 + activity * 0.45 + 0.19 * practice * b.free,
  );
  return unit(b.skill + 0.044 * (target - b.skill) - 0.024 * (1 - states[i].paid));
}
function insight(i, j, model = cabinet(i)) {
  const a = league(i, j)?.members[0] ?? j;
  return Math.max(inspection(i, j) ? 0.85 : 0, model.work[a].insight * model.share);
}
// Quantised observations, so opening the same report cannot average away uncertainty.
function observation(x, q) {
  if (q < 0.15) return "Okänt";
  const width = q >= 0.9 ? 1 : q >= 0.72 ? 5 : q >= 0.51 ? 10 : q >= 0.32 ? 20 : 40;
  const value = Math.round(unit(x) * 100),
    low = Math.floor(Math.min(99, value) / width) * width;
  return (
    (width === 1 ? value : low + "–" + (low + width >= 100 ? 100 : low + width - 1)) + " / 100"
  );
}
function fieldReport(j) {
  const g = current(),
    model = cabinet(me),
    q = insight(me, j, model);
  const a = league(me, j)?.members[0] ?? j,
    b = g.bodies[a];
  const audit = Math.max(inspection(me, j) ? 0.85 : 0, g.power.review[a] * 1.6);
  return (
    row("Insyn · " + domains[j], severity(q)) +
    row("Behov av åtgärd", observation(needs(me)[j], q)) +
    row("Lojalitet", observation(g.loyal[j], q)) +
    (j < 5 ? row(yields[j][0] + " · prognos", productionRange(j, q)) : "") +
    (b ? row("Särintressen · extern tillsyn", observation(b.capture, audit)) : "")
  );
}
function visitButton(j) {
  const g = current();
  return inspection(me, j)
    ? tiny("Egen inspektion · " + (g.visit.until - turn) + " säs. kvar")
    : btn(
        "inspect:" + j,
        (g.visit?.until > turn ? "Flytta inspektion" : "Inspektera själv") +
          " · 1 beslut + 1 " +
          coins[me],
        "wide",
        !isHuman(me) || g.attention < 1 || mine(14) < 1,
      ) +
        tiny(
          "Insyn minst 85 / 100 · " +
            (g.visit?.until > turn ? "ersätter pågående inspektion" : "+5 ärenden per säsong") +
            " i två säsonger. Ett område åt gången.",
        );
}
function productionRange(j, q) {
  if (q < 0.15) return "Okänt";
  const values = [6, 8].map((cmd) => {
    const e = counter([t, c, r], cmd, policy, turn + 1)[1];
    return [e[3], e[27] + e[28] + e[16], e[15] - mine(6), e[5], e[6]][j];
  });
  const digits = j === 2 ? 4 : 1;
  const step = Math.max(10 ** -digits, mine(0) * [0.14, 0.07, 0.00005, 0.021, 0.01][j] * (1 - q));
  const lo = Math.floor(Math.min(...values) / step) * step,
    hi = Math.ceil(Math.max(...values) / step) * step;
  return num(lo, digits) + "–" + num(hi, digits) + " " + yields[j][1];
}
function foodOutlook() {
  if (!alive(me) || watch) return "";
  const q = insight(me, 0);
  if (q < 0.15) return "Matprognos saknas · insyn " + severity(q);
  const change = (cmd) => counter([t, c, r], cmd, policy, turn + 1)[1][9] - mine(1);
  const width = Math.max(1, Math.ceil(mine(0) * 0.105 * (1 - q)));
  const low = Math.floor(change(6) / width) * width,
    high = Math.ceil(change(8) / width) * width;
  return (
    "Matlager · prognos " + sign(low, 0) + " till " + sign(high, 0) + " · insyn " + severity(q)
  );
}
// This is a projection of the charter and the polity, never a separate setting.
function draftOffice(i, j, mask, fund, free, review = -1) {
  if (!mask) return null;
  const g = states[i],
    old = g.bodies[j],
    practice = j < 5 ? at(i, 80 + j) : j === 5 ? g.trade : at(i, 20);
  return {
    mask,
    fund,
    free,
    review: mask & 16 ? review : -1,
    skill: old?.skill ?? unit(0.19 + practice * 0.45 + at(i, 8) * 0.21),
    trust: old?.trust ?? 0.56,
    capture: old?.capture ?? 0.1,
  };
}
function balanceOfPower(
  i,
  bodies = states[i].bodies,
  confidence = states[i].confidence,
  g = states[i],
) {
  const seated = topics.filter((j) => bodies[j]);
  const links = [],
    review = topics.map(() => 0),
    support = topics.map(() => 0);
  const regions = topics.map((j) => league(i, j)?.members ?? [j]);
  const ability = (b) => officeAbility(g, b);
  for (const a of seated) {
    const b = bodies[a],
      z = b.review;
    if (did(b, 4) && z >= 0 && z !== a && bodies[z] && g.paid > 0.25) {
      const strength = ability(b) * b.free;
      if (strength > 0) {
        links.push({ a, z, kind: 2, strength });
        review[z] = Math.max(review[z], strength);
      }
    }
    for (const z of seated.filter((z) => z > a)) {
      let cooperation = 0,
        rivalry = 0;
      for (const x of regions[a])
        for (const y of regions[z]) {
          cooperation = Math.max(cooperation, g.ties[x][y]);
          if ([1, 0, 4, 4, 3][x] === y || [1, 0, 4, 4, 3][y] === x)
            rivalry = Math.max(
              rivalry,
              0.11 +
                0.35 * (g.programs[x] > turn || g.programs[y] > turn) +
                0.25 * Math.abs(g.loyal[x] - g.loyal[y]),
            );
        }
      const effect = cooperation - rivalry;
      if (Math.abs(effect) < 0.1) continue;
      links.push({ a, z, kind: effect > 0 ? 0 : 1, strength: Math.abs(effect) });
      support[a] += effect;
      support[z] += effect;
    }
  }
  const weight = topics.map((j) => {
    const b = bodies[j];
    if (!b || g.paid <= 0.25) return 0;
    const scope = sum([0.1, 0.17, 0.32, 0.55, 0.31, 0.41].map((x, k) => (did(b, k) ? x : 0)));
    return (
      scope *
      (0.16 + 0.84 * b.free) *
      (0.4 + ability(b)) *
      (0.67 + 0.33 * b.fund) *
      (0.75 + 0.25 * b.trust + 0.27 * g.strength[j]) *
      (1 - 0.7 * review[j]) *
      clamp(1 + 0.22 * support[j], 0.7, 1.3) *
      (regions[j].length > 1 ? 1.18 : 1)
    );
  });
  const leader = 0.85 + 0.35 * at(i, 20) + 0.35 * confidence;
  const total = leader + sum(weight);
  return { leader: leader / total, shares: weight.map((w) => w / total), review, links };
}
const linkTypes = ["Samarbete", "Rivalitet", "Tillsyn"],
  linkColors = ["#78d8b7", "#ee9479", "#aabfff"];
const shareText = (x) => num(100 * x, 1) + " %";
function powerStrip() {
  const a = current().power;
  return btn(
    "council",
    `<span class="row"><b>Din makt ${shareText(a.leader)}</b><small>Maktkarta ›</small></span>${bar(a.leader)}`,
    "powerStrip",
  );
}
function relationsOf(j) {
  const a = current().power;
  return a.links
    .filter((l) => l.a === j || l.z === j)
    .map((l) => {
      const other = l.a === j ? l.z : l.a,
        label = l.kind === 2 ? (l.a === j ? "Granskar" : "Granskas av") : linkTypes[l.kind];
      return `<div class="tie"><i style="background:${linkColors[l.kind]}"></i><span>${label} · ${orgName(me, other)}</span><b>${num(l.strength * 100)} / 100</b></div>`;
    })
    .join("");
}
function powerMap() {
  const g = current(),
    a = g.power,
    rows = politicalRows().sort((x, y) => x - y);
  const point = (j) => {
    const angle = (2 * Math.PI * rows.indexOf(j)) / rows.length - Math.PI / 2;
    return [50 + 35 * Math.cos(angle), 50 + 38 * Math.sin(angle)];
  };
  const line = (x, y, color, width, dash = "") => {
    const [u, v] = x < 0 ? [50, 50] : point(x),
      [w, z] = point(y);
    return `<line x1="${u}" y1="${v}" x2="${w}" y2="${z}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" vector-effect="non-scaling-stroke"/>`;
  };
  const spokes = rows
    .map((j) =>
      line(
        -1,
        j,
        g.bodies[j] ? "#ac996f" : "#4d6260",
        1 + a.shares[j] * 8,
        g.bodies[j] ? "" : "2 4",
      ),
    )
    .join("");
  const edges = a.links
    .map((l) =>
      line(
        l.a,
        l.z,
        linkColors[l.kind],
        1.3 + l.strength * 3,
        l.kind === 1 ? "5 3" : l.kind === 2 ? "2 2" : "",
      ),
    )
    .join("");
  const nodes = rows
    .map((j) => {
      const [x, y] = point(j),
        b = g.bodies[j],
        f = league(me, j);
      return `<button style="left:${x}%;top:${y}%" class="powerNode ${b ? "seat" : f ? "group" : ""}" data-a="office:${j}" title="${b ? orgName(me, j) : factionName(me, j)}"><small>${(f?.members || [j]).map((h) => domains[h]).join(" + ")}</small><b>${b ? shareText(a.shares[j]) : f ? "Grupp" : "Du styr"}</b></button>`;
    })
    .join("");
  const legend = linkTypes
    .map((s, k) => `<span><i style="background:${linkColors[k]}"></i>${s}</span>`)
    .join("");
  return `<div class="powerMap"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${spokes}${edges}</svg>
 <div class="leader"><small>Du</small><b>${shareText(a.leader)}</b></div>${nodes}</div>
 <div class="tieLegend">${legend}</div>`;
}
function reviewChoice(j) {
  const g = current(),
    others = topics.filter((k) => j !== k && g.bodies[k]);
  return `<label id="reviewRow">Riktad tillsyn<select id="review"><option value="-1">Ingen</option>${others.map((k) => `<option value="${k}" ${g.bodies[j]?.review === k ? "selected" : ""}>${orgName(me, k)}</option>`).join("")}</select></label>`;
}
function charterPreview(i, j, mask, fund, free, review = -1, g = states[i]) {
  const draft = g.bodies.slice(),
    old = draft[j];
  draft[j] = draftOffice(i, j, mask, fund, free, review);
  const confidence = old
    ? unit(g.confidence - Math.abs(old.free - free) * g.tradition * 0.14)
    : g.confidence;
  const power = balanceOfPower(i, draft, confidence, g);
  return { power, confidence, b: draft[j], model: cabinet(i, draft, power, g) };
}
function updateAuthorityPreview(j) {
  const g = current(),
    mask = readMask(),
    free = +$("free").value / 20,
    fund = +$("fund").value;
  $("reviewRow").hidden = !(mask & 16);
  const target = +$("review").value;
  const { power: next, confidence, b, model: m } = charterPreview(me, j, mask, fund, free, target);
  const before = g.power,
    old = g.bodies[j],
    a = cabinet(me),
    w = m.work[j],
    was = a.work[j];
  const compare = (x, y, fmt = casesText) => fmt(x) + " → " + fmt(y);
  const delta = (x, y) => compare(x, y, shareText);
  const score = (x) => num(100 * x);
  const dec = (x) => num(x, 2);
  const mgn = (x) => sign(10 * (x.staff - x.load), 1);
  const audit = b?.review >= 0 ? b.review : null;
  const activity = j < 5 ? mine(26 + j) : j === 5 ? g.trade : m.court;
  let skilled = b?.skill ?? 0;
  if (b) for (let k = 0; k < 4; k++) skilled = skillStep(me, { ...b, skill: skilled }, activity);
  for (const k of rights.keys()) {
    const wt =
      mask & (1 << k)
        ? w
        : officeWork(me, j, draftOffice(me, j, mask | (1 << k), fund, free, target));
    const label =
      k < 4
        ? "+" + casesText(wt.parts[k]) + " ärenden"
        : k === 4
          ? "Tillsyn " + severity(wt.review)
          : g.paid > 0.25
            ? "1 röst · +0 ärenden"
            : "0 röster · obetalt";
    $("gain" + k).textContent = label;
  }
  const law = g.laws[3] && old && ((mask & old.mask) !== old.mask || old.free > free);
  const unchanged =
    old &&
    mask === old.mask &&
    fund === old.fund &&
    free === old.free &&
    (b.review ?? -1) === (old.review ?? -1);
  const apply = $("body").querySelector('[data-a^="appoint:"]');
  apply.disabled =
    !mask || !!law || !!unchanged || !isHuman(me) || g.attention < 1 || (!old && mine(14) < 3);
  const isLow = mine(14) - (old ? 0 : 3) < m.drain;
  const ending = g.visit?.until === turn + 1;
  $("expense").textContent = law
    ? "Grundlagen skyddar mandatet."
    : !mask
      ? old
        ? "Välj Upplös organet för att dra in alla mandat."
        : "Markera minst ett mandat."
      : isLow
        ? "Kassan täcker inte en säsongs drift."
        : "";
  const skills = b ? score(b.skill) + " → " + score(skilled) + " / 100" : "–";
  const after = m.staff - m.load;
  $("effects").innerHTML =
    '<div class="projectionLines">' +
    row("Din makt", delta(before.leader, next.leader)) +
    row("Organets makt", delta(before.shares[j], next.shares[j])) +
    (audit != null
      ? row(orgName(me, audit), delta(before.shares[audit], next.shares[audit]))
      : "") +
    (g.confidence - confidence > 0.001 ? row("Förtroende", delta(g.confidence, confidence)) : "") +
    '</div><div class="eyebrow">Organet · nu → förslag</div>' +
    row("Ärenden / säsong", compare(was.capacity, w.capacity)) +
    row("Samordningsbehov", compare(was.overhead, w.overhead)) +
    row("Beredningspoäng", compare(was.prep * a.share, w.prep * m.share, dec)) +
    row("Insyn / 100", compare(insight(me, j, a), insight(me, j, m), score)) +
    row("Drift / säsong · " + coins[me], compare(was.cost, w.cost, dec)) +
    (b ? row("Kompetens · nu → om 1 år*", skills) : "") +
    '<div class="eyebrow">Hela riket · nu → förslag</div>' +
    row("Kapacitet · ärenden / säsong", compare(a.staff, m.staff)) +
    row("Arbetsbörda", compare(a.load, m.load)) +
    row(
      "Ledig kapacitet",
      '<span class="' + (after < 0 ? "red" : "green") + '">' + mgn(a) + " → " + mgn(m) + "</span>",
    ) +
    row("Beslut · prognos", a.limit + " → " + m.limit) +
    (m.limit < 8
      ? '<div class="toNext">' +
        num(m.limit + 0.5 - m.points, 2) +
        " poäng till beslut " +
        (m.limit + 1) +
        "</div>"
      : "") +
    (b ? tiny("* Vid dagens aktivitet och betalningsgrad.") : "") +
    (ending ? tiny("Inspektionen löper ut före nästa beslutsram.") : "");
}
function armyReport(army, i) {
  const q = Math.max(insight(me, 4), current().scouts[i] > turn ? 0.76 : 0);
  army = Math.round(army);
  const size = q < 0.15 ? 25 : q < 0.4 ? 15 : q < 0.7 ? 8 : q < 0.9 ? 4 : 2;
  const low = Math.floor(army / size) * size;
  return low + "–" + (low + size - 1);
}
function petitionTerms(i, j, half) {
  const old = states[i].bodies[j];
  return [
    (old?.mask || 0) | (half ? 3 : isHuman(i) ? 15 : proposedRights(i, j) | (old ? 8 : 0)),
    old?.fund ?? 1,
    Math.max(old?.free || 0, half ? 0.25 : 0.75),
    old?.review ?? -1,
  ];
}
function petitionProjection(j, half) {
  const g = current();
  const draft = {
    ...g,
    loyal: g.loyal.slice(),
    strength: g.strength.slice(),
    programs: g.programs.slice(),
  };
  draft.loyal[j] = unit(draft.loyal[j] + 0.19 * (half ? 0.5 : 1));
  draft.strength[j] = unit(draft.strength[j] + 0.06 * (half ? 0.5 : 1));
  draft.programs[j] = turn + (half ? 4 : 8);
  return charterPreview(me, j, ...petitionTerms(me, j, half), draft);
}
function petitionPreview(j) {
  const g = current();
  return [false, true]
    .map((half) => {
      const { power, model: m } = petitionProjection(j, half);
      return (
        row(
          half ? "Begränsat mandat" : "Hela förslaget",
          sign(10 * (m.staff - g.staff), 1) + " ärenden · " + g.limit + " → " + m.limit + " beslut",
        ) +
        tiny(
          "Din makt " +
            shareText(g.power.leader) +
            " → " +
            shareText(power.leader) +
            " · Drift " +
            num(m.work[j].cost, 2) +
            " " +
            coins[me] +
            " / säsong",
        )
      );
    })
    .join("");
}
