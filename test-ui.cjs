const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1360, height: 890 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(__dirname + "/ORIGO.html").href);
    await page.waitForSelector("#w0");
    const state = () =>
      page.evaluate(() => JSON.stringify([turn, Array.from(t), Array.from(c), Array.from(r)]));
    const before = await state();
    await page.fill("#w0", "45");
    await page.selectOption("#cmd", "4");
    assert.equal(await state(), before);
    assert.equal(await page.evaluate(() => weights.reduce((a, b) => a + b)), 100);
    const original = await page.evaluate(() => predict(7, priority).e[3]);
    await page.click("#step");
    assert.match(await page.innerText("#panel"), /Säsongsrapport/);
    assert.match(await page.innerText("#panel"), /Vädrets effekt/);
    const outcome = await page.evaluate(() => [ev[0], ev[3], ev[12], ev[9] - mine(1), turn]);
    assert([1, 5].includes(outcome[0]));
    assert(outcome[1] > original * outcome[2]);
    assert(Math.abs(outcome[3] - 5) < 1e-8);
    assert.equal(outcome[4], 1);
    const now = await state();
    await page.click("#step");
    assert.equal(await state(), now);
    await page.click("#saves");
    await page.click("[data-do=saveNow]");
    await page.click("#close");
    await page.click("#step");
    await page.click("#step");
    assert.notEqual(await state(), now);
    await page.reload();
    await page.waitForSelector("#w0");
    await page.click("#saves");
    await page.click("[data-do=loadNow]");
    assert.equal(await state(), now);
    await page.selectOption("#cmd", "3");
    await page.click("#step");
    assert.equal(await page.evaluate(() => ev[0]), 8);
    await page.click("#step");
    await page.click("#journal");
    await page.click("#close");
    await page.click("#observe");
    await page.click("#step");
    await page.click("#observe");
    await page.click("#world");
    await page.click("[data-do=random]");
    await page.setViewportSize({ width: 390, height: 850 });
    assert.equal(await page.evaluate(() => document.body.scrollWidth), 390);
    assert.deepEqual(errors, []);
    console.log(
      "OK: preview, allocation, settlement cost, report, pause, save/restore, diplomacy, observer, new world, small screen",
    );
  } finally {
    await browser.close();
  }
})();
