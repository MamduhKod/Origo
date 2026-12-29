"use strict";
const $ = (id) => document.getElementById(id),
  W = 112,
  H = 72,
  N = W * H,
  M = 24,
  ids = Array.from({ length: M }, (_, i) => i);
const names = [
  "Aster",
  "Velora",
  "Namar",
  "Kesh",
  "Idara",
  "Soren",
  "Tavik",
  "Oryn",
  "Lyr",
  "Merin",
  "Shael",
  "Ivara",
  "Suma",
  "Rova",
  "Dalen",
  "Iris",
  "Varda",
  "Luma",
  "Rhen",
  "Siri",
  "Elda",
  "Niva",
  "Tyrus",
  "Mora",
];
const coins = [
  "sol",
  "vela",
  "nar",
  "kes",
  "ida",
  "sor",
  "tav",
  "ori",
  "lyra",
  "mer",
  "sha",
  "ivar",
  "sum",
  "rov",
  "dal",
  "iris",
  "var",
  "lum",
  "rhe",
  "siri",
  "eld",
  "niv",
  "tyr",
  "mor",
];
const colors = [
  "#ffd064",
  "#64cef1",
  "#ee7654",
  "#aeed79",
  "#dfb3ff",
  "#ff9eae",
  "#8aaaff",
  "#e9ba8a",
  "#8ef7dc",
  "#eee893",
  "#d27879",
  "#b4c5ec",
  "#ffa647",
  "#ef9ae2",
  "#a5d099",
  "#96ccea",
  "#7dbfa5",
  "#d6ff96",
  "#eeb6c4",
  "#ebb087",
  "#c2a8ff",
  "#98ffee",
  "#eba7ff",
  "#abbaed",
];
const policies = [
  [
    "Trygg försörjning",
    "Fyll matlagren. Färre arbetar med forskning och försvar.",
    [48, 18, 9, 18, 7],
    0,
  ],
  [
    "Välfärd",
    "Fördela mer av skörden till folket. Det kräver en stabil matförsörjning.",
    [30, 14, 10, 39, 7],
    3,
  ],
  ["Kunskap", "Utbilda fler och investera trä och malm i bättre teknik.", [28, 20, 30, 15, 7], 2],
  [
    "Produktion",
    "Prioritera trä och malm för handel och industri. Resurserna kan ta slut.",
    [29, 37, 11, 15, 8],
    1,
  ],
  [
    "Försvar",
    "Rekrytera fler soldater. Det kostar trä, mat och arbetskraft.",
    [30, 19, 8, 13, 30],
    4,
  ],
  [
    "Balans",
    "Fördela arbetet mellan försörjning, utveckling och trygghet.",
    [32, 20, 15, 21, 12],
    0,
  ],
];
const jobs = ["odling", "utvinning", "forskning", "välfärd", "försvar"],
  goods = { 1: "föda", 2: "trä", 3: "malm", 18: "sten", 19: "verktyg" },
  modes = ["Egen valuta", "Motpartens valuta", "Byteshandel", "Använd valutareserver först"];
const issues = ["Inga nya pengar", "Försiktig utgivning", "Snabb utgivning"],
  reserves = ["100 % av uttaget", "73 % av uttaget", "32 % av uttaget"];
const orders = [
  "Rådet väljer",
  "Handla",
  "Angrip",
  "Skicka sändebud",
  "Grunda bosättning",
  "Håll gränsen",
];
const sizes = [N * 8, 2304, 576, 2304, 12],
  num = (v, d = 0) => v.toLocaleString("sv-SE", { maximumFractionDigits: d }),
  pct = (v) => num(v * 100) + " %",
  sign = (v, d = 1) => (v > 0.5 * 10 ** -d ? "+" : "") + num(v, d);
const dates = ["Vår", "Sommar", "Höst", "Vinter"],
  date = (n) => dates[n % 4] + " år " + (1 + Math.floor(n / 4));
const btn = (a, t, cl = "", disabled = false) =>
    '<button data-a="' +
    a +
    '" class="' +
    cl +
    '" ' +
    (disabled ? "disabled" : "") +
    ">" +
    t +
    "</button>",
  row = (a, b) => '<div class="line"><span>' + a + "</span><b>" + b + "</b></div>",
  tag = (i) => '<span class="dot" style="background:' + colors[i] + '"></span>' + names[i];
const item = (a, n, txt) =>
  btn(a, "<span><b>" + n + "</b><small>" + txt + "</small></span><em>›</em>", "menu");
const clamp = (v, l, h) => Math.max(l, Math.min(h, v)),
  diff = (p, q) => ((p % W) - (q % W)) ** 2 + (Math.floor(p / W) - Math.floor(q / W)) ** 2;
let engine,
  world,
  shadow,
  t,
  c,
  r,
  events,
  seed,
  turn,
  me,
  policy,
  previous,
  order,
  aim,
  running = false,
  watch,
  book,
  summary,
  known,
  sight,
  sources,
  changes,
  terrain,
  zoom,
  cx,
  cy,
  layer = 0,
  picked;
const at = (i, j) => c[i * 96 + j],
  mine = (j) => at(me, j),
  relation = (i) => r[me * M + i],
  alive = (i) => at(i, 0) >= 2,
  owner = (p) => t[p * 8 + 5] - 1;
function memory() {
  let ptr = sizes.map((n) => engine.blood_alloc(n * 8, 16));
  return {
    args: ptr.flatMap((p, i) => [p, sizes[i]]),
    read: () => ptr.map((p, i) => new Float64Array(engine.memory.buffer, p, sizes[i])),
  };
}
function sync() {
  [t, c, r, events] = world.read();
}
function act(buffer, cmd, dest, cfg, season, weather = 1, observe = false, stage = 0) {
  let a = buffer.args;
  buffer
    .read()[4]
    .set([
      ...policies[cfg.focus][2],
      0.32,
      cmd === 9 ? weather : +cfg.open,
      at(me, 39),
      [0, 0.006, 0.035][cfg.issue],
      [0, 0.27, 0.68][cfg.protect],
      cfg.coin,
      stage,
    ]);
  engine.advance_world(seed, season, observe ? M : me, dest, cmd, ...a.slice(8), ...a.slice(0, 8));
  return buffer.read();
}
function counter(src, cmd, cfg, season, climate) {
  let view = shadow.read();
  src.forEach((v, j) => view[j].set(v));
  if (cmd !== 9 && alive(me)) allocateCraft(me, view[1]);
  let a = act(shadow, cmd, M, cfg, season, climate);
  return [a[1].slice(me * 96, me * 96 + 96), a[3].slice(me * 96, me * 96 + 96)];
}
function newWorld(s, i = 0, configuration = null) {
  planet = configuration ? worldConfig(configuration) : null;
  resetLetters();
  pause();
  seed = s >>> 0;
  turn = 0;
  phase = 0;
  fraction = 0;
  production = null;
  signals = [];
  me = i;
  watch = false;
  book = [];
  summary = null;
  changes = [];
  picked = null;
  order = 5;
  aim = M;
  layer = 0;
  $("layer").selectedIndex = 0;
  policy = { focus: 5, issue: 0, protect: 1, coin: 0, open: false };
  previous = { ...policy };
  engine.init_world(seed, ...world.args.slice(0, 6));
  sync();
  preparePlanet();
  setupPolities();
  survey();
  startAccounts();
  home();
  render();
}
function capital(i) {
  let p = at(i, 10);
  if (owner(p) === i) return p;
  for (let j = 0; j < N; j++) if (owner(j) === i) return j;
  return p;
}
function adjacent(p, i = me) {
  return (
    (p % W && owner(p - 1) === i) ||
    (p % W < W - 1 && owner(p + 1) === i) ||
    (p >= W && owner(p - W) === i) ||
    (p < N - W && owner(p + W) === i)
  );
}
function survey(omniscient = watch) {
  let origin = capital(me);
  known = [];
  sources = [];
  sight = new Uint8Array(N);
  for (let i of ids) {
    if (!alive(i)) continue;
    const near =
      diff(origin, capital(i)) <
      (planet ? 18 + 22 * diplomat(me) : 28 + Math.min(14, mine(6) * 2)) ** 2;
    const status = relation(i);
    if (
      omniscient ||
      i === me ||
      near ||
      current().scouts[i] > turn ||
      Math.abs(status) > 0.08 ||
      linked(me, i) ||
      current().offers.some((o) => o.a === i) ||
      thread(i).length
    ) {
      known.push(i);
      sources[i] =
        omniscient || i === me
          ? 3
          : status >= 0.55 && (!planet || contactQuality(me, i) >= 0.5)
            ? 2
            : status <= -0.42 || current().scouts[i] > turn
              ? 1
              : 0;
    }
  }
  for (let p = 0; p < N; p++)
    if (owner(p) === me || diff(p, origin) < (14 + Math.min(10, mine(6))) ** 2 || omniscient)
      sight[p] = 2;
  for (let p = 0; p < N; p++)
    if (owner(p) === me) {
      for (let y = -3; y <= 3; y++)
        for (let x = -3; x <= 3; x++)
          if ((p % W) + x >= 0 && (p % W) + x < W && p + y * W + x >= 0 && p + y * W + x < N)
            sight[p + y * W + x] = 2;
    }
  for (let p = 0; p < N; p++) {
    let i = owner(p);
    if (i < 0) continue;
    if (sight[p] === 2 && !known.includes(i)) {
      known.push(i);
      sources[i] = 0;
    }
    if (sources[i] >= 1) sight[p] = Math.max(sight[p], sources[i] === 2 ? 2 : 1);
  }
}
const administration = pct;
const seasons = (v) => v[1] / Math.max(0.01, 0.19 * v[0]);
const foodLabel = (x) => num(x, 1) + " säs.";
const cohesion = pct;
function decisionName() {
  return order === 0
    ? "Fredlig expansion"
    : orders[order] + (order === 4 ? " · " + position(aim) : order < 4 ? " · " + names[aim] : "");
}
function position(p) {
  return "ruta " + ((p % W) + 1) + " / " + (1 + Math.floor(p / W));
}
function tradeText(j, own) {
  const b = j * 96,
    q = events[b + 1],
    u = events[b + 22] * (own ? 1 : -1),
    currency = events[b + 25],
    barter = events[b + 23] === 2;
  const buyer = u > 0 ? me : own ? q : j;
  const parts = [];
  if (events[b + 24] > 0)
    parts.push(num(events[b + 24], 2) + " " + (barter ? goods[currency] : coins[currency]));
  if (events[b + 26] > 0) parts.push(num(events[b + 26], 2) + " " + coins[buyer]);
  const sum = parts.join(" och ");
  return (
    "Vi " +
    (u > 0 ? "köpte " : "sålde ") +
    num(Math.abs(u), 2) +
    " " +
    goods[events[b + 21]] +
    " för " +
    sum +
    " i handeln med " +
    names[own ? q : j] +
    "."
  );
}
function happened(before) {
  let list = [],
    stop = "",
    own = me * 96,
    result = "";
  for (let j of ids) {
    let b = j * 96,
      id = events[b],
      other = events[b + 1],
      ours = j === me,
      subject = ours ? "Vi" : names[j],
      target = other === me ? "oss" : names[other];
    if (!ours && !(other === me && [2, 3, 6, 7, 8, 12].includes(id))) continue;
    let count = list.length;
    if (id === 1) list.push("Vi grundade en bosättning vid " + position(events[b + 2]) + ".");
    if (id === 2) list.push(tradeText(j, ours));
    if (id === 3 || id === 7) {
      let msg =
        subject +
        (id === 3 ? " tog mark från " : " misslyckades med angreppet mot ") +
        target +
        ".";
      list.push(msg);
      if (!ours) stop = msg;
    }
    if (id === 5)
      list.push("Bosättningen misslyckades. Expeditionen kostade 13 " + coins[me] + ".");
    if (id === 6)
      list.push(
        (ours ? target : "Vi") +
          " avböjde handelsförslaget. Förhandlingarna kostade 2 " +
          coins[me] +
          ".",
      );
    if (id === 8) list.push("Sändebuden förbättrade kontakten med " + target + ".");
    if (id === 9)
      list.push(
        "Ordern kunde inte genomföras. När det blev vår tur saknades resurser eller ett giltigt mål.",
      );
    if (id === 12)
      list.push("Ingen vara bytte ägare. Köpkraft eller användbart överskott saknades.");
    if (ours && list.length > count) result = list.at(-1);
  }
  if (events[own + 8] > 0.001) stop = "Skörden och lagren räckte inte. Folket fick för lite mat.";
  if (mine(34) > 0.018 && before[34] <= 0.018)
    stop = "Priserna stiger snabbt. Se över utgivningen av pengar.";
  if (!alive(me)) stop = "Riket har upplösts.";
  if (stop && !list.includes(stop)) list.push(stop);
  return { list, stop, result };
}
function simulate() {
  fraction = 0;
  const single = !!running || $("duration").value === "month";
  if (!phase) {
    signals = [];
    signalIndex = 0;
  }
  const start = turn,
    old =
      phase === 2 ? production.before.slice(me * 96, me * 96 + 96) : c.slice(me * 96, me * 96 + 96),
    land = t.slice(),
    period = single ? 1 : +$("duration").value,
    firstOrder = decisionName(),
    list = [];
  let firstResult = "",
    stop = "",
    harvest = 0,
    used = 0,
    impact = [0, 0, 0, 0, 0],
    weather = 0,
    net = 0,
    exported = 0,
    newCash = 0,
    invested = 0;
  const changed = ["focus", "issue", "protect"].some((k) => policy[k] !== previous[k]);
  const historySet = new Set(known),
    oldTrust = current().confidence,
    oldStress = mine(72);
  let dispatchIndex = 0;
  flash = "";
  alertText = "";
  if (phase !== 2 && policy.focus !== previous.focus && !watch && !(single && phase === 0)) {
    const effort =
      current().tradition *
      Math.abs(
        mine(85 + policies[policy.focus][3]) -
          policies[policy.focus][2][policies[policy.focus][3]] / 100,
      );
    current().confidence = unit(current().confidence - effort * 0.1);
  }
  for (let n = 0; n < period; n++) {
    if (phase === 0) {
      prepareSeason();
      if (watch) survey(false);
      closeMonth(snapshot());
      phase = 1;
      advanceLetters();
      if (single)
        return monthReport(
          "Förvaltning · " +
            num(current().drain * current().paid, 2) +
            " " +
            coins[me] +
            " i drift.",
        );
    }
    if (phase === 1) {
      productionStep(changed);
      advanceLetters();
      if (single) {
        const e = me * 96;
        if (events[e + 8] > 0.001 && !watch) alertText = "Matbrist · skörden räckte inte.";
        return monthReport(
          "Skörd · " +
            num(events[e + 3], 1) +
            " föda. Förbrukning · " +
            num(events[e + 29] + events[e + 5] + events[e + 6] * 0.5, 1) +
            ".",
        );
      }
    }
    const prior = production.before,
      b = prior.slice(me * 96, me * 96 + 96);
    const cmd = n === 0 ? order : order === 0 ? 0 : 5;
    if (production.realm === me) production.differences.forEach((value, j) => (impact[j] += value));
    const tBefore = t.slice();
    act(world, cmd, aim, policy, turn + 1, 1, watch, -2);
    sync();
    const ev = events.slice(me * 96, me * 96 + 96);
    outsideAccounts(ev);
    if (!watch && cmd === 0 && [1, 2, 5, 6, 12].includes(ev[0]))
      note(
        me,
        "Uppdrag · " +
          ([1, 5].includes(ev[0]) ? "bosättning −13 " : "handel −2 ") +
          coins[me] +
          ".",
      );
    if (!watch && n === 0 && order > 0 && order < 5) tracePolicy("Order · " + firstOrder);
    harvest += ev[3];
    used += ev[29] + ev[5] + ev[6] * 0.5;
    weather +=
      (ev[3] - (production.goal === 1 ? (mine(13) + (craft(me).last?.eff || 0)) * 3 : 0)) *
      (1 - 1 / (ev[12] || 1));
    net += mine(1) - ev[9];
    exported += mine(35) - b[35];
    newCash += ev[20];
    invested += ev[7];
    turn++;
    phase = 0;

    finishSeason(prior);
    advanceLetters();
    for (const i of ids.filter(alive)) refreshBudget(i);
    trackOutside(ev, prior);
    recordSignals(tBefore, prior, ev);
    survey(false);
    closeMonth(snapshot());
    if (watch && !alive(me) && ids.some(alive)) {
      control(ids.find(alive), true);
      pause();
      render();
      return;
    }
    let outcome = happened(b);
    if (n === 0) firstResult = outcome.result;
    list.push(...outcome.list.map((x) => date(turn - 1) + " · " + x));
    list.push(...dispatch.slice(dispatchIndex).map((v) => date(turn - 1) + " · " + v));
    dispatchIndex = dispatch.length;
    stop = alertText || outcome.stop;
    if (!watch && !stop && mine(72) > 0.4 && b[72] <= 0.4) stop = "Förvaltningen är överbelastad.";
    if (
      !watch &&
      !stop &&
      (running || n + 1 < period) &&
      (current().offers.some((o) => o.end === turn + 1) ||
        current().motions.some((m) => m.end === turn + 1))
    )
      stop = "Ett ärende väntar på svar före nästa säsong.";

    if (!alive(me) || stop || (!watch && b[4] >= 0.35 && mine(4) < 0.35)) {
      if (!stop) stop = "Sammanhållningen är i fara.";
      break;
    }
  }
  const cur = c.slice(me * 96, me * 96 + 96);
  survey();
  changes = [];
  for (let p = 0; p < N; p++)
    if ((land[p * 8 + 5] === me + 1) !== (owner(p) === me))
      changes.push({ p, gain: owner(p) === me });
  const reviews = dispatch.filter((s) => s.startsWith("Uppföljning"));
  lastReport = reviews.length ? reviews.join(" ") : dispatch.slice(-2).join(" ");
  dispatch = [];
  for (const i of known)
    if (!historySet.has(i)) list.push("Vi har fått kontakt med " + names[i] + ".");
  let d = (j) => cur[j] - old[j],
    focus = policies[policy.focus],
    job = focus[3],
    subject = policy.focus === 5 ? "Arbetsfördelningen" : "Andelen som arbetar med " + jobs[job];
  let metric = ["föda", "trä", "teknik", "procentenheter i samhörighet", "soldater"];
  let choice =
    policy.focus === 5
      ? impact.reduce((best, v, i) => (Math.abs(v) > Math.abs(impact[best]) ? i : best), 0)
      : job;
  let comp = changed ? "din tidigare politik" : "en balanserad politik";
  const digits = choice === 2 ? 3 : 1;
  let direct =
    changed || policy.focus !== 5
      ? Math.abs(impact[choice]) < 0.5 * 10 ** -digits
        ? "Skillnaden i " + metric[choice] + " var liten jämfört med " + comp + "."
        : "Med samma väder gav politiken " +
          sign(impact[choice], digits) +
          " " +
          metric[choice] +
          " jämfört med " +
          comp +
          "."
      : "";
  let shift =
    policy.focus === 5
      ? ""
      : pct(old[21 + job]) === pct(cur[21 + job])
        ? subject + " låg kvar på " + pct(cur[21 + job]) + ". "
        : subject + " gick från " + pct(old[21 + job]) + " till " + pct(cur[21 + job]) + ". ";
  let title =
    stop ||
    (d(11) > 0
      ? "Riket växte med " + num(d(11)) + (d(11) === 1 ? " område" : " områden")
      : d(11) < 0
        ? "Riket förlorade mark"
        : d(1) < -5
          ? "Matlagret minskade"
          : d(4) > 0.015
            ? "Samhörigheten stärktes"
            : d(0) > 0
              ? "Fler invånare i " + names[me]
              : "Riket håller ställningarna");
  let text = watch ? list[0] || "Rådet styr på egen hand." : shift + direct;

  if (!text)
    text =
      (harvest > used
        ? "Skörden täckte folkets och arméns behov. "
        : "Vi tog av matlagret för att täcka behoven. ") +
      (weather < 0 ? "Vädret minskade skörden med " : "Vädret ökade skörden med ") +
      num(Math.abs(weather), 1) +
      " föda.";
  if (!watch && (policy.issue !== previous.issue || policy.issue === 2))
    text +=
      " " +
      (newCash > 0
        ? "Vi gav ut " + num(newCash) + " " + coins[me] + ". "
        : "Vi stoppade utgivningen. ") +
      "Priserna ändrades med " +
      sign((cur[32] / old[32] - 1) * 100) +
      " %.";
  if (!watch && policy.protect !== previous.protect)
    text +=
      " " +
      ["Råvaruuttaget är nu 100 %.", "Råvaruuttaget är nu 73 %.", "Råvaruuttaget är nu 32 %."][
        policy.protect
      ];
  if (!watch && order === 0 && policy.focus === 5 && !changed && list.length)
    text += " " + list[0].split(" · ").slice(1).join(" ");

  if (order !== 0 && order !== 5 && !watch) text = (firstResult || "") + " " + text;
  let ledger = [
    ["Statskassa", sign(d(14), 2) + " " + coins[me]],
    ["Invånare", sign(d(0))],
    ["Matlager", sign(d(1))],
    ["Skörd", num(harvest)],
    ["Förbrukning och rekrytering", num(used)],
    ["Forskningsinsats", num(invested, 1)],
    ["Varav vädereffekt på skörd", sign(weather)],
    ["Order och handel, föda", sign(net)],
    ["Teknik", sign(d(6), 3)],
    ["Samhörighet", sign(100 * d(4)) + " procentenheter"],
    ["Armé", sign(d(7), 1)],
    ["Exportvärde", num(exported, 2)],
    ["Nya " + coins[me], num(newCash, 1)],
    ["Prisförändring", sign((cur[32] / old[32] - 1) * 100) + " %"],
    ["Förvaltning", administration(cur[20])],
    ["Förtroende för styret", sign(100 * (current().confidence - oldTrust)) + " procentenheter"],
    ["Överbelastning", pct(oldStress) + " → " + pct(mine(72))],
  ];
  summary = {
    title,
    text,
    period: start === turn - 1 ? date(start) : date(start) + " – " + date(turn - 1),
    list,
    ledger,
    stop,
    mandate: watch
      ? "Självstyre"
      : focus[0] + " · " + "Egen makt " + shareText(current().power.leader) + " · " + firstOrder,
    delta: [d(0), d(1), d(4), d(11)],
  };
  book.unshift(summary);
  book.length = Math.min(60, book.length);
  previous = production?.realm === me ? production.policy : { ...policy };
  production = null;
  if (order !== 0) order = 5;
  aim = M;
  picked = null;
  if (!alive(me) || (!watch && current().ousted)) pause();
  render();
}
function go() {
  if (running) {
    pause();
    render();
    return;
  }
  if (alive(me) && (!current().ousted || watch)) simulate();
}

function modal(title, content) {
  rememberDialog();
  refreshClock();
  $("tip").hidden = true;
  $("modalTitle").textContent = title;
  $("body").innerHTML = content;
  if (!$("modal").open) $("modal").showModal();
  $("modal").scrollTop = 0;
}
function closeDialog() {
  $("modal").close();
  picked = null;
  render();
}
const options = (a, n) =>
  a
    .map(
      (v, j) => '<option value="' + j + '" ' + (n === j ? "selected" : "") + ">" + v + "</option>",
    )
    .join("");

function economy() {
  let x = c.slice(me * 96, me * 96 + 96),
    money = coins[me];
  let forest = 0,
    mineral = 0;
  for (let p = 0; p < N; p++)
    if (owner(p) === me) {
      forest += t[p * 8 + 2];
      mineral += t[p * 8 + 3];
    }
  let foreign = ids
    .filter((i) => known.includes(i) && i !== me && x[48 + i] > 0.0001)
    .map((i) => row(names[i] + " · " + coins[i], num(x[48 + i], 2)))
    .join("");
  modal(
    "Skatt, valuta och handel",
    '<div class="row">' +
      btn("desk:trade", "Handel ›", "link") +
      btn("desk:finance", "Finans ›", "link") +
      "</div>" +
      row("Statskassa", num(mine(14), 2) + " " + money) +
      choice(
        "tax",
        "Skatt på inhemsk omsättning",
        ["12 %", "18 %", "26 %"],
        [0.12, 0.18, 0.26].indexOf(mine(17)),
      ) +
      btn("desk:market", "Inrikes ekonomi och utrikeshandel ›", "link") +
      row("Valutakurs mot varukorgen", num(x[33], 3)) +
      row("Priser senaste säsongen", sign(x[34] * 100, 2) + " %") +
      '<label>Pengautgivning<select id="issue">' +
      options(
        issues.map(
          (v, k) => v + ["", " · 0,6 % / säsong", " · 3,5 % / säsong · inflationsrisk"][k],
        ),
        policy.issue,
      ) +
      "</select></label>" +
      '<label>Betalning vid handel<select id="coin">' +
      options(modes, policy.coin) +
      "</select></label>" +
      '<label>Råvaruuttag<select id="protect">' +
      options(reserves, policy.protect) +
      "</select></label>" +
      '<label><input id="open" type="checkbox" style="width:auto" ' +
      (policy.open ? "checked" : "") +
      "> Tillåt handel på andras initiativ · 2 " +
      money +
      " per försök</label>" +
      btn("finance", "Använd politiken", "gold wide", watch) +
      '<div class="section"><h3>Reserver</h3>' +
      row("Egna " + money, num(x[48 + me], 1)) +
      foreign +
      (foreign ? "" : "<p>Inga utländska valutor ännu.</p>") +
      row("Föda i lager", num(x[1])) +
      row("Trä i lager", num(x[2])) +
      row("Malm i lager", num(x[3])) +
      row("Sten", num(x[18])) +
      row("Verktyg", num(x[19])) +
      row("Skog på egen mark", num(forest, 2)) +
      row("Malm i marken", num(mineral, 2)) +
      "</div>",
  );
}
function inspect(p) {
  if (sight[p] !== 2) return modal("Utanför vår insyn", "<p>Inga lokala rapporter.</p>");
  let free = owner(p) < 0 && adjacent(p) && t[p * 8] !== 0;
  modal(
    biomes[t[p * 8]] + " · " + position(p),
    t[p * 8] === 0
      ? "<p>Ingen bosättning kan grundas på havet.</p>"
      : "<p>" +
          (owner(p) === me
            ? "Tillhör ditt rike."
            : free
              ? "Tillgängligt för bosättning."
              : "Utanför din gräns.") +
          "</p>" +
          ["Föda", "Skog", "Malm", "Vilt", "Sten", ...deposits.map(feedLabel)]
            .slice(0, atlas && !community(me).tier ? 3 : 9)
            .map((name, j) =>
              row(
                name,
                num(
                  (j > 4 ? localDeposit(p)[j - 5] : j === 4 ? rockAt(p) : t[p * 8 + j + 1]) * 100,
                ) + " / 100",
              ),
            )
            .join("") +
          (free
            ? btn(
                "settle:" + p,
                "Grunda här · 13 " + coins[me],
                "wide gold",
                watch || mine(14) < 13,
              ) + '<p class="tiny">Kostnaden kvarstår vid misslyckande. Risk för gränstvist.</p>'
            : ""),
  );
}
function neighbors() {
  let list = known.filter((i) => i !== me);
  modal(
    "Omvärlden",
    btn("desk:trade", "Handel och lager ›", "wide") +
      treatyList() +
      list.map((i) => item("nation:" + i, tag(i), intel(i))).join("") +
      (!list.length ? "<p>Inga kända grannar.</p>" : "") +
      '<div class="section">' +
      btn("peace", "Håll gränsen", "", watch) +
      " " +
      btn(
        "auto",
        "Delegera handel och expansion · 2 eller 13 " + coins[me] + " / säs.",
        "wide",
        watch,
      ) +
      "</div>",
  );
}
function intel(i) {
  return [
    "Begränsad insyn",
    current().scouts[i] > turn
      ? "Spaning · militära uppskattningar"
      : "Fientligt · militära uppskattningar",
    "Allierat · delade uppgifter",
    "Full insyn",
  ][sources[i]];
}
function nation(i) {
  if (!known.includes(i)) return;
  let level = sources[i],
    touch = false;
  for (let p = 0; p < N; p++)
    if (owner(p) === i && adjacent(p)) {
      touch = true;
      break;
    }
  if (atlas && planet && !watch && !community(me).tier && level < 2) {
    modal(
      names[i],
      (contactQuality(me, i) >= 0.26
        ? row("Lägesbild", areaReport(me, i))
        : row("Områden inom synhåll", seenBorder)) +
        row("Relation", sign(relation(i) * 100, 0)) +
        (level === 1
          ? row(
              "Uppskattad armé",
              armyReport(at(i, 7) * (current().scouts[i] <= turn ? 1 + at(i, 79) : 1), i),
            )
          : "") +
        btn("talk:" + i, "Skriv till " + names[i], "wide gold") +
        foreignActions(i) +
        (touch
          ? btn(
              "order:2:" + i,
              "Angrip · 8 " + coins[me] + " och minst 4 soldater",
              "wide",
              mine(14) < 8 || mine(7) < 4,
            )
          : "") +
        btn("center:" + i, "Visa på kartan", "wide"),
    );
    return;
  }
  let army = at(i, 7) * (level === 1 && current().scouts[i] <= turn ? 1 + at(i, 79) : 1),
    pop = at(i, 0);
  let seenBorder = 0;
  for (let p = 0; p < N; p++) if (owner(p) === i && sight[p] === 2) seenBorder++;
  modal(
    names[i],
    "<p>" +
      intel(i) +
      "</p>" +
      (atlas ? btn("talk:" + i, "Skriv till " + names[i], "wide gold") : "") +
      row("Relation (−100 till +100)", sign(relation(i) * 100, 0)) +
      row("Gemensam gräns", touch ? "Ja" : "Nej") +
      foreignClues(i, level) +
      (level >= 2
        ? row("Invånare", num(pop)) +
          row("Soldater", num(army)) +
          row("Matlager", foodLabel(seasons(c.slice(i * 96, i * 96 + 96)))) +
          row("Styrelseskick", regime(i)) +
          row("Förvaltning", administration(at(i, 20)))
        : level === 1
          ? row("Uppskattad armé", armyReport(army, i)) +
            "<p>Vi saknar säkra uppgifter om ekonomin.</p>"
          : row("Områden inom synhåll", seenBorder) +
            "<p>Vi saknar uppgifter om deras befolkning och armé.</p>") +
      row("Valutakurs", rateText(i)) +
      foreignActions(i) +
      '<div class="section"><h3>Ge en order</h3>' +
      btn("order:3:" + i, "Skicka sändebud · 4 " + coins[me], "wide", watch || mine(14) < 4) +
      tiny("I lager · " + materials.map((h) => num(mine(h), 1) + " " + goods[h]).join(" · ")) +
      btn("order:1:" + i, "Föreslå handel · 2 " + coins[me], "wide", watch || mine(14) < 2) +
      btn(
        "order:2:" + i,
        touch ? "Angrip · 8 " + coins[me] + " och minst 4 soldater" : "Angrepp kräver landgräns",
        "wide",
        watch || !touch || mine(14) < 8,
      ) +
      '<p class="tiny">Gäller nästa säsong. Risk för avslag eller stridsförluster.</p></div>' +
      btn("center:" + i, "Visa på kartan", "wide") +
      (watch ? btn("adopt:" + i, "Led detta rike", "wide") : ""),
  );
}
function facts() {
  const x = c.slice(me * 96, me * 96 + 96);
  modal(
    "Läget i " + names[me],
    row("Statskassa", num(mine(14), 2) + " " + coins[me]) +
      row("Invånare", num(x[0])) +
      row("Markområden", x[11]) +
      row("Matlager", num(x[1]) + " · " + num(seasons(x), 1) + " säsonger") +
      row("Trä", num(x[2])) +
      row("Malm", num(x[3])) +
      row("Sten", num(x[18])) +
      row("Verktyg", num(x[19])) +
      row("Soldater", num(x[7])) +
      row("Samhörighet", pct(x[4])) +
      row("Rättvisa", pct(x[5])) +
      row("Utbildning", pct(x[8])) +
      row("Teknik", num(x[6], 3)) +
      row("Förvaltning", administration(x[20])) +
      btn("financeView", "Valuta och reserver", "wide"),
  );
}
function policyView() {
  modal(
    "Välj politisk inriktning",

    policies
      .map(([n, d], i) =>
        btn(
          "focus:" + i,
          "<strong>" + n + "</strong><small>" + d + "</small>",
          "wide " + (policy.focus === i ? "active" : ""),
          watch,
        ),
      )
      .join(""),
  );
}
function ledger(q) {
  return (
    "<p>" +
    q.mandate +
    "</p>" +
    q.ledger.map(([k, v]) => row(k, v)).join("") +
    q.list.map((v) => '<p class="record">' + v + "</p>").join("")
  );
}
function logBook() {
  modal(
    "Krönika",
    book.length
      ? book
          .map(
            (q, i) =>
              "<details " +
              (!i ? "open" : "") +
              "><summary>" +
              q.period +
              " · " +
              q.title +
              "</summary><p>" +
              q.text +
              "</p>" +
              ledger(q) +
              "</details>",
          )
          .join("")
      : "<p>Inga rapporter ännu.</p>",
  );
}
function render() {
  let x = c.slice(me * 96, me * 96 + 96),
    focus = policies[policy.focus];
  $("date").textContent = monthName();
  refreshClock();
  $("decisionCount").hidden = watch;
  $("decisionCount").textContent =
    "Beslut " + Math.floor(current().attention) + "/" + (current().budget ?? current().limit);
  $("decisionCount").classList.toggle("red", current().attention < 1);
  $("go").textContent = running ? "Pausa" : watch ? "Observera →" : "Led vidare →";
  $("play").innerHTML = running
    ? '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 3h3v12H4zM11 3h3v12h-3z"/></svg>'
    : '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2l12 7-12 7z"/></svg>';
  $("play").title = running ? "Pausa" : "Starta automatisk körning";
  $("play").setAttribute("aria-label", $("play").title);
  $("play").setAttribute("aria-pressed", String(!!running));
  $("duration").disabled = !!running;
  $("go").disabled = !alive(me) || (current().ousted && !watch);
  $("play").disabled = $("go").disabled;
  $("seedInfo").textContent = "Frö " + seed;
  let delta = summary?.delta;
  let stat = (n, v, action = "facts") => btn(action, "<small>" + n + "</small><b>" + v + "</b>");
  $("overview").innerHTML =
    btn(
      "facts",
      "<small>" + (watch ? "Observatör" : "Ditt rike") + "</small><h1>" + names[me] + "</h1>",
    ) +
    stat(
      "Invånare",
      num(x[0]) +
        (delta
          ? '<span class="' +
            (delta[0] < 0 ? "red" : "green") +
            '"> ' +
            sign(delta[0], 0) +
            "</span>"
          : ""),
    ) +
    stat("Matlager", foodLabel(seasons(x))) +
    stat("Samhörighet", cohesion(x[4])) +
    stat("Förvaltning", administration(x[20]), "council");
  let [future] = counter([t, c, r], 7, policy, turn + 1);
  let j = focus[3],
    goal = focus[2][j],
    look = "";
  let impact = foodOutlook();
  let orderTxt = decisionName();
  if (policy.focus !== 5) look = jobs[j] + " " + pct(future[21 + j]) + " (mål " + goal + " %)";
  $("panel").innerHTML = leadership(focus, impact + (look ? " · " + look : ""), orderTxt);
  $("story").innerHTML = summary
    ? '<div class="row"><div class="eyebrow m0">' +
      summary.period +
      "</div>" +
      btn("journal", "Se utfallet ↗") +
      "</div><h2>" +
      summary.title +
      "</h2><p>" +
      summary.text +
      "</p>"
    : "";
  if (!summary && flash)
    $("story").innerHTML = '<div class="eyebrow">Senaste beslut</div><h2>' + esc(flash) + "</h2>";
  else if (summary && (flash || lastReport))
    $("story").insertAdjacentHTML(
      "beforeend",
      '<p class="dispatch">' + esc(flash || lastReport) + "</p>",
    );
  if (document.body.dataset.view === "data") renderReports();
  viewNotice();
  updateAtlas();
  if ($("modal").open && dialogSnapshot && monthTick() !== dialogSnapshot.stamp) {
    if ($("effects") && $("right0")) {
      const button = $("body").querySelector('[data-a^="appoint:"]');
      if (button) updateAuthorityPreview(+button.dataset.a.split(":")[1]);
    }
    const orderButton = $("body").querySelector('[data-a^="send:"]');
    if ($("amount") && orderButton) preview(+orderButton.dataset.a.split(":")[1]);
  }
  draw();
}

const storageKey = "origo-9";
function save() {
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        seed,
        planet,
        letters,
        turn,
        me,
        policy,
        previous,
        states,
        accords,
        dispatch,
        flash,
        lastReport,
        accounts,
        phase,
        fraction: timeProgress(),
        production,
        monthEvents: phase === 2 ? Array.from(events) : null,
        signals,
        world: [t, c, r].map((v) => Array.from(v)),
        order,
        aim,
      }),
    );
    modal(
      "Sparat",
      "<p>" + names[me] + " · " + monthName() + " har sparats på den här enheten.</p>",
    );
  } catch {
    modal(
      "Kunde inte spara",
      "<p>Lokal lagring är inte tillgänglig. Spelet pågår fortfarande.</p>",
    );
  }
}
function restore() {
  try {
    let s = loadSnapshot();
    let int = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
    let valid = (p) =>
      int(p.focus, 6) &&
      int(p.protect, 3) &&
      int(p.issue, 3) &&
      int(p.coin, 4) &&
      typeof p.open === "boolean";
    if (
      !int(s.seed, 2 ** 32) ||
      !int(s.turn, 2 ** 32) ||
      !int(s.me, M) ||
      !valid(s.policy) ||
      !valid(s.previous) ||
      !int(s.order, 6) ||
      !int(s.aim, s.order === 4 ? N : M + 1) ||
      s.world.length !== 3 ||
      !s.world.every(
        (v, j) => Array.isArray(v) && v.length === sizes[j] && v.every(Number.isFinite),
      )
    )
      throw Error();
    for (let p = 0; p < N; p++)
      if (!int(s.world[0][p * 8], 5) || !int(s.world[0][p * 8 + 5], M + 1)) throw Error();
    for (let i of ids) if (!int(s.world[1][i * 96 + 10], N)) throw Error();
    drawer = "";
    conversation = -1;
    newWorld(s.seed, s.me);
    [t, c, r].forEach((a, i) => a.set(s.world[i]));
    ({ turn, policy, previous, order, aim } = s);
    planet = s.planet ? worldConfig(s.planet) : null;
    restoreLetters(s.letters);
    if (s.legacy) {
      setupPolities();
      flash = "Ditt rike från 0.3 är inläst. Nya organ och fraktioner utvecklas från och med nu.";
    } else ({ states, accords, dispatch, flash, lastReport } = s);
    if (!s.accounts)
      for (const i of ids.filter(alive)) {
        field(i, 14, Math.min(at(i, 48 + i), at(i, 0) * 0.32));
        field(i, 17, 0.18);
        states[i].budget = states[i].limit;
        states[i].attention = Math.floor(states[i].attention);
      }
    upgradeSociety(s);
    for (const i of ids)
      if (states[i].queue == null) {
        states[i].queue = 0;
        if (alive(i)) assess(i);
      }
    phase = s.phase ?? 0;
    fraction = s.fraction ?? 0;
    production = s.production ?? null;
    if (phase === 2) events.set(s.monthEvents);
    signals = s.signals ?? [];
    survey();
    if (!current().craft) {
      for (const i of ids) {
        states[i].preference ??= at(i, 39);
        if (alive(i)) assess(i);
      }
      setupCraft();
      if (s.accounts)
        for (const v of [s.accounts.base, ...s.accounts.months.map((m) => m.v)]) {
          for (const h of deposits) v[h] = rawStock(me, h);
          v[refinedKey] = goodsStock(me);
          v.leader = current().power.leader;
        }
    }
    startAccounts(s.accounts);
    home();
    closeDialog();
  } catch {
    modal("Kunde inte läsa in", "<p>Ingen giltig sparfil för den här versionen hittades.</p>");
  }
}
function control(i, observe) {
  drawer = "";
  conversation = -1;
  inference = null;
  if (observe && !alive(i)) i = ids.find(alive) ?? i;
  if (i !== me) {
    me = i;
    signals = [];
    survey(false);
    startAccounts();
  }
  watch = observe;
  dispatch = [];
  flash = lastReport = "";
  if (!observe) {
    policy = { focus: 5, issue: 0, protect: 1, coin: 0, open: false };
    previous = { ...policy };
  }
  summary = null;
  changes = [];
  book = [];
  order = 5;
  aim = M;
  survey();
  home();
  closeDialog();
}
document.addEventListener("click", (x) => {
  const key = x.target.closest("button")?.dataset.a;
  if (!key) return;
  let [op, v, u] = key.split(":"),
    i = +v;
  if (x.target.closest("#modal") && staleDialog(op, i, u)) return;
  if (openAtlas(op, v, i)) return;
  if (op === "view" || op === "fold") {
    setView(op === "fold" && document.body.dataset.view === v ? "both" : v);
    if (op === "fold")
      document.querySelector('.views [aria-pressed="true"]').focus({ preventScroll: true });
    return;
  }
  if (op === "report") {
    changeReport(v, u);
    return;
  }

  if (!isHuman(me) && ["order", "focus", "finance", "settle", "peace", "auto"].includes(op)) return;
  if (handleWorkshop(op, i, +u) || handlePlan(op, i) || handlePolitics(op, i, +u)) return;
  switch (op) {
    case "go":
      go();
      break;
    case "loop":
      if (running) pause();
      else if (alive(me) && (!current().ousted || watch)) {
        armClock();
      }
      render();
      break;
    case "close":
      closeDialog();
      break;
    case "watch":
      if (watch) control(me, false);
      else
        modal(
          "Observera världen",
          "<p>Ditt rike får självstyre. Krönikan nollställs.</p>" +
            btn("observe", "Börja observera", "wide gold"),
        );
      break;
    case "observe":
      control(me, true);
      break;
    case "adopt":
      control(i, false);
      break;
    case "signal":
      focusSignal(i);
      break;
    case "center":
      if (["politics", "data"].includes(document.body.dataset.view)) setView("map");
      [cx, cy] = xy(capital(i));
      closeDialog();
      break;
    case "in":
      zoomMap(1.35);
      break;
    case "out":
      zoomMap(1 / 1.35);
      break;
    case "home":
      home();
      break;
    case "policy":
      policyView();
      break;
    case "focus":
      if (!spendDecision(policy.focus !== i)) return;
      flash = "Ny inriktning · " + policies[i][0];
      if (policy.focus !== i) tracePolicy(flash);
      policy.focus = i;
      closeDialog();
      break;
    case "budget":
      reportState.group = "market";
      reportState.mode = "end";
      reportState.key = 14;
      reportState.cursor = null;
      setView("data");
      break;
    case "desk":
      $("modal").close();
      picked = null;
      reportState.cursor = null;
      reportState.mode = "end";
      reportState.group = v;
      reportState.key = null;
      setView("data");
      break;
    case "financeView":
      economy();
      break;
    case "finance":
      if (current().laws[1] && +$("issue").value === 2) {
        lawBlock(1);
        return;
      }
      const tax = [0.12, 0.18, 0.26][+$("tax").value];
      if (
        !spendDecision(
          tax !== mine(17) ||
            ["issue", "coin", "protect"].some((key) => policy[key] !== +$(key).value) ||
            policy.open !== $("open").checked,
        )
      )
        return;
      if (tax !== mine(17)) {
        tracePolicy("Skatt · " + pct(tax));
        field(me, 17, tax);
      }
      for (const [id, labels] of [
        ["issue", issues],
        ["coin", modes],
        ["protect", reserves],
      ]) {
        if (policy[id] !== +$(id).value) tracePolicy(labels[+$(id).value]);
      }
      if (policy.open !== $("open").checked)
        tracePolicy($("open").checked ? "Öppnade för handel" : "Stängde för handelsförslag");
      policy.issue = +$("issue").value;
      policy.coin = +$("coin").value;
      policy.protect = +$("protect").value;
      policy.open = $("open").checked;
      closeDialog();
      break;
    case "facts":
      facts();
      break;
    case "council":
      councilView();
      break;
    case "neighbors":
      neighbors();
      break;
    case "nation":
      nation(i);
      break;
    case "order":
      if (i === 2 && !canAttack(me, +u)) {
        if (current().patron >= 0 || states[+u].patron === me)
          modal("Tributavtal", "<p>Bryt avtalet före ett angrepp.</p>");
        else lawBlock(0);
        return;
      }
      if (!spendDecision(order !== i || aim !== +u)) return;
      order = i;
      aim = +u;
      closeDialog();
      break;
    case "settle":
      if (!spendDecision(order !== 4 || aim !== i)) return;
      order = 4;
      aim = i;
      closeDialog();
      break;
    case "peace":
    case "auto":
      if (!spendDecision((order === 5) !== (op === "peace"))) return;
      if ((order === 5) !== (op === "peace"))
        tracePolicy(op === "peace" ? "Håll gränsen" : "Fredlig expansion");
      order = op === "peace" ? 5 : 0;
      aim = M;
      closeDialog();
      break;
    case "journal":
      logBook();
      break;
    case "files":
      modal(
        "Spara eller läs in",
        "<p>Ersätter tidigare sparning. Krönikan sparas inte.</p>" +
          btn("save", "Spara " + names[me] + " · " + date(turn), "wide gold", watch) +
          btn("restore", "Ersätt pågående spel med sparat spel", "wide"),
      );
      break;
    case "save":
      save();
      break;
    case "restore":
      {
        const resume = !!running;
        restore();
        if (resume && !running && alive(me)) {
          armClock();
          render();
        }
      }
      break;
    case "world":
      modal(
        "Skapa en värld",
        '<p>Ersätter pågående spel.</p><label>Ditt rike<select id="choose">' +
          options(
            names
              .slice(0, 16)
              .map(
                (n, j) => n + ([" · 180 invånare", " · 38 invånare", " · 960 invånare"][j] || ""),
              ),
            me,
          ) +
          '</select></label><label>Världsfrö<input type="number" id="seed" min="0" max="4294967295" step="1" value="' +
          seed +
          '"></label>' +
          btn("random", "Slumpa ny värld", "wide gold") +
          btn("reset", "Starta med angivet frö", "wide"),
      );
      break;
    case "random":
    case "reset":
      newWorld(
        op === "random" ? crypto.getRandomValues(new Uint32Array(1))[0] : +$("seed").value,
        +$("choose").value,
      );
      closeDialog();
      break;
    case "help":
      guide();
      break;
  }
});
$("modal").oncancel = () => {
  picked = null;
  render();
};
document.onkeydown = (x) => {
  if (
    !$("modal").open &&
    !x.repeat &&
    !x.ctrlKey &&
    !x.altKey &&
    !x.metaKey &&
    !x.shiftKey &&
    !["SELECT", "INPUT", "TEXTAREA"].includes(x.target.tagName)
  ) {
    if (atlas && ["Escape", "1", "2", "3", "4"].includes(x.key)) {
      navigateAtlas({ 2: "foreign", 3: "home", 4: "data" }[x.key] || "");
      return;
    }
    if (x.key === "Escape" && document.body.dataset.view !== "both") {
      setView("both");
      return;
    }
    if (["1", "2", "3", "4"].includes(x.key)) {
      setView(layouts[Number(x.key) - 1]);
      return;
    }
    if (x.key.toLowerCase() === "r") {
      guide();
      return;
    }
  }
  if (
    x.code === "Space" &&
    !$("modal").open &&
    (!["SELECT", "INPUT", "TEXTAREA", "BUTTON"].includes(x.target.tagName) || x.target.id === "go")
  ) {
    x.preventDefault();
    if (!x.repeat) {
      if (atlas) $("play").click();
      else go();
    }
  }
};
$("speed").onchange = () => {
  if (running) armClock();
  try {
    localStorage.setItem("origo-speed", $("speed").value);
  } catch {}
};
try {
  const pace = localStorage.getItem("origo-speed");
  if (["20000", "10000", "5000"].includes(pace)) $("speed").value = pace;
} catch {}
document.onvisibilitychange = () => {
  if (!document.hidden && running) refreshClock();
};
async function launch() {
  try {
    const m = await WebAssembly.instantiate(
      Uint8Array.from(atob(binary), (a) => a.charCodeAt(0)),
      {},
    );
    engine = m.instance.exports;
    engine.__wasm_call_ctors?.();
    world = memory();
    shadow = memory();
    atlasSetup();
    setView("map");
    newWorld(93, 1, originOptions);
    armClock();
    render();
  } catch (e) {
    console.error(e);
    $("story").textContent =
      "Spelet kunde inte starta. Öppna den nedladdade HTML-filen i en modern webbläsare med WebAssembly.";
  }
}
launch();
