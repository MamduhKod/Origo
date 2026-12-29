// View changes never advance the world, reset the camera or change a pending order.
const layouts = ["map", "both", "politics", "data"];
const expandIcon =
  '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8V3h5m4 0h5v5M3 12v5h5m4 0h5v-5"/></svg>';
const collapseIcon =
  '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 3v5H3m14 0h-5V3M3 12h5v5m4 0v-5h5"/></svg>';
function foldLabel(side) {
  const open = document.body.dataset.view === side;
  return open
    ? "Återgå till översikten"
    : side === "map"
      ? "Visa bara kartan"
      : "Visa bara politik";
}
function foldButton(side) {
  const label = foldLabel(side);
  return (
    '<button class="fold" data-a="fold:' +
    side +
    '" title="' +
    label +
    '" aria-label="' +
    label +
    '">' +
    (document.body.dataset.view === side ? collapseIcon : expandIcon) +
    "</button>"
  );
}
function setView(view) {
  if (!layouts.includes(view)) return;
  document.body.dataset.view = view;
  try {
    sessionStorage.setItem("origo-view", view);
  } catch {}
  for (const b of document.querySelectorAll(".views button"))
    b.setAttribute("aria-pressed", String(b.dataset.a === "view:" + view));
  const m = $("mapFold");
  m.title = foldLabel("map");
  m.setAttribute("aria-label", m.title);
  m.innerHTML = view === "map" ? collapseIcon : expandIcon;
  $("tip").hidden = true;
  drag = null;
  window.scrollTo(0, 0);
  if (terrain) render();
}
function viewNotice() {
  let alert = $("mapNotice");
  alert.innerHTML = "";
  if (document.body.dataset.view !== "map") return;
  let problem =
    !alive(me) || (current().ousted && !watch) ? "Styret har fallit" : summary?.stop || warning();
  if (problem) alert.innerHTML = btn("view:politics", esc(problem) + " ›", "alarm");
  else if (order > 0 && order < 5) alert.innerHTML = btn("peace", esc(decisionName()) + " · Ångra");
}
function organList() {
  let g = current();
  return (
    '<section class="organs"><div class="row"><div class="eyebrow m0">Maktkarta</div>' +
    btn("laws", "Grundlagar", "compact") +
    "</div>" +
    powerMap() +
    politicalRows()
      .map((j) => {
        let b = g.bodies[j],
          text = b
            ? rights.filter((v, k) => did(b, k)).join(" · ")
            : league(me, j)?.why
              ? esc(league(me, j).why)
              : "Direktstyre";
        return (
          '<button class="officeRow" data-a="office:' +
          j +
          '"><span><b>' +
          (b ? orgName(me, j) : league(me, j) ? factionName(me, j) : domains[j]) +
          "</b><small>" +
          (b ? casesText(officeWork(me, j, b).capacity) + " ärenden · " : "") +
          "Insyn " +
          severity(insight(me, j)) +
          " · " +
          text +
          '</small></span><span class="' +
          (b ? "accent" : "") +
          '">' +
          (b ? shareText(g.power.shares[j]) + " makt" : "Inrätta +") +
          "</span></button>"
        );
      })
      .join("") +
    "</section>"
  );
}
new ResizeObserver(() => {
  if (terrain) draw();
}).observe(map);
let savedView;
try {
  savedView = sessionStorage.getItem("origo-view");
} catch {}
setView(layouts.includes(savedView) ? savedView : "both");
