const assert = require("node:assert/strict"),
  fs = require("fs");
const e = new WebAssembly.Instance(
  new WebAssembly.Module(fs.readFileSync(__dirname + "/engine.wasm")),
  {},
).exports;
e.__wasm_call_ctors?.();
const L = [64512, 2304, 576, 2304, 12],
  a = L.flatMap((n) => [e.blood_alloc(n * 8, 16), n]),
  state = () => L.map((n, i) => new Float64Array(e.memory.buffer, a[i * 2], n));
const fresh = (seed) => {
  e.init_world(seed, ...a.slice(0, 6));
  return state();
};
const run = (seed, turn, me, cmd, to, policy) => {
  state()[4].set(policy);
  e.advance_world(seed, turn, me, to, cmd, ...a.slice(8), ...a.slice(0, 8));
  return state();
};

const base = [48, 18, 9, 18, 7, 0.32, 1, 0, 0, 0.27, 0, 0];
let traded = 0,
  formed = 0;
for (const seed of [1, 144, 171, 333, 27819]) {
  const initial = fresh(seed)[1].slice();
  assert.equal(initial[96], 38);
  assert.equal(initial[192], 960);
  for (let turn = 1; turn <= 64; turn++) {
    const cfg = base.slice();
    cfg[10] = turn % 4;
    cfg[7] = seed % 2;
    const [t, c, r, ev] = run(seed, turn, 0, turn % 6 === 1 ? 1 : 0, 1, cfg);
    assert(c.every(Number.isFinite) && r.every(Number.isFinite) && ev.every(Number.isFinite));
    let owned = Array(25).fill(0);
    for (let p = 0; p < 8064; p++) {
      owned[t[p * 8 + 5]]++;
      assert(t[p * 8 + 2] >= 0 && t[p * 8 + 3] >= 0);
    }
    for (let i = 0; i < 24; i++) {
      let k = i * 96;
      if (i >= 16) continue;
      if (ev[k] === 2) traded++;
      if (c[k + 26] >= 0.16) formed++;
      assert.equal(c[k + 11], owned[i + 1]);
      for (let v of [0, 1, 2, 3, 7, 31, 32, 33]) assert(c[k + v] >= -1e-8);
      assert(Math.abs(c.slice(k + 21, k + 26).reduce((a, b) => a + b) - 1) < 1e-9);
      let total = 0;
      for (let j = 0; j < 24; j++) {
        assert.equal(r[i * 24 + j], r[j * 24 + i]);
        total += c[j * 96 + 48 + i];
        assert(c[j * 96 + 48 + i] >= -1e-9);
      }
      assert(Math.abs(c[k + 31] - total) < 1e-6);
    }
  }
  assert.deepEqual(fresh(seed)[1], initial);
}
function scenario(rule, issue, capacity = 0.55, protect = 0.27) {
  fresh(144)[1][20] = capacity;
  const cfg = base.slice();
  cfg[7] = rule;
  cfg[8] = issue;
  cfg[9] = protect;
  for (let j = 1; j <= 12; j++) run(144, j, 0, 5, 16, cfg);
  return state()[1].slice(0, 64);
}
const core = scenario(0, 0),
  local = scenario(1, 0),
  printed = scenario(0, 0.035);
assert(local[38] !== core[38] && local[21] !== core[21]);
assert(printed[32] > core[32]);
assert(scenario(0, 0, 0.8)[38] > scenario(0, 0, 0.1)[38]);
assert(scenario(0, 0, 0.55, 0.68)[44] > scenario(0, 0, 0.55, 0)[44]);
assert(traded && formed);
console.log("320 seasons OK, trades:", traded, "price indices", core[32], printed[32]);
