// Local feedstocks sit outside the fixed-size Wasm row. Identifiers are stable in the ledger.
// Profiles describe food security, shelter, knowledge and defence in that order.
const deposits = [100, 101, 102, 103],
  refinedKey = 104;
const inputs = {
  1: ["Föda", 0.92, 0.1, 0.22, 0.18],
  2: ["Trä", 0.26, 0.91, 0.23, 0.55],
  3: ["Malm", 0.07, 0.59, 0.63, 0.94],
  18: ["Sten", 0.08, 0.94, 0.18, 0.79],
  19: ["Verktyg", 0.48, 0.65, 0.95, 0.72],
  100: ["Lin", 0.23, 0.82, 0.34, 0.65],
  101: ["Lera", 0.27, 0.92, 0.62, 0.31],
  102: ["Salt", 0.97, 0.07, 0.63, 0.23],
  103: ["Örter", 0.88, 0.18, 0.74, 0.1],
};
const axes = ["", "Mat", "Bostäder", "Teknik", "Försvar"];
const allFeed = [...deposits, ...materials];
const craft = (i) => states[i].craft;
const rawStock = (i, h) => (h >= 100 ? craft(i).raw[h - 100] : at(i, h));
const bestUse = (p) => p.score.indexOf(Math.max(...p.score));
const displayKind = (p) => ["Vara", "Redskap", "Tjänst"][p.type];
function productName(p) {
  const family = [
    ["", "Proviant", "Byggelement", "Provbitar", "Skyddsskikt"],
    ["", "Skörderedskap", "Byggverktyg", "Mätinstrument", "Fältutrustning"],
    ["", "Matberedning", "Byggledning", "Undervisning", "Fältvård"],
  ][p.type][bestUse(p)];
  return family + " från " + names[p.origin] + " · " + p.serial;
}
const ingredientText = (p) =>
  p.h.map((h, z) => num(p.q[z], 2) + " " + inputs[h][0].toLowerCase()).join(" + ");
const getLot = (i, id) => craft(i).lots.find((p) => p.id === id);
function goodsStock(i) {
  return sum(craft(i).lots.map((p) => p.qty));
}
function localDeposit(p) {
  const b = p * 8,
    wet = t[b + 7],
    h = t[b + 6];
  return [
    t[b + 1] * unit(1 - Math.abs(wet - 0.45) * 4),
    unit((0.62 - h) * 4) * wet,
    unit((0.44 - wet) * 4) + 0.48 * unit((0.39 - h) * 10),
    t[b + 2] * (0.3 + t[b + 4]),
  ].map(unit);
}
function landSources() {
  const totals = ids.map(() => [0, 0, 0, 0]);
  for (let p = 0; p < N; p++) {
    const i = owner(p);
    if (i < 0) continue;
    const values = localDeposit(p);
    for (let j = 0; j < 4; j++) totals[i][j] += values[j];
  }
  return totals;
}
function setupCraft() {
  const land = landSources();
  for (const i of ids) {
    const g = states[i];
    if (g.craft) continue;
    g.craft = {
      raw: land[i].map((v) => v * 0.78),
      lots: [],
      serial: 0,
      study: 0,
      selection: 0,
      last: null,
      boost: 0,
      practice: 0,
      focus: 0,
    };
    if (!alive(i) || isHuman(i) || (planet && !community(i).tier)) continue;
    // Established neighbours arrive with one regional specialty to offer.
    const p = invent(i, true);
    if (p && p.type !== 2) p.qty = Math.max(1, at(i, 0) * 0.014);
  }
}
function increaseRaw(i, h, n, label) {
  craft(i).raw[h - 100] += n;
  if (i === me) post(h, n, label);
}
function moveLot(i, p, n, label) {
  p.qty += n;
  if (i === me) post(refinedKey, n, label + " · " + productName(p));
}
function adopt(i, p, learn) {
  let l = getLot(i, p.id);
  if (!l) {
    l = { ...p, qty: 0, learned: false };
    craft(i).lots.push(l);
  }
  if (learn) l.learned = true;
  return l;
}
function potency(i, p, n) {
  if (!n) return 0;
  // An organisation cannot store the labour component of a service.
  return p.score[n] * (p.type === 2 ? 0.75 + 0.3 * at(i, 8) + 0.22 * at(i, 20) : 1);
}
function invent(i, initial = false) {
  const a = craft(i),
    g = states[i],
    pop = at(i, 0);
  const desired = a.focus || g.goal || 1 + Math.floor(roll(i, 530, turn) * 4);
  const serial = a.serial + 1,
    random = (z) => roll(i, 1000 + z + serial * 701, turn);
  const candidates = [];
  for (let z = 0; z < 12; z++) {
    // Try different available samples. Local resources and repeated practice bias the search.
    const rank = (h, d) =>
      Math.min(1, rawStock(i, h) / (0.02 * pop)) * 0.55 +
      inputs[h][desired] * 0.55 +
      random(z * 40 + d) * 0.9;
    const select = (xs, d) =>
      xs.map((h, j) => [h, rank(h, d + j)]).sort((a, b) => b[1] - a[1])[0]?.[0];
    const x = select(
      deposits.filter((h) => rawStock(i, h) > 0.0001),
      0,
    );
    const y = select(
      allFeed.filter((h) => h !== x && rawStock(i, h) > 0.0001),
      7,
    );
    if (x == null || y == null) continue;
    const h = [x, y],
      type = initial ? Math.floor(random(18 + 40 * z) * 2) : Math.floor(random(18 + 40 * z) * 3);
    const ancestors = a.lots.filter((p) => p.learned && p.h.some((k) => h.includes(k)));
    const parent = ancestors.sort((p, q) => q.score[desired] - p.score[desired])[0];
    const level = parent ? Math.min(4, parent.level + 1) : 1;
    if (
      a.lots.some((p) => p.type === type && p.h.includes(x) && p.h.includes(y) && p.level >= level)
    )
      continue;
    const ratio = 0.35 + 0.3 * random(21 + z * 40);
    const q = [ratio, 1 - ratio].map(
      (v, j) => Math.round(v * (type === 2 ? 0.46 : 1.35) * (h[j] === 19 ? 0.55 : 1) * 100) / 100,
    );
    const score = [0];
    for (let n = 1; n < 5; n++) {
      const trait = inputs[x][n] * ratio + inputs[y][n] * (1 - ratio);
      const synergy = Math.sqrt(inputs[x][n] * inputs[y][n]);
      const special = n === desired ? 0.15 : 0;
      const knowledge = 0.09 * level + 0.12 * unit(at(i, 6) / 2) + 0.15 * at(i, 8);
      const inherited = parent?.score[n] || 0;
      score.push(
        Math.min(
          2.65,
          (trait * 0.94 + synergy * 0.38 + special + knowledge) *
            (0.83 + 0.34 * random(z * 40 + 23 + n)) +
            0.12 * inherited,
        ),
      );
    }
    const peak = Math.max(...score);
    if (peak < 1.12) continue;
    candidates.push({
      id: i * 1000000 + serial,
      origin: i,
      serial,
      h,
      q,
      type,
      score,
      level,
      parent: parent?.id ?? 0,
      learned: true,
      qty: 0,
    });
  }
  const best = candidates.sort((p, q) => q.score[desired] - p.score[desired])[0];
  if (!best) return null;
  a.serial++;
  a.lots.push(best);
  if (!initial) {
    note(
      i,
      "Upptäckt · " +
        productName(best) +
        ". " +
        axes[bestUse(best)] +
        " " +
        num(100 * potency(i, best, bestUse(best))) +
        " i index.",
    );
    if (i === me) tracePolicy("Upptäckt · " + productName(best));
  }
  return best;
}
function advanceResearch() {
  const depositsByRealm = landSources();
  for (const i of ids.filter(alive)) {
    const a = craft(i),
      g = states[i],
      pop = at(i, 0),
      e = i * 96;
    const extraction = events[e + 46] * at(i, 22) * (1 - at(i, 41));
    deposits.forEach((h, j) => {
      const take = Math.min(
        Math.max(0, pop * 0.14 - a.raw[j]),
        depositsByRealm[i][j] * 0.55,
        extraction * 0.19,
      );
      increaseRaw(i, h, take, "Lokalt uttag");
    });
    const practice = a.last?.made || 0;
    a.practice = 0.85 * a.practice + 0.15 * unit(practice / (0.012 * pop));
    const science = at(i, 23) * at(i, 8) * at(i, 4);
    const sponsor = delegate(i, 2, 2);
    const progress =
      (0.018 +
        science * 4 +
        (events[e + 7] / pop) * 3 +
        0.07 * a.practice +
        0.04 * (g.programs[2] > turn) +
        (sponsor >= 0 ? 0.07 * quality(i, sponsor) : 0)) *
      (a.boost ? 1.8 : 1);
    a.rate = progress;
    a.study = Math.min(1.5, a.study + progress);
    if (a.boost) a.boost--;
    if (a.study >= 1) {
      if (invent(i)) a.study -= 1;
      else a.study = 0.88;
    }
    if (refinedBatches(i) > 0) {
      const j = plans[g.goal][2];
      g.strength[j] = unit(g.strength[j] + 0.008 * a.practice);
    }
  }
}
function refinedBatches(i) {
  return craft(i).last?.use || 0;
}
function availableInput(i, h, buffer) {
  const have = h >= 100 ? rawStock(i, h) : buffer[i * 96 + h];
  const foodFloor = h === 1 ? at(i, 0) * 0.42 : 0;
  const pledged = sum(
    accords.map((o) => (o.a === i && o.x === h ? o.qty : o.b === i && o.y === h ? o.back : 0)),
  );
  return Math.max(0, have - foodFloor - pledged);
}
// Both previews and actual production run the same allocation. Only actual production settles stocks.
function allocateCraft(i, buffer, settle = false) {
  const a = craft(i),
    k = i * 96,
    n = buffer[k + 12],
    pop = buffer[k],
    scale = pop * 0.014;
  const empty = { id: 0, made: 0, use: 0, eff: 0, labour: 0, n };
  let result = empty,
    weight = 0;
  if (a.selection !== -1)
    for (const p of a.lots) {
      if (a.selection && p.id !== a.selection) continue;
      if (!n && ((!a.selection && isHuman(i)) || p.type === 2)) continue;
      const efficiency = potency(i, p, n);
      if (n && efficiency < 1 && !a.selection) continue;
      const labourRate = [0.028, 0.04, 0.078][p.type];
      const bufferRate = !isHuman(i) && p.type !== 2 && states[i].contacts.length ? 1.35 : 1;
      const room = n ? Math.max(0, scale * bufferRate - p.qty) : Math.max(0, scale * 4 - p.qty);
      const made = p.learned
        ? Math.min(
            room,
            scale * bufferRate,
            ...p.h.map((h, z) => availableInput(i, h, buffer) / p.q[z]),
          )
        : 0;
      const use = n ? Math.min(scale, made + p.qty) : 0;
      const merit = n
        ? (efficiency - 0.92) * use + 0.18 * Math.min(p.qty, use) - made * labourRate
        : made;
      if ((made || use) && (a.selection || merit > weight)) {
        weight = merit;
        result = {
          id: p.id,
          made,
          use,
          eff: use * efficiency,
          labour: (made / scale) * labourRate,
          n,
        };
      }
    }
  if (settle) {
    a.last = result;
    if (a.selection > 0) {
      const selected = getLot(i, a.selection);
      if (!selected || (!selected.learned && selected.qty <= result.use + 0.00001)) a.selection = 0;
    }
  }
  if (!result.id) return result;
  const p = getLot(i, result.id);
  for (const [z, h] of p.h.entries()) {
    const qty = result.made * p.q[z];
    if (h < 100) {
      if (settle) add(i, h, -qty, productName(p));
      else buffer[k + h] -= qty;
    } else if (settle) increaseRaw(i, h, -qty, productName(p));
  }
  if (settle && p.type !== 2) {
    moveLot(i, p, result.made, "Tillverkat");
    moveLot(i, p, -result.use, "Använt");
  }
  buffer[k + 43] = -1 - result.use;
  buffer[k + 44] = result.eff;
  buffer[k + 45] = result.labour;
  return result;
}
function processCraft() {
  for (const i of ids.filter(alive)) allocateCraft(i, c, true);
}
function shareCraft(i, j, share) {
  const a = craft(i);
  if (j != null && !craft(j))
    states[j].craft = {
      ...a,
      raw: deposits.map(() => 0),
      lots: [],
      serial: 0,
      last: null,
      selection: 0,
    };
  deposits.forEach((h) => {
    const qty = rawStock(i, h) * share;
    increaseRaw(i, h, -qty, "Provinsdelning");
    if (j != null) increaseRaw(j, h, qty, "Provinsdelning");
  });
  for (const p of a.lots) {
    const qty = p.qty * share;
    moveLot(i, p, -qty, "Provinsdelning");
    if (j != null) moveLot(j, adopt(j, p, p.learned), qty, "Provinsdelning");
  }
}

// Exporters quote an executable price. Foreign production and total stocks remain private.
function deals(buyer, seller) {
  if (buyer === seller || !alive(seller) || !alive(buyer) || rel(buyer, seller) < -0.24) return [];
  const offers = [],
    goal = states[buyer].goal;
  const tariff = (1 - 0.24 * rel(buyer, seller)) / Math.max(0.35, at(buyer, 33));
  function offer(type, id, qty, value, p) {
    const price = Math.ceil(value * tariff * 10) / 10;
    if (qty >= 0.1) offers.push({ buyer, seller, type, id, qty, value, price, p });
  }
  for (const p of craft(seller).lots) {
    const usefulness = goal ? potency(buyer, p, goal) : Math.max(...p.score);
    const price = (2.6 + Math.max(...p.score) * 1.8 + p.level * 0.55) * (1 + 0.12 * usefulness);
    const batch = Math.floor(Math.min(p.qty * 0.55, at(buyer, 0) * 0.014) * 10) / 10;
    if (batch > 0) offer(1, p.id, batch, batch * price, p);
    if (p.learned && !getLot(buyer, p.id)?.learned && rel(buyer, seller) >= -0.04)
      offer(2, p.id, 1, price * (1.55 + p.level * 0.42), p);
  }
  for (const h of deposits) {
    const qty = Math.floor(Math.min(rawStock(seller, h) * 0.28, at(buyer, 0) * 0.016) * 10) / 10;
    offer(0, h, qty, qty * (1.25 + 0.9 * unit(1 - rawStock(seller, h) / (0.08 * at(seller, 0)))));
  }
  return offers;
}
function dealTitle(o) {
  return o.type === 2
    ? "Metod · " + productName(o.p)
    : num(o.qty, 1) + " " + (o.p ? productName(o.p) : inputs[o.id][0].toLowerCase());
}
function purchase(o) {
  const { buyer: b, seller: s, price, qty, p, type, id } = o;
  if (price > at(b, 14) || price > at(b, 48 + b)) return false;
  if (type === 2) {
    if (!p.learned || getLot(b, id)?.learned) return false;
    adopt(b, p, true);
  } else if (type === 1) {
    if (p.qty < qty) return false;
    moveLot(b, adopt(b, p, false), qty, "Import");
    moveLot(s, p, -qty, "Export");
  } else {
    if (rawStock(s, id) < qty) return false;
    increaseRaw(s, id, -qty, "Export");
    increaseRaw(b, id, qty, "Import");
  }
  add(b, 14, -price, "Specialhandel · " + names[s]);
  add(b, 48 + b, -price, "Inköp");
  add(s, 48 + b, price, "Försäljning");
  add(s, 35, o.value);
  add(s, 47, o.value * 0.17);
  for (const i of [b, s]) states[i].trade = unit(states[i].trade + 0.11);
  bond(b, s, 0.042);
  if (b === me || s === me) {
    const label = dealTitle(o);
    post("craftTrade", me === s ? o.value : -o.value, label);
    const partner = me === b ? s : b;
    note(
      me,
      (me === b ? "Köp från " : "Försäljning till ") +
        names[partner] +
        " · " +
        label +
        " · " +
        num(price, 1) +
        " " +
        coins[b] +
        ".",
    );
    signal("trade", names[partner] + " · " + label, capital(me), capital(partner), 4);
  }
  return true;
}
function foreignCraft() {
  for (const i of ids.filter(alive)) {
    const g = states[i];
    if (isHuman(i) || turn % 8 !== i % 8 || at(i, 14) < 20 || !g.goal) continue;
    const local = Math.max(
      1,
      ...craft(i)
        .lots.filter((p) => p.learned)
        .map((p) => potency(i, p, g.goal)),
    );
    const offers = g.contacts
      .filter((j) => !isHuman(j))
      .flatMap((j) => deals(i, j))
      .filter((o) => o.p && o.price < at(i, 14) * 0.23 && potency(i, o.p, g.goal) > local + 0.12);
    const best = offers.sort((x, y) => potency(i, y.p, g.goal) - potency(i, x.p, g.goal))[0];
    if (best) purchase(best);
  }
}
function captureCraft(winner, loser) {
  const g = states[winner];
  const sortScore = (p) => p.score[g.goal] || Math.max(...p.score);
  const prizes = craft(loser)
    .lots.filter((p) => p.qty > 0.01 || (p.learned && !getLot(winner, p.id)?.learned))
    .sort((a, b) => sortScore(b) - sortScore(a));
  const p = prizes[0];
  if (!p) return;
  const learn =
    p.learned &&
    !getLot(winner, p.id)?.learned &&
    roll(winner, 730 + loser) < 0.29 + 0.48 * at(winner, 8);
  const qty = p.qty * 0.27;
  if (!learn && qty < 0.01) return;
  const incoming = adopt(winner, p, learn);
  moveLot(loser, p, -qty, "Plundring");
  moveLot(winner, incoming, qty, "Krigsbyte");
  note(
    winner,
    "Erövrat från " +
      names[loser] +
      " · " +
      productName(p) +
      (learn ? " · metoden övertagen" : "") +
      (qty > 0 ? " · " + num(qty, 2) + " enheter" : "") +
      ".",
  );
  if (qty > 0)
    note(loser, names[winner] + " tog " + num(qty, 2) + " enheter av " + productName(p) + ".");
}
