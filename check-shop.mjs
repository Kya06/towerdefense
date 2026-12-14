import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import * as game from "./game.js";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on("pageerror", (e) => console.log(e.message));
  await p.goto(pathToFileURL("dist/index.html").href);
  const arrow = p.locator(".questArrow");
  await arrow.click();
  await p.locator("#questList").waitFor();
  assert.ok(
    await p.locator("#questList").evaluate((list) => {
      const rect = list.getBoundingClientRect();
      for (let x = rect.left + 6; x < rect.right - 6; x += 12)
        for (let y = rect.top + 6; y < rect.bottom - 6; y += 12)
          if (!list.contains(document.elementFromPoint(x, y))) return false;
      return true;
    }),
  );
  await p.screenshot({ path: "dist/phone-quests.jpg" });
  await arrow.click();
  await p.locator(".inventory").click();
  await p.waitForTimeout(300);
  await p.screenshot({ path: "dist/preview-mobile.jpg" });
  const types = game.catalog(readFileSync("towers.csv", "utf8"));
  const previews = [];
  for (const type of types)
    for (let level = 1; level <= 6; level++)
      for (const path of level < 4 ? [undefined] : ["A", "B"]) {
        const stats = game
          .towerStats({ type, level, path, starCount: 0 })
          .map(([label, v, u]) => [
            label,
            String(Math.round(v * 100) / 100) + u,
          ]);
        stats.push(
          level === 1
            ? ["Plant cost", String(type.cost)]
            : [
                "Upgrade cost",
                String(game.upgradeCost({ type, level: level - 1 })),
              ],
        );
        previews.push({ index: type.i, level, path, stats });
      }
  const count = await p.evaluate((previews) => {
    const click = (id) =>
      document.querySelector('[data-action="' + id + '"]').click();
    const models = new Set();
    const descriptions = new Set();
    const save = localStorage["sporebound-v1"];
    for (const row of previews) {
      click("choose:" + row.index);
      click("previewLevel:" + row.level);
      if (row.path) click("previewPath:" + row.path);
      const description = document.querySelector(".shopIdentity + .shopDescription");
      if (!description?.textContent.trim() || description.scrollWidth > description.clientWidth)
        throw Error("Missing or overflowing description for tower " + row.index);
      descriptions.add(description.textContent);
      const got = Array.from(
        document.querySelectorAll(".shopValues .towerNumbers >div"),
        (div) => [div.children[0].textContent, div.children[1].textContent],
      );
      if (JSON.stringify(got) !== JSON.stringify(row.stats))
        throw Error(JSON.stringify({ got, row }));
      models.add(document.querySelector(".specimen").src);
    }
    if (localStorage["sporebound-v1"] !== save)
      throw Error("preview changed save");
    if (descriptions.size !== 48) throw Error("Expected base and both path descriptions for every tower");
    return models.size;
  }, previews);
  assert.equal(count, 144);
  console.log(count, "previews match combat stats and costs");
  const medals = game.difficulties.slice(0, 2).flatMap((_, d) =>
    game.maps.flatMap(map => map.chapters.map((_, c) => game.medalId(map, d, c))));
  for (const coins of [2399, 2400]) {
    await p.evaluate(profile => {
      localStorage["sporebound-v1"] = JSON.stringify(profile);
    }, { medals, coins });
    await p.reload();
    await p.locator(".inventory").click();
    assert.equal(await p.locator(".card.starLocked").count(), 0);
    const last = p.locator(".grid .card").last();
    assert.equal(await last.getAttribute("data-action"), "choose:11");
    await last.click();
    const buy = p.locator('[data-action="buy"]');
    assert.equal(await buy.getAttribute("aria-label"), "Buy for 2400 coins");
    assert.equal(await buy.isEnabled(), coins === 2400);
    assert.ok(await buy.evaluate(el => el.scrollWidth <= el.clientWidth));
    if (coins === 2400) {
      await buy.click();
      const saved = await p.evaluate(() => JSON.parse(localStorage["sporebound-v1"]));
      assert.equal(saved.coins, 0);
      assert.ok(saved.owned.includes(11));
    }
  }
} finally {
  await b.close();
}
