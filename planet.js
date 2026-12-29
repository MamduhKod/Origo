// Initial political geography is layered on the terrain produced by Blood.
// A village and an empire use exactly the same Wasm rows and monthly settlement.
let planet = null;
const originOptions = { count: 16, pop: 38, weather: 1, rich: 1, spread: 2 };
const populationChoices = [16, 38, 180, 480, 960];
function worldConfig(x) {
  if (
    !x ||
    !Number.isInteger(x.count) ||
    x.count < 2 ||
    x.count > 16 ||
    !populationChoices.includes(x.pop) ||
    !["weather", "rich", "spread"].every((k) => [0, 1, 2].includes(x[k]))
  )
    throw Error("Ogiltig värld");
  return { ...x };
}
function startingSizes(options, s, player) {
  let k = 0;
  const others = ids
    .slice(0, options.count)
    .filter((i) => i !== player)
    .sort((a, b) => Math.sin((a + 1) * 39 + s) - Math.sin((b + 1) * 39 + s));
  const [lo, hi] = [
    [100, 240],
    [40, 650],
    [12, 1200],
  ][options.spread];
  const sizes = Array(options.count).fill(options.pop);
  for (const i of others) {
    const u = others.length === 1 ? (options.pop < 180 ? 1 : 0) : k++ / (others.length - 1);
    sizes[i] = Math.round(lo * (hi / lo) ** u);
  }
  return sizes;
}
function preparePlanet() {
  if (!planet) return;
  const s = startingSizes(planet, seed, me),
    rich = [0.6, 1, 1.52][planet.rich];
  for (let p = 0; p < N; p++) {
    const h = p * 8;
    t[h + 5] = 0;
    if (!t[h]) continue;
    for (const n of [1, 2, 3, 4, 7]) t[h + n] = unit(t[h + n] * rich);
  }
  const plots = [];
  for (let i = 0; i < 16; i++) {
    const off = i * 96;
    if (i >= s.length) {
      c.fill(0, off, off + 96);
      continue;
    }
    const pop = s[i],
      site = at(i, 10);
    field(i, 0, pop);
    field(i, 40, pop);
    field(i, 1, pop * 0.7 * Math.sqrt(rich));
    field(i, 2, (0.18 + 0.15 * roll(i, 301)) * pop * rich);
    field(i, 3, (0.06 + 0.1 * roll(i, 302)) * pop * rich);
    field(i, 6, 0.25 + Math.min(1.35, Math.sqrt(pop / 460)));
    field(i, 7, pop * (0.03 + 0.04 * roll(i, 303)));
    field(i, 8, Math.min(0.65, 0.08 + Math.sqrt(pop) * 0.012 + roll(i, 304) * 0.08));
    field(i, 20, unit(0.15 + Math.sqrt(pop) * 0.013 + roll(i, 305) * 0.22));
    field(i, 14, pop * 0.32);
    field(i, 18, pop * 0.026 * rich);
    field(i, 19, pop * 0.009);
    field(i, 31, pop * 1.5);
    field(i, 48 + i, pop * 1.5);
    plots.push([site]);
    t[site * 8 + 5] = i + 1;
  }
  // Round-robin expansion prevents a large founding empire swallowing a small neighbour's capital.
  for (let round = 1; round <= 90; round++)
    for (const [i, land] of plots.entries()) {
      if (land.length >= Math.max(3, Math.ceil(s[i] / 14) + 1)) continue;
      let best = -1,
        score = -Infinity;
      for (const p of land)
        for (const d of [1, -1, W, -W]) {
          const z = p + d;
          if (z < 0 || z >= N || diff(z, p) !== 1 || !t[z * 8] || owner(z) >= 0) continue;
          const v =
            t[z * 8 + 1] + 0.3 * t[z * 8 + 3] + 0.35 * roll(i, z + 80) - 0.07 * diff(land[0], z);
          if (v > score) {
            best = z;
            score = v;
          }
        }
      if (best >= 0) {
        land.push(best);
        t[8 * best + 5] = i + 1;
      }
    }
  plots.forEach((land, i) => field(i, 11, land.length));
}
function climateAt(n) {
  const u = roll(0, 8702, n) * 2 - 1;
  return (
    1 +
    (planet.weather === 0
      ? 0.08 * u
      : planet.weather === 1
        ? 0.21 * u
        : 0.27 * Math.sign(u) * Math.sqrt(Math.abs(u)))
  );
}
function community(i) {
  const g = states[i],
    pop = at(i, 0),
    bodies = g.bodies.filter(Boolean).length;
  const activity = Math.min(1, g.trade + g.momentum.reduce((a, b) => a + b, 0) / 4);
  const size = pop + Math.max(0, at(i, 11) - 4) * 1.6 + activity * 18 + bodies * 16;
  const tier = size < 52 ? 0 : size < 145 ? 1 : size < 500 ? 2 : 3;
  return { tier, title: ["By", "Bygd", "Rike", "Stormakt"][tier], bodies, activity };
}
function villageGrowth(i) {
  if (!planet) return;
  const g = states[i],
    now = community(i);
  if (g.stage != null && g.stage !== now.tier) {
    note(i, names[i] + " · " + now.title.toLowerCase() + " med " + num(at(i, 0)) + " invånare.");
    if (i === me) signal("land", names[i] + " · " + now.title, capital(i), null, 3);
  }
  g.stage = now.tier;
}
