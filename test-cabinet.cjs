const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const read = (name) => fs.readFileSync(__dirname + "/" + name);
const code = [
  "game.js",
  "planet.js",
  "envoys.js",
  "state.js",
  "society.js",
  "authority.js",
  "craft.js",
  "accounts.js",
  "clock.js",
  "groups.js",
  "signals.js",
]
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
  // Changing a draft never discloses facts, updates the engine or spends money.
  newWorld(144);
  assert.equal(observation(0.52, insight(me, 0)), "Okänt");
  const original = JSON.stringify([current(), Array.from(c)]);
  for (let mask = 1; mask < 64; mask++) {
    const draft = charterPreview(me, 0, mask, mask % 3, (mask % 21) / 20);
    assert(draft.model.staff > 0 && draft.model.limit >= 1 && draft.model.limit <= 8);
  }
  assert.equal(original, JSON.stringify([current(), Array.from(c)]));
  const checkDraft = ({ model, power }) => {
    const g = current();
    for (const k of ["staff", "load", "limit", "court", "drain"]) assert(close(model[k], g[k]), k);
    assert(close(power.leader, g.power.leader));
    assert(close(model.prep, sum(topics.map((j) => preparation(me, j)))));
  };
  for (const [j, mask, fund, free, review] of [
    [0, 1, 1, 0, -1],
    [0, 3, 1, 0, -1],
    [0, 15, 2, 1, -1],
    [6, 17, 1, 1, 0],
    [0, 7, 0, 0.2, -1],
    [6, 0, 0, 0, -1],
  ]) {
    const proposal = charterPreview(me, j, mask, fund, free, review);
    appoint(me, j, mask, fund, free, review);
    checkDraft(proposal);
  }
  const b = current().bodies[0];
  b.skill = 0.04;
  assess(me);
  assert(insight(me, 0) < 0.15);
  b.skill = 0.94;
  assess(me);
  assert(insight(me, 0) > 0.5);
  assert.equal(insight(me, 1), 0);
  current().paid = 0;
  assess(me);
  assert.equal(insight(me, 0), 0);
  for (const half of [false, true]) {
    newWorld(144);
    found(me, 0, "Prov");
    const m = { j: 0, petition: true, born: 0, end: 8 };
    current().motions.push(m);
    const proposal = petitionProjection(0, half);
    assert(resolve(me, m, half ? 2 : 1));
    checkDraft(proposal);
  }
  // An overloaded government carries cases forward, a recovered one clears them.
  newWorld(144);
  current().debts = 4;
  assess(me);
  aftermath(me, c.slice());
  assert(current().queue > 0);
  current().debts = 0;
  current().visit = { j: 0, until: turn + 2 };
  assess(me);
  aftermath(me, c.slice());
  assert.equal(current().queue, 0);
  console.log("Mandates, petitions, capacity, queue and intelligence OK");
  console.log(
    "Seed / bodies / seasons / population before & after / treasury / leader % / decision slots / average spare cases / operating cost / deposed",
  );
  // Quantitative check on the same initial conditions with different institutions.
  const strategies = [
    [],
    [[0, 3, 1, 0]],
    [
      [0, 15, 1, 0.8],
      [2, 7, 1, 0.65],
    ],
  ];
  for (const s of [144, 99, 2345, 518, 219, 501]) {
    for (const strategy of strategies) {
      newWorld(s);
      const start = mine(0);
      for (const args of strategy) {
        assert(mine(14) >= 3 && current().attention > 0);
        add(me, 14, -3, "Inrättande av organ");
        appoint(me, ...args);
        current().attention--;
      }
      let decisions = 0,
        spare = 0,
        debt = 0;
      for (let n = 0; n < 40 && alive(me) && !current().ousted; n++) {
        const g = current();
        decisions += g.limit;
        spare += 10 * (g.staff - g.load);
        debt += g.drain;
        simulate();
      }
      assert(turn === 40 && mine(0) > start && !current().ousted);
      console.log(
        [
          s,
          strategy.length,
          turn,
          Math.round(start),
          Math.round(mine(0)),
          +mine(14).toFixed(2),
          Math.round(100 * current().power.leader),
          decisions,
          Math.round(spare / turn),
          Math.round(debt),
          current().ousted,
        ].join(" "),
      );
    }
  }
}
