const monthsSv = [
  "Mars",
  "April",
  "Maj",
  "Juni",
  "Juli",
  "Aug",
  "Sep",
  "Okt",
  "Nov",
  "Dec",
  "Jan",
  "Feb",
];
const reportTabs = {
  resources: "Resurser",
  atelier: "Förädling",
  groups: "Grupper",
  trade: "Handel",
  finance: "Finans",
  people: "Samhälle",
  state: "Styret",
  market: "Ekonomi",
  work: "Arbete",
};
const series = {
  people: [
    [0, "Invånare"],
    [11, "Markområden"],
    [7, "Soldater"],
    [4, "Samhörighet", 1],
    [5, "Rättvisa", 1],
    [8, "Utbildning", 1],
    [6, "Teknik", 0, 3],
  ],
  state: [
    ["leader", "Ledningens makt", 1],
    ["trust", "Förtroende", 1],
    [20, "Förvaltning", 1],
    ["staff", "Kapacitet"],
    ["load", "Belastning"],
    [72, "Överbelastning", 1],
    ["unrest", "Oro", 1],
    ["councils", "Organ"],
  ],
  market: [
    [14, "Statskassa"],
    ["private", "Privata saldon"],
    [31, "Penningmängd"],
    [32, "Prisindex", 0, 3],
    [33, "Valutakurs", 0, 3],
    [34, "Inflation per säsong", 1],
    [35, "Samlad export"],
  ],
  work: [
    [21, "Odling", 1],
    [22, "Utvinning", 1],
    [23, "Forskning", 1],
    [24, "Välfärd", 1],
    [25, "Försvar", 1],
  ],
};
function periodTitle(p, u, short = false) {
  const year = 1 + Math.floor(p.start / 12);
  const label =
    u === 1 ? monthsSv[p.start % 12] : u === 3 ? dates[Math.floor(p.start / 3) % 4] : "";
  return (label ? label + " " : "") + (label ? (short ? "· " : "år ") : "År ") + year;
}
function formatValue(d, x, delta = false) {
  const value = x * (d[2] ? 100 : ["staff", "load"].includes(d[0]) ? 10 : 1),
    digits = d[3] ?? (d[2] ? 1 : 2);
  const rounded = Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value;
  return (
    (delta ? sign(rounded, digits) : num(rounded, digits)) + (d[2] ? (delta ? " pe" : " %") : "")
  );
}
function reportValue(p, k, mode) {
  if (mode === "end") return p.last[k];
  if (mode === "net") return p.last[k] - p.first[k];
  return p.totals[k]?.[mode === "in" ? 0 : 1] || 0;
}
function resourceSeries(periods) {
  return [
    [1, "Föda"],
    [2, "Trä"],
    [3, "Malm"],
    [18, "Sten"],
    ...deposits.map((h) => [h, inputs[h][0]]),
    [refinedKey, "Förädlat"],
    [19, "Verktyg"],
    [14, "Statskassa · " + coins[me]],
    [48 + me, coins[me] + " · totalt"],
    ...ids
      .filter(
        (i) =>
          i !== me &&
          known.includes(i) &&
          periods.some((p) => p.first[48 + i] || p.last[48 + i] || p.totals[48 + i]),
      )
      .map((i) => [48 + i, coins[i] + " · " + names[i]]),
  ];
}
function choiceGroup(kind, items, val) {
  return (
    '<div class="reportChoices">' +
    Object.entries(items)
      .map(
        ([v, label]) =>
          `<button data-a="report:${kind}:${v}" aria-pressed="${v === String(val)}">${label}</button>`,
      )
      .join("") +
    "</div>"
  );
}
function tinyTrend(points) {
  const min = Math.min(...points),
    max = Math.max(...points),
    n = points.length;
  return `<svg class="tinyTrend" aria-hidden="true" viewBox="0 0 62 22"><polyline fill="none" stroke="currentColor" stroke-width="1.7" points="${n === 1 ? "1,11 61,11" : points.map((y, i) => `${1 + (60 * i) / (n - 1)},${min === max ? 11 : 20 - (18 * (y - min)) / (max - min)}`).join(" ")}"/></svg>`;
}
function reportTable(rows, now, windowed, isStock) {
  const fmt = (n) => num(n, 2);
  return `<div class="books ${isStock ? "" : "metrics"}">
 <div class="bookLine bookHead"><span>${isStock ? "Tillgång" : "Mått"}</span><span>${isStock ? "In" : "Start"}</span>${isStock ? "<span>Ut</span>" : ""}<span>${isStock ? "Netto" : "Ändring"}</span><span>${isStock ? "Saldo" : "Slut"}</span></div>
 ${rows
   .map((d) => {
     const [key, title] = d,
       delta = now.last[key] - now.first[key],
       end = formatValue(d, now.last[key]);
     const [inc, cost] = now.totals[key] || [0, 0];
     return `<button class="bookLine" data-a="report:key:${key}" aria-pressed="${reportState.key === key}">
 <span>${title}${tinyTrend(windowed.map((g) => g.last[key]))}</span>
 <span>${isStock ? fmt(inc) : formatValue(d, now.first[key])}</span>${isStock ? `<span>${fmt(cost)}</span>` : ""}
 <span class="${delta > 0.000001 ? "green" : delta < -0.000001 ? "red" : ""}">${formatValue(d, delta, true)}</span><b>${end}</b></button>`;
   })
   .join("")}</div>`;
}
function reportPlot(d, subset, picked, mode, unit) {
  const data = subset.map((p) => reportValue(p, d[0], mode)),
    delta = mode === "net",
    n = data.length;
  const lo = Math.min(...data, mode === "end" ? Infinity : 0),
    hi = Math.max(...data, mode === "end" ? -Infinity : 0),
    pad = (hi - lo) * 0.12 || Math.max(Math.abs(hi) * 0.02, 0.01);
  const max = hi + pad,
    min = lo >= 0 ? Math.max(0, lo - pad) : lo - pad;
  const x = (i) => (n === 1 ? 50 : (100 * i) / (n - 1)),
    y = (v) => (100 * (max - v)) / (max - min);
  const values = data.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const labels = [0, 0.5, 1]
    .map((f) => `<span style="top:${f * 100}%">${formatValue(d, max - f * (max - min))}</span>`)
    .join("");
  const line =
    mode === "end"
      ? `<polygon points="0,100 ${values} 100,100" fill="url(#wash)"/><polyline points="${values}" fill="none" stroke="#ecca87" stroke-width="2.4" vector-effect="non-scaling-stroke"/>`
      : data
          .map(
            (v, i) =>
              `<line x1="${x(i)}" x2="${x(i)}" y1="${y(0)}" y2="${y(v)}" stroke="${mode === "out" || v < 0 ? "#f4a58c" : "#97d8b8"}" stroke-width="${Math.min(5, 53 / n)}"/>`,
          )
          .join("");
  return `<div class="plotFrame"><div class="plot">${labels}
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ecca87" stop-opacity=".24"/><stop offset="1" stop-color="#ecca87" stop-opacity=".01"/></linearGradient></defs>
 ${[0, 50, 100].map((level) => `<path d="M0 ${level}H100" stroke="#3b5151" stroke-width=".7" vector-effect="non-scaling-stroke"/>`).join("")}
 ${delta ? `<path d="M0 ${y(0)}H100" stroke="#a8bfbb" stroke-width="1" vector-effect="non-scaling-stroke"/>` : ""}
 ${n > 1 ? line : ""}</svg>
 ${subset
   .map((p, i) => {
     const text =
       periodTitle(p, unit) +
       (p.partial || p.end - p.start + 1 < unit ? " (delperiod)" : "") +
       " · " +
       formatValue(d, data[i], delta) +
       (p.notes.length ? " · " + p.notes.map((a) => a[1]).join(" / ") : "");
     return `<button data-a="report:pick:${p.id}" style="left:${x(i)}%;--dot:${y(data[i])}%;width:${n === 1 ? 60 : 100 / (n - 1)}%" class="plotHit ${p.partial || p.end - p.start + 1 < unit ? "unfinished" : ""} ${p.notes.length ? "marked" : ""}" aria-pressed="${picked === p}" aria-label="${esc(text)}" title="${esc(text)}"><i></i></button>`;
   })
   .join("")}
 </div><div class="xLabels"><span>${n === 1 ? "" : periodTitle(subset[0], unit, true)}</span>${n > 5 ? `<span>${periodTitle(subset[Math.floor(n / 2)], unit, true)}</span>` : ""}<span>${periodTitle(subset[n - 1], unit, true)}</span></div></div>`;
}
function flowDetails(group, key) {
  const halves = [new Map(), new Map()];
  for (const [k, v, label] of group.flows)
    if (key === k) {
      const half = halves[+(v < 0)];
      half.set(label, (half.get(label) || 0) + Math.abs(v));
    }
  return `<div class="flowPair">${halves
    .map((half, i) => {
      const total = sum(Array.from(half.values()));
      return (
        `<section><div class="flowTitle"><span>${i ? "Utgifter" : "Inkomster"}</span><b class="${i ? "red" : "green"}">${num(total, 2)}</b></div>` +
        (half.size
          ? [...half]
              .sort((a, b) => b[1] - a[1])
              .map(
                ([why, v]) =>
                  `<div class="flowRow" style="--share:${(100 * v) / total}%"><span>${esc(why)}</span><b>${num(v, 2)}</b></div>`,
              )
              .join("")
          : "<small>Inga poster</small>") +
        "</section>"
      );
    })
    .join("")}</div>`;
}

// Use exactly the same elapsed months last year, even in a partial year.
function lastYearComparison(p, d, mode) {
  const lo = p.start - 12 - accounts.start,
    hi = p.end - 12 - accounts.start;
  if (p.partial || lo < 0) return "";
  const old = accounts.months.slice(lo, hi + 1),
    k = d[0];
  const prior = {
    first: lo ? accounts.months[lo - 1].v : accounts.base,
    last: old.at(-1).v,
    totals: { [k]: [0, 0] },
  };
  for (const m of old)
    for (const [j, n] of m.flows) if (j === k) prior.totals[k][+(n < 0)] += Math.abs(n);
  const then = reportValue(prior, k, mode);
  if (!Number.isFinite(then)) return "";
  return (
    '<small class="compared">Samma period i fjol · ' +
    formatValue(d, then, mode === "net") +
    " (" +
    formatValue(d, reportValue(p, k, mode) - then, true) +
    " sedan dess)</small>"
  );
}
function renderReports() {
  const tabs = choiceGroup("group", reportTabs, reportState.group);
  if (reportState.group === "atelier") {
    $("reports").innerHTML = tabs + workshopRoom();
    return;
  }
  if (reportState.group === "groups") {
    $("reports").innerHTML = tabs + groupsRoom();
    return;
  }
  if (reportState.group === "trade") {
    $("reports").innerHTML = tabs + tradeRoom();
    return;
  }
  const { unit, group, cursor, mode } = reportState,
    periods = reportPeriods(unit);
  const index =
    cursor == null ? periods.length - 1 : clamp(cursor - periods[0].id, 0, periods.length - 1);
  const now = periods[index],
    stock = group === "resources",
    economyTab = group === "market",
    fx = group === "finance",
    pairs = fx ? financeRows(now) : [],
    rows = stock
      ? resourceSeries(periods)
      : fx
        ? [...pairs, [33, "Varukorg", 0, 4]]
        : series[group];
  const d = rows.find((x) => x[0] === reportState.key) || rows[0],
    k = d[0];
  reportState.key = k;
  const count = unit === 12 ? 16 : 12;
  const start = clamp(index - Math.floor(count / 2), 0, Math.max(0, periods.length - count)),
    subset = periods.slice(start, start + count);
  const chartPeriods = fx ? availableQuotes(subset, now, k) : subset;
  const partial = now.partial || now.end - now.start + 1 < unit;
  const opening = formatValue(d, now.first[k]),
    end = formatValue(d, now.last[k]);
  const delta = now.last[k] - now.first[k];
  const period = periodTitle(now, unit);
  const notes = now.notes
    .map(
      ([tick, note]) =>
        `<div class="bookNote"><small>${monthsSv[tick % 12]}</small><span>${esc(note)}</span></div>`,
    )
    .join("");
  const phase = ["Förvaltning", "Produktion", "Utbyte och omvärld"][now.start % 3];
  const status = unit === 1 ? phase : partial ? `${now.end - now.start + 1} av ${unit} mån` : "";
  const oldFocus = document.activeElement?.dataset?.a;
  $("reports").innerHTML =
    tabs +
    `
 <div class="roomTitle"><div><div class="eyebrow">${names[me]} · ${watch ? "Observatör" : "Rikets räkenskaper"}</div><h1>${fx ? "Finans" : economyTab ? "Ekonomi" : "Datarum"}</h1></div>
 ${choiceGroup("unit", { 1: "Månad", 3: "Säsong", 12: "År" }, unit)}
 <div class="browse">
 <button data-a="report:prev" aria-label="Föregående period" ${index === 0 ? "disabled" : ""}>‹</button>
 <div><b>${period}</b><small>${[status, now.partial ? "pågår" : ""].filter(Boolean).join(" · ")}</small></div>
 <button data-a="report:next" aria-label="Nästa period" ${index === periods.length - 1 ? "disabled" : ""}>›</button>
 ${btn("report:latest", "Senaste", "link", cursor === null)}</div></div>
 ${summary?.stop ? btn("view:politics", esc(summary.stop) + " ›", "alarm wide reportWarning") : ""}
 <div class="roomGrid"><div class="reportLeft">
 ${fx ? row("1 " + coins[me] + " i varukorgar", num(now.last[33], 4)) + row("Egen valuta i reserv", num(now.last[48 + me], 2) + " " + coins[me]) + forexTable(pairs, now, subset) : reportTable(rows, now, subset, stock)}
 ${economyTab ? btn("financeView", "Skatt och penningpolitik ›", "link") : ""}
 ${stock ? `<div class="reportFoot">${btn("financeView", "Valuta och handel ›", "link")}${btn("policy", "Politisk inriktning ›", "link")}</div>` : ""}
 </div><div class="reportRight">
 <div class="chartHead"><h2>${fx && d[4] != null ? names[d[4]] + " · " + d[1] : d[1]}</h2>${fx ? "" : choiceGroup("mode", stock || (economyTab && k === 14) ? { end: "Saldo", in: "In", out: "Ut", net: "Netto" } : { end: "Nivå", net: "Ändring" }, mode)}</div>
 ${fx && d[4] != null ? quoteSummary(d, now) : `<div class="balance">${opening} <span>→</span> ${end} <b class="${delta > 1e-8 ? "green" : delta < -1e-8 ? "red" : ""}">${formatValue(d, delta, true)}</b></div>`}
 ${reportPlot(d, chartPeriods, now, mode, unit)}
 <div class="plotCaption"><span>${chartPeriods.some((g) => g.notes.length) ? "◆ Beslut" : ""}</span><span>${period} · ${formatValue(d, reportValue(now, k, mode), mode === "net")}</span></div>
 ${lastYearComparison(now, d, mode)}
 ${stock || (economyTab && k === 14) ? flowDetails(now, k) : ""}
 ${notes ? '<section class="bookMarks"><div class="eyebrow">Dina beslut</div>' + notes + "</section>" : ""}
 ${!accounts.months.length ? '<p class="initial">Första bokslutet kommer efter en månad.</p>' : ""}
 </div></div>${economyTab ? economyDetails(now) : ""}`;
  if (oldFocus?.startsWith("report:"))
    Array.from($("reports").querySelectorAll("button"))
      .find((b) => b.dataset.a === oldFocus)
      ?.focus({ preventScroll: true });
}
function changeReport(action, value) {
  const s = reportState,
    periods = reportPeriods(s.unit),
    first = periods[0].id,
    last = periods.at(-1).id;
  switch (action) {
    case "group":
      s.group = value;
      if (["trade", "finance"].includes(value)) s.cursor = null;
      s.key = series[value]?.[0][0] ?? 1;
      s.mode = "end";
      break;
    case "key":
      if (s.group === "market") s.mode = "end";
      s.key = Number.isFinite(+value) ? +value : value;
      break;
    case "unit":
      if (s.cursor !== null)
        s.cursor = Math.floor(periods[clamp(s.cursor - first, 0, periods.length - 1)].end / +value);
      s.unit = +value;
      break;
    case "mode":
      s.mode = value;
      break;
    case "pick":
      s.cursor = +value;
      break;
    case "latest":
      s.cursor = null;
      break;
    case "prev":
    case "next":
      s.cursor = clamp((s.cursor ?? last) + (action === "prev" ? -1 : 1), first, last);
      if (s.cursor === last) s.cursor = null;
      break;
  }
  renderReports();
}
