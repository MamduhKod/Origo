const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const read = (name) => fs.readFileSync(__dirname + "/" + name);
const code = ["game.js", "state.js", "society.js", "accounts.js", "clock.js", "groups.js", "signals.js"]
  .map((x) => read(x).toString())
  .join("\n")
  .replace("launch();", "");
vm.runInNewContext(code + "\n" + scenario.toString() + "\nscenario()", {
  assert,
  console,
  bytes: read("engine.wasm"),
  home() {},
  document: { getElementById: () => ({ value: "1", close() {} }), addEventListener() {} },
  clearInterval,
});
function scenario() {
  engine = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
  engine.__wasm_call_ctors?.();
  world = memory();
  shadow = memory();
  render = () => {};
  const close = (a, b) => Math.abs(a - b) < 1e-7;
  let months = 0;
  const causes = new Set();
  function reconcile(p) {
    for (const k of ledgerKeys) {
      const [gross, cost] = p.totals[k] || [0, 0];
      assert(
        close(p.first[k] + gross - cost, p.last[k]),
        JSON.stringify([seed, me, p.start, k, p.first[k], gross, cost, p.last[k], p.flows]),
      );
    }
    for (const f of p.flows) causes.add(f[2]);
  }
  newWorld(144);
  assert(resolve(me, current().motions[0], 1));
  assert.equal(reportPeriods(3)[0].totals[14][1], 10);
  assert(split(me, true));
  reconcile(reportPeriods(1)[0]);
  policy.issue = 2;
  for (let j = 0; j < 4; j++) simulate();
  let byYear = reportPeriods(12);
  assert.equal(byYear.length, 1);
  reconcile(byYear[0]);
  assert.equal(reportPeriods(1).length, 12);
  assert.equal(reportPeriods(3).length, 4);
  assert(byYear[0].totals[48 + me][0] > 0);
  const saved = JSON.parse(JSON.stringify(accounts));
  startAccounts(saved);
  assert.equal(JSON.stringify(reportPeriods(12)), JSON.stringify(byYear));
  // Reserve, irrigation, housing, laboratories and fortifications on identical terrain.
  const results = [];
  for (let n = 0; n < plans.length; n++) {
    newWorld(144);
    setGoal(me, n);
    simulate();
    const w = current().work;
    assert.equal(w.n, n);
    assert(w.actual > 0);
    results.push({
      stock: materials.map((k) => mine(k)),
      pop: mine(0),
      army: mine(7),
      tech: mine(6),
      bonus: w.actual,
    });
    reportPeriods(1).forEach(reconcile);
    assert(
      !accounts.months.some((m) =>
        m.flows.some((f) => ["Bosättning", "Handelskostnader"].includes(f[2])),
      ),
    );
  }
  assert(close(results[1].stock[0] - results[0].stock[0], results[1].bonus));
  assert(close(results[2].pop - results[0].pop, results[2].bonus));
  assert(results[3].tech > results[0].tech);
  assert(close(results[4].army - results[0].army, results[4].bonus));
  console.log(
    "Same world, direct gains",
    results.map((r) => +r.bonus.toFixed(5)),
  );
  newWorld(144);
  setGoal(me, 1);
  for (let m = 0; m < 4; m++) simulate();
  assert(league(me, 0)?.members.includes(1));
  assert(!current().bodies.some(Boolean));
  const lead = league(me, 0).members[0];
  appoint(me, lead, 15, 1, 0.75);
  assert.equal(delegate(me, 0, 3), delegate(me, 1, 3));
  assert(current().bodies.filter(Boolean).length === 1 && mine(90) > 0 && mine(91) > 0);
  assert(close(current().drain, price(me, lead, 15, 1)));
  newWorld(144);
  const a = exchange(me, 2, 19, 18, 1);
  assert(feasible(a));
  accept(a, true);
  deliveries();
  reconcile(reportPeriods(1)[0]);
  // Explicit conflict so the accounting test also covers loot on peaceful seeds.
  for (let seed = 143; seed <= 150 && !causes.has("Krigsbyte"); seed++) {
    newWorld(seed);
    const p = Array.from({ length: N }, (_, p) => p).find(
      (p) => owner(p) < 0 && adjacent(p) && t[p * 8],
    );
    t[p * 8 + 5] = 2;
    field(me, 7, 40);
    field(1, 7, 0.1);
    order = 2;
    aim = 1;
    simulate();
    reportPeriods(1).forEach(reconcile);
  }
  for (let worldSeed of [144, 99, 2345, 4903, 909]) {
    newWorld(worldSeed);
    watch = true;
    for (let j = 0; j < 252; j++) {
      if (!alive(me)) break;
      simulate();
      const [a, b, d] = accounts.months.slice(-3);
      if (!d) continue;
      let prev = accounts.months.at(-4)?.v || accounts.base;
      for (const m of [a, b, d]) {
        let p = { first: prev, last: m.v, flows: m.flows, totals: {}, start: months++ };
        for (const [k, v] of m.flows) {
          const pair = (p.totals[k] ??= [0, 0]);
          pair[+(v < 0)] += Math.abs(v);
        }
        reconcile(p);
        prev = m.v;
      }
    }
    assert(accounts.months.length <= 720);
    assert.equal(accounts.months.length + accounts.start, turn * 3);
    for (const unit of [1, 3, 12]) reportPeriods(unit).forEach(reconcile);
  }
  console.log("Reconciled", months, "months", causes.size, "categories");
  for (const cause of [
    "Import",
    "Export",
    "Skörd",
    "Stenbrott",
    "Smide",
    ...plans.slice(1).map((p) => p[0]),
    "Rekrytering",
    "Forskning",
    "Förvaltning",
    "Penningutgivning",
    "Provinsdelning",
    "Krigsbyte",
    "Över lagertaket",
  ])
    assert(causes.has(cause), cause);
}
