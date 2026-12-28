const fs = require("fs"),
  assert = require("assert/strict");
const m = new WebAssembly.Module(fs.readFileSync(__dirname + "/engine.wasm"));
const e = new WebAssembly.Instance(m, {}).exports;
e.__wasm_call_ctors?.();
const lengths = [16128, 140, 49, 140, 7],
  p = lengths.map((n) => e.blood_alloc(n * 8, 16));
const v = () => lengths.map((n, i) => new Float64Array(e.memory.buffer, p[i], n));
const a = p.flatMap((ptr, i) => [ptr, lengths[i]]);
let stats = [];
for (const seed of [1, 66, 172, 43345, 783842, 4294967295]) {
  e.init_world(seed, ...a.slice(0, 6));
  let [t, c, r, ev, s] = v();
  s.set([34, 22, 16, 20, 8, 0.35, 1]);
  const initial = Array.from({ length: 7 }, (_, i) => Math.round(c[i * 20]));
  for (let turn = 1; turn <= 160; turn++) {
    e.advance_world(seed, turn, 0, 7, 0, ...a.slice(8, 10), ...a.slice(0, 8));
    [t, c, r, ev, s] = v();
    for (let i = 0; i < 7; i++) {
      const k = i * 20;
      assert(c[k] >= 0 && c[k + 1] >= -1e-7 && c[k + 2] >= -1e-7 && c[k + 3] >= -1e-7);
      assert(c[k + 4] >= 0 && c[k + 4] <= 1);
      for (let j = 0; j < 7; j++) assert.equal(r[i * 7 + j], r[j * 7 + i]);
    }
    for (let i = 0; i < 2016; i++) {
      assert(t[i * 8 + 5] >= 0 && t[i * 8 + 5] <= 7);
      assert(t[i * 8] !== 0 || t[i * 8 + 5] === 0);
    }
  }
  stats.push({
    seed,
    initial,
    final: Array.from({ length: 7 }, (_, i) => Math.round(c[i * 20])),
    tiles: Array.from({ length: 7 }, (_, i) => c[i * 20 + 11]),
    tech: Array.from({ length: 7 }, (_, i) => c[i * 20 + 6].toFixed(2)),
  });
}
console.log(stats);
