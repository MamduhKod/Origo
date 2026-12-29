let phase = 0,
  production = null,
  fraction = 0,
  clockStart = 0,
  tickLength = 10000;
function monthName() {
  return (
    [
      "Mars",
      "April",
      "Maj",
      "Juni",
      "Juli",
      "Augusti",
      "September",
      "Oktober",
      "November",
      "December",
      "Januari",
      "Februari",
    ][(turn * 3 + phase) % 12] +
    " år " +
    (1 + Math.floor(turn / 4))
  );
}
function timeProgress() {
  return running ? Math.min(1, fraction + (performance.now() - clockStart) / tickLength) : fraction;
}
function refreshClock() {
  const amount = timeProgress();
  if ($("timeMirror")) $("timeMirror").textContent = (running ? "Ⅱ " : "▶ ") + monthName();
  $("clockBar").style.width = amount * 100 + "%";
  $("countdown").textContent = running
    ? Math.ceil(((1 - amount) * tickLength) / 1000) + " s"
    : ["Förvaltning", "Produktion", "Omvärld"][phase];
}
function armClock() {
  if (running) fraction = timeProgress();
  clearInterval(running);
  clockStart = performance.now();
  tickLength = Number($("speed").value);
  running = setInterval(() => {
    if (timeProgress() >= 1) {
      fraction = 0;
      clockStart = performance.now();
      simulate();
    }
    refreshClock();
  }, 100);
  refreshClock();
}
function pause() {
  if (running) fraction = timeProgress();
  clearInterval(running);
  running = false;
}
function spendDecision(required = true) {
  if (!required) return true;
  const g = current();
  if (g.attention < 1) {
    modal(
      "Besluten är slut",
      `<p>Ny ram om ${3 - phase} mån. ${g.limit} beslut enligt dagens beredning.</p>` +
        btn("attention", "Visa beredning", "wide"),
    );
    return false;
  }
  g.attention--;
  return true;
}
function productionStep(changed) {
  for (const g of states) g.productionGoal = g.goal;
  const unrefined = c.slice();
  processCraft();
  const before = [t.slice(), c.slice(), r.slice()];
  act(world, planet ? 9 : 0, M, policy, turn + 1, planet ? climateAt(turn + 1) : 1, watch, -1);
  sync();
  const ev = events.slice(me * 96, me * 96 + 96);
  let differences = [0, 0, 0, 0, 0];
  if (!watch) {
    const batch = craft(me).last;
    if (batch?.use) {
      const [reference] = counter([before[0], unrefined, before[2]], 9, policy, turn + 1, ev[12]);
      const h = [19, 1, 0, 6, 7][batch.n];
      batch.net = mine(h) - reference[h];
    }
    let [, altE] = counter(
      before,
      9,
      changed ? previous : { ...policy, focus: 5 },
      turn + 1,
      ev[12],
    );
    differences = [
      ev[3] - altE[3],
      ev[10] - altE[10],
      ev[15] - altE[15],
      (ev[19] - altE[19]) * 100,
      ev[14] - altE[14],
    ];
  }
  production = {
    goal: current().goal,
    before: Array.from(before[1]),
    differences,
    policy: { ...policy },
    realm: me,
  };
  advanceResearch();
  domesticAccounts(ev);
  phase = 2;
}
function monthReport(text) {
  if (watch) survey();
  flash = text;
  summary = null;
  if (alertText) {
    flash = alertText;
  }
  render();
}
