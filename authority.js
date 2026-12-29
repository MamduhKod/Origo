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
function balanceOfPower(i, bodies = states[i].bodies, confidence = states[i].confidence) {
  const g = states[i],
    seated = topics.filter((j) => bodies[j]);
  const links = [],
    review = topics.map(() => 0),
    support = topics.map(() => 0);
  const regions = topics.map((j) => league(i, j)?.members ?? [j]);
  const ability = (b) =>
    unit(b.skill * (0.4 + 0.6 * g.paid) * (0.65 + 0.35 * b.trust) * (1 - 0.48 * b.capture));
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
      line(-1, j, g.bodies[j] ? "#ac996f" : "#4d6260", 1 + a.shares[j] * 8, g.bodies[j] ? "" : "2 4"),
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
function updateAuthorityPreview(j) {
  const g = current(),
    mask = readMask(),
    free = +$("free").value / 20,
    fund = +$("fund").value;
  $("reviewRow").hidden = !(mask & 16);
  const draft = g.bodies.slice();
  draft[j] = draftOffice(me, j, mask, fund, free, +$("review").value);
  const confidence = g.bodies[j]
    ? unit(g.confidence - Math.abs(g.bodies[j].free - free) * g.tradition * 0.14)
    : g.confidence;
  const next = balanceOfPower(me, draft, confidence),
    before = g.power;
  const delta = (a, b) => shareText(a) + " → " + shareText(b);
  const other =
    draft[j]?.review >= 0
      ? draft[j].review
      : topics
          .filter((k) => k !== j && g.bodies[k])
          .sort(
            (a, b) =>
              Math.abs(next.shares[b] - before.shares[b]) - Math.abs(next.shares[a] - before.shares[a]),
          )[0];
  $("effects").innerHTML =
    row("Din makt", delta(before.leader, next.leader)) +
    row("Organets makt", delta(before.shares[j], next.shares[j])) +
    (g.confidence - confidence > 0.001 ? row("Förtroende", delta(g.confidence, confidence)) : "") +
    (other != null && Math.abs(next.shares[other] - before.shares[other]) > 0.001
      ? row(orgName(me, other), delta(before.shares[other], next.shares[other]))
      : "");
}
