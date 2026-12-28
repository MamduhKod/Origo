"use strict";
const $ = (id) => document.getElementById(id);
const names = ["Aster", "Velora", "Namar", "Kesh", "Idara", "Soren", "Tavik"],
  colors = ["#ffc658", "#67e3f2", "#fb8570", "#b1ee77", "#dab0ff", "#fa9aca", "#96b5ff"];
const biomes = ["Hav", "Slätt", "Skog", "Berg", "Öken"],
  layers = ["Riken", "Föda", "Skog", "Malm", "Vilt"],
  jobs = ["Föda", "Material", "Forskning", "Välfärd", "Försvar"],
  seasons = ["Våren", "Sommaren", "Hösten", "Vintern"];
const ids = names.map((n, i) => i),
  initial = [34, 22, 16, 20, 8],
  W = 56,
  H = 36,
  N = W * H,
  L = [N * 8, 140, 49, 140, 7];
const f = (x, n = 1) => x.toLocaleString("sv-SE", { maximumFractionDigits: n }),
  signed = (x, n = 1) => (x > 0 ? "＋" : "") + f(x, n),
  delta = (x, n = 1) =>
    Math.abs(x) < 0.5 * 10 ** -n
      ? "–"
      : '<span class="' + (x > 0 ? "pos" : "neg") + '">' + signed(x, n) + "</span>";
const date = (q) => seasons[q % 4] + " år " + (1 + Math.floor(q / 4)),
  coord = (p) =>
    (p % W >= 26 ? String.fromCharCode(64 + Math.floor((p % W) / 26)) : "") +
    String.fromCharCode(65 + ((p % W) % 26)) +
    "-" +
    (1 + Math.floor(p / W));
const row = (a, b) => '<div class="row line"><span>' + a + "</span><b>" + b + "</b></div>",
  btn = (act, txt, cls = "sm", off = false) =>
    '<button data-do="' +
    act +
    '" class="' +
    cls +
    '" ' +
    (off ? "disabled" : "") +
    ">" +
    txt +
    "</button>";
const swatch = (i) => '<i class="dot" style="background:' + colors[i] + '"></i>' + names[i];
let engine,
  live,
  work,
  t,
  c,
  r,
  ev,
  seed,
  turn,
  me,
  order,
  target,
  weights,
  trade,
  aggr,
  phase,
  watch,
  trendData,
  records,
  priority,
  layer,
  timer = null,
  selection = null,
  report = null,
  changes = [],
  prior = null;
const at = (i, j) => c[i * 20 + j],
  mine = (j) => at(me, j),
  owner = (p) => t[p * 8 + 5] - 1,
  alive = (i) => at(i, 0) >= 2,
  rel = (i) => r[me * 7 + i],
  my = () => me * 20;
function buffers() {
  const ptr = L.map((n) => engine.blood_alloc(n * 8, 16));
  return {
    args: ptr.flatMap((p, i) => [p, L[i]]),
    read: () => ptr.map((p, i) => new Float64Array(engine.memory.buffer, p, L[i])),
  };
}
function sync() {
  [t, c, r, ev] = live.read();
}
function execute(buf, cmd, to, w, autonomous = false, weather = 1) {
  const a = buf.args;
  buf.read()[4].set([...w, aggr, cmd === 9 ? weather : trade ? 1 : 0]);
  engine.advance_world(seed, turn + 1, autonomous ? 7 : me, to, cmd, ...a.slice(8), ...a.slice(0, 8));
  return buf.read();
}
function predict(cmd = 7, w = weights, weather = 1, world = [t, c, r]) {
  const v = work.read();
  world.forEach((a, i) => v[i].set(a));
  const a = execute(work, cmd, 7, w, false, weather);
  return { c: a[1].slice(my(), my() + 20), e: a[3].slice(my(), my() + 20) };
}
function reset(s) {
  stop();
  seed = s >>> 0;
  turn = me = layer = 0;
  watch = false;
  phase = "plan";
  weights = initial.slice();
  priority = weights.slice();
  aggr = 0.35;
  trade = false;
  order = 5;
  target = 1;
  selection = report = prior = null;
  changes = [];
  records = [];
  trendData = [];
  engine.init_world(seed, ...live.args.slice(0, 6));
  sync();
  track();
  render();
}
function track() {
  trendData.push(ids.map((i) => at(i, 0)));
  if (trendData.length > 400) trendData.shift();
}
function border(p, i = me) {
  return (
    (p % W > 0 && owner(p - 1) === i) ||
    (p % W < W - 1 && owner(p + 1) === i) ||
    (p >= W && owner(p - W) === i) ||
    (p < N - W && owner(p + W) === i)
  );
}
function plots(other = -1) {
  let out = [];
  for (let p = 0; p < N; p++) if (t[p * 8] && owner(p) === other && border(p)) out.push(p);
  return out;
}
function viable(p) {
  return p != null && t[p * 8] > 0 && owner(p) < 0 && border(p);
}
function best() {
  return plots().sort((a, b) => value(b) - value(a))[0];
}
function value(p) {
  let k = p * 8;
  return t[k + 1] + 0.55 * t[k + 2] + 0.65 * t[k + 3] + 0.25 * t[k + 4];
}
function totalLine(j, n, mult = 1, dec = 1) {
  let a = mine(j) * mult,
    d = prior ? (mine(j) - prior[my() + j]) * mult : 0;
  return (
    '<div class="metric"><small>' +
    n +
    "</small><div><b>" +
    f(a, dec) +
    (mult === 100 ? "%" : "") +
    "</b>" +
    (prior ? delta(d, dec) : "") +
    "</div></div>"
  );
}
const cmdName = [
  "Delegera till rådet",
  "Föreslå handel",
  "Angrip en granne",
  "Skicka sändebud",
  "Grunda bosättning",
  "Håll gränserna",
];
function label(cmd, to) {
  return (
    cmdName[cmd] +
    (cmd === 4 && to != null
      ? " · " + coord(to)
      : cmd > 0 && cmd < 4
        ? " · " + (names[to] || "Ingen motpart")
        : "")
  );
}
function reports(i, before, oldRel, oldT, plan, w, base, normal, auto) {
  const k = i * 20,
    ds = (j) => c[k + j] - before[k + j],
    E = ev.slice(k, k + 20),
    cost = E[5] + E[6] * 0.5,
    land = [],
    foreign = [],
    all = [],
    dip = [];
  for (let p = 0; p < N; p++) {
    let a = oldT[p * 8 + 5] - 1,
      b = owner(p);
    if (a !== b && (a === i || b === i)) land.push({ p, gained: b === i });
  }
  for (let j of ids) {
    const m = j * 20,
      code = ev[m],
      v = ev[m + 1],
      x = ev[m + 2],
      z = ev[m + 16],
      a = j === i ? "Vi" : names[j],
      b = v === i ? "oss" : names[v],
      side = j === i ? 1 : -1;
    let str = [
      "",
      a + " grundade en bosättning vid " + coord(x) + ".",
      a + " handlade med " + b + ".",
      a + " tog " + coord(ev[m + 17]) + " från " + b + " och plundrade " + f(x) + " föda.",
      "",
      a + " misslyckades med bosättningen.",
      (v === i ? "Vi" : names[v]) + " avböjde handel med " + (j === i ? "oss" : a) + ".",
      a + " angrep " + b + " vid " + coord(ev[m + 17]) + " men slogs tillbaka.",
      a + " skickade sändebud till " + b + ".",
      "Ordern kunde inte genomföras.",
      "",
      a + " höll gränserna.",
    ][code];
    if (code === 2 && (j === i || v === i))
      str +=
        " För oss " +
        signed(side * x) +
        " föda, " +
        signed(side * z) +
        " malm, −2 trä och +0,016 teknik.";
    if (str && code !== 11) all.push(str);
    if ([2, 3, 6, 7, 8].includes(code) && v === i) foreign.push(str);
    if (ev[m + 8] > 0) all.push(names[j] + " saknade " + f(ev[m + 8] * 100) + " % av matransonen.");
    if (ev[m + 18]) all.push(names[j] + " förlorade mark på grund av splittring.");
    if (before[m] >= 2 && c[m] < 2) all.push(names[j] + " upplöstes.");
    if (j !== i && Math.abs(r[i * 7 + j] - oldRel[i * 7 + j]) >= 0.015)
      dip.push(names[j] + " " + signed((r[i * 7 + j] - oldRel[i * 7 + j]) * 100, 1));
    if (j === i) plan.result = str || "Rådet avstod från en insats.";
  }
  const weatherGap = E[9] - normal.e[9],
    foreignFood = c[k + 1] - E[9],
    spoil = Math.max(0, before[k + 1] + E[3] - E[4] - cost - E[9]);
  const actions = {
    1: "Kostnad 8 trä och 5 föda.",
    5: "Försöket kostade 8 trä och 5 föda.",
    6: "Förhandlingarna kostade 2 trä.",
    3: "Fälttåget kostade 8 föda.",
    7: "Fälttåget kostade 8 föda.",
    8: "Kostnad 4 trä.",
    9: "Resurserna eller målet var inte längre tillgängliga när det blev vår tur.",
  };
  let story = (!alive(i) ? "Riket har upplösts. " : "") + plan.result + " " + (actions[E[0]] || "");
  if (E[18]) story += " Splittring kostade oss ett område.";
  let impact = "";
  if (!auto && w.some((a, j) => a !== priority[j])) {
    let dif = [
      [3, "skörd", 1],
      [7, "forskningsinsats", 1],
      [5, "välfärd", 1],
      [6, "rekryter", 2],
    ]
      .map(([j, n, d]) => {
        let v = E[j] - base.e[j];
        return Math.abs(v) > 0.001 ? n + " " + signed(v, d) : "";
      })
      .filter(Boolean);
    impact =
      "Din omfördelning jämfört med tidigare prioriteringar i samma väder · " +
      (dif.length ? dif.join(" · ") : "ungefär samma utfall") +
      ".";
  }
  const pop = E[13],
    growth = c[k + 13],
    short = E[8];
  let why = short
    ? "Matbrist på " + f(short * 100) + " % bromsade tillväxten."
    : before[k] > pop
      ? "Marken försörjer cirka " + f(pop, 0) + " personer. Befolkningstrycket hämmade tillväxten."
      : "Bärkraften var cirka " + f(pop, 0) + " personer.";
  const details =
    row("Skörd (" + signed(100 * (E[12] - 1), 0) + " % mot normalår)", delta(E[3])) +
    row("Konsumtion", delta(-Math.min(E[4], E[4] * (1 - short)))) +
    row("Välfärd och rekrytering", delta(-cost)) +
    (spoil > 0.001 ? row("Över lagergränsen", delta(-spoil)) : "") +
    row("Order, byten och plundring", delta(foreignFood)) +
    row("Förändring av matlagret", delta(ds(1))) +
    row("Forskning, trä / malm", f(E[7] * 0.6) + " / " + f(E[7] * 0.5)) +
    row("Teknik från forskning", delta(E[15] - before[k + 6], 3)) +
    row("Teknik från handel", delta(c[k + 6] - E[15], 3)) +
    row("Rekryter / avgångar", f(E[6], 2) + " / " + f(before[k + 7] + E[6] - E[14], 2)) +
    row("Militära förluster", delta(c[k + 7] - E[14], 2)) +
    row("Demografisk förändring", delta(growth, 2)) +
    row("Krig och splittring, invånare", delta(ds(0) - growth, 2)) +
    row("Rättvisa, procentenheter", delta(ds(5) * 100, 2)) +
    row("Utbildning, procentenheter", delta(ds(8) * 100, 2));
  return {
    title: date(turn),
    nation: names[i],
    story,
    impact,
    why,
    land,
    all,
    foreign,
    dip,
    details,
    order: plan.name,
    warning: short > 0 || ds(11) < 0 || [5, 6, 7, 9].includes(E[0]),
    net:
      row("Invånare", delta(ds(0), 2)) +
      row(
        auto ? "Föda" : "Föda · prognos / utfall",
        (auto ? "" : signed(normal.e[9] - before[k + 1]) + " / ") + delta(ds(1)),
      ) +
      (auto
        ? ""
        : '<p class="hint">Vädrets effekt på lagret ' +
          signed(weatherGap) +
          " · order och omvärld " +
          signed(foreignFood) +
          "</p>") +
      row("Områden", delta(ds(11), 0)) +
      row("Samhörighet, procentenheter", delta(ds(4) * 100, 2)),
    urgent:
      short > 0 ||
      ds(11) < 0 ||
      !alive(i) ||
      ids.some((j) => ev[j * 20 + 1] === i && [3, 7].includes(ev[j * 20])),
  };
}
function advance() {
  if (phase === "report") {
    phase = "plan";
    render();
    return;
  }
  if (!watch && !alive(me)) return;
  const prev = c.slice(),
    oldRel = r.slice(),
    oldT = t.slice(),
    to = order === 4 ? selection : target;
  const normal = predict(),
    auto = watch;
  const plan = { name: auto ? "Observatör" : label(order, to) };
  execute(live, order, to ?? N, weights, watch);
  sync();
  const base = auto ? normal : predict(9, priority, ev[my() + 12], [oldT, prev, oldRel]);
  prior = prev;
  report = reports(me, prev, oldRel, oldT, plan, weights, base, normal, auto);
  records.unshift(report);
  records.length = Math.min(80, records.length);
  changes = report.land;
  turn++;
  track();
  if (!watch) priority = weights.slice();
  order = 5;
  selection = null;
  if (!watch || report.urgent) {
    phase = "report";
    stop();
  }
  if (!alive(target) || target === me) target = ids.find((i) => alive(i) && i !== me) ?? 7;
  render();
}
function stop() {
  clearInterval(timer);
  timer = null;
}
function choose(i) {
  stop();
  me = i;
  target = ids.find((j) => j !== me && alive(j)) ?? 7;
  watch = false;
  selection = null;
  order = 5;
  phase = "plan";
  report = prior = null;
  changes = [];
  priority = weights.slice();
  render();
}
function distribute(i, x) {
  let other = weights.map((a, j) => (i === j ? 0 : a)),
    sum = 100 - weights[i],
    left = 100 - x;
  let raw = other.map((a, j) => (i === j ? x : sum ? (left * a) / sum : left / 4));
  weights = raw.map(Math.floor);
  const ix = jobs
    .map((_, j) => j)
    .filter((j) => j !== i)
    .sort((a, b) => raw[b] - weights[b] - (raw[a] - weights[a]));
  for (let n = 100 - weights.reduce((a, b) => a + b), j = 0; j < n; j++) weights[ix[j]]++;
  sliders();
  preview();
}

const S = 18,
  terrain = ["#1b414c", "#9eac72", "#507c56", "#898474", "#cdad6a"];
function hexRgb(h) {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}
function shade(h, amt) {
  return (
    "rgb(" +
    hexRgb(h)
      .map((v) => Math.max(0, Math.min(255, Math.round(v * amt))))
      .join(",") +
    ")"
  );
}
function blend(a, b, f) {
  let x = hexRgb(a),
    y = hexRgb(b);
  return "rgb(" + x.map((v, i) => Math.round(v * (1 - f) + y[i] * f)).join(",") + ")";
}
function tileOwner(p) {
  return t[p * 8 + 5] - 1;
}
function drawMap() {
  let ctx = $("atlas").getContext("2d");
  ctx.setTransform(20 / 9, 0, 0, 20 / 9, 0, 0);
  ctx.clearRect(0, 0, W * S, H * S);
  for (let p = 0; p < W * H; p++) {
    let k = p * 8,
      x = (p % W) * S,
      y = Math.floor(p / W) * S,
      kind = t[k],
      owner = tileOwner(p),
      h = t[k + 6],
      v = ((p * 719 + seed) % 101) / 101;
    ctx.fillStyle =
      kind === 0
        ? shade(terrain[0], 0.82 + h * 0.6)
        : layer
          ? blend(
              "#253631",
              ["", "#b8e479", "#a7d4a0", "#f4be73", "#f1dcad"][layer],
              Math.min(1, t[k + layer]),
            )
          : shade(terrain[kind], 0.75 + h * 0.37 + v * 0.11);
    ctx.fillRect(x, y, S, S);
    if (layer === 0 && kind === 2) {
      ctx.fillStyle = "rgba(20,46,32,.33)";
      for (let j = 0; j < 3; j++) {
        let px = x + 3 + ((p * 13 + j * 7) % 12),
          py = y + 4 + ((p * 7 + j * 5) % 11);
        ctx.beginPath();
        ctx.moveTo(px, py - 3);
        ctx.lineTo(px - 3, py + 3);
        ctx.lineTo(px + 3, py + 3);
        ctx.fill();
      }
    }
    if (layer === 0 && kind === 3) {
      ctx.fillStyle = "rgba(224,220,193,.24)";
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 15);
      ctx.lineTo(x + 9, y + 3);
      ctx.lineTo(x + 16, y + 15);
      ctx.fill();
    }
    if (owner >= 0) {
      ctx.globalAlpha = layer === 0 ? 0.34 : 0.16;
      ctx.fillStyle = colors[owner];
      ctx.fillRect(x, y, S, S);
      ctx.globalAlpha = 1;
    }
  }
  for (let p = 0; p < W * H; p++) {
    let o = tileOwner(p);
    if (o < 0) continue;
    let x = (p % W) * S,
      y = Math.floor(p / W) * S;
    ctx.strokeStyle = colors[o];
    ctx.lineWidth = o === me ? 2.3 : 1.35;
    ctx.beginPath();
    if (p % W === 0 || tileOwner(p - 1) !== o) {
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + S);
    }
    if (p % W === W - 1 || tileOwner(p + 1) !== o) {
      ctx.moveTo(x + S, y);
      ctx.lineTo(x + S, y + S);
    }
    if (p < W || tileOwner(p - W) !== o) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + S, y);
    }
    if (p >= W * (H - 1) || tileOwner(p + W) !== o) {
      ctx.moveTo(x, y + S);
      ctx.lineTo(x + S, y + S);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    if (at(i, 0) < 2) continue;
    let p = at(i, 10);
    if (tileOwner(p) !== i) {
      p = Array.from({ length: W * H }, (_, n) => n).find((n) => tileOwner(n) === i) ?? p;
    }
    let x = (p % W) * S + S / 2,
      y = Math.floor(p / W) * S + S / 2,
      sz = Math.min(16, 6 + Math.sqrt(at(i, 0)) * 0.18);
    ctx.fillStyle = "#111c1b";
    ctx.strokeStyle = colors[i];
    ctx.lineWidth = i === me ? 3 : 1.5;
    ctx.beginPath();
    ctx.arc(x, y, sz, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "600 13px system-ui";
    ctx.textAlign = "center";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#142020";
    let lx = Math.max(32, Math.min(976, x)),
      ly = y < 33 ? y + sz + 16 : y - sz - 5;
    let title = (i === me ? "★ " : "") + names[i];
    ctx.strokeText(title, lx, ly);
    ctx.fillStyle = "#f9ebce";
    ctx.fillText(title, lx, ly);
  }
}
function drawChart() {
  let canvas = $("trend"),
    ctx = canvas.getContext("2d"),
    w = canvas.width,
    h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  let max = Math.max(200, ...trendData.flat()) * 1.1;
  ctx.font = "10px system-ui";
  ctx.textAlign = "left";
  for (let j = 0; j < 4; j++) {
    let y = 10 + (j * (h - 30)) / 3;
    ctx.strokeStyle = "#2e3c3a";
    ctx.beginPath();
    ctx.moveTo(38, y);
    ctx.lineTo(w - 10, y);
    ctx.stroke();
    ctx.fillStyle = "#a5ada3";
    ctx.fillText(f(max * (1 - j / 3)), 3, y + 3);
  }
  for (let i = 0; i < 7; i++) {
    ctx.strokeStyle = colors[i];
    ctx.lineWidth = i === me ? 2.6 : 1.5;
    ctx.beginPath();
    trendData.forEach((v, j) => {
      let x = 38 + (j / Math.max(1, trendData.length - 1)) * (w - 50),
        y = 10 + (1 - v[i] / max) * (h - 30);
      if (j === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
}
function atlas() {
  drawMap();
  let ctx = $("atlas").getContext("2d");
  function mark(p, color, txt) {
    let x = (p % W) * S,
      y = Math.floor(p / W) * S;
    ctx.fillStyle = color + "55";
    ctx.fillRect(x, y, S, S);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, 16, 16);
    ctx.fillStyle = "#101d22";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(txt, x + 9, y + 14);
  }
  if (!watch && alive(me) && phase === "plan") for (const p of plots()) mark(p, "#ffecae", "·");
  for (let a of changes) mark(a.p, a.gained ? "#8effc0" : "#ff8466", a.gained ? "+" : "−");
  if (order === 2 && alive(target)) for (const p of plots(target)) mark(p, "#ff8366", "×");
  if (selection != null) mark(selection, "#ffffff", "◎");
  $("key").innerHTML = layer
    ? "<span>" + layers[layer] + " · mörkare innebär mindre tillgång</span>"
    : biomes
        .map(
          (n, j) => '<span><i class="dot" style="background:' + terrain[j] + '"></i>' + n + "</span>",
        )
        .join("");
  $("key").innerHTML +=
    '<span class="accent">' +
    (changes.length ? "＋ vunnet / − förlorat" : watch ? "★ Följt rike" : "★ Ditt rike") +
    "</span>";
}
function sliders() {
  weights.forEach((v, j) => {
    $("w" + j).value = v;
    $("o" + j).textContent = v + "%";
  });
}
function preview() {
  const { e, c: a } = predict(),
    lo = predict(6),
    hi = predict(8),
    food = e[9] - mine(1),
    wood = e[10] - mine(2);
  let warning = "",
    price = "",
    invalid = false;
  if (order === 4) {
    invalid = !viable(selection);
    price = "8 trä · 5 föda · " + f(100 * (0.2 + 0.65 * a[4]), 0) + " % chans vid normal skörd";
    if (invalid) warning = "Ingen ledig mark vid gränsen. Välj en annan order.";
  }
  if (order === 1 && alive(target))
    price =
      "2 trä även vid avslag · cirka " +
      f(100 * Math.max(0.12, Math.min(0.99, 0.72 + 0.37 * rel(target) - at(target, 9) * 0.12)), 0) +
      " % chans till avtal. Föda och malm fördelas efter tillgång per invånare.";
  if (order === 2) {
    invalid = !plots(target).length;
    price = "8 föda · minst 4 soldater · risk för förluster och försämrade relationer.";
    if (invalid) warning = "Ni saknar gemensam landgräns.";
  }
  if (order === 3) price = "4 trä · relationen förbättras med 13 poäng före övriga händelser.";
  if (order === 5) price = "Ingen egen expedition eller attack. Försvaret är aktivt.";
  if (order === 0) price = "Rådet kan välja expansion, handel eller krig.";
  if ([1, 2, 3].includes(order) && !alive(target)) {
    invalid = true;
    warning = "Det finns ingen motpart.";
  }
  if (
    !invalid &&
    (e[10] < [0, 2, 0, 4, 8, 0][order] ||
      e[9] < (order === 2 ? 8 : order === 4 ? 5 : 0) ||
      (order === 2 && a[7] < 4))
  )
    warning = "Risk för otillräckliga resurser när ordern ska utföras.";
  $("cost").innerHTML = price + (warning ? '<p class="neg">' + warning + "</p>" : "");
  $("step").disabled = invalid || !alive(me);
  $("forecast").innerHTML =
    '<div class="over">Prognos före utrikesbeslut</div>' +
    row("Föda vid normal skörd", delta(food)) +
    row("Trä / malm", signed(wood) + " / " + signed(a[3] - mine(3))) +
    row("Teknik / armé", signed(a[6] - mine(6), 3) + " / " + signed(a[7] - mine(7), 2)) +
    row("Samhörighet, procentenheter", delta(100 * (a[4] - mine(4)), 2)) +
    '<p class="hint">Skörden kan ge ' +
    f(lo.e[3]) +
    "–" +
    f(hi.e[3]) +
    " föda. Folket behöver " +
    f(e[4]) +
    ".</p>" +
    (lo.e[8] > 0 ? '<b class="neg">Risk för matbrist</b>' : "");
  $("context").innerHTML =
    order === 4 && viable(selection)
      ? "<h3>Ny bosättning · " +
        coord(selection) +
        " · " +
        biomes[t[selection * 8]] +
        "</h3>" +
        resources(selection) +
        '<p class="hint">En ny granne kan uppleva expansionen som ett hot.</p>'
      : '<div class="row"><h3>' +
        label(order, target) +
        '</h3><span class="hint">Klicka på en ljus gränsruta för att bosätta dig.</span></div><p class="note">' +
        (mine(0) > e[13]
          ? "Det råder befolkningstryck. Mer mark kan höja bärkraften."
          : "Bärkraft " +
            f(e[13], 0) +
            " invånare · rättvisa " +
            f(mine(5) * 100) +
            " % · utbildning " +
            f(mine(8) * 100) +
            " %") +
        "</p>";
}
function resources(p) {
  return (
    '<div class="hint">' +
    layers
      .slice(1)
      .map((n, j) => n + " " + f(t[p * 8 + j + 1] * 100, 0) + " %")
      .join(" · ") +
    "</div>"
  );
}
function planPanel() {
  $("panel").innerHTML =
    '<div class="row"><div><div class="over">Ditt råd · ' +
    names[me] +
    "</div><h2>Säsongens beslut</h2></div>" +
    btn("undo", "Återställ") +
    '</div><section><div class="row"><h3>Arbetskraft</h3><small>100 % fördelat</small></div>' +
    jobs
      .map(
        (n, i) =>
          '<label class="sl">' +
          n +
          '<input type="range" min="0" max="100" id="w' +
          i +
          '"><output id="o' +
          i +
          '"></output></label>',
      )
      .join("") +
    '</section><div id="forecast" class="block forecast"></div><section><h3>Din order</h3><select id="cmd" aria-label="Order">' +
    [5, 4, 1, 3, 2, 0]
      .map(
        (i) =>
          '<option value="' +
          i +
          '" ' +
          (order === i ? "selected" : "") +
          ">" +
          cmdName[i] +
          "</option>",
      )
      .join("") +
    "</select>" +
    ([1, 2, 3].includes(order)
      ? '<select id="to" aria-label="Motpart">' +
        ids
          .filter((i) => i !== me && alive(i))
          .map(
            (i) =>
              '<option value="' +
              i +
              '" ' +
              (target === i ? "selected" : "") +
              ">" +
              names[i] +
              " · relation " +
              signed(rel(i) * 100, 0) +
              "</option>",
          )
          .join("") +
        "</select>"
      : "") +
    (order === 0
      ? '<label class="sl">Aggression<input id="aggr" type="range" value="' +
        Math.round(aggr * 100) +
        '"><output id="av">' +
        Math.round(aggr * 100) +
        "</output></label>"
      : "") +
    '<div class="order" id="cost"></div><label class="check"><input type="checkbox" id="trade" ' +
    (trade ? "checked" : "") +
    '>Tillåt inkommande handel (2 trä per försök)</label></section><p class="hint">Tiden står still tills du avslutar säsongen.</p>';
  sliders();
  jobs.forEach((n, j) => ($("w" + j).oninput = (x) => distribute(j, +x.target.value)));
  $("cmd").onchange = (x) => {
    order = +x.target.value;
    selection = order === 4 ? best() : null;
    render();
  };
  if ($("to"))
    $("to").onchange = (x) => {
      target = +x.target.value;
      preview();
      atlas();
    };
  if ($("aggr"))
    $("aggr").oninput = (x) => {
      aggr = x.target.value / 100;
      $("av").textContent = x.target.value;
    };
  $("trade").onchange = (x) => (trade = x.target.checked);
  preview();
}
function summary(q) {
  return (
    '<div class="block ' +
    (q.warning ? "loss" : "ok") +
    '"><h3>' +
    q.order +
    "</h3><p>" +
    q.story +
    "</p></div>" +
    q.net +
    "<p>" +
    q.why +
    "</p>" +
    (q.impact ? '<p class="accent">' + q.impact + "</p>" : "") +
    q.foreign.map((n) => "<p>" + n + "</p>").join("") +
    (q.dip.length ? "<p>Relationer · " + q.dip.join(" · ") + "</p>" : "") +
    "<details><summary>Så räknades utfallet fram</summary>" +
    q.details +
    "</details>"
  );
}
function render() {
  $("date").textContent = phase === "report" ? report.title : date(turn);
  $("step").textContent =
    phase === "report" ? "Planera nästa tur →" : watch ? "Simulera en tur →" : "Avsluta säsong →";
  $("step").disabled = false;
  $("observe").textContent = watch ? "Återta styret" : "Observera";
  $("totals").innerHTML = [
    [0, "Invånare", 1, 0],
    [1, "Föda"],
    [2, "Trä"],
    [3, "Malm"],
    [7, "Armé", 1, 1],
    [4, "Samhörighet", 100],
    [6, "Teknik", 1, 3],
  ]
    .map((x) => totalLine(...x))
    .join("");
  $("realm").textContent = watch ? "Följer " + names[me] : "Riket " + names[me];
  $("seedInfo").textContent = "Världsfrö " + seed;
  $("layers").innerHTML = layers.map((n, i) => btn("layer" + i, n, layer === i ? "on" : "")).join("");
  $("nations").innerHTML = ids
    .map((i) =>
      btn(
        "nation" + i,
        swatch(i) +
          "<b>" +
          f(at(i, 0), 0) +
          "</b>" +
          (i === me ? "Ditt rike" : alive(i) ? "Rel. " + signed(rel(i) * 100, 0) : "Upplöst"),
        i === me ? "on" : "",
      ),
    )
    .join("");
  atlas();
  if (phase === "report") {
    $("panel").innerHTML =
      '<div class="report"><div class="over">' +
      report.title +
      " · " +
      names[me] +
      "</div><h2>Säsongsrapport</h2>" +
      summary(report) +
      btn("next", alive(me) ? "Planera nästa tur →" : "Se rikets slut", "full gold") +
      "</div>";
    $("context").innerHTML =
      "<h3>" +
      report.story +
      '</h3><p class="note">' +
      (changes.length
        ? changes.map((a) => (a.gained ? "Vunnet " : "Förlorat ") + coord(a.p)).join(" · ")
        : "Gränsen är oförändrad.") +
      " Tiden står still.</p>";
  } else if (watch || !alive(me)) {
    $("context").textContent = "Klicka på ett annat rike för att byta perspektiv.";
    $("panel").innerHTML =
      "<h2>" +
      (alive(me) ? "Observatör" : "Riket har upplösts") +
      "</h2><p>Alla riken styr sig själva. Välj ett levande rike för att ta kontroll.</p>" +
      (watch ? btn("run", timer ? "Pausa" : "Kör · 5 sek per säsong", "full") : "") +
      (report ? summary(report) : "");
    $("step").disabled = !watch;
  } else planPanel();
  $("chronicle").innerHTML = report
    ? '<div class="row"><h3>Världen · ' +
      report.title +
      "</h3>" +
      btn("log", "Öppna krönikan") +
      "</div><p>" +
      report.all.slice(0, 3).join(" ") +
      "</p>"
    : "";
}
function modal(title, body) {
  stop();
  $("modalTitle").textContent = title;
  $("modalBody").innerHTML = body;
  $("modal").showModal();
}
function nation(i) {
  modal(
    names[i],
    row("Invånare", f(at(i, 0))) +
      row("Områden", at(i, 11)) +
      row("Armé", f(at(i, 7))) +
      row("Teknik", f(at(i, 6), 3)) +
      row("Samhörighet", f(100 * at(i, 4)) + " %") +
      (i === me ? "" : row("Relation", signed(100 * rel(i), 0))) +
      (i !== me && alive(i) && alive(me) && phase === "plan" && !watch
        ? '<div class="actions">' +
          [1, 3, 2].map((n) => btn("d" + n + "-" + i, cmdName[n])).join("") +
          "</div>"
        : "") +
      (alive(i) && (watch || i !== me) ? btn("take" + i, "Ta kontroll över " + names[i], "full") : ""),
  );
}
function logBook() {
  modal(
    "Rikenas krönika",
    '<canvas width="540" height="140" id="trend"></canvas>' +
      ids.map(swatch).join(" &nbsp; ") +
      "<p>Befolkning · senaste " +
      trendData.length +
      " mätningar</p>" +
      records
        .map(
          (q) =>
            '<details class="entry"><summary>' +
            q.title +
            " · " +
            q.nation +
            " · " +
            q.order +
            "</summary>" +
            summary(q) +
            "<h3>Omvärlden</h3>" +
            q.all.map((x) => "<p>" + x + "</p>").join("") +
            "</details>",
        )
        .join(""),
  );
  drawChart();
}
function step() {
  stop();
  advance();
  if (innerWidth < 821) $("panel").scrollIntoView({ block: "start" });
  else window.scrollTo(0, 0);
}
$("saves").onclick = () => {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem("origo-v2"));
  } catch {}
  modal(
    "Sparad omgång",
    "<p>En sparplats på den här enheten. Världen, arbetsfördelningen och befolkningsgrafen sparas. Rapporthistorik och pågående order följer inte med.</p>" +
      (saved
        ? '<div class="block">' +
          (names[+saved.me] || "") +
          " · " +
          date(+saved.turn) +
          btn("loadNow", "Läs in och ersätt aktuell värld", "full") +
          "</div>"
        : "") +
      btn("saveNow", saved ? "Skriv över sparad omgång" : "Spara omgång", "gold full"),
  );
};
$("step").onclick = step;
$("observe").onclick = () => {
  stop();
  watch = !watch;
  phase = "plan";
  order = 5;
  selection = null;
  render();
};
$("world").onclick = () =>
  modal(
    "Ny värld",
    '<p>En ny värld ersätter den pågående omgången.</p><label>Världsfrö <input type="number" min="0" max="4294967295" id="seed" value="' +
      seed +
      '"></label><div class="actions">' +
      btn("reset", "Starta med detta frö") +
      btn("random", "Slumpa planet") +
      "</div>",
  );
$("close").onclick = () => $("modal").close();
$("journal").onclick = logBook;
$("modal").onclose = () => {
  if (watch) render();
};
document.onclick = (x) => {
  let v = x.target.closest("button")?.dataset.do;
  if (!v) return;
  if (v === "undo") {
    weights = priority.slice();
    order = 5;
    selection = null;
    render();
  }
  if (v === "log") logBook();
  if (v === "next") step();
  if (v === "run") {
    if (timer) stop();
    else timer = setInterval(advance, 5000);
    render();
  }
  if (v.startsWith("layer")) {
    layer = +v.slice(-1);
    render();
  }
  if (v.startsWith("nation")) nation(+v.slice(-1));
  if (v.startsWith("take")) {
    $("modal").close();
    choose(+v.slice(-1));
  }
  if (v[0] === "d") {
    target = +v.slice(-1);
    order = +v[1];
    selection = null;
    $("modal").close();
    render();
  }
  if (v === "saveNow") {
    try {
      const data = {
        seed,
        turn,
        me,
        weights,
        priority,
        trade,
        aggr,
        trendData,
        world: [Array.from(t), Array.from(c), Array.from(r)],
      };
      localStorage.setItem("origo-v2", JSON.stringify(data));
      $("modalBody").textContent = "Sparat lokalt. Du kan fortsätta från " + date(turn) + ".";
    } catch {
      $("modalBody").textContent = "Lokal lagring är inte tillgänglig i den här miljön.";
    }
  }
  if (v === "loadNow") {
    try {
      const data = JSON.parse(localStorage.getItem("origo-v2"));
      const valid = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite);
      if (
        !ids.includes(data.me) ||
        !Number.isInteger(data.turn) ||
        !Number.isInteger(data.seed) ||
        !valid(data.weights, 5) ||
        !valid(data.priority, 5) ||
        !Number.isFinite(data.aggr) ||
        !data.trendData.every((a) => valid(a, 7)) ||
        ![0, 1, 2].every((j) => valid(data.world[j], L[j]))
      )
        throw Error();
      reset(data.seed);
      turn = data.turn;
      me = data.me;
      weights = data.weights;
      priority = data.priority;
      trade = !!data.trade;
      aggr = data.aggr;
      trendData = data.trendData;
      [t, c, r].forEach((a, j) => a.set(data.world[j]));
      target = ids.find((j) => j !== me && alive(j)) ?? 7;
      $("modal").close();
      render();
    } catch {
      $("modalBody").textContent = "Kunde inte läsa den sparade omgången.";
    }
  }
  if (v === "reset" || v === "random") {
    let s = v === "reset" ? +$("seed").value : Math.random() * 4294967296;
    $("modal").close();
    reset(s);
  }
};
function locate(x) {
  let b = $("atlas").getBoundingClientRect();
  return (
    Math.min(W - 1, Math.floor(((x.clientX - b.left) * W) / b.width)) +
    W * Math.min(H - 1, Math.floor(((x.clientY - b.top) * H) / b.height))
  );
}
$("atlas").onclick = (x) => {
  let p = locate(x);
  if (owner(p) >= 0) nation(owner(p));
  else if (viable(p) && !watch && phase === "plan") {
    selection = p;
    order = 4;
    render();
  } else
    modal(
      biomes[t[p * 8]] + " · " + coord(p),
      resources(p) + "<p>För bosättning krävs ledig mark direkt intill ditt rike.</p>",
    );
};
$("atlas").onmousemove = (x) => {
  let p = locate(x),
    b = $("atlas").getBoundingClientRect(),
    tip = $("tip");
  tip.hidden = false;
  tip.style.left = Math.max(0, Math.min(x.clientX - b.left + 12, b.width - 235)) + "px";
  tip.style.top = Math.max(0, Math.min(x.clientY - b.top + 10, b.height - 90)) + "px";
  tip.innerHTML =
    biomes[t[p * 8]] + " · " + coord(p) + " · " + (names[owner(p)] || "Fritt") + resources(p);
};
$("atlas").onmouseleave = () => ($("tip").hidden = true);
document.onvisibilitychange = () => {
  if (document.hidden && timer) {
    stop();
    render();
  }
};
(async () => {
  let m = await WebAssembly.instantiate(
    Uint8Array.from(atob(binary), (a) => a.charCodeAt(0)),
    {},
  );
  engine = m.instance.exports;
  engine.__wasm_call_ctors?.();
  live = buffers();
  work = buffers();
  reset(530);
})().catch((err) => {
  $("panel").textContent = String(err);
  console.error(err);
});
