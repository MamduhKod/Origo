// The simulation settles a season in three ordered accounting months.
// Record only the selected realm. Forecasts run in a separate buffer.
let accounts;
const ledgerKeys = [...materials, ...deposits, refinedKey, 14, ...ids.map((i) => 48 + i)];
const stockKey = (k) => k === 14 || materials.includes(k) || (k >= 48 && k < 72);
const observed = [
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  11,
  14,
  17,
  18,
  19,
  20,
  21,
  22,
  23,
  24,
  25,
  31,
  32,
  33,
  34,
  35,
  72,
  ...ids.map((i) => 48 + i),
];
function snapshot() {
  const g = current(),
    v = {};
  for (const k of observed) v[k] = mine(k);
  // Quotes come only from the contact list at this instant.
  for (const i of known) if (i !== me && at(i, 33) > 0) v["fx" + i] = mine(33) / at(i, 33);
  for (const h of deposits) v[h] = rawStock(me, h);
  v[refinedKey] = goodsStock(me);
  v.leader = g.power.leader;
  v.private = mine(48 + me) - mine(14);
  v.trust = g.confidence;
  v.unrest = g.unrest;
  v.staff = g.staff;
  v.load = g.load;
  v.councils = g.bodies.filter(Boolean).length;
  return v;
}
function startAccounts(saved) {
  accounts =
    saved?.realm === me &&
    saved.base &&
    Array.isArray(saved.months) &&
    saved.start + saved.months.length === turn * 3 + phase
      ? saved
      : { realm: me, start: turn * 3 + phase, base: snapshot(), months: [], pending: [], notes: [] };
  reportState = { unit: 3, key: 1, mode: "end", cursor: null, group: "resources" };
}
function post(k, amount, label) {
  if (Math.abs(amount) > 1e-10) accounts.pending.push([k, amount, label]);
}
function tracePolicy(label) {
  if (accounts && accounts.realm === me && label && !accounts.notes.includes(label))
    accounts.notes.push(label);
}
function closeMonth(v) {
  const a = accounts;
  a.months.push({ v, flows: a.pending, notes: a.notes });
  a.pending = [];
  a.notes = [];
  if (a.months.length > 720) {
    a.base = a.months.shift().v;
    a.start++;
  }
}
function domesticAccounts(e) {
  post(48 + me, e[20], "Penningutgivning");
  post(14, e[20], "Penningutgivning");
  post(14, e[42], "Skatter");
  post(14, -e[43], "Offentliga löner");
  post("use", e[29] * e[45], "Hushållens mat");
  post("use", e[5] * e[45], "Välfärd");
  post("use", e[7] * 2.7 * e[45], "Forskning");
  post("use", e[6] * 4.5 * e[45], "Försvar");
  post(1, e[3], "Skörd");
  post(2, e[27], "Avverkning");
  post(3, e[28], "Brytning");
  post(1, -e[29], "Hushåll");
  post(1, -e[5], "Välfärd");
  post(1, -e[6] * 0.5, "Rekrytering");
  post(2, -e[6] * 2, "Rekrytering");
  post(2, -e[7] * 0.6, "Forskning");
  post(3, -e[7] * 0.5, "Forskning");
  for (let k = 1; k <= 3; k++) post(k, -e[29 + k], "Över lagertaket");
  post(18, e[16], "Stenbrott");
  for (const k of [2, 3]) post(k, -e[18], "Smide");
  post(19, e[18], "Smide");
  recordWork(e);
  trackProduction(e);
  closeMonth(snapshot());
}
function outsideAccounts(e) {
  // Month three remains open for deliveries, transfers and political consequences.
  for (let k = 1; k <= 3; k++) {
    post(k, e[32 + k], "Import");
    post(k, -e[35 + k], "Export");
  }
  for (const i of ids) {
    post(48 + i, e[48 + i], "Försäljning");
    post(48 + i, -e[72 + i], "Inköp");
  }
  post(14, -e[39], "Handelskostnader");
  post(1, e[40], "Krigsbyte");
  post(1, -e[41], "Plundring");
  if (e[0] === 1 || e[0] === 5) {
    post(14, -13, "Bosättning");
  }
  if (e[0] === 3 || e[0] === 7) post(14, -8, "Fälttåg");
  if (e[0] === 8) post(14, -4, "Sändebud");
}
function reportPeriods(unit) {
  const a = accounts,
    groups = [];
  let prior = a.base;
  function collect(m, tick, partial = false) {
    const id = Math.floor(tick / unit);
    let g = groups.at(-1);
    if (!g || g.id !== id) {
      g = { id, start: tick, first: prior, flows: [], notes: [], totals: {} };
      groups.push(g);
    }
    g.last = m.v;
    g.end = tick;
    g.partial = partial;
    for (const f of m.flows) {
      const [k, n] = f;
      const stats = (g.totals[k] ??= [0, 0]);
      if (n > 0) stats[0] += n;
      else stats[1] -= n;
      g.flows.push(f);
    }
    for (const label of m.notes) g.notes.push([tick, label]);
    prior = m.v;
  }
  a.months.forEach((m, j) => collect(m, a.start + j));
  if (!groups.length || a.pending.length || a.notes.length)
    collect({ v: snapshot(), flows: a.pending, notes: a.notes }, turn * 3 + phase, true);
  return groups;
}
let reportState;
