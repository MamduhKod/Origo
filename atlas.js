let atlas = true,
  drawer = "",
  conversation = -1,
  dialogSnapshot = null,
  modelChoices = [],
  chatDraft = "",
  chatNotice = "",
  viewEpoch = 0;
const icons = {
  home: '<path d="M3 21h18M5 18V9h14v9M2 8l10-6 10 6zM10 9v9m4-9v9"/>',
  foreign: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3q-8 9 0 18M12 3q8 9 0 18"/>',
  data: '<path d="M4 20h17M6 17v-6m6 6V4m6 13V8"/>',
  more: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  folk: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m1 2q4 1 4 7"/>',
  grain:
    '<path d="M5 21 18 5m-6 8Q3 13 5 6q6 0 7 7Zm-3 4q6-5 11 0-5 6-11 0ZM15 9q-1-7 6-7 0 7-6 7Z"/>',
  map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
};
const glyph = (k) =>
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  icons[k] +
  "</svg>";
function useAtlas(on) {
  atlas = on;
  document.body.classList.toggle("atlas", on);
  drawer = "";
  conversation = -1;
  $("modal").close();
  setView(on ? "map" : "both");
}
function navigateAtlas(next, id = -1) {
  if (drawer === "chat") inference = null;
  $("modal").close();
  picked = null;
  drawer = next;
  conversation = id;
  chatDraft = "";
  chatNotice = "";
  if (next === "chat") for (const x of thread(id)) x.unread = false;
  document.body.dataset.view = "map";
  $("casebook").scrollTop = 0;
  render();
}
function onAgenda(g, m) {
  return g.calls?.some((x) => g.motions.find((v) => league(me, x.j)?.members.includes(v.j)) === m);
}
function kingdomPanel() {
  const g = current(),
    dev = community(me);
  if (!alive(me) || g.ousted || watch) return $("panel").innerHTML;
  const meetings = (g.calls || []).filter((x) => league(me, x.j));
  const invitations = meetings
    .map((x) =>
      item(
        "talk:" + (M + x.j),
        meetingTypes[x.kind] + " · " + factionName(me, x.j),
        domains[x.k] + " · " + (x.end - turn) + " säs. kvar",
      ),
    )
    .join("");
  const motions = g.motions
    .map((m, i) =>
      onAgenda(g, m)
        ? ""
        : item(
            "motion:" + i,
            motionTitle(me, m),
            sourceName(me, m.j) + " · " + (m.end - turn) + " säs. kvar",
          ),
    )
    .join("");
  const contacts = g.leagues
    .filter((l) => !meetings.some((x) => x.j === l.members[0]))
    .map((l) => item("talk:" + (M + l.members[0]), factionName(me, l.members[0]), "Håll möte"))
    .join("");
  const budget = Math.floor(g.attention) + " av " + g.budget + " beslut kvar";
  return (
    '<div class="eyebrow">' +
    budget +
    "</div>" +
    (invitations ? section("Kallelser", invitations) : "") +
    (motions ? section("Beslutsbord", motions) : "") +
    item("policy", policies[policy.focus][0], "Byt inriktning · 1 beslut") +
    (dev.tier || g.leagues.length ? item("plans", plans[g.goal][0], progress(g)) : "") +
    (contacts ? section("Företrädare", contacts) : "") +
    (dev.tier || g.leagues.length
      ? item(
          "council",
          "Statsapparat",
          dev.bodies + " organ · din makt " + shareText(g.power.leader),
        )
      : "") +
    (dev.tier >= 2 || dev.bodies
      ? item("stability", "Rikets tillstånd", "Förtroende " + pct(g.confidence)) +
        item("financeView", "Ekonomisk politik", num(mine(14), 1) + " " + coins[me])
      : "") +
    (dev.tier >= 1 ? item("desk:atelier", "Förädling", "Metoder och forskning") : "") +
    item("history", "Beslut och följder", g.history[0] ? esc(g.history[0][1]) : "Inga beslut ännu")
  );
}
function foreignPanel() {
  const g = current(),
    dev = community(me);
  const contacts = known
    .filter((i) => i !== me)
    .sort(
      (a, b) =>
        Number(thread(b).some((x) => x.unread)) - Number(thread(a).some((x) => x.unread)) ||
        delay(me, a) - delay(me, b),
    );
  const list = contacts
    .map((i) => {
      const last = thread(i).at(-1),
        waiting = last?.when < 0;
      return item(
        "talk:" + i,
        tag(i) + (last?.unread ? " · Nytt svar" : ""),
        waiting
          ? "Bud på väg · " + (last.due - monthTick()) + " mån"
          : (linked(me, i) ? "Avtal · " : "") +
              delay(me, i) +
              " mån till svar" +
              (contactQuality(me, i) > 0.26 ? " · " + areaReport(me, i) : ""),
      );
    })
    .join("");
  return (
    (dev.tier || g.experience ? row("Diplomatisk förmåga", severity(diplomat(me))) : "") +
    g.offers
      .map((o, z) =>
        item(
          "offer:" + z,
          names[o.a] + (o.kind ? " kräver tribut" : " vill handla"),
          "Svar inom " + (o.end - turn) + " säsonger",
        ),
      )
      .join("") +
    item("desk:trade", "Handel", "Lager och avtal") +
    (contacts.length ? section("Kontakter", list) : "<p>Inga kända grannar.</p>") +
    (dev.tier || g.patron >= 0 ? btn("neighbors", "Order och förbindelser", "wide") : "") +
    btn("model", "Samtalsmotor · " + esc(localModel || "lokala regler"), "link")
  );
}
function chartPanel() {
  const g = current(),
    d = community(me);
  const series = [0, 1, 14, ...(d.tier ? [2, 3, 7, 4] : []), ...(d.tier >= 2 ? [6, 8, 20] : [])];
  const rows = series
    .map((k) => {
      const vals = [accounts.base, ...accounts.months.slice(-12).map((m) => m.v)]
        .map((x) => x[k])
        .filter(Number.isFinite);
      const currentValue = mine(k),
        label = {
          0: "Invånare",
          1: "Föda",
          14: "Kassa · " + coins[me],
          2: "Trä",
          3: "Malm",
          7: "Soldater",
          4: "Samhörighet",
          6: "Teknik",
          8: "Utbildning",
          20: "Förvaltning",
        }[k];
      return row(
        label + (vals.length >= 2 ? tinyTrend(vals.slice(-12)) : ""),
        [4, 8, 20].includes(k) ? pct(currentValue) : num(currentValue, 1),
      );
    })
    .join("");
  return (
    '<div class="eyebrow">' +
    monthName() +
    '</div><div class="quickData">' +
    rows +
    "</div>" +
    (book.length ? section("Senaste säsong", "<p>" + esc(book[0].text) + "</p>") : "") +
    (d.tier ? item("desk:people", "Samhälle", "Befolkning och arbete") : "") +
    (d.bodies ? item("desk:groups", "Grupper", "Kapacitet och utfall") : "") +
    (d.tier >= 2 || g.trade > 0.3
      ? item("desk:market", "Ekonomi", "Inkomster och utgifter") +
        item("desk:finance", "Finans", "Valutakurser")
      : "") +
    btn("desk:resources", "Öppna hela datarummet ›", "wide")
  );
}
function settingsPanel() {
  return (
    item("world", "Ny värld", "Storlek, väder och resurser") +
    item("files", "Spara eller läs in", monthName()) +
    item("model", "Lokal språkmodell", esc(localModel || "Anslut till Ollama")) +
    item("help", "Regelbok", "Sök bland reglerna") +
    item("journal", "Krönika", "Tidigare säsonger") +
    item("watch", watch ? "Återta styret" : "Observera världen", "Byt folk eller följ världen") +
    item("classic", "Klassisk vy", "Visa alla reglage och manuella tidssteg") +
    "<small>ORIGO 0.9.0 · Mamduh Halawa · Frö " +
    seed +
    "</small>"
  );
}
function chatPanel(id) {
  const local = id >= M,
    g = current(),
    history = thread(id),
    last = history.at(-1),
    wait = last?.when < 0;
  if (!availableRepresentative(id))
    return (
      "<p>Kontakten är inte längre tillgänglig.</p>" +
      btn("dock:" + (local ? "home" : "foreign"), "Tillbaka")
    );
  for (const x of history) x.unread = false;
  const offer = g.offers.findIndex((x) => x.a === id);
  const q = local ? 0 : contactQuality(me, id);
  const info = local
    ? localUpdate(id - M)
    : '<div class="brief">' +
      row("Svarstid", delay(me, id) + " mån") +
      (q >= 0.26 ? row("Lägesbild", areaReport(me, id)) : "<small>Ingen säker lägesbild</small>") +
      (community(me).tier || g.experience ? row("Insyn", severity(q)) : "") +
      "</div>";
  const log = history
    .slice(-6)
    .map(
      (x) =>
        '<div class="outbound"><small>Du · månad ' +
        (x.sent + 1) +
        "</small>" +
        esc(x.text) +
        "</div>" +
        (x.when < 0
          ? '<p class="inTransit">Bud på väg · ' + (x.due - monthTick()) + " mån kvar</p>"
          : '<div class="inbound"><small>' +
            speaker(id) +
            " · " +
            (x.model ? "Ollama" : "lokalt") +
            "</small>" +
            esc((x.line ? x.line + " " : "") + x.reply) +
            "</div>"),
    )
    .join("");
  const prompts = local
    ? [
        "Vad behöver ni?",
        "Föreslå en motion",
        lastVerdict(me, id - M) ? "Minns ni beslutet?" : "Hur är läget?",
      ]
    : ["Vill ni handla?", "Vad saknar ni?", "Vi söker fred"];
  return (
    btn(
      "dock:" + (local ? "home" : "foreign"),
      "‹ " + (local ? "Inrikespolitik" : "Utrikespolitik"),
      "link",
    ) +
    info +
    (offer >= 0 ? btn("offer:" + offer, "Granska deras förslag", "wide gold") : "") +
    '<div class="thread">' +
    log +
    "</div>" +
    (wait
      ? ""
      : '<div class="suggestions">' +
        prompts.map((v, k) => btn("sample:" + k, v, "compact")).join("") +
        "</div>" +
        '<textarea id="telegram" rows="2" maxlength="280" placeholder="Skriv ett meddelande…" aria-label="Meddelande">' +
        esc(chatDraft) +
        "</textarea>" +
        btn(
          "transmit",
          inference
            ? "Tolkar …"
            : (local ? "Ta upp frågan" : "Skicka bud") + " · 1 beslut + 1 " + coins[me],
          "wide gold",
          !!inference || g.attention < 1 || mine(14) < 1 || !isHuman(me),
        ) +
        (g.attention < 1 ? tiny("Ny beslutsram om " + (3 - phase) + " mån.") : "")) +
    (chatNotice ? tiny(esc(chatNotice)) : "") +
    (!local
      ? btn(
          "negotiate:" + id,
          "Föreslå varubyte",
          "wide",
          linked(me, id) || wait || g.attention < 1,
        ) +
        btn("nation:" + id, "Diplomati och order", "wide") +
        btn("center:" + id, "Visa på kartan", "link")
      : "") +
    btn("model", "Samtal · " + esc(localModel || "lokala regler"), "link")
  );
}
function updateAtlas() {
  if (!atlas) return;
  const g = current(),
    d = community(me),
    panel = $("casebook"),
    mapOnly = document.body.dataset.view === "map";
  const next = watch ? "Observerar" : !alive(me) ? "Upplöst" : g.ousted ? "Avsatt" : d.title;
  $("realm").innerHTML =
    '<span class="seal">☼</span><span><small>' +
    next +
    "</small><b>" +
    names[me] +
    "</b></span><i>" +
    glyph("folk") +
    num(mine(0)) +
    "</i><i>" +
    glyph("grain") +
    foodLabel(seasons(c.slice(me * 96, me * 96 + 96))) +
    "</i>";
  const alerts = {
    home: g.motions.filter((m) => !onAgenda(g, m)).length + (g.calls || []).length,
    foreign: g.offers.length + letters.filter((x) => x.home === me && x.unread).length,
  };
  for (const k of ["home", "foreign", "data", "more"]) {
    const button = $("nav" + k);
    button.classList.toggle(
      "chosen",
      drawer === k || (drawer === "chat" && (conversation >= M ? "home" : "foreign") === k),
    );
    button.querySelector("i").textContent = alerts[k] || "";
  }
  $("decisionCount").hidden = !d.tier || watch;
  panel.hidden = !drawer || !mapOnly;
  $("returnMap").hidden = mapOnly;
  const urgent =
    (!alive(me) || g.ousted) && !watch
      ? "Ditt styre är slut"
      : alertText || summary?.stop || warning();
  const invite = g.calls?.[0],
    reply = letters.find((x) => x.home === me && x.unread);
  const alert = invite
    ? meetingTypes[invite.kind] + " · " + factionName(me, invite.j)
    : reply
      ? "Svar från " + names[reply.id]
      : "";
  const txt = alert || urgent || (phase === 1 && g.drain * g.paid < 0.005 ? "" : flash);
  const action = invite
    ? "talk:" + (M + invite.j)
    : reply
      ? "talk:" + reply.id
      : urgent
        ? "dock:home"
        : "journal";
  $("mapNotice").innerHTML = mapOnly && !drawer && txt ? btn(action, esc(txt), "pulse") : "";
  if (panel.hidden) return;
  const focused = document.activeElement?.id === "telegram",
    pos = focused ? [$("telegram").selectionStart, $("telegram").selectionEnd] : null;
  const scroll = panel.scrollTop,
    previousThread = panel.querySelector(".thread");
  const scrollChat =
    previousThread &&
    previousThread.scrollHeight - previousThread.clientHeight - previousThread.scrollTop > 15
      ? previousThread.scrollTop
      : null;
  const heading =
    drawer === "chat"
      ? speaker(conversation)
      : { home: "Inrikespolitik", foreign: "Utrikespolitik", data: "Datarum", more: "Spelmeny" }[
          drawer
        ];
  const html =
    drawer === "chat"
      ? chatPanel(conversation)
      : { home: kingdomPanel, foreign: foreignPanel, data: chartPanel, more: settingsPanel }[
          drawer
        ]();
  panel.innerHTML =
    '<div class="row heading9"><h2>' +
    heading +
    "</h2>" +
    btn("dock:map", "✕", "compact") +
    "</div>" +
    html;
  const field = $("telegram");
  if (field) {
    field.oninput = () => {
      chatDraft = field.value;
    };
    field.onkeydown = (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        transmit();
      }
    };
    if (focused) {
      field.focus({ preventScroll: true });
      field.setSelectionRange(...pos);
    }
  }
  panel.scrollTop = scroll;
  const box = panel.querySelector(".thread");
  if (box) box.scrollTop = scrollChat ?? box.scrollHeight;
}
async function transmit() {
  const id = conversation,
    text = chatDraft.trim().replaceAll("<", "‹").replaceAll(">", "›").slice(0, 280);
  if (
    !text ||
    inference ||
    !availableRepresentative(id) ||
    current().attention < 1 ||
    mine(14) < 1 ||
    !isHuman(me)
  )
    return;
  const request = (inference = { id, home: me, group: id >= M ? league(me, id - M) : null });
  chatNotice = "";
  updateAtlas();
  const result = await routeMessage(id, text);
  if (inference !== request) return;
  inference = null;
  if (
    (id >= M && league(me, id - M) !== request.group) ||
    request.home !== me ||
    drawer !== "chat" ||
    conversation !== id ||
    !availableRepresentative(id)
  ) {
    updateAtlas();
    return;
  }
  if (result.failed) chatNotice = "Modellen svarade inte. Lokal tolkning användes.";
  if (result.tool === "hot" && classify(text) !== "hot") {
    result.tool = classify(text);
    result.line = "";
  }
  if (enqueue(id, text, result)) {
    if (chatDraft.trim().replaceAll("<", "‹").replaceAll(">", "›") === text) chatDraft = "";
  } else chatNotice = "Kunde inte skicka. Kontrollera kassa och beslut.";
  render();
}
function modelDialog() {
  modal(
    "Lokal språkmodell",
    "<p>Endast Ollama på den här datorn. Modellen får meddelandet, de fyra senaste samtalen med motparten och en kort lägesbild.</p>" +
      row("Aktiv motor", esc(localModel || "Lokala regler")) +
      '<div id="connectState">' +
      (agentStatus ? tiny(esc(agentStatus)) : "") +
      "</div>" +
      btn("scan", "Hitta lokala modeller", "wide") +
      '<div id="models"></div>' +
      btn("offline", "Använd lokala regler", "wide", !localModel) +
      "<details><summary>Kom igång med Ollama</summary><p>Starta Ollama och hämta en liten modell i Terminal.</p><code>ollama pull qwen3:0.6b</code><p>Välj sedan Hitta lokala modeller. Om filåtkomst blockeras, öppna spelet med den lokala startfilen i Mac-paketet.</p></details>",
  );
}
async function scanModels() {
  const output = $("models");
  output.textContent = "Söker på 127.0.0.1 …";
  try {
    const response = await ollama("/api/tags");
    modelChoices = response.models
      .filter(
        (m) =>
          !m.remote_host && !m.remote_model && typeof m.name === "string" && !/cloud/i.test(m.name),
      )
      .map((m) => m.name);
    output.innerHTML =
      modelChoices.map((name, i) => btn("enable:" + i, esc(name), "wide gold")).join("") ||
      "Inga lokala modeller installerade.";
  } catch {
    output.textContent =
      "Kan inte nå Ollama. Kontrollera att tjänsten körs och att den lokala sidan har åtkomst.";
  }
}
function builder() {
  const opt = planet || originOptions;
  const opts = populationChoices.map(
    (n, k) => ["By · 16", "By · 38", "Rike · 180", "Rike · 480", "Stormakt · 960"][k],
  );
  modal(
    "Ny värld",
    '<div class="builder">' +
      '<label>Världsfrö<input id="seed" type="number" step="1" min="0" max="4294967295" value="' +
      seed +
      '"></label>' +
      '<label>Antal samhällen<input id="count" type="number" min="2" max="16" value="' +
      opt.count +
      '"></label>' +
      choice("choose", "Ditt folk", names.slice(0, opt.count), Math.min(me, opt.count - 1)) +
      choice("people", "Invånare vid start", opts, populationChoices.indexOf(opt.pop)) +
      choice("spread", "Storleksskillnader", ["Små", "Måttliga", "Stora"], opt.spread) +
      choice(
        "weather",
        "Väder · skörd",
        ["Stabilt · ±8 %", "Växlande · ±21 %", "Kraftigt · ±27 %"],
        opt.weather,
      ) +
      choice(
        "rich",
        "Naturresurser",
        ["Knappa · 60 %", "Normala · 100 %", "Rika · 152 %"],
        opt.rich,
      ) +
      btn("shuffle", "Slumpa frö", "wide") +
      '</div><div id="sizePreview"></div>' +
      btn("begin", "Ersätt pågående värld och spela", "wide gold"),
  );
  $("body")
    .querySelectorAll("select,input")
    .forEach((k) => (k.oninput = sizePreview));
  sizePreview();
}
function configFields() {
  return {
    count: +$("count").value,
    pop: populationChoices[+$("people").value],
    weather: +$("weather").value,
    rich: +$("rich").value,
    spread: +$("spread").value,
  };
}
function sizePreview() {
  const opt = configFields(),
    ok = ["seed", "count"].every((k) => $(k).validity.valid && $(k).value !== "");
  $("body").querySelector('[data-a="begin"]').disabled = !ok;
  if (!ok) {
    $("sizePreview").textContent = "Välj 2–16 samhällen och ett giltigt frö.";
    return;
  }
  if ($("choose").options.length !== opt.count)
    $("choose").innerHTML = options(
      names.slice(0, opt.count),
      Math.min(opt.count - 1, +$("choose").value),
    );
  const own = +$("choose").value,
    sizes = startingSizes(opt, +$("seed").value, own),
    max = Math.max(...sizes);
  $("sizePreview").innerHTML =
    '<div class="sizeBars">' +
    sizes
      .map(
        (n, i) =>
          '<i class="' +
          (i === own ? "golden" : "") +
          '" title="' +
          names[i] +
          " · " +
          n +
          '" style="height:' +
          Math.max(4, 100 * Math.sqrt(n / max)) +
          '%"></i>',
      )
      .join("") +
    "</div>" +
    row("Invånare vid start", Math.min(...sizes) + "–" + max) +
    tiny(
      "Ditt folk i guld · " + sizes.filter((n) => n < 50).length + " samhällen under 50 invånare.",
    );
}
function openAtlas(op, v, i) {
  if (op === "classic") {
    useAtlas(false);
    return true;
  }
  if (op === "atlas") {
    useAtlas(true);
    return true;
  }
  if (op === "model") {
    modelDialog();
    return true;
  }
  if (op === "scan") {
    scanModels();
    return true;
  }
  if (op === "enable" || op === "offline") {
    localModel = op === "offline" ? "" : modelChoices[i] || "";
    agentStatus = "";
    closeDialog();
    return true;
  }
  if (!atlas) return false;
  switch (op) {
    case "dock":
      navigateAtlas(v === "map" || drawer === v ? "" : v);
      return true;
    case "talk":
      if (availableRepresentative(i)) navigateAtlas("chat", i);
      return true;
    case "sample":
      chatDraft =
        document.querySelector('#casebook [data-a="sample\\:' + i + '"]')?.textContent || "";
      updateAtlas();
      $("telegram")?.focus();
      return true;
    case "transmit":
      transmit();
      return true;
    case "mediate":
      mediate(i);
      return true;
    case "adjourn":
      current().calls = current().calls.filter((x) => x.j !== i);
      navigateAtlas("home");
      return true;
    case "shuffle":
      $("seed").value = crypto.getRandomValues(new Uint32Array(1))[0];
      sizePreview();
      return true;
    case "world":
      builder();
      return true;
    case "begin": {
      const config = configFields(),
        who = +$("choose").value,
        s = +$("seed").value;
      $("modal").close();
      drawer = "";
      conversation = -1;
      setView("map");
      newWorld(s, who, config);
      armClock();
      render();
      return true;
    }
    case "center":
      drawer = "";
      conversation = -1;
      break;
    case "loop":
      if (!alive(me) || current().ousted) navigateAtlas("home");
      break;
  }
  return false;
}
function atlasSetup() {
  $("dock").innerHTML = [
    ["home", "Inrikespolitik"],
    ["foreign", "Utrikespolitik"],
    ["data", "Datarum"],
    ["more", "Meny"],
  ]
    .map(
      ([key, title]) =>
        '<button id="nav' +
        key +
        '" data-a="dock:' +
        key +
        '" title="' +
        title +
        '" aria-label="' +
        title +
        '">' +
        glyph(key) +
        "<span>" +
        title +
        "</span><i></i></button>",
    )
    .join("");
  $("realm").onclick = () => navigateAtlas(drawer === "home" ? "" : "home");
  $("timeMirror").onclick = () => $("play").click();
}
function rememberDialog() {
  dialogSnapshot = {
    stamp: monthTick(),
    motions: current().motions.slice(),
    offers: current().offers.slice(),
    deals: accords.slice(),
    laws: current().laws.slice(),
  };
  $("timeMirror").hidden = !atlas;
}
function staleDialog(op, i, eventTarget) {
  const snap = dialogSnapshot;
  if (!snap || !$("modal").open || monthTick() === snap.stamp) return false;
  const g = current();
  const stale =
    (op === "resolve" && (!g.motions[i] || snap.motions[i] !== g.motions[i])) ||
    (op === "answer" && (!g.offers[i] || snap.offers[i] !== g.offers[i])) ||
    (op === "cancel" && (!accords[i] || snap.deals[i] !== accords[i])) ||
    (["law", "violate"].includes(op) && g.laws[i] !== snap.laws[i]) ||
    (["order", "demand", "spy", "send"].includes(op) &&
      !alive(op === "order" ? +eventTarget : i)) ||
    ["relief", "liberate", "exchangeLot", "bluff", "sever", "settle"].includes(op);
  if (stale) modal("Läget har ändrats", "<p>Öppna ärendet igen för aktuella villkor.</p>");
  return stale;
}
