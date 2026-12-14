import { build } from "vite";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const meadow = process.argv.includes("--meadow");
const picnic = process.argv.includes("--picnic");
const spider = process.argv.includes("--spiderwood");
// Test-only build for inspecting the flight path and the final wave without modifying a player's save.
await build({
  build: { outDir: "dist/honey-test" },
  plugins: [
    {
      name: "honey-check",
      enforce: "pre",
      transform(src, id) {
        if (id.endsWith("/main.js"))
          return src
            .replaceAll("\r\n", "\n")
            .replace(
              "  resetJump(p);\n  dismissTower();",
              "  resetJump(p);\n  window.testMap={r,p,game,renderHUD};\n  dismissTower();",
            );
      },
    },
  ],
});
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e);
    console.log(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(-800));
  });
  p.setDefaultTimeout(9000);
  await p.addInitScript(() => {
    localStorage["sporebound-v1"] = JSON.stringify({
      medals: [0, "creek-0", "honey-0", "spiderwood-0"],
    });
  });
  await p.goto(pathToFileURL("dist/honey-test/index.html").href);
  const click = (id) =>
    p
      .locator('[data-action="' + id + '"]')
      .first()
      .click();
  const snap = async (name) => {
    await p.waitForTimeout(540);
    await p.screenshot({
      path:
        "dist/" +
        (meadow ? name.replace("honey", "meadow").replace("queen", "slug") : picnic
          ? name.replace("honey", "picnic").replace("queen", "emperor")
          : spider
            ? name
                .replace("honey", "spiderwood")
                .replace("queen", "broodmother")
            : name) +
        ".jpg",
      quality: 92,
    });
  };
  await click("guide");
  await click("visit:1");
  await p.keyboard.press("e");
  await snap("forest-maps");
  if (picnic) {
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [667, 320],
      [1366, 768],
    ]) {
      await p.setViewportSize({ width, height });
      await snap("picnic-maps-" + width);
    }
  }
  if (spider || picnic)
    assert.equal(await p.locator(".mapChoice:enabled").count(), 5);
  await click(meadow ? "level:0" : picnic ? "level:4" : spider ? "level:3" : "level:2");
  await snap("honey-difficulty");
  await click("start:0");
  await snap("honey");
  await p.evaluate(() => {
    let { r, p, game, renderHUD } = window.testMap;
    r.wave = 9;
    game.begin(r);
    for (let i = 0; i < 430; i++) game.step(r, 1 / 30);
    if (r.map.id === "honey") Object.assign(p, { x: 2, z: 5 });
    renderHUD();
  });
  await snap("swarm");
  assert.equal(await p.locator(".mobCount").count(), meadow ? 3 : 4);
  if (meadow) assert.deepEqual(await p.locator(".mobCount img").evaluateAll(images => images.map(img => img.alt)), ["Black Ant", "Beetle", "Slug"]);
  await click("speed");
  for (const width of [1366, 390, 320]) {
    await p.setViewportSize({ width, height: width > 500 ? 768 : 790 });
    await snap("honey-wave-" + width);
    const speed = await p.locator('.left [data-action="speed"]').boundingBox();
    const pause = await p.locator('.right [data-action="pause"]').boundingBox();
    assert.ok(speed.x + speed.width <= pause.x && speed.y < 100);
    assert.ok(
      await p
        .locator(".lineup")
        .evaluate(
          (el) =>
            el.getBoundingClientRect().right <= innerWidth &&
            el.previousElementSibling.getBoundingClientRect().right <=
              el.getBoundingClientRect().left,
        ),
    );
  }
  await p.setViewportSize({ width: 1366, height: 768 });
  await p.evaluate(() => {
    let { r, p } = window.testMap;
    let b = r.bugs.find((b) => b.k === 2);
    p.x = b.x + (r.map.id === "spiderwood" ? -1 : 3);
    p.z = b.z + 6;
  });
  await snap("queen");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
