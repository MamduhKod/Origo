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
      return [0.5 + ((x - cx) * zoom) / 1600, 0.5 + ((y - cy) * zoom) / 960];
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
    for (let width of [390, 800, 1024, 1360]) {
      await page.setViewportSize({ width, height: 820 });
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        "layout " + width,
      );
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
