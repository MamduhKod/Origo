const biomes = ["Hav", "Slätt", "Skog", "Berg", "Öken"];
const map = $("map"),
  ctx = map.getContext("2d");
const xy = (p) => [(p % W) + 0.5, Math.floor(p / W) + 0.5];
function home() {
  [cx, cy] = xy(capital(me));
  zoom = planet ? (community(me).tier === 0 ? 43 : 32) : 1600 / 47;
  terrain = paint();
  draw();
}
function paint() {
  const page = document.createElement("canvas"),
    s = 24;
  page.width = W * s;
  page.height = H * s;
  const g = page.getContext("2d");
  let n = seed;
  function rand() {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  }
  function poly(color, ...points) {
    g.fillStyle = color;
    g.beginPath();
    for (let j = 0; j < points.length; j += 2) g.lineTo(points[j], points[j + 1]);
    g.closePath();
    g.fill();
  }
  const grid = 8,
    small = document.createElement("canvas");
  small.width = W * grid;
  small.height = H * grid;
  const ink = small.getContext("2d"),
    image = ink.createImageData(small.width, small.height);
  function sample(x, y, j) {
    return t[(clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)) * 8 + j];
  }
  function mix(a, b, h) {
    return a.map((v, j) => v + (b[j] - v) * h);
  }
  for (let y = 0; y < small.height; y++)
    for (let x = 0; x < small.width; x++) {
      let xx = (x + 0.5) / grid - 0.5,
        yy = (y + 0.5) / grid - 0.5,
        i = Math.floor(xx),
        j = Math.floor(yy),
        u = xx - i,
        v = yy - j;
      function field(m) {
        return (
          (sample(i, j, m) * (1 - u) + sample(i + 1, j, m) * u) * (1 - v) +
          (sample(i, j + 1, m) * (1 - u) + sample(i + 1, j + 1, m) * u) * v
        );
      }
      let h = field(6) + (rand() - 0.5) * 0.021,
        w = field(7),
        col;
      if (h < 0.29) col = mix([39, 86, 103], [111, 167, 168], clamp((h - 0.12) / 0.17, 0, 1));
      else if (h < 0.31) col = [224, 208, 156];
      else {
        col = mix([210, 180, 118], [164, 179, 114], clamp((w - 0.23) * 5, 0, 1));
        col = mix(col, [64, 113, 88], clamp((w - 0.42) * 3.1, 0, 1));
        col = mix(col, [148, 139, 112], clamp((h - 0.56) * 6, 0, 1));
      }
      const shade = (rand() - 0.5) * 14 + (sample(i, j, 6) - sample(i + 1, j + 1, 6)) * 56;
      let k = (y * small.width + x) * 4;
      for (let z = 0; z < 3; z++) image.data[k + z] = col[z] + shade;
      image.data[k + 3] = 255;
    }
  ink.putImageData(image, 0, 0);
  g.drawImage(small, 0, 0, page.width, page.height);
  for (let p = 0; p < N; p++) {
    let b = p * 8,
      x = (p % W) * s,
      y = Math.floor(p / W) * s,
      type = t[b];
    if (type === 0 && rand() < 0.4) {
      g.strokeStyle = "#d5f1df55";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x + 2, y + 9);
      g.quadraticCurveTo(x + 6, y + 12, x + 11, y + 9);
      g.quadraticCurveTo(x + 15, y + 12, x + 20, y + 9);
      g.stroke();
    } else if (type === 3 && rand() < 0.64) {
      let a = x + 5 + rand() * 15,
        l = y + 12 + rand() * 12,
        h = 10 + rand() * 19;
      poly("#4b564655", a - 14, l, a, l - h, a + 20, l + 2);
      poly("#bfb798", a - 14, l, a, l - h, a + 12, l);
      poly("#6a7062", a, l - h, a - 3, l - 6, a + 2, l - 1, a + 12, l);
      if (h > 15)
        poly(
          "#f1ebd2",
          a - 6,
          l - h * 0.59,
          a,
          l - h,
          a + 6,
          l - h * 0.5,
          a,
          l - h * 0.72,
          a - 2,
          l - h * 0.61,
          a - 3,
          l - h * 0.68,
        );
    } else if (type === 2 || (type === 1 && rand() < 0.12)) {
      for (let j = 0; j < (type === 1 ? 1 : 4); j++) {
        let a = x + rand() * 23,
          l = y + 5 + j * 5,
          h = 6 + rand() * 9;
        poly("#243e3877", a - 4, l, a, l - h, a + 7, l + 1);
        poly("#285743", a - 4, l, a, l - h, a + 4, l);
        poly("#74935c", a - 4, l, a, l - h, a, l - 2);
      }
    } else if (type === 4 && rand() < 0.65) {
      poly("#a6804244", x + 2, y + 15, x + 13, y + 10, x + 23, y + 15, x + 12, y + 13);
    }
  }
  return page;
}
// Clamp the displayed centre without losing the target across layout changes.
let visibleX, visibleY;
function draw() {
  if (!terrain || !map.clientWidth || !map.clientHeight) return;
  // Keep the projection isotropic, even when the map fills a portrait window.
  const scale = Math.min(1600 / map.clientWidth, 960 / map.clientHeight);
  const width = Math.round(map.clientWidth * scale),
    height = Math.round(map.clientHeight * scale);
  if (map.width !== width) map.width = width;
  if (map.height !== height) map.height = height;
  const vw = width / zoom,
    vh = height / zoom;
  visibleX = clamp(cx, vw / 2, W - vw / 2);
  visibleY = clamp(cy, vh / 2, H - vh / 2);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#15343a";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(
    terrain,
    0,
    0,
    terrain.width,
    terrain.height,
    width / 2 - visibleX * zoom,
    height / 2 - visibleY * zoom,
    W * zoom,
    H * zoom,
  );
  function pos(p) {
    let [x, y] = xy(p);
    return [width / 2 + (x - visibleX) * zoom, height / 2 + (y - visibleY) * zoom];
  }
  let q = zoom / 2;
  function mark(p, color, symbol) {
    let [x, y] = pos(p);
    ctx.fillStyle = color;
    ctx.fillRect(x - q, y - q, zoom, zoom);
    ctx.textAlign = "center";
    ctx.fillStyle = "#152a27";
    ctx.font = "bold " + Math.min(28, zoom * 0.8) + "px sans-serif";
    ctx.fillText(symbol, x, y + zoom * 0.24);
  }
  for (let p = 0; p < N; p++) {
    let [x, y] = pos(p);
    if (x < -q || y < -q || x > width + q || y > height + q) continue;
    let i = owner(p),
      vis = sight[p];
    if (!vis) {
      ctx.fillStyle = "#172f39a1";
      ctx.fillRect(Math.floor(x - q), Math.floor(y - q), Math.ceil(zoom), Math.ceil(zoom));
    }
    if (layer && vis === 2 && t[p * 8]) {
      let value =
        layer >= 6 ? localDeposit(p)[layer - 6] : layer === 5 ? rockAt(p) : t[p * 8 + layer];
      ctx.fillStyle =
        "rgba(" + Math.floor(70 + 175 * value) + "," + Math.floor(78 + 141 * value) + ",95,.88)";
      ctx.fillRect(x - q, y - q, zoom + 0.4, zoom + 0.4);
    }
    if (i >= 0 && vis) {
      ctx.fillStyle = colors[i] + (i === me ? "87" : "65");
      ctx.fillRect(x - q, y - q, zoom + 0.4, zoom + 0.4);
      for (const [a, b, d, f, k, edge] of [
        [-1, -1, 1, -1, -W, false],
        [1, -1, 1, 1, 1, p % W === W - 1],
        [1, 1, -1, 1, W, false],
        [-1, 1, -1, -1, -1, p % W === 0],
      ]) {
        if (!edge && owner(p + k) === i && sight[p + k]) continue;
        ctx.beginPath();
        ctx.moveTo(x + a * q, y + b * q);
        ctx.lineTo(x + d * q, y + f * q);
        ctx.strokeStyle = "#223429c7";
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = colors[i];
        ctx.stroke();
      }
    }
  }
  let routes = 0;
  function route(i, j, tribute) {
    if (layer || !alive(i) || !alive(j) || (!watch && i !== me && j !== me)) return;
    routes++;
    const [x, y] = pos(capital(i)),
      [a, b] = pos(capital(j));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo((x + a) / 2, (y + b) / 2 - Math.min(60, Math.abs(a - x) * 0.2), a, b);
    ctx.strokeStyle = "#15252699";
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.setLineDash(tribute ? [14, 6] : [5, 9]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = tribute ? "#ffab82" : "#9dffe5";
    ctx.stroke();
    ctx.restore();
  }
  for (const o of accords) route(o.a, o.b, false);
  for (const i of ids) if (states[i].patron >= 0) route(i, states[i].patron, true);
  if (current().fracture > 0 && !layer && !watch)
    for (let p of province(me)) mark(p, "#e99774c0", "!");
  for (const change of changes)
    mark(change.p, change.gain ? "#adf0bc" : "#ff9880", change.gain ? "+" : "−");
  if (order === 4 && aim < N) mark(aim, "#fff0b2", "◎");
  if (picked != null) {
    let [a, b] = pos(picked);
    ctx.strokeStyle = "#fff9cb";
    ctx.lineWidth = 3;
    ctx.strokeRect(a - q, b - q, zoom, zoom);
  }
  for (let i of [...known.filter((j) => j !== me), me]) {
    if (!alive(i)) continue;
    const p = capital(i);
    let [x, y] = pos(p);
    if (x < 0 || x > width || y < 0 || y > height) continue;
    const size = i === me ? 24 : 17;
    ctx.fillStyle = "#142629";
    ctx.strokeStyle = colors[i];
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors[i];
    ctx.textAlign = "center";
    ctx.font = i === me ? "30px Georgia" : "20px Georgia";
    if (planet && !community(i).tier) {
      ctx.beginPath();
      ctx.moveTo(x - size * 0.65, y + 1);
      ctx.lineTo(x, y - size * 0.56);
      ctx.lineTo(x + size * 0.65, y + 1);
      ctx.lineTo(x + size * 0.42, y + 1);
      ctx.lineTo(x + size * 0.42, y + size * 0.43);
      ctx.lineTo(x - size * 0.42, y + size * 0.43);
      ctx.lineTo(x - size * 0.42, y + 1);
      ctx.fill();
      ctx.fillStyle = "#142629";
      ctx.fillRect(x - 2, y + 2, 4, size * 0.4);
    } else
      ctx.fillText(i === me || community(i).tier === 3 ? "♛" : "◆", x, y + (i === me ? 10 : 7));
    ctx.font = (i === me ? "bold 36" : "bold 28") + "px Georgia";
    let ly = y < 80 ? y + size + 32 : y - size - 16,
      lx = clamp(x, 74, width - 74);
    ctx.strokeStyle = "#172626";
    ctx.lineWidth = 8;
    ctx.lineJoin = "round";
    ctx.strokeText(names[i], lx, ly);
    ctx.fillStyle = i === me ? "#ffe5a0" : "#fff4d8";
    ctx.fillText(names[i], lx, ly);
  }
  drawSignals(pos, width, height);
  $("legend").textContent = layer
    ? "Ljust = rik tillgång · skuggat = okänt"
    : current().fracture > 0 && !watch
      ? "! Risk för utbrytning"
      : routes
        ? "Grön linje · handel   /   Korall · tribut"
        : changes.length
          ? "＋ vunnen mark   − förlorad mark"
          : "♛ Ditt rike · okänd mark i skugga";
}
function zoomMap(mult) {
  zoom = clamp(zoom * mult, 1600 / W, 90);
  draw();
}
function locate(x) {
  let z = map.getBoundingClientRect();
  return (
    clamp(
      Math.floor(visibleX + (((x.clientX - z.left) / z.width - 0.5) * map.width) / zoom),
      0,
      W - 1,
    ) +
    W *
      clamp(
        Math.floor(visibleY + (((x.clientY - z.top) / z.height - 0.5) * map.height) / zoom),
        0,
        H - 1,
      )
  );
}
function seen(p) {
  let i = owner(p);
  return i >= 0 && (sight[p] || (known.includes(i) && capital(i) === p)) ? i : -1;
}
let drag = null;
map.onpointerdown = (x) => {
  if (!t || !Number.isFinite(visibleX) || !map.clientWidth || !map.clientHeight) return;
  drag = { x: x.clientX, y: x.clientY, cx: visibleX, cy: visibleY, move: false };
  map.setPointerCapture(x.pointerId);
  $("tip").hidden = true;
};
map.onpointermove = (x) => {
  if (!t || !Number.isFinite(visibleX) || !map.clientWidth || !map.clientHeight) return;
  let rect = map.getBoundingClientRect(),
    p = locate(x);
  if (drag) {
    let dx = x.clientX - drag.x,
      dy = x.clientY - drag.y;
    drag.move = drag.move || Math.hypot(dx, dy) > 4;
    if (drag.move) {
      cx = drag.cx - (dx * map.width) / rect.width / zoom;
      cy = drag.cy - (dy * map.height) / rect.height / zoom;
      draw();
      cx = visibleX;
      cy = visibleY;
    }
    return;
  }
  if (x.pointerType !== "mouse") return;
  let tip = $("tip");
  tip.hidden = false;
  tip.style.left = clamp(x.clientX - rect.left + 10, 5, rect.width - 220) + "px";
  tip.style.top = clamp(x.clientY - rect.top + 16, 3, rect.height - 60) + "px";
  tip.textContent =
    (seen(p) >= 0 ? names[seen(p)] + " · " : "") +
    (sight[p] ? biomes[t[p * 8]] : "Okänd mark") +
    (sight[p] === 2 && owner(p) < 0 && t[p * 8] && adjacent(p) ? " · Bosätt här" : "");
};
map.onpointerup = (x) => {
  if (!map.clientWidth || !map.clientHeight) {
    drag = null;
    return;
  }
  if (!drag) return;
  let move = drag.move;
  drag = null;
  if (move) return;
  let p = locate(x),
    i = seen(p);
  picked = p;
  draw();
  if (atlas && i === me && p === capital(me)) navigateAtlas("home");
  else if (i >= 0 && i !== me) {
    if (atlas && !watch) navigateAtlas("chat", i);
    else nation(i);
  } else inspect(p);
};
map.onpointercancel = () => (drag = null);
map.onpointerleave = () => ($("tip").hidden = true);
map.onwheel = (x) => {
  if (!t || !Number.isFinite(visibleX)) return;
  if (atlas || x.ctrlKey || x.metaKey) {
    x.preventDefault();
    zoomMap(Math.exp(-x.deltaY * 0.01));
  }
};
$("layer").onchange = (x) => {
  layer = x.target.selectedIndex;
  draw();
};
