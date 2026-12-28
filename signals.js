let signals = [],
  signalIndex = 0;
const eventColors = {
  trade: "#8cffe1",
  war: "#ff9475",
  land: "#ffe191",
  envoy: "#9fcaff",
  crisis: "#ffbb83",
};
function signal(kind, title, at, from = null, priority = 1) {
  const message = { kind, title, at, from, priority, season: turn };
  signals.unshift(message);
  signals.sort((a, b) => b.priority - a.priority || b.season - a.season);
  signals.length = Math.min(14, signals.length);
  signalIndex = 0;
}
function deliverySignal(i, h, cost, x, got) {
  signal(
    "trade",
    names[i] + " · +" + num(got, 1) + " " + goods[x] + " / −" + num(cost, 1) + " " + goods[h],
    capital(me),
    capital(i),
    3,
  );
}
function recordSignals(land, prior, ev) {
  for (const i of ids) {
    const b = i * 96,
      id = events[b],
      other = events[b + 1],
      home = prior[me * 96 + 10],
      target = events[b + 17];
    const party = i === me || other === me;
    if ([3, 7].includes(id)) {
      if (!party && !watch && (!known.includes(i) || !known.includes(other) || sight[target] !== 2))
        continue;
      signal(
        "war",
        names[i] + (id === 3 ? " tog mark från " : " slogs tillbaka av ") + names[other],
        target,
        prior[b + 10],
        party ? 6 : 1,
      );
    }
    if (id === 1 && (i === me || watch || (known.includes(i) && sight[events[b + 2]] === 2))) {
      signal(
        "land",
        names[i] + " grundade en bosättning",
        events[b + 2],
        prior[b + 10],
        i === me ? 4 : 1,
      );
    }
    if (!party) continue;
    const partner = i === me ? other : i;
    if (id === 2) {
      const n = events[b + 22] * (i === me ? 1 : -1),
        otherTile = prior[partner * 96 + 10];
      signal(
        "trade",
        names[partner] +
          " · " +
          sign(n, 2) +
          " " +
          goods[events[b + 21]] +
          " · " +
          (i === me ? "eget initiativ" : "deras initiativ"),
        n > 0 ? home : otherTile,
        n > 0 ? otherTile : home,
        4,
      );
    }
    if (id === 8)
      signal("envoy", "Sändebud · " + names[partner], prior[other * 96 + 10], prior[b + 10], 2);
    if (id === 6) signal("envoy", "Avbruten handel · " + names[partner], home, null, 2);
  }
  let lost = 0,
    place;
  for (let p = 0; p < N; p++)
    if (land[p * 8 + 5] === me + 1 && owner(p) !== me) {
      lost++;
      place = p;
    }
  if (lost) signal("war", "Förlorad mark · " + lost + " områden", place, null, 5);
  if (ev[8] > 0.001) signal("crisis", "Matbrist · " + names[me], prior[me * 96 + 10], null, 5);
  if (current().fracture > 0 && province(me).length)
    signal("crisis", "Risk för utbrytning", province(me)[0], null, 4);
}
function focusSignal(offset) {
  if (!signals.length) return;
  signalIndex = (signalIndex + offset + signals.length) % signals.length;
  const s = signals[signalIndex],
    [x, y] = xy(s.at),
    [a, b] = xy(s.from ?? s.at);
  cx = (x + a) / 2;
  cy = (y + b) / 2;
  zoom = clamp(
    Math.min(zoom, map.width / (Math.abs(x - a) + 7), map.height / (Math.abs(y - b) + 9)),
    1600 / W,
    90,
  );
  layer = 0;
  $("layer").selectedIndex = 0;
  draw();
}
function drawSignals(pos, width, height) {
  const area = $("signals"),
    svg = $("eventMap");
  if (!signals.length || layer) {
    area.replaceChildren();
    svg.replaceChildren();
    svg.dataset.id = "";
    return;
  }
  if (signalIndex >= signals.length) signalIndex = 0;
  const s = signals[signalIndex],
    color = eventColors[s.kind];
  const description = btn(
    "signal:0",
    `<span>${date(Math.max(0, s.season - 1))} · ${signalIndex + 1}/${signals.length}</span>${esc(s.title)}`,
    "eventFocus",
  );
  const html =
    signals.length > 1
      ? btn("signal:-1", "‹", "changeEvent") + description + btn("signal:1", "›", "changeEvent")
      : description;
  if (area.innerHTML !== html) area.innerHTML = html;
  area.style.setProperty("--signal", color);
  const id = JSON.stringify([s, visibleX, visibleY, zoom, width, height]);
  if (svg.dataset.id === id) return;
  svg.dataset.id = id;
  svg.setAttribute("viewBox", "0 0 " + width + " " + height);
  const [x, y] = pos(s.at),
    [a, b] = pos(s.from ?? s.at);
  const curve = `M${a} ${b} Q${(x + a) / 2} ${(y + b) / 2 - Math.min(100, Math.abs(x - a) * 0.22)} ${x} ${y}`;
  const moving = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const radius = clamp(zoom * 0.86, 27, 64);
  svg.innerHTML = `<g fill="none" stroke="${color}">
 ${
   s.from == null
     ? ""
     : `<path d="${curve}" stroke="#0d2125" stroke-width="8" opacity=".8"/><path d="${curve}" stroke-width="4" stroke-dasharray="14 8"/>
 ${moving ? [0, 1.3].map((delay) => `<circle r="8" fill="${color}" stroke="#11262d" stroke-width="3"><animateMotion dur="2.6s" begin="-${delay}s" repeatCount="indefinite" path="${curve}"/></circle>`).join("") : ""}`
 }
 <circle cx="${x}" cy="${y}" r="${radius}" stroke="#102124" stroke-width="8" opacity=".7"/>
 <circle cx="${x}" cy="${y}" r="${radius}" stroke-width="4"/>
 ${moving ? `<circle cx="${x}" cy="${y}" r="${radius}" stroke-width="4"><animate attributeName="r" from="${radius}" to="${radius + 28}" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" from="1" to="0" dur="1.8s" repeatCount="indefinite"/></circle>` : ""}
 </g>`;
}
