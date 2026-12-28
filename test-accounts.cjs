const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const read = (name) => fs.readFileSync(__dirname + "/" + name);
const code = ["game.js", "state.js", "accounts.js", "clock.js", "groups.js", "signals.js"]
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
