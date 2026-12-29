const assert = require("node:assert/strict"),
  { chromium } = require("playwright"),
  { pathToFileURL } = require("node:url");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  try {
    const p = await b.newPage({ viewport: { width: 1360, height: 850 } });
    const errors = [],
      payloads = [];
    p.setDefaultTimeout(9000);
    p.on("pageerror", (err) => {
      errors.push(err.message);
      console.error(err.stack);
    });
    await p.route("http://127.0.0.1:11434/**", (route) => {
      const req = route.request(),
        headers = {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
          "Access-Control-Allow-Private-Network": "true",
        };
      if (req.method() === "OPTIONS") return route.fulfill({ headers, status: 204 });
      if (req.method() === "GET")
        return route.fulfill({
          headers,
          json: {
            models: [
              { name: "test:tiny" },
              { name: "remote:cloud" },
              { name: "other", remote_host: "remote" },
            ],
          },
        });
      payloads.push(req.postDataJSON());
      const content = JSON.stringify(
        payloads.length === 1
          ? { tool: "minne", line: "Vi minns vad som hände." }
          : { tool: "execute", line: "<b>error</b>" },
      );
      return route.fulfill({ headers, json: { message: { content } } });
    });
    await p.goto(pathToFileURL(__dirname + "/ORIGO.html").href);
    await p.waitForSelector("#go:enabled", { state: "attached" });
    const click = (key) =>
      p
        .locator('[data-a="' + key + '"]:visible')
        .first()
        .click();
    assert.deepEqual(
      await p.evaluate(() => [
        !!running,
        community(me).tier,
        current().leagues.length,
        document.body.dataset.view,
      ]),
      [true, 0, 0, "map"],
    );
    await p.selectOption("#speed", "5000");
    await click("dock:foreign");
    await click("talk:7");
    await p.fill("#telegram", "Vill ni handla?");
    await p.waitForFunction(() => phase === 1);
    assert.equal(await p.inputValue("#telegram"), "Vill ni handla?");
    await click("transmit");
    await p.waitForSelector(".inTransit");
    assert(await p.evaluate(() => !!running && letters[0].when < 0));
    await p.evaluate(() => {
      pause();
      for (let n = 0; n < 35; n++) simulate();
    });
    assert(
      await p.evaluate(
        () => letters[0].when === letters[0].due && letters[0].reply.includes("leveranser"),
      ),
    );
    await click("dock:home");
    const id = await p.evaluate(() => M + current().calls[0].j);
    await click("talk:" + id);
    assert.equal(await p.locator(".agenda li").count(), 3);
    await click("sample:0");
    await click("transmit");
    await p.waitForSelector(".inbound");
    await p.locator('#casebook [data-a^="motion:"]').first().click();
    await p.locator('#body [data-a^="resolve:"][data-a$=":0"]').click();
    assert.match(await p.innerText("#casebook"), /Du avslog/);
    await click("model");
    await click("scan");
    await click("enable:0");
    assert.deepEqual(await p.evaluate(() => modelChoices), ["test:tiny"]);
    await p.fill("#telegram", "Minns ni vad jag gjorde?");
    await click("transmit");
    await p.waitForFunction(() => letters.at(-1).model);
    assert.match(await p.innerText("#casebook"), /Vi minns vad som hände/);
    const ctx = JSON.parse(payloads[0].messages[1].content);
    assert.match(ctx.context.besked, /Du avslog/);
    assert.equal(ctx.memory.length, 1);
    assert.equal(ctx.memory[0][0], "Vad behöver ni?");
    assert(!payloads[0].messages[1].content.includes("Vill ni handla?"));
    assert.equal(await p.evaluate(() => current().calls.length), 0);
    assert(
      await p.evaluate(() => {
        save();
        const n = JSON.stringify(letters),
          d = lastVerdict(me, conversation - M),
          j = conversation - M;
        letters = [];
        restore();
        closeDialog();
        return JSON.stringify(letters) === n && lastVerdict(me, j) === d && planet.count === 16;
      }),
    );
    await click("dock:foreign");
    await click("talk:7");
    await p.evaluate(() => {
      current().attention = 1;
      field(me, 14, 10);
      render();
    });
    await p.fill("#telegram", "Vad saknar ni?");
    await click("transmit");
    await p.waitForFunction(() => letters.at(-1).when < 0);
    assert(
      await p.evaluate(
        () => letters.at(-1).tool === "behov" && !letters.at(-1).model && !letters.at(-1).line,
      ),
    );
    await click("dock:more");
    await click("world");
    await p.fill("#count", "3");
    await p.selectOption("#people", "4");
    await p.selectOption("#weather", "2");
    await p.selectOption("#rich", "0");
    await click("begin");
    assert.deepEqual(
      await p.evaluate(() => [
        !!running,
        ids.filter(alive).length,
        mine(0),
        planet.weather,
        planet.rich,
        letters.length,
      ]),
      [true, 3, 960, 2, 0, 0],
    );
    await p.setViewportSize({ width: 390, height: 844 });
    await click("dock:home");
    assert(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= 390 &&
          $("casebook").getBoundingClientRect().right <= 390,
      ),
    );
    await p.evaluate(() => {
      for (const count of [2, 8, 16]) {
        newWorld(749, 1, { ...originOptions, count });
        if (ids.filter(alive).length !== count) throw Error("wrong population");
        for (const i of ids.filter(alive))
          if (owner(capital(i)) !== i || at(i, 11) < 1) throw Error("missing capital");
      }
      newWorld(93, 1, originOptions);
      if (!enqueue(7, "Tribut", { tool: "hot", line: "" }, { a: 1, b: 7, kind: 1 }))
        throw Error("tribute failed");
      save();
      restore();
      closeDialog();
      if (letters[0]?.order?.kind !== 1) throw Error("lost demand");
      for (let n = 0; n < 6; n++) simulate();
      if (!letters[0].reply.includes("tribut")) throw Error("no reply to demand");
      const climates = [0, 2].map((weather) => {
        newWorld(749, 1, { ...originOptions, weather });
        simulate();
        simulate();
        return mine(1);
      });
      if (climates[0] === climates[1]) throw Error("weather does not affect harvest");
      newWorld(93, 1, originOptions);
      const g = current();
      appoint(me, 0, 1, 1, 0.5);
      appoint(me, 1, 1, 1, 0.5);
      g.ties[0][1] = g.ties[1][0] = 0;
      g.programs[0] = turn + 3;
      assess(me);
      g.calls = [{ j: 0, k: 0, kind: 3, start: 0, end: 5 }];
      navigateAtlas("chat", M);
    });
    await click("mediate:0");
    assert(await p.evaluate(() => current().ties[0][1] === 0.2 && current().calls.length === 0));
    assert.deepEqual(errors, []);
    console.log(
      "Atlas, clock, envoys, agenda, memory, mock Ollama, saved game, world builder, climate and mediation OK",
    );
  } finally {
    await b.close();
  }
})();
