const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1360, height: 890 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message) && console.error(e.message));
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(__dirname + "/ORIGO.html").href);

    const click = (key) =>
      page
        .locator('[data-a="' + key + '"]:visible')
        .first()
        .click();
    await page.waitForSelector("#go:enabled");
    const state = () =>
      page.evaluate(() =>
        JSON.stringify([turn, Array.from(t), Array.from(c), Array.from(r), policy, order, aim]),
      );
    const before = await state();
    const view = () => page.evaluate(() => document.body.dataset.view);
    const camera = () => page.evaluate(() => [cx, cy, zoom, layer]);
    await click("fold:map");
    assert.equal(await view(), "map");
    assert(!(await page.locator("#panel").isVisible()));
    await click("in");
    await page.selectOption("#layer", { index: 2 });
    const savedCamera = await camera();
    await click("fold:map");
    assert.equal(await view(), "both");
    await click("fold:politics");
    assert.equal(await view(), "politics");
    assert(!(await page.locator("#map").isVisible()));
    await click("office:1");
    await click("close");
    await page.keyboard.press("Escape");
    assert.equal(await view(), "both");
    await page.keyboard.press("1");
    assert.equal(await view(), "map");
    await page.keyboard.press("r");
    await page.fill("#ruleSearch", "grundlag");
    assert((await page.locator(".rulebook details[open] article:visible").count()) > 0);
    await page.fill("#ruleSearch", "zzzz123");
    assert(await page.locator("#noMatch").isVisible());
    await click("close");
    await page.keyboard.press("3");
    assert.equal(await view(), "politics");
    await page.keyboard.press("2");
    assert.equal(await view(), "both");
    assert.deepEqual(await camera(), savedCamera);
    assert.equal(await state(), before);
    await click("home");
    await page.selectOption("#layer", { index: 0 });
    await click("council");
    await click("close");
    assert.equal(before, await state());
    await click("policy");
    await click("focus:0");
    await click("rule:2");
    assert.equal(await page.evaluate(() => turn), 0);
    await click("go");
    assert.equal(await page.evaluate(() => turn), 4);
    assert.match(await page.innerText("#story"), /odling.*tidigare politik/s);
    console.log(await page.innerText("#story"));
    await click("journal");
    assert.match(await page.innerText("#body"), /vädereffekt/);
    await click("close");
    await click("financeView");
    await page.selectOption("#issue", "2");
    await page.selectOption("#coin", "1");
    await page.selectOption("#protect", "2");
    await page.check("#open");
    await click("finance");
    await click("neighbors");
    const target = await page.evaluate(() => known.find((j) => j !== me && sources[j] === 0));
    await click("nation:" + target);
    assert.doesNotMatch(await page.innerText("#body"), /Invånare/);
    await click("order:1:" + target);
    const saved = await state();
    await click("view:map");
    await click("view:politics");
    await click("view:both");
    assert.equal(await state(), saved, "pending order preserved");
    await click("files");
    await click("save");
    await click("close");
    await page.selectOption("#duration", "1");
    await click("go");
    assert.match(await page.innerText("#story"), /köpte|sålde|avböjde|saknades/);
    const mid = await state();
    await click("files");
    await click("restore");
    assert.equal(saved === (await state()), true);
    await click("go");
    assert.equal(mid === (await state()), true);
    let [x, y] = await page.evaluate(() => {
      let p = Array.from({ length: N }, (_, p) => p).find(
        (p) => owner(p) < 0 && adjacent(p) && t[p * 8],
      );
      let [x, y] = xy(p);
      return [0.5 + ((x - visibleX) * zoom) / map.width, 0.5 + ((y - visibleY) * zoom) / map.height];
    });
    const rect = await page.locator("#map").boundingBox();
    await page.mouse.click(rect.x + x * rect.width, rect.y + y * rect.height);
    await page.click('[data-a^="settle:"]');
    await click("go");
    assert.match(await page.innerText("#story"), /bosätt|Bosätt|Ordern/);
    await click("watch");
    await click("observe");
    assert.equal(await page.evaluate(() => known.length), 16);
    await click("go");
    await click("watch");
    await click("world");
    await page.selectOption("#choose", "1");
    await click("reset");
    assert.equal(await page.evaluate(() => mine(0)), 38);
    await click("loop");
    if (await page.evaluate(() => !!running)) await click("go");
    assert.equal(await page.evaluate(() => !!running), false);
    await page.evaluate(() => {
      newWorld(144);
      c[1] = 0;
      c[21] = 0;
      c[22] = 0.52;
      policy.rule = 0;
      policy.focus = 4;
    });
    await page.selectOption("#duration", "12");
    await click("go");
    assert(await page.evaluate(() => turn < 12 && summary.stop.length > 0));
    await page.evaluate(() => {
      newWorld(144);
      r[6] = 0.75;
      r[4] = -0.65;
      survey();
      render();
    });
    await click("neighbors");
    await click("nation:6");
    assert.match(await page.innerText("#body"), /Invånare/);
    await click("close");
    await click("neighbors");
    await click("nation:4");
    assert.match(await page.innerText("#body"), /Uppskattad armé/);
    await click("close");

    await page.evaluate(() => newWorld(144));
    await click("motion:0");
    assert.match(await page.innerText("#body"), /Lärarkåren/i);
    await click("resolve:0:1");
    assert.equal(await page.evaluate(() => current().programs[2]), 8);
    await click("offer:0");
    await click("answer:0:1");
    assert(await page.evaluate(() => accords.some((o) => o.b === me)));
    await click("council");
    await click("office:2");
    await page.check("#right3");
    await click("appoint:2");
    assert(await page.evaluate(() => active(me, 2, 3)));
    await page.selectOption("#duration", "1");
    await click("go");
    assert(await page.evaluate(() => accords.some((o) => o.b === me && o.left === 3)));
    const fullState = () =>
      page.evaluate(() =>
        JSON.stringify([turn, states, accords, Array.from(c), Array.from(r), Array.from(t)]),
      );
    await click("files");
    await click("save");
    await click("close");
    await click("go");
    const expected = await fullState();
    await click("files");
    await click("restore");
    await click("go");
    assert.equal(expected === (await fullState()), true, "political replay");
    await page.evaluate(() => newWorld(144));
    await click("council");
    await click("laws");
    await click("law:1");
    await click("financeView");
    await page.selectOption("#issue", "2");
    await click("finance");
    assert.match(await page.innerText("#modalTitle"), /grundlagen/);
    await click("close");
    assert.equal(await page.evaluate(() => policy.issue), 0);
    await click("council");
    await click("office:6");
    await page.selectOption("#free", "2");
    await click("appoint:6");
    await page.evaluate(() => {
      current().bodies[6].skill = 0.95;
      assess(me);
      render();
    });
    await click("financeView");
    await page.selectOption("#issue", "2");
    await click("finance");
    assert.equal(await page.locator('[data-a="violate:1"]').count(), 0);
    await click("close");
    await page.evaluate(() => newWorld(144));
    await click("stability");
    await click("release");
    await click("liberate");
    assert(
      await page.evaluate(
        () =>
          alive(16) &&
          states[16].parent === me &&
          rel(me, 16) > 0.5 &&
          Math.abs(mine(0) + at(16, 0) - 180) < 1e-8,
      ),
    );
    await click("neighbors");
    await click("nation:16");
    await click("negotiate:16");
    await page.selectOption("#take", "1");
    await click("send:16");
    await page.evaluate(() => newWorld(144));
    await click("council");
    await click("office:2");
    await click("appoint:2");
    await click("motion:0");
    await click("resolve:0:3");
    assert.match(await page.innerText("#body"), /Tillförlitlighet/);
    await click("resolve:0:2");
    await click("go");
    await page.evaluate(() => newWorld(144));

    // Import a 0.3 layout without overwriting the old slot.
    await page.evaluate(() => {
      newWorld(144);
      const oldC = [],
        oldR = [];
      for (let j = 0; j < 16; j++) {
        oldC.push(...c.slice(96 * j, 96 * j + 64));
        oldR.push(...r.slice(24 * j, 24 * j + 16));
      }
      oldC[0] = 222;
      localStorage.setItem(
        "origo-3",
        JSON.stringify({
          seed: 144,
          turn: 5,
          me: 0,
          order: 0,
          aim: 16,
          policy,
          previous,
          world: [Array.from(t), oldC, oldR],
        }),
      );
      localStorage.removeItem(storageKey);
    });
    await click("files");
    await click("restore");
    assert(
      await page.evaluate(() => mine(0) === 222 && turn === 5 && !!localStorage.getItem("origo-3")),
    );
    await click("go");
    for (let width of [320, 390, 800, 1024, 1360]) {
      await page.setViewportSize({ width, height: 820 });
      for (const layout of ["map", "politics", "both"]) {
        await click("view:" + layout);
        if (layout === "map") {
          const box = await page.locator("#map").boundingBox();
          assert(Math.abs(box.y + box.height - 820) < 2);
          assert(
            await page.evaluate(
              () => Math.abs(map.clientWidth / map.clientHeight - map.width / map.height) < 0.004,
            ),
          );
          const center = await page.evaluate(() => Math.floor(visibleX) + Math.floor(visibleY) * W);
          await page.mouse.click(box.x + box.width / 2 + 0.25, box.y + box.height / 2 + 0.25);
          assert.equal(await page.evaluate(() => picked), center);
          await click("close");
        }
        assert(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          "layout " + width + " " + layout,
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log("Offline UI OK");
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
