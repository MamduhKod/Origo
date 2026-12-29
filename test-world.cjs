// Run the actual political model against the shipped Wasm without a browser.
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
  home: () => {},
  document: { getElementById: () => ({}), addEventListener() {} },
  clearInterval,
});
function scenario() {
  engine = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
  engine.__wasm_call_ctors?.();
  world = memory();
  shadow = memory();
  render = () => {};
  function check() {
    assert(c.every(Number.isFinite) && r.every(Number.isFinite));
    let tiles = Array(M + 1).fill(0);
    for (let p = 0; p < N; p++) tiles[owner(p) + 1]++;
    for (let i of ids) {
      assert(Math.abs(sum(ids.map((j) => at(j, 48 + i))) - at(i, 31)) < 1e-5);
      assert.equal(tiles[i + 1], at(i, 11));
      assert(ids.every((j) => rel(i, j) === rel(j, i)));
      if (!alive(i)) continue;
      assert(Math.abs(states[i].power.leader + sum(states[i].power.shares) - 1) < 1e-8);
      assert(craft(i).raw.every((x) => Number.isFinite(x) && x >= -1e-8));
      assert(craft(i).lots.every((x) => x.qty >= -1e-8 && Number.isFinite(x.qty)));
      assert(at(i, 14) >= -1e-8 && at(i, 14) <= at(i, 48 + i) + 1e-7, "public + private money");
      for (let h of [...materials, 7]) assert(at(i, h) >= 0);
      assert(Math.abs(sum(topics.slice(0, 5).map((j) => at(i, 21 + j))) - 1) < 1e-7);
    }
  }
  newWorld(144);
  assert(states.every((g) => g.offers.every((o) => o.a !== me)));
  let initial = mine(0);
  assert(split(me, true));
  check();
  assert.equal(mine(0) + at(16, 0), initial);
  assert.equal(at(16, 85), mine(85));
  assert.equal(states[16].parent, me);
  newWorld(144);
  accept({ a: 2, b: me, kind: 1 }, true);
  assert.equal(current().patron, 2);
  const stock = at(2, 2);
  administer(me);
  assert(at(2, 2) > stock && !canAttack(me, 2));
  sever(me);
  assert.equal(current().patron, -1);
  current().unrest = 0.8;
  current().fracture = 4.5;
  field(me, 4, 0.28);
  aftermath(me, c.slice());
  assert(alive(16) && relation(16) < 0);
  check();
  newWorld(144);
  current().confidence = 0.06;
  current().loyal.fill(0.05);
  current().rebellion = 4;
  field(me, 4, 0.16);
  aftermath(me, c.slice());
  assert(current().ousted && alive(me));
  newWorld(144);
  current().unrest = 0.98;
  field(me, 20, 0.04);
  field(me, 4, 0.1);
  field(me, 7, 0);
  current().patron = 2;
  let land = mine(11) + at(2, 11);
  aftermath(me, c.slice());
  assert(!alive(me));
  assert.equal(at(2, 11), land);
  check();
  newWorld(144);
  current().laws[2] = true;
  field(me, 1, 0.38 * mine(0));
  assert(!feasible(exchange(me, 4, 1, 2, 1)));
  let mandates = new Set(),
    coalitions = 0,
    orgs = 0;
  let secession = 0,
    deals = 0,
    attacks = 0,
    tribute = 0,
    petitions = 0;
  for (let s of [144, 99, 2345]) {
    newWorld(s);
    watch = true;
    for (let step = 0; step < 220; step++) {
      prepareSeason();
      processCraft();
      const a = c.slice();
      act(world, 0, M, policy, turn + 1, 1, true);
      sync();
      advanceResearch();
      turn++;
      finishSeason(a);
      check();
      if (step === 39)
        for (const g of states)
          for (const l of g.leagues) {
            const body = g.bodies[l.members[0]];
            if (body) {
              orgs++;
              mandates.add(body.mask);
              if (l.members.length > 1) coalitions++;
            }
          }
      deals += accords.length;
      for (let i of ids.filter(alive)) {
        tribute += states[i].patron >= 0;
        attacks += [3, 7].includes(events[i * 96]);
        petitions += states[i].motions.filter((m) => m.petition).length;
      }
    }
    secession += states.filter((g) => g.parent >= 0).length;
    console.log(
      "Seed",
      s,
      "survivors",
      ids.filter(alive).length,
      "successors",
      states.filter((g) => g.parent >= 0).length,
    );
  }
  console.log("After ten years", { orgs, coalitions, mandates: [...mandates] });
  assert(coalitions > 0 && mandates.size >= 4);
  assert(secession && deals && attacks && tribute && petitions);
  console.log("660 seasons OK", {
    secession,
    attacks,
    dealSeasons: deals,
    tributeSeasons: tribute,
    petitionSeasons: petitions,
  });
}
