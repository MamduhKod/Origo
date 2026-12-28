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
    "Prioritera trä och malm för handel och expansion. Resurserna kan ta slut.",
    [29, 37, 11, 15, 8],
    1,
  ],
  ["Försvar", "Rekrytera fler soldater. Det kostar trä, mat och arbetskraft.", [30, 19, 8, 13, 30], 4],
  ["Balans", "Fördela arbetet mellan försörjning, utveckling och trygghet.", [32, 20, 15, 21, 12], 0],
];
const jobs = ["odling", "utvinning", "forskning", "välfärd", "försvar"],
  goods = ["", "föda", "trä", "malm"],
  modes = ["Egen valuta", "Motpartens valuta", "Byteshandel", "Använd valutareserver först"];
const forms = ["Centralstyrt", "Delat", "Delegerat"],
  issues = ["Inga nya pengar", "Försiktig utgivning", "Snabb utgivning"],
  reserves = ["Högt uttag", "Måttligt uttag", "Skydda tillgångar"];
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
function act(buffer, cmd, dest, cfg, season, weather = 1, observe = false) {
  let a = buffer.args;
  buffer
    .read()[4]
    .set([
      ...policies[cfg.focus][2],
      0.32,
      cmd === 9 ? weather : +cfg.open,
      [0, 0.48, 1][cfg.rule],
      [0, 0.006, 0.035][cfg.issue],
      [0, 0.27, 0.68][cfg.protect],
      cfg.coin,
      0,
    ]);
  engine.advance_world(seed, season, observe ? M : me, dest, cmd, ...a.slice(8), ...a.slice(0, 8));
  return buffer.read();
}
function counter(src, cmd, cfg, season, climate) {
  let view = shadow.read();
  src.forEach((v, j) => view[j].set(v));
  let a = act(shadow, cmd, M, cfg, season, climate);
  return [a[1].slice(me * 96, me * 96 + 96), a[3].slice(me * 96, me * 96 + 96)];
}
function newWorld(s, i = 0) {
  pause();
  seed = s >>> 0;
  turn = 0;
  me = i;
  watch = false;
  book = [];
  summary = null;
  changes = [];
  picked = null;
  order = 0;
  aim = M;
  layer = 0;
  $("layer").selectedIndex = 0;
  policy = { focus: 5, rule: 1, issue: 0, protect: 1, coin: 0, open: false };
  previous = { ...policy };
  engine.init_world(seed, ...world.args.slice(0, 6));
  sync();
  setupPolities();
  survey();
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
function survey() {
  let origin = capital(me);
  known = [];
  sources = [];
  sight = new Uint8Array(N);
  for (let i of ids) {
    if (!alive(i)) continue;
    const near = diff(origin, capital(i)) < (28 + Math.min(14, mine(6) * 2)) ** 2;
    const status = relation(i);
    if (watch || i === me || near || current().scouts[i] > turn || Math.abs(status) > 0.08) {
      known.push(i);
      sources[i] =
        watch || i === me
          ? 3
          : status >= 0.55
            ? 2
            : status <= -0.42 || current().scouts[i] > turn
              ? 1
              : 0;
    }
  }
  for (let p = 0; p < N; p++)
    if (owner(p) === me || diff(p, origin) < (14 + Math.min(10, mine(6))) ** 2 || watch) sight[p] = 2;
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
const administration = (v) =>
  v < 0.35 ? "Svag" : v < 0.56 ? "Växande" : v < 0.75 ? "Välfungerande" : "Stark";
const seasons = (v) => v[1] / Math.max(0.01, 0.19 * v[0]);
const foodLabel = (x) =>
  x < 1 ? "Akut brist" : x < 2 ? "Små lager" : x < 4 ? "Tillräckligt" : "Goda lager";
const cohesion = (v) => (v < 0.35 ? "Splittrat" : v < 0.58 ? "Skört" : v < 0.8 ? "Stabilt" : "Starkt");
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
        subject + (id === 3 ? " tog mark från " : " misslyckades med angreppet mot ") + target + ".";
      list.push(msg);
      if (!ours) stop = msg;
    }
    if (id === 5) list.push("Bosättningen misslyckades. Expeditionen förbrukade 8 trä och 5 föda.");
    if (id === 6)
      list.push((ours ? target : "Vi") + " avböjde handelsförslaget. Förhandlingarna kostade 2 trä.");
    if (id === 8) list.push("Sändebuden förbättrade kontakten med " + target + ".");
    if (id === 9)
      list.push(
        "Ordern kunde inte genomföras. När det blev vår tur saknades resurser eller ett giltigt mål.",
      );
    if (id === 12) list.push("Ingen vara bytte ägare. Köpkraft eller användbart överskott saknades.");
    if (ours && list.length > count) result = list.at(-1);
  }
  if (events[own + 18]) stop = "Bristande sammanhållning kostade oss mark.";
  if (events[own + 8] > 0.001) stop = "Skörden och lagren räckte inte. Folket fick för lite mat.";
  if (mine(34) > 0.018 && before[34] <= 0.018)
    stop = "Priserna stiger snabbt. Se över utgivningen av pengar.";
  if (!alive(me)) stop = "Riket har upplösts.";
  if (stop && !list.includes(stop)) list.push(stop);
  return { list, stop, result };
}
function simulate() {
  const start = turn,
    old = c.slice(me * 96, me * 96 + 96),
    land = t.slice(),
    period = +$("duration").value,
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
  const changed = ["focus", "rule", "issue", "protect"].some((k) => policy[k] !== previous[k]);
  const historySet = new Set(known),
    oldTrust = current().confidence,
    oldStress = mine(72);
  let dispatchIndex = 0;
  flash = "";
  alertText = "";
  if (policy.focus !== previous.focus && !watch) {
    const effort =
      current().tradition *
      Math.abs(
        mine(85 + policies[policy.focus][3]) -
          policies[policy.focus][2][policies[policy.focus][3]] / 100,
      );
    current().confidence = unit(current().confidence - effort * 0.1);
  }
  for (let n = 0; n < period; n++) {
    prepareSeason();
    let before = [t.slice(), c.slice(), r.slice()],
      b = before[1].slice(me * 96, me * 96 + 96);
    let cmd = n === 0 ? order : order === 5 ? 5 : 0;
    act(world, cmd, aim, policy, turn + 1, 1, watch);
    sync();
    let ev = events.slice(me * 96, me * 96 + 96);
    if (!watch) {
      let [alt, altE] = counter(
        before,
        9,
        changed ? previous : { ...policy, focus: 5 },
        turn + 1,
        ev[12],
      );
      [
        ev[3] - altE[3],
        ev[10] - altE[10],
        ev[15] - altE[15],
        (ev[19] - altE[19]) * 100,
        ev[14] - altE[14],
      ].forEach((z, j) => (impact[j] += z));
    }
    harvest += ev[3];
    used += ev[4] + ev[5] + ev[6] * 0.5;
    weather += ev[3] - ev[3] / (ev[12] || 1);
    net += mine(1) - ev[9];
    exported += mine(35) - b[35];
    newCash += ev[20];
    invested += ev[7];
    turn++;
    finishSeason(before[1]);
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
    if ((land[p * 8 + 5] === me + 1) !== (owner(p) === me)) changes.push({ p, gain: owner(p) === me });
  const reviews = dispatch.filter((s) => s.startsWith("Uppföljning"));
  lastReport = reviews.length ? reviews.join(" ") : dispatch.slice(-2).join(" ");
  dispatch = [];
  for (const i of known) if (!historySet.has(i)) list.push("Vi har fått kontakt med " + names[i] + ".");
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
            ? "Folkets förtroende stärktes"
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
      [
        "Vi ökar uttaget av råvaror.",
        "Vi tar nu ut måttliga mängder råvaror.",
        "Vi lämnar mer skog och malm orörd.",
      ][policy.protect];
  if (!watch && order === 0 && policy.focus === 5 && !changed && list.length)
    text += " " + list[0].split(" · ").slice(1).join(" ");

  if (order !== 0 && order !== 5 && !watch) text = (firstResult || "") + " " + text;
  let ledger = [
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
    period: date(start) + " – " + date(turn - 1),
    list,
    ledger,
    stop,
    mandate: watch ? "Självstyre" : focus[0] + " · " + forms[policy.rule] + " · " + firstOrder,
    delta: [d(0), d(1), d(4), d(11)],
  };
  book.unshift(summary);
  book.length = Math.min(60, book.length);
  previous = { ...policy };
  if (order !== 5) order = 0;
  aim = M;
  picked = null;
  if (stop || !alive(me)) pause();
  render();
}
function pause() {
  clearInterval(running);
  running = false;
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
  if (running) {
    pause();
    render();
  }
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
    .map((v, j) => '<option value="' + j + '" ' + (n === j ? "selected" : "") + ">" + v + "</option>")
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
    .filter((i) => i !== me && x[48 + i] > 0.0001)
    .map((i) => row(names[i] + " · " + coins[i], num(x[48 + i], 2)))
    .join("");
  modal(
    "Valuta och handel",
    '<p>Rikets valuta är <b class="accent">' +
      money +
      "</b>. Export stärker efterfrågan. Nya pengar ger kortsiktigt fler arbetstimmar men kan höja priserna och försvaga förtroendet.</p>" +
      row("Valutakurs mot varukorgen", num(x[33], 3)) +
      row("Priser senaste säsongen", sign(x[34] * 100, 2) + " %") +
      '<label>Pengautgivning<select id="issue">' +
      options(issues, policy.issue) +
      '</select></label><p class="tiny">Ingen, 0,6 % eller 3,5 % av penningmängden per säsong.</p>' +
      '<label>Betalning vid handel<select id="coin">' +
      options(modes, policy.coin) +
      '</select></label><p class="tiny">Om köparen saknar vald valuta betalas återstoden med köparens pengar. Vid byteshandel används föda eller malm.</p>' +
      '<label>Uttag av skog och malm<select id="protect">' +
      options(reserves, policy.protect) +
      '</select></label><p class="tiny">Skydd minskar uttaget direkt och bevarar mer till kommande år.</p>' +
      '<label><input id="open" type="checkbox" style="width:auto" ' +
      (policy.open ? "checked" : "") +
      "> Ta emot handelsförslag från andra riken</label>" +
      btn("finance", "Använd politiken", "gold wide", watch) +
      '<div class="section"><h3>Reserver</h3>' +
      row("Egna " + money, num(x[48 + me], 1)) +
      foreign +
      (foreign ? "" : "<p>Inga utländska valutor ännu.</p>") +
      row("Trä i lager", num(x[2])) +
      row("Malm i lager", num(x[3])) +
      row("Skog på egen mark", num(forest, 2)) +
      row("Malm i marken", num(mineral, 2)) +
      '<p class="tiny">Skogen kan återhämta sig. Malmen är ändlig. Tillgångarna anges i resursindex för hela riket.</p>' +
      "</div>",
  );
}
function inspect(p) {
  if (sight[p] !== 2)
    return modal(
      "Utanför vår insyn",
      "<p>Du ser landskapets huvuddrag. För tillförlitliga uppgifter behöver vi komma närmare eller skaffa en allierad.</p>",
    );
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
          ["Föda", "Skog", "Malm", "Vilt"]
            .map((name, j) =>
              row(name, ["Knappt", "Måttligt", "Rikt"][clamp(Math.floor(t[p * 8 + j + 1] * 3), 0, 2)]),
            )
            .join("") +
          (free
            ? btn("settle:" + p, "Grunda här · 8 trä och 5 föda", "wide gold", watch) +
              '<p class="tiny">Betalas även om försöket misslyckas. Närliggande riken kan reagera negativt.</p>'
            : ""),
  );
}
function neighbors() {
  let list = known.filter((i) => i !== me);
  modal(
    "Omvärlden",
    "<p>Du har kontakt med " +
      list.length +
      " riken. Sändebud och handel kan öppna för närmare samarbete. Underrättelser om fiender gäller främst deras styrkor.</p>" +
      treatyList() +
      list.map((i) => item("nation:" + i, tag(i), intel(i))).join("") +
      (!list.length
        ? "<p>Utvidga ditt territorium eller utveckla tekniken för att nå längre.</p>"
        : "") +
      '<div class="section">' +
      btn("peace", "Håll gränsen", "", watch) +
      " " +
      btn("auto", "Fredlig expansion", "", watch) +
      '<p class="tiny">Rådet kan grunda bosättningar och söka handel under fredlig expansion. Bara du kan beordra ett anfall.</p></div>',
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
  let army = at(i, 7) * (level === 1 && current().scouts[i] <= turn ? 1 + at(i, 79) : 1),
    pop = at(i, 0);
  let seenBorder = 0;
  for (let p = 0; p < N; p++) if (owner(p) === i && sight[p] === 2) seenBorder++;
  modal(
    names[i],
    "<p>" +
      intel(i) +
      "</p>" +
      row(
        "Relation",
        relation(i) > 0.54
          ? "Allierad"
          : relation(i) > 0.1
            ? "Vänlig"
            : relation(i) < -0.41
              ? "Fientlig"
              : relation(i) < -0.1
                ? "Spänd"
                : "Neutral",
      ) +
      row("Gemensam gräns", touch ? "Ja" : "Nej") +
      (level >= 2
        ? row("Invånare", num(pop)) +
          row("Soldater", num(army)) +
          row("Matlager", foodLabel(seasons(c.slice(i * 96, i * 96 + 96)))) +
          row("Styrelseskick", regime(i)) +
          row("Förvaltning", administration(at(i, 20)))
        : level === 1
          ? row("Uppskattad armé", Math.floor(army * 0.75) + "–" + Math.ceil(army * 1.25)) +
            "<p>Vi saknar säkra uppgifter om ekonomin.</p>"
          : row("Områden inom synhåll", seenBorder) +
            "<p>Vi saknar uppgifter om deras befolkning och armé.</p>") +
      foreignActions(i) +
      '<div class="section"><h3>Ge en order</h3>' +
      btn("order:3:" + i, "Skicka sändebud · 4 trä", "wide", watch) +
      btn("order:1:" + i, "Föreslå handel · 2 trä", "wide", watch) +
      btn(
        "order:2:" + i,
        touch ? "Angrip · 8 föda och minst 4 soldater" : "Angrepp kräver landgräns",
        "wide",
        watch || !touch,
      ) +
      '<p class="tiny">Ordern gäller första säsongen. Handel kan avvisas och anfall kan kosta liv och försämra relationer.</p></div>' +
      btn("center:" + i, "Visa på kartan", "wide") +
      (watch ? btn("adopt:" + i, "Led detta rike", "wide") : ""),
  );
}
function facts() {
  const x = c.slice(me * 96, me * 96 + 96);
  modal(
    "Läget i " + names[me],
    row("Invånare", num(x[0])) +
      row("Markområden", x[11]) +
      row("Matlager", num(x[1]) + " · " + num(seasons(x), 1) + " säsonger") +
      row("Trä", num(x[2])) +
      row("Malm", num(x[3])) +
      row("Soldater", num(x[7])) +
      row("Samhörighet", pct(x[4])) +
      row("Rättvisa", pct(x[5])) +
      row("Utbildning", pct(x[8])) +
      row("Teknik", num(x[6], 3)) +
      row("Förvaltning", administration(x[20])) +
      "<p>En säsongs mat motsvarar vad befolkningen behöver utan ny skörd. Förråden rymmer ungefär tio säsonger.</p>" +
      btn("financeView", "Valuta och reserver", "wide"),
  );
}
function policyView() {
  modal(
    "Välj politisk inriktning",
    "<p>Politiken ligger kvar tills du ändrar den. Omställningen tar tid. Avstånd till invanda arbetssätt bromsar förändring. Du kan ändra hur stort handlingsutrymme rådet får.</p>" +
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
    q.list.map((v) => '<p class="record">' + v + "</p>").join("") +
    '<p class="tiny">Jämförelsen räknar om varje säsongs inhemska ekonomi med samma väder och startläge. Utrikesbeslut och långsiktiga följdeffekter ingår inte i jämförelsen.</p>'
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
      : "<p>Din första rapport kommer när du låter tiden gå.</p>",
  );
}
function render() {
  let x = c.slice(me * 96, me * 96 + 96),
    focus = policies[policy.focus];
  $("date").textContent = date(turn);
  $("go").textContent = running ? "Pausa" : watch ? "Observera →" : "Led vidare →";
  $("go").disabled = !alive(me) || (current().ousted && !watch);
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
          ? '<span class="' + (delta[0] < 0 ? "red" : "green") + '"> ' + sign(delta[0], 0) + "</span>"
          : ""),
    ) +
    stat("Matlager", foodLabel(seasons(x))) +
    stat("Samhörighet", cohesion(x[4])) +
    stat("Förvaltning", x[72] > 0.28 ? "Överbelastad" : administration(x[20]), "council");
  let [future, ev] = counter([t, c, r], 7, policy, turn + 1);
  let j = focus[3],
    goal = focus[2][j],
    look = "Arbetskraften sprids mellan fem behov.";
  let impact =
    ev[9] < mine(1) - 1
      ? "Vid normal skörd krymper matlagret."
      : ev[9] > mine(1) + 1
        ? "En normal skörd fyller på matlagret."
        : "Matlagret väntas hålla sig stabilt.";
  let orderTxt = decisionName();
  if (policy.focus !== 5)
    look = "Mål för " + jobs[j] + ": " + goal + " %. Nästa säsong väntas " + pct(future[21 + j]) + ".";
  $("panel").innerHTML = leadership(focus, look + " " + impact, orderTxt);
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
    : '<div class="eyebrow">Ditt första beslut</div><h2>Vad behöver ' +
      names[me] +
      " mest?</h2><p>Börja med ett ärende i beslutsrummet. Du kan styra själv eller ge ett organ mandat. Låt tiden gå när du är klar.</p>";
  if (watch && !summary)
    $("story").innerHTML =
      '<div class="eyebrow">Alla riken styr sig själva</div><h2>Följ världen</h2><p>Välj ett rike för att se styrelseskick och försörjning. Linjerna visar handel och tribut.</p>';
  else if (!summary && flash)
    $("story").innerHTML =
      '<div class="eyebrow">Senaste beslut</div><h2>' +
      esc(flash) +
      "</h2><p>Låt tiden gå när du är klar. Följ utvecklingen i krönikan.</p>";
  else if (flash || lastReport)
    $("story").insertAdjacentHTML(
      "beforeend",
      '<p class="dispatch">' + esc(flash || lastReport) + "</p>",
    );
  draw();
}

const storageKey = "origo-4";
function save() {
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        seed,
        turn,
        me,
        policy,
        previous,
        states,
        accords,
        dispatch,
        flash,
        lastReport,
        world: [t, c, r].map((v) => Array.from(v)),
        order,
        aim,
      }),
    );
    modal("Sparat", "<p>" + names[me] + " · " + date(turn) + " har sparats på den här enheten.</p>");
  } catch {
    modal("Kunde inte spara", "<p>Lokal lagring är inte tillgänglig. Spelet pågår fortfarande.</p>");
  }
}
function restore() {
  try {
    let s = loadSnapshot();
    let int = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
    let valid = (p) =>
      int(p.focus, 6) &&
      int(p.rule, 3) &&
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
      !s.world.every((v, j) => Array.isArray(v) && v.length === sizes[j] && v.every(Number.isFinite))
    )
      throw Error();
    for (let p = 0; p < N; p++)
      if (!int(s.world[0][p * 8], 5) || !int(s.world[0][p * 8 + 5], M + 1)) throw Error();
    for (let i of ids) if (!int(s.world[1][i * 96 + 10], N)) throw Error();
    newWorld(s.seed, s.me);
    [t, c, r].forEach((a, i) => a.set(s.world[i]));
    ({ turn, policy, previous, order, aim } = s);
    if (s.legacy) {
      setupPolities();
      flash = "Ditt rike från 0.3 är inläst. Nya organ och fraktioner utvecklas från och med nu.";
    } else ({ states, accords, dispatch, flash, lastReport } = s);
    survey();
    home();
    closeDialog();
  } catch {
    modal("Kunde inte läsa in", "<p>Ingen giltig sparfil för den här versionen hittades.</p>");
  }
}
function control(i, observe) {
  pause();
  if (observe && !alive(i)) i = ids.find(alive) ?? i;
  me = i;
  watch = observe;
  dispatch = [];
  flash = lastReport = "";
  if (!observe) {
    policy = { focus: 5, rule: 1, issue: 0, protect: 1, coin: 0, open: false };
    previous = { ...policy };
  }
  summary = null;
  changes = [];
  book = [];
  order = 0;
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
  if (running && !["loop", "go", "home", "in", "out"].includes(op)) {
    pause();
    render();
  }
  if (!isHuman(me) && ["order", "focus", "finance", "rule", "settle", "peace", "auto"].includes(op))
    return;
  if (handlePolitics(op, i, +u)) return;
  switch (op) {
    case "go":
      go();
      break;
    case "loop":
      if (running) pause();
      else if (alive(me) && (!current().ousted || watch)) {
        running = setInterval(simulate, 3200);
        simulate();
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
          "<p>Alla riken tar egna beslut, även ditt. Du ser hela världen och kan sedan välja vilket rike du vill leda. Din krönika nollställs när du byter läge.</p>" +
            btn("observe", "Börja observera", "wide gold"),
        );
      break;
    case "observe":
      control(me, true);
      break;
    case "adopt":
      control(i, false);
      break;
    case "center":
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
      flash = policies[i][1];
      policy.focus = i;
      closeDialog();
      break;
    case "rule":
      flash = [
        "Centralstyrning ger direkt kontroll. I stora riken tar omställningen längre tid.",
        "Delat styre väger dina mål mot lokala behov och rådets inflytande.",
        "Delegering ger lokala intressen större inflytande, särskilt i stora riken.",
      ][i];
      policy.rule = i;
      render();
      break;
    case "financeView":
      economy();
      break;
    case "finance":
      if (current().laws[1] && +$("issue").value === 2) {
        lawBlock(1);
        return;
      }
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
      order = i;
      aim = +u;
      closeDialog();
      break;
    case "settle":
      order = 4;
      aim = i;
      closeDialog();
      break;
    case "peace":
    case "auto":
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
        "<p>En sparplats i den här appen eller webbläsaren. Finns inget spel från 0.4 söker vi efter ett lokalt spel från 0.3. När du sparar ersätts föregående spel. Krönikan följer inte med.</p>" +
          btn("save", "Spara " + names[me] + " · " + date(turn), "wide gold", watch) +
          btn("restore", "Ersätt pågående spel med sparat spel", "wide"),
      );
      break;
    case "save":
      save();
      break;
    case "restore":
      restore();
      break;
    case "world":
      modal(
        "Skapa en värld",
        '<p>Detta ersätter pågående spel. Samma frö ger samma geografi och utgångsläge.</p><label>Ditt rike<select id="choose">' +
          options(
            names
              .slice(0, 16)
              .map((n, j) => n + ([" · 180 invånare", " · 38 invånare", " · 960 invånare"][j] || "")),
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
    x.code === "Space" &&
    !$("modal").open &&
    (!["SELECT", "INPUT", "BUTTON"].includes(x.target.tagName) || x.target.id === "go" || running)
  ) {
    x.preventDefault();
    if (!x.repeat) go();
  }
};
document.onvisibilitychange = () => {
  if (document.hidden && running) {
    pause();
    render();
  }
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
    newWorld(144);
  } catch (e) {
    console.error(e);
    $("story").textContent =
      "Spelet kunde inte starta. Öppna den nedladdade HTML-filen i en modern webbläsare med WebAssembly.";
  }
}
launch();
